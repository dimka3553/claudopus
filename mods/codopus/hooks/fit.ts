// How big a drawing is as the app counts it, and whether it fits: pure, kept out of the joined hooks file (common.tsx uses it)
// The app's check of a tab's drawing before it draws it: at most 2000 parts (each element and each text in it), 32 elements deep
// and 262144 characters as sent. Past any of them it throws the drawing away whole, says nothing, and the tab shows "Nothing to
// show yet" until a drawing that fits comes (19 Nov: a task with 22 helpers and 206 ended commands). Codopus keeps every
// drawing under these, with room for what the engine adds as it sends one
export const FIT_PARTS = 1800
export const FIT_DEEP = 30
export const FIT_CHARS = 230_000
const fitsSeen = new WeakMap<object, boolean>()
// How big a drawing is as the app counts it: its parts, characters and depth, counted until one is past its limit, or to the end
// (`isWhole`) for the log to say by how much
export const drawingSize = (drawing: unknown, isWhole = false) => {
  let parts = 0
  let deepest = 0
  let chars = 0
  const walk = (node: unknown, depth: number) => {
    if (!isWhole && (parts > FIT_PARTS || chars > FIT_CHARS || deepest > FIT_DEEP)) return
    if (typeof node === 'string' || typeof node === 'number') return void ((parts += 1), (chars += String(node).length + 2))
    if (!node || typeof node !== 'object') return
    if (Array.isArray(node)) return void node.forEach(child => walk(child, depth))
    const el = node as { type?: unknown; props?: Record<string, unknown>; children?: unknown }
    if (!el.props && el.type === undefined) return
    parts += 1
    deepest = Math.max(deepest, depth + 1)
    const props: Record<string, unknown> = {}
    for (const [key, value] of Object.entries(el.props ?? {})) if (key !== 'children' && typeof value !== 'function' && value !== undefined) props[key] = value
    chars += JSON.stringify({ type: typeof el.type === 'string' ? el.type : '', props }).length + 14
    walk(el.children ?? el.props?.children, depth + 1)
  }
  walk(drawing, 0)
  return { parts, chars, deepest }
}
// What the log says of a drawing too big: each count beside its limit
export const sizeSaid = (drawing: unknown) => {
  const { parts, chars, deepest } = drawingSize(drawing, true)
  return `${parts} of ${FIT_PARTS} parts, ${chars} of ${FIT_CHARS} characters, ${deepest} of ${FIT_DEEP} deep`
}
export const drawingFits = (drawing: unknown) => {
  if (!drawing || typeof drawing !== 'object') return true
  const known = fitsSeen.get(drawing)
  if (known !== undefined) return known
  const { parts, chars, deepest } = drawingSize(drawing)
  const fits = parts <= FIT_PARTS && chars <= FIT_CHARS && deepest <= FIT_DEEP
  fitsSeen.set(drawing, fits)
  return fits
}
