// The pure parts of the panel's recorder (src/claudopus/recorder.tsx): they touch nothing of the engine, and are kept out of the
// joined hooks file, which may not pass 1 MB
// Only the shape of a key the mod draws (letters, digits and - _ : . |, at most 96): anything else is kept as its length
export const keyShown = (key: unknown) => (typeof key === 'string' && /^[\w\-:.|]{1,96}$/.test(key) ? key : typeof key === 'string' ? `<${key.length}>` : undefined)
// Where in the mod a call came from: the function names on the way, from the stack, without paths
export const callerOf = () =>
  (new Error().stack ?? '')
    .split('\n')
    .slice(3, 7)
    .map(line => line.trim().replace(/^at /, '').replace(/\(.*[/\\]([^/\\]+)\)$/, '($1)').replace(/ \(.*\)$/, m => (m.length > 40 ? '' : m)))
    .filter(line => line && !line.startsWith('async') && !line.includes('node:'))
    .join(' < ')
    .slice(0, 200)
// What a drawing holds, as far as scroll and focus go: its keyed elements in order (keys only), inputs and where they sit
export const drawingShape = (drawing: unknown) => {
  const keys: string[] = []
  let nodes = 0
  const inputs: { key: string | undefined; before: number }[] = []
  const walk = (node: unknown, depth: number) => {
    if (!node || typeof node !== 'object' || nodes > 5000) return
    if (Array.isArray(node)) return void node.forEach(child => walk(child, depth))
    const el = node as { type?: unknown; key?: unknown; props?: Record<string, unknown>; children?: unknown }
    if (!el.props && el.key === undefined) return
    nodes += 1
    const type = typeof el.type === 'string' ? el.type : typeof el.type === 'function' ? (el.type as { name?: string }).name ?? '' : ''
    const key = keyShown(el.key ?? el.props?.key)
    if (/Input/i.test(type) || /-reply-|-field/.test(key ?? '')) inputs.push({ key, before: nodes })
    if (key && depth <= 6) keys.push(key)
    walk(el.children ?? el.props?.children, depth + 1)
  }
  walk(drawing, 0)
  return { nodes, inputs, keys: keys.slice(0, 120), sign: [...keys.join(',')].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7).toString(36) }
}
