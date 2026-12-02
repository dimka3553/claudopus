// The picture of a task's question with buttons, as an SVG (src/claudopus/pictures.tsx makes the PNG from it): it touches nothing
// of the engine, and is kept out of the joined hooks file, which may not pass 1 MB
const escapeXml = (text: string) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
// A line cut to what it has room for, at the end of a word
const cut = (text: string, most: number) => {
  const end = text.lastIndexOf(' ', most)
  return text.length <= most ? text : `${text.slice(0, end > most / 2 ? end : most)} …`
}
const QUESTION_W = 1200
const QUESTION_PAD = 56
const QUESTION_FONT = "-apple-system, 'SF Pro Text', 'Helvetica Neue', Helvetica, Arial, sans-serif"
// About how wide a letter is, as a share of its size: lines are broken by it, as an SVG breaks none itself
const LETTER_W = 0.5
const wrapped = (text: string, size: number, width: number, most: number) => {
  const per = Math.max(8, Math.floor(width / (size * LETTER_W)))
  const lines: string[] = []
  for (const para of text.split('\n')) {
    let line = ''
    for (const word of para.split(/\s+/).filter(Boolean)) {
      const next = line ? `${line} ${word}` : word
      if (next.length <= per) line = next
      else {
        if (line) lines.push(line)
        line = word.length > per ? `${word.slice(0, per - 1)}…` : word
      }
    }
    lines.push(line)
  }
  while (lines.length && !lines.at(-1)?.trim()) lines.pop()
  return lines.length > most ? [...lines.slice(0, most - 1), `${(lines[most - 1] ?? '').replace(/\s*\S*$/, '')} …`] : lines
}
// What the task said of each button in what the question is about: a line that begins with the button's words ("- Release it: …"),
// taken out of the rest
const choiceSaid = (details: string, choices: string[]) => {
  const lines = details.split('\n')
  const said = choices.map(choice => {
    const words = choice.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    const at = lines.findIndex(line => new RegExp(`^\\s*(?:[-*•]|\\d+[.)])?\\s*[*_"“']*${words}[*_"”']*\\s*(?:[:—–]|-\\s)\\s*(.+)$`, 'i').test(line))
    if (at < 0) return ''
    const [, text = ''] = new RegExp(`^\\s*(?:[-*•]|\\d+[.)])?\\s*[*_"“']*${words}[*_"”']*\\s*(?:[:—–]|-\\s)\\s*(.+)$`, 'i').exec(lines[at] ?? '') ?? []
    lines[at] = '\u0000'
    return text.trim().replace(/^\w/, c => c.toUpperCase())
  })
  return { said, rest: lines.filter(line => line !== '\u0000').join('\n').replace(/\n{3,}/g, '\n\n').trim() }
}
export const questionSvg = (title: string, text: string, details: string, choices: string[]) => {
  const inner = QUESTION_W - QUESTION_PAD * 2
  const { said, rest } = choiceSaid(details, choices)
  const cols = choices.length === 3 ? 3 : choices.length >= 2 ? 2 : 1
  const gap = 24
  const boxW = (inner - gap * (cols - 1)) / cols
  const parts: string[] = []
  let y = QUESTION_PAD
  const line = (words: string, size: number, color: string, x: number, weight = 400) => {
    y += Math.round(size * 1.35)
    parts.push(`<text x="${x}" y="${y}" font-family="${QUESTION_FONT}" font-size="${size}" font-weight="${weight}" fill="${color}">${escapeXml(words)}</text>`)
  }
  line(cut(`Question · ${title}`, 90), 22, '#a8a6a0', QUESTION_PAD)
  y += 10
  for (const one of wrapped(text, 40, inner, 4)) line(one, 40, '#f5a524', QUESTION_PAD, 600)
  if (rest) {
    y += 14
    for (const one of wrapped(rest, 24, inner, 12)) line(one, 24, '#d6d4ca', QUESTION_PAD)
  }
  y += 36
  // The buttons, a box each, in rows of `cols`
  for (let row = 0; row < choices.length; row += cols) {
    const inRow = choices.slice(row, row + cols)
    const bodies = inRow.map((choice, n) => ({ choice, n: row + n, lines: wrapped(said[row + n] ?? '', 22, boxW - 48, 8), head: wrapped(choice, 30, boxW - 104, 2) }))
    const boxH = Math.max(...bodies.map(one => 40 + one.head.length * 40 + (one.lines.length ? 14 + one.lines.length * 30 : 0) + 28))
    bodies.forEach((one, n) => {
      const x = QUESTION_PAD + n * (boxW + gap)
      parts.push(`<rect x="${x}" y="${y}" width="${boxW}" height="${boxH}" rx="16" fill="#34332f" stroke="#55534c" stroke-width="2"/>`)
      parts.push(`<circle cx="${x + 46}" cy="${y + 54}" r="22" fill="#f5a524"/><text x="${x + 46}" y="${y + 63}" text-anchor="middle" font-family="${QUESTION_FONT}" font-size="26" font-weight="700" fill="#262624">${one.n + 1}</text>`)
      one.head.forEach((words, k) => parts.push(`<text x="${x + 84}" y="${y + 64 + k * 40}" font-family="${QUESTION_FONT}" font-size="30" font-weight="600" fill="#f0eee6">${escapeXml(words)}</text>`))
      one.lines.forEach((words, k) => parts.push(`<text x="${x + 24}" y="${y + 40 + one.head.length * 40 + 14 + 24 + k * 30}" font-family="${QUESTION_FONT}" font-size="22" fill="#c9c7bd">${escapeXml(words)}</text>`))
    })
    y += boxH + gap
  }
  y += 8
  line('Press a button on the card, or answer in your own words.', 22, '#a8a6a0', QUESTION_PAD)
  const height = Math.ceil(y + QUESTION_PAD - 12)
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${QUESTION_W}" height="${height}" viewBox="0 0 ${QUESTION_W} ${height}"><rect width="${QUESTION_W}" height="${height}" fill="#262624"/>${parts.join('')}</svg>`
}
