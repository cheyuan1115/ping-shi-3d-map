"""Makes lots/, the parcels (地號) behind the search box: python tools/lots.py <folder of this year's csv files> [folders of older years]

The files are the city's open data 宗地地號屬性資料, one per district with the centre of every parcel (2026: data.gov.tw/dataset/179440).
lots/index.json lists the sections of every district that is on the map, in parts; lots/<district>-<part>.json holds
section -> [numbers, positions, numbers gone since an older year, their positions]. Positions are whole metres as on the map, each as the step from the one before.
"""
import collections, csv, glob, json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, 'tools'))
from addresses import DISTRICTS
from stores import AREAS
PART = 500000


def read(folder, keys):
    """(district, section) -> number -> positions; one section name can stand for two offices' sections"""
    table = collections.defaultdict(lambda: collections.defaultdict(list))
    for file in glob.glob(os.path.join(folder, '*.csv')):
        with open(file, encoding='utf-8-sig', errors='replace', newline='') as f:
            for r in csv.DictReader(f):
                key, section, number = keys.get(r['區名'].strip()), r['地段名'].strip(), r['地號'].strip()
                if not key or not re.fullmatch(r'\d+(-\d+)?', number) or not section or '\ufffd' in section:
                    continue
                try:
                    x, z = round((float(r['經度']) - 120.2364) * 102470), round((22.995 - float(r['緯度'])) * 110750)
                except ValueError:
                    continue
                if abs(x) < 4e4 and abs(z) < 5e4:
                    table[key, section][number].append((x, z))
    return table


def pack(spots):
    names, steps, last = sorted(spots, key=lambda n: [int(v) for v in n.split('-')]), [], (0, 0)
    for n in names:
        x, z = spots[n]
        steps += [x - last[0], z - last[1]]
        last = x, z
    return [' '.join(names), steps]


def main(newest, *older):
    keys = {AREAS[code[3:5]] + '區': key for code, key in DISTRICTS.items()}
    now, twice = read(newest, keys), collections.Counter()
    past = [read(folder, keys) for folder in older]
    sections = collections.defaultdict(dict)
    for place in {*now, *(p for table in past for p in table)}:
        spots, gone = {}, {}
        for number, found in now.get(place, {}).items():
            if max(abs(a - b) for axis in zip(*found) for a in axis for b in axis) > 60:
                twice[place] += 1       # two parcels of one name: neither can be told apart
                continue
            spots[number] = found[0]
        for table in past:
            for number, found in table.get(place, {}).items():
                if number not in now.get(place, {}) and len(found) == 1:
                    gone.setdefault(number, found[0])
        sections[place[0]][place[1]] = pack(spots) + (pack(gone) if gone else [])
    out = os.path.join(ROOT, 'lots')
    os.makedirs(out, exist_ok=True)
    for old in glob.glob(os.path.join(out, '*.json')):
        os.remove(old)
    dump = lambda name, data: open(os.path.join(out, name), 'w', encoding='utf-8', newline='\n').write(json.dumps(data, ensure_ascii=False, separators=(',', ':')))
    index = {}
    for key, table in sorted(sections.items()):
        parts, part, size = [], {}, 0
        for section in sorted(table):
            weight = len(json.dumps(table[section], separators=(',', ':')))
            if part and size + weight > PART:
                parts.append(part)
                part, size = {}, 0
            part[section] = table[section]
            size += weight
        parts.append(part)
        index[key] = [list(p) for p in parts]
        for i, p in enumerate(parts):
            dump(f'{key}-{i}.json', p)
    dump('index.json', index)
    count = lambda k: sum(len(v[k].split()) for t in sections.values() for v in t.values() if len(v) > k and v[k])
    print('sections', sum(map(len, sections.values())), 'parcels', count(0), 'gone', count(2), 'ambiguous', sum(twice.values()), twice.most_common(5))
    print('districts', {k: sum(len(v[0].split()) for v in t.values()) for k, t in sections.items()})


if __name__ == '__main__':
    main(*sys.argv[1:])
