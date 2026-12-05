// The ear of Claudopus's person (person.js loads it as an AudioWorklet, served by the room like its other scripts): the voice
// as it arrives, made mono sound at 16 kHz and passed to the page every hundredth of a second, each piece with the moment on
// the page's audio clock its last sample belongs to, so mouth.js can tell what her mouth should do and when. Silence is
// passed on too, as time that went by.
'use strict'
const RATE = 16000, CHUNK = 160

class MouthHear extends AudioWorkletProcessor {
  constructor() {
    super()
    this.step = sampleRate / RATE     // the context's samples in each one sent
    this.pos = 0; this.sum = 0; this.count = 0
    this.out = new Float32Array(CHUNK); this.n = 0
  }
  process(inputs) {
    const chans = inputs[0] || [], k = chans.length, len = k ? chans[0].length : 128
    for (let i = 0; i < len; i++) {
      let x = 0
      for (let c = 0; c < k; c++) x += chans[c][i]
      // each sample sent is the mean of the context's samples it stands for, which keeps out what 16 kHz can't hold
      this.sum += k ? x / k : 0; this.count++; this.pos++
      if (this.pos < this.step) continue
      this.pos -= this.step
      this.out[this.n++] = this.sum / this.count
      this.sum = 0; this.count = 0
      if (this.n === CHUNK) {
        this.port.postMessage({ pcm: this.out.buffer, end: currentTime + (i + 1) / sampleRate }, [this.out.buffer])
        this.out = new Float32Array(CHUNK); this.n = 0
      }
    }
    return true
  }
}
registerProcessor('mouth-hear', MouthHear)
