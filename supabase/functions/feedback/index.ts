// Feedback from Codopus's panel: POST { mode: 'anonymized' | 'full', problem, report, version, setup }, report empty when only the person's words go, sent only on the person's own
// press after they saw every word of it. Kept in the feedback table (supabase/feedback.sql) and opened as an issue in a private
// repo (FEEDBACK_REPO), with a token that can only open issues there (FEEDBACK_GITHUB_TOKEN), held here and never in the plugin.
// Answers { ok: true } or { ok: false, error }, where error is 'bad', 'too_many' or 'failed'
const API = Deno.env.get('SUPABASE_URL') ?? ''
const SERVICE = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
const TOKEN = Deno.env.get('FEEDBACK_GITHUB_TOKEN') ?? ''
const REPO = Deno.env.get('FEEDBACK_REPO') ?? ''
const HEADERS = { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' }
const answer = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: HEADERS })

const call = async (fn: string, args: Record<string, unknown>) => {
  const r = await fetch(`${API}/rest/v1/rpc/${fn}`, { method: 'POST', headers: { apikey: SERVICE, Authorization: `Bearer ${SERVICE}`, 'Content-Type': 'application/json' }, body: JSON.stringify(args) })
  return r.ok ? r.json().catch(() => null) : null
}
// Who sent it, as a salted hash of their address alone, so a flood can be held back without keeping anyone's address
const senderOf = async (req: Request) => {
  const ip = (req.headers.get('x-forwarded-for') ?? '').split(',')[0].trim() || req.headers.get('cf-connecting-ip') || ''
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`codopus-feedback:${SERVICE.slice(-16)}:${ip}`))
  return [...new Uint8Array(bytes)].map(b => b.toString(16).padStart(2, '0')).join('').slice(0, 32)
}
const ISSUE_MOST = 60000
const issueOf = (mode: string, problem: string, report: string, version: string, setup: string) => {
  const head = `**What they said:**\n\n${problem.split('\n').map(line => `> ${line}`).join('\n')}\n\n**Sent:** ${mode === 'full' ? 'in full' : 'anonymized'} · ${report ? 'with evidence' : 'their words only'}\n\n**Setup:** ${setup || `Codopus ${version || 'unknown'}`}\n\n${report ? '---\n\n' : ''}`
  const room = ISSUE_MOST - head.length
  return head + (report.length > room ? `${report.slice(0, room - 80)}\n\n…(cut here; the whole report is in the feedback table)` : report)
}
const open = async (title: string, body: string, mode: string) => {
  if (!TOKEN || !REPO) return ''
  const r = await fetch(`https://api.github.com/repos/${REPO}/issues`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${TOKEN}`, Accept: 'application/vnd.github+json', 'User-Agent': 'codopus-feedback', 'Content-Type': 'application/json' },
    body: JSON.stringify({ title, body, labels: ['feedback', mode] }),
  }).catch(() => null)
  return r && r.ok ? ((await r.json().catch(() => ({}))) as { html_url?: string }).html_url ?? '' : ''
}

Deno.serve(async req => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: { ...HEADERS, 'Access-Control-Allow-Headers': 'content-type, apikey, authorization' } })
  if (req.method !== 'POST') return answer({ ok: false, error: 'bad' }, 405)
  const raw = await req.text().catch(() => '')
  if (raw.length > 200_000) return answer({ ok: false, error: 'bad' }, 413)
  let got: Record<string, unknown> = {}
  try {
    got = JSON.parse(raw)
  } catch {
    return answer({ ok: false, error: 'bad' }, 400)
  }
  const text = (v: unknown) => (typeof v === 'string' ? v.replace(/\r\n/g, '\n') : '')
  const mode = got.mode === 'full' ? 'full' : got.mode === 'anonymized' ? 'anonymized' : ''
  const problem = text(got.problem).trim()
  const report = text(got.report)
  const version = text(got.version).slice(0, 40)
  const setup = text(got.setup).replace(/\s+/g, ' ').slice(0, 300)
  if (!mode || !problem || problem.length > 4000 || report.length > 100_000) return answer({ ok: false, error: 'bad' }, 400)
  const kept = (await call('fb_keep', { p_mode: mode, p_problem: problem, p_report: report, p_version: version, p_sender: await senderOf(req), p_setup: setup })) as { id?: string; error?: string } | null
  if (!kept?.id) return answer({ ok: false, error: kept?.error === 'too_many' ? 'too_many' : 'failed' }, kept?.error === 'too_many' ? 429 : 500)
  const title = `Feedback: ${problem.replace(/\s+/g, ' ').slice(0, 80)}${problem.length > 80 ? '…' : ''}`
  const issue = await open(title, issueOf(mode, problem, report, version, setup), mode)
  if (issue) await call('fb_issue', { p_id: kept.id, p_issue: issue })
  return answer({ ok: true })
})
