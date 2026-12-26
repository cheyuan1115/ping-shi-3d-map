"""Makes addr/, the house numbers behind the search box: python tools/addresses.py addr.csv

addr.csv is the city's open file of house numbers (data.tainan.gov.tw). addr/index.json lists the roads of every district that is on the map, in
parts; addr/<district>-<part>.json holds the numbers of the roads in that part: road -> lane -> [numbers, positions, homes]. Positions are whole
metres as on the map, each as the step from the one before. Homes: how many doors (floors, units) share the number, left out when it is always one.
"""
import collections, csv, glob, gzip, json, math, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DISTRICTS = {'6703200': 'east', '6703700': 'west', '6703400': 'north', '6703300': 'south', '6703600': 'coast', '6703500': 'annan', '6703100': 'yongkang',
             '6702700': 'rende', '6702800': 'gueiren', '6701900': 'shanhua', '6701800': 'xinhua', '6702000': 'xinshi', '6702100': 'anding', '6700700': 'madou',
             '6701200': 'jiali', '6700100': 'xinying', '6702900': 'guanmiao', '6701400': 'xigang', '6701500': 'qigu', '6700200': 'yanshui', '6700400': 'liuying',
             '6701300': 'xuejia', '6700800': 'xiaying', '6700300': 'baihe', '6700500': 'houbi', '6701600': 'jiangjun', '6702300': 'yujing'}
# The file puts characters it could not print in brackets, as in (那)拔林
WIDE = str.maketrans('０１２３４５６７８９－', '0123456789-', '()（）')
PART = 45000


def place(east, north):
    """TWD97 to the metres of the map."""
    a, f, k0 = 6378137.0, 1 / 298.257222101, .9999
    e2 = f * (2 - f); b = a * (1 - f); x = east - 250000; ep = e2 / (1 - e2)
    mu = north / k0 / (a * (1 - e2 / 4 - 3 * e2 ** 2 / 64 - 5 * e2 ** 3 / 256)); e1 = (1 - math.sqrt(1 - e2)) / (1 + math.sqrt(1 - e2))
    p = mu + (3 * e1 / 2 - 27 * e1 ** 3 / 32) * math.sin(2 * mu) + (21 * e1 ** 2 / 16 - 55 * e1 ** 4 / 32) * math.sin(4 * mu) + 151 * e1 ** 3 / 96 * math.sin(6 * mu)
    c = ep * math.cos(p) ** 2; t = math.tan(p) ** 2; n = a / math.sqrt(1 - e2 * math.sin(p) ** 2); r = a * (1 - e2) / (1 - e2 * math.sin(p) ** 2) ** 1.5; d = x / (n * k0)
    lat = p - n * math.tan(p) / r * (d * d / 2 - (5 + 3 * t + 10 * c - 4 * c * c - 9 * ep) * d ** 4 / 24)
    lon = math.radians(121) + (d - (1 + 2 * t + c) * d ** 3 / 6 + (5 - 2 * c + 28 * t - 3 * c * c + 8 * ep + 24 * t * t) * d ** 5 / 120) / math.cos(p)
    return round((math.degrees(lon) - 120.2364) * 102470), round((22.995 - math.degrees(lat)) * 110750)


def main(source):
    roads = {k: collections.defaultdict(lambda: collections.defaultdict(dict)) for k in DISTRICTS.values()}
    odd = collections.Counter()
    with open(source, encoding='utf-8-sig', errors='replace', newline='') as f:
        rows = csv.reader(f)
        next(rows)
        for r in rows:
            key = DISTRICTS.get(r[1]) if len(r) >= 11 else None
            if not key:
                continue
            road, lane, door = ((''.join(part)).translate(WIDE).replace(' ', '') for part in ((r[4], r[5]), (r[6], r[7]), (r[8],)))
            number = re.match(r'(\d+)(?:[之-](\d+))?號?(?:之(\d+))?(?![\d樓])', door)
            if not number or not road or '\ufffd' in road + lane:
                odd['no number' if not number else 'no road'] += 1
                continue
            unit = number[1] + ''.join('-' + x for x in (number[2], number[3]) if x)
            spot = roads[key][road][lane].setdefault(unit, [0, 0, 0])
            x, z = place(float(r[9]), float(r[10]))
            spot[0] += x; spot[1] += z; spot[2] += 1
    for old in glob.glob(os.path.join(ROOT, 'addr', '*.json')):
        os.remove(old)
    os.makedirs(os.path.join(ROOT, 'addr'), exist_ok=True)
    dump = lambda name, data: open(os.path.join(ROOT, 'addr', name), 'w', encoding='utf-8', newline='\n').write(json.dumps(data, ensure_ascii=False, separators=(',', ':')))
    index, total = {}, 0
    order = lambda text: [int(n) for n in re.findall(r'\d+', text)] or [0]
    for key, table in roads.items():
        parts, part, size = [], {}, 0
        for road in sorted(table):
            lanes = {}
            for lane in sorted(table[road], key=lambda v: (order(v), v)):
                units = table[road][lane]
                names = sorted(units, key=order)
                steps, last, homes = [], (0, 0), [units[n][2] for n in names]
                for n in names:
                    now = (round(units[n][0] / units[n][2]), round(units[n][1] / units[n][2]))
                    steps += [now[0] - last[0], now[1] - last[1]]
                    last = now
                lanes[lane] = [' '.join(names), steps] + ([homes] if max(homes) > 1 else [])
                total += len(names)
            weight = len(json.dumps(lanes, separators=(',', ':'))) // 3
            if part and size + weight > PART:
                parts.append(part)
                part, size = {}, 0
            part[road] = lanes
            size += weight
        parts.append(part)
        for i, p in enumerate(parts):
            dump('%s-%d.json' % (key, i), p)
        index[key] = [list(p) for p in parts]
    dump('index.json', index)
    print('districts', len(index), 'roads', sum(len(p) for v in index.values() for p in v), 'numbers', total, 'left out', dict(odd))


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    main(sys.argv[1])
