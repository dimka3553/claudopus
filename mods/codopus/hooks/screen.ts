// A task's own screen (bin/screen, screen/main.swift): what the hooks read and say of it, with no engine in it

// The screen a card serves now, by name: its background command `…/bin/screen NAME start`, for as long as that runs (the card
// drops the command as it ends, so the screen is never said to be there once it has gone)
const START = /(?:^|[\s'"/\\])bin[\\/]screen['"]?\s+([A-Za-z0-9][A-Za-z0-9._-]*)\s+start\b/
// A command read with the shell's plain variables put in, as set earlier in the same command: 10 Dec, a task started its screen as
// `B=/…/bin; $B/screen NAME start`, so its card showed it as a server with no View screen, and its Touch ID question was told it
// had no screen and showed only Answer in words
const SET = /(?:^|[\s;&|(])([A-Za-z_]\w*)=(?:'([^']*)'|"([^"$`\\]*)"|([^\s;&|'"`$()<>]*))(?=[\s;&|)]|$)/g
export const withValues = (command: string) => {
  if (!command.includes('$')) return command
  const set = [...command.matchAll(SET)].map(m => ({ at: m.index ?? 0, name: m[1] ?? '', value: m[2] ?? m[3] ?? m[4] ?? '' }))
  return set.length
    ? command.replace(/\$(?:\{([A-Za-z_]\w*)\}|([A-Za-z_]\w*))/g, (whole, braced: string | undefined, plain: string | undefined, at: number) => {
        const name = braced ?? plain
        let value: string | undefined
        for (const one of set) if (one.name === name && one.at < at) value = one.value
        return value ?? whole
      })
    : command
}
export const screenOf = (card: { bg?: { cmd?: string }[] } | undefined): string | undefined => {
  for (const one of card?.bg ?? []) {
    const name = START.exec(withValues(one.cmd ?? ''))?.[1]
    if (name) return name
  }
  return undefined
}
export const isScreenStart = (cmd: string) => START.test(withValues(cmd))
// A task's screen is its own: the screens a command names (`…/bin/screen NAME verb`), and the first of them that a card not of
// the asking task's own serves, with that card (10 Dec, the person: "I need you to make sure that the screens are individual to
// the agent"; nothing had stopped a task from pressing on the screen of another task of its chat by naming it)
const NAMED = /(?:^|[\s'"/\\])bin[\\/]screen['"]?\s+([A-Za-z0-9][A-Za-z0-9._-]*)\s+[a-z]/g
export const screensNamed = (command: string) => [...new Set([...withValues(command).matchAll(NAMED)].map(m => m[1] ?? ''))].filter(Boolean)
export const othersScreen = <T extends { bg?: { cmd?: string }[] }>(command: string, cards: T[], isOwn: (card: T) => boolean): { name: string; card: T } | undefined => {
  for (const name of screensNamed(command)) {
    const serving = cards.filter(one => screenOf(one) === name)
    if (serving[0] && !serving.some(isOwn)) return { name, card: serving[0] }
  }
  return undefined
}
export const NOT_YOUR_SCREEN = (name: string, title: string, runner: string, own: string) =>
  `Not run: \`${name}\` is the screen of the task "${title}", which has it now, and each task's screen is its own: nothing of yours opens, presses or reads there. Use a screen of your own${own ? `, \`${runner} ${own} start\` in the background if it is not running yet` : ", started in the background under your own scratch folder's name"}.`
// Its command's row: always these words, never the task's or the small model's (9 Dec, a row read "Server · Start a separate
// hidden screen for Codopus", and the person: "Can we not have such a concept as a hidden screen?")
export const SCREEN_ROW = 'Its own screen'

// Its row's second line, under the task or helper that serves it, and the button that opens the person's window onto it, on
// that row and on a question (10 Dec, the person: "we don't display it as one of the servers running", "viewing the screen should
// come as one of the things inside of the tree")
export const SCREEN_LINE = 'In use now'
export const SCREEN_IDLE_LINE = 'Not in use now'
export const VIEW_SCREEN = 'View screen'
// A screen that waits for one of the Mac's few places is not there yet: its card says so and has no View screen, which would open
// nothing (10 Dec, the person pressed it twice on such a card: "when I'm clicking "View Screen," it's not doing anything"). The
// runner says so itself (bin/screen: "Waiting for a screen: …") until the screen says it is ready
export const SCREEN_WAITS_LINE = 'Waiting for a free screen'
export const SCREEN_WAITING = /^Waiting for a screen/
// A press that comes as the screen is still starting opens the window as soon as the screen is there: asked again for this long
export const NOT_THERE = 4
export const VIEW_TRIES = 40
export const VIEW_GAP_MS = 500
// The line and View screen show for as long as the task's screen runs (9 Dec, the person: "If it's using the screen, I should be
// able to click View Screen, because otherwise, how do I know what it's doing?", "there should be a button for me to be able to
// see it if I want to"). The line says Using only while the task works there, the person's window is open, or a question asks
// for their hands there (8 Dec: "sometimes it's using the screen, but it's doing nothing on that screen, so I'm confused"). The
// screen says so itself: its last line is one of these once nothing has used it for a minute, from its start until its first
// use, and while its browser rests or is closed (screen/main.swift `say`, unused). View screen brings a resting or closed
// browser back with its pages
export const SCREEN_IDLE = /^(Nothing is using the screen|Its own screen is ready|Closed its browser, unused|Its browser rests)/
// While that window is open the same button reads this and closes it; `closing` ends when the window is closed by any means (exit 8: still open)
export const HIDE_SCREEN = 'Hide screen'
export const screenHide = (runner: string, name: string) => [runner, name, 'hide']
export const screenClosing = (runner: string, name: string) => [runner, name, 'closing']
export const CLOSING_OPEN = 8
// The screens whose person's window is open now, by name: their button reads Hide screen; the window's end, any way, clears it
export const viewing = new Set<string>()
export const viewLabel = (name: string | undefined) => (name && viewing.has(name) ? HIDE_SCREEN : VIEW_SCREEN)
// Asks `closing` again while it says the window is still open (each ask is cut short), then clears the name
export const watchOpen = async (name: string, ask: () => Promise<{ exitCode?: number } | undefined>, done: () => void) => {
  try {
    while ((await ask())?.exitCode === CLOSING_OPEN) continue
  } finally {
    viewing.delete(name)
    done()
  }
}

// What the runner is given to open that window: with the person's hands on it for a question that asks for them
export const screenView = (runner: string, name: string, title: string, isTheirs: boolean) => [runner, name, 'view', ...(isTheirs ? ['--control'] : []), '--title', title]
// What waits for the person to hand it back, and what that counts as on the question: the window's own button
export const screenWait = (runner: string, name: string) => [runner, name, 'wait']
export const SCREEN_WAIT_MS = 600_000
export const SCREEN_WAITS = 36
export const HANDED_BACK = 'Hand back'
// Their window closed while their hands were on the screen is no Hand back (the runner's wait ends with this exit): the question
// stays on the card, which says so, and the task is told to look and to carry on only if the step is done (8 Dec, the person:
// "when I closed it, it assumed that I'm giving the control back to it ... Until it got what it needed, I still didn't give it
// back the computer exactly. Maybe it should still keep asking")
export const SCREEN_CLOSED = 6
export const CLOSED_LABEL = 'Closed the screen'
export const CLOSED_LINE = "You closed the screen without Hand back, so this is still open. View screen opens it again."
export const CLOSED_TOLD = (runner: string, name: string) =>
  `{Name} closed their window onto your screen without pressing Hand back, so they have not said the step is done: your question stays open on your card with its View screen button, and the card tells them so. Read your screen now (\`${runner} ${name} look\`) and press nothing. If what you asked for is done there, carry on and clear the question (\`ask\` with empty \`text\`). If it is not, leave the page as it is and end your step: their Hand back from that window answers the question and starts you again. Do not ask again meanwhile.`
export const screenStop = (runner: string, name: string) => [runner, name, 'stop']
// Stop on a screen's row ends that one screen, and its task is told the person stopped it (10 Dec, the person: "I would remove the
// button to stop all screens. I think we should just have control screen by screen")
export const SCREEN_STOPPED = (who: string, them: string) =>
  `${who} stopped your own screen from the panel, so it is removed and what was open on it closed. Do not start it again unless ${them} asks you to: carry on without it, and say in your report which step was left undone.`

// A task's own command that opens the person's window onto its screen: that window is the person's, opened from View screen when
// the task asks for them, never by the task (7 Dec, the person: "show me that screen only when it really needs me")
const VIEW = /(?:^|[\s'"/\\])bin[\\/]screen['"]?\s+[A-Za-z0-9][A-Za-z0-9._-]*\s+view\b/
export const opensView = (command: string) => VIEW.test(withValues(command))
export const NO_VIEW = (who: string) =>
  `Not run: ${who}'s window onto your screen opens only from View screen, when you need them, or whenever they want to look. Do your part there yourself, and when only they can do a step, open its page and ask with \`ask\` and \`screen: true\`, which gives your question that button.`

// What a task is told of a question asked with `screen`: shown with the button, or left out with no screen of its own running
export const SCREEN_ASKED = (who: string, runner: string, name: string, isOpen = false) =>
  `${isOpen ? ` As it asks for a fingerprint, the window onto your screen was opened in front of ${who} at once, their hands on it, with no press of theirs.` : ''}`
  + ` It has a View screen button and no others: a press opens a window onto your screen in front of everything on ${who}'s own screen, their mouse and keyboard working it, and your clicks and keys there are refused until they hand it back. Their Hand back is the answer: it comes to you as their press of "${HANDED_BACK}", and the screen is yours again. If they answer in words instead, take the screen back with \`${runner} ${name} back\`. Closing that window is no Hand back: you are told, and the question stays open. After a Hand back, look at the screen yourself: where the step is not done, ask again the same way, saying what the page shows now.`
// A question for what only the person's hands do on the task's screen is about that screen, said with `screen` or not, while one
// serves (10 Dec: a Touch ID question with no View screen left the person nothing to press)
const HANDS_THERE = /\b(?:touch id|face id|fingerprint|passkey|captcha|security key|i'?m not a robot)\b/i
export const handsOnScreen = (words: string) => HANDS_THERE.test(words)
// Touch ID's prompt, for a passkey or a password the Mac fills in, shows on the task's screen, over its browser, and takes the
// finger on the person's own Mac's sensor (9 and 10 Dec, passkeys made and used that way): the question says where the prompt is
const TOUCH = /\b(?:touch id|fingerprint|passkey)\b/i
export const asksTouch = (words: string) => TOUCH.test(words)
export const TOUCH_LINE = "The Touch ID prompt is in the window that opens. Put your finger on your Mac's Touch ID sensor, then press Hand back."
export const SCREEN_MISSING = (runner: string) =>
  ` \`screen\` was left out: you have no screen of your own running. Start one in the background with \`${runner} NAME start\`, open the page there, then ask again.`

// A question for the person's hands on the task's screen is shown only once the screen stands where their hands are needed (8 Dec,
// the person: "it should just go itself. Where it can't do something, it should ask me, but it should already be on the screen
// when it's asking, not before it's on the screen". A task asked them to top up fal.ai from fal's sign-in page, as it "did not know
// which sign-in method" the account used, and later signed in itself with two presses of Continue with Google; the rules already
// said to open the page first, filled in, and words alone did not hold). Before the question is shown, the hooks read the page
// that shows there (`screen NAME js PAGE_JS`) and turn it back while it is a sign-in page, not the page the question names, or a
// page whose payment step is still behind its own button, saying what to do next. A screen that shows no browser page passes
export const PAGE_JS = `(()=>{const D=document,V=e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return r.width>0&&r.height>0&&s.visibility!='hidden'&&s.display!='none'},Q=s=>[...D.querySelectorAll(s)].filter(V),T=e=>(e.innerText||e.value||e.getAttribute('aria-label')||e.title||'').trim().replace(/\\s+/g,' ');return JSON.stringify({url:location.href,title:D.title,heading:Q('h1,h2,[role=heading]').map(T).find(Boolean)||'',password:Q('input[type=password]').length>0,user:Q('input[type=email],input[autocomplete~=username],input[name*=email i],input[id*=email i],input[name=username],input[name=login]').length>0,code:Q('input[autocomplete=one-time-code]').length>0,typing:(a=>!!a&&a!=D.body&&a.matches('input,textarea,select,iframe,[contenteditable=true]'))(D.activeElement),pay:Q('iframe[name^=__privateStripe],iframe[src*="js.stripe.com"],iframe[src*=paypal],iframe[src*=braintree],iframe[src*=adyen],iframe[src*=checkout],input[autocomplete^=cc-],input[name*=cardnumber i],input[name*=card_number i]').length>0,names:[...new Set(Q('a,button,[role=button],input[type=submit],input[type=button]').map(T).filter(t=>t&&t.length<50))].slice(0,80)})})()`
export type ScreenPage = { url: string; title: string; heading: string; password: boolean; user: boolean; code: boolean; typing: boolean; pay: boolean; names: string[] }
export const pageOf = (out: string): ScreenPage | undefined => {
  try {
    const p = JSON.parse(out.trim()) as Partial<ScreenPage>
    if (typeof p.url !== 'string' || !/^https?:/.test(p.url)) return undefined
    return { url: p.url, title: String(p.title ?? ''), heading: String(p.heading ?? ''), password: p.password === true, user: p.user === true, code: p.code === true, typing: p.typing === true, pay: p.pay === true, names: Array.isArray(p.names) ? p.names.map(String) : [] }
  } catch {
    return undefined
  }
}
const hostOf = (url: string) => url.replace(/^[a-z][a-z0-9+.-]*:\/\//i, '').replace(/[/?#:].*$/, '').replace(/^www\./, '').toLowerCase()
const baseOf = (host: string) => {
  const parts = host.split('.')
  return parts.slice(parts.length > 2 && /^(?:co|com|org|net|ac|gov|edu)$/.test(parts[parts.length - 2] ?? '') ? -3 : -2).join('.')
}
const SIGN_HOST = /^(?:accounts\.google\.com|login\.|auth\.|signin\.|sso\.|id\.|appleid\.apple\.com)/
const SIGN_PATH = /\/(?:log-?in|sign-?in|auth|sso|oauth2?|session\/new|users\/sign_in)(?:[/?#]|$)/i
const SIGN_SAID = /\b(?:sign(?:ing)? ?in|log ?in|login|welcome back|welcome to|choose an account)\b/i
const VIA = /^(?:(?:continue|sign in|log in|login|sign up) with\b.*|google|github|microsoft|apple|gitlab|sign in with passkey|use a passkey)$/i
export const isSignInPage = (p: ScreenPage) => {
  const via = p.names.some(one => VIA.test(one))
  const said = SIGN_SAID.test(`${p.title} ${p.heading}`)
  const at = SIGN_HOST.test(hostOf(p.url)) || SIGN_PATH.test(p.url.replace(/^[a-z]+:\/\/[^/]+/i, ''))
  return p.password || /^accounts\.google\.com$/.test(hostOf(p.url)) || ((via || p.user) && (at || said))
}
// What only the person's hands give on a sign-in page: no box above the chat does these
const HANDS_ONLY = /captcha|puzzle|passkey|touch id|face id|fingerprint|security key|qr code|creates? (?:the|an|your) account|accept\w* (?:the |its |their )?terms/i
const LINKS = /\bhttps?:\/\/[^\s)"'<>\]]+|\b(?:[a-z0-9-]+\.)+[a-z]{2,}\/[^\s)"'<>\]]*/gi
const PAY_HOST = /(?:^|\.)(?:stripe\.com|paypal\.com|paddle\.com|lemonsqueezy\.com|chargebee\.com|braintreegateway\.com|adyen\.com)$|^(?:checkout|pay|billing)\./
const MONEY = /\b(?:top(?:s|ping)? ?-?up|pay|payment|card details|add (?:credits?|funds)|checkout|purchase|buy|subscribe|upgrade)\b/i
const OPENS_PAY = /^(?:add (?:credits?|funds|balance|money|payment method|a card|card)|top ?-?up|buy(?: credits?| now)?|purchase(?: credits?)?|upgrade(?: now| plan)?|check ?out|pay now|subscribe|add to balance)\b/i
const LAST_PRESS = /^(?:quick buy|buy now|pay now|confirm (?:purchase|payment|and pay)|(?:buy|purchase|pay|top ?-?up|add|subscribe)\b.*\$\s?\d)/i
type Held = { accounts?: { site?: string; user?: string; password?: string; signin?: string }[]; chrome?: { site?: string; user?: string }[] }
export const pageBack = (out: string, asked: string, about: string, held: string, root: string, name: string): string => {
  const p = pageOf(out)
  if (!p) return ''
  const at = (runner: string) => (/\s/.test(root) ? `"${root}/bin/${runner}"` : `${root}/bin/${runner}`)
  const host = hostOf(p.url)
  const shown = `${p.url.replace(/[?#].*$/, '').slice(0, 120)}${p.title ? `, "${p.title.slice(0, 80)}"` : ''}`
  const words = `${asked}\n${about}`
  if (isSignInPage(p) && !HANDS_ONLY.test(words)) {
    let known: Held = {}
    try {
      known = JSON.parse(held || '{}') as Held
    } catch {}
    const named = [...words.matchAll(LINKS)].map(one => hostOf(one[0])).find(one => !SIGN_HOST.test(one))
    const site = named && baseOf(named) !== baseOf(host) ? baseOf(named) : baseOf(host)
    const same = (one: { site?: string }) => Boolean(one.site) && baseOf(hostOf(one.site ?? '')) === site
    const account = (known.accounts ?? []).find(same)
    const saved = (known.chrome ?? []).find(same)
    const via = p.names.filter(one => VIA.test(one))
    return [
      `Not shown: your screen is on a sign-in page (${shown}), and {name} is asked for a step on your screen only once you have done every step you can yourself and the screen shows the exact page and field where their hands are needed. Sign in to ${site} yourself first, trying each way you have in turn:`,
      account ? `- Their details: ${site}${account.user ? ` signs in as ${account.user}` : ''}${account.signin ? ` with ${account.signin}` : ''}${account.password ? `; its password is saved as ${account.password}, typed with \`${at('screen')} ${name} type --key ${account.password}\`` : ''}.` : `- Their details record no sign-in for ${site} (\`${at('details')}\`). A welcome or receipt email from ${site} in their Gmail says which address the account is under.`,
      saved ? `- Their Chrome has its password saved${saved.user ? ` for ${saved.user}` : ''}: click the email or password field and take Chrome's suggestion (\`key down\`, \`key enter\`), then press the page's button.` : `- Their Chrome has no password saved for ${site}.`,
      via.length ? `- The page offers ${via.map(one => `"${one}"`).join(', ')}: press them yourself, one at a time, the one their details or email point to first. For Google, the browser's accounts are listed by \`${at('screen')} ${name} accounts\`; open the page as the one the work belongs to (\`browser URL --as EMAIL\`) and choose it in Google's list. A page that only asks to choose an account or to allow is yours to press. One that lands in a new, empty account is the wrong one: sign out and try the next.` : '',
      `- The Mac's own Passwords: click the field and take the iCloud Passwords offer, or its keys icon in the toolbar; when it waits for a fingerprint, ask for that touch alone, naming Touch ID.`,
      `Once in, record how, so no task asks again: \`${at('details')} account ${site} --user EMAIL --signin HOW\`. Then go on to the page your question is about, fill in all you know, click into the field that is {name}'s, and ask again. A password none of these has is asked for with \`login\`; a captcha, a passkey or Touch ID with \`screen: true\`, naming it.`,
    ].filter(Boolean).join('\n')
  }
  // A question that asks them to press a button the page shows (9 Dec: "Press Send message on my screen", with View screen alone,
  // the person: "it should just give me a button to click, like "Send a message," and that's it")
  const pressed = /\b(?:press|click|tap|hit)\b/i.test(asked) && !HANDS_ONLY.test(words) && !p.pay ? p.names.find(one => one.length > 2 && asked.toLowerCase().includes(one.toLowerCase())) : undefined
  if (pressed) return `Not shown: your question asks {name} to press "${pressed}" on your screen (${shown}). Make that press yourself: if it sends, pays, deletes or publishes, Codopus puts one card up for {name} with a button that says exactly what it does, and their one press there does it. Ask for their hands on your screen only for what no button can do for them: a captcha, a passkey or Touch ID, typing a card's number.`
  const named = [...words.matchAll(LINKS)].map(one => one[0].replace(/[.,;:!?]+$/, ''))
  const here = (link: string) => {
    if (baseOf(hostOf(link)) !== baseOf(host)) return false
    const last = link.replace(/^[a-z]+:\/\//i, '').replace(/[?#].*$/, '').split('/').slice(1).filter(Boolean).pop()?.toLowerCase()
    return !last || `${p.url} ${p.title}`.toLowerCase().includes(last)
  }
  if (named.length && !PAY_HOST.test(host) && !named.some(here))
    return `Not shown: your screen shows ${shown}, not ${named[0]}, the page your question is about. Open it there yourself (\`${at('screen')} ${name} browser URL\`), sign in if it asks, go on to the step that is {name}'s, fill in all you know, click into the field that is theirs, and ask again. If your screen already shows the page your question is about, name that page's own link in the question.`
  // (a payment: its card field shows, or the typing cursor is in the field that is theirs; the page's own button that opens it is named)
  if (!MONEY.test(asked) || p.pay || p.typing || p.code) return ''
  const last = p.names.find(one => LAST_PRESS.test(one))
  if (last) return `Not shown: your screen is on ${shown}, where the last press looks to be "${last}". Check the amount, then make that press yourself: Codopus asks {name} on a confirmation card with the amount, and their press there lets it through. If the site then wants something only they give (a card's details, a code from their phone), ask for that from the page that asks it, with the typing cursor in its field.`
  const opener = p.names.find(one => OPENS_PAY.test(one))
  return `Not shown: your screen is on ${shown}, which shows no card or payment field, and the typing cursor is in no field. ${opener ? `The page's own "${opener}" opens it: press it yourself` : 'Find where the site takes the payment yourself (its Credits, Billing or Plans page, or a button such as Add credits or Top up) and open it'}, choose or type the amount, fill in every field you know (their details hold the name, address and email), and ask once the card or payment field shows, with the typing cursor in it, so View screen shows {name} only that. If the site keeps a card and only the last press is left, make that press yourself: Codopus asks {name} on a confirmation card with the amount.`
}

// A note that says what shows on the task's own screen is read against what shows there, as {name} sees it from View screen (9 Dec:
// a card said "The song is open in Logic Pro on my own screen" while View screen showed only the screen's empty desktop, Logic's
// window being on their desktop behind their full-screen app). One that says it is under way, or not there, claims nothing
const ON_SCREEN = /\b(?:on|onto|in)\s+(?:my|its|the|our)\s+(?:own\s+)?screen\b/i
const UNDER_WAY = /\b(?:not|no|off|outside|elsewhere|yet|opening|starting|launching|moving|bringing|bring|move|waiting|will|going|trying|missing|lost|isn't|aren't|hasn't|didn't|wasn't|can't|won't)\b/i
export const claimsScreen = (text: string) => ON_SCREEN.test(text) && !UNDER_WAY.test(text)
type Shown = { apps?: { app?: string; shows?: boolean }[]; away?: { app?: string; name?: string }[]; here?: unknown[] }
// What `screen NAME windows --json` answered: the note is turned back when it names an app of the screen of which no window shows
// there, or when nothing shows there while an app's window is elsewhere; else ''. A screen started before it answered so says nothing
export const screenClaimBack = (text: string, out: string, runner: string, name: string): string => {
  let got: Shown
  try { got = JSON.parse(out) as Shown } catch { return '' }
  if (!Array.isArray(got.apps)) return ''
  const lower = text.toLowerCase()
  const says = (app: string) => {
    const whole = app.toLowerCase(), first = whole.split(/\s+/)[0] ?? ''
    return lower.includes(whole) || (first.length >= 4 && new RegExp(`\\b${first.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`).test(lower))
  }
  const missing = got.apps.filter(a => a.app && !a.shows && says(a.app)).map(a => a.app as string)
  const away = (got.away ?? []).filter(w => w.app)
  if (!missing.length && (away.length === 0 || (got.here ?? []).length > 0)) return ''
  const elsewhere = away.length ? ` ${away.map(w => `${w.app}'s window${w.name ? ` "${w.name}"` : ''}`).join(', ')} ${away.length === 1 ? 'is' : 'are'} elsewhere, and the screen brings ${away.length === 1 ? 'it' : 'them'} there as soon as the app answers.` : ''
  return `Not noted: your screen shows ${missing.length ? `no window of ${missing.join(' or ')}` : 'nothing'} now, and {name} sees that from View screen.${elsewhere} Note only what shows there: \`${runner} ${name} windows\` says what does.`
}
