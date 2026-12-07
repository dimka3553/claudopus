"use strict";
// Claude's commands take their turn on the processor, so the person always has room on their own Mac however many chats and tasks
// run. Each look counts the threads ready to run at full speed that are not Claude's commands (the person's apps, the system, the
// chats themselves); Claude's commands, oldest first, run at full speed while their own ready threads fit in the cores left after
// those and a reserve (paceReserve); the newer ones beyond wait in the Mac's background mode, where they still move on what nothing
// else wants, and come back to full speed, oldest first, as room comes. Nothing here touches a command's text, the engine or the app.
//
// Measured on an 18-core Mac on 21 Nov, with 54 busy programs beside one normal program standing for the person's: a lower priority
// (nice, even 20) changed nothing, the normal program still got about a quarter of a core; the background mode (taskpolicy -b) gave
// it the whole core, but work in that mode ran at about a quarter of its speed even with cores to spare, and the utility clamp at
// about half. So only what does not fit waits in that mode, and the rest runs as it always did. Counting only Claude's own threads
// against all cores but two left the person's program half a core: the system and the apps had 7 to 20 threads ready of their own
var __assign = (this && this.__assign) || function () {
    __assign = Object.assign || function(t) {
        for (var s, i = 1, n = arguments.length; i < n; i++) {
            s = arguments[i];
            for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p))
                t[p] = s[p];
        }
        return t;
    };
    return __assign.apply(this, arguments);
};
var __spreadArray = (this && this.__spreadArray) || function (to, from, pack) {
    if (pack || arguments.length === 2) for (var i = 0, l = from.length, ar; i < l; i++) {
        if (ar || !(i in from)) {
            if (!ar) ar = Array.prototype.slice.call(from, 0, i);
            ar[i] = from[i];
        }
    }
    return to.concat(ar || Array.prototype.slice.call(from));
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.paceOf = exports.paceNeedsThreads = exports.commandsOf = exports.paceLookOf = exports.threadsOf = exports.PACE_SET = exports.PACE_THREADS = exports.PACE_LOOK = exports.paceMainsRoom = exports.paceBatteryRoom = exports.paceReserve = exports.PACE_EVERY = void 0;
// How often the processes are looked at, by one chat for every chat on the Mac
exports.PACE_EVERY = 5000;
// The cores kept free beyond what the person's apps and the system use now: two on a Mac of eight cores or more, else one
var paceReserve = function (cores) { return (cores >= 8 ? 2 : 1); };
exports.paceReserve = paceReserve;
// On battery, the most threads of Claude's commands that run at full speed at once, oldest first; the rest wait in the background
// mode, which on a Mac runs them on its efficiency cores. On 27 Nov two tasks' test runs, about 28 processes at once, had the Mac
// draw 50 to 60 W on its battery
var paceBatteryRoom = function (cores) { return Math.max(2, Math.floor(cores / 4)); };
exports.paceBatteryRoom = paceBatteryRoom;
// On power, at most half the cores: on 4 Dec several tasks' test runs had an 18-core Mac at 84% of its processor and a load of 102,
// within the old room of all cores but two
var paceMainsRoom = function (cores) { return Math.max(2, Math.ceil(cores / 2)); };
exports.paceMainsRoom = paceMainsRoom;
// The chat's own engine and the look's own shell; the cores, unless $1 gives them (they never change, so they are asked for
// once); and every process with its state, parent, group, age, priority and program
exports.PACE_LOOK = "echo \"@@PACE@@ $PPID $$\"; [ -n \"$1\" ] || { echo @@CORES@@; sysctl -n hw.ncpu; }; echo @@PS@@; ps -A -o stat=,pid=,ppid=,pgid=,etime=,pri=,comm=";
// Every thread ready to run, with its priority (only those: all of a Mac's threads are thousands of lines, and listing them is
// the heaviest part of a look): asked for only when the processes leave something to decide (paceNeedsThreads)
exports.PACE_THREADS = "echo \"@@PACE@@ $PPID\"; echo @@THREADS@@; ps -M -A -c | awk '($1 ~ /^[0-9]+$/ && $3 ~ /^R/) || ($1 !~ /^[0-9]+$/ && $5 ~ /^R/)'";
// The background mode on for those in $1, and off for those in $2 (spaces between); a process gone meanwhile is passed over
exports.PACE_SET = 'for p in $1; do taskpolicy -b -p "$p" 2>/dev/null; done; for p in $2; do taskpolicy -B -p "$p" 2>/dev/null; done; true';
// A process or thread in the background mode runs at a priority of 4 or lower; one that is only busy stays far above it
var LOW_PRI = 4;
// ps's elapsed time, [[days-]hours:]minutes:seconds
var ageOf = function (time) {
    var _a = time.includes('-') ? time.split('-') : ['0', time], days = _a[0], _b = _a[1], rest = _b === void 0 ? '' : _b;
    return Number(days) * 86400 + rest.split(':').reduce(function (sum, part) { return sum * 60 + Number(part); }, 0);
};
// ps -M: a process's first line names its user, its other threads start with its number; R is running or ready to run, and the
// priority may carry a letter (31T)
var threadsOf = function (text) {
    var _a, _b;
    var by = {};
    for (var _i = 0, _c = text.split('\n'); _i < _c.length; _i++) {
        var line = _c[_i];
        var f = line.trim().split(/\s+/);
        var _d = /^\d+$/.test((_a = f[0]) !== null && _a !== void 0 ? _a : '') ? [f[0], f[2], f[3]] : [f[1], f[4], f[5]], pid = _d[0], state = _d[1], pri = _d[2];
        if (!pid || !/^\d+$/.test(pid))
            continue;
        var one = ((_b = by[pid]) !== null && _b !== void 0 ? _b : (by[pid] = { ready: 0, full: 0 }));
        if (!/^R/.test(state !== null && state !== void 0 ? state : ''))
            continue;
        one.ready += 1;
        if (parseInt(pri !== null && pri !== void 0 ? pri : '0', 10) > LOW_PRI)
            one.full += 1;
    }
    return by;
};
exports.threadsOf = threadsOf;
var paceLookOf = function (text) {
    var _a;
    var part = function (name) { var _a, _b; return (_b = (_a = text.split("@@".concat(name, "@@"))[1]) === null || _a === void 0 ? void 0 : _a.split(/^@@[A-Z]+@@/m)[0]) !== null && _b !== void 0 ? _b : ''; };
    var _b = (_a = /^@@PACE@@ (\d+)(?: (\d+))?/m.exec(text)) !== null && _a !== void 0 ? _a : [], _c = _b[1], self = _c === void 0 ? '' : _c, own = _b[2];
    var cores = Number(part('CORES').trim()) || 0;
    var procs = part('PS').split('\n').flatMap(function (line) {
        var _a, _b, _c, _d, _e;
        var m = /^\s*(?:([A-Za-z+<>]+)\s+)?(\d+)\s+(\d+)\s+(\d+)\s+([\d:-]+)\s+(\d+)\s+(.*)$/.exec(line);
        return m ? [__assign({ pid: (_a = m[2]) !== null && _a !== void 0 ? _a : '', ppid: (_b = m[3]) !== null && _b !== void 0 ? _b : '', pgid: (_c = m[4]) !== null && _c !== void 0 ? _c : '', age: ageOf((_d = m[5]) !== null && _d !== void 0 ? _d : '0'), pri: Number(m[6]), name: ((_e = m[7]) !== null && _e !== void 0 ? _e : '').trim() }, (m[1] && !m[1].startsWith('R') ? { isIdle: true } : {}))] : [];
    });
    return __assign(__assign({ self: self }, (own ? { own: own } : {})), { cores: cores, procs: procs, threads: (0, exports.threadsOf)(part('THREADS')) });
};
exports.paceLookOf = paceLookOf;
// A chat's engine: this chat's own, and every claude on the Mac (the desktop app is Claude, its engines and the terminal's are claude;
// Linux names an engine by its version's number). Never the app, its helpers or anything else of the person's
var isEngine = function (p, self) { var _a; return p.pid === self || ((_a = p.name.split('/').pop()) !== null && _a !== void 0 ? _a : '') === 'claude' || /^\d+\.\d+\.\d+$/.test(p.name); };
// Work that runs on after the command that started it ended: launchd took it in, and the shell that led its group is gone too
// (as hooks/usage.ts counts it Claude's)
var isLeft = function (p, alive) { return p.ppid === '1' && p.pgid !== p.pid && !alive.has(p.pgid) && !/^\/System\/|crashpad/i.test(p.name); };
// Claude's commands: everything the engines started, and work they left running, never a chat's engine itself. An engine one of
// Claude's commands started is a command too, with all it starts: a test kit's `claude plugin test` runs each test file in a claude
// of its own, and on 27 Nov 28 of them ran at full speed, never paced, as each was taken for a chat
var commandsOf = function (look) {
    var _a, _b, _c;
    var alive = new Set(look.procs.map(function (p) { return p.pid; }));
    var byPid = new Map(look.procs.map(function (p) { return [p.pid, p]; }));
    var named = new Set(look.procs.filter(function (p) { return isEngine(p, look.self); }).map(function (p) { return p.pid; }));
    var isUnderEngine = function (p) {
        var _a;
        for (var up = byPid.get((_a = p === null || p === void 0 ? void 0 : p.ppid) !== null && _a !== void 0 ? _a : ''), n = 0; up && n < 64; up = byPid.get(up.ppid), n++)
            if (named.has(up.pid))
                return true;
        return false;
    };
    var engines = new Set(__spreadArray([], named, true).filter(function (pid) { return pid === look.self || !isUnderEngine(byPid.get(pid)); }));
    var children = new Map();
    for (var _i = 0, _d = look.procs; _i < _d.length; _i++) {
        var p = _d[_i];
        children.set(p.ppid, __spreadArray(__spreadArray([], ((_a = children.get(p.ppid)) !== null && _a !== void 0 ? _a : []), true), [p.pid], false));
    }
    var found = new Set();
    var queue = __spreadArray(__spreadArray([], engines, true), look.procs.filter(function (p) { return isLeft(p, alive); }).map(function (p) { return (found.add(p.pid), p.pid); }), true);
    for (var n = 0; n < queue.length; n++)
        for (var _e = 0, _f = (_c = children.get((_b = queue[n]) !== null && _b !== void 0 ? _b : '')) !== null && _c !== void 0 ? _c : []; _e < _f.length; _e++) {
            var child = _f[_e];
            if (!found.has(child) && !engines.has(child))
                (found.add(child), queue.push(child));
        }
    return look.procs.filter(function (p) { return found.has(p.pid); });
};
exports.commandsOf = commandsOf;
// Whether the threads must be listed to decide. They tell how many threads each command has ready and how many everything else
// has; the first command with any ready always runs at full speed and one with none is never held, so with at most one command
// that may have a thread ready (its state says so, or it waits in the background mode, where it counts as one) the decision is
// the same without them: nothing is held, and one waiting comes back. The look's own shell and ps are not counted
var paceNeedsThreads = function (look) { return (0, exports.commandsOf)(look).filter(function (p) { return !(p.isIdle && p.pri > LOW_PRI) && p.pid !== look.own && p.ppid !== look.own; }).length > 1; };
exports.paceNeedsThreads = paceNeedsThreads;
// Which commands go into the background mode and which come out of it. The room is the cores less the reserve and less what else is
// ready at full speed, taken as the lower of this look's count and the last one's (`before`): a burst of a moment, which the reserve
// covers, would otherwise hold Claude's work back for a whole look while cores stood idle (seen 21 Nov: counts of 3 to 31 a few
// seconds apart). The oldest commands first run at full speed while their ready threads fit in it (the first always does), the rest
// wait; a command with nothing ready is never held, and one waiting comes back once it fits. The room is half the cores at most, and
// on battery a few
var paceOf = function (look, before, isBattery) {
    var _a, _b;
    if (isBattery === void 0) { isBattery = false; }
    var order = (0, exports.commandsOf)(look).sort(function (a, b) { return b.age - a.age || Number(a.pid) - Number(b.pid); });
    // (a process the list of processes does not have was born between the two listings: it is not counted, as it may be Claude's)
    var ours = new Set(order.map(function (p) { return p.pid; }));
    var listed = new Set(look.procs.map(function (p) { return p.pid; }));
    var seen = Object.entries(look.threads).reduce(function (sum, _a) {
        var pid = _a[0], t = _a[1];
        return sum + (ours.has(pid) || !listed.has(pid) ? 0 : t.full);
    }, 0);
    var others = before === undefined ? seen : Math.min(seen, before);
    var room = Math.min(Math.max(1, look.cores - (0, exports.paceReserve)(look.cores) - others), isBattery ? (0, exports.paceBatteryRoom)(look.cores) : (0, exports.paceMainsRoom)(look.cores));
    var lower = [];
    var lift = [];
    var used = 0;
    for (var _i = 0, order_1 = order; _i < order_1.length; _i++) {
        var p = order_1[_i];
        // (one waiting counts at least a thread: a look's chance moment with none of its threads ready must not bring every waiting
        // command back at once, as it did on 21 Nov, 69 at a time)
        var isLow = p.pri <= LOW_PRI;
        var ready_1 = Math.max((_b = (_a = look.threads[p.pid]) === null || _a === void 0 ? void 0 : _a.ready) !== null && _b !== void 0 ? _b : 0, isLow ? 1 : 0);
        var fits = ready_1 === 0 || used === 0 || used + ready_1 <= room;
        if (fits)
            used += ready_1;
        if (fits && isLow)
            lift.push(p.pid);
        if (!fits && !isLow)
            lower.push(p.pid);
    }
    var held = order.filter(function (p) { return (p.pri <= LOW_PRI && !lift.includes(p.pid)) || lower.includes(p.pid); }).length;
    return { lower: lower, lift: lift, held: held, room: room, others: seen };
};
exports.paceOf = paceOf;
