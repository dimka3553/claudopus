// How Claudopus's person hears what her mouth should do (person.js draws it): from the sound of the voice itself, as it comes,
// which of her fifteen mouth shapes makes the sound of each moment, and how much of each. No words, no timings: only the sound.
//
// roomMouth.hearing(hear) takes the "hear" part of the person's manifest (made once by src/person/talk/train.py from her
// recorded speech) and gives { feed(pcm), ahead, reset() }. feed takes the voice as mono samples at hear.rate (mouth-hear.js
// sends them), in order, and returns what it can now answer: [{ at, mix }], at being the sample in the middle of the moment
// (counted from the first sample fed) and mix the share of each shape, together 1. Every hop (a hundredth of a second) it
// measures how loud the last window of sound is in each of a few dozen bands of pitch (mel bands, their logarithms), and a
// small network answers from those of a quarter of a second around the moment; so an answer comes `ahead` samples after its
// moment, and the page plays the voice that much later (room.js) so lips and sound meet.
//
// roomMouth.track(hear) keeps the answers on a clock: add(time, mix) as they come, at(time, into) the mix at a moment
// between them, made a little surer of its strongest shapes (hear.sharp) and steadied over a few hundredths of a second
// (hear.steady, ms), so the mouth neither mumbles nor trembles.
;(function (root) {
  'use strict'

  function bytes(text) {
    if (typeof atob === 'function') { const s = atob(text), b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); return b }
    return new Uint8Array(Buffer.from(text, 'base64'))
  }

  function hearing(hear) {
    const { rate, win, hop, fft, mels, fmin, fmax, floor, mean, std, offsets } = hear
    const half = fft / 2
    // the window that fades each piece of sound in and out
    const fade = new Float32Array(win)
    for (let i = 0; i < win; i++) fade[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / win)
    // the bands: triangles over the spectrum, evenly spaced by pitch as the ear hears it
    const mel = f => 2595 * Math.log10(1 + f / 700), back = m => 700 * (Math.pow(10, m / 2595) - 1)
    const edges = []
    for (let i = 0; i < mels + 2; i++) edges.push(Math.min(back(mel(fmin) + (mel(fmax) - mel(fmin)) * i / (mels + 1)), rate / 2))
    const bands = []
    for (let m = 0; m < mels; m++) {
      const lo = edges[m], c = edges[m + 1], hi = edges[m + 2], first = Math.max(0, Math.ceil(lo * fft / rate)), w = []
      for (let k = first; k <= half; k++) {
        const f = k * rate / fft, v = Math.min((f - lo) / Math.max(c - lo, 1e-6), (hi - f) / Math.max(hi - c, 1e-6))
        if (v <= 0 && f > c) break
        w.push(Math.max(0, v))
      }
      bands.push({ first, w: Float32Array.from(w) })
    }
    // the spectrum: a transform of fft points, its turns kept
    const cos = new Float32Array(half), sin = new Float32Array(half), swap = new Uint16Array(fft)
    for (let i = 0; i < half; i++) { cos[i] = Math.cos(2 * Math.PI * i / fft); sin[i] = Math.sin(2 * Math.PI * i / fft) }
    for (let i = 0, bits = Math.log2(fft); i < fft; i++) { let r = 0; for (let b = 0; b < bits; b++) if (i & (1 << b)) r |= 1 << (bits - 1 - b); swap[i] = r }
    const re = new Float32Array(fft), im = new Float32Array(fft)
    function loudness(piece, from, into) {
      for (let i = 0; i < fft; i++) { const j = swap[i]; re[j] = i < win ? piece[(from + i) % piece.length] * fade[i] : 0; im[j] = 0 }
      for (let size = 2; size <= fft; size *= 2) {
        const step = fft / size, h = size / 2
        for (let i = 0; i < fft; i += size) {
          for (let k = 0; k < h; k++) {
            const c = cos[k * step], s = -sin[k * step], a = i + k, b = a + h
            const tr = re[b] * c - im[b] * s, ti = re[b] * s + im[b] * c
            re[b] = re[a] - tr; im[b] = im[a] - ti; re[a] += tr; im[a] += ti
          }
        }
      }
      for (let m = 0; m < mels; m++) {
        const { first, w } = bands[m]
        let sum = 0
        for (let k = 0; k < w.length; k++) { const a = first + k; sum += w[k] * (re[a] * re[a] + im[a] * im[a]) }
        into[m] = (Math.log(sum + floor) - mean) / std
      }
    }
    // the network: each layer's weights come as bytes with one scale
    const layers = hear.layers.map(l => {
      const q = new Int8Array(bytes(l.w).buffer), w = new Float32Array(q.length)
      for (let i = 0; i < q.length; i++) w[i] = q[i] * l.scale
      return { rows: l.rows, cols: l.cols, w, b: Float32Array.from(l.b), out: new Float32Array(l.rows) }
    })
    const input = new Float32Array(offsets.length * mels)
    function answer() {
      let x = input
      layers.forEach((l, n) => {
        const last = n === layers.length - 1
        for (let r = 0; r < l.rows; r++) {
          let sum = l.b[r]
          for (let c = 0, at = r * l.cols; c < l.cols; c++) sum += l.w[at + c] * x[c]
          l.out[r] = last || sum > 0 ? sum : 0
        }
        x = l.out
      })
      let top = -Infinity, sum = 0
      for (const v of x) if (v > top) top = v
      const mix = new Float32Array(x.length)
      for (let i = 0; i < x.length; i++) sum += mix[i] = Math.exp(x[i] - top)
      for (let i = 0; i < mix.length; i++) mix[i] /= sum
      return mix
    }
    const behind = -Math.min(...offsets), before = Math.max(...offsets), kept = behind + before + 1
    // the last window of sound as a ring, and the last pieces' bands
    const ring = new Float32Array(win)
    let fed = 0, pieces = 0, heard = []
    function feed(pcm) {
      const out = []
      for (let i = 0; i < pcm.length; i++) {
        ring[fed % win] = pcm[i]
        fed++
        if (fed < win || (fed - win) % hop) continue
        // piece `pieces` is whole: the window ending at this sample
        const f = new Float32Array(mels)
        loudness(ring, fed % win, f)
        heard.push(f)
        if (heard.length > kept) heard.shift()
        const newest = pieces++, now = newest - before
        if (now < 0) continue
        offsets.forEach((o, n) => {
          // before the first piece there was the first piece, as the network learnt it
          const from = heard[Math.max(0, now + o - (newest - heard.length + 1))] || heard[0]
          input.set(from, n * mels)
        })
        out.push({ at: now * hop + win / 2, mix: answer() })
      }
      return out
    }
    function reset() { fed = 0; pieces = 0; heard = []; ring.fill(0) }
    return { feed, reset, ahead: before * hop + win / 2, rate, shapes: layers[layers.length - 1].rows }
  }

  function track(hear) {
    const sharp = hear.sharp > 0 ? hear.sharp : 1, steady = hear.steady > 0 ? hear.steady / 1000 : 0
    let list = [], state = null, last = 0
    function add(time, mix) {
      const m = new Float32Array(mix.length)
      let sum = 0
      for (let i = 0; i < m.length; i++) sum += m[i] = Math.pow(mix[i], sharp)
      for (let i = 0; i < m.length; i++) m[i] /= sum
      if (state && steady && time > last && time - last < 0.5) {
        const keep = Math.exp(-(time - last) / steady)
        for (let i = 0; i < m.length; i++) m[i] = state[i] * keep + m[i] * (1 - keep)
      }
      state = m; last = time
      list.push({ time, mix: m })
      if (list.length > 200) list = list.slice(-100)
    }
    // the mix at a moment: between the two answers around it; before the first or long after the last, none (null)
    function at(time, into) {
      const n = list.length
      if (!n || time < list[0].time - 0.05 || time > list[n - 1].time + 0.25) return null
      let b = n - 1
      while (b > 0 && list[b - 1].time >= time) b--
      const B = list[b], A = b > 0 && B.time > time ? list[b - 1] : B
      const f = A === B ? 1 : (time - A.time) / (B.time - A.time)
      for (let i = 0; i < into.length; i++) into[i] = A.mix[i] * (1 - f) + B.mix[i] * f
      return into
    }
    return { add, at, clear() { list = []; state = null } }
  }

  root.roomMouth = { hearing, track }
})(typeof window !== 'undefined' ? window : globalThis)
