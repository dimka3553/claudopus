# A stand-in for a live face model, for the tests and for trying the room without one: it speaks face.py's protocol with Python
# alone. Its frames are a plain drawn face (8-pixel blocks, so a JPEG is made with a few lines) whose mouth opens with how loud
# the voice fed in was 300 ms before, as a real model's frames run behind the sound (each message played from when it came, at
# its own pace); a bar along the bottom moves with each
# frame, so frames that stop show.
#   <python> face_standin.py --set <folder>
# It writes "ready 300" on stderr after half a second, and a line for each message it is fed in <folder>/heard.log
# ("chunk <bytes> <loudness>", "pause", or "words <start> <end> <the words>" for a message of words).
import collections, json, math, os, struct, sys, threading, time

LAG = 0.3
FPS = 25
BW, BH = 32, 40          # the picture in 8-pixel blocks: 256 x 320


def huffman(bits, values):
    codes, code, k = {}, 0, 0
    for length in range(1, 17):
        for _ in range(bits[length - 1]):
            codes[values[k]] = (code, length)
            code += 1
            k += 1
        code <<= 1
    return codes


DC_BITS = [0, 1, 5, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0]
DC = huffman(DC_BITS, list(range(12)))
AC_BITS = [1] + [0] * 15                # one code alone: the end of the block, as every block is flat


def jpeg(blocks):
    """A baseline JPEG of flat 8x8 blocks, rows of (r, g, b)"""
    h, w = len(blocks), len(blocks[0])
    out = bytearray(b'\xff\xd8')
    out += b'\xff\xe0\x00\x10JFIF\x00\x01\x01\x00\x00\x01\x00\x01\x00\x00'
    out += b'\xff\xdb\x00\x43\x00' + b'\x01' * 64
    out += b'\xff\xc0\x00\x11\x08' + struct.pack('>HH', h * 8, w * 8) + b'\x03\x01\x11\x00\x02\x11\x00\x03\x11\x00'
    out += b'\xff\xc4' + struct.pack('>H', 3 + 16 + 12) + b'\x00' + bytes(DC_BITS) + bytes(range(12))
    out += b'\xff\xc4' + struct.pack('>H', 3 + 16 + 1) + b'\x10' + bytes(AC_BITS) + b'\x00'
    out += b'\xff\xda\x00\x0c\x03\x01\x00\x02\x00\x03\x00\x00\x3f\x00'
    acc, nbits, data, prev = 0, 0, bytearray(), [0, 0, 0]

    def put(value, length):
        nonlocal acc, nbits
        acc = (acc << length) | value
        nbits += length
        while nbits >= 8:
            nbits -= 8
            byte = (acc >> nbits) & 0xff
            data.append(byte)
            if byte == 0xff:
                data.append(0)
        acc &= (1 << nbits) - 1
    for row in blocks:
        for r, g, b in row:
            ycc = (0.299 * r + 0.587 * g + 0.114 * b, 128 - 0.168736 * r - 0.331264 * g + 0.5 * b,
                   128 + 0.5 * r - 0.418688 * g - 0.081312 * b)
            for c in range(3):
                dc = int(round(8 * (min(255, max(0, ycc[c])) - 128)))
                diff, prev[c] = dc - prev[c], dc
                size = abs(diff).bit_length()
                put(*DC[size])
                if size:
                    put(diff if diff >= 0 else diff + (1 << size) - 1, size)
                put(0, 1)
    if nbits:
        put((1 << (8 - nbits)) - 1, 8 - nbits)
    return bytes(out + data + b'\xff\xd9')


def face(mouth, blink, tick):
    """Her face, drawn in blocks: mouth from 0 (shut) to 5 (open), eyes shut on a blink, the frame's bar at tick"""
    ground, skin, cap, dark, lips = (24, 24, 28), (226, 186, 160), (124, 92, 226), (40, 30, 36), (150, 70, 80)
    rows = []
    for y in range(BH):
        row = []
        for x in range(BW):
            dx, dy = (x + 0.5 - BW / 2) / 10.5, (y + 0.5 - 21) / 14
            c = ground
            if dx * dx + dy * dy <= 1:
                c = skin
            if y < 13 and abs(x + 0.5 - BW / 2) < 12 - max(0, 6 - y) * 0.9:
                c = cap
            if y in (17, 18) and (10 <= x <= 12 or 19 <= x <= 21):
                c = skin if blink or y == 17 and x in (10, 12, 19, 21) else dark
            if 13 <= x <= 18 and y == 28:
                c = lips
            if 13 <= x <= 18 and 29 <= y < 29 + mouth:
                c = dark if 14 <= x <= 17 or mouth > 2 else lips
            if y == BH - 1:
                c = (90, 90, 96) if x == tick % BW else ground
            row.append(c)
        rows.append(row)
    return rows


def main():
    args = sys.argv[1:]
    where = args[args.index('--set') + 1] if '--set' in args and args.index('--set') + 1 < len(args) else '.'
    log = open(os.path.join(where, 'heard.log'), 'a', buffering=1, newline='\n')
    loud = collections.deque()     # (when it was heard, how loud) for each 40 ms of sound
    lock = threading.Lock()

    def hear():
        inp = sys.stdin.buffer
        while True:
            head = inp.read(4)
            if len(head) < 4:
                os._exit(0)             # the call has ended
            n = struct.unpack('<I', head)[0]
            if n & 0x80000000:
                try:
                    m = json.loads(inp.read(n & 0x7fffffff).decode('utf-8'))
                except ValueError:
                    m = None
                if isinstance(m, dict) and m.get('type') == 'words':
                    log.write('words %s %s %s\n' % (m.get('start'), m.get('end'), m.get('delta')))
                continue
            pcm = inp.read(n) if n else b''
            now = time.time()
            if not n:
                log.write('pause\n')
                continue
            samples = struct.unpack('<%dh' % (len(pcm) // 2), pcm[:len(pcm) // 2 * 2])
            rms = math.sqrt(sum(s * s for s in samples) / max(1, len(samples))) / 32768
            log.write('chunk %d %.3f\n' % (n, rms))
            with lock:
                for i in range(0, len(samples), 640):
                    part = samples[i:i + 640]
                    level = math.sqrt(sum(s * s for s in part) / len(part)) / 32768
                    loud.append((now + (i + len(part)) / 16000, level))
    threading.Thread(target=hear, daemon=True).start()
    time.sleep(0.5)
    sys.stderr.write('ready %d\n' % int(LAG * 1000))
    sys.stderr.flush()
    made, out, t0, n = {}, sys.stdout.buffer, time.time(), 0
    while True:
        at = t0 + n / FPS
        time.sleep(max(0, at - time.time()))
        now = time.time()
        with lock:
            while loud and loud[0][0] < now - LAG - 1:
                loud.popleft()
            level = max([lv for t, lv in loud if now - LAG - 0.06 < t <= now - LAG] or [0])
        mouth = 0 if level < 0.01 else min(5, 1 + int(level * 25))
        blink = n % 100 < 4 and level < 0.01
        key = (mouth, blink, n % BW)
        if key not in made:
            made[key] = jpeg(face(*key))
        data = made[key]
        try:
            out.write(struct.pack('<II', n, len(data)) + data)
            out.flush()
        except (BrokenPipeError, OSError):
            os._exit(0)
        n += 1


if __name__ == '__main__':
    main()
