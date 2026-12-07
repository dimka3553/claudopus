"use strict";
// What Codopus needs only on Windows and reads nothing of the engine: the PowerShell and Git bash scripts it runs there, and what
// reads their output. The joined file imports them, so they take none of the room the engine gives it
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
exports.windowsFolderOf = exports.windowsProcsOf = exports.windowsPortsOf = exports.WINDOWS_PROCS = exports.windowsOpenArgs = exports.WINDOWS_OPENS = exports.SEAL_FOR_WINDOWS = exports.PATHS_SAID_WINDOWS = exports.PICK_WINDOWS = exports.PASTE_WINDOWS = exports.slashed = void 0;
// A path as the mod keeps it: a Windows one (C:\Users\x, \\server\share) with forward slashes, which Windows takes as well, so every
// path the mod builds, splits and compares has one separator on every system. Any other path stays as it is
var slashed = function (path) { return (/^(?:[A-Za-z]:\\|\\\\)/.test(path) ? path.replace(/\\/g, '/') : path); };
exports.slashed = slashed;
// On Windows, Windows PowerShell's own clipboard: the files copied in Explorer, else a picture saved where CODOPUS_PASTE_TO says,
// each path on a line of its own, in UTF-8 so a name in any language comes through whole
exports.PASTE_WINDOWS = [
    "$ErrorActionPreference = 'Stop'",
    '[Console]::OutputEncoding = [Text.Encoding]::UTF8',
    'Add-Type -AssemblyName System.Windows.Forms, System.Drawing',
    '$files = [Windows.Forms.Clipboard]::GetFileDropList()',
    'if ($files.Count) { $files | ForEach-Object { $_ }; exit 0 }',
    '$image = [Windows.Forms.Clipboard]::GetImage()',
    'if ($image) { $image.Save($env:CODOPUS_PASTE_TO, [Drawing.Imaging.ImageFormat]::Png); $env:CODOPUS_PASTE_TO }',
].join('; ');
exports.PICK_WINDOWS = [
    'powershell',
    '-NoProfile',
    '-NonInteractive',
    '-STA',
    '-Command',
    [
        '[Console]::OutputEncoding = [Text.Encoding]::UTF8',
        'Add-Type -AssemblyName System.Windows.Forms',
        '$owner = New-Object Windows.Forms.Form -Property @{ TopMost = $true }',
        "$box = New-Object Windows.Forms.OpenFileDialog -Property @{ Multiselect = $true; Title = 'Attach files' }",
        'if ($box.ShowDialog($owner) -eq [Windows.Forms.DialogResult]::OK) { $box.FileNames }',
    ].join('; '),
];
exports.PATHS_SAID_WINDOWS = /(?:file:\/\/\/?)?((?<![\w:])[A-Za-z]:[\\/][^\s'"`<>]+|\/(?:\\ |[^\s'"`<>])+)|'((?:[A-Za-z]:[\\/]|\/)[^'\n]+)'|"((?:[A-Za-z]:[\\/]|\/)[^"\n]+)"/g;
// On Windows, in Git's bash, openssl is Git's own Windows program, which cannot open the shell's pipe by its name: the public key is
// a file in a folder of this run's own, removed as it ends, and base64 is perl's. The value still goes on openssl's stdin alone
exports.SEAL_FOR_WINDOWS = 'PATH=/usr/bin:/bin:/mingw64/bin; d=$(mktemp -d) || exit 1; trap \'rm -rf "$d"\' EXIT; printf %s "$1" | perl -MMIME::Base64 -0777 -ne \'print decode_base64($_)\' >"$d/key" && openssl pkeyutl -encrypt -pubin -keyform DER -inkey "$d/key" -pkeyopt rsa_padding_mode:oaep -pkeyopt rsa_oaep_md:sha256 -out "$d/sealed" && perl -MMIME::Base64 -0777 -ne \'print encode_base64($_, "")\' "$d/sealed"';
// On Windows the chat's open is Git's start (cmd's own, whose first quoted word is a window's title, here empty), Explorer, or
// cygstart: each shows a page, a folder or a file as open does, Explorer's /select, as open's -R, and no switch of their own
exports.WINDOWS_OPENS = ['start', 'explorer', 'explorer.exe', 'cygstart'];
var windowsOpenArgs = function (head, args) {
    var rest = head === 'start' && args[0] === '' ? args.slice(1) : args;
    if (rest.some(function (one) { return one === '' || /^\/[A-Za-z]+$/.test(one) || (one.startsWith('/') && one.includes(',') && !one.toLowerCase().startsWith('/select,')); }))
        return ['-x'];
    return rest.flatMap(function (one) { return (one.toLowerCase().startsWith('/select,') ? ['-R', one.slice(8).replace(/\\/g, '/')] : [one.replace(/\\/g, '/')]); });
};
exports.windowsOpenArgs = windowsOpenArgs;
// Windows has no lsof, and Git's ps sees none of its programs: what listens comes from netstat (a TCP row whose far end is 0.0.0.0:0
// or [::]:0 listens, whatever language Windows writes its state in), and every process, with its parent, program and command line,
// from PowerShell. Windows tells no process's folder: a server's is the folder its command line names under the home folder (the
// part before node_modules, else the script's own folder), never one in AppData, where the person's apps live
exports.WINDOWS_PROCS = "Get-CimInstance Win32_Process | ForEach-Object { '' + $_.ProcessId + [char]9 + $_.ParentProcessId + [char]9 + $_.ExecutablePath + [char]9 + $_.Name + [char]9 + $_.CommandLine }";
var windowsPortsOf = function (text) {
    var _a, _b, _c, _d, _e;
    var ports = new Map();
    for (var _i = 0, _f = text.split(/\r?\n/); _i < _f.length; _i++) {
        var line = _f[_i];
        var m = /^\s*TCP\s+(\S+):(\d+)\s+(?:0\.0\.0\.0|\[::\]):0\s+\S+\s+(\d+)\s*$/i.exec(line);
        var pid = Number((_a = m === null || m === void 0 ? void 0 : m[3]) !== null && _a !== void 0 ? _a : 0);
        if (m && pid > 4 && !((_b = ports.get(pid)) === null || _b === void 0 ? void 0 : _b.includes((_c = m[2]) !== null && _c !== void 0 ? _c : '')))
            ports.set(pid, __spreadArray(__spreadArray([], ((_d = ports.get(pid)) !== null && _d !== void 0 ? _d : []), true), [(_e = m[2]) !== null && _e !== void 0 ? _e : ''], false));
    }
    return ports;
};
exports.windowsPortsOf = windowsPortsOf;
var windowsProcsOf = function (text) {
    var table = new Map();
    for (var _i = 0, _a = text.split(/\r?\n/); _i < _a.length; _i++) {
        var line = _a[_i];
        var _b = line.split('\t'), _c = _b[0], pid = _c === void 0 ? '' : _c, _d = _b[1], parent_1 = _d === void 0 ? '' : _d, _e = _b[2], path = _e === void 0 ? '' : _e, _f = _b[3], name_1 = _f === void 0 ? '' : _f, args = _b.slice(4);
        if (/^\d+$/.test(pid))
            table.set(Number(pid), { parent: Number(parent_1) || 0, path: (0, exports.slashed)(path || name_1), args: args.join('\t').trim() });
    }
    return table;
};
exports.windowsProcsOf = windowsProcsOf;
var windowsFolderOf = function (args, home, scratch) {
    var _a, _b;
    var lower = function (one) { return one.toLowerCase(); };
    for (var _i = 0, _c = args.matchAll(/"([^"]*)"|(\S+)/g); _i < _c.length; _i++) {
        var m = _c[_i];
        var word = (0, exports.slashed)((_b = (_a = m[1]) !== null && _a !== void 0 ? _a : m[2]) !== null && _b !== void 0 ? _b : '');
        if (!/^[A-Za-z]:\//.test(word))
            continue;
        var inHome = home && lower(word).startsWith("".concat(lower(home), "/")) && !lower(word).startsWith("".concat(lower(home), "/appdata/"));
        var inScratch = scratch && lower(word).startsWith("".concat(lower(scratch), "/"));
        if (!inHome && !inScratch)
            continue;
        // (spelt as the home folder is, as Windows takes either case)
        var whole_1 = inHome ? "".concat(home).concat(word.slice(home.length)) : "".concat(scratch).concat(word.slice(scratch.length));
        var before = whole_1.split('/node_modules/')[0];
        return before !== whole_1 ? (before !== null && before !== void 0 ? before : whole_1) : whole_1.replace(/\/[^/]*$/, '');
    }
    return '';
};
exports.windowsFolderOf = windowsFolderOf;
