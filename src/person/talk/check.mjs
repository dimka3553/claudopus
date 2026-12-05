// check.mjs MOUTH.js MANIFEST.json CHECK.json: the page's hearing (meet/mouth.js) answers a second of her own sound as the
// network did when it was taught (train.py wrote those answers into check.json), and keeps its answers on a clock rightly.
// The room's test runs it (bin/meet.test.sh); it says what differs and ends with 1, or says nothing and ends with 0.
import { readFileSync } from 'node:fs'
const [mouth, manifest, checkFile] = process.argv.slice(2)
new Function(readFileSync(mouth, 'utf8'))()
const hear = JSON.parse(readFileSync(manifest, 'utf8')).talk.hear, check = JSON.parse(readFileSync(checkFile, 'utf8'))
const raw = Buffer.from(check.pcm, 'base64'), pcm = new Float32Array(raw.length / 2)
for (let i = 0; i < pcm.length; i++) pcm[i] = raw.readInt16LE(i * 2) / 32767
const wrong = []
const h = globalThis.roomMouth.hearing(hear)
// fed in pieces of a hundredth of a second, as the page gets it
const got = []
for (let i = 0; i < pcm.length; i += 160) got.push(...h.feed(pcm.subarray(i, i + 160)))
check.mix.forEach((want, k) => {
  const piece = check.first + k * check.step, mine = got.find(g => g.at === piece * hear.hop + hear.win / 2)
  if (!mine) return wrong.push('no answer for piece ' + piece)
  const far = Math.max(...want.map((v, i) => Math.abs(v - mine.mix[i])))
  if (far > 0.03) wrong.push('piece ' + piece + ' is ' + far.toFixed(3) + ' from what was taught')
})
if (got.some(g => Math.abs(g.mix.reduce((a, b) => a + b, 0) - 1) > 1e-3)) wrong.push('a mix is not one whole')
if (h.ahead !== Math.max(...hear.offsets) * hear.hop + hear.win / 2) wrong.push('it says it answers ' + h.ahead + ' samples late')
if (h.shapes !== check.names.length) wrong.push('it knows ' + h.shapes + ' shapes, the set ' + check.names.length)
// silence is the mouth at rest
h.reset()
const quiet = h.feed(new Float32Array(16000)).pop()
if (!(quiet && quiet.mix[0] > 0.8)) wrong.push('in silence the mouth is not at rest: ' + (quiet ? quiet.mix[0].toFixed(2) : 'no answer'))
// the clock: between two answers the mix lies between them, and long after the last there is none
const t = globalThis.roomMouth.track({ sharp: 1, steady: 0 }), a = new Float32Array(h.shapes), b = new Float32Array(h.shapes)
a[0] = 1; b[1] = 1
t.add(1, a); t.add(1.01, b)
const into = new Float32Array(h.shapes)
if (!(t.at(1.005, into) && Math.abs(into[0] - 0.5) < 1e-3 && Math.abs(into[1] - 0.5) < 1e-3)) wrong.push('between two answers the mix is not between them')
if (t.at(2, into) !== null || t.at(0.5, into) !== null) wrong.push('it answers for a moment it never heard')
if (wrong.length) { console.log(wrong.join('\n')); process.exit(1) }
