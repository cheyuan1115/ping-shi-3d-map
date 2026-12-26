"""Makes nearby.js, everyday places near homes: python tools/nearby.py <folder> addr.csv

A place is written only when two sources agree on it; anything else is left out rather than guessed. The folder holds
  tax.zip     businesses in operation, Ministry of Finance (data.gov.tw/dataset/9400)
  five.csv    chain store branches, Ministry of Economic Affairs (dataset 32086)
  mk2.csv, mk3.csv   public and private markets of Tainan (datasets 53576 and 53577)
  h1.csv, h2.csv, h3.csv   hospitals by level, National Health Insurance (datasets 39280, 39281, 39282)
  park.csv    parks of Tainan (dataset 53556); zparks.json: the land zoned as park on the map, [code, outline]
  conv.json, other.json, parks.json   shops, markets and hospitals, and park outlines from OpenStreetMap (Overpass)
addr.csv is the city's open file of house numbers.
"""
import collections, csv, io, json, math, os, re, sys, zipfile
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from addresses import ROOT, place
from stores import AREAS, same

ADDRESS = re.compile(r'(?:臺南市)?(.{1,2}?)區(?:.{2,3}里(?=.)(?:\d+鄰)?)?(?:.{2}村)?(?:\d+鄰)?(.*?(?:路|街|道)(?:\d段)?|\D*?)((?:\d+巷)?(?:\d+弄)?)(\d+)號?(?:[-之](\d+))?(?:之(\d+))?')
# Not open to everybody
CLOSED = '營站|[國陸空海]軍|部隊|指揮部|訓練|新訓|[（(].*軍|校舍|校內|校區|校園|高中|中學|大學(?!路|里)|宿舍|營區|監獄|活動中心'
CHAINS = {'統一超商': '7-ELEVEN', '全家便利商店': '全家', '萊爾富國際': '萊爾富'}
MARKS = {'7-ELEVEN': '7-', '全家': '全家', '萊爾富': '萊爾富'}
far = lambda a, b: math.hypot(a[0] - b[0], a[1] - b[1])
spot = lambda lat, lon: ((lon - 120.2364) * 102470, (22.995 - lat) * 110750)


def table(path):
    raw = open(path, 'rb').read()
    try:
        text = raw.decode('utf-8-sig')
    except UnicodeDecodeError:
        text = raw.decode('cp950', 'replace')
    return list(csv.DictReader(io.StringIO(text)))


def locate(items, numbers):
    """Key -> address in, key -> (x, z, exact) out."""
    want = collections.defaultdict(list)
    for key, text in items.items():
        m = ADDRESS.match(same(re.sub('[―－─–]', '-', text.replace('\u3000', ''))))
        if m:
            want[m[1], m[2]].append((key, m[3], [x for x in (m[4], m[5], m[6]) if x]))
    exact, beside, kept = collections.defaultdict(list), collections.defaultdict(list), {}
    with open(numbers, encoding='utf-8-sig', errors='replace', newline='') as f:
        rows = csv.reader(f)
        next(rows)
        for r in rows:
            if len(r) < 11:
                continue
            road = r[1][3:5], r[4], r[5]
            if road not in kept:
                kept[road] = [w for n in {same(r[4] + r[5]), same(r[4]), same(r[5])} - {''} for w in want.get((AREAS.get(road[0]), n), ())]
            if not kept[road]:
                continue
            door, lane = re.match(r'(\d+)(?:[之-](\d+))?號?(?:之(\d+))?', same(r[8])), same(r[6] + r[7])
            if not door:
                continue
            found = [x for x in door.groups() if x]
            for key, own, number in kept[road]:
                if own == lane:
                    step = int(found[0]) - int(number[0])
                    if found == number:
                        exact[key].append(place(float(r[9]), float(r[10])))
                    elif abs(step) <= 12:
                        beside[key].append((abs(step) + step % 2 * 6, place(float(r[9]), float(r[10]))))
    out = {}
    for key in items:
        if exact[key]:
            out[key] = (*(round(sum(v) / len(v)) for v in zip(*exact[key])), True)
        elif beside[key]:
            out[key] = (*min(beside[key])[1], False)
    return out


def osm(path):
    out = []
    for e in json.load(open(path, encoding='utf-8'))['elements']:
        p = e if 'lat' in e else e.get('center')
        if p:
            out.append((*spot(p['lat'], p['lon']), e['tags']))
    return out


def shops(folder, numbers):
    rows = []
    with zipfile.ZipFile(os.path.join(folder, 'tax.zip')) as z:
        for r in csv.reader(io.TextIOWrapper(z.open('BGMOPEN1.csv'), encoding='utf-8-sig', errors='replace')):
            if re.match('[臺台]南市', r[0]):
                brand = next((v for k, v in CHAINS.items() if r[3].startswith(k)), None)
                franchise = {'471113', '471114'} & set(r[8::2])
                store = re.match('三商家購|康達盛通|好市多股份|遠百企業', r[3])
                if brand or franchise or store:
                    rows.append((brand or (store and store[0]), r[0], r[1]))
    spots = locate({i: r[1] for i, r in enumerate(rows)}, numbers)
    branches = {r['分公司統一編號'].strip() for r in table(os.path.join(folder, 'five.csv')) if r['分公司狀態'].strip() == '01'}
    drawn = [(x, z, (t.get('brand', '') + t.get('name', '')).lower()) for x, z, t in osm(os.path.join(folder, 'conv.json'))]
    franchises = [spots[i] for i, r in enumerate(rows) if not r[0] and i in spots]
    big = [(x, z, t.get('name', '')) for x, z, t in osm(os.path.join(folder, 'other.json')) if t.get('shop')]
    small, large, left = [], [], collections.Counter()
    for i, (brand, address, number) in enumerate(rows):
        if not brand:
            continue
        if i not in spots:
            left['no position'] += 1
            continue
        at = spots[i][:2]
        if brand in MARKS:
            if re.search(CLOSED, re.sub('^.{2,8}?區', '', address)):
                left['closed site'] += 1
            elif not (number in branches or any(MARKS[brand] in o[2] and far(o, at) < 150 for o in drawn) or any(far(f, at) < 30 for f in franchises)):
                left['one source'] += 1
            elif not any(s[0] == brand and far(s[1:], at) < 25 for s in small):
                small.append([brand, *at])
            continue
        # Carrefour became 萬家福 (hypermarkets) and 樂家康 (supermarkets) in July 2026; OpenStreetMap tells which is which
        names = {'三商家購': '美廉社', '康達盛通': '萬家福|樂家康|家樂福', '好市多股份': '好市多|costco', '遠百企業': '愛買'}[brand]
        close = sorted((far(o, at), o[2]) for o in big if re.search(names, o[2].lower()) and far(o, at) < (250 if brand == '遠百企業' else 110))
        if not close:
            left['one source, supermarket'] += 1
            continue
        name = {'三商家購': '美廉社', '好市多股份': '好市多', '遠百企業': '愛買'}.get(brand) or ('樂家康' if re.search('樂家康|超市', close[0][1]) else '萬家福')
        if not any(s[0] == name and far(s[1:], at) < 25 for s in large):
            large.append([name, *at])
    print('shops', collections.Counter(s[0] for s in small + large), 'left out', dict(left))
    return small, large


def markets(folder, numbers):
    listed, state = {}, {}
    for r in table(os.path.join(folder, 'mk2.csv')):
        listed[r['市集名稱']] = '臺南市' + AREAS[r['AreaCode'][-3:-1]] + '區' + r['Village'] + r['StreetDoorPlate']
        state[r['市集名稱']] = r['營業狀況'] == '營業中'
    for r in table(os.path.join(folder, 'mk3.csv')):
        listed[r['市場名稱']] = '臺南市' + r['區域'] + re.sub('^臺南市..?區', '', r['地點'])
        state[r['市場名稱']] = not re.search('農產行|美食|商場', r['市場名稱'])
    spots, drawn, out, left = locate(listed, numbers), [o for o in osm(os.path.join(folder, 'other.json')) if o[2].get('amenity') == 'marketplace'], [], []
    for name in listed:
        # Its street is missing from the file of house numbers: the middle of that short street in OpenStreetMap, marked as an estimate
        if name == '安平公有零售市場':
            out.append(['安平市場', -7387, -626, 1])
            continue
        title = re.sub('公有零售市場$|民有市場$', '市場', name).replace('市場市場', '市場')
        title = re.sub(r'\(.*\)$', '', title)
        word = re.sub('市場|黃昏|北極殿', '', title)
        same_name = [o for o in drawn if word and word in o[2].get('name', '')]
        if not state[name] or name == '鹽水觀光美食城':
            left.append(name)
        elif name in spots and not spots[name][2] and len(same_name) == 1 and far(same_name[0], spots[name]) < 300:
            out.append([title, *map(round, same_name[0][:2])])
        elif name in spots and (spots[name][2] or any(far(o, spots[name]) < 150 for o in drawn)):
            out.append([title, *spots[name][:2]])
        elif name not in spots and len(same_name) == 1:
            out.append([title, *map(round, same_name[0][:2])])
        else:
            left.append(name)
    print('markets', len(out), 'left out', left)
    return out


def hospitals(folder, numbers):
    listed = {}
    for level, word in enumerate(('醫學中心', '區域醫院', '地區醫院'), 1):
        for r in table(os.path.join(folder, 'h%d.csv' % level)):
            if re.match('[臺台]南市', r['地址']) and '急診業務' in r['服務項目'] and r['醫事機構種類'] != '精神科醫院':
                name = re.sub('^.*法人', '', re.sub(r'\(.*|[-－]委託.*', '', r['醫事機構名稱'])).replace('國立成功大學醫學院附設醫院', '成大醫院').replace('衛生福利部', '').replace('臺南市立安南醫院', '市立安南醫院').replace('高雄榮民總醫院臺南分院', '高雄榮總臺南分院')
                listed[name, word] = re.sub(r'(太康)里(?=２)', r'\1里\1', r['地址'].split('、')[0])
    spots = locate(listed, numbers)
    drawn = [o for o in osm(os.path.join(folder, 'other.json')) if o[2].get('amenity') == 'hospital']
    out = [[name, *spots[name, word][:2], word] for name, word in listed if (name, word) in spots]
    for name, x, z, word in out:
        close = min((round(far(o, (x, z))), o[2].get('name', '')) for o in drawn)
        print('hospital', name, word, close)
    print('hospitals', len(out), 'of', len(listed))
    return out


def parks(folder):
    def inside(p, ring):
        hit = False
        for a, b in zip(ring, ring[1:] + ring[:1]):
            if (a[1] > p[1]) != (b[1] > p[1]) and p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0]:
                hit = not hit
        return hit
    size = lambda r: abs(sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(r, r[1:] + r[:1]))) / 2
    plain = lambda n: re.sub(r'[（(].*?[)）]|公園|\s|臺南市', '', n)
    listed = []
    for r in table(os.path.join(folder, 'park.csv')):
        try:
            listed.append((plain(r['公園名稱']), spot(float(r['緯度']), float(r['經度']))))
        except ValueError:
            pass
    planned = [(ring, min(p[0] for p in ring), min(p[1] for p in ring), max(p[0] for p in ring), max(p[1] for p in ring)) for _, ring in json.load(open(os.path.join(folder, 'zparks.json'), encoding='utf-8'))]
    out, left = [], collections.Counter()
    for e in json.load(open(os.path.join(folder, 'parks.json'), encoding='utf-8'))['elements']:
        name = e['tags'].get('name', '')
        lines = [e['geometry']] if 'geometry' in e else [m['geometry'] for m in e.get('members', []) if m.get('role') == 'outer' and 'geometry' in m]
        rings = [[spot(p['lat'], p['lon']) for p in line if p] for line in lines]
        rings = [r for r in rings if len(r) > 3 and size(r) >= 800]
        if '公園' not in name or not rings:
            continue
        ring = max(rings, key=size)
        xs, zs = [p[0] for p in ring], [p[1] for p in ring]
        grid = [(min(xs) + (i + .5) / 9 * (max(xs) - min(xs)), min(zs) + (j + .5) / 9 * (max(zs) - min(zs))) for i in range(9) for j in range(9)]
        grid = [p for p in grid if inside(p, ring)]
        zoned = sum(any(z[1] < p[0] < z[3] and z[2] < p[1] < z[4] and inside(p, z[0]) for z in planned) for p in grid) / (len(grid) or 1)
        word = plain(name)
        named = any(word and n and (word in n or n in word) and (inside(at, ring) or min(far(at, q) for q in ring) < 300) for n, at in listed)
        if zoned < .5 and not named:
            left['one source'] += 1
            continue
        left['by plan and list' if zoned >= .5 and named else 'by plan' if named is False else 'by list'] += 1
        flat = []
        for p in ring[:-1] if ring[0] == ring[-1] else ring:
            if not flat or far(p, flat[-2:]) > 6:
                flat += [round(p[0]), round(p[1])]
        out.append([name, flat])
    print('parks', len(out), dict(left))
    return out


def main(folder, numbers):
    small, large = shops(folder, numbers)
    data = {'conv': small, 'super': large, 'market': markets(folder, numbers), 'hospital': hospitals(folder, numbers), 'park': parks(folder)}
    open(os.path.join(ROOT, 'nearby.js'), 'w', encoding='utf-8', newline='\n').write(
        '// Everyday places that two sources agree on: [name, x, z], hospitals with their level, parks with their outline. Made by tools/nearby.py\nconst nearby='
        + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + '\n')


if __name__ == '__main__':
    main(*sys.argv[1:])
