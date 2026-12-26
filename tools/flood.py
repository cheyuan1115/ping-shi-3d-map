"""Makes flood.js from the flood potential maps of Tainan (Water Resources Agency, data.gov.tw/dataset/25766, file 207-12.7z):
python -I tools/flood.py <folder with 24h350.shp ...>
A grid of 20 m; each row holds runs of [depth class A-F][length in base 36], A is under 0.3 m or no data."""
import json, os, struct, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from addresses import ROOT, place

RAIN = ['24h350', '24h500', '24h650']
SIZE, X0, Z0, WIDE, HIGH = 20, -22500, -50500, 2700, 3260


def shapes(path):
    b, i = open(path, 'rb').read(), 100
    while i < len(b):
        n = struct.unpack('>I', b[i + 4:i + 8])[0] * 2
        parts, points = struct.unpack('<2i', b[i + 44:i + 52])
        starts = [*struct.unpack('<%di' % parts, b[i + 52:i + 52 + 4 * parts]), points]
        at = i + 52 + 4 * parts
        flat = struct.unpack('<%dd' % (2 * points), b[at:at + 16 * points])
        yield [[(flat[2 * k], flat[2 * k + 1]) for k in range(starts[j], starts[j + 1])] for j in range(parts)]
        i += 8 + n


def digits(n):
    out = ''
    while n:
        n, r = divmod(n, 36)
        out = '0123456789abcdefghijklmnopqrstuvwxyz'[r] + out
    return out


def grid(path):
    rows = [bytearray(WIDE) for _ in range(HIGH)]
    for kind, rings in enumerate(shapes(path)):
        if not kind:
            continue
        cuts = [[] for _ in range(HIGH)]
        for ring in rings:
            line = [place(e, n) for e, n in ring]
            for (x1, z1), (x2, z2) in zip(line, line[1:]):
                if z1 > z2:
                    x1, z1, x2, z2 = x2, z2, x1, z1
                j = max(0, int((z1 - Z0) / SIZE - .5))
                while j < HIGH:
                    z = Z0 + (j + .5) * SIZE
                    if z >= z2:
                        break
                    if z >= z1:
                        cuts[j].append(x1 + (x2 - x1) * (z - z1) / (z2 - z1))
                    j += 1
        for j, row in enumerate(cuts):
            row.sort()
            for a, b in zip(row[::2], row[1::2]):
                p, q = max(0, int((a - X0) / SIZE + .5)), min(WIDE, int((b - X0) / SIZE + .5))
                if q > p:
                    rows[j][p:q] = bytes([kind]) * (q - p)
    out = []
    for row in rows:
        text, k = '', 0
        row = row.rstrip(b'\0')
        while k < len(row):
            e = k
            while e < len(row) and row[e] == row[k]:
                e += 1
            text += 'ABCDEF'[row[k]] + digits(e - k)
            k = e
        out.append(text)
    return out


if __name__ == '__main__':
    data = {'x': X0, 'z': Z0, 'size': SIZE, 'rain': {r[3:]: grid(os.path.join(sys.argv[1], r + '.shp')) for r in RAIN}}
    open(os.path.join(ROOT, 'flood.js'), 'w', encoding='utf-8', newline='\n').write('// Flood potential, 24 hours of rain. Made by tools/flood.py\nconst floodGrid=' + json.dumps(data, separators=(',', ':')) + '\n')
