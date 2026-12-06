// Builds the meeting room's whiteboard into ../board/: `npm install && node build.mjs` here, then commit ../board/.
// Excalidraw and React in one script with its styles and parts loaded only when needed (Mermaid's reader when a diagram is
// drawn), and Excalidraw's fonts served by the room itself. Left out: its translations (the room is in English), its font
// trimming for SVG copies, and its Chinese, Japanese and Korean handwriting font (12 MB; such words show in a system font).
import * as esbuild from 'esbuild'
import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const out = join(here, '..', 'board')
const dist = join(here, 'node_modules', '@excalidraw', 'excalidraw', 'dist', 'prod')
rmSync(out, { recursive: true, force: true })
mkdirSync(out, { recursive: true })

const trim = {
  name: 'trim',
  setup(b) {
    // Every translation but English becomes one empty part
    b.onResolve({ filter: /^\.\/locales\/[^/]+\.js$/ }, a => /\/en-[A-Z0-9]+\.js$/.test(a.path) ? undefined : { path: join(here, 'no-locale.js') })
    // Font trimming for SVG copies, which the room doesn't make
    b.onResolve({ filter: /^\.\/subset-(shared|worker)\.chunk\.js$/ }, () => ({ path: join(here, 'no-subset.js') }))
    // The handwriting font for Chinese, Japanese and Korean isn't shipped, so it isn't registered either (else every page
    // asks for its 200 files, from the room and then from a CDN the room's rules block)
    b.onLoad({ filter: /@excalidraw[\\/]excalidraw[\\/]dist[\\/]prod[\\/]chunk-[^\\/]+\.js$/ }, a => {
      let js = readFileSync(a.path, 'utf8')
      if (!js.includes('"Xiaolai"')) return undefined
      const before = js
      js = js.replace(/n\(Mn,\.\.\.b1\),/, '').replace('case Ie.Excalifont:return[Mn,Tn]', 'case Ie.Excalifont:return[Tn]')
      if (js.length !== before.length - 'n(Mn,...b1),'.length - 3) throw new Error('Excalidraw changed: look again at how its Xiaolai font is left out')
      // and no font is ever asked of a CDN: only the room's own copies
      const local = js.replace(/(\w+)\.push\(new URL\((\w+),(\w+)\.ASSETS_FALLBACK_URL\)\),\1/, '$1')
      if (local === js) throw new Error('Excalidraw changed: look again at how its fonts are kept off the CDN')
      js = local
      return { contents: js, loader: 'js' }
    })
    // Excalidraw's own Mermaid dialog uses the same reader as the room
    b.onResolve({ filter: /^@excalidraw\/mermaid-to-excalidraw$/ }, a =>
      a.importer.includes(join('@excalidraw', 'excalidraw', 'dist')) ? { path: join(here, 'node_modules', '@excalidraw', 'mermaid-to-excalidraw', 'dist', 'index.js') } : undefined)
  },
}

await esbuild.build({
  entryPoints: [join(here, 'board.jsx')],
  outdir: out,
  bundle: true,
  splitting: true,
  format: 'esm',
  minify: true,
  target: 'chrome110',
  jsx: 'automatic',
  conditions: ['production'],
  define: { 'process.env.NODE_ENV': '"production"', 'import.meta.env': '{}' },
  loader: { '.woff2': 'empty' },
  external: ['./fonts/*'],
  chunkNames: 'parts/[name]-[hash]',
  legalComments: 'none',
  plugins: [trim],
  logLevel: 'warning',
  tsconfigRaw: {},
})

for (const f of readdirSync(join(dist, 'fonts'))) if (f !== 'Xiaolai') cpSync(join(dist, 'fonts', f), join(out, 'fonts', f), { recursive: true })

let total = 0
const walk = d => { for (const f of readdirSync(d)) { const p = join(d, f); statSync(p).isDirectory() ? walk(p) : total += statSync(p).size } }
walk(out)
console.log('board: built into ' + out + ' · ' + (total / 1024 / 1024).toFixed(1) + ' MB')
