// The live face's ear (room.js loads it as an AudioWorklet, served by the room like its other scripts): Claudopus's voice as it
// arrives, made mono 16-bit sound at 16 kHz, passed to the page every 100 ms with whether it was loud, for face.py's command.
'use strict'
const RATE = 16000, CHUNK = 1600, LOUD = 0.02

class FaceHear extends AudioWorkletProcessor {
  constructor() {
    super()
    this.step = sampleRate / RATE     // the context's samples in each one sent
    this.pos = 0; this.sum = 0; this.count = 0
    this.out = new Int16Array(CHUNK); this.n = 0; this.power = 0
  }
  process(inputs) {
    const chans = inputs[0]
    if (!chans || !chans.length) return true
    const len = chans[0].length, k = chans.length
    for (let i = 0; i < len; i++) {
      let x = 0
      for (let c = 0; c < k; c++) x += chans[c][i]
      // each sample sent is the mean of the context's samples it stands for, which keeps out what 16 kHz can't hold
      this.sum += x / k; this.count++; this.pos++
      if (this.pos < this.step) continue
      this.pos -= this.step
      const v = Math.max(-1, Math.min(1, this.sum / this.count))
      this.sum = 0; this.count = 0
      this.out[this.n++] = v < 0 ? v * 0x8000 : v * 0x7fff
      this.power += v * v
      if (this.n === CHUNK) {
        const loud = Math.sqrt(this.power / CHUNK) > LOUD
        this.port.postMessage({ pcm: this.out.buffer, loud }, [this.out.buffer])
        this.out = new Int16Array(CHUNK); this.n = 0; this.power = 0
      }
    }
    return true
  }
}
registerProcessor('face-hear', FaceHear)
