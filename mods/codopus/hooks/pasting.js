"use strict";
// A long paste into a box that sends files with its words (a message to a task, an answer in words, Message on a result) is
// attached as a Markdown file and never put in the words: the box keeps what was typed around it, the file goes under it as a tile,
// taken off with its ✕ as any other, and the task reads the whole text from its path (29 Nov, the person, pasting a page of meeting
// notes into a message to a task: "if it's really long ... it just attaches as a markdown"). What counts is the text one input
// brought at once, so a long message typed by hand stays words. Plain code: src/codopus/asking.tsx saves and attaches the file.
// Below it, the rest of what attaching needs that touches no engine: the Mac's and Linux's clipboard and picker, and what a task is
// told of the files that come with a message
Object.defineProperty(exports, "__esModule", { value: true });
exports.filesNote = exports.PATHS_SAID = exports.fileKind = exports.PICK_LINUX = exports.PICK_MAC = exports.PASTE_MAC = exports.pasteWhole = exports.clipText = exports.FIELD_MOST = exports.pasteIn = exports.withoutTaken = exports.PASTE_AS_FILE = void 0;
/** The most characters one input may bring and stay in the box: about a page. */
exports.PASTE_AS_FILE = 3000;
/** `value` with each paste already taken out of the box (`taken`) taken out again: the box drawn before may send what it held. */
var withoutTaken = function (value, taken) { return taken.reduce(function (left, text) { return (left.length >= text.length ? left.replace(text, '') : left); }, value); };
exports.withoutTaken = withoutTaken;
/**
 * What one input into a box holding `was` brought, as `value`: the text between what stayed the same at its start and at its end,
 * when it is a long paste, and what the box keeps without it; else no text and `value` as it is (with pastes `taken` out).
 */
var pasteIn = function (was, value, taken) {
    if (taken === void 0) { taken = []; }
    var kept = (0, exports.withoutTaken)(value, taken);
    var from = 0;
    while (from < was.length && from < kept.length && was[from] === kept[from])
        from += 1;
    var back = 0;
    while (back < was.length - from && back < kept.length - from && was[was.length - 1 - back] === kept[kept.length - 1 - back])
        back += 1;
    var text = kept.slice(from, kept.length - back);
    return text.trim().length < exports.PASTE_AS_FILE ? { kept: kept, text: '' } : { kept: "".concat(kept.slice(0, from)).concat(kept.slice(kept.length - back)), text: text };
};
exports.pasteIn = pasteIn;
/**
 * The most characters the desktop app's field holds: it cuts a longer paste to this before the mod sees it (ion-dist, the field's
 * maxLength), so a box that holds this many is read again from the clipboard, through clipText, and the paste saved whole.
 */
exports.FIELD_MOST = 16384;
var clipText = function (isWindows, isLinux) {
    return isWindows ? ['powershell', '-NoProfile', '-NonInteractive', '-Command', 'Get-Clipboard -Raw'] : isLinux ? ['sh', '-c', 'wl-paste -n 2>/dev/null || xclip -o -selection clipboard 2>/dev/null || xsel -ob'] : ['pbpaste'];
};
exports.clipText = clipText;
/** The paste whole: the clipboard's text where the field's `text` is its start, else `text`. */
var pasteWhole = function (text, clip) {
    var whole = clip.replace(/\r\n?/g, '\n');
    return whole.length > text.length && whole.startsWith(text) ? whole : text;
};
exports.pasteWhole = pasteWhole;
// What Paste and Attach run on a Mac and on Linux (src/codopus/asking.tsx pastePicture, pickFiles): the clipboard's files by
// their paths, else a picture saved as a PNG where argv[0] says; and the computer's own file picker
exports.PASTE_MAC = "ObjC.import('AppKit')\nfunction run(argv) {\n  const pb = $.NSPasteboard.generalPasteboard\n  const out = []\n  const urls = pb.readObjectsForClassesOptions($([$.NSURL]), $({ NSPasteboardURLReadingFileURLsOnlyKey: true }))\n  if (!urls.isNil()) for (let i = 0; i < urls.count; i++) out.push(urls.objectAtIndex(i).path.js)\n  if (out.length) return out.join('\\n')\n  let data = pb.dataForType($.NSPasteboardTypePNG)\n  if (data.isNil()) {\n    const tiff = pb.dataForType($.NSPasteboardTypeTIFF)\n    if (!tiff.isNil()) data = $.NSBitmapImageRep.imageRepWithData(tiff).representationUsingTypeProperties(4, $({}))\n  }\n  if (data.isNil()) return ''\n  return data.writeToFileAtomically(argv[0], true) ? argv[0] : ''\n}";
exports.PICK_MAC = ['osascript', '-e', 'activate', '-e', 'set picked to choose file with prompt "Attach files" with multiple selections allowed', '-e', 'set out to ""', '-e', 'repeat with f in picked', '-e', 'set out to out & POSIX path of f & linefeed', '-e', 'end repeat', '-e', 'return out'];
exports.PICK_LINUX = ['zenity', '--file-selection', '--multiple', '--separator=\n', '--title=Attach files'];
// What kind of file each is, by its ending, for how the task opens it
var fileKind = function (path) {
    var _a;
    var end = ((_a = path.split('.').pop()) !== null && _a !== void 0 ? _a : '').toLowerCase();
    if (['png', 'jpg', 'jpeg', 'gif', 'webp'].includes(end))
        return 'picture';
    if (['heic', 'heif', 'tif', 'tiff', 'bmp'].includes(end))
        return 'picture-other';
    if (['mp4', 'mov', 'm4v', 'webm', 'mkv', 'avi'].includes(end))
        return 'video';
    if (end === 'pdf')
        return 'pdf';
    return 'file';
};
exports.fileKind = fileKind;
exports.PATHS_SAID = /(?:file:\/\/)?(\/(?:\\ |[^\s'"`<>])+)|'(\/[^'\n]+)'|"(\/[^"\n]+)"/g;
// What the task is told with the files: each path, and how a task opens one of its kind
var filesNote = function (files) {
    return files.length
        ? "\n\nFiles with this message, on this computer: open each one before you act on the message.\n".concat(files
            .map(function (path) {
            var kind = (0, exports.fileKind)(path);
            var how = kind === 'picture' || kind === 'pdf'
                ? 'open it with Read'
                : kind === 'picture-other'
                    ? 'turn it into a PNG in your scratch folder (sips -s format png on a Mac, convert on Linux, magick on Windows), then open that with Read'
                    : kind === 'video'
                        ? 'take stills from it into your scratch folder with ffmpeg (one a second, or more where it moves fast), then open them with Read; ffprobe gives its length'
                        : 'read it as its kind needs';
            return "- ".concat(path, " (").concat(how, ")");
        })
            .join('\n'))
        : '';
};
exports.filesNote = filesNote;
