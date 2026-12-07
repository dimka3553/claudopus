"use strict";
// How Claude uses this computer, for the line above the prompt: memory in use and Claude's part of it, how busy the processor is
// and Claude's part of that, and how fast the disk and the network move. One cheap shell look every few seconds, shared by every
// chat on the computer through a small file; the figures come from two looks in a row. Nothing here touches the engine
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
var __rest = (this && this.__rest) || function (s, e) {
    var t = {};
    for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p) && e.indexOf(p) < 0)
        t[p] = s[p];
    if (s != null && typeof Object.getOwnPropertySymbols === "function")
        for (var i = 0, p = Object.getOwnPropertySymbols(s); i < p.length; i++) {
            if (e.indexOf(p[i]) < 0 && Object.prototype.propertyIsEnumerable.call(s, p[i]))
                t[p[i]] = s[p[i]];
        }
    return t;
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
exports.chartSvg = exports.CHART_H = exports.CHART_W = exports.pointOf = exports.batterySvg = exports.usageSvg = exports.USAGE_GREY = exports.USAGE_AMBER = exports.USAGE_PURPLE = exports.meterOf = exports.isMemoryHigh = exports.isBatteryLow = exports.BATTERY_LOW = exports.leftText = exports.pctText = exports.rateText = exports.gbText = exports.keptOf = exports.nextKept = exports.figuresOf = exports.rawOfWindows = exports.batteryOfWindows = exports.rawOfLinux = exports.rawOfMac = exports.rusageOf = exports.netByOf = exports.gpuTimesOf = exports.batteryOfLinux = exports.batteryShown = exports.isOnBatteryLook = exports.batteryOfMac = exports.topOf = exports.appOf = exports.gpuMemOf = exports.gpuOf = exports.footprintOf = exports.claudeOf = exports.secondsOfTime = exports.HISTORY_SPAN = exports.USAGE_WINDOWS = exports.USAGE_LINUX = exports.usageMac = exports.MEMORY_WARN = exports.FOOTPRINT_BATTERY_EVERY = exports.USAGE_BATTERY_EVERY = exports.FOOTPRINT_EVERY = exports.USAGE_EVERY = void 0;
// How often the computer is looked at, and how often (on a Mac) top is asked for each process's own memory, which costs about half
// a second of the processor where ps costs a hundredth
exports.USAGE_EVERY = 5000;
exports.FOOTPRINT_EVERY = 60000;
// On battery, less often: the whole look costs about 0.4 s of the processor and top 2.6 s on a Mac with many processes (27 Nov),
// a sixth of a core while work ran, measured with the Mac drawing 50 to 60 W on battery
exports.USAGE_BATTERY_EVERY = 15000;
exports.FOOTPRINT_BATTERY_EVERY = 5 * 60000;
// Two looks further apart than this give no rates
var USAGE_GAP = 120000;
// Memory past this part of the whole turns amber
exports.MEMORY_WARN = 0.9;
// (a lean look, isMore false, leaves out what only the figures' cards show or what moves slowly, each a process or several: the
// battery and the power, each process's network, disk and energy; nextKept keeps those from the last look that had them. `sys` is
// the memory and the cores as an earlier look told them, which never change, in place of asking again)
// One look on a Mac: the engine's own process, every process with its parent, memory and processor time, the memory as Activity
// Monitor counts it, the disks' and the network's running totals, and now and then top's own memory of each process
var usageMac = function (isTop, isMore, sys) {
    if (isMore === void 0) { isMore = true; }
    if (sys === void 0) { sys = ''; }
    return "echo \"@@SELF@@ $PPID\"; echo @@PS@@; ps -axo pid=,ppid=,rss=,time=,pgid=,comm=; echo @@VM@@; vm_stat; echo @@SYS@@; ".concat(sys ? "echo ".concat(sys) : 'sysctl -n hw.memsize hw.ncpu', "; echo @@LOAD@@; sysctl -n vm.loadavg; echo @@IO@@; iostat -Id -c 1; echo @@NET@@; netstat -ibn; echo @@GPU@@; ioreg -r -d 1 -w 0 -c IOAccelerator | grep -oE '\"(Device Utilization %|In use system memory)\"=[0-9]+'").concat(isMore ? "; echo @@BATT@@; pmset -g batt; echo @@POWER@@; ioreg -rn AppleSmartBattery -w0 | grep -oE '\"(SystemLoad|SystemPowerIn|Voltage|InstantAmperage|Watts)\" ?= ?[0-9]+'" : '', "; echo @@GPUP@@; ioreg -r -c AGXDeviceUserClient -l -w0 | grep -E '\"AppUsage\"|\"IOUserClientCreator\"'").concat(isMore ? "; echo @@NETP@@; nettop -n -P -L 1 -x -J bytes_in,bytes_out 2>/dev/null; echo @@RU@@; ".concat(USAGE_RU) : '; echo @@LEAN@@').concat(isTop ? '; echo @@TOP@@; top -l 1 -stats pid,mem' : '');
};
exports.usageMac = usageMac;
// Each process's disk bytes read and written and the energy its processors used (nanojoules), as the Mac keeps them for Activity
// Monitor: libproc's proc_pid_rusage, through the system's Python, and only where the developer tools are there, as without them
// /usr/bin/python3 asks to install them. A process of another user gives nothing. Then the whole processors' and the graphics
// processor's energy since the Mac started, in nanojoules, from IOReport's Energy Model (what powermetrics reads, with no admin):
// a line "E <processors> <graphics>", none on a Mac without it. The two cost a few hundredths of a second together
var USAGE_RU = "xcode-select -p >/dev/null 2>&1 && /usr/bin/python3 -I -c 'import ctypes as c\nL=c.CDLL(\"/usr/lib/libproc.dylib\");P=(c.c_int*8192)();k=L.proc_listallpids(P,c.sizeof(P));B=(c.c_uint64*60)()\nfor p in P[:k]:\n if p>0 and L.proc_pid_rusage(p,6,B)==0:print(p,B[18],B[19],B[42])\ntry:\n V=c.c_void_p;I=c.CDLL(\"/usr/lib/libIOReport.dylib\");F=c.CDLL(\"/System/Library/Frameworks/CoreFoundation.framework/CoreFoundation\")\n for f,r,a in ((F.CFStringCreateWithCString,V,[V,c.c_char_p,c.c_uint32]),(F.CFDictionaryGetValue,V,[V,V]),(F.CFArrayGetCount,c.c_long,[V]),(F.CFArrayGetValueAtIndex,V,[V,c.c_long]),(F.CFStringGetCString,c.c_bool,[V,c.c_char_p,c.c_long,c.c_uint32]),(I.IOReportCopyChannelsInGroup,V,[V,V,c.c_uint64,c.c_uint64,c.c_uint64]),(I.IOReportCreateSubscription,V,[V,V,c.POINTER(V),c.c_uint64,V]),(I.IOReportCreateSamples,V,[V,V,V]),(I.IOReportChannelGetChannelName,V,[V]),(I.IOReportChannelGetUnitLabel,V,[V]),(I.IOReportSimpleGetIntegerValue,c.c_int64,[V,c.c_int32])):f.restype=r;f.argtypes=a\n S=lambda t:F.CFStringCreateWithCString(None,t,134217984)\n def T(r):\n  b=c.create_string_buffer(64);F.CFStringGetCString(r,b,64,134217984);return b.value.decode()\n h=I.IOReportCopyChannelsInGroup(S(b\"Energy Model\"),None,0,0,0);d=V();a=F.CFDictionaryGetValue(I.IOReportCreateSamples(I.IOReportCreateSubscription(None,h,c.byref(d),0,None),h,None),S(b\"IOReportChannels\"));E={}\n for i in range(F.CFArrayGetCount(a)):\n  x=F.CFArrayGetValueAtIndex(a,i);E[T(I.IOReportChannelGetChannelName(x))]=I.IOReportSimpleGetIntegerValue(x,0)*{\"mJ\":10**6,\"uJ\":10**3,\"nJ\":1}.get(T(I.IOReportChannelGetUnitLabel(x)),0)\n if E.get(\"CPU Energy\",0)>0 and \"GPU Energy\" in E:print(\"E\",E[\"CPU Energy\"],E[\"GPU Energy\"])\nexcept Exception:pass' 2>/dev/null";
// One look on Linux, from /proc and /sys, and nvidia-smi where the machine has one (bounded, as a GPU with no driver kept loaded is slow
// to answer). A graphics card asleep (its display device, not its sound) is left asleep: then there is no GPU figure. Files are read by
// the shell itself, so the look starts no process per device
exports.USAGE_LINUX = "echo \"@@SELF@@ $PPID\"; echo @@STAT@@; grep -H '' /proc/[0-9]*/stat 2>/dev/null; echo @@STATM@@; grep -H '' /proc/[0-9]*/statm 2>/dev/null; echo @@SYS@@; getconf PAGESIZE; getconf CLK_TCK; head -n 1 /proc/stat; echo @@LOAD@@; cat /proc/loadavg; getconf _NPROCESSORS_ONLN; echo @@MEM@@; cat /proc/meminfo; echo @@DISK@@; cat /proc/diskstats; echo @@NET@@; cat /proc/net/dev; echo @@GPU@@; asleep=; for d in /sys/bus/pci/devices/*; do c=; v=; p=; { read c < $d/class; } 2>/dev/null; case \"$c\" in 0x03*) { read v < $d/vendor; read p < $d/power/runtime_status; } 2>/dev/null; case \"$v\" in 0x10de|0x1002) [ \"$p\" = suspended ] && asleep=1;; esac;; esac; done; if [ -n \"$asleep\" ]; then :; elif command -v nvidia-smi >/dev/null 2>&1; then timeout 2 nvidia-smi --query-gpu=utilization.gpu,memory.used,memory.total --format=csv,noheader,nounits 2>/dev/null; else cat /sys/class/drm/card*/device/gpu_busy_percent 2>/dev/null; fi; echo @@BATT@@; grep -H '' /sys/class/power_supply/*/type /sys/class/power_supply/*/scope /sys/class/power_supply/*/capacity /sys/class/power_supply/*/status /sys/class/power_supply/*/power_now /sys/class/power_supply/*/current_now /sys/class/power_supply/*/voltage_now 2>/dev/null; true";
// One look on Windows, by PowerShell, a single call: the engine (the parent of the PowerShell it starts), the memory in kilobytes
// and the logical processors, every process with its parent, its memory in use, its processor time (in tenths of a microsecond) and
// its name, each disk's and network port's bytes moved since Windows started (its performance counters' running totals), and the
// battery, if there is one. Every value is written with no double quote, as the command line carries it to PowerShell whole
exports.USAGE_WINDOWS = [
    "$ErrorActionPreference = 'SilentlyContinue'",
    '$p = @(Get-CimInstance Win32_Process)',
    "'@@SELF@@ ' + ($p | Where-Object ProcessId -eq $PID).ParentProcessId",
    "'@@SYS@@'",
    '$o = Get-CimInstance Win32_OperatingSystem',
    "'' + $o.TotalVisibleMemorySize + ' ' + $o.FreePhysicalMemory + ' ' + (Get-CimInstance Win32_ComputerSystem).NumberOfLogicalProcessors",
    "'@@PS@@'",
    "$p | ForEach-Object { '' + $_.ProcessId + ' ' + $_.ParentProcessId + ' ' + $_.WorkingSetSize + ' ' + ($_.KernelModeTime + $_.UserModeTime) + ' ' + $_.Name }",
    "'@@DISK@@'",
    "Get-CimInstance Win32_PerfRawData_PerfDisk_PhysicalDisk | Where-Object Name -ne '_Total' | ForEach-Object { $_.Name + [char]9 + ($_.DiskReadBytesPersec + $_.DiskWriteBytesPersec) }",
    "'@@NET@@'",
    'Get-CimInstance Win32_PerfRawData_Tcpip_NetworkInterface | ForEach-Object { $_.Name + [char]9 + $_.BytesReceivedPersec + [char]9 + $_.BytesSentPersec }',
    "'@@BATT@@'",
    "Get-CimInstance Win32_Battery | ForEach-Object { '' + $_.EstimatedChargeRemaining + ' ' + $_.BatteryStatus + ' ' + $_.EstimatedRunTime }",
].join('; ');
// How far back the charts go
exports.HISTORY_SPAN = 10 * 60000;
var clamp = function (n) { return Math.min(1, Math.max(0, n)); };
var sectionsOf = function (text) {
    var _a, _b, _c, _d;
    var out = {};
    for (var _i = 0, _e = text.split(/^@@(?=[A-Z]+@@)/m).slice(1); _i < _e.length; _i++) {
        var part = _e[_i];
        var m = /^([A-Z]+)@@ ?([^\n]*)\n?([\s\S]*)$/.exec(part);
        if (m)
            out[(_a = m[1]) !== null && _a !== void 0 ? _a : ''] = m[1] === 'SELF' ? ((_b = m[2]) !== null && _b !== void 0 ? _b : '') : "".concat((_c = m[2]) !== null && _c !== void 0 ? _c : '').concat(m[2] ? '\n' : '').concat((_d = m[3]) !== null && _d !== void 0 ? _d : '');
    }
    return out;
};
// ps's processor time, [days-][hours:]minutes:seconds.hundredths
var secondsOfTime = function (time) {
    var _a = time.includes('-') ? time.split('-') : ['0', time], days = _a[0], _b = _a[1], rest = _b === void 0 ? '' : _b;
    return Number(days) * 86400 + rest.split(':').reduce(function (sum, part) { return sum * 60 + Number(part); }, 0);
};
exports.secondsOfTime = secondsOfTime;
// Claude: the app, every claude chat, the engine this runs in, and everything they started, with work that runs on after the command
// that started it ended (nohup, a script left running): its parent gone, launchd (1) took it in, and its process group's leader, the
// shell that started it, is gone too. A shell in a terminal gives each job its own group, so one left there leads its own group and
// is not taken; an app launchd starts leads its own group too. The system's own and crash reporters left that way are not taken.
// The Mac's own python3 runs from Xcode, under /Applications, so that is not left out
var isClaudeName = function (name) { var _a; return /^claude(?:\.exe)?$/i.test((_a = name.split('/').pop()) !== null && _a !== void 0 ? _a : ''); };
var isLeftWork = function (p, alive) { return p.ppid === '1' && !!p.pgid && p.pgid !== p.pid && !alive.has(p.pgid) && !/^\/System\/|crashpad/i.test(p.name); };
var claudeOf = function (procs, self) {
    var _a, _b, _c;
    var alive = new Set(procs.map(function (p) { return p.pid; }));
    var found = new Set(procs.filter(function (p) { return p.pid === self || isClaudeName(p.name) || isLeftWork(p, alive); }).map(function (p) { return p.pid; }));
    var children = new Map();
    for (var _i = 0, procs_1 = procs; _i < procs_1.length; _i++) {
        var p = procs_1[_i];
        children.set(p.ppid, __spreadArray(__spreadArray([], ((_a = children.get(p.ppid)) !== null && _a !== void 0 ? _a : []), true), [p.pid], false));
    }
    var queue = __spreadArray([], found, true);
    for (var n = 0; n < queue.length; n++)
        for (var _d = 0, _e = (_c = children.get((_b = queue[n]) !== null && _b !== void 0 ? _b : '')) !== null && _c !== void 0 ? _c : []; _d < _e.length; _d++) {
            var child = _e[_d];
            if (!found.has(child))
                (found.add(child), queue.push(child));
        }
    return found;
};
exports.claudeOf = claudeOf;
var sizeOf = function (amount, unit) { var _a; return Number(amount) * ((_a = { B: 1, K: 1024, M: Math.pow(1024, 2), G: Math.pow(1024, 3), T: Math.pow(1024, 4) }[unit]) !== null && _a !== void 0 ? _a : 1); };
// top's memory column: 1097M, 625M+, 12K-
var footprintOf = function (text) {
    var _a, _b, _c;
    var byPid = {};
    for (var _i = 0, _d = text.matchAll(/^\s*(\d+)\s+([\d.]+)([BKMGT])[+-]?\s*$/gm); _i < _d.length; _i++) {
        var m = _d[_i];
        byPid[(_a = m[1]) !== null && _a !== void 0 ? _a : ''] = sizeOf((_b = m[2]) !== null && _b !== void 0 ? _b : '0', (_c = m[3]) !== null && _c !== void 0 ? _c : 'B');
    }
    return byPid;
};
exports.footprintOf = footprintOf;
// How busy the graphics processor is, 0 to 1: a Mac's busiest accelerator, a Linux machine's GPUs on average. None when none answers
var gpuOf = function (text, isLinux) {
    var values = (isLinux ? __spreadArray([], text.matchAll(/^\s*(\d+(?:\.\d+)?)\s*(?:,[^\n]*)?$/gm), true) : __spreadArray([], text.matchAll(/"Device Utilization %"=(\d+)/g), true)).map(function (m) { return Number(m[1]); });
    if (!values.length)
        return undefined;
    return clamp((isLinux ? values.reduce(function (a, b) { return a + b; }, 0) / values.length : Math.max.apply(Math, values)) / 100);
};
exports.gpuOf = gpuOf;
// The graphics processor's memory in bytes: a Mac's in use (it shares the Mac's memory, so there is no whole), a Linux machine's
// GPUs used of their whole (nvidia-smi gives megabytes)
var gpuMemOf = function (text, isLinux) {
    if (!isLinux) {
        var m = /"In use system memory"=(\d+)/.exec(text);
        return m ? { used: Number(m[1]) } : undefined;
    }
    var rows = __spreadArray([], text.matchAll(/^\s*\d+(?:\.\d+)?\s*,\s*(\d+)\s*,\s*(\d+)\s*$/gm), true);
    return rows.length ? { used: rows.reduce(function (a, m) { return a + Number(m[1]) * Math.pow(2, 20); }, 0), total: rows.reduce(function (a, m) { return a + Number(m[2]) * Math.pow(2, 20); }, 0) } : undefined;
};
exports.gpuMemOf = gpuMemOf;
// A program's name as a person knows it: the app a process belongs to, else the command's own name; Claude's in one name
var appOf = function (name) {
    var _a, _b;
    var app = (_a = /([^/]+)\.app\//.exec(name)) === null || _a === void 0 ? void 0 : _a[1];
    // (Windows names a process by its program, node.exe: the name without .exe)
    var own = ((_b = app !== null && app !== void 0 ? app : name.split('/').pop()) !== null && _b !== void 0 ? _b : name).replace(/\.exe$/i, '');
    // Claude Code's own engine is kept under its version's number (claude/versions/2.1.325); Linux names a process by that bare number
    return /^claude$/i.test(own) || /\/claude\/versions\/[^/]+$/.test(name) || /^\d+\.\d+\.\d+$/.test(name) ? 'Claude' : own;
};
exports.appOf = appOf;
// The programs that use the most, each app's processes together, largest first
var topOf = function (amounts, count) {
    var _a;
    if (count === void 0) { count = 3; }
    var by = new Map();
    for (var _i = 0, amounts_1 = amounts; _i < amounts_1.length; _i++) {
        var _b = amounts_1[_i], name_1 = _b[0], n = _b[1];
        by.set((0, exports.appOf)(name_1), ((_a = by.get((0, exports.appOf)(name_1))) !== null && _a !== void 0 ? _a : 0) + n);
    }
    return __spreadArray([], by.entries(), true).filter(function (_a) {
        var n = _a[1];
        return n > 0;
    }).sort(function (a, b) { return b[1] - a[1]; }).slice(0, count);
};
exports.topOf = topOf;
// pmset -g batt: only the Mac's own battery (InternalBattery), never a UPS a desktop is plugged into. The time is taken only as
// pmset says it, never while it is still estimating, and not once the battery is charged
var batteryOfMac = function (text) {
    var _a, _b, _c, _d, _e;
    var m = /-InternalBattery-\d+[^\n]*?(\d+)%;\s*([^;\n]+);\s*([^\n]*)/.exec(text);
    if (!m || /present:\s*false/.test((_a = m[3]) !== null && _a !== void 0 ? _a : ''))
        return undefined;
    var pct = Number(m[1]);
    var said = ((_b = m[2]) !== null && _b !== void 0 ? _b : '').trim().toLowerCase();
    // A wording not known here is told by where the power comes from, and is none when that is not said either
    var from = (_d = (_c = /Now drawing from '([^']+)'/.exec(text)) === null || _c === void 0 ? void 0 : _c[1]) !== null && _d !== void 0 ? _d : '';
    var state = said === 'discharging' ? 'battery' : said === 'charging' || said === 'finishing charge' ? 'charging' : said === 'charged' || said === 'ac attached' ? 'plugged' : from === 'Battery Power' ? 'battery' : from === 'AC Power' ? 'plugged' : 'unknown';
    var t = /(\d+):(\d\d) remaining/.exec((_e = m[3]) !== null && _e !== void 0 ? _e : '');
    var left = t && (state === 'battery' || state === 'charging') ? Number(t[1]) * 60 + Number(t[2]) : 0;
    return __assign(__assign({ pct: pct, state: state }, (left > 0 ? { left: left } : {})), (said === 'finishing charge' ? { finishing: true } : {}));
};
exports.batteryOfMac = batteryOfMac;
// Whether a look at the power (pmset -g batt on a Mac, power_supply's files on Linux, as the usage look reads them) says the computer
// runs on its battery now: then Codopus looks at things less often and Claude's commands get fewer cores at full speed
var isOnBatteryLook = function (text, isLinux) { var _a; return ((_a = (isLinux ? (0, exports.batteryOfLinux)(text) : (0, exports.batteryOfMac)(text))) === null || _a === void 0 ? void 0 : _a.state) === 'battery'; };
exports.isOnBatteryLook = isOnBatteryLook;
// The battery as the bar shows it: no time beside a charge the system already calls full while it charges, or empty on battery,
// so the figure and the time never contradict each other. The time stays in what was read, for whoever wants it in full
var batteryShown = function (b) {
    if (!b.left || !((b.state === 'charging' && b.pct >= 100) || (b.state === 'battery' && b.pct <= 0)))
        return b;
    var _ = b.left, rest = __rest(b, ["left"]);
    return rest;
};
exports.batteryShown = batteryShown;
// /sys/class/power_supply: a supply of type Battery that powers the machine (not a mouse's, whose scope is Device). Linux gives
// no time left of its own, so none is shown
var batteryOfLinux = function (text) {
    var _a;
    var _b, _c, _d, _e, _f;
    var by = new Map();
    for (var _i = 0, _g = text.matchAll(/^\/sys\/class\/power_supply\/([^/]+)\/(type|scope|capacity|status):(.*)$/gm); _i < _g.length; _i++) {
        var m = _g[_i];
        by.set((_b = m[1]) !== null && _b !== void 0 ? _b : '', __assign(__assign({}, ((_d = by.get((_c = m[1]) !== null && _c !== void 0 ? _c : '')) !== null && _d !== void 0 ? _d : {})), (_a = {}, _a[(_e = m[2]) !== null && _e !== void 0 ? _e : ''] = ((_f = m[3]) !== null && _f !== void 0 ? _f : '').trim(), _a)));
    }
    var all = __spreadArray([], by.values(), true).filter(function (b) { var _a; return b.type === 'Battery' && b.scope !== 'Device' && /^\d+$/.test((_a = b.capacity) !== null && _a !== void 0 ? _a : ''); });
    if (!all.length)
        return undefined;
    // Two batteries (some laptops have them) read as one: their charge on average, discharging or charging if either is
    // never rounded up to full while one is not, nor down to empty while one is not
    var mean = Math.round(all.reduce(function (sum, b) { return sum + Number(b.capacity); }, 0) / all.length);
    var pct = Math.max(all.some(function (b) { return Number(b.capacity) > 0; }) ? 1 : 0, Math.min(all.every(function (b) { return Number(b.capacity) >= 100; }) ? 100 : 99, mean));
    var has = function (status) { return all.some(function (b) { return b.status === status; }); };
    var state = has('Discharging') ? 'battery' : has('Charging') ? 'charging' : all.every(function (b) { return b.status === 'Full' || b.status === 'Not charging'; }) ? 'plugged' : 'unknown';
    return { pct: pct, state: state };
};
exports.batteryOfLinux = batteryOfLinux;
// The bytes in and out by themselves, over the same ports the speed counts
var netSplitOf = function (text, isLinux) {
    var _a, _b, _c, _d, _e, _f, _g, _h;
    var netIn = 0;
    var netOut = 0;
    for (var _i = 0, _j = text.split('\n'); _i < _j.length; _i++) {
        var line = _j[_i];
        if (isLinux) {
            var m = /^\s*([^:\s]+):\s*(.*)$/.exec(line);
            if (!m || /^(lo|tailscale|docker|veth|br-|virbr|vnet|vmnet|lxc|podman|wg|tun|tap|ip6tnl|cni|flannel|cali|zt)/.test((_a = m[1]) !== null && _a !== void 0 ? _a : ''))
                continue;
            var f = ((_b = m[2]) !== null && _b !== void 0 ? _b : '').trim().split(/\s+/).map(Number);
            netIn += (_c = f[0]) !== null && _c !== void 0 ? _c : 0;
            netOut += (_d = f[8]) !== null && _d !== void 0 ? _d : 0;
        }
        else {
            var t = line.trim().split(/\s+/);
            if (!/^en\d+$/.test((_e = t[0]) !== null && _e !== void 0 ? _e : '') || !((_f = t[2]) !== null && _f !== void 0 ? _f : '').startsWith('<Link'))
                continue;
            var _k = t.length >= 11 ? [6, 9] : [5, 8], inAt = _k[0], outAt = _k[1];
            netIn += Number((_g = t[inAt]) !== null && _g !== void 0 ? _g : 0);
            netOut += Number((_h = t[outAt]) !== null && _h !== void 0 ? _h : 0);
        }
    }
    return { netIn: netIn, netOut: netOut };
};
// Each process's own running totals on a Mac, by pid. The graphics processor's busy time in nanoseconds from each Metal client
// (its AppUsage comes before the line naming the process that opened it)
var gpuTimesOf = function (text) {
    var _a, _b;
    var by = {};
    var sum = 0;
    for (var _i = 0, _c = text.split('\n'); _i < _c.length; _i++) {
        var line = _c[_i];
        if (line.includes('"AppUsage"'))
            sum = __spreadArray([], line.matchAll(/"accumulatedGPUTime"=(\d+)/g), true).reduce(function (a, m) { return a + Number(m[1]); }, 0);
        var pid = (_a = /"IOUserClientCreator" = "pid (\d+),/.exec(line)) === null || _a === void 0 ? void 0 : _a[1];
        if (pid)
            (by[pid] = ((_b = by[pid]) !== null && _b !== void 0 ? _b : 0) + sum), (sum = 0);
    }
    return by;
};
exports.gpuTimesOf = gpuTimesOf;
// nettop's bytes in and out of each process (name.pid,in,out,)
var netByOf = function (text) {
    var _a, _b;
    var netIn = {};
    var netOut = {};
    for (var _i = 0, _c = text.matchAll(/\.(\d+),(\d+),(\d+),?\s*$/gm); _i < _c.length; _i++) {
        var m = _c[_i];
        (netIn[(_a = m[1]) !== null && _a !== void 0 ? _a : ''] = Number(m[2])), (netOut[(_b = m[1]) !== null && _b !== void 0 ? _b : ''] = Number(m[3]));
    }
    return { netIn: netIn, netOut: netOut };
};
exports.netByOf = netByOf;
// proc_pid_rusage's disk bytes (read and written together) and processor energy of each process. The look prints rusage_info_v6's
// 64-bit counts after its 16-byte uuid: ri_diskio_bytesread and ri_diskio_byteswritten at 18 and 19, ri_energy_nj at 42 (41 is ri_pcycles)
var rusageOf = function (text) {
    var _a, _b;
    var disk = {};
    var energy = {};
    for (var _i = 0, _c = text.matchAll(/^(\d+) (\d+) (\d+) (\d+)$/gm); _i < _c.length; _i++) {
        var m = _c[_i];
        (disk[(_a = m[1]) !== null && _a !== void 0 ? _a : ''] = Number(m[2]) + Number(m[3])), (energy[(_b = m[1]) !== null && _b !== void 0 ? _b : ''] = Number(m[4]));
    }
    var whole = /^E (\d+) (\d+)$/m.exec(text);
    return __assign({ disk: disk, energy: energy }, (whole ? { cpuNj: Number(whole[1]), gpuNj: Number(whole[2]) } : {}));
};
exports.rusageOf = rusageOf;
var pick = function (by, pids) { return Object.fromEntries(Object.entries(by).filter(function (_a) {
    var pid = _a[0];
    return pids.has(pid);
})); };
// A Mac's look as running totals; Claude's memory is top's where it has the process, else its resident memory
var rawOfMac = function (text, at, footprint) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o, _p, _q, _r, _s, _t, _u, _v, _w, _x, _y;
    var s = sectionsOf(text);
    var procs = ((_a = s.PS) !== null && _a !== void 0 ? _a : '').split('\n').flatMap(function (line) {
        var _a, _b, _c, _d;
        // The process group after the time, where the look asked for it
        var m = /^\s*(\d+)\s+(\d+)\s+(\d+)\s+([\d:.-]+)\s+(?:(\d+)\s+)?(.*)$/.exec(line);
        return m ? [__assign(__assign({ pid: (_a = m[1]) !== null && _a !== void 0 ? _a : '', ppid: (_b = m[2]) !== null && _b !== void 0 ? _b : '' }, (m[5] ? { pgid: m[5] } : {})), { mem: Number(m[3]) * 1024, cpu: (0, exports.secondsOfTime)((_c = m[4]) !== null && _c !== void 0 ? _c : '0'), name: ((_d = m[6]) !== null && _d !== void 0 ? _d : '').trim() })] : [];
    });
    var vm = (_b = s.VM) !== null && _b !== void 0 ? _b : '';
    var page = Number((_d = (_c = /page size of (\d+) bytes/.exec(vm)) === null || _c === void 0 ? void 0 : _c[1]) !== null && _d !== void 0 ? _d : 4096);
    var pages = function (label) { var _a, _b; return Number((_b = (_a = new RegExp("^".concat(label, ":\\s+(\\d+)"), 'm').exec(vm)) === null || _a === void 0 ? void 0 : _a[1]) !== null && _b !== void 0 ? _b : 0); };
    var _z = ((_e = s.SYS) !== null && _e !== void 0 ? _e : '').trim().split(/\s+/).map(Number), _0 = _z[0], memTotal = _0 === void 0 ? 0 : _0, _1 = _z[1], ncpu = _1 === void 0 ? 1 : _1;
    if (!procs.length || !memTotal)
        return undefined;
    // As Activity Monitor's Memory Used: app memory, wired and compressed
    var memUsed = Math.max(0, pages('Anonymous pages') - pages('Pages purgeable') + pages('Pages wired down') + pages('Pages occupied by compressor')) * page;
    // iostat -I: the disks by name, then each one's KB/t, transfers and megabytes since it started
    var ioLines = ((_f = s.IO) !== null && _f !== void 0 ? _f : '').split('\n').map(function (line) { return line.trim(); });
    var names = ((_g = ioLines.find(function (line) { return /^disk\d/.test(line); })) !== null && _g !== void 0 ? _g : '').split(/\s+/);
    var ioRow = (_h = ioLines.filter(function (line) { return /^[\d.\s]+$/.test(line) && line; }).pop()) !== null && _h !== void 0 ? _h : '';
    var disk = {};
    ioRow.split(/\s+/).map(Number).forEach(function (mb, i) { var _a; return void (i % 3 === 2 && (disk[(_a = names[(i - 2) / 3]) !== null && _a !== void 0 ? _a : "disk-".concat(i)] = mb * 1024 * 1024)); });
    // The Mac's own network ports (en*), not the tunnels that carry the same bytes again
    var net = {};
    for (var _i = 0, _2 = ((_j = s.NET) !== null && _j !== void 0 ? _j : '').split('\n'); _i < _2.length; _i++) {
        var line = _2[_i];
        var t = line.trim().split(/\s+/);
        if (!/^en\d+$/.test((_k = t[0]) !== null && _k !== void 0 ? _k : '') || !((_l = t[2]) !== null && _l !== void 0 ? _l : '').startsWith('<Link'))
            continue;
        var _3 = t.length >= 11 ? [6, 9] : [5, 8], inAt = _3[0], outAt = _3[1];
        net[(_m = t[0]) !== null && _m !== void 0 ? _m : ''] = Number((_o = t[inAt]) !== null && _o !== void 0 ? _o : 0) + Number((_p = t[outAt]) !== null && _p !== void 0 ? _p : 0);
    }
    var claude = (0, exports.claudeOf)(procs, ((_q = s.SELF) !== null && _q !== void 0 ? _q : '').trim());
    var claudeMem = procs.filter(function (p) { return claude.has(p.pid); }).reduce(function (sum, p) { var _a; return sum + ((_a = footprint === null || footprint === void 0 ? void 0 : footprint[p.pid]) !== null && _a !== void 0 ? _a : p.mem); }, 0);
    var gpu = (0, exports.gpuOf)((_r = s.GPU) !== null && _r !== void 0 ? _r : '', false);
    var gpuMem = (0, exports.gpuMemOf)((_s = s.GPU) !== null && _s !== void 0 ? _s : '', false);
    var battery = (0, exports.batteryOfMac)((_t = s.BATT) !== null && _t !== void 0 ? _t : '');
    var memTop = (0, exports.topOf)(procs.map(function (p) { var _a; return [p.name, (_a = footprint === null || footprint === void 0 ? void 0 : footprint[p.pid]) !== null && _a !== void 0 ? _a : p.mem]; }));
    // Every process's own totals, Claude's picked from them when the figures are made, so one that started between two looks is
    // counted from its start: graphics time, network, disk and processor energy; and the whole Mac's draw
    var gpuNs = (0, exports.gpuTimesOf)((_u = s.GPUP) !== null && _u !== void 0 ? _u : '');
    var netBy = (0, exports.netByOf)((_v = s.NETP) !== null && _v !== void 0 ? _v : '');
    var ru = (0, exports.rusageOf)((_w = s.RU) !== null && _w !== void 0 ? _w : '');
    var power = powerOf((_x = s.POWER) !== null && _x !== void 0 ? _x : '');
    var own = __assign(__assign(__assign(__assign(__assign(__assign({}, (Object.keys(gpuNs).length ? { gpuNs: gpuNs } : {})), (Object.keys(netBy.netIn).length ? { netInBy: netBy.netIn, netOutBy: netBy.netOut } : {})), (Object.keys(ru.disk).length ? { diskBy: ru.disk, energyBy: ru.energy } : {})), (ru.cpuNj !== undefined ? { cpuNj: ru.cpuNj, gpuNj: ru.gpuNj } : {})), { energyAll: true }), power);
    return __assign(__assign(__assign(__assign(__assign(__assign(__assign(__assign(__assign({}, own), { names: Object.fromEntries(procs.map(function (p) { return [p.pid, p.name]; })), memTop: memTop }), (gpuMem ? { gpuMem: gpuMem.used } : {})), netSplitOf((_y = s.NET) !== null && _y !== void 0 ? _y : '', false)), { at: at, cpu: Object.fromEntries(procs.map(function (p) { return [p.pid, p.cpu]; })), claude: __spreadArray([], claude, true), claudeMem: claudeMem, memUsed: memUsed, memTotal: memTotal, ncpu: ncpu || 1 }), loadIn(s.LOAD, ncpu || 1)), { disk: disk, net: net }), (gpu !== undefined ? { gpu: gpu } : {})), (battery ? { battery: battery } : {}));
};
exports.rawOfMac = rawOfMac;
// The power, from the battery's gauge, in watts: what goes into the battery (below zero, what comes out of it), what the charger
// gives and what it can give, and what the whole Mac draws. The gauge writes signed numbers as unsigned 64-bit ones, so a value below
// zero reads as nearly 2^64: each is read back as signed. The battery's own voltage times its current is what goes in or out, as
// its charge grows by just that (25 Nov: 4.9 A at 11.7 V while charging, where the gauge's system load of 82 W counted the charging
// too, and its battery power said 6 W). So the Mac draws what the charger gives less what goes into the battery, and on battery
// what comes out of it; the system load only where the battery says neither. A draw no Mac makes is no draw at all
var powerOf = function (text) {
    // The load, power in and the charger's watts are the gauge's telemetry and the charger's details ("Key"=n); the battery's own
    // voltage and current its top-level lines ("Key" = n), as another part of the gauge tells a voltage of its own
    var of = function (key, sep) {
        var _a;
        if (sep === void 0) { sep = '='; }
        var digits = (_a = new RegExp("\"".concat(key, "\"").concat(sep, "(\\d+)")).exec(text)) === null || _a === void 0 ? void 0 : _a[1];
        return digits ? Number(BigInt.asIntN(64, BigInt(digits))) : undefined;
    };
    var _a = [of('SystemLoad'), of('SystemPowerIn'), of('Voltage', ' = '), of('InstantAmperage', ' = '), of('Watts')], load = _a[0], powerIn = _a[1], mv = _a[2], ma = _a[3], rated = _a[4];
    var battIn = mv !== undefined && ma !== undefined ? (mv * ma) / 1e6 : undefined;
    var inW = powerIn !== undefined && powerIn > 0 && powerIn <= 2000000 ? powerIn / 1000 : undefined;
    var mw = battIn !== undefined ? ((inW !== null && inW !== void 0 ? inW : 0) - battIn) * 1000 : powerIn === undefined ? load : undefined;
    var isFine = function (w) { return w !== undefined && Math.abs(w) <= 2000; };
    return __assign(__assign(__assign({}, (mw !== undefined && mw > 0 && mw <= 2000000 ? { watts: mw / 1000 } : {})), (isFine(battIn) ? { battIn: battIn } : {})), (inW !== undefined ? __assign({ powerIn: inW }, (rated && rated > 0 && rated <= 2000 ? { adapter: rated } : {})) : {}));
};
// On Linux, what goes into the batteries (below zero, what comes out): power_now in microwatts, else current_now times
// voltage_now, each as a size, the way given by whether it charges or discharges
var battInOfLinux = function (text) {
    var _a;
    var _b, _c, _d, _e, _f;
    var by = new Map();
    for (var _i = 0, _g = text.matchAll(/^\/sys\/class\/power_supply\/([^/]+)\/(type|scope|status|power_now|current_now|voltage_now):(.*)$/gm); _i < _g.length; _i++) {
        var m = _g[_i];
        by.set((_b = m[1]) !== null && _b !== void 0 ? _b : '', __assign(__assign({}, ((_d = by.get((_c = m[1]) !== null && _c !== void 0 ? _c : '')) !== null && _d !== void 0 ? _d : {})), (_a = {}, _a[(_e = m[2]) !== null && _e !== void 0 ? _e : ''] = ((_f = m[3]) !== null && _f !== void 0 ? _f : '').trim(), _a)));
    }
    var sum;
    for (var _h = 0, _j = by.values(); _h < _j.length; _h++) {
        var b = _j[_h];
        if (b.type !== 'Battery' || b.scope === 'Device' || (b.status !== 'Charging' && b.status !== 'Discharging'))
            continue;
        var w = b.power_now ? Math.abs(Number(b.power_now)) / 1e6 : b.current_now && b.voltage_now ? (Math.abs(Number(b.current_now)) * Math.abs(Number(b.voltage_now))) / 1e12 : NaN;
        if (Number.isFinite(w) && w <= 2000)
            sum = (sum !== null && sum !== void 0 ? sum : 0) + (b.status === 'Charging' ? w : -w);
    }
    return sum;
};
// The load average over the last minute, what the processors have to run or wait to run, and the cores it is shared by: the
// Mac's from sysctl (the cores are the look's own), Linux's from /proc/loadavg with the cores after it
var loadIn = function (text, cores) {
    var _a, _b, _c, _d;
    var load = Number((_c = (_b = (_a = /(\d+(?:[.,]\d+)?)/.exec(text !== null && text !== void 0 ? text : '')) === null || _a === void 0 ? void 0 : _a[1]) === null || _b === void 0 ? void 0 : _b.replace(',', '.')) !== null && _c !== void 0 ? _c : NaN);
    var n = cores !== null && cores !== void 0 ? cores : Number((_d = (text !== null && text !== void 0 ? text : '').trim().split('\n')[1]) !== null && _d !== void 0 ? _d : NaN);
    return Number.isFinite(load) && Number.isFinite(n) && n > 0 ? { load: load, loadCores: n } : {};
};
// A Linux look: processes from /proc/<pid>/stat (Claude's memory is each process's resident memory less what it shares)
var rawOfLinux = function (text, at) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o, _p, _q, _r, _s, _t, _u, _v, _w, _x, _y;
    var s = sectionsOf(text);
    var _z = ((_a = s.SYS) !== null && _a !== void 0 ? _a : '').split('\n').slice(0, 2).map(Number), _0 = _z[0], page = _0 === void 0 ? 4096 : _0, _1 = _z[1], tck = _1 === void 0 ? 100 : _1;
    var cpuLine = (_c = ((_b = s.SYS) !== null && _b !== void 0 ? _b : '').split('\n').find(function (line) { return line.startsWith('cpu '); })) !== null && _c !== void 0 ? _c : '';
    var ticks = cpuLine.trim().split(/\s+/).slice(1).map(Number);
    var all = ticks.slice(0, 8).reduce(function (a, b) { return a + b; }, 0) / tck;
    var busy = all - (((_d = ticks[3]) !== null && _d !== void 0 ? _d : 0) + ((_e = ticks[4]) !== null && _e !== void 0 ? _e : 0)) / tck;
    var statm = new Map();
    for (var _i = 0, _2 = ((_f = s.STATM) !== null && _f !== void 0 ? _f : '').matchAll(/^\/proc\/(\d+)\/statm:\d+\s+(\d+)\s+(\d+)/gm); _i < _2.length; _i++) {
        var m = _2[_i];
        statm.set((_g = m[1]) !== null && _g !== void 0 ? _g : '', Math.max(0, Number(m[2]) - Number(m[3])) * page);
    }
    var procs = ((_h = s.STAT) !== null && _h !== void 0 ? _h : '').split('\n').flatMap(function (line) {
        var _a, _b, _c, _d, _e, _f, _g, _h;
        var m = /^\/proc\/(\d+)\/stat:\d+ \((.*)\) (.*)$/.exec(line);
        if (!m)
            return [];
        var f = ((_a = m[3]) !== null && _a !== void 0 ? _a : '').split(' ');
        return [{ pid: (_b = m[1]) !== null && _b !== void 0 ? _b : '', ppid: (_c = f[1]) !== null && _c !== void 0 ? _c : '', pgid: (_d = f[2]) !== null && _d !== void 0 ? _d : '', cpu: (Number(f[11]) + Number(f[12])) / tck, mem: (_f = statm.get((_e = m[1]) !== null && _e !== void 0 ? _e : '')) !== null && _f !== void 0 ? _f : Number((_g = f[21]) !== null && _g !== void 0 ? _g : 0) * page, name: (_h = m[2]) !== null && _h !== void 0 ? _h : '' }];
    });
    var kb = function (label) { var _a, _b, _c; return Number((_c = (_b = new RegExp("^".concat(label, ":\\s+(\\d+)"), 'm').exec((_a = s.MEM) !== null && _a !== void 0 ? _a : '')) === null || _b === void 0 ? void 0 : _b[1]) !== null && _c !== void 0 ? _c : 0) * 1024; };
    var memTotal = kb('MemTotal');
    if (!procs.length || !memTotal)
        return undefined;
    // Whole disks only, not their partitions: 512-byte sectors read and written
    var disk = {};
    for (var _3 = 0, _4 = ((_j = s.DISK) !== null && _j !== void 0 ? _j : '').split('\n'); _3 < _4.length; _3++) {
        var line = _4[_3];
        var f = line.trim().split(/\s+/);
        if (/^(sd[a-z]+|vd[a-z]+|xvd[a-z]+|hd[a-z]+|nvme\d+n\d+|mmcblk\d+)$/.test((_k = f[2]) !== null && _k !== void 0 ? _k : ''))
            disk[(_l = f[2]) !== null && _l !== void 0 ? _l : ''] = (Number(f[5]) + Number(f[9])) * 512;
    }
    // The machine's own ports, not loopback, tunnels or containers' bridges
    var net = {};
    for (var _5 = 0, _6 = ((_m = s.NET) !== null && _m !== void 0 ? _m : '').split('\n'); _5 < _6.length; _5++) {
        var line = _6[_5];
        var m = /^\s*([^:\s]+):\s*(.*)$/.exec(line);
        if (!m || /^(lo|tailscale|docker|veth|br-|virbr|vnet|vmnet|lxc|podman|wg|tun|tap|ip6tnl|cni|flannel|cali|zt)/.test((_o = m[1]) !== null && _o !== void 0 ? _o : ''))
            continue;
        var f = ((_p = m[2]) !== null && _p !== void 0 ? _p : '').trim().split(/\s+/).map(Number);
        net[(_q = m[1]) !== null && _q !== void 0 ? _q : ''] = ((_r = f[0]) !== null && _r !== void 0 ? _r : 0) + ((_s = f[8]) !== null && _s !== void 0 ? _s : 0);
    }
    var claude = (0, exports.claudeOf)(procs, ((_t = s.SELF) !== null && _t !== void 0 ? _t : '').trim());
    var claudeMem = procs.filter(function (p) { return claude.has(p.pid); }).reduce(function (sum, p) { return sum + p.mem; }, 0);
    var gpu = (0, exports.gpuOf)((_u = s.GPU) !== null && _u !== void 0 ? _u : '', true);
    var gpuMem = (0, exports.gpuMemOf)((_v = s.GPU) !== null && _v !== void 0 ? _v : '', true);
    var battery = (0, exports.batteryOfLinux)((_w = s.BATT) !== null && _w !== void 0 ? _w : '');
    var battIn = battery ? battInOfLinux((_x = s.BATT) !== null && _x !== void 0 ? _x : '') : undefined;
    var memTop = (0, exports.topOf)(procs.map(function (p) { return [p.name, p.mem]; }));
    return __assign(__assign(__assign(__assign(__assign(__assign(__assign(__assign({ names: Object.fromEntries(procs.map(function (p) { return [p.pid, p.name]; })), memTop: memTop }, (gpuMem ? __assign({ gpuMem: gpuMem.used }, (gpuMem.total ? { gpuMemTotal: gpuMem.total } : {})) : {})), netSplitOf((_y = s.NET) !== null && _y !== void 0 ? _y : '', true)), { at: at, cpu: Object.fromEntries(procs.map(function (p) { return [p.pid, p.cpu]; })), claude: __spreadArray([], claude, true), claudeMem: claudeMem, memUsed: Math.max(0, memTotal - kb('MemAvailable')), memTotal: memTotal, ncpu: 1 }), loadIn(s.LOAD)), { disk: disk, net: net, busy: busy, all: all }), (gpu !== undefined ? { gpu: gpu } : {})), (battery ? { battery: battery } : {})), (battIn !== undefined ? { battIn: battIn } : {}));
};
exports.rawOfLinux = rawOfLinux;
// Win32_Battery's state: 1 on battery (4 and 5 low and critically low), 2 on power, 3 full, 6 to 9 charging; its time left in
// minutes, which Windows gives only on battery (71582788 otherwise)
var batteryOfWindows = function (text) {
    var m = /^(\d+) (\d+) ?(\d*)$/m.exec(text.trim());
    if (!m)
        return undefined;
    var _a = [Number(m[1]), Number(m[2]), Number(m[3] || 0)], pct = _a[0], status = _a[1], time = _a[2];
    var state = [1, 4, 5].includes(status) ? 'battery' : [6, 7, 8, 9].includes(status) ? 'charging' : [2, 3].includes(status) ? 'plugged' : 'unknown';
    var left = state === 'battery' && time > 0 && time < 71582788 ? time : 0;
    return __assign({ pct: Math.min(100, pct), state: state }, (left ? { left: left } : {}));
};
exports.batteryOfWindows = batteryOfWindows;
// A Windows look: no system process's idle time counted as work (Idle, pid 0), and only the machine's own ports, not its virtual
// ones. Processes are named by their program (node.exe), as Windows names them
var rawOfWindows = function (text, at) {
    var _a, _b, _c, _d, _e, _f;
    var s = sectionsOf(text.replace(/\r\n/g, '\n'));
    var _g = ((_a = s.SYS) !== null && _a !== void 0 ? _a : '').trim().split(/\s+/).map(Number), _h = _g[0], totalKb = _h === void 0 ? 0 : _h, _j = _g[1], freeKb = _j === void 0 ? 0 : _j, _k = _g[2], ncpu = _k === void 0 ? 1 : _k;
    var procs = ((_b = s.PS) !== null && _b !== void 0 ? _b : '').split('\n').flatMap(function (line) {
        var _a, _b, _c;
        var m = /^(\d+) (\d+) (\d+) (\d+) (.+)$/.exec(line.trim());
        return m && m[1] !== '0' ? [{ pid: (_a = m[1]) !== null && _a !== void 0 ? _a : '', ppid: (_b = m[2]) !== null && _b !== void 0 ? _b : '', mem: Number(m[3]), cpu: Number(m[4]) / 1e7, name: ((_c = m[5]) !== null && _c !== void 0 ? _c : '').trim() }] : [];
    });
    var memTotal = totalKb * 1024;
    if (!procs.length || !memTotal || !Number.isFinite(memTotal))
        return undefined;
    var disk = {};
    for (var _i = 0, _l = ((_c = s.DISK) !== null && _c !== void 0 ? _c : '').split('\n'); _i < _l.length; _i++) {
        var line = _l[_i];
        var _m = line.split('\t'), _o = _m[0], name_2 = _o === void 0 ? '' : _o, _p = _m[1], bytes = _p === void 0 ? '' : _p;
        if (name_2.trim() && /^\d+$/.test(bytes.trim()))
            disk[name_2.trim()] = Number(bytes);
    }
    var net = {};
    var netIn = 0;
    var netOut = 0;
    for (var _q = 0, _r = ((_d = s.NET) !== null && _d !== void 0 ? _d : '').split('\n'); _q < _r.length; _q++) {
        var line = _r[_q];
        var _s = line.split('\t'), _t = _s[0], name_3 = _t === void 0 ? '' : _t, _u = _s[1], got = _u === void 0 ? '' : _u, _v = _s[2], sent = _v === void 0 ? '' : _v;
        if (!name_3.trim() || !/^\d+$/.test(got.trim()) || !/^\d+$/.test(sent.trim()) || /loopback|isatap|teredo|vethernet|hyper-v|virtual|vmware|vpn|tap-|wireguard|tailscale|bluetooth/i.test(name_3))
            continue;
        net[name_3.trim()] = Number(got) + Number(sent);
        netIn += Number(got);
        netOut += Number(sent);
    }
    var claude = (0, exports.claudeOf)(procs, ((_e = s.SELF) !== null && _e !== void 0 ? _e : '').trim());
    var claudeMem = procs.filter(function (p) { return claude.has(p.pid); }).reduce(function (sum, p) { return sum + p.mem; }, 0);
    var battery = (0, exports.batteryOfWindows)((_f = s.BATT) !== null && _f !== void 0 ? _f : '');
    var memTop = (0, exports.topOf)(procs.map(function (p) { return [p.name, p.mem]; }));
    return __assign(__assign(__assign({ names: Object.fromEntries(procs.map(function (p) { return [p.pid, p.name]; })), memTop: memTop }, (Object.keys(net).length ? { netIn: netIn, netOut: netOut } : {})), { at: at, cpu: Object.fromEntries(procs.map(function (p) { return [p.pid, p.cpu]; })), claude: __spreadArray([], claude, true), claudeMem: claudeMem, memUsed: Math.max(0, memTotal - freeKb * 1024), memTotal: memTotal, ncpu: ncpu || 1, disk: disk, net: net }), (battery ? { battery: battery } : {}));
};
exports.rawOfWindows = rawOfWindows;
// Bytes moved between two looks by the disks or ports that were in both
var movedOf = function (prev, cur) {
    return Object.entries(cur).reduce(function (sum, _a) {
        var _b;
        var name = _a[0], n = _a[1];
        return sum + (typeof prev[name] === 'number' ? Math.max(0, n - ((_b = prev[name]) !== null && _b !== void 0 ? _b : 0)) : 0);
    }, 0);
};
// The figures from two looks: memory from the newer alone, the rest from what moved between them
var figuresOf = function (prev, cur) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j;
    // Memory, the graphics processor and the battery from the newer look alone
    var memory = __assign(__assign(__assign(__assign(__assign(__assign(__assign(__assign(__assign(__assign({ memUsed: cur.memUsed, memTotal: cur.memTotal, memClaude: Math.min(cur.claudeMem, cur.memUsed || cur.claudeMem), ncpu: cur.ncpu }, (cur.load !== undefined && cur.loadCores ? { load: cur.load, loadCores: cur.loadCores } : {})), { disks: Object.keys(cur.disk), ports: Object.keys(cur.net) }), (((_a = cur.memTop) === null || _a === void 0 ? void 0 : _a.length) ? { memTop: cur.memTop } : {})), (cur.gpu !== undefined ? { gpu: cur.gpu } : {})), (cur.gpuMem !== undefined ? { gpuMem: cur.gpuMem } : {})), (cur.gpuMemTotal !== undefined ? { gpuMemTotal: cur.gpuMemTotal } : {})), (cur.battery ? { battery: cur.battery } : {})), (cur.battIn !== undefined ? { battIn: cur.battIn } : {})), (cur.powerIn !== undefined ? { powerIn: cur.powerIn } : {})), (cur.adapter !== undefined ? { adapter: cur.adapter } : {}));
    var span = prev ? (cur.at - prev.at) / 1000 : 0;
    if (!prev || span < 1 || span * 1000 > USAGE_GAP)
        return memory;
    // Each process's time since the last look; one not there then started since, so all its time is new
    var claude = new Set(cur.claude);
    var used = 0;
    var mine = 0;
    var each = [];
    for (var _i = 0, _k = Object.entries(cur.cpu); _i < _k.length; _i++) {
        var _l = _k[_i], pid = _l[0], t = _l[1];
        var was = prev.cpu[pid];
        var d = was === undefined || was > t ? t : t - was;
        used += d;
        if (claude.has(pid))
            mine += d;
        if ((_b = cur.names) === null || _b === void 0 ? void 0 : _b[pid])
            each.push([(_c = cur.names[pid]) !== null && _c !== void 0 ? _c : '', d]);
    }
    var whole = cur.all !== undefined && prev.all !== undefined && cur.all > prev.all ? cur.all - prev.all : span * cur.ncpu;
    var cpu = cur.busy !== undefined && prev.busy !== undefined && cur.all !== undefined && prev.all !== undefined && cur.all > prev.all ? clamp((cur.busy - prev.busy) / whole) : clamp(used / whole);
    var cpuTop = (0, exports.topOf)(each).map(function (_a) {
        var name = _a[0], d = _a[1];
        return [name, clamp(d / whole)];
    });
    var split = cur.netIn !== undefined && prev.netIn !== undefined && cur.netOut !== undefined && prev.netOut !== undefined && cur.netIn >= prev.netIn && cur.netOut >= prev.netOut;
    return __assign(__assign(__assign(__assign(__assign(__assign(__assign(__assign({}, memory), { cpu: cpu, cpuClaude: Math.min(cpu, clamp(mine / whole)) }), (cpuTop.length ? { cpuTop: cpuTop } : {})), (Object.keys(cur.disk).length ? { disk: movedOf((_d = prev.disk) !== null && _d !== void 0 ? _d : {}, cur.disk) / span } : {})), (Object.keys(cur.net).length ? { net: movedOf((_e = prev.net) !== null && _e !== void 0 ? _e : {}, cur.net) / span } : {})), { ports: Object.keys(cur.net).filter(function (name) { var _a, _b, _c; return typeof ((_a = prev.net) === null || _a === void 0 ? void 0 : _a[name]) === 'number' && ((_b = cur.net[name]) !== null && _b !== void 0 ? _b : 0) > ((_c = prev.net[name]) !== null && _c !== void 0 ? _c : 0); }), disks: Object.keys(cur.disk).filter(function (name) { var _a, _b, _c; return typeof ((_a = prev.disk) === null || _a === void 0 ? void 0 : _a[name]) === 'number' && ((_b = cur.disk[name]) !== null && _b !== void 0 ? _b : 0) > ((_c = prev.disk[name]) !== null && _c !== void 0 ? _c : 0); }) }), (split ? { netIn: (((_f = cur.netIn) !== null && _f !== void 0 ? _f : 0) - ((_g = prev.netIn) !== null && _g !== void 0 ? _g : 0)) / span, netOut: (((_h = cur.netOut) !== null && _h !== void 0 ? _h : 0) - ((_j = prev.netOut) !== null && _j !== void 0 ? _j : 0)) / span } : {})), claudeShareOf(prev, cur, span));
};
exports.figuresOf = figuresOf;
// What Claude's processes added between two looks: each one's growth, and all of one that started since, as it was not there to
// be counted before (a number smaller than before is a new process on an old pid). A look from before every process was kept
// held Claude's alone, so against it only what was in both is counted
var grownOne = function (was, n, isAll) { return (was === undefined ? (isAll ? n : 0) : was > n ? n : n - was); };
var grownOf = function (prev, cur, pids, isAll) {
    return Object.entries(cur).reduce(function (sum, _a) {
        var pid = _a[0], n = _a[1];
        return sum + (pids && !pids.has(pid) ? 0 : grownOne(prev[pid], n, isAll));
    }, 0);
};
// Claude's part of what moved between two looks, where the Mac told each process's own: of the graphics processor (its share of all
// clients' time, as a part of how busy the device was), its disk and network speeds, and the power its processors drew
// The graphics processor's power is the whole device's: Claude's part of it is an estimate, its share of the busy time times that
// power, and reads as one
var claudeShareOf = function (prev, cur, span) {
    var claude = new Set(cur.claude);
    var isAll = !!prev.energyAll;
    var out = {};
    // Graphics clients are counted from their start against an earlier look of either kind, as those always held every process
    var gpuShare;
    if (cur.gpuNs && prev.gpuNs && cur.gpu !== undefined) {
        var all_1 = grownOf(prev.gpuNs, cur.gpuNs, undefined, true);
        if (all_1 > 0) {
            gpuShare = Math.min(1, grownOf(prev.gpuNs, cur.gpuNs, claude, true) / all_1);
            out.gpuClaude = Math.min(cur.gpu, cur.gpu * gpuShare);
            var each = Object.entries(cur.gpuNs).map(function (_a) {
                var _b, _c, _d, _e;
                var pid = _a[0], n = _a[1];
                return [(_c = (_b = cur.names) === null || _b === void 0 ? void 0 : _b[pid]) !== null && _c !== void 0 ? _c : '', ((_d = cur.gpu) !== null && _d !== void 0 ? _d : 0) * (grownOne((_e = prev.gpuNs) === null || _e === void 0 ? void 0 : _e[pid], n, true) / all_1)];
            });
            var gpuTop = (0, exports.topOf)(each.filter(function (_a) {
                var name = _a[0];
                return name;
            }));
            if (gpuTop.length)
                out.gpuTop = gpuTop;
        }
    }
    if (cur.diskBy && prev.diskBy)
        out.diskClaude = grownOf(prev.diskBy, cur.diskBy, claude, isAll) / span;
    if (cur.netInBy && prev.netInBy && cur.netOutBy && prev.netOutBy)
        (out.netInClaude = grownOf(prev.netInBy, cur.netInBy, claude, isAll) / span), (out.netOutClaude = grownOf(prev.netOutBy, cur.netOutBy, claude, isAll) / span);
    // A Mac whose processors count no energy (an Intel one) counts none: then nothing is said, not 0 W
    if (cur.energyBy && prev.energyBy && Object.values(cur.energyBy).some(function (n) { return n > 0; }))
        out.wattsClaude = grownOf(prev.energyBy, cur.energyBy, claude, isAll) / 1e9 / span;
    // The whole processors and graphics processor, from their own counters; Claude's processes never past all of them
    if (cur.cpuNj !== undefined && prev.cpuNj !== undefined && cur.cpuNj >= prev.cpuNj) {
        out.wattsCpu = (cur.cpuNj - prev.cpuNj) / 1e9 / span;
        if (out.wattsClaude !== undefined)
            out.wattsClaude = Math.min(out.wattsClaude, out.wattsCpu);
    }
    if (cur.gpuNj !== undefined && prev.gpuNj !== undefined && cur.gpuNj >= prev.gpuNj) {
        out.wattsGpu = (cur.gpuNj - prev.gpuNj) / 1e9 / span;
        if (gpuShare !== undefined)
            out.wattsGpuClaude = out.wattsGpu * gpuShare;
    }
    if (cur.watts !== undefined)
        out.watts = cur.watts;
    return out;
};
// What a lean look leaves out: read as it stands, running totals, and the figures made from those totals
var SLOW_NOW = ['battery', 'watts', 'battIn', 'powerIn', 'adapter'];
var SLOW_SUMS = ['netInBy', 'netOutBy', 'diskBy', 'energyBy', 'cpuNj', 'gpuNj'];
var SLOW_FIGURES = ['diskClaude', 'netInClaude', 'netOutClaude', 'wattsClaude', 'wattsCpu', 'wattsGpu', 'wattsGpuClaude'];
var only = function (from, keys) { return Object.fromEntries(keys.flatMap(function (key) { return (from[key] !== undefined ? [[key, from[key]]] : []); })); };
// The next kept state from a look: top's memory kept until the next top is due, on battery too, the figures against the look before
var nextKept = function (was, text, at, isLinux, isTop, isWindows) {
    var _a, _b, _c, _d;
    if (isTop === void 0) { isTop = false; }
    if (isWindows === void 0) { isWindows = false; }
    var s = sectionsOf(text);
    var top = isLinux || isWindows ? {} : (0, exports.footprintOf)((_a = s.TOP) !== null && _a !== void 0 ? _a : '');
    var footprint = Object.keys(top).length ? { at: at, byPid: top } : (was === null || was === void 0 ? void 0 : was.footprint) && at - was.footprint.at < exports.FOOTPRINT_BATTERY_EVERY + exports.FOOTPRINT_EVERY ? was.footprint : undefined;
    var raw = isWindows ? (0, exports.rawOfWindows)(text, at) : isLinux ? (0, exports.rawOfLinux)(text, at) : (0, exports.rawOfMac)(text, at, footprint === null || footprint === void 0 ? void 0 : footprint.byPid);
    if (!raw)
        return undefined;
    var topAt = isTop ? at : was === null || was === void 0 ? void 0 : was.topAt;
    // A lean look keeps what it left out from the look that last had it (slowAt); the next whole one counts those against that look
    var old = was === null || was === void 0 ? void 0 : was.raw;
    var isLean = !isLinux && s.LEAN !== undefined;
    if (isLean && old)
        Object.assign(raw, only(old, SLOW_NOW));
    var figures = (0, exports.figuresOf)(old, raw);
    if (isLean && old)
        (Object.assign(figures, only((_b = was === null || was === void 0 ? void 0 : was.figures) !== null && _b !== void 0 ? _b : figures, SLOW_FIGURES)), Object.assign(raw, only(old, SLOW_SUMS), { slowAt: (_c = old.slowAt) !== null && _c !== void 0 ? _c : old.at }));
    else if ((old === null || old === void 0 ? void 0 : old.slowAt) && old.slowAt < old.at) {
        for (var _i = 0, SLOW_FIGURES_1 = SLOW_FIGURES; _i < SLOW_FIGURES_1.length; _i++) {
            var key = SLOW_FIGURES_1[_i];
            delete figures[key];
        }
        var span = (at - old.slowAt) / 1000;
        if (figures.cpu !== undefined && span * 1000 <= USAGE_GAP)
            Object.assign(figures, only(claudeShareOf(__assign(__assign({}, old), { at: old.slowAt }), raw, span), SLOW_FIGURES));
    }
    var _names = raw.names, kept = __rest(raw
    // The figures of the last minutes, this look's added: the charts need no look of their own
    , ["names"]);
    // The figures of the last minutes, this look's added: the charts need no look of their own
    var history = __spreadArray(__spreadArray([], ((_d = was === null || was === void 0 ? void 0 : was.history) !== null && _d !== void 0 ? _d : []).filter(function (p) { return p.at < at && at - p.at <= exports.HISTORY_SPAN; }), true), [(0, exports.pointOf)(figures, at)], false);
    return __assign(__assign(__assign({ at: at, raw: kept, figures: figures }, (footprint ? { footprint: footprint } : {})), (topAt !== undefined ? { topAt: topAt } : {})), { history: history });
};
exports.nextKept = nextKept;
// The shared file's state, when it reads as one
var keptOf = function (text) {
    try {
        var kept = JSON.parse(text);
        if (!(typeof (kept === null || kept === void 0 ? void 0 : kept.at) === 'number' && kept.raw && typeof kept.raw.disk === 'object' && kept.figures))
            return undefined;
        if (kept.history !== undefined && !(Array.isArray(kept.history) && kept.history.every(function (p) { return typeof (p === null || p === void 0 ? void 0 : p.at) === 'number'; })))
            delete kept.history;
        return kept;
    }
    catch (_a) {
        return undefined;
    }
};
exports.keptOf = keptOf;
// ---- How the figures read ----
var GB = Math.pow(1024, 3);
var gbText = function (bytes) {
    var gb = bytes / GB;
    return gb < 10 ? "".concat(gb.toFixed(1).replace(/\.0$/, '')) : "".concat(Math.round(gb));
};
exports.gbText = gbText;
// A speed in the fewest characters, so the line fits a phone: whole MB/s, a tenth under one, GB/s past a thousand megabytes
var rateText = function (perSecond) {
    var mb = perSecond / 1e6;
    if (mb >= 999.5)
        return [(mb / 1000).toFixed(1).replace(/\.0$/, ''), 'GB/s'];
    if (mb >= 0.95)
        return [String(Math.round(mb)), 'MB/s'];
    return [mb.toFixed(1).replace(/\.0$/, '').replace(/^0\.0$/, '0'), 'MB/s'];
};
exports.rateText = rateText;
var pctText = function (part) { return "".concat(Math.round(part * 100)); };
exports.pctText = pctText;
// Time left as the system says it, in Codopus's time form: 41m, 1h 05m
var leftText = function (minutes) { return (minutes < 60 ? "".concat(minutes, "m") : "".concat(Math.floor(minutes / 60), "h ").concat(String(minutes % 60).padStart(2, '0'), "m")); };
exports.leftText = leftText;
// A battery on its own power at a fifth or less turns amber
exports.BATTERY_LOW = 20;
var isBatteryLow = function (b) { return b.state === 'battery' && b.pct <= exports.BATTERY_LOW; };
exports.isBatteryLow = isBatteryLow;
var isMemoryHigh = function (f) { return f.memTotal > 0 && f.memUsed / f.memTotal > exports.MEMORY_WARN; };
exports.isMemoryHigh = isMemoryHigh;
// A meter's parts in whole steps: Claude's first, then the rest in use; a part that is there is never drawn as none
var meterOf = function (claude, used, steps) {
    var mine = claude > 0.005 ? Math.max(1, Math.round(clamp(claude) * steps)) : 0;
    var all = Math.max(mine, used > 0.005 ? Math.max(1, Math.round(clamp(used) * steps)) : 0);
    return { mine: Math.min(mine, steps), rest: Math.min(all, steps) - Math.min(mine, steps) };
};
exports.meterOf = meterOf;
// ---- The small drawings, for a surface that draws SVG ----
exports.USAGE_PURPLE = '#8A63F0';
exports.USAGE_AMBER = '#E5A50A';
exports.USAGE_GREY = '#9A9A9A';
// The icons a little lighter than the meters' grey, as the numbers beside them are
var ICON_GREY = '#BDBDBD';
var TRACK = 'rgba(154,154,154,0.28)';
var ICON = 15;
var METER_W = 18;
var METER_H = 8;
var H = 16;
var icons = {
    // A memory stick: its board with chips and the pins beneath
    memory: function (c) {
        return "<rect x=\"1\" y=\"4\" width=\"12\" height=\"6\" rx=\"1\" fill=\"none\" stroke=\"".concat(c, "\" stroke-width=\"1.3\"/><rect x=\"3\" y=\"6\" width=\"2\" height=\"2\" fill=\"").concat(c, "\"/><rect x=\"6\" y=\"6\" width=\"2\" height=\"2\" fill=\"").concat(c, "\"/><rect x=\"9\" y=\"6\" width=\"2\" height=\"2\" fill=\"").concat(c, "\"/><path d=\"M3 10v2M5.5 10v2M8.5 10v2M11 10v2\" stroke=\"").concat(c, "\" stroke-width=\"1.2\"/>");
    },
    // A chip with pins on each side
    cpu: function (c) {
        return "<rect x=\"3.5\" y=\"3.5\" width=\"7\" height=\"7\" rx=\"1\" fill=\"none\" stroke=\"".concat(c, "\" stroke-width=\"1.3\"/><rect x=\"5.5\" y=\"5.5\" width=\"3\" height=\"3\" fill=\"").concat(c, "\"/><path d=\"M5.5 1.5v2M8.5 1.5v2M5.5 10.5v2M8.5 10.5v2M1.5 5.5h2M1.5 8.5h2M10.5 5.5h2M10.5 8.5h2\" stroke=\"").concat(c, "\" stroke-width=\"1.2\"/>");
    },
    // A disk drive's stacked platters
    disk: function (c) {
        return "<ellipse cx=\"7\" cy=\"3.5\" rx=\"5\" ry=\"2\" fill=\"none\" stroke=\"".concat(c, "\" stroke-width=\"1.3\"/><path d=\"M2 3.5v7c0 1.1 2.2 2 5 2s5-.9 5-2v-7M2 7c0 1.1 2.2 2 5 2s5-.9 5-2\" fill=\"none\" stroke=\"").concat(c, "\" stroke-width=\"1.3\"/>");
    },
    // A graphics card: its board, a fan, and the pins beneath
    gpu: function (c) {
        return "<rect x=\"1\" y=\"3\" width=\"12\" height=\"7.5\" rx=\"1\" fill=\"none\" stroke=\"".concat(c, "\" stroke-width=\"1.3\"/><circle cx=\"7\" cy=\"6.75\" r=\"2\" fill=\"none\" stroke=\"").concat(c, "\" stroke-width=\"1.2\"/><path d=\"M3 10.5v1.8M5 10.5v1.8M9 10.5v1.8M11 10.5v1.8\" stroke=\"").concat(c, "\" stroke-width=\"1.1\"/>");
    },
    // Up and down arrows
    net: function (c) { return "<path d=\"M4.5 12V2M2 4.5L4.5 2L7 4.5M9.5 2v10M7 9.5L9.5 12L12 9.5\" fill=\"none\" stroke=\"".concat(c, "\" stroke-width=\"1.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>"); },
};
// An icon alone, or with its meter: Claude's part purple, the rest in use grey (amber when memory is near full), the room left faint
var usageSvg = function (icon, meter) {
    var color = (meter === null || meter === void 0 ? void 0 : meter.isHigh) ? exports.USAGE_AMBER : exports.USAGE_GREY;
    var iconColor = (meter === null || meter === void 0 ? void 0 : meter.isHigh) ? exports.USAGE_AMBER : ICON_GREY;
    var width = (meter ? ICON + 3 + METER_W : ICON) + 3;
    var top = (H - ICON) / 2;
    var parts = ["<g transform=\"translate(0 ".concat(top, ") scale(").concat(ICON / 14, ")\">").concat(icons[icon](iconColor), "</g>")];
    if (meter) {
        // Claude's part at least two pixels, so a small one is still seen beside amber
        var parts18 = (0, exports.meterOf)(meter.claude, meter.used, METER_W);
        var mine = parts18.mine ? Math.max(2, parts18.mine) : 0;
        var rest = Math.max(0, Math.min(METER_W, parts18.mine + parts18.rest, METER_W) - mine);
        var clip_1 = "meter-".concat(icon);
        var x = ICON + 3;
        var y = (H - METER_H) / 2;
        parts.push("<clipPath id=\"".concat(clip_1, "\"><rect x=\"").concat(x, "\" y=\"").concat(y, "\" width=\"").concat(METER_W, "\" height=\"").concat(METER_H, "\" rx=\"2\"/></clipPath><g clip-path=\"url(#").concat(clip_1, ")\"><rect x=\"").concat(x, "\" y=\"").concat(y, "\" width=\"").concat(METER_W, "\" height=\"").concat(METER_H, "\" fill=\"").concat(TRACK, "\"/>").concat(mine ? "<rect x=\"".concat(x, "\" y=\"").concat(y, "\" width=\"").concat(mine, "\" height=\"").concat(METER_H, "\" fill=\"").concat(exports.USAGE_PURPLE, "\"/>") : '').concat(rest ? "<rect x=\"".concat(x + mine, "\" y=\"").concat(y, "\" width=\"").concat(rest, "\" height=\"").concat(METER_H, "\" fill=\"").concat(color, "\"/>") : '', "</g>"));
    }
    return { source: "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"".concat(width, "\" height=\"").concat(H, "\" viewBox=\"0 0 ").concat(width, " ").concat(H, "\">").concat(parts.join(''), "</svg>"), width: width, height: H };
};
exports.usageSvg = usageSvg;
// The battery: its body filled to the charge (amber when low), a bolt before it while charging, a plug while it sits on power
var batterySvg = function (b) {
    var color = (0, exports.isBatteryLow)(b) ? exports.USAGE_AMBER : ICON_GREY;
    var mark = b.state === 'charging' || b.state === 'plugged' ? 8 : 0;
    var x = mark;
    var fill = Math.max(b.pct > 0 ? 1 : 0, Math.round((Math.min(100, Math.max(0, b.pct)) / 100) * 13));
    var bolt = "<path d=\"M4.2 2.5L1 8.6h2.6L2.8 13.5L6.4 7.2H3.8z\" fill=\"".concat(exports.USAGE_PURPLE, "\"/>");
    var plug = "<path d=\"M2.2 3v2.4M4.8 3v2.4\" stroke=\"".concat(ICON_GREY, "\" stroke-width=\"1.2\" stroke-linecap=\"round\"/><path d=\"M1 5.4h5v2.2a2.5 2.5 0 0 1-5 0z\" fill=\"").concat(ICON_GREY, "\"/><path d=\"M3.5 10v3\" stroke=\"").concat(ICON_GREY, "\" stroke-width=\"1.2\"/>");
    var width = x + 20 + 3;
    var parts = [
        b.state === 'charging' ? bolt : b.state === 'plugged' ? plug : '',
        "<rect x=\"".concat(x + 0.65, "\" y=\"4.15\" width=\"16.7\" height=\"7.7\" rx=\"2\" fill=\"none\" stroke=\"").concat(color, "\" stroke-width=\"1.3\"/>"),
        "<rect x=\"".concat(x + 18, "\" y=\"6.3\" width=\"1.6\" height=\"3.4\" rx=\"0.6\" fill=\"").concat(color, "\"/>"),
        fill ? "<rect x=\"".concat(x + 2.5, "\" y=\"6\" width=\"").concat(fill, "\" height=\"4\" rx=\"0.8\" fill=\"").concat(color, "\"/>") : '',
    ];
    return { source: "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"".concat(width, "\" height=\"").concat(H, "\" viewBox=\"0 0 ").concat(width, " ").concat(H, "\">").concat(parts.join(''), "</svg>"), width: width, height: H };
};
exports.batterySvg = batterySvg;
// ---- The charts in the cards ----
var round = function (n, places) { return Math.round(n * Math.pow(10, places)) / Math.pow(10, places); };
// One look's point: only what the look gave, rounded so the shared file stays small (ten minutes of looks is a few kilobytes)
var pointOf = function (f, at) {
    var _a, _b, _c;
    var part = function (all, claude) { return [round(clamp(all), 3), round(clamp(Math.min(claude !== null && claude !== void 0 ? claude : 0, all)), 3)]; };
    var rate = function (all, claude) { return [Math.round(all), Math.round(Math.min(claude !== null && claude !== void 0 ? claude : 0, all))]; };
    var claudeW = f.wattsClaude !== undefined ? f.wattsClaude + ((_a = f.wattsGpuClaude) !== null && _a !== void 0 ? _a : 0) : undefined;
    return __assign(__assign(__assign(__assign(__assign(__assign(__assign({ at: at }, (f.memTotal > 0 ? { mem: part(f.memUsed / f.memTotal, f.memClaude / f.memTotal) } : {})), (f.cpu !== undefined ? { cpu: part(f.cpu, f.cpuClaude) } : {})), (f.gpu !== undefined ? { gpu: part(f.gpu, f.gpuClaude) } : {})), (f.watts !== undefined ? { watts: [round(f.watts, 1), round(Math.min(claudeW !== null && claudeW !== void 0 ? claudeW : 0, f.watts), 1)] } : {})), (f.disk !== undefined ? { disk: rate(f.disk, f.diskClaude) } : {})), (f.net !== undefined ? { net: rate(f.net, f.netInClaude !== undefined ? ((_b = f.netInClaude) !== null && _b !== void 0 ? _b : 0) + ((_c = f.netOutClaude) !== null && _c !== void 0 ? _c : 0) : undefined) } : {})), (f.battery ? { batt: f.battery.pct } : {}));
};
exports.pointOf = pointOf;
// A chart's size: as wide as a card's rows, two lines high
exports.CHART_W = 272;
exports.CHART_H = 30;
// Looks further apart than this leave a gap in the chart: no work ran, so nothing was looked at
var CHART_GAP = 30000;
// The last ten minutes of one figure, the newest at the right: the whole in grey, Claude's part in purple over it, a gap where no
// look was had. top is the chart's full height in the figure's own units. Nothing for fewer than two looks
var chartSvg = function (points, now, top) {
    var shown = points.filter(function (_a) {
        var at = _a[0];
        return at <= now && now - at <= exports.HISTORY_SPAN;
    }).sort(function (a, b) { return a[0] - b[0]; });
    if (shown.length < 2 || !(top > 0))
        return undefined;
    var x = function (at) { return round(exports.CHART_W - ((now - at) / exports.HISTORY_SPAN) * exports.CHART_W, 1); };
    var y = function (n) { return round(exports.CHART_H - 1 - Math.min(1, Math.max(0, n / top)) * (exports.CHART_H - 2), 1); };
    var runs = [];
    for (var _i = 0, shown_1 = shown; _i < shown_1.length; _i++) {
        var p = shown_1[_i];
        var run = runs[runs.length - 1];
        var last = run === null || run === void 0 ? void 0 : run[run.length - 1];
        if (run && last && p[0] - last[0] <= CHART_GAP)
            run.push(p);
        else
            runs.push([p]);
    }
    // A run of one look is a sliver two pixels wide, so a lone look still shows
    var area = function (run, at) {
        var xs = run.length === 1 ? [x(run[0][0]) - 1, x(run[0][0]) + 1] : run.map(function (p) { return x(p[0]); });
        var ys = run.length === 1 ? [y(at(run[0])), y(at(run[0]))] : run.map(function (p) { return y(at(p)); });
        return "M".concat(xs[0], " ").concat(exports.CHART_H).concat(xs.map(function (one, i) { return "L".concat(one, " ").concat(ys[i]); }).join(''), "L").concat(xs[xs.length - 1], " ").concat(exports.CHART_H, "Z");
    };
    var hasClaude = shown.some(function (p) { var _a; return ((_a = p[2]) !== null && _a !== void 0 ? _a : 0) > 0; });
    var parts = __spreadArray(__spreadArray([
        "<rect x=\"0\" y=\"".concat(exports.CHART_H - 1, "\" width=\"").concat(exports.CHART_W, "\" height=\"1\" fill=\"").concat(TRACK, "\"/>")
    ], runs.map(function (run) { return "<path d=\"".concat(area(run, function (p) { return p[1]; }), "\" fill=\"").concat(exports.USAGE_GREY, "\" fill-opacity=\"0.45\"/>"); }), true), (hasClaude ? runs.map(function (run) { return "<path d=\"".concat(area(run, function (p) { var _a; return (_a = p[2]) !== null && _a !== void 0 ? _a : 0; }), "\" fill=\"").concat(exports.USAGE_PURPLE, "\"/>"); }) : []), true);
    return { source: "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"".concat(exports.CHART_W, "\" height=\"").concat(exports.CHART_H, "\" viewBox=\"0 0 ").concat(exports.CHART_W, " ").concat(exports.CHART_H, "\">").concat(parts.join(''), "</svg>"), width: exports.CHART_W, height: exports.CHART_H };
};
exports.chartSvg = chartSvg;
