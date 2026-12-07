// What chats and work are told: the brief rule, refusals, the work's panel rule, steers and reminders
var __spreadArray = (this && this.__spreadArray) || function (to, from, pack) {
    if (pack || arguments.length === 2) for (var i = 0, l = from.length, ar; i < l; i++) {
        if (ar || !(i in from)) {
            if (!ar) ar = Array.prototype.slice.call(from, 0, i);
            ar[i] = from[i];
        }
    }
    return to.concat(ar || Array.prototype.slice.call(from));
};
var NO_COPY = function () {
    return "Codopus never starts a task as a copy of this chat. Start a fresh agent instead: subagent_type \"codopus:quick\" for a clearly stated job, \"codopus:task\" for the rest, the model named (".concat(modelsShort(models, lean), "), and the task's instructions as the prompt.");
};
var NO_SWITCH = function (folder) {
    return named("Not run: ".concat(folder, " holds the Codopus code {name}'s chats run, so Claude never changes what is checked out there. No checkout, switch, reset, merge or commit runs in it, except going back to main and a fast-forward to main online. To read another version, use git show <commit>:<path>. To change the code, make a worktree of your own."));
};
var NO_EDIT_OWN = function (folder) {
    return named("Not changed: ".concat(folder, " holds the Codopus code {name}'s chats run, and a change there reaches every chat as it next loads, finished or not. Make a worktree of your own and change the file there."));
};
var NO_MEMORY_BASH = function () {
    return named("Claude changes {name}'s own settings and texts (config.json, the rules and roles in the memory folder, a repo's release.local) only with the Edit or Write tool, never with a command, so the change shows on the task's card and waits for {name} to press. To read one, use the Read tool, or cat or jq.");
};
// How long the names of kept keys are trusted before they are asked again
var SECRETS_MS = 60000;
// The first line of what the mod adds to every brief: the work's own rules and where the chat's words are. The panel leaves it out
var workHead = function () { return "What follows is what Codopus tells Claude in every task started from a chat for ".concat(person ? "".concat(person, ", the person") : 'the person', " you work for."); };
// Where a chat's words are: the person's own messages on their own, and the whole conversation, too long to read whole
var WORDS_LINE = function (id) { return "".concat(who(true), "'s own messages in the chat, word for word, the newest last: ").concat(dir, "/words/").concat(id, ".said.md. The chat's saved words, Claude's replies too, too long to read whole (search them): ").concat(dir, "/words/").concat(id, ".md"); };
// A task that needs a connector that is missing or needs signing in has the chat show the app's own Connect button, which only the
// person's press uses (28 Nov: a task gave Dima steps through the app's Settings for Higgsfield, and "authenticate it" showed no button)
var CONNECT_FOR_CHAT = function (title, id, connector) {
    return "The task \"".concat(title, "\" needs the connector ").concat(connector, ", which is not connected here or needs signing in. Show {name} the app's own Connect button for it now, as your rules say, and write no steps for it. Once {name} has connected it, tell that task with SendMessage to \"").concat(id, "\".");
};
// How long an answer given on the card counts as the one the chat would send again
var ANSWER_ECHO = 60 * 60000;
// The same box on a card at work: the person's words reach the task between its steps
var MESSAGE_SENT = function (said) {
    return "".concat(who(true), " wrote to you from your card, in their own words: ").concat(said, "\nThese are their own words to you, as a message of theirs in the chat would be: bring your to-dos in line with them first, then carry on.");
};
// Stop and send: the task was stopped mid-step to read this, which ended its commands and helpers
// Messages sent before it that the task had not read yet go with it, in the order sent: Claude Code would give them only after it
var MESSAGE_NOW = function (said, earlier) {
    if (earlier === void 0) { earlier = []; }
    return "".concat(earlier.length
        ? "".concat(who(true), " stopped you to write to you from your card. They had written to you before that, and you hadn't read it yet. Their messages, in the order they sent them, in their own words:\n").concat(__spreadArray(__spreadArray([], earlier, true), [said], false).map(function (one, n) { return "".concat(n + 1, ". ").concat(one); }).join('\n'), "\nThe earlier ones may reach you again after this: they are the same messages, not new ones.")
        : "".concat(who(true), " stopped you to write to you from your card, in their own words: ").concat(said), "\nWhat you were doing was cut off where it stood, and the commands and helpers you had running were stopped with it. Bring your to-dos in line with their words first, then carry on, starting again whatever they still need.");
};
var CHANGE_ASKED = function (said) {
    return "".concat(who(true), " wrote to you from the card of your finished task, in their own words: ").concat(said, "\nYou had finished. Carry on with their words: tick or add to-dos for what they ask, do it, then hand back again with only what is new.");
};
// The same box on a card the person stopped: their words carry it on from where it stopped
var STOPPED_ASKED = function (said) {
    return "".concat(who(true), " stopped you, then wrote to you from your card, in their own words: ").concat(said, "\nWhat you were doing was cut off where it stood, and the commands and helpers you had running were stopped with it. Carry on with their words: bring your to-dos in line with them first, then continue, starting again whatever they still need.");
};
// What the person sees as a notice, and the chat's model reads, when an answer could not reach its task
var ANSWER_FOR_CHAT = function (title, asked, said, isYou) {
    if (isYou === void 0) { isYou = false; }
    return isYou
        ? "Your answer \u201C".concat(said, "\u201D to \u201C").concat(title, "\u201D (").concat(asked, ") couldn't reach its task. It goes with your next message here.")
        : "{Name} answered, on its card, the question asked in \"".concat(title, "\" (").concat(asked, "): ").concat(said, ". The answer could not reach that task, so it waits here for {name}'s next message.");
};
// What the chat's model reads, and the person sees, when what they wrote to a task can't reach it, as the task can't be reached
var LOST_FOR_CHAT = function (title, said) {
    return "{Name} wrote to the task \"".concat(title, "\" on its card: ").concat(said.map(function (text) { return "\u201C".concat(cut(text, 400), "\u201D"); }).join(', '), ". That task can't be reached any more, as its run is gone, so its card now says so, with Carry on, and none of these words reached it. Take them up here as {name}'s own, with {name}'s next message, alongside whatever that message asks.");
};
var ASK_CLEARED = function (title, asked) {
    if (asked === void 0) { asked = ''; }
    return "Claude took back its question in \"".concat(title, "\"").concat(asked ? " (".concat(cut(asked, 160), ")") : '', ". You don't need to answer it.");
};
// What the work is told as a steer reaches it: it stops, decides what the steer is, and says so. The mod writes it into the work's
// own chat: the call that sent the steer is left as it was made, since auto mode refuses a call a hook has changed
var STEER = function (words, isWhole) {
    if (isWhole === void 0) { isWhole = true; }
    return "".concat(theirsAre(words, isWhole), " Stop: take no other step until you have thought about it. Decide which of three it is. More for this task, or anything it asks that you can do with what this task already has (its folder, files, sign-ins, pages or what you have learned): add it to your to-do list and do it here, as the chat sent it to you to be done. A new task of its own: only a request this task has nothing to do with, such as another project; do not do it; hand it back with the `note` tool, with its `task` set to the request in one line, and the chat starts it.").concat(isWhole ? '' : ' Do only what the chat\'s message asks of you: the chat has seen to the rest of what {name} said.', " A change in how you are working: change your to-dos to match. Then say with the `note` tool, in one plain line, what you did with their message, such as that you added it to your to-do list, and continue. Call it {name}'s message, by no other name.");
};
// Whose a message is that carries the person's words: the whole of it theirs only when it is their words and nothing more; else only
// the words quoted are theirs, and the rest is the chat's own, which carries none of their say
var theirsAre = function (words, isWhole) {
    return isWhole
        ? "The message sent to you just now that carries {name}'s words \"".concat(words, "\" is from {name}, in their own words, typed by them in the chat.")
        : "The message sent to you just now carries {name}'s words \"".concat(words, "\", typed by them in the chat. Only those words are {name}'s: the chat wrote anything else in that message, and none of it is {name}'s.");
};
// What the work is told when it has gone on after a steer without saying what it decided
// What work that had ended is told of the person's words that started it again: whose they are, nothing more
var WOKE = function (words, isWhole) {
    if (isWhole === void 0) { isWhole = true; }
    return isWhole
        ? "The message you just received, carrying {name}'s words \"".concat(words, "\", is from {name}, in their own words, typed by them in the chat.")
        : "The message you just received carries {name}'s words \"".concat(words, "\", typed by them in the chat. Only those words are {name}'s: the chat wrote anything else in that message, not {name}.");
};
// The chat sends a steer in the person's words: a message carries them when it holds a stretch of what they wrote, word for word
var STRETCH = 40;
// Compared as whole words: letters and digits alone, any quote, apostrophe or dash the chat retyped left out
var wordsOnly = function (text) { return " ".concat(flat(text).toLowerCase().replace(/[’‘']/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim(), " "); };
var carries = function (message, words) {
    var m = wordsOnly(message);
    var w = wordsOnly(words);
    if (!w.trim())
        return false;
    if (w.length <= STRETCH)
        return m.includes(w);
    var starts = __spreadArray([0], __spreadArray([], w, true).flatMap(function (c, i) { return (c === ' ' ? [i + 1] : []); }), true).filter(function (i) { return i + STRETCH <= w.length; });
    return starts.some(function (i) { return m.includes(w.slice(i, i + STRETCH)); });
};
// A message that is the person's words and nothing more, word for word: at most their name before them ("Sam: …", "Sam says …")
var isTheirsWhole = function (message, words) {
    var m = wordsOnly(message);
    var w = wordsOnly(words);
    if (!w.trim() || !m.includes(w))
        return false;
    var rest = m.replace(w, ' ').trim();
    var name = wordsOnly(who()).trim();
    return !rest || [name, "".concat(name, " says"), "".concat(name, " said"), "".concat(name, " wrote")].includes(rest);
};
// A count of minutes as the panel writes a time: 29m, over an hour 1h 05m
var minutesSaid = function (mins) { return (mins >= 60 ? "".concat(Math.floor(mins / 60), "h ").concat(String(mins % 60).padStart(2, '0'), "m") : "".concat(mins, "m")); };
// The chat is told once when nothing new has come back under a piece of work for a while
// (`isHelpersAtWork`: a helper of its still runs something, which brought nothing back meanwhile)
var STUCK_IN_CHAT = function (title, mins, isHelpersAtWork) {
    if (isHelpersAtWork === void 0) { isHelpersAtWork = false; }
    return "Nothing new from \"".concat(title, "\" for ").concat(minutesSaid(mins)).concat(isHelpersAtWork ? ', though its helpers are still running something' : '', ". Claude may be stuck waiting for something. Its card shows how far it got.");
};
// A part of its result a task hands in while it works (the `report` tool): what the task is told, the message Codopus sends the
// chat for it, and what the chat reads with that message
var PARTS_KEPT = 10;
// A file sent from outside the chat's folder, which the person's click would not open: the copies to send instead (opening.tsx)
var SENT_OPENABLE = function (made) {
    var one = made.length === 1;
    return "Not sent: the app opens a file on {name}'s click only inside this chat's folder, so ".concat(one ? 'this file' : 'these files', " would not have opened. Codopus copied ").concat(one ? 'it' : 'them', " there: ").concat(made.map(function (_a) {
        var from = _a[0], to = _a[1];
        return "".concat(to, " (a copy of ").concat(from, ")");
    }).join('; '), ". Send the same call again with ").concat(one ? 'the copy in place of the original' : 'the copies in place of the originals', " and nothing else changed, and when you name ").concat(one ? 'it' : 'them', " in your words, give the copy's path.");
};
// The work is reminded after this many steps past a steer with no decision, and after this many without touching its to-dos
var OWED_AFTER = 2;
var QUIET_STEPS = 12;
// A task whose card has said nothing of its own for this long is asked, at its next step, to say what it does now: the line
// beside its dots is for the person to see that, and steps of to-dos alone leave it standing (19 Nov). Asked again no sooner
var NOTE_STALE = 3 * 60000;
var unnoted = function (mins, last) {
    return "".concat(last ? "Your card has said \"".concat(cut(oneLine(last), 80), "\" for ").concat(minutesSaid(mins), ", while you have gone on working") : "Your card has not yet said what you are doing, ".concat(minutesSaid(mins), " in"), ": that line is how {name} sees what you are doing right now. In your next step, send a `note` saying in one plain line what you are doing now, together with your next working call in that same step, never in a step of its own.");
};
