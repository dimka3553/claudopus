// Where each thing a task made is: worked out from facts, never from the task's words. A link by what it is; a file outside any repo
// is on this computer; code or a file in a repo by where its repo's branch stands: merged into main, in an open pull request, saved on
// the remote, or only here. What runs git and gh, and when, the parts of src/codopus keep (files.tsx); here only what they find
// becomes a place, and its words
import type { CodeFile, FilesMade, Made, MadeKind, MadePlace, RepoPlace } from '../types'

// Looked at again this often while any of it is not live yet
export const PLACE_AGAIN = 3 * 60_000
// One repo's facts: its tip and branch (or those given, for a repo whose worktree is gone, read in the repo itself), whether main
// on the remote holds the tip, whether the branch on the remote does, and which of the files given are not committed
export const PLACE_FACTS = `# where the work is
cd "$1" 2>/dev/null || exit 3; s=$2; b=$3; shift 3
[ -n "$s" ] || s=$(git rev-parse -q --verify HEAD); [ -n "$b" ] || b=$(git symbolic-ref -q --short HEAD)
echo "sha=$s"; echo "branch=$b"; echo "repo=$(git rev-parse --path-format=absolute --git-common-dir 2>/dev/null)"; echo "origin=$(git remote get-url origin 2>/dev/null)"
m=$(git symbolic-ref -q refs/remotes/origin/HEAD || echo refs/remotes/origin/main)
[ -n "$s" ] && git merge-base --is-ancestor "$s" "$m" 2>/dev/null && echo live=1
[ -n "$s" ] && [ -n "$b" ] && git merge-base --is-ancestor "$s" "refs/remotes/origin/$b" 2>/dev/null && echo pushed=1
echo status=; [ $# -gt 0 ] && git status --porcelain -z --ignored --untracked-files=all -- "$@"; :`
// A branch's pull requests, where gh is there (none where it is not)
export const PULLS = `# its pull requests
PATH="$PATH:/opt/homebrew/bin:/usr/local/bin"; command -v gh >/dev/null || exit 127; cd "$1" && exec gh pr list --head "$2" --state all --limit 5 --json state,headRefOid,url`
export type Pull = { state?: string; headRefOid?: string; url?: string }
export type Facts = Record<string, string> & { dirty: string }

const ARTIFACT = /^https?:\/\/claude\.ai\/(public\/)?artifacts?\//i
export const isOnline = (one: { kind: MadeKind }) => one.kind === 'link' || one.kind === 'artifact'
export const linkPlace = (link: string): MadePlace =>
  ARTIFACT.test(link) ? 'published' : /^https?:\/\/[^/]+\/[^/]+\/[^/]+\/(pull|-\/merge_requests)\/\d+/i.test(link) ? 'pull' : /^https?:\/\/[^/]+\/[^/]+\/[^/]+\/releases(\/|$)/i.test(link) ? 'release' : /staging/i.test(/^https?:\/\/([^/]+)/i.exec(link)?.[1] ?? '') ? 'staging' : 'live'
export const whereOf = (one: Made) => one.where ?? (isOnline(one) ? linkPlace(one.path) : undefined)

// The words: a link says what it is (a pull request, a release), a file where it stands. `computer`: what this one is called, Mac
// or computer
const PLACE_WORDS = { live: 'Live', pull: 'In a pull request', branch: 'Saved as a branch', release: 'Live', published: 'Published', staging: 'On staging' }
export const placeWord = (place: MadePlace | undefined, isLink: boolean, computer: string) =>
  !place ? '' : place === 'mac' ? `On this ${computer}` : isLink && place === 'pull' ? 'Pull request' : isLink && place === 'release' ? 'Release' : PLACE_WORDS[place]
// One place for all of several files, or none; the place most of them are in
export const oneWord = (words: string[]) => (new Set(words).size === 1 ? (words[0] ?? '') : '')
export const mostWord = (words: string[]) => words.slice().sort((a, b) => words.filter(one => one === b).length - words.filter(one => one === a).length)[0] ?? ''
// The words under a tile: its files' one place
export const thingWord = (files: Made[], computer: string) => oneWord(files.map(one => placeWord(whereOf(one), isOnline(one), computer)))
// A kind of changed files: where most of them are, and the page of that place where it has one
export const groupPlace = (all: CodeFile[], repos: RepoPlace[], computer: string) => {
  const where = mostWord(all.map(one => placeWord(one.where, false, computer)))
  const url = repos.find(repo => placeWord(repo.place, false, computer) === where && all.some(one => placeWord(one.where, false, computer) === where && one.path.startsWith(`${repo.top}/`)))?.url
  return { where, url }
}
// A changed file's own place, where it is not its kind's
export const ownWord = (one: CodeFile, kind: string, computer: string) => (placeWord(one.where, false, computer) === kind ? '' : placeWord(one.where, false, computer))
// Drawn small and grey under a tile's name
export const PLACE_W = 104
export const placeSvg = (words: string, font: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${PLACE_W}" height="16" viewBox="0 0 ${PLACE_W} 16"><text x="0" y="12" font-size="11" ${font} fill="#9a9890">${words.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</text></svg>`

// Placed once and all live: never looked at again
export const isSettled = (files: FilesMade) => !(files.made.length || files.code) || Boolean(files.placed?.repos.every(one => one.place === 'live'))
// What PLACE_FACTS said, as facts (with the files not committed under `dirty`), or nothing where it said none
export const factsOf = (said: string): Facts | undefined => {
  const [head = '', dirty = ''] = said.split('\nstatus=\n')
  const fact = Object.fromEntries(
    head
      .split('\n')
      .filter(line => line.includes('='))
      .map(line => [line.slice(0, line.indexOf('=')), line.slice(line.indexOf('=') + 1)]),
  )
  return 'sha' in fact ? { ...fact, dirty } : undefined
}
// The branch whose pull requests tell its place: none once main holds it
export const pullsWanted = (fact: Facts) => (fact.live ? '' : (fact.branch ?? ''))
// One repo's place from its facts and its branch's pull requests, with the files in it not committed
export const repoPlace = (top: string, known: RepoPlace | undefined, fact: Facts, pulls: Pull[]) => {
  const { sha = '', branch = '' } = fact
  const site = /github\.com[:/]([^/\s]+\/[^/\s]+?)(\.git)?\/?$/i.exec(fact.origin ?? '')?.[1]
  const pull = pulls.find(one => one.headRefOid === sha) ?? (fact.pushed ? pulls.find(one => one.state !== 'CLOSED') : undefined)
  const place: MadePlace = !sha ? 'mac' : fact.live || pull?.state === 'MERGED' ? 'live' : !fact.pushed && !pull ? 'mac' : pull?.state === 'OPEN' ? 'pull' : 'branch'
  const url = pull?.url ?? (site && place === 'live' ? `https://github.com/${site}/commit/${sha}` : site && place === 'branch' ? `https://github.com/${site}/tree/${branch}` : undefined)
  const repo: RepoPlace = { top, ...(fact.repo || known?.repo ? { repo: fact.repo || known?.repo } : {}), ...(branch ? { branch } : {}), ...(sha ? { sha } : {}), place, ...(url ? { url } : {}) }
  return { repo, dirty: fact.dirty.split('\0').filter(Boolean).map(one => one.slice(3)) }
}
export const topOfCode = (one: CodeFile) => one.path.slice(0, one.path.length - one.inRepo.length - 1)
// What a task made with where each is: `repos` as found, `dirty` the files not committed in each, `madeTop` the repo each file of
// its own is in ('' for none, missing where it is not here to look at)
export const placedFrom = (files: FilesMade, repos: RepoPlace[], dirty: Map<string, string[]>, madeTop: Map<string, string>, at: number): FilesMade => {
  const placeIn = (top: string, inRepo: string): MadePlace | undefined => {
    const repo = repos.find(one => one.top === top)
    return repo && (dirty.get(top) ?? []).some(one => one === inRepo || (one.endsWith('/') && inRepo.startsWith(one))) ? 'mac' : repo?.place
  }
  const made = files.made.map(one => {
    const top = madeTop.get(one.path)
    const where = isOnline(one) ? linkPlace(one.path) : top === undefined ? one.where : top ? (placeIn(top, one.path.slice(top.length + 1)) ?? one.where) : 'mac'
    return where ? { ...one, where } : one
  })
  const code = files.code?.files ? { ...files.code, files: files.code.files.map(one => ({ ...one, where: placeIn(topOfCode(one), one.inRepo) ?? one.where })) } : files.code
  return { ...files, made, ...(code ? { code } : {}), placed: { at, repos } }
}
// Where a result's work is as a whole, in a few words, or nothing where that is not known: its code and files in repos by the least
// far along of them, else its links by what they are, else its files on this computer
export const placeOfWork = (files: FilesMade, computer = 'Mac'): string => {
  const tops = (files.placed?.repos ?? []).map(one => `${one.top}/`)
  const inRepos = [...(files.code?.files ?? []).map(one => one.where), ...files.made.filter(one => !isOnline(one) && tops.some(top => one.path.startsWith(top))).map(one => one.where)]
  const most = (['mac', 'branch', 'pull', 'live'] as MadePlace[]).find(place => inRepos.includes(place))
  if (most) return placeWord(most, false, computer)
  const links = files.made.filter(isOnline).map(whereOf)
  const link = (['release', 'pull', 'staging', 'published', 'live'] as MadePlace[]).find(place => links.includes(place))
  return link ? placeWord(link, false, computer) : files.made.some(one => one.where === 'mac') ? placeWord('mac', false, computer) : ''
}

// What runs commands and looks at files for the places, given by the part that may: whether a file is here, the repo a folder is
// in, a command's end, and the time now
export type Look = { exists: (path: string) => Promise<boolean>; top: (folder: string) => Promise<string>; run: (argv: string[]) => Promise<{ exitCode: number; stdout: string } | undefined>; now: () => Promise<number> }
// A branch's pull requests, looked at once in PLACE_AGAIN
const pullsOf = new Map<string, { at: number; pulls: Pull[] }>()
const pullsFor = async (look: Look, folder: string, branch: string) => {
  const was = pullsOf.get(`${folder}:${branch}`)
  const now = await look.now()
  if (was && now - was.at < PLACE_AGAIN) return was.pulls
  const r = await look.run(['sh', '-c', PULLS, 'sh', folder, branch])
  let said: unknown = []
  try {
    said = r?.exitCode === 0 ? JSON.parse(r.stdout) : []
  } catch {}
  const pulls = Array.isArray(said) ? (said as Pull[]) : []
  if (pullsOf.size > 200) pullsOf.clear()
  pullsOf.set(`${folder}:${branch}`, { at: now, pulls })
  return pulls
}
// One repo's place; its folder gone, as a worktree is once merged, its repo is asked of the tip and branch it had
const repoPlaceOf = async (look: Look, top: string, known: RepoPlace | undefined, paths: string[]) => {
  const facts = (at: string, given: string[]) => look.run(['sh', '-c', PLACE_FACTS, 'sh', at, ...given])
  let r = await facts(top, ['', '', ...paths])
  const at = r?.exitCode === 3 && known?.repo ? known.repo : top
  if (at !== top) r = await facts(at, [known?.sha ?? '', known?.branch ?? ''])
  const fact = r?.exitCode === 0 ? factsOf(r.stdout) : undefined
  return fact && repoPlace(top, known, fact, pullsWanted(fact) ? await pullsFor(look, at, pullsWanted(fact)) : [])
}
// What a task made, each with where it is, and its repos' facts kept to look again from (`before`: those it was placed with
// before); at most `most` of its files looked at. Where looking fails, it keeps the places it had, looked at now
export const placeWith = async (look: Look, files: FilesMade, before: RepoPlace[] = [], most = 300): Promise<FilesMade> => {
  try {
    return await placing(look, files, before, most)
  } catch {
    return { ...files, placed: { at: await look.now().catch(() => Date.now()), repos: files.placed?.repos ?? [] } }
  }
}
const placing = async (look: Look, files: FilesMade, before: RepoPlace[], most: number): Promise<FilesMade> => {
  const tops = new Map<string, string[]>()
  const add = (top: string, inRepo: string) => tops.set(top, [...(tops.get(top) ?? []), inRepo])
  for (const one of files.code?.files ?? []) add(topOfCode(one), one.inRepo)
  const madeTop = new Map<string, string>()
  for (const one of files.made.slice(0, most)) {
    if (isOnline(one) || !(await look.exists(one.path).catch(() => false))) continue
    const top = await look.top(one.path.slice(0, one.path.lastIndexOf('/')))
    madeTop.set(one.path, top && one.path.startsWith(`${top}/`) ? top : '')
    if (madeTop.get(one.path)) add(top, one.path.slice(top.length + 1))
  }
  const repos: RepoPlace[] = []
  const dirty = new Map<string, string[]>()
  for (const [top, paths] of tops) {
    const was = [...before, ...(files.placed?.repos ?? [])].filter(one => one.top === top).at(-1)
    const found = await repoPlaceOf(look, top, was, paths.slice(0, most)).catch(() => undefined)
    if (found) (repos.push(found.repo), dirty.set(top, found.dirty))
    else if (was) repos.push(was)
  }
  return placedFrom(files, repos, dirty, madeTop, await look.now())
}
