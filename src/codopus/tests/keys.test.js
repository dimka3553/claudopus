// The keys remembered: names and stores only, made again from the stores, read by work in keys.md, and an ask for a kept key refused;
// and how a password or a key a command waits for is asked and given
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
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g = Object.create((typeof Iterator === "function" ? Iterator : Object).prototype);
    return g.next = verb(0), g["throw"] = verb(1), g["return"] = verb(2), typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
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
var _this = this;
// Made-up keys, as a person would have given them, in each store
var keysLaid = function (files) {
    files.set('secret:ELEVENLABS_API_KEY', 'el-made-up-value-0001');
    files.set('secret:KAGGLE_KEY', 'kg-made-up-value-0002');
    files.set('keychain-entry:elevenlabs-api\tsam', '');
    // An app's own storage is not a key someone gave
    files.set('keychain-entry:Chrome Safe Storage\tChrome', '');
    // An account named by what is in fact a kept value, as a slip could leave it: hidden in the list like any other
    files.set('keychain-entry:other-api\tkg-made-up-value-0002', '');
    files.set("".concat(MEMORY, "/index.md"), '# Streams\n\nname | repo | session | state | summary\n\n- Render | /repo/render |  | going | Renders\n');
    files.set('/repo/render/.env.local', 'export OPENAI_API_KEY=env-made-up-value-0003\nVOICE_ID=abc\nDB_PASSWORD = env-made-up-value-0004\nNEXT_PUBLIC_STRIPE_KEY=pk_made_up\n');
    files.set('/repo/render/.env.example', 'EXAMPLE_TOKEN=x\n');
    files.set('sbos:secrets', JSON.stringify([
        { name: 'elevenlabs-key', label: 'ElevenLabs API key', put_in: false, value: 'sbos-made-up-value-0005' },
        { name: 'github-token', label: 'GitHub read-only token', put_in: true, secret: 'sbos-made-up-value-0006' },
        { name: 'labs', label: "Labs' production database", database: true, put_in: true },
        // labels that carry a kept value, as a slip could leave them: one with a | in it, one long enough to be cut
        { name: 'odd-one', label: "pipe ".concat('pp|made-up-value-0009', " and ").concat('x'.repeat(70), " long-made-up-value-0010"), put_in: false },
    ]));
    files.set('secret:PIPE_KEY', 'pp|made-up-value-0009');
    files.set('secret:LONG_KEY', 'long-made-up-value-0010');
};
var VALUES = ['el-made-up-value-0001', 'kg-made-up-value-0002', 'env-made-up-value-0003', 'env-made-up-value-0004', 'sbos-made-up-value-0005', 'sbos-made-up-value-0006', 'made-up-value-0009', 'long-made-up', 'pk_made_up'];
test('the list of keys holds every store\'s names and never a value', function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var _a, files, logged, shown, _i, _b, name_1, _c, _d, name_2, everything, _e, VALUES_1, value;
    var _f;
    return __generator(this, function (_g) {
        switch (_g.label) {
            case 0:
                _a = world(on), files = _a.files, logged = _a.logged;
                keysLaid(files);
                return [4 /*yield*/, $.session.start(start)
                    // SBOS's list, as a piece of work reads it, is taken in
                ];
            case 1:
                _g.sent();
                // SBOS's list, as a piece of work reads it, is taken in
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__sbos__secrets', tool_use_id: 's1', agentId: 'w1' })];
            case 2:
                // SBOS's list, as a piece of work reads it, is taken in
                _g.sent();
                shown = (_f = files.get("".concat(MEMORY, "/keys.md"))) !== null && _f !== void 0 ? _f : '';
                for (_i = 0, _b = ['ELEVENLABS_API_KEY', 'KAGGLE_KEY', "Codopus's keychain", '| elevenlabs-api |', 'OPENAI_API_KEY', 'DB_PASSWORD', '/repo/render/.env.local', 'elevenlabs-key', 'asked, not given', 'github-token', 'SBOS secrets']; _i < _b.length; _i++) {
                    name_1 = _b[_i];
                    expect(shown).toContain(name_1);
                }
                // Not a key: an app's own storage, a variable that holds none, and an example file
                for (_c = 0, _d = ['Chrome', 'VOICE_ID', 'EXAMPLE_TOKEN', 'NEXT_PUBLIC_STRIPE_KEY']; _c < _d.length; _c++) {
                    name_2 = _d[_c];
                    expect(shown).not.toContain(name_2);
                }
                // Another app's account that is not a name stays out of the list
                expect(shown).not.toContain('/ sam');
                // A database in SBOS is used through its query
                expect(shown).toMatch(/\| labs \|[^\n]*`query`/);
                everything = __spreadArray([], files, true).filter(function (_a) {
                    var key = _a[0];
                    return key.startsWith(MEMORY);
                }).map(function (_a) {
                    var key = _a[0], text = _a[1];
                    return "".concat(key, "\n").concat(text);
                }).join('\n') + logged.join('\n');
                for (_e = 0, VALUES_1 = VALUES; _e < VALUES_1.length; _e++) {
                    value = VALUES_1[_e];
                    expect(everything).not.toContain(value);
                }
                // A kept value in a label is hidden before the label is cut
                expect(files.get("".concat(MEMORY, "/keys.md"))).toContain('pipe [hidden PIPE_KEY] and');
                return [2 /*return*/];
        }
    });
}); });
test('a key taken out of a store goes from the list, and nothing is written when the list cannot be checked for kept values', function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var files, before;
    var _a;
    return __generator(this, function (_b) {
        switch (_b.label) {
            case 0:
                files = world(on).files;
                keysLaid(files);
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _b.sent();
                return [4 /*yield*/, $.tool.call({ tool: 'Bash', tool_use_id: 'b1', agentId: 'w1', command: '/plug/bin/secret KAGGLE_KEY here true' })];
            case 2:
                _b.sent();
                expect(files.get("".concat(MEMORY, "/keys.md"))).toContain('KAGGLE_KEY');
                files.delete('secret:KAGGLE_KEY');
                return [4 /*yield*/, $.tool.call({ tool: 'Bash', tool_use_id: 'b2', agentId: 'w1', command: '/plug/bin/secret KAGGLE_KEY --forget' })];
            case 3:
                _b.sent();
                expect(files.get("".concat(MEMORY, "/keys.md"))).not.toContain('| KAGGLE_KEY |');
                expect(files.get("".concat(MEMORY, "/keys.md"))).toContain('ELEVENLABS_API_KEY');
                // SBOS's next list drops what it no longer holds
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__sbos__secrets', tool_use_id: 's1', agentId: 'w1' })];
            case 4:
                // SBOS's next list drops what it no longer holds
                _b.sent();
                expect(files.get("".concat(MEMORY, "/keys.md"))).toContain('github-token');
                files.set('sbos:secrets', '[]');
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__sbos__secrets', tool_use_id: 's2', agentId: 'w1' })];
            case 5:
                _b.sent();
                expect(files.get("".concat(MEMORY, "/keys.md"))).not.toContain('github-token');
                // A kept value that is also a word of the list's own shape changes nothing else in it
                files.set('secret:SHORT_PIN', 'true');
                return [4 /*yield*/, $.tool.call({ tool: 'Bash', tool_use_id: 'b5', agentId: 'w1', command: '/plug/bin/secret SHORT_PIN here true' })];
            case 6:
                _b.sent();
                expect(files.get("".concat(MEMORY, "/keys.md"))).toContain('| SHORT_PIN |');
                expect(JSON.parse((_a = files.get("".concat(MEMORY, "/keys.json"))) !== null && _a !== void 0 ? _a : '{}').entries.every(function (one) { return typeof one.isPresent === 'boolean'; })).toBe(true);
                files.delete('secret:SHORT_PIN');
                // A keychain that does not answer is not read as an empty one: what was known of it stays
                files.set('keyring:refused', 'yes');
                return [4 /*yield*/, $.tool.call({ tool: 'Bash', tool_use_id: 'b4', agentId: 'w1', command: '/plug/bin/secret ELEVENLABS_API_KEY here true' })];
            case 7:
                _b.sent();
                expect(files.get("".concat(MEMORY, "/keys.md"))).toContain('| ELEVENLABS_API_KEY |');
                files.delete('keyring:refused');
                before = files.get("".concat(MEMORY, "/keys.md"));
                files.set('secret:refused', 'yes');
                files.set('secret:NEW_TOKEN', 'new-made-up-value-0007');
                return [4 /*yield*/, $.tool.call({ tool: 'Bash', tool_use_id: 'b3', agentId: 'w1', command: '/plug/bin/secret NEW_TOKEN here true' })];
            case 8:
                _b.sent();
                expect(files.get("".concat(MEMORY, "/keys.md"))).toBe(before);
                return [2 /*return*/];
        }
    });
}); });
test('an ask for a key the list has is refused with where it is; a key not kept is asked for with its box; an ask to paste a key with no box is refused', function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var files, sbos, _a, _b, _c, _d, _e, second, _f, _g, _h, _i, _j, key, _k, _l, _m, _o, _p, _q, text, _r, _s, _t, _u, _v, _w, _x, _y, text, _z, _0, _1, command, _2, _3, _4, _5, command, _6;
    var _7;
    return __generator(this, function (_8) {
        switch (_8.label) {
            case 0:
                files = world(on).files;
                keysLaid(files);
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _8.sent();
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__sbos__secrets', tool_use_id: 's1', agentId: 'w1' })
                    // SBOS asked for a key Codopus's keychain keeps under another name: the ElevenLabs ask of 15 Nov
                ];
            case 2:
                _8.sent();
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__sbos__ask_secret', tool_use_id: 'a1', agentId: 'w1', name: 'elevenlabs-key', label: 'ElevenLabs API key' })];
            case 3:
                sbos = _8.sent();
                expect(sbos.deny).toContain('ELEVENLABS_API_KEY');
                expect(sbos.deny).toContain("Codopus's keychain");
                expect(sbos.deny).toMatch(/bin\/secret ELEVENLABS_API_KEY here/);
                // one SBOS has put in already
                _a = expect;
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__sbos__ask_secret', tool_use_id: 'a2', agentId: 'w1', name: 'github-token', label: 'GitHub' })];
            case 4:
                // one SBOS has put in already
                _a.apply(void 0, [(_8.sent()).deny]).toContain('SBOS secrets');
                // The panel's ask for one
                _b = expect;
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: 'a3', agentId: 'w1', text: 'Paste your ElevenLabs API key', details: 'For the transcripts.' })];
            case 5:
                // The panel's ask for one
                _b.apply(void 0, [(_8.sent()).deny]).toContain('ELEVENLABS_API_KEY');
                _c = expect;
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: 'a4', agentId: 'w1', text: 'Paste KAGGLE_KEY in the box' })];
            case 6:
                _c.apply(void 0, [(_8.sent()).deny]).toContain('KAGGLE_KEY');
                // The secret runner under a name it does not keep, or asked to take a kept one in again
                _d = expect;
                return [4 /*yield*/, $.tool.call({ tool: 'Bash', tool_use_id: 'a5', agentId: 'w1', command: "/plug/bin/secret ELEVENLABS_KEY here 'curl x'" })];
            case 7:
                // The secret runner under a name it does not keep, or asked to take a kept one in again
                _d.apply(void 0, [(_8.sent()).deny]).toContain('ELEVENLABS_API_KEY');
                _e = expect;
                return [4 /*yield*/, $.tool.call({ tool: 'Bash', tool_use_id: 'a6', agentId: 'w1', command: '/plug/bin/secret ELEVENLABS_API_KEY --add' })];
            case 8:
                _e.apply(void 0, [(_8.sent()).deny]).toMatch(/`key` set to ELEVENLABS_API_KEY to replace it/);
                return [4 /*yield*/, $.tool.call({ tool: 'Bash', tool_use_id: 'a7', agentId: 'w1', command: "/plug/bin/secret ELEVENLABS_KEY here 'curl x'" })];
            case 9:
                second = (_8.sent()).deny;
                expect(second).toMatch(/`key` set to ELEVENLABS_KEY for a second key beside it/);
                expect(second).not.toMatch(/--forget/);
                // What is fine: the kept name used, a key not kept, an ask that is not for a key, and SBOS's own agents' keys
                _f = expect;
                return [4 /*yield*/, $.tool.call({ tool: 'Bash', tool_use_id: 'f1', agentId: 'w1', command: "/plug/bin/secret ELEVENLABS_API_KEY here 'curl x'" })];
            case 10:
                // What is fine: the kept name used, a key not kept, an ask that is not for a key, and SBOS's own agents' keys
                _f.apply(void 0, [(_8.sent()).deny]).toBeUndefined();
                _g = expect;
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__sbos__ask_secret', tool_use_id: 'f2', agentId: 'w1', name: 'stripe-customers-key', label: 'Stripe' })];
            case 11:
                _g.apply(void 0, [(_8.sent()).deny]).toBeUndefined();
                // An ask to paste a key that is not kept, with no box: refused with how to ask for one; with `key`, never refused
                _h = expect;
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: 'f3', agentId: 'w1', text: 'Paste your Stripe key', details: 'x' })];
            case 12:
                // An ask to paste a key that is not kept, with no box: refused with how to ask for one; with `key`, never refused
                _h.apply(void 0, [(_8.sent()).deny]).toMatch(/has no box to paste it in[^\n]*`key`[^\n]*`from`/);
                _i = 0, _j = ['STRIPE_KEY', 'ELEVENLABS_API_KEY', 'ELEVENLABS_READ_KEY'];
                _8.label = 13;
            case 13:
                if (!(_i < _j.length)) return [3 /*break*/, 16];
                key = _j[_i];
                _k = expect;
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: "k-".concat(key), agentId: 'w1', text: 'Paste your ElevenLabs API key', key: key, from: 'https://example.com/keys' })];
            case 14:
                _k.apply(void 0, [(_8.sent()).deny]).toBeUndefined();
                _8.label = 15;
            case 15:
                _i++;
                return [3 /*break*/, 13];
            case 16:
                // A key put somewhere else, given with a Copy or a command, is no key given here
                _l = expect;
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: 'f6', agentId: 'w1', text: 'Paste the Stripe key into Vercel', copy: 'STRIPE_KEY' })];
            case 17:
                // A key put somewhere else, given with a Copy or a command, is no key given here
                _l.apply(void 0, [(_8.sent()).deny]).toBeUndefined();
                _m = expect;
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: 'f4', agentId: 'w1', text: 'Release the list of keys?', details: 'It lists ElevenLabs and Kaggle.', choices: ['Release it'] })];
            case 18:
                _m.apply(void 0, [(_8.sent()).deny]).toBeUndefined();
                _o = expect;
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__sbos__ask_secret', tool_use_id: 'f5', agentId: 'w1', name: 'elevenlabs-key', label: 'x', agent: 'bot' })];
            case 19:
                _o.apply(void 0, [(_8.sent()).deny]).toBeUndefined();
                // An ask made leaves its name in the list as asked, not given
                expect(files.get("".concat(MEMORY, "/keys.md"))).toMatch(/\| stripe-customers-key \|[^\n]*asked, not given/);
                _p = 0, _q = ['Paste the Replicate API token for the FaceIQ Labs app', 'Paste the Clipify webhook secret', 'Paste your Labs login key'];
                _8.label = 20;
            case 20:
                if (!(_p < _q.length)) return [3 /*break*/, 23];
                text = _q[_p];
                _r = expect;
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: "n-".concat(text.length), agentId: 'w1', text: text })];
            case 21:
                _r.apply(void 0, [(_8.sent()).deny]).toMatch(/^Not shown: a question that asks/);
                _8.label = 22;
            case 22:
                _p++;
                return [3 /*break*/, 20];
            case 23:
                _s = expect;
                return [4 /*yield*/, $.tool.call({ tool: 'Bash', tool_use_id: 'n1', agentId: 'w1', command: "/plug/bin/secret GITHUB_PAT here 'gh x'" })];
            case 24:
                _s.apply(void 0, [(_8.sent()).deny]).toBeUndefined();
                // The most specific kept key is the one named
                files.set('secret:KAGGLE_USERNAME', 'kgu-made-up');
                return [4 /*yield*/, $.tool.call({ tool: 'Bash', tool_use_id: 'n2', agentId: 'w1', command: '/plug/bin/secret KAGGLE_USERNAME here true' })];
            case 25:
                _8.sent();
                _t = expect;
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: 'n3', agentId: 'w1', text: 'Type your Kaggle username for the login' })];
            case 26:
                _t.apply(void 0, [(_8.sent()).deny]).toContain('KAGGLE_USERNAME');
                // What it is about counts when the ask is to paste something; asked again on purpose, naming the kept key as it is, it is shown
                _u = expect;
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: 'd1', agentId: 'w1', text: 'Paste the key in the box', details: 'It is your ElevenLabs API key.' })];
            case 27:
                // What it is about counts when the ask is to paste something; asked again on purpose, naming the kept key as it is, it is shown
                _u.apply(void 0, [(_8.sent()).deny]).toContain('ELEVENLABS_API_KEY');
                _v = expect;
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: 'd2', agentId: 'w1', text: 'Paste your ElevenLabs API key', details: 'The kept ELEVENLABS_API_KEY is refused by ElevenLabs: 401.' })];
            case 28:
                _v.apply(void 0, [(_8.sent()).deny]).toMatch(/^Not shown: a question that asks/);
                _w = expect;
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__sbos__ask_secret', tool_use_id: 'd3', agentId: 'w1', name: 'elevenlabs-key', label: 'x', for: 'ELEVENLABS_API_KEY in the keychain answers 401' })];
            case 29:
                _w.apply(void 0, [(_8.sent()).deny]).toBeUndefined();
                // A word for a key after other words is another key; the word secret in a command that runs no runner is no ask
                files.set('secret:STRIPE_SECRET_KEY', 'st-made-up-value-0011');
                return [4 /*yield*/, $.tool.call({ tool: 'Bash', tool_use_id: 'n4', agentId: 'w1', command: '/plug/bin/secret STRIPE_SECRET_KEY here true' })];
            case 30:
                _8.sent();
                _x = 0, _y = ['Paste the Stripe webhook signing secret', 'Paste the Stripe publishable key', 'Type your GitHub login email'];
                _8.label = 31;
            case 31:
                if (!(_x < _y.length)) return [3 /*break*/, 34];
                text = _y[_x];
                _z = expect;
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: "s-".concat(text.length), agentId: 'w1', text: text })];
            case 32:
                _z.apply(void 0, [(_7 = (_8.sent()).deny) !== null && _7 !== void 0 ? _7 : '']).not.toContain('STRIPE_SECRET_KEY');
                _8.label = 33;
            case 33:
                _x++;
                return [3 /*break*/, 31];
            case 34:
                _0 = 0, _1 = ['git commit -m "keep the secret STRIPE_KEY here for now"', 'kubectl get secret STRIPE_KEY default'];
                _8.label = 35;
            case 35:
                if (!(_0 < _1.length)) return [3 /*break*/, 38];
                command = _1[_0];
                _2 = expect;
                return [4 /*yield*/, $.tool.call({ tool: 'Bash', tool_use_id: "k-".concat(command.length), agentId: 'w1', command: command })];
            case 36:
                _2.apply(void 0, [(_8.sent()).deny]).toBeUndefined();
                _8.label = 37;
            case 37:
                _0++;
                return [3 /*break*/, 35];
            case 38:
                _3 = expect;
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: 's1', agentId: 'w1', text: 'Paste your Stripe secret key' })];
            case 39:
                _3.apply(void 0, [(_8.sent()).deny]).toContain('STRIPE_SECRET_KEY');
                _4 = 0, _5 = ["cd /plug/bin && ./secret ELEVENLABS_KEY here 'x'", "/plug/bin//secret ELEVENLABS_KEY here 'x'"];
                _8.label = 40;
            case 40:
                if (!(_4 < _5.length)) return [3 /*break*/, 43];
                command = _5[_4];
                _6 = expect;
                return [4 /*yield*/, $.tool.call({ tool: 'Bash', tool_use_id: "p-".concat(command.length), agentId: 'w1', command: command })];
            case 41:
                _6.apply(void 0, [(_8.sent()).deny]).toContain('ELEVENLABS_API_KEY');
                _8.label = 42;
            case 42:
                _4++;
                return [3 /*break*/, 40];
            case 43: 
            // An ask in SBOS for one it holds leaves it held
            return [4 /*yield*/, $.tool.call({ tool: 'mcp__sbos__ask_secret', tool_use_id: 'h1', agentId: 'w1', name: 'github-token', label: 'GitHub', for: 'github-token answers 401' })];
            case 44:
                // An ask in SBOS for one it holds leaves it held
                _8.sent();
                expect(files.get("".concat(MEMORY, "/keys.md"))).toMatch(/\| github-token \|[^\n]*present/);
                return [2 /*return*/];
        }
    });
}); });
test('work never writes the list of keys itself, by any tool', function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var _a, _b;
    return __generator(this, function (_c) {
        switch (_c.label) {
            case 0:
                world(on);
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _c.sent();
                _a = expect;
                return [4 /*yield*/, $.tool.call({ tool: 'Write', tool_use_id: 'w1', agentId: 'w1', file_path: "".concat(MEMORY, "/keys.md"), content: 'X' })];
            case 2:
                _a.apply(void 0, [(_c.sent()).deny]).toBeDefined();
                _b = expect;
                return [4 /*yield*/, $.tool.call({ tool: 'Bash', tool_use_id: 'w2', agentId: 'w1', command: 'echo x > ~/.claude/codopus/keys.json' })];
            case 3:
                _b.apply(void 0, [(_c.sent()).deny]).toBeDefined();
                return [2 /*return*/];
        }
    });
}); });
test("a password and a key a command waits for are each one block (its label, the question in amber, its buttons); typed in the box above the chat on the desktop and in the block's one field in the terminal; given or refused, one grey line says so and the value is nowhere on screen", function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var _a, files, clock, keep, settle, keychain, logged, appended, list, bar, PASSWORD, KEY, PASSWORD_ASKS, KEY_ASKS, made, asked, buttons, fields, all, press, gone, _loop_1, _i, _b, one, worded, words, _c, _d, _loop_2, _e, _f, one, _loop_3, _g, _h, value, term, _loop_4, _j, _k, one;
    var _this = this;
    var _l, _m, _o, _p, _q, _r, _s, _t, _u, _v, _w;
    return __generator(this, function (_x) {
        switch (_x.label) {
            case 0:
                _a = world(on), files = _a.files, clock = _a.clock, keep = _a.keep, settle = _a.settle, keychain = _a.keychain, logged = _a.logged, appended = _a.appended;
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _x.sent();
                return [4 /*yield*/, $.prompt.submit({ text: 'deploy it', wait: false, origin: composer })];
            case 2:
                _x.sent();
                return [4 /*yield*/, $.agent.spawn(__assign(__assign({}, spawn), { description: 'Deploy the site', prompt: 'deploy it' }))
                    // One command of the task waits for a Mac's password, another for a key
                ];
            case 3:
                _x.sent();
                // One command of the task waits for a Mac's password, another for a key
                void keep($.tool.call({ tool: 'Bash', tool_use_id: 'run-1', agentId: 'a1', command: "hold /plug/codopus/bin/admin m4 'id -u'" }));
                void keep($.tool.call({ tool: 'Bash', tool_use_id: 'run-2', agentId: 'a1', command: 'hold /plug/codopus/bin/secret STRIPE_KEY here deploy' }));
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { props: __assign(__assign({}, LIST.props), { bodyColumns: 80 }), surface: 'desktop' }))];
            case 4:
                list = _x.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, BAND), { surface: 'desktop' }))];
            case 5:
                bar = _x.sent();
                PASSWORD = { kind: 'admin', host: 'm4', key: BOX_PUBLIC };
                KEY = { kind: 'secret', name: 'STRIPE_KEY' };
                PASSWORD_ASKS = 'The password of m4 is needed to run this as admin.';
                KEY_ASKS = "STRIPE_KEY is needed to run this task's command.";
                made = 0;
                asked = function (request) { return __awaiter(_this, void 0, void 0, function () {
                    var id;
                    return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0:
                                id = "".concat((made += 1), "a1e2d3c-4b5a-4987-a654-3210fedcba98");
                                files.set("".concat(MEMORY, "/boxes/").concat(id, ".json"), JSON.stringify(__assign(__assign({ id: id }, request), { chat: 'engine-id', at: 1700000000000 })));
                                return [4 /*yield*/, clock.advance(1000)];
                            case 1:
                                _a.sent();
                                return [2 /*return*/, id];
                        }
                    });
                }); };
                buttons = function (site, id) { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, site.findAll({ type: 'Button' })];
                        case 1: return [2 /*return*/, (_a.sent()).filter(function (b) { var _a; return ((_a = b.key) !== null && _a !== void 0 ? _a : '').startsWith("box-".concat(id, "-")); })];
                    }
                }); }); };
                fields = function (site, id) { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, site.findAll({ type: 'Input' })];
                        case 1: return [2 /*return*/, (_a.sent()).filter(function (one) { var _a; return ((_a = one.key) !== null && _a !== void 0 ? _a : '').includes(id); })];
                    }
                }); }); };
                all = function (site) { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, site.findAll({ type: 'Text' })];
                        case 1: return [2 /*return*/, (_a.sent()).map(function (one) { var _a; return String((_a = one.text) !== null && _a !== void 0 ? _a : ''); })];
                    }
                }); }); };
                press = function (site, id, label) { return __awaiter(_this, void 0, void 0, function () {
                    var _a, _b;
                    var _c;
                    var _this = this;
                    var _d, _e;
                    return __generator(this, function (_f) {
                        switch (_f.label) {
                            case 0:
                                _b = (_a = site).press;
                                _c = {};
                                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                                        switch (_a.label) {
                                            case 0: return [4 /*yield*/, buttons(site, id)];
                                            case 1: return [2 /*return*/, (_a.sent()).find(function (b) { return b.props.label === label; })];
                                        }
                                    }); }); })];
                            case 1: return [2 /*return*/, _b.apply(_a, [(_c.key = (_e = (_d = (_f.sent())) === null || _d === void 0 ? void 0 : _d.key) !== null && _e !== void 0 ? _e : '', _c)])
                                // Gone from the panel, with one grey line of what was done in its place, and nothing green
                            ];
                        }
                    });
                }); };
                gone = function (site, id, line) { return __awaiter(_this, void 0, void 0, function () {
                    var _a, _b, _c, _d, _e, _f;
                    var _this = this;
                    var _g;
                    return __generator(this, function (_h) {
                        switch (_h.label) {
                            case 0:
                                _a = expect;
                                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                                        return [2 /*return*/, site.find({ type: 'Text', text: line })];
                                    }); }); })];
                            case 1:
                                _a.apply(void 0, [(_g = (_h.sent())) === null || _g === void 0 ? void 0 : _g.props.dimColor]).toBe(true);
                                _b = expect;
                                return [4 /*yield*/, buttons(site, id)];
                            case 2:
                                _b.apply(void 0, [_h.sent()]).toEqual([]);
                                _c = expect;
                                return [4 /*yield*/, all(site)];
                            case 3:
                                _c.apply(void 0, [(_h.sent()).filter(function (one) { return one.startsWith('✓ '); })]).toEqual([line]);
                                _d = expect;
                                _e = [[]];
                                return [4 /*yield*/, site.findAll({ type: 'Box' })];
                            case 4:
                                _f = [__spreadArray.apply(void 0, _e.concat([(_h.sent()), true]))];
                                return [4 /*yield*/, site.findAll({ type: 'Text' })];
                            case 5:
                                _d.apply(void 0, [__spreadArray.apply(void 0, _f.concat([(_h.sent()), true])).some(function (one) { return ['color', 'borderColor', 'backgroundColor'].some(function (prop) { return one.props[prop] === 'success'; }); })]).toBe(false);
                                return [2 /*return*/];
                        }
                    });
                }); };
                _loop_1 = function (one) {
                    var id, question, drawn, _y, _z, _0, _1, field, _2, _3, _4, _5, kept, _6, refused, _7;
                    return __generator(this, function (_8) {
                        switch (_8.label) {
                            case 0: return [4 /*yield*/, asked(one.request)
                                // The block, on its task's card: a dim label of its kind, the question in amber, then its buttons, and no field in the panel
                            ];
                            case 1:
                                id = _8.sent();
                                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                                        return [2 /*return*/, list.find({ type: 'Text', text: one.asks })];
                                    }); }); })];
                            case 2:
                                question = _8.sent();
                                expect([question === null || question === void 0 ? void 0 : question.props.color, question === null || question === void 0 ? void 0 : question.props.bold]).toEqual(['#E5A50A', true]);
                                return [4 /*yield*/, all(list)];
                            case 3:
                                drawn = _8.sent();
                                expect(drawn.slice(drawn.indexOf(one.label), drawn.indexOf(one.label) + 2)).toEqual([one.label, one.asks]);
                                expect(drawn.indexOf('Deploy the site')).toBeLessThan(drawn.indexOf(one.label));
                                _y = expect;
                                return [4 /*yield*/, list.find({ type: 'Text', text: one.label })];
                            case 4:
                                _y.apply(void 0, [(_l = (_8.sent())) === null || _l === void 0 ? void 0 : _l.props.dimColor]).toBe(true);
                                _z = expect;
                                return [4 /*yield*/, buttons(list, id)];
                            case 5:
                                _z.apply(void 0, [(_8.sent()).map(function (b) { return b.props.label; })]).toEqual(one.labels);
                                _0 = expect;
                                return [4 /*yield*/, list.findAll({ type: 'Input' })];
                            case 6:
                                _0.apply(void 0, [_8.sent()]).toEqual([]);
                                _1 = expect;
                                return [4 /*yield*/, list.findAll({ type: 'Button' })];
                            case 7:
                                _1.apply(void 0, [(_8.sent()).map(function (b) { return String(b.props.label); }).filter(function (label) { return ['Cancel', 'Paste the key', 'Reply in your own words', 'Close the reply box'].includes(label); })]).toEqual([]);
                                // Its button opens the one box above the chat, which says what it is for and where what is typed goes
                                return [4 /*yield*/, press(list, id, one.open)];
                            case 8:
                                // Its button opens the one box above the chat, which says what it is for and where what is typed goes
                                _8.sent();
                                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                                        switch (_a.label) {
                                            case 0: return [4 /*yield*/, fields(bar, id)];
                                            case 1: return [2 /*return*/, (_a.sent())[0]];
                                        }
                                    }); }); })];
                            case 9:
                                field = _8.sent();
                                expect(field === null || field === void 0 ? void 0 : field.props.placeholder).toBe(one.placeholder);
                                _2 = expect;
                                return [4 /*yield*/, all(bar)];
                            case 10:
                                _2.apply(void 0, [_8.sent()]).toEqual(expect.arrayContaining([one.head]));
                                _3 = expect;
                                return [4 /*yield*/, all(bar)];
                            case 11:
                                _3.apply(void 0, [(_8.sent()).filter(function (text) { return /^Enter sends/.test(String(text)); })]).toEqual([]);
                                _4 = expect;
                                return [4 /*yield*/, bar.findAll({ type: 'Button' })];
                            case 12:
                                _4.apply(void 0, [(_8.sent()).map(function (b) { return b.props.label; })]).toEqual(expect.arrayContaining(['Send', 'Close']));
                                _5 = expect;
                                return [4 /*yield*/, list.findAll({ type: 'Input' })];
                            case 13:
                                _5.apply(void 0, [_8.sent()]).toEqual([]);
                                return [4 /*yield*/, bar.input({ key: (_m = field === null || field === void 0 ? void 0 : field.key) !== null && _m !== void 0 ? _m : '', text: one.typed })];
                            case 14:
                                _8.sent();
                                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                                        return [2 /*return*/, keychain.find(function (entry) { return entry.includes(id); })];
                                    }); }); })
                                    // A password goes only sealed to its command's key; a key as it was pasted
                                ];
                            case 15:
                                kept = _8.sent();
                                // A password goes only sealed to its command's key; a key as it was pasted
                                if (one.request === PASSWORD)
                                    expect([kept === null || kept === void 0 ? void 0 : kept.includes(one.typed), kept === null || kept === void 0 ? void 0 : kept.includes(boxSealed(BOX_PUBLIC, one.typed))]).toEqual([false, true]);
                                else
                                    expect(kept).toContain("-w \"".concat(one.typed, "\""));
                                return [4 /*yield*/, gone(list, id, one.given)];
                            case 16:
                                _8.sent();
                                _6 = expect;
                                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                                        switch (_a.label) {
                                            case 0: return [4 /*yield*/, fields(bar, id)];
                                            case 1: return [2 /*return*/, ((_a.sent()).length ? undefined : true)];
                                        }
                                    }); }); })];
                            case 17:
                                _6.apply(void 0, [_8.sent()]).toBe(true);
                                return [4 /*yield*/, asked(one.request)];
                            case 18:
                                refused = _8.sent();
                                return [4 /*yield*/, press(list, refused, one.refuse)];
                            case 19:
                                _8.sent();
                                return [4 /*yield*/, gone(list, refused, "\u2713 You pressed \u201C".concat(one.refuse, "\u201D"))];
                            case 20:
                                _8.sent();
                                _7 = expect;
                                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                                        return [2 /*return*/, (files.has("".concat(MEMORY, "/boxes/").concat(refused, ".json")) ? undefined : true)];
                                    }); }); })];
                            case 21:
                                _7.apply(void 0, [_8.sent()]).toBe(true);
                                expect(keychain.some(function (entry) { return entry.includes(refused); })).toBe(false);
                                return [2 /*return*/];
                        }
                    });
                };
                _i = 0, _b = [
                    { request: PASSWORD, label: 'Password', asks: PASSWORD_ASKS, labels: ['Type it', "Don't allow"], open: 'Type it', head: '↳ The password of m4 for “Deploy the site”', placeholder: 'Type it here', typed: 'hunter-22', given: '✓ You gave the password', refuse: "Don't allow" },
                    { request: KEY, label: 'Key', asks: KEY_ASKS, labels: ['Paste it', "Don't give it", 'Answer in words'], open: 'Paste it', head: '↳ STRIPE_KEY for “Deploy the site”', placeholder: 'Paste it here', typed: 'sk_live_made_up_0042', given: '✓ You gave STRIPE_KEY', refuse: "Don't give it" },
                ];
                _x.label = 6;
            case 6:
                if (!(_i < _b.length)) return [3 /*break*/, 9];
                one = _b[_i];
                return [5 /*yield**/, _loop_1(one)];
            case 7:
                _x.sent();
                _x.label = 8;
            case 8:
                _i++;
                return [3 /*break*/, 6];
            case 9: return [4 /*yield*/, asked(KEY)];
            case 10:
                worded = _x.sent();
                return [4 /*yield*/, press(list, worded, 'Answer in words')];
            case 11:
                _x.sent();
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, fields(bar, worded)];
                            case 1: return [2 /*return*/, (_a.sent())[0]];
                        }
                    }); }); })];
            case 12:
                words = _x.sent();
                expect(words === null || words === void 0 ? void 0 : words.props.placeholder).toBe('Type your answer');
                _c = expect;
                return [4 /*yield*/, all(bar)];
            case 13:
                _c.apply(void 0, [_x.sent()]).toContain('↳ Your answer in place of STRIPE_KEY');
                return [4 /*yield*/, bar.input({ key: (_o = words === null || words === void 0 ? void 0 : words.key) !== null && _o !== void 0 ? _o : '', text: 'It is in the vault under Stripe' })];
            case 14:
                _x.sent();
                _d = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, files.get("".concat(MEMORY, "/boxes/").concat(worded, ".reply"))];
                    }); }); })];
            case 15:
                _d.apply(void 0, [_x.sent()]).toContain('in their own words: It is in the vault under Stripe');
                return [4 /*yield*/, gone(list, worded, '✓ You answered “It is in the vault under Stripe”')];
            case 16:
                _x.sent();
                expect(keychain.some(function (entry) { return entry.includes(worded); })).toBe(false);
                // A task's own question for a key is its key's box on the card at once, with no command running: its question, what it is about,
                // where to get it and the saved key it replaces; pasted, the key is saved under its name and the task is told (21 Nov, the Sentry
                // key: asked three times with "Token is in" and nowhere to paste)
                files.set('secret:STRIPE_KEY', 'sk_old_made_up_0001');
                _loop_2 = function (one) {
                    var shown, question, id, _9, _10, drawn, _11, _12, _13, _14, line, _15, _16, _17, _18, _19, _20, _21, _22, _23;
                    var _24, _25;
                    return __generator(this, function (_26) {
                        switch (_26.label) {
                            case 0: return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: "own-".concat(one.key), agentId: 'a1', text: one.asks, details: 'The saved one is refused.', from: 'https://dashboard.stripe.com/apikeys', key: one.key })];
                            case 1:
                                shown = _26.sent();
                                expect(shown.deny).toBeUndefined();
                                expect(String(shown.result)).toContain("Shown on your card as the box for ".concat(one.key));
                                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                                        return [2 /*return*/, list.find({ type: 'Text', text: one.asks })];
                                    }); }); })];
                            case 2:
                                question = _26.sent();
                                expect([question === null || question === void 0 ? void 0 : question.props.color, question === null || question === void 0 ? void 0 : question.props.bold]).toEqual(['#E5A50A', true]);
                                _9 = String;
                                return [4 /*yield*/, list.findAll({ type: 'Button' })];
                            case 3:
                                id = _9.apply(void 0, [(_q = (_p = (_26.sent()).find(function (b) { var _a; return /^box-key-.+-paste-\d+$/.test((_a = b.key) !== null && _a !== void 0 ? _a : ''); })) === null || _p === void 0 ? void 0 : _p.key) !== null && _q !== void 0 ? _q : '']).replace(/^box-/, '').replace(/-paste-\d+$/, '');
                                _10 = expect;
                                return [4 /*yield*/, buttons(list, id)];
                            case 4:
                                _10.apply(void 0, [(_26.sent()).map(function (b) { return b.props.label; })]).toEqual(['Paste it', "Don't give it", 'Answer in words']);
                                _11 = [[]];
                                return [4 /*yield*/, all(list)];
                            case 5:
                                _12 = [__spreadArray.apply(void 0, _11.concat([(_26.sent()), true]))];
                                return [4 /*yield*/, list.findAll({ type: 'Markdown' })];
                            case 6:
                                drawn = __spreadArray.apply(void 0, _12.concat([(_26.sent()).map(function (one) { var _a; return String((_a = one.props.text) !== null && _a !== void 0 ? _a : ''); }), true])).join('\n');
                                for (_13 = 0, _14 = ['The saved one is refused.', 'https://dashboard.stripe.com/apikeys', "It goes only into this Mac's keychain.", one.saved].filter(Boolean); _13 < _14.length; _13++) {
                                    line = _14[_13];
                                    expect(drawn).toContain(line);
                                }
                                if (!one.saved)
                                    expect(drawn).not.toMatch(/It replaces|stays saved as it is/);
                                expect(drawn).not.toContain('Token is in');
                                if (!(one.typed === 'words')) return [3 /*break*/, 12];
                                return [4 /*yield*/, press(list, id, 'Answer in words')];
                            case 7:
                                _26.sent();
                                _16 = (_15 = bar).input;
                                _24 = {};
                                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                                        switch (_a.label) {
                                            case 0: return [4 /*yield*/, fields(bar, id)];
                                            case 1: return [2 /*return*/, (_a.sent())[0]];
                                        }
                                    }); }); })];
                            case 8: return [4 /*yield*/, _16.apply(_15, [(_24.key = (_s = (_r = (_26.sent())) === null || _r === void 0 ? void 0 : _r.key) !== null && _s !== void 0 ? _s : '', _24.text = 'Use the saved one', _24)])];
                            case 9:
                                _26.sent();
                                return [4 /*yield*/, gone(list, id, '✓ You answered “Use the saved one”')];
                            case 10:
                                _26.sent();
                                _17 = expect;
                                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                                        return [2 /*return*/, appended.find(function (line) { return line.startsWith('a1: ') && line.includes('STRIPE_API_KEY in their own words instead of giving it: Use the saved one'); })];
                                    }); }); })];
                            case 11:
                                _17.apply(void 0, [_26.sent()]).toBeDefined();
                                return [3 /*break*/, 23];
                            case 12:
                                if (!one.typed) return [3 /*break*/, 19];
                                return [4 /*yield*/, press(list, id, 'Paste it')];
                            case 13:
                                _26.sent();
                                _19 = (_18 = bar).input;
                                _25 = {};
                                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                                        switch (_a.label) {
                                            case 0: return [4 /*yield*/, fields(bar, id)];
                                            case 1: return [2 /*return*/, (_a.sent())[0]];
                                        }
                                    }); }); })];
                            case 14: return [4 /*yield*/, _19.apply(_18, [(_25.key = (_u = (_t = (_26.sent())) === null || _t === void 0 ? void 0 : _t.key) !== null && _u !== void 0 ? _u : '', _25.text = one.typed, _25)])];
                            case 15:
                                _26.sent();
                                _20 = expect;
                                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                                        return [2 /*return*/, files.get("keyring:claudopus-secret/".concat(one.key))];
                                    }); }); })];
                            case 16:
                                _20.apply(void 0, [_26.sent()]).toBe(one.typed);
                                return [4 /*yield*/, gone(list, id, "\u2713 You gave ".concat(one.key))];
                            case 17:
                                _26.sent();
                                _21 = expect;
                                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                                        return [2 /*return*/, appended.find(function (line) { return line.startsWith('a1: ') && line.includes("pasted ".concat(one.key, " in its box on your card")); })];
                                    }); }); })];
                            case 18:
                                _21.apply(void 0, [_26.sent()]).toBeDefined();
                                return [3 /*break*/, 23];
                            case 19: return [4 /*yield*/, press(list, id, "Don't give it")];
                            case 20:
                                _26.sent();
                                return [4 /*yield*/, gone(list, id, "✓ You pressed “Don't give it”")];
                            case 21:
                                _26.sent();
                                _22 = expect;
                                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                                        return [2 /*return*/, appended.find(function (line) { return line.startsWith('a1: ') && line.includes("Don't give it on your question for ".concat(one.key)); })];
                                    }); }); })];
                            case 22:
                                _22.apply(void 0, [_26.sent()]).toBeDefined();
                                _26.label = 23;
                            case 23: 
                            // and it does not come back
                            return [4 /*yield*/, clock.advance(2000)];
                            case 24:
                                // and it does not come back
                                _26.sent();
                                _23 = expect;
                                return [4 /*yield*/, buttons(list, id)];
                            case 25:
                                _23.apply(void 0, [_26.sent()]).toEqual([]);
                                return [2 /*return*/];
                        }
                    });
                };
                _e = 0, _f = [
                    { key: 'STRIPE_KEY', asks: 'You paste a new Stripe key for the deploy', saved: 'It replaces the STRIPE_KEY saved now.', typed: 'sk_live_made_up_0044' },
                    { key: 'STRIPE_READ_TOKEN', asks: 'You paste a Stripe read token', saved: '', typed: '' },
                    { key: 'STRIPE_API_KEY', asks: 'You paste a second Stripe key', saved: 'STRIPE_KEY stays saved as it is: this is a second key.', typed: 'words' },
                ];
                _x.label = 17;
            case 17:
                if (!(_e < _f.length)) return [3 /*break*/, 20];
                one = _f[_e];
                return [5 /*yield**/, _loop_2(one)];
            case 18:
                _x.sent();
                _x.label = 19;
            case 19:
                _e++;
                return [3 /*break*/, 17];
            case 20:
                // The chat was told only what is asked and where to type it
                expect(logged).toEqual(expect.arrayContaining(["".concat(PASSWORD_ASKS, " Press Type it on it in the Codopus panel (/codopus opens it) and type it in the box above the chat, never in the chat itself.")]));
                _loop_3 = function (value) {
                    var _27, _28, _29;
                    return __generator(this, function (_30) {
                        switch (_30.label) {
                            case 0:
                                _27 = expect;
                                _28 = [__spreadArray([], logged, true)];
                                return [4 /*yield*/, all(list)];
                            case 1:
                                _29 = [__spreadArray.apply(void 0, _28.concat([(_30.sent()), true]))];
                                return [4 /*yield*/, all(bar)];
                            case 2:
                                _27.apply(void 0, [__spreadArray.apply(void 0, _29.concat([(_30.sent()), true])).some(function (line) { return line.includes(value); })]).toBe(false);
                                return [2 /*return*/];
                        }
                    });
                };
                _g = 0, _h = ['hunter-22', 'sk_live_made_up_0042', 'sk_live_made_up_0044'];
                _x.label = 21;
            case 21:
                if (!(_g < _h.length)) return [3 /*break*/, 24];
                value = _h[_g];
                return [5 /*yield**/, _loop_3(value)];
            case 22:
                _x.sent();
                _x.label = 23;
            case 23:
                _g++;
                return [3 /*break*/, 21];
            case 24: return [4 /*yield*/, bar.unmount()];
            case 25:
                _x.sent();
                return [4 /*yield*/, list.unmount()
                    // In the terminal the bar draws no field: the block has the one field itself, and no button to open one
                ];
            case 26:
                _x.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { props: __assign(__assign({}, LIST.props), { bodyColumns: 80 }), surface: 'terminal' }))];
            case 27:
                term = _x.sent();
                _loop_4 = function (one) {
                    var id, _31, _32, _33, own, _34, _35;
                    return __generator(this, function (_36) {
                        switch (_36.label) {
                            case 0: return [4 /*yield*/, asked(one.request)];
                            case 1:
                                id = _36.sent();
                                _31 = expect;
                                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                                        return [2 /*return*/, term.find({ type: 'Text', text: one.asks })];
                                    }); }); })];
                            case 2:
                                _31.apply(void 0, [_36.sent()]).toBeDefined();
                                _32 = expect;
                                return [4 /*yield*/, term.find({ type: 'Text', text: one.label })];
                            case 3:
                                _32.apply(void 0, [_36.sent()]).toBeDefined();
                                _33 = expect;
                                return [4 /*yield*/, buttons(term, id)];
                            case 4:
                                _33.apply(void 0, [(_36.sent()).map(function (b) { return b.props.label; })]).toEqual(one.labels);
                                return [4 /*yield*/, fields(term, id)];
                            case 5:
                                own = _36.sent();
                                expect(own.map(function (field) { var _a; return [(_a = field.key) === null || _a === void 0 ? void 0 : _a.startsWith("box-".concat(id, "-field-")), field.props.placeholder]; })).toEqual([[true, one.placeholder]]);
                                return [4 /*yield*/, term.input({ key: (_w = (_v = own[0]) === null || _v === void 0 ? void 0 : _v.key) !== null && _w !== void 0 ? _w : '', text: one.typed })];
                            case 6:
                                _36.sent();
                                _34 = expect;
                                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                                        return [2 /*return*/, keychain.find(function (entry) { return entry.includes(id); })];
                                    }); }); })];
                            case 7:
                                _34.apply(void 0, [_36.sent()]).toBeDefined();
                                return [4 /*yield*/, gone(term, id, one.given)];
                            case 8:
                                _36.sent();
                                _35 = expect;
                                return [4 /*yield*/, fields(term, id)];
                            case 9:
                                _35.apply(void 0, [_36.sent()]).toEqual([]);
                                return [2 /*return*/];
                        }
                    });
                };
                _j = 0, _k = [
                    { request: PASSWORD, label: 'Password', asks: PASSWORD_ASKS, labels: ["Don't allow"], placeholder: 'Type it here', typed: 'hunter-23', given: '✓ You gave the password' },
                    { request: KEY, label: 'Key', asks: KEY_ASKS, labels: ["Don't give it", 'Answer in words'], placeholder: 'Paste it here', typed: 'sk_live_made_up_0043', given: '✓ You gave STRIPE_KEY' },
                ];
                _x.label = 28;
            case 28:
                if (!(_j < _k.length)) return [3 /*break*/, 31];
                one = _k[_j];
                return [5 /*yield**/, _loop_4(one)];
            case 29:
                _x.sent();
                _x.label = 30;
            case 30:
                _j++;
                return [3 /*break*/, 28];
            case 31: return [4 /*yield*/, settle()];
            case 32:
                _x.sent();
                return [2 /*return*/];
        }
    });
}); });
// On Windows there is no keychain: what is typed for a key a command waits for goes, through Git's bash, into bin/keyring's file
// store, and is read back there before the box goes, never handed to a keychain
test("on Windows a key a command waits for is kept by bin/keyring through Git's bash, read back there, and never handed to a keychain", function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var _a, files, clock, keep, keychain, windowsRuns, settle, list, bar, id, _b, paste, field, _c, _d, viaBash;
    var _this = this;
    var _e, _f;
    return __generator(this, function (_g) {
        switch (_g.label) {
            case 0:
                _a = world(on, { windows: true }), files = _a.files, clock = _a.clock, keep = _a.keep, keychain = _a.keychain, windowsRuns = _a.windowsRuns, settle = _a.settle;
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _g.sent();
                return [4 /*yield*/, $.prompt.submit({ text: 'deploy it', wait: false, origin: composer })];
            case 2:
                _g.sent();
                return [4 /*yield*/, $.agent.spawn(__assign(__assign({}, spawn), { description: 'Deploy the site', prompt: 'deploy it' }))];
            case 3:
                _g.sent();
                void keep($.tool.call({ tool: 'Bash', tool_use_id: 'run-2', agentId: 'a1', command: 'hold /plug/codopus/bin/secret STRIPE_KEY here deploy' }));
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { props: __assign(__assign({}, LIST.props), { bodyColumns: 80 }), surface: 'desktop' }))];
            case 4:
                list = _g.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, BAND), { surface: 'desktop' }))];
            case 5:
                bar = _g.sent();
                id = '1a1e2d3c-4b5a-4987-a654-3210fedcba98';
                files.set("C:/Users/sam/.claude/codopus/boxes/".concat(id, ".json"), JSON.stringify({ id: id, kind: 'secret', name: 'STRIPE_KEY', chat: 'engine-id', at: 1700000000000 }));
                return [4 /*yield*/, clock.advance(1000)];
            case 6:
                _g.sent();
                _b = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, list.find({ type: 'Text', text: "STRIPE_KEY is needed to run this task's command." })];
                    }); }); })];
            case 7:
                _b.apply(void 0, [_g.sent()]).toBeDefined();
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, list.findAll({ type: 'Button' })];
                            case 1: return [2 /*return*/, (_a.sent()).find(function (b) { var _a; return ((_a = b.key) !== null && _a !== void 0 ? _a : '').startsWith("box-".concat(id, "-")) && b.props.label === 'Paste it'; })];
                        }
                    }); }); })];
            case 8:
                paste = _g.sent();
                return [4 /*yield*/, list.press({ key: (_e = paste === null || paste === void 0 ? void 0 : paste.key) !== null && _e !== void 0 ? _e : '' })];
            case 9:
                _g.sent();
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, bar.findAll({ type: 'Input' })];
                            case 1: return [2 /*return*/, (_a.sent()).find(function (one) { var _a; return ((_a = one.key) !== null && _a !== void 0 ? _a : '').includes(id); })];
                        }
                    }); }); })];
            case 10:
                field = _g.sent();
                return [4 /*yield*/, bar.input({ key: (_f = field === null || field === void 0 ? void 0 : field.key) !== null && _f !== void 0 ? _f : '', text: 'sk_live_made_up_0042' })];
            case 11:
                _g.sent();
                _c = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, files.get("keyring:claudopus-box/".concat(id))];
                    }); }); })];
            case 12:
                _c.apply(void 0, [_g.sent()]).toBe('sk_live_made_up_0042');
                _d = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, list.find({ type: 'Text', text: '✓ You gave STRIPE_KEY' })];
                    }); }); })];
            case 13:
                _d.apply(void 0, [_g.sent()]).toBeDefined();
                expect(keychain).toEqual([]);
                viaBash = function (verb) { return windowsRuns.some(function (argv) { return argv[0] === 'C:/Program Files/Git/bin/bash.exe' && argv[2] === 'exec "$0" "$@"' && String(argv[3]).endsWith('/bin/keyring') && argv[4] === verb && argv[5] === 'claudopus-box' && argv[6] === id; }); };
                expect([viaBash('set'), viaBash('has')]).toEqual([true, true]);
                expect(windowsRuns.some(function (argv) { return argv[0] === '/usr/bin/security' || argv[3] === '/usr/bin/security'; })).toBe(false);
                return [4 /*yield*/, settle()];
            case 14:
                _g.sent();
                return [2 /*return*/];
        }
    });
}); });
