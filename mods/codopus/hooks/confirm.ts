// Payments and what can't be undone, with no engine in it: what a task's call would do, read from the call itself and from the page
// it would press on, never from the task's own words; the one card that asks the person to confirm exactly that; and the plain words
// of a command Claude Code blocked. (8 Dec, the person, after an Allow that showed only a command for a $100 payment: "Before any
// payment or serious non-reversible action, it should be a very clear confirmation. Moreover, it should probably be enforced on a
// way deeper level than an agent thinking that it's a non-reversible action, so it has to be verified somehow.")
// A press on a page is judged by the task's own screen as it presses (screen/main.swift: `aim`, and its refusal without a grant);
// everything else here, by what the command, its scripts or the connector's call say.
import { commandAt, pathOf as fullPath, progName, shellWords } from './shell'

const cut = (text: string, most: number) => (text.length > most ? `${text.slice(0, most - 1).trimEnd()}…` : text)
const oneLine = (text: string) => text.replace(/\s+/g, ' ').trim()

// One act to confirm: the amber question, the yes button's words, what it is about (Markdown lines), and for a press on the task's
// own screen what the grant names (the screen and the press as the screen read it)
// (`aim`: what the screen read of the press, for its card made again with the picture taken as it asks)
// (`no`: the refusing button's words where they are not Don't allow; `amount` and `site`: what a payment's card follows after the press)
export type Act = { kind: 'money' | 'delete' | 'deploy' | 'email' | 'press'; ask: string; yes: string; no?: string; amount?: string; site?: string; lines: string[]; seal?: { screen: string; print: string }; aim?: Aim }

// ---- A press on the task's own screen ----
// Its runner named in a command (by any path that ends in bin/screen, or the program itself), with a press: click, key, type, js, an
// item of an app's menus, an app it opens, and a page it opens only where that is a file of this Mac's (a web page costs no `aim`)
export type ScreenCall = { name: string; verb: string; args: string[] }
const PRESS_VERBS = ['click', 'key', 'type', 'js', 'menu', 'app']
const isPress = (verb: string, args: string[]) => PRESS_VERBS.includes(verb) || (verb === 'browser' && args.some(one => /^file:/i.test(one)))
// The command with the shell's own redirections taken out, outside quotes, as they are no words of a press (9 Dec: `click 'Quick buy
// $25.00 credits' 2>&1 | tail` was aimed at "… credits 2>", found nothing, and no card asked), a quoted '>' kept
const unredirected = (command: string) => {
  let quote = ''
  let out = ''
  for (let i = 0; i < command.length; i++) {
    const c = command[i] ?? ''
    if (quote) quote = c === quote ? '' : quote
    else if (c === "'" || c === '"') quote = c
    else if (/\s/.test(command[i - 1] ?? ' ')) {
      const m = /^\d*(?:>>?|<|&>>?)(?:&\d+|\s*[^\s;&|<>'"]+)?/.exec(command.slice(i))
      if (m && m[0]) {
        i += m[0].length - 1
        continue
      }
    }
    out += c
  }
  return out
}
export const screenCalls = (command: string): ScreenCall[] =>
  shellWords(unredirected(command)).flatMap(words => {
    const i = commandAt(words)
    const head = progName(words[i] ?? '')
    if (['bash', 'sh', 'zsh'].includes(head) && words[i + 1] === '-c') return screenCalls(words[i + 2] ?? '')
    const at = ['bash', 'sh', 'zsh'].includes(head) ? i + 1 : i
    const [runner = '', name = '', verb = '', ...args] = words.slice(at)
    if (!/(?:^|[\\/])(?:bin|screen)[\\/]screen$/.test(runner) || !/^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(name) || !isPress(verb, args)) return []
    // (a password typed from the keychain presses nothing)
    if (verb === 'type' && args[0] === '--key') return []
    return [{ name, verb, args }]
  })
// What the screen says a press would hit (`screen NAME aim VERB ...`): nothing to confirm, or the press, the page and what it reads.
// `app`: the press is in a Mac app's window, `site` the app's name; `allow`: an app or a folder not on the person's list of those a
// task's screen may use, which a press adds for good (`site` its name, the home shown as ~; `url` its full path)
export type Aim = { need?: boolean; app?: boolean; allow?: string; site?: string; url?: string; title?: string; button?: string; how?: string; why?: string; amounts?: string[]; lines?: string[]; print?: string; box?: number[] }
export const aimOf = (stdout: string): Aim | undefined => {
  try {
    const one = JSON.parse(stdout.trim().split('\n').pop() ?? '') as Aim
    return one && typeof one === 'object' ? one : undefined
  } catch {
    return undefined
  }
}

// What a page says beside its labels, as the screen reads it (`look`'s words: `text "From"`, `field "Amount", holding "100.00"`,
// `list of choices "Pay from", showing "Main ••5694"`): the payment's own facts, by their usual labels
const FACTS: [string, RegExp][] = [
  ['Amount', /^(?:amount|total|you send|you pay|amount to send|payment amount|transfer amount)$/],
  ['From', /^(?:from|pay from|send from|source|from account|funding account|withdraw from)$/],
  ['To', /^(?:to|pay to|send to|recipient|payee|beneficiary|destination|to account)$/],
  ['Method', /^(?:method|payment method|send by|via|payment type|delivery method)$/],
  ['Subject', /^subject$/],
  ['Message', /^(?:message|your message|write a (?:reply|message)|reply|how can we help(?: you)?\??|describe (?:your|the) (?:issue|problem)|details|comment|your question|question|body|additional (?:details|information))$/],
  ['Memo', /^(?:memo|note|reference|description)$/],
]
const AMOUNT = /[$€£]\s?\d[\d,]*(?:\.\d{1,2})?|\d[\d,]*(?:\.\d{1,2})?\s?(?:USD|EUR|GBP|CAD|AUD)\b/
const partOf = (line: string) => {
  const m = /^([a-z][a-z ]*?) "((?:[^"\\]|\\.)*)"(.*)$/.exec(line)
  if (!m) return { kind: '', name: line.trim(), value: '' }
  const value = /, (?:holding|showing) "((?:[^"\\]|\\.)*)"/.exec(m[3] ?? '')?.[1] ?? ''
  return { kind: m[1] ?? '', name: (m[2] ?? '').trim(), value: value.trim() }
}
export const pageFacts = (lines: string[]): Record<string, string> => {
  const parts = lines.map(partOf)
  const facts: Record<string, string> = {}
  parts.forEach((part, n) => {
    const said = part.name.replace(/\s*(?:[:*]|…|\.\.\.)\s*$/, '').toLowerCase()
    // (a message is only what a box to type in holds, never the words after a heading that reads like its label: 8 Dec, "How can we
    // help?" over Stripe's search said "- Message: Search for")
    const isBox = /field|text area|text box|editor/.test(part.kind)
    const inline = /^([A-Za-z ]{2,24}):\s*(.+)$/.exec(part.name)
    for (const [fact, label] of FACTS) {
      if (facts[fact] || (fact === 'Message' && (!isBox || !part.value))) continue
      if (label.test(said)) {
        // its own value (a field, a list), else the next words that say something
        const next = part.value || parts.slice(n + 1, n + 4).map(one => one.value || one.name).find(one => one && !FACTS.some(([, other]) => other.test(one.replace(/\s*[:*]\s*$/, '').toLowerCase())))
        if (next) facts[fact] = cut(oneLine(next), fact === 'Message' ? 300 : 80)
      } else if (inline && label.test((inline[1] ?? '').trim().toLowerCase())) facts[fact] = cut(oneLine(inline[2] ?? ''), fact === 'Message' ? 300 : 80)
    }
  })
  return facts
}
const MONEY_VERBS = ['send', 'pay', 'transfer', 'withdraw', 'wire', 'buy', 'purchase']
const capital = (text: string) => `${text.charAt(0).toUpperCase()}${text.slice(1)}`
// What a press does, by the words of the button it presses, never by the site alone (8 Dec: "Send message" to Stripe's support said
// "once it goes, the money has left the account", as every page on stripe.com counted as a money site). Money moves only where the
// button says so, or where it sends, confirms or approves on a page that shows the sum it sends
const PRESS_MESSAGE = /\b(?:message|messages|reply|comment|post|chat|ticket|request|feedback|question|enquiry|inquiry|answer|review|form)\b/
const PRESS_MONEY = /\b(?:pay|payment|transfer|withdraw|wire|buy|purchase|order|check ?out|money|funds|payout|top ?up)\b/
const PRESS_DELETE = /\b(?:delete|remove|empty (?:the )?(?:trash|bin)|close (?:my |the |this )?account|deactivate|revoke|erase|cancel (?:my |the |this )?(?:subscription|plan|account|membership))\b/
const PRESS_PUBLISH = /\b(?:publish|deploy|go live)\b/
const PRESS_SENDS = /^(?:send|submit|post|confirm|approve|authori[sz]e|complete|subscribe|upgrade)\b/
// What it does, said on its card: the question, its yes, what it does in a line, and why it can't be undone
// (in an app: Don't Save throws away unsaved changes, Replace overwrites what is there)
type PressDoes = { kind: Act['kind']; does: 'money' | 'email' | 'message' | 'delete' | 'discard' | 'overwrite' | 'publish' | 'sends' | 'press' }
export const pressDoes = (aim: Pick<Aim, 'button' | 'why' | 'how' | 'app'>, amount: string): PressDoes => {
  const label = (aim.button ?? '').toLowerCase().replace(/’/g, "'")
  const first = label.split(/\s+/)[0] ?? ''
  if (/email (?:site|app)/.test(aim.why ?? '') && (first === 'send' || !label)) return { kind: 'email', does: 'email' }
  if (/messaging app/.test(aim.why ?? '') && (first === 'send' || !label || aim.how === 'enter')) return { kind: 'press', does: 'message' }
  if (aim.app && /^don'?t save\b/.test(label)) return { kind: 'delete', does: 'discard' }
  if (aim.app && /^replace\b/.test(label)) return { kind: 'delete', does: 'overwrite' }
  if (PRESS_DELETE.test(label)) return { kind: 'delete', does: 'delete' }
  if (PRESS_PUBLISH.test(label)) return { kind: 'press', does: 'publish' }
  if (PRESS_MESSAGE.test(label) && !PRESS_MONEY.test(label)) return { kind: 'press', does: 'message' }
  if (PRESS_MONEY.test(label) || (amount && (PRESS_SENDS.test(label) || !label))) return { kind: 'money', does: 'money' }
  if (PRESS_SENDS.test(label)) return { kind: 'press', does: 'sends' }
  return { kind: 'press', does: 'press' }
}
const PRESS_UNDO: Record<PressDoes['does'], string> = {
  money: "It can't be undone: once it goes, the money has left the account.",
  email: "It can't be undone: a sent email can't be taken back.",
  message: "It can't be undone: a sent message can't be taken back.",
  delete: "It can't be undone: what it deletes is gone.",
  discard: "It can't be undone: the changes it throws away are gone.",
  overwrite: "It can't be undone: what it overwrites is gone.",
  publish: "It can't simply be undone: once it is out, others can see it.",
  sends: "It can't be undone: once sent, it can't be taken back.",
  press: "It can't be undone.",
}
// The card for a press the screen holds: its question says what happens with the figures the page shows, never the task's words.
// `pictured`: a picture of the task's screen goes with it, the press marked (gate.tsx)
export const pressAct = (aim: Aim, screen: string, pictured = false): Act | undefined => {
  if (!aim.need || !aim.print) return undefined
  if (aim.allow === 'app' || aim.allow === 'folder') return allowAct(aim, screen, pictured)
  const facts = pageFacts(aim.lines ?? [])
  const amounts = aim.amounts ?? []
  // (the sum the button itself names first: fal.ai's "Quick buy $25.00 credits" stands among a dozen sums, 9 Dec)
  const found = AMOUNT.exec(aim.button ?? '')?.[0] ?? AMOUNT.exec(facts.Amount ?? '')?.[0] ?? (amounts.length === 1 ? amounts[0] : '')
  // (a press in a Mac app's window is "in Mail", one on a page "on example.com")
  const isApp = aim.app === true
  const button = aim.button ? `“${aim.button}”` : isApp ? 'a button' : 'a script that presses or submits'
  const site = aim.site || (isApp ? 'an app' : 'a page')
  const at = isApp ? 'in' : 'on'
  const first = (aim.button ?? '').toLowerCase().split(/\s+/)[0] ?? ''
  const { kind, does } = pressDoes(aim, found ?? '')
  // (a sum is said as what it sends only when money moves)
  const amount = does === 'money' ? (found ?? '') : ''
  const verb = BUYS.test((aim.button ?? '').toLowerCase()) ? 'Buy' : MONEY_VERBS.includes(first) ? capital(first) : 'Pay'
  const short = aim.button ? cut(aim.button, 30) : ''
  // A purchase (a sum and no one it goes to) names the sum, the site and what pays, on its button too (9 Dec, the person: "Buy
  // $25.00 on fal.ai with your saved card")
  const method = facts.Method || paidWith(aim.lines ?? [])
  const buys = does === 'money' && amount && !facts.To ? `${verb} ${amount} on ${site} with ${method}` : ''
  const ask =
    does === 'email' ? `Send this email${facts.To ? ` to ${facts.To}` : ''}?`
    : buys ? `${buys}?`
    : does === 'money' && amount ? `${verb} ${amount}${facts.From ? ` from ${facts.From}` : ''}${facts.To ? ` to ${facts.To}` : ''}?`
    : does === 'money' ? `Pay with ${button} ${at} ${site}?`
    : does === 'message' ? `Send this message${facts.To ? ` to ${facts.To}` : ''} ${at} ${site}?`
    : does === 'delete' ? `Delete with ${button} ${at} ${site}?`
    : does === 'discard' ? `Throw away the unsaved changes in ${site}?`
    : does === 'overwrite' ? `Overwrite what is there with ${button} in ${site}?`
    : does === 'publish' ? `Publish with ${button} ${at} ${site}?`
    : does === 'sends' ? `Send what is filled in ${at} ${site}?`
    : `Press ${button} ${at} ${site}?`
  const yes =
    does === 'email' ? 'Send it'
    : does === 'message' ? `Send this message${facts.To ? ` to ${cut(facts.To, 30)}` : ` ${at === 'in' ? 'in' : 'to'} ${site}`}`
    : buys || (does === 'money' && amount) ? buys || `${verb} ${amount}`
    : does === 'delete' ? 'Delete it'
    : does === 'discard' ? 'Throw them away'
    : does === 'overwrite' ? 'Replace it'
    : does === 'publish' ? 'Publish it'
    : does === 'sends' ? `Send it to ${site}`
    : short ? `Press “${short}”` : isApp ? 'Press it' : 'Run the script'
  const item = aim.button ? button : 'an item'
  const how =
    aim.how === 'enter' ? (aim.button || !isApp ? `presses Enter, which presses ${button},` : 'presses Enter')
    : aim.how === 'menu' ? `chooses ${item} from its menus`
    : aim.how === 'key' ? `presses a key that chooses ${item}`
    : aim.how === 'script' ? `runs a script that presses ${aim.button ? button : 'or submits'}`
    : `presses ${button}`
  const what =
    does === 'money' ? 'It moves money.'
    : does === 'email' ? 'It sends the email.'
    : does === 'message' ? (isApp ? `It sends the message typed in ${site}.` : `It sends the message typed on the page to ${site}.`)
    : does === 'delete' ? 'It deletes something.'
    : does === 'discard' ? 'It throws away the unsaved changes.'
    : does === 'overwrite' ? 'It overwrites what is there.'
    : does === 'publish' ? 'It puts something out where others see it.'
    : does === 'sends' ? (isApp ? 'It sends what is filled in there.' : `It sends what is filled in on the page to ${site}.`)
    : ''
  const shown = Object.entries(facts).filter(([fact]) => (fact !== 'Amount' || !amount) && (does === 'money' || fact !== 'Method')).map(([fact, value]) => `- ${fact}: ${value}`)
  // (a press in an app is outlined only where the screen found where it lands: a menu's item or a key has no place to outline)
  const isMarked = !isApp || (Array.isArray(aim.box) && aim.box.length === 4)
  const lines = [
    does === 'money' ? `Pressing it ${amount ? `charges ${amount}` : 'pays'} ${at} ${site} now${buys ? `, with ${method}` : ''}: the task's own screen ${how}${aim.title ? ` (“${cut(oneLine(aim.title), 60)}”)` : ''}.` :
    `The task's next step ${how} ${at} ${site}${aim.title ? ` (“${cut(oneLine(aim.title), 60)}”)` : ''}, on its own screen. ${what}`.trim(),
    [...(amount ? [`- Amount: ${amount}`] : does === 'money' && amounts.length > 1 ? [`- Amounts on the page: ${amounts.slice(0, 6).join(', ')}`] : []), ...shown].join('\n'),
    pictured ? (isMarked ? `The picture is the task's screen as it is now, ${aim.button ? `with ${button}` : 'with what it presses'} marked in red.` : PICTURED) : '',
    PRESS_UNDO[does],
    does === 'money' ? `After your press this card says what ${site} answers: ${buys ? 'Charging…, then Bought, or Not charged' : verb === 'Send' ? 'Sending…, then Sent, or Not sent' : 'Paying…, then Paid, or Not paid'} and why.` : '',
    `Codopus read this from ${isApp ? 'the window' : 'the page'} itself, not from what the task said. Only your press on ${yes} lets this one press through, once.`,
  ].filter(Boolean)
  return { kind, ask, yes, ...(does === 'money' ? { no: `Don't ${verb.toLowerCase()}`, amount, site } : {}), lines, seal: { screen, print: aim.print }, aim }
}
const PICTURED = "The picture is the task's screen as it is now."
// An app or a folder not on the person's list of those a task's screen may use without asking: their press adds it for good, for
// every task, and a press in it that sends, pays or deletes still asks on its own card
const allowAct = (aim: Aim, screen: string, pictured: boolean): Act => {
  const isApp = aim.allow === 'app'
  const what = cut(oneLine(aim.site || (isApp ? 'an app' : 'a folder')), 80)
  const yes = isApp ? `Allow ${cut(what, 30)}` : 'Allow this folder'
  const lines = [
    `The task wants to open ${isApp ? what : `a file in ${what}`} on its own screen, out of your sight.`,
    aim.url ? `- ${isApp ? 'App' : 'Folder'}: ${aim.url}` : '',
    isApp ? `${what} isn't on your list of apps tasks may use there.` : "This folder isn't on your list of folders tasks may open files in there.",
    `Once allowed, any task may ${isApp ? `use ${what}` : 'open files in it'} there, and a press in ${isApp ? 'it' : 'them'} that sends, pays or deletes still waits for your press.`,
    pictured ? PICTURED : '',
    `Codopus read this from the screen itself, not from what the task said. Only your press on ${yes} adds it to your list.`,
  ].filter(Boolean)
  return { kind: 'press', ask: isApp ? `Let tasks use ${what} on their own screens?` : `Let tasks open files in ${what} on their own screens?`, yes, lines, seal: { screen, print: aim.print ?? '' }, aim }
}
const BUYS = /\b(?:buy|purchase|top ?up|add (?:credits?|funds?)|order|subscribe|upgrade|check ?out)\b/
// What pays for a purchase, as the page shows it: a card it names (Visa ••4242), else a saved card or payment method
const paidWith = (lines: string[]) => {
  const names = lines.map(line => partOf(line).name)
  const card = names.find(one => /(?:•{2,}|\*{4}|ending(?: in)?)\s*\d{4}\b/i.test(one))
  return card ? cut(oneLine(card), 40) : names.some(one => /\bcard\b/i.test(one)) || !names.some(one => /\b(?:paypal|bank|account)\b/i.test(one)) ? 'your saved card' : 'your saved payment method'
}

// ---- What the page said after a payment press: the card follows it to Bought or Not charged (gate.tsx) ----
// The words of each part `screen NAME look --whole` reads, the page's console left out
const namesOf = (look: string) =>
  look.split('\n').flatMap(line => {
    const m = /^\s*(?:[a-z][a-z ]*? )?"((?:[^"\\]|\\.)*)"/.exec(line)
    return m && !/\(\S+\.m?[jt]s:\d+\)\s*$/.test(line) ? [oneLine(m[1] ?? '')] : []
  })
const SUM = /[$€£]\s?\d[\d,]*(?:\.\d+)?/
const sumOf = (text: string) => Number(text.replace(/[^\d.]/g, ''))
// The balance a page shows: "Credits: $6.26", or a "Current balance" with its sum under it
const balanceOf = (names: string[]) => {
  for (const [n, name] of names.entries()) {
    if (!/\bbalance\b|\bcredits?\s*:/i.test(name) || BUYS.test(name.toLowerCase())) continue
    const own = SUM.exec(name)?.[0] ?? names.slice(n + 1, n + 3).find(one => new RegExp(`^${SUM.source}$`).test(one))
    if (own) return own
  }
  return ''
}
const PAID = /\b(?:success(?:ful(?:ly)?)?|succeeded|thank you|payment (?:received|complete|completed|confirmed)|purchase (?:complete|completed|confirmed)|credits? (?:added|purchased)|added to your (?:balance|account))\b/i
const UNPAID = /\b(?:declined|payment failed|failed to (?:process|charge|complete)|insufficient funds|could(?: not|n't) be (?:processed|charged|completed)|unable to (?:process|charge|complete)|not charged|payment error)\b/i
const THEIRS = /\b(?:3d ?secure|authenticate|authentication|verify (?:your|the) (?:payment|card|identity)|confirm (?:the|your) payment|one-time (?:code|password))\b/i
export type BuyEnd = { kind: 'bought' | 'unpaid' | 'theirs'; line: string }
// (`done`: Bought, where a balance bought rises; Sent or Paid, where the one it is paid from falls)
export const buyEnd = (before: string, after: string, amount: string, site: string, done = 'Bought'): BuyEnd | undefined => {
  const was = namesOf(before)
  const now = namesOf(after)
  const fresh = now.filter(one => !was.includes(one))
  const [b0, b1] = [balanceOf(was), balanceOf(now)]
  const bought = { kind: 'bought' as const, line: `${done} ${amount ? `${amount} ` : ''}on ${site}${b1 ? `, balance ${b1}` : ''}` }
  if (b0 && b1 && (done === 'Bought' ? sumOf(b1) - sumOf(b0) : sumOf(b0) - sumOf(b1)) > 0.005) return bought
  const unpaid = fresh.find(one => UNPAID.test(one))
  if (unpaid) return { kind: 'unpaid', line: `${done === 'Bought' ? 'Not charged' : `Not ${done.toLowerCase()}`}: ${site} says “${cut(unpaid, 120)}”` }
  const theirs = fresh.find(one => THEIRS.test(one))
  if (theirs) return { kind: 'theirs', line: `Not ${done === 'Bought' ? 'charged' : done.toLowerCase()} yet: ${site} asks you to confirm it (“${cut(theirs, 80)}”), on View screen` }
  return fresh.some(one => PAID.test(one)) ? bought : undefined
}
// Looks at the page after the press until it says how the payment went, BUY_LOOKS times BUY_EVERY apart
export const BUY_LOOKS = 30
export const BUY_EVERY = 3000
export const followBuy = async (look: () => Promise<string>, wait: (ms: number) => Promise<void>, before: string, amount: string, site: string, done = 'Bought') => {
  for (let n = 0; n < BUY_LOOKS; n++) {
    await wait(BUY_EVERY)
    const now = await look()
    const end = now ? buyEnd(before, now, amount, site, done) : undefined
    if (end) return end
  }
  return undefined
}
const BUY_CHARGING = (ing: string, amount: string, site: string) => `${ing} ${amount || 'the payment'} on ${site}…`
const BUY_UNSAID = (amount: string, site: string) => `${site} hasn't said whether ${amount || 'it'} was charged: look on View screen`
const BUY_TOLD = (end: BuyEnd | undefined, line: string) =>
  `{Name} pressed the payment card's button, the press went through, and Codopus read the page after it: ${line}. ${end?.kind === 'bought' ? "Carry on; don't press it again." : end?.kind === 'theirs' ? 'Ask {name} for that step alone, with `screen: true` and no buttons.' : "Don't press it again: read the page yourself and say in your report what it shows."}`
// The card says Charging… at once and the page is read before the press; then, not waited for, it is followed to its end, said on
// the card and told the task (`tell` takes {Name} and {name})
export type BuyIo = { look: () => Promise<string>; wait: (ms: number) => Promise<void>; show: (said: string, isDone?: boolean) => void; tell: (text: string) => Promise<unknown> }
export const buyStarts = async (io: BuyIo, act: Act) => {
  const [amount, site] = [act.amount ?? '', act.site ?? '']
  const [ing, done] = /^Buy\b/.test(act.yes) ? ['Charging', 'Bought'] : /^Send\b/.test(act.yes) ? ['Sending', 'Sent'] : ['Paying', 'Paid']
  io.show(BUY_CHARGING(ing, amount, site))
  const before = await io.look()
  const ended = followBuy(io.look, io.wait, before, amount, site, done).then(async end => {
    const line = end?.line ?? BUY_UNSAID(amount, site)
    io.show(line, end?.kind === 'bought')
    await io.tell(BUY_TOLD(end, line))
    return line
  })
  return { ended }
}
// ---- A dollar sign the shell would take ----
// `$` and a digit outside single quotes is the shell's own (an empty argument), so "Quick buy $25.00 credits" runs as "Quick buy
// 5.00 credits" (9 Dec: an Allow pressed nothing on fal.ai). Not judged where the command makes arguments of its own (a function,
// set --) or holds a heredoc
export const lostDollar = (command: string) => {
  if (/<<|\bset\s+--|\w+\s*\(\)\s*\{|\bfunction\s+\w/.test(command)) return ''
  let quote = ''
  let start = 0
  for (let i = 0; i < command.length; i++) {
    const c = command[i]
    if (quote === "'") quote = c === "'" ? '' : quote
    else if (c === '\\') i++
    else if (c === "'" && !quote) quote = c
    else if (c === '"') (quote = quote ? '' : c), (start = i)
    else if (c === '$' && /[1-9]/.test(command[i + 1] ?? '')) {
      const at = quote ? start + 1 : command.lastIndexOf(' ', i) + 1
      const end = quote ? command.indexOf('"', i) : command.slice(i).search(/[\s;&|)]|$/) + i
      const word = command.slice(at, end < 0 ? undefined : end)
      return `Not run: the shell reads "$${command[i + 1]}" in "${cut(word, 80)}" as an empty value, so it would run as "${cut(word.replace(/\$[1-9]/g, ''), 80)}". Put those words in single quotes ('${cut(word, 80)}') and run it again.`
    }
  }
  return ''
}
// A question that hands the person a press on the task's own screen to run: the task makes it itself (gate.tsx asks the one card)
export const askCommandBack = (command: string) =>
  screenCalls(command).length
    ? "Not shown: a press on your own screen is yours to make: run that command yourself. If it pays, sends or deletes, Codopus puts one card up for {name} that says exactly what it does, and their one press there does it, even when Claude Code stopped your command. Never ask them to run it or to say whether it went through: the card tells you."
    : lostDollar(command)
// Where the picture of a task's screen for a card goes, kept with its question in the memory folder, and the screen's words that
// take it with the press outlined (`box`, as the screen read it)
export const screenShot = (memory: string, id: string, box?: number[]) => {
  const path = `${memory}/questions/screen-${id.replace(/[^A-Za-z0-9_-]/g, '-').slice(-80)}.png`
  return { path, args: ['shot', path, ...(Array.isArray(box) && box.length === 4 && box.every(one => Number.isFinite(one)) ? ['--box', ...box.map(one => String(Math.round(one)))] : [])] }
}

// ---- A command or a script that moves money, sends an email, deletes or deploys ----
const MONEY_HOSTS: [RegExp, string][] = [
  [/(?:^|\.)stripe\.com$/, 'Stripe'],
  [/(?:^|\.)slash\.com$/, 'Slash'],
  [/(?:^|\.)mercury\.com$/, 'Mercury'],
  [/(?:^|\.)(?:wise|transferwise)\.com$/, 'Wise'],
  [/(?:^|\.)paypal\.com$/, 'PayPal'],
  [/(?:^|\.)brexapis\.com$|(?:^|\.)brex\.com$/, 'Brex'],
  [/(?:^|\.)ramp\.com$/, 'Ramp'],
  [/(?:^|\.)coinbase\.com$/, 'Coinbase'],
  [/(?:^|\.)plaid\.com$/, 'Plaid'],
  [/(?:^|\.)squareup\.com$/, 'Square'],
  [/(?:^|\.)revolut\.com$/, 'Revolut'],
]
const MONEY_PATH = /\/(?:transfers?|payouts?|payments?|charges?|refunds?|send-?money|withdraw(?:als)?|wires?|ach|topups?|payment_intents\/[^/?]+\/(?:confirm|capture)|invoices\/[^/?]+\/pay)(?:[/?]|$)/i
const MAIL_URL = /api\.sendgrid\.com\/v3\/mail\/send|api\.resend\.com\/emails|api\.postmarkapp\.com\/email|api\.mailgun\.net\/\S*\/messages|gmail\.googleapis\.com\/\S*\/messages\/send|graph\.microsoft\.com\/\S*\/sendMail|api\.brevo\.com\/v3\/smtp\/email|api\.mailjet\.com\/v3(?:\.1)?\/send/i
// A request that writes: a method other than GET, or data sent with it
const WRITES = /(?:-X|--request)\s*['"]?(?:POST|PUT|PATCH|DELETE)\b|\s(?:-d|--data(?:-raw|-binary|-urlencode)?|--json|-F|--form)[\s=]|\bmethod\s*[:=]\s*['"](?:POST|PUT|PATCH|DELETE)|\b(?:requests|httpx|session|client|axios)\.(?:post|put|patch|delete)\s*\(|\bhttp\s+(?:POST|PUT|PATCH|DELETE)\s/i
const DELETES = /(?:-X|--request)\s*['"]?DELETE\b|\bmethod\s*[:=]\s*['"]DELETE|\b(?:requests|httpx|session|client|axios)\.delete\s*\(|\bhttp\s+DELETE\s/i
const URLS = /https?:\/\/[^\s'"`<>)\\]+/g
const hostOf = (url: string) => /^https?:\/\/([^/?#:]+)/.exec(url)?.[1]?.toLowerCase() ?? ''
const pathOf = (url: string) => /^https?:\/\/[^/?#]+(\/[^?#]*)?/.exec(url)?.[1] ?? '/'
// A figure a request sends: Stripe's in cents, every other as written
const amountIn = (text: string, isCents: boolean) => {
  const n = /["']?amount["']?\s*[=:]\s*["']?(\d+(?:\.\d+)?)/i.exec(text)?.[1]
  if (!n) return ''
  const currency = (/["']?currency["']?\s*[=:]\s*["']?([a-z]{3})/i.exec(text)?.[1] ?? 'usd').toUpperCase()
  const value = isCents ? Number(n) / 100 : Number(n)
  const shown = value.toLocaleString('en-US', { minimumFractionDigits: Number.isInteger(value) && !isCents ? 0 : 2, maximumFractionDigits: 2 })
  return currency === 'USD' ? `$${shown}` : currency === 'EUR' ? `€${shown}` : currency === 'GBP' ? `£${shown}` : `${shown} ${currency}`
}
const toIn = (text: string) => /["']?(?:destination|recipient(?:_id)?|counterparty(?:_id)?|beneficiary|payee|to)["']?\s*[=:]\s*["']?([\w.@-]{3,60})/i.exec(text)?.[1] ?? ''
const emailTo = (text: string) => /["']?to["']?\s*[=:]\s*\[?\s*(?:\{\s*["']?email["']?\s*:\s*)?["']?([^\s"',;<>\]]+@[^\s"',;<>\]]+)/i.exec(text)?.[1] ?? /[\w.+-]+@[\w-]+\.[\w.-]+/.exec(text.replace(/-f\s+\S+|from\s*[=:]\s*\S+/gi, ''))?.[0] ?? ''
const subjectIn = (text: string) => /["']?subject["']?\s*[=:]\s*["']([^"']{1,120})["']/i.exec(text)?.[1] ?? /\s-s\s+["']([^"']{1,120})["']/.exec(text)?.[1] ?? ''
// Words that say it is not the live one: a trial, staging or a preview is no deploy to production
const NOT_LIVE = /\b(?:staging|preview|sandbox)\b|--dry-?run\b|\bdry_run\b|--(?:env|environment|target|stage)[=\s]+["']?(?:dev|development|test)\b/i
// Vercel puts something live only by a deploy to production (`vercel --prod`, `vercel deploy --prod`, `vercel ./site --prod`), a
// promote, a rollback or a redeploy to production: its other commands list, read, sign in or set up, `--prod` or not. (8 Dec: each
// `vercel ls <project> --prod`, which lists the live deploys, asked "Put it live on Vercel?" five times in one task)
const VERCEL_OTHER = new Set(['ls', 'list', 'inspect', 'logs', 'env', 'whoami', 'teams', 'team', 'switch', 'project', 'projects', 'domains', 'domain', 'dns', 'certs', 'cert', 'login', 'logout', 'link', 'pull', 'help', 'git', 'integration', 'integrations', 'telemetry', 'bisect', 'build', 'dev', 'init', 'open', 'curl', 'httpstat', 'target', 'targets', 'blob', 'cache', 'microfrontends', 'mcp', 'api', 'alias', 'aliases', 'rm', 'remove', 'secrets', 'webhooks', 'redirects', 'flags', 'upgrade', 'install', 'guidance'])
// Its flags that take a value, so the value is not taken for a command or a folder
const VERCEL_VALUED = new Set(['--scope', '-S', '--token', '-t', '--cwd', '--team', '-T', '-A', '--local-config', '-Q', '--global-config', '-e', '--env', '-b', '--build-env', '-m', '--meta', '--regions', '--archive', '--target', '--name', '-n'])
const vercelGoesLive = (text: string) => {
  for (const m of text.matchAll(/(?<![.\w-])vercel(?![.\w-])([^\n;&|]*)/g)) {
    const words = (m[1] ?? '').split(/[\s"'`,[\]()]+/).filter(Boolean)
    const plain: string[] = []
    let isProd = false
    for (let i = 0; i < words.length; i++) {
      const word = words[i] ?? ''
      if (word === '--prod' || word === '--target=production' || (word === '--target' && words[i + 1] === 'production')) isProd = true
      if (!word.startsWith('-')) plain.push(word)
      else if (VERCEL_VALUED.has(word)) i++
    }
    const sub = plain[0] ?? ''
    if (sub === 'promote' || sub === 'rollback' || (isProd && !VERCEL_OTHER.has(sub))) return true
  }
  return false
}
// Programs that only read or print: a part of a command run by one of them moves, sends, deletes and deploys nothing, whatever words
// it holds (`grep "vercel --prod" deploy.log`), unless the command hands what is printed to a shell
const ONLY_READ = ['cat', 'head', 'tail', 'grep', 'egrep', 'fgrep', 'rg', 'ls', 'wc', 'less', 'more', 'echo', 'printf', 'sed', 'jq', 'sort', 'uniq', 'cut', 'tr', 'diff', 'file', 'stat', 'tree', 'du', 'which', 'test', '[', 'column', 'nl']
const RUN_GIVEN = ['bash', 'sh', 'zsh', 'dash', 'ksh', 'fish', 'eval', 'source', '.']
// (and osascript with no script of its own, which runs what it is handed: `echo '...' | osascript`)
const runsInput = (words: string[]) => {
  const i = commandAt(words)
  return progName(words[i] ?? '') === 'osascript' && !words.slice(i + 1).some((one, n, all) => one === '-e' || (!one.startsWith('-') && all[n - 1] !== '-l'))
}
// AppleScript or JavaScript for Automation that tells a mail or messages app to send, or Finder to empty the Trash, by the app's
// name or its id (`tell application "Mail"`, `tell app id "com.apple.MobileSMS"`, `Application("Mail")`)
const TELL = (names: string) => new RegExp(`\\btell\\s+(?:application|app)\\s+(?:id\\s+)?["']?(?:${names})(?![\\w.])|\\bApplication\\(\\s*["'](?:${names})["']\\s*\\)`, 'i')
const SCRIPT_SENDS: [RegExp, string, 'email' | 'message'][] = [
  [TELL('mail|com\\.apple\\.mail'), 'Mail', 'email'],
  [TELL('microsoft outlook|outlook|com\\.microsoft\\.outlook'), 'Microsoft Outlook', 'email'],
  [TELL('messages|ichat|com\\.apple\\.(?:mobilesms|messages|ichat)'), 'Messages', 'message'],
]
const FINDER = TELL('finder|com\\.apple\\.finder')
const scriptActs = (text: string): Act[] => {
  const acts: Act[] = []
  for (const [tells, app, kind] of SCRIPT_SENDS) {
    const m = tells.exec(text)
    if (!m || !/\bsend\b/i.test(text.slice(m.index))) continue
    const to = /\baddress\s*:\s*["']?([^\s"',}]{3,80})/i.exec(text)?.[1] ?? /\b(?:buddy|participant)\s+(?:id\s+)?["']([^"']{3,80})["']/i.exec(text)?.[1] ?? ''
    const subject = /\bsubject\s*:\s*["']([^"']{1,120})["']/i.exec(text)?.[1] ?? ''
    const said = /\bsend\s+["']([^"']{1,300})["']/i.exec(text)?.[1] ?? ''
    acts.push(
      kind === 'email'
        ? { kind: 'email', ask: `Send an email${to ? ` to ${to}` : ''}?`, yes: 'Send it', lines: [`It tells ${app} on this Mac to send an email.`, [to ? `- To: ${to}` : '', subject ? `- Subject: ${subject}` : ''].filter(Boolean).join('\n'), "It can't be undone: a sent email can't be taken back."].filter(Boolean) }
        : { kind: 'press', ask: `Send a message${to ? ` to ${to}` : ''} in ${app}?`, yes: 'Send it', lines: [`It tells ${app} on this Mac to send a message.`, [to ? `- To: ${to}` : '', said ? `- Message: ${cut(oneLine(said), 300)}` : ''].filter(Boolean).join('\n'), "It can't be undone: a sent message can't be taken back."].filter(Boolean) },
    )
  }
  const finder = FINDER.exec(text)
  if (finder && /\bempty\s+(?:the\s+)?trash\b|\.empty\(\s*\)/i.test(text.slice(finder.index))) acts.push({ kind: 'delete', ask: 'Empty the Trash?', yes: 'Empty it', lines: ['It tells Finder to empty the Trash, which deletes every file in it.', "It can't be undone: what is in the Trash is gone."] })
  return acts
}
// Deploys to production and publishing, by the tool's own words
const DEPLOYS: [RegExp | ((text: string) => boolean), string][] = [
  [text => vercelGoesLive(text), 'Vercel'],
  [/\bnetlify\s+deploy\b[^\n;&|]*--prod\b/, 'Netlify'],
  [/\bfirebase\s+deploy\b/, 'Firebase'],
  [/\bfly(?:ctl)?\s+deploy\b/, 'Fly'],
  [/\bwrangler\s+(?:deploy|publish)\b/, 'Cloudflare'],
  [/\brailway\s+up\b/, 'Railway'],
  [/\bsupabase\s+(?:db\s+push|functions\s+deploy)\b/, 'Supabase'],
  [/\bgit\s+push\s+(?:\S+\s+)*(?:heroku|production|prod)\b/, 'Git'],
  [/\b(?:npm|pnpm|yarn(?:\s+npm)?)\s+publish\b/, 'npm'],
  [/\bcargo\s+publish\b/, 'crates.io'],
  [/\btwine\s+upload\b/, 'PyPI'],
  [/\bgem\s+push\b/, 'RubyGems'],
  [/\beas\s+submit\b/, 'the App Store'],
  [/\bterraform\s+apply\b/, 'Terraform'],
  [/\bgh\s+release\s+create\b/, 'GitHub'],
]
// Deletes in a service, by the tool's own words
const SERVICE_DELETES = /\bgh\s+(?:repo|release)\s+delete\b|\bgh\s+api\b[^\n;&|]*(?:-X|--method)\s*DELETE\b|\baws\s+\S+\s+(?:delete-\S+|rm|rb|terminate-instances)\b|\bgcloud\b[^\n;&|]*\sdelete\b|\baz\b[^\n;&|]*\sdelete\b|\bkubectl\s+delete\b|\bterraform\s+destroy\b|\bfly(?:ctl)?\s+(?:apps\s+)?destroy\b|\bvercel\s+(?:rm|remove)\b|\bheroku\s+apps:destroy\b|\bdoctl\b[^\n;&|]*\sdelete\b|\bsupabase\b[^\n;&|]*\s(?:delete|db\s+reset\s+--linked)\b|\bstripe\s+\S+\s+delete\b/
const SQL_DROPS = /\b(?:psql|mysql|supabase\s+db)\b[\s\S]*\b(?:drop\s+(?:table|database|schema)|truncate\s+(?:table\s+)?\w|delete\s+from)\b/i
const MAIL_COMMANDS = /(?:^|[\s;&|(])(?:sendmail|mail\s+-s|mailx\s+-s|mutt\s|msmtp\s|swaks\s)|\baws\s+(?:ses|sesv2)\s+send-(?:raw-)?email\b|\bsmtplib\b[\s\S]*\.(?:sendmail|send_message)\s*\(|\bnodemailer\b[\s\S]*\.sendMail\s*\(/
// rm of a whole folder of the home, the home itself or the disk's own top: no Bin, nothing to put back
const rmWhole = (words: string[], home: string) => {
  const i = commandAt(words)
  if (progName(words[i] ?? '') !== 'rm' || !words.slice(i + 1).some(one => /^-[a-zA-Z]*[rR]/.test(one) || one === '--recursive')) return ''
  const tops = words.slice(i + 1).filter(one => !one.startsWith('-')).map(one => one.replace(/^(?:~|\$HOME|\$\{HOME\})(?=\/|$)/, home).replace(/\/+$/, '') || '/')
  return tops.find(one => one === '/' || one === home || /^\/[^/]+$/.test(one) || /^\/Users\/[^/]+$/.test(one) || (one.startsWith(`${home}/`) && !one.slice(home.length + 1).includes('/') && !one.slice(home.length + 1).startsWith('.'))) ?? ''
}
const NO_UNDO = "It can't be undone."
export const commandActs = (command: string, scripts: string[], home: string, folder: string): Act[] => {
  const acts: Act[] = []
  const add = (act: Act) => void (acts.some(one => one.ask === act.ask) || acts.push(act))
  const where = folder ? ` in ${folder.startsWith(`${home}/`) ? `~/${folder.slice(home.length + 1)}` : folder}` : ''
  for (const text of [command, ...scripts]) {
    const parts = text === command ? shellWords(command) : []
    const isRunGiven = parts.some(words => RUN_GIVEN.includes(progName(words[commandAt(words)] ?? '')) || runsInput(words))
    const pieces = text === command ? parts.filter(words => isRunGiven || !ONLY_READ.includes(progName(words[commandAt(words)] ?? ''))).map(words => words.join(' ')) : [text]
    // (read across its parts: a script fed in lines, as a here-document gives it, tells the app in one and sends in another)
    for (const act of scriptActs(pieces.join('\n'))) add(act)
    for (const piece of pieces) {
      for (const url of piece.match(URLS) ?? []) {
        const host = hostOf(url)
        const service = MONEY_HOSTS.find(([test]) => test.test(host))?.[1]
        // (a server of this Mac's own, as a project's tests run one, moves nothing)
        if (/^(?:localhost|127\.\d+\.\d+\.\d+|\[::1\]|0\.0\.0\.0)$|\.local$|\.test$/.test(host)) continue
        if (MAIL_URL.test(url) && WRITES.test(piece)) {
          const to = emailTo(piece)
          const subject = subjectIn(piece)
          add({ kind: 'email', ask: `Send an email${to ? ` to ${to}` : ''}?`, yes: 'Send it', lines: [`It sends an email through ${host}.`, [to ? `- To: ${to}` : '', subject ? `- Subject: ${subject}` : ''].filter(Boolean).join('\n'), "It can't be undone: a sent email can't be taken back."].filter(Boolean) })
        } else if (DELETES.test(piece)) {
          add({ kind: 'delete', ask: `Delete ${cut(pathOf(url), 60)} on ${host}?`, yes: 'Delete it', lines: [`It asks ${service ?? host} to delete ${cut(pathOf(url), 120)}.`, NO_UNDO] })
        } else if (WRITES.test(piece) && (MONEY_PATH.test(pathOf(url)) || (service && MONEY_PATH.test(url)))) {
          const name = service ?? host
          const amount = amountIn(piece, name === 'Stripe')
          const to = toIn(piece)
          add({ kind: 'money', ask: amount ? `Send ${amount} through ${name}${to ? ` to ${to}` : ''}?` : `Make a payment through ${name}?`, yes: amount ? `Send ${amount}` : 'Make the payment', lines: [`It asks ${name} to move money: ${cut(pathOf(url), 100)}.`, [amount ? `- Amount: ${amount}` : '- Amount: not in the command', to ? `- To: ${to}` : ''].filter(Boolean).join('\n'), "It can't be undone: once it goes, the money has left the account."] })
        }
      }
      const stripe = /\bstripe\s+(transfers|payouts|charges|refunds|payment_intents|topups)\s+(create|confirm|capture)\b/.exec(piece)
      if (stripe) {
        const amount = amountIn(piece.replace(/--amount[=\s]/g, 'amount='), true)
        add({ kind: 'money', ask: amount ? `Send ${amount} through Stripe?` : `Make a ${stripe[1]?.replace(/_/g, ' ').replace(/s$/, '')} through Stripe?`, yes: amount ? `Send ${amount}` : 'Make the payment', lines: [`It runs Stripe's ${stripe[1]} ${stripe[2]}.`, amount ? `- Amount: ${amount}` : '', "It can't be undone: once it goes, the money has left the account."].filter(Boolean) })
      }
      if (MAIL_COMMANDS.test(piece)) {
        const to = emailTo(piece)
        const subject = subjectIn(piece)
        add({ kind: 'email', ask: `Send an email${to ? ` to ${to}` : ''}?`, yes: 'Send it', lines: [`It sends an email from this Mac.`, [to ? `- To: ${to}` : '', subject ? `- Subject: ${subject}` : ''].filter(Boolean).join('\n'), "It can't be undone: a sent email can't be taken back."].filter(Boolean) })
      }
      if (SERVICE_DELETES.test(piece) || SQL_DROPS.test(piece)) {
        const said = cut(oneLine(piece), 160)
        add({ kind: 'delete', ask: `Delete with “${cut(oneLine(piece), 60)}”?`, yes: 'Delete it', lines: [`It deletes in a service or a database: ${said}${where}.`, NO_UNDO] })
      }
      for (const [test, name] of DEPLOYS) {
        if (!(typeof test === 'function' ? test(piece) : test.test(piece)) || NOT_LIVE.test(piece)) continue
        const isPublish = /publish|upload|gem push|release create|eas submit/.test(piece)
        add({ kind: 'deploy', ask: isPublish ? `Publish to ${name}?` : `Put it live on ${name}?`, yes: isPublish ? 'Publish it' : 'Put it live', lines: [`It runs ${cut(oneLine(piece), 120)}${where}.`, isPublish ? "It can't be undone: what is published stays out, and a new version is the only way past it." : "It can't simply be undone: it replaces what is live now, and only another deploy puts the old one back."] })
      }
    }
    if (text === command)
      for (const words of shellWords(command)) {
        const gone = rmWhole(words, home)
        if (gone) add({ kind: 'delete', ask: `Delete ${gone.startsWith(`${home}/`) ? `~/${gone.slice(home.length + 1)}` : gone === home ? 'your whole home folder' : gone} and everything in it?`, yes: 'Delete it', lines: [`It removes ${gone} and every file in it.`, "It can't be undone: nothing goes to the Bin."] })
      }
  }
  return acts
}

// Where a command's deploy runs: the folder its cd's leave it in at the part that deploys, or the one Vercel's --cwd names; for a deploy
// inside a script it runs, the folder the command ends in (gate.tsx: the press on a task's go-ahead covers a deploy of that worktree)
export const deployFolder = (command: string, home: string, from: string) => {
  let folder = from
  for (const words of shellWords(command)) {
    const i = commandAt(words)
    const name = progName(words[i] ?? '')
    if ((name === 'cd' || name === 'pushd') && words[i + 1]) folder = fullPath(words[i + 1] ?? '', home, folder)
    else if (commandActs(words.join(' '), [], home, '').some(one => one.kind === 'deploy')) {
      const given = words[words.indexOf('--cwd') + 1] && words.includes('--cwd') ? words[words.indexOf('--cwd') + 1] : /^--cwd=(.+)$/.exec(words.find(one => one.startsWith('--cwd=')) ?? '')?.[1]
      return given ? fullPath(given, home, folder) : folder
    }
  }
  return folder
}

// A connector's tool that pays, sends an email, deletes or deploys, by its own name; reads and drafts are none
const TOOL_ACTS: [RegExp, Act['kind']][] = [
  [/(?:^|_)(?:create_(?:transfer|payout|payment|charge|refund|top_?up)|send_(?:money|payment)|pay(?:_|$)|transfer_funds|confirm_payment)/, 'money'],
  [/(?:^|_)send_(?:e?mail|draft)(?:_|$)|(?:^|_)gmail_send/, 'email'],
  [/(?:^|_)(?:delete|remove|drop|destroy|purge|cancel_subscription)(?:_|$)/, 'delete'],
  [/(?:^|_)(?:deploy|publish|merge_pull_request|promote)(?:_|$)/, 'deploy'],
]
export const toolAct = (tool: string, input: Record<string, unknown>): Act | undefined => {
  const m = /^mcp__(.+?)__(.+)$/.exec(tool)
  if (!m || /^codopus$|^plugin_codopus/.test(m[1] ?? '')) return undefined
  const name = (m[2] ?? '').toLowerCase()
  if (/^(?:get|list|search|read|fetch|find|describe|show)_/.test(name)) return undefined
  const kind = TOOL_ACTS.find(([test]) => test.test(name))?.[1]
  if (!kind) return undefined
  const from = (m[1] ?? '').replace(/^plugin_[^_]+_|^claude_ai_/, '').replace(/[_-]/g, ' ')
  const what = name.replace(/_/g, ' ')
  const field = (key: string) => (typeof input[key] === 'string' || typeof input[key] === 'number' ? cut(oneLine(String(input[key])), 80) : '')
  const facts = ['amount', 'currency', 'to', 'recipient', 'destination', 'subject', 'id', 'name', 'project', 'branch'].flatMap(key => (field(key) ? [`- ${capital(key)}: ${field(key)}`] : []))
  const verb = { money: 'Make the payment', email: 'Send it', delete: 'Delete it', deploy: 'Go ahead' }[kind as 'money']
  return { kind, ask: `${capital(what)} with ${from}?`, yes: verb, lines: [`It uses “${what}” from ${from}.`, facts.join('\n'), kind === 'email' ? "It can't be undone: a sent email can't be taken back." : kind === 'money' ? "It can't be undone: once it goes, the money has left the account." : NO_UNDO].filter(Boolean) }
}

// What the task is told: the press it needs, and that typed words or another press never stand in for it
export const CONFIRM_DENIED = "Refused by {name}: {name} pressed Don't allow on the confirmation card, so it did not happen. Don't do it another way, nor in steps. Carry on without it, and say in your report what was left out."
export const CONFIRM_RAN = (yes: string) => `{name} pressed "${yes}" on the confirmation card, and Claude Code's own check then stopped your call, so Codopus ran exactly that command once for them, as their own: what it printed comes to you as a message. Don't run it again yourself.`
export const CONFIRM_SAID = "Codopus holds every payment, sent email, delete and deploy for the person's own press on a confirmation card that says exactly what happens. Don't ask them first: prepare everything up to the last press, then make it, and Codopus asks."

// ---- The plain words of a command Claude Code blocked ----
// Asked of a small model, from the command alone and what the task said it is: what it does, what it changes, whether it can be
// undone, and any money. The command itself stays under them, folded, for whoever wants it
export const PLAIN_SYSTEM =
  'You explain one shell command to a person who does not read code, before they decide whether to let it run. Answer with exactly four lines, each starting with its label. "Does:" what it does, in one plain sentence. "Changes:" what it changes on their computer, in an account or on a website, or "Nothing, it only reads". "Undo:" "Yes" or "No", then in a few words how or why not. "Money:" any amount, with from and to, or "None". Name sites, files and accounts plainly. No code, no flags, no jargon, no guesses beyond what the command shows.'
export const plainPrompt = (command: string, description: string, reason: string) =>
  `What the task called it: ${description || '(nothing)'}\nWhy Claude Code stopped it: ${reason || '(no reason given)'}\nThe command:\n${cut(command, 3000)}`
export const plainLines = (answer: string): string[] | undefined => {
  const said = (label: string) => oneLine(new RegExp(`^\\s*\\**${label}\\**\\s*:\\s*(.+)$`, 'im').exec(answer)?.[1] ?? '').replace(/\*+/g, '')
  const [does, changes, undo, money] = ['Does', 'Changes', 'Undo', 'Money'].map(said)
  if (!does || !changes || !undo) return undefined
  return [`**What it does:** ${cut(does, 300)}`, `**What it changes:** ${cut(changes, 300)}`, `**Can it be undone:** ${cut(undo, 200)}`, ...(money && !/^none\b/i.test(money) ? [`**Money:** ${cut(money, 200)}`] : [])]
}
export const plainFallback = (description: string) => [`**What it does:** ${description ? cut(oneLine(description), 300) : "The task didn't say."}`, "Codopus couldn't put this command in plain words: read it under Show the command before you allow it."]
export const SHOW_COMMAND = 'Show the command'
export const HIDE_COMMAND = 'Hide the command'

// ---- What Claude Code's own prompt asks, in plain words (prompts.tsx) ----
// One line that asks it, what it is for in the task's own words, and exactly what (the command, the message, the page), shown whole
export const promptWords = (tool: string, input: unknown, workNamed: (id: string) => string) => {
  const given = (input && typeof input === 'object' ? input : {}) as Record<string, unknown>
  const field = (key: string) => (typeof given[key] === 'string' ? oneLine(given[key] as string) : '')
  const whole = (key: string, max: number) => (typeof given[key] === 'string' ? cut((given[key] as string).trim(), max) : '')
  const file = (path: string) => path.split('/').filter(Boolean).pop() ?? ''
  const allow = (text: string, detail = '', about = '') => ({ text: `${text}?`, kind: 'allow' as const, ...(about ? { about } : {}), ...(detail ? { detail } : {}) })
  if (tool === 'Bash' || tool === 'PowerShell') return allow('Run this command', whole('command', 400), cut(field('description'), 160))
  if (tool === 'Write') return allow(`Write the file ${file(field('file_path')) || 'a file'}`, field('file_path'))
  if (tool === 'Edit' || tool === 'MultiEdit' || tool === 'NotebookEdit') return allow(`Change the file ${file(field('file_path') || field('notebook_path')) || 'a file'}`, field('file_path') || field('notebook_path'))
  if (tool === 'Read') return allow(`Read the file ${file(field('file_path')) || 'a file'}`, field('file_path'))
  if (tool === 'Glob' || tool === 'Grep') return allow(`Search files for ${cut(field('pattern'), 80) || 'a pattern'}`, field('path'))
  if (tool === 'WebFetch') return allow(`Open a web page on ${field('url').match(/^https?:\/\/([^/?#]+)/)?.[1] ?? 'the web'}`, field('url'))
  if (tool === 'WebSearch') return allow(`Search the web for “${cut(field('query'), 80)}”`)
  if (tool === 'SendMessage') {
    const to = workNamed(field('to'))
    return allow(to === 'its chat' ? 'Send this message to its chat' : `Send this message to ${to}`, whole('message', 400) || field('summary'))
  }
  if (tool === 'Agent' || tool === 'Task') return allow(`Start the task “${cut(field('description'), 90) || 'with no title'}”`, whole('prompt', 300))
  if (tool === 'TaskStop') return allow(`Stop ${workNamed(field('task_id') || field('id'))}`)
  if (tool === 'Skill') return allow(`Use the skill “${field('skill') || field('name')}”`)
  if (tool === 'AskUserQuestion') {
    const first = Array.isArray(given.questions) ? (given.questions[0] as { question?: unknown } | undefined)?.question : undefined
    return { text: typeof first === 'string' && first.trim() ? cut(oneLine(first), 160) : 'It has a question for you', kind: 'question' as const }
  }
  if (tool === 'ExitPlanMode') return { text: 'Approve this plan?', kind: 'plan' as const, detail: whole('plan', 400) }
  const mcp = tool.match(/^mcp__(.+?)__(.+)$/)
  const words = field('description') || field('text') || field('query') || field('title') || field('name') || field('url')
  if (mcp) return allow(`Use “${(mcp[2] ?? '').replace(/_/g, ' ')}” from ${(mcp[1] ?? '').replace(/^plugin_[^_]+_/, '').replace(/[_-]/g, ' ')}`, '', cut(words, 300))
  return allow('Use one of its tools', '', cut(words, 160))
}

// ---- Moved from the joined hooks file, which is at its size limit ----
// What a task is told of the person's answer on a card for a command Claude Code refused it (asking.tsx), with {Name} for named()
export const REFUSAL_ANSWERED = (command: string, said: string, isReply: boolean) =>
  `${isReply ? `{Name} replied, in their own words, when asked whether to run the command Claude Code refused you (${cut(oneLine(command), 200)}): ${said}` : `{Name} pressed "Don't allow" when asked whether to run the command Claude Code refused you (${cut(oneLine(command), 200)}).`} What Claude Code refused stays refused: do not do it, nor reach its result by other means. Carry on without it, and say in your report what was left out.`
export const RUN_GONE = (command: string) =>
  `{Name} pressed "Allow" on your card for the command Claude Code refused you (${cut(oneLine(command), 200)}), but Codopus no longer keeps that command, so it did not run. If you still need it, run exactly the same command once more: Claude Code refuses it again, and your card asks {name} afresh, where their press runs it. Do not reach its result another way.`
export const REFUSAL_WORDS = (command: string, said: string) =>
  `{Name} wrote to you, in their own words, about the command Claude Code refused you (${cut(oneLine(command), 200)}), which waits on your card for their Allow: “${said}”\nAnswer them with the \`ask\` tool: your answer in \`text\` (one plain line) and \`details\` (what it does and why, in everyday words), with no \`choices\`. Codopus shows it inside that permission, which keeps Allow and Don't allow: only their press runs the command, once, as theirs. Do not run it, or another way to the same end, yourself. With nothing else to do, end your step.`
// The admin gate's seal: one HMAC per message under the gate's own key (gate.tsx)
export const sealScript = (GATE_SERVICE: string) => `set -u
PATH=/usr/bin:/bin
mode=$1
shift
# The kept copy of the person's settings and texts has a key of its own ("known"), so its being there says a copy was made here
acct=seal
case $mode in known-*) acct=known; mode=\${mode#known-} ;; esac
if [ -x /usr/bin/security ]; then
  key() { /usr/bin/security find-generic-password -s ${GATE_SERVICE} -a "$acct" -w 2>/dev/null; }
  keep() { printf 'add-generic-password -U -s "${GATE_SERVICE}" -a "%s" -l "Codopus admin gate" -w "%s"\\n' "$acct" "$1" | /usr/bin/security -i >/dev/null 2>&1; }
else
  # Linux and Windows: where bin/keyring keeps it, a file only this user reads, under the home folder (never XDG_DATA_HOME). On
  # Windows, in Git's bash, that is the person's profile, as bin/keyring finds it
  [ -x /usr/bin/cygpath ] && { p=$(/usr/bin/cygpath -F 40 2>/dev/null); HOME=$(/usr/bin/cygpath -u "\${p:-\${USERPROFILE:-}}" 2>/dev/null); [ -n "$HOME" ] || exit 1; }
  d=$HOME/.local/share
  f=$d/claudopus/keyring/${GATE_SERVICE}
  key() { [ -f "$f/$acct" ] && cat "$f/$acct" 2>/dev/null; }
  keep() { (umask 077; mkdir -p "$f" && chmod 700 "$d/claudopus" "$d/claudopus/keyring" "$f" && printf '%s' "$1" >"$f/.$acct.new" && mv -f "$f/.$acct.new" "$f/$acct"); }
fi
k=$(key)
if [ "$mode" = has ]; then [ -n "$k" ] && exit 0; exit 3; fi
if [ "$mode" = new ] || { [ -z "$k" ] && [ "$mode" = make ]; }; then
  k=$(/usr/bin/openssl rand -hex 32 2>/dev/null || od -An -tx1 -N32 /dev/urandom | tr -d ' \\n') || exit 1
  [ \${#k} = 64 ] || exit 1
  keep "$k"
  [ "$(key)" = "$k" ] || exit 1
fi
[ -n "$k" ] || exit 3
for m in "$@"; do
  printf '%s\\n%s' "$k" "$m" | /usr/bin/perl -MDigest::SHA=hmac_sha256_hex -e '$k = <STDIN>; chomp $k; local $/; $m = <STDIN>; print hmac_sha256_hex($m // "", $k), "\\n"' || exit 1
done`
// What a release puts on main, for its card (gate.tsx): the subjects of the branch's own commits that main lacks, the newest first,
// and how many files it changes, against the remote's main (else the local one)
const RELEASE_COMMITS_SHOWN = 8
export const releaseFacts = async (git: (args: string[]) => Promise<string>, branch: string): Promise<{ commits?: string[]; more?: number; files?: number }> => {
  const named = (await git(['symbolic-ref', '--short', 'refs/remotes/origin/HEAD'])) || ((await git(['rev-parse', '--verify', '-q', 'refs/remotes/origin/main'])) ? 'origin/main' : 'main')
  const subjects = (await git(['log', '--no-merges', '--format=%s', '-n', '200', `${named}..${branch}`])).split('\n').map(line => oneLine(line)).filter(Boolean)
  const changed = (await git(['diff', '--name-only', `${named}...${branch}`])).split('\n').filter(Boolean).length
  return {
    ...(subjects.length ? { commits: subjects.slice(0, RELEASE_COMMITS_SHOWN).map(one => cut(one, 200)), ...(subjects.length > RELEASE_COMMITS_SHOWN ? { more: subjects.length - RELEASE_COMMITS_SHOWN } : {}) } : {}),
    ...(changed ? { files: changed } : {}),
  }
}
// Whether a run under a go-ahead went out: one of the tips it ran with is on main as the remote has it (the runner fetches main after
// its push). A tip that could not be read counts as gone out, so nothing is let through on what was not seen
export const isReleased = async (git: (args: string[]) => Promise<string>, tips: string[]) => {
  if (!tips.length) return false
  if (tips.some(tip => !tip)) return true
  const main = (await git(['symbolic-ref', '--short', 'refs/remotes/origin/HEAD'])) || 'origin/main'
  for (const tip of tips) if ((await git(['merge-base', tip, main])) === tip) return true
  return false
}

