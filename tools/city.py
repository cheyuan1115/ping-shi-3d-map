"""Group registered sales of whole Tainan districts into communities for city.html.

data/city/raw holds one compressed file of raw rows per release or season, so a new release only adds a file.
data/city/address.json.gz holds the city's official house-number coordinates in local metres,
register.json.gz the city's register of building management committees joined to its occupancy permits,
places.json hand-placed presale projects: [x, z], or [x, z, 查得門牌 or 查得路口, page that states it].
"""
import collections, csv, datetime, glob, gzip, hashlib, io, json, math, os, re, statistics, subprocess, sys
import update_prices as base

HERE = os.path.join(base.ROOT, 'data', 'city')
DISTRICTS = {'東區': 'east', '中西區': 'west', '北區': 'north', '安南區': 'annan'}
FIELDS = ['檔別', '鄉鎮市區', '交易標的', '土地位置建物門牌', '土地移轉總面積平方公尺', '交易年月日', '移轉層次', '總樓層數', '建物型態', '建築完成年月',
          '建物移轉總面積平方公尺', '總價元', '單價元平方公尺', '車位移轉總面積平方公尺', '車位總價元', '建物現況格局-房', '備註', '編號', '建案名稱', '棟及號', '解約情形']
# Sales signed before this month go to a second file that the page loads only when asked
SPLIT = 202101
SPECIAL = re.compile('親友|親屬|員工|特殊關係|共有人|二親等|持分')


def raw_rows(text, kind):
    for row in csv.DictReader(io.StringIO(text)):
        if row['鄉鎮市區'] in DISTRICTS and '建物' in row['交易標的']:
            yield [kind] + [(row.get(f) or '').strip() for f in FIELDS[1:]]


def write_raw(source, rows):
    os.makedirs(os.path.join(HERE, 'raw'), exist_ok=True)
    text = io.StringIO()
    writer = csv.writer(text, lineterminator='\n')
    writer.writerow(FIELDS)
    writer.writerows(rows)
    with open(os.path.join(HERE, 'raw', source + '.csv.gz'), 'wb') as f:
        f.write(gzip.compress(text.getvalue().encode('utf-8'), 9, mtime=0))


def read_raw():
    rows = []
    for path in sorted(glob.glob(os.path.join(HERE, 'raw', '*.csv.gz'))):
        with gzip.open(path, 'rt', encoding='utf-8', newline='') as f:
            rows += csv.DictReader(f)
    # The ministry's files lose rare characters
    for row in rows:
        for field in ('建案名稱', '土地位置建物門牌'):
            if '?' in row[field]:
                row[field] = row[field].replace('國城?實', '國城寳實').replace('?田', '塩田')
                for broken, whole in (('南科?揚', '南科悅揚'), ('良勳森?', '良勳森悅'), ('?讀耶魯', '悅讀耶魯')):
                    row[field] = row[field].replace(broken, whole)
                row[field] = row[field].replace('?', '□')
        row['建案名稱'] = row['建案名稱'].replace('悦讀耶魯', '悅讀耶魯')
    return rows


def short(row):
    text = row['土地位置建物門牌'].translate(base.NARROW).replace(' ', '')
    text = re.sub('^(臺南市|台南市)?(%s)?' % row['鄉鎮市區'], '', text)
    text = re.sub('^[^路街巷道段]{1,3}里(\\d+鄰)?', '', text)
    text = re.sub('[一二三四五六七八九十]+(?=段)', lambda m: str(base.floor_number(m[0])), text)
    found = re.search(r'^(.*?)(\d+)(?:之(\d+)號|號之(\d+)|號)', text)
    return found[1] + found[2] + ''.join('-' + x for x in found.groups()[2:] if x) if found else text


def storeys(row):
    text = row['總樓層數']
    return int(text) if text.isdigit() else base.floor_number(text) or 0


def kind_of(row):
    kind = row['建物型態'].split('(')[0]
    if kind == '套房':
        kind = '住宅大樓' if storeys(row) > 10 else '華廈' if storeys(row) > 5 else '公寓'
    return kind


def locate(address, table):
    return table.get(address) or table.get(re.sub(r'-\d+$', '', address))


def month_of(row):
    date = row['交易年月日'].zfill(7)
    return int(date[:3]) * 100 + 191100 + int(date[3:5] or 0)


def record(row):
    """unit, floor, month, price per ping, building area, land area, total, rooms, reason"""
    house = row['建物型態'].startswith('透天')
    number = lambda f: float(row[f] or 0)
    area = (number('建物移轉總面積平方公尺') - number('車位移轉總面積平方公尺')) / 3.305785
    total = round(int(row['總價元'] or 0) / 1e4)
    floor = 0 if house else base.floor_number(row['移轉層次']) or 0
    reason = ('解約' if row['解約情形'] else '日期異常' if month_of(row) < 200901 else '特殊關係' if SPECIAL.search(row['備註']) else '資料不全' if area <= 0 or total <= 0
              else '非整戶' if house and (total < 300 or area < 12) else '一樓或店面' if not house and floor == 1
              else '資料不全' if not house and (not floor or not number('單價元平方公尺')) else '')
    text = row['土地位置建物門牌'].translate(base.NARROW).replace(' ', '')
    unit = row['棟及號'] or (short(row) if house else re.sub('[%s十]+' % base.DIGITS, lambda m: str(base.floor_number(m[0]) or m[0]), re.sub('^.*?號', '', text)))
    return [unit, floor, month_of(row), round(number('單價元平方公尺') * 3.305785 / 1e4, 1), round(area, 1),
            round(number('土地移轉總面積平方公尺') / 3.305785, 1) if house else 0, total, int(row['建物現況格局-房'] or 0), reason]


def clusters(items, reach):
    """Single-link groups of (x, z, row) that lie within reach metres"""
    grid = collections.defaultdict(list)
    for i, (x, z, *_) in enumerate(items):
        grid[int(x // reach), int(z // reach)].append(i)
    left = set(range(len(items)))
    while left:
        group, stack = [], [left.pop()]
        while stack:
            i = stack.pop()
            group.append(items[i])
            x, z = items[i][:2]
            for a in (-1, 0, 1):
                for b in (-1, 0, 1):
                    for j in grid[int(x // reach) + a, int(z // reach) + b]:
                        if j in left and math.hypot(items[j][0] - x, items[j][1] - z) <= reach:
                            left.discard(j)
                            stack.append(j)
        yield group


def mode(values):
    return collections.Counter(values).most_common(1)[0][0]


def spot(text, table, streets):
    """Position of a presale address: a number, 'opposite' or 'beside' a number, or a street corner"""
    text = re.sub('[一二三四五六七八九十]+(?=段)', lambda m: str(base.floor_number(m[0])), text.translate(base.NARROW).replace(' ', ''))
    found = re.match(r'(.*?\D)(\d+)號?', text)
    if found:
        place = locate(found[1] + found[2], table)
        if place:
            return place[:2], '門牌'
        # The nearest existing number on the same side of the street, for sites whose number is not issued yet
        side = [(abs(int(k[len(found[1]):]) - int(found[2])), k) for k in table if k.startswith(found[1]) and k[len(found[1]):].isdigit() and (int(k[len(found[1]):]) - int(found[2])) % 2 == 0]
        if side and min(side)[0] <= 20:
            return table[min(side)[1]][:2], '路段'
    names = [n for n in streets if n in text]
    names = [n for n in names if not any(n != m and n in m for m in names)]
    for a in range(len(names)):
        for b in range(a + 1, len(names)):
            gap, p, q = min(((math.dist(p, q), p, q) for p in streets[names[a]] for q in streets[names[b]]), default=(999, 0, 0))
            if gap < 130:
                return [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], '路口'
    lane = re.match(r'\D+(?:\d段)?\d+巷', text)
    near = [v for k, v in table.items() if lane and k.startswith(lane[0])] or (streets[names[0]] if len(names) == 1 else [])
    if near:
        xs, zs = sorted(v[0] for v in near), sorted(v[1] for v in near)
        if xs[-1] - xs[0] < 400 and zs[-1] - zs[0] < 400:
            return [xs[len(xs) // 2], zs[len(zs) // 2]], '路段'
    return None, ''


def label(addresses):
    """'裕永路 7、9 號' style name from the house numbers seen"""
    parts = collections.defaultdict(set)
    for a in addresses:
        found = re.match(r'(.*?)(\d+)(-\d+)?$', a)
        if found:
            parts[found[1]].add(int(found[2]))
    if not parts:
        return addresses[0]
    street, numbers = max(parts.items(), key=lambda p: len(p[1]))
    low, high = min(numbers), max(numbers)
    return '%s %s 號' % (street, low if low == high else '%d～%d' % (low, high))


def build(rows, addresses, register=(), places={}):
    seen, output, history, notes = set(), {}, {}, {}
    unique = []
    for row in rows:
        key = row['檔別'], row['編號']
        # One sale is sometimes registered twice under two serial numbers
        twin = tuple(row[f] for f in ('鄉鎮市區', '土地位置建物門牌', '交易年月日', '總價元', '建物移轉總面積平方公尺')) if row['檔別'] == 'a' else key
        if key not in seen and twin not in seen:
            seen.update((key, twin))
            unique.append(row)
    for district, slug in DISTRICTS.items():
        table = addresses[district]
        done = [r for r in unique if r['鄉鎮市區'] == district and r['檔別'] == 'a']
        # Presale rows before 2018 carry no project name, so they cannot be grouped
        presale = [r for r in unique if r['鄉鎮市區'] == district and r['檔別'] == 'b' and (r['建案名稱'] or month_of(r) >= SPLIT)]
        placed, lost = collections.defaultdict(list), 0
        for r in done:
            place = locate(short(r), table)
            if not place:
                lost += 1
                continue
            house = r['建物型態'].startswith('透天')
            stem = r['建築完成年月'].zfill(7) if r['建築完成年月'] else 'none' + re.sub(r'-\d+$', '', short(r))
            placed[house, stem].append((place[0], place[1], r))
        named = {}
        for r in presale:
            if r['建案名稱']:
                named.setdefault((r['交易年月日'], r['總價元']), r['建案名稱'])
        found, rest = [], []
        for (house, stem), items in placed.items():
            for group in clusters(items, 40 if house else 60):
                homes = {short(r) if house else short(r) + re.sub('^.*?號', '', record(r)[0]) for *_, r in group}
                if len(homes) < 3 or house and stem.startswith('none'):
                    rest += group
                    continue
                names = collections.Counter(named[k] for *_, r in group for k in [(r['交易年月日'], r['總價元'])] if k in named)
                found.append([house, stem, group, homes, names])
        # Every official door of each apartment building, sold or not, by shared position
        spots, taken = collections.defaultdict(list), collections.Counter()
        for a, (x, z, *_) in table.items():
            spots[x, z].append(a)
        doors = []
        for house, stem, group, *_ in found:
            own = set() if house else {a for *_, r in group for a in [short(r), re.sub(r'-\d+$', '', short(r))] if a in table}
            doors.append(own)
            taken.update(own)
        for (house, stem, group, *_), own in zip(found, doors):
            if house:
                continue
            more = set()
            for x, z in {tuple(table[a][:2]) for a in own}:
                more.update(a for a in spots[x, z] if not taken[a])
            own |= more
            taken.update(more)
        # A presale project belongs to the cluster that repeats most of its contracts
        owner = {}
        for i, (*_, names) in enumerate(found):
            for name, count in names.items():
                if count >= 2 and count > owner.get(name, (0, 0))[0]:
                    owner[name] = count, i
        title = {}
        for name, (count, i) in owner.items():
            if count > title.get(i, (0, ''))[0]:
                title[i] = count, name
        projects = collections.defaultdict(list)
        for r in presale:
            projects[r['建案名稱'] or r['土地位置建物門牌']].append(r)
        streets = collections.defaultdict(list)
        for a, (x, z, *_) in table.items():
            s = re.match(r'\D+?(?:路|街|大道)(?:\d段)?', a)
            if s:
                streets[s[0]].append((x, z))
        communities, used, points = [], set(), {}
        for i, (house, stem, group, homes, _) in enumerate(found):
            records = [record(r) for *_, r in group]
            numbers = [re.search(r'\d+(?:-\d+)?$', short(r)) for *_, r in group]
            if not house and len({d[0] for d in numbers if d}) > 1:
                for entry, door in zip(records, numbers):
                    if door:
                        entry[0] = '%s號%s' % (door[0], entry[0])
            name = title.get(i, (0, ''))[1]
            if name:
                used.add(name)
                # The completed file repeats most presale contracts: same price and date, or one of them on the same floor
                level = lambda r: '' if house else r['移轉層次']
                have = {(r['交易年月日'], r['總價元']) for *_, r in group}
                near = {(level(r), v) for *_, r in group for v in (r['交易年月日'], r['總價元'])}
                for r in projects[name]:
                    if (r['交易年月日'], r['總價元']) not in have and not {(level(r), r['交易年月日']), (level(r), r['總價元'])} & near:
                        records.append(record(r))
            kind = '透天' if house else mode([kind_of(r) for *_, r in group])
            floors = mode([storeys(r) for *_, r in group])
            communities.append([name or label(sorted({short(r) for *_, r in group})), 1 if name else 0, kind, round(statistics.median(x for x, *_ in group)),
                                round(statistics.median(z for _, z, _ in group)), floors, int(stem[:3]) + 1911 if stem[:3].isdigit() else 0, len(homes),
                                sorted(records, key=lambda r: r[2]), []])
            points[len(communities) - 1] = sorted({(round(x), round(z)) for x, z, _ in group})[:60]
        # Official register of building management committees: names, storeys and households
        index = collections.defaultdict(list)
        for i, (house, stem, group, homes, _) in enumerate(found):
            for x, z, a in {(x, z, short(r)) for x, z, r in group} | {(*table[a][:2], a) for a in doors[i]}:
                index[int(x // 40), int(z // 40)].append((x, z, i, a))
        matched, spare = collections.defaultdict(list), []
        for entry in register:
            if entry[1] != district:
                continue
            address = short({'土地位置建物門牌': entry[2] if '號' in entry[2] else re.sub(r'(\d)$', r'\1號', entry[2]), '鄉鎮市區': district})
            place = locate(address, table)
            if not place:
                continue
            best = None
            for a in (-1, 0, 1):
                for b in (-1, 0, 1):
                    for x, z, i, own in index[int(place[0] // 40) + a, int(place[1] // 40) + b]:
                        gap = math.hypot(x - place[0], z - place[1])
                        same = own == address or re.sub(r'-\d+$', '', own) == re.sub(r'-\d+$', '', address)
                        # A neighbour counts only when its occupancy permit dates from the completion year
                        year = re.match(r'\D*0*(\d{2,3})', entry[8])
                        apart = abs(int(year[1]) + 1911 - communities[i][6]) if year and communities[i][6] else None
                        if (same and (apart is None or apart <= 2) or gap <= 32 and apart is not None and apart <= 1) and abs(communities[i][5] - entry[3]) <= (2 if same else 0):
                            score = (0 if same else 1, gap)
                            if best is None or score < best[0]:
                                best = score, i
            if best:
                matched[best[1]].append((best[0], entry))
            else:
                spare.append((place, entry))
        for i, entries in matched.items():
            entries.sort(key=lambda e: (e[0], -e[1][5]))
            c, first = communities[i], entries[0][1]
            names = list(dict.fromkeys(e[1][0].replace('?', '□') for e in entries))
            c[9:] = [names[:12], first[5] if len(names) == 1 else 0, first[6], first[7], first[8]]
            if not c[1]:
                c[0], c[1] = names[0], 4
        have = {n for c in communities for n in c[9]}
        for place, entry in spare:
            if entry[0] in have or entry[3] < 3:
                continue
            have.add(entry[0])
            communities.append([entry[0].replace('?', '□'), 5, '社區', place[0], place[1], entry[3], 0, 0, [], [entry[0]], *entry[5:]])
        missing = []
        for name, group in projects.items():
            if name in used or len(group) < 2:
                continue
            place, how = None, ''
            for text in dict.fromkeys(re.sub('^(臺南市|台南市)?(%s)?' % district, '', r['土地位置建物門牌'].replace(' ', '')) for r in group):
                place, how = spot(text, table, streets)
                if place:
                    break
            if name in places:
                place, how = places[name][:2], places[name][2] if len(places[name]) > 2 else '人工'
            house = mode([r['建物型態'][:2] for r in group]) == '透天'
            gone = {(r['移轉層次'], r['棟及號'], r['交易年月日'], r['總價元']) for r in group if r['解約情形']}
            records = sorted((record(r) for r in group if r['解約情形'] or (r['移轉層次'], r['棟及號'], r['交易年月日'], r['總價元']) not in gone), key=lambda r: r[2])
            entry = [name, {'門牌': 2, '人工': 6, '查得門牌': 7, '查得路口': 8, '路口': 3, '路段': 3}.get(how, 0), '預售透天' if house else '預售大樓' if storeys(group[0]) > 10 else '預售華廈',
                     round(place[0]) if place else None, round(place[1]) if place else None, mode([storeys(r) for r in group]), 0,
                     len({(r['棟及號'], r['移轉層次']) for r in group if not r['解約情形']}), records, []]
            (communities if place else missing).append(entry)
        single = [[round(x), round(z), short(r), kind_of(r).replace('透天厝', '透天'), int(r['建築完成年月'].zfill(7)[:3]) + 1911 if r['建築完成年月'] else 0, *record(r)[1:]] for x, z, r in rest]
        keys = 'name source kind x z floors year homes sales official households height site permit'.split()
        pack = lambda c, i=None: {k: v for k, v in zip(keys, c) if v or k in ('x', 'z', 'source', 'sales')} | ({'points': points[i]} if len(points.get(i, ())) > 1 else {})
        communities = [pack(c, i) for i, c in enumerate(communities)]
        for c, own in zip(communities, doors):
            if own:
                c['total'] = sum(table[a][2] for a in own)
        for c in communities:
            if c['source'] in (7, 8):
                c['link'] = places[c['name']][3]
        missing = [pack(c) for c in missing]
        old = {}
        for i, c in enumerate(communities + missing):
            past = [r for r in c['sales'] if r[2] < SPLIT]
            c['sales'] = [r for r in c['sales'] if r[2] >= SPLIT]
            if past:
                c['old'] = sum(not r[8] for r in past)
                old[i] = past
        output[slug] = {'district': district, 'communities': communities, 'unplaced': missing, 'singles': [s for s in single if s[6] >= SPLIT]}
        history[slug] = {'sales': old, 'singles': [s for s in single if s[6] < SPLIT]}
        notes[district] = dict(completed=len(done), notfound=lost, communities=len(communities), named=sum(c['source'] > 0 for c in communities), registered=len(matched), extra=sum(c['source'] == 5 for c in communities),
                               houses=sum('透天' in c['kind'] for c in communities), grouped=len(done) - lost - len(rest), presale=len(presale), unplaced=len(missing))
    return output, history, notes


def refresh():
    """Add new releases; replace a quarter's releases once its season file is complete. Returns the latest registration date."""
    raw = os.path.join(HERE, 'raw')
    have = {f.split('.')[0] for f in os.listdir(raw)}
    page = base.fetch('DownloadHistory_ajax_list').decode('utf-8', 'replace')
    paths = ['DownloadHistory?type=history&fileName=' + d for d in sorted(set(re.findall(r"""['"](20\d{6})['"]""", page)))]
    paths.append('Download?type=zip&fileName=lvr_landcsv.zip')
    latest = ''
    for path in paths:
        archive = base.opened(base.fetch(path))
        if not archive:
            continue
        end = base.release_end(archive)
        source = end.strftime('%Y%m%d')
        latest = max(latest, source)
        if source in have or base.quarter_of(end) in have:
            continue
        rows = [r for kind in 'ab' for r in raw_rows(archive.read('d_lvr_land_%s.csv' % kind).decode('utf-8-sig', 'replace'), kind)]
        write_raw(source, rows)
        have.add(source)
        print('city: added', source, len(rows))
    waiting = collections.defaultdict(list)
    for source in have:
        if 'S' not in source:
            waiting[base.quarter_of(datetime.datetime.strptime(source, '%Y%m%d').date())].append(source)
    for season, sources in waiting.items():
        rows = []
        try:
            for kind in 'ab':
                text = base.fetch('DownloadSeason?season=%s&fileName=d_lvr_land_%s.csv' % (season, kind)).decode('utf-8-sig', 'replace')
                if '鄉鎮市區' not in text[:200]:
                    raise ValueError
                rows += raw_rows(text, kind)
        except (subprocess.CalledProcessError, ValueError):
            continue
        before = sum(len(gzip.open(os.path.join(raw, s + '.csv.gz'), 'rt', encoding='utf-8').readlines()) - 1 for s in sources)
        if len(rows) < before * .95:
            continue
        write_raw(season, rows)
        for s in sources:
            os.remove(os.path.join(raw, s + '.csv.gz'))
        print('city: season', season, 'replaced', before, 'rows with', len(rows))
    return latest


def main():
    load = lambda name: json.load(gzip.open(os.path.join(HERE, name), 'rt', encoding='utf-8'))
    folder = os.path.join(base.ROOT, 'city')
    os.makedirs(folder, exist_ok=True)
    before, through = {}, ''
    for slug in DISTRICTS.values():
        path = os.path.join(folder, slug + '.json')
        if os.path.exists(path):
            with open(path, encoding='utf-8') as f:
                data = json.load(f)
            before[slug] = data.get('rows', 0)
            through = max(through, data['through'])
    if '--offline' not in sys.argv:
        through = max(through, refresh())
    if not through:
        through = max(os.path.basename(p)[:8] for p in glob.glob(os.path.join(HERE, 'raw', '20*.gz')))
    with open(os.path.join(HERE, 'places.json'), encoding='utf-8') as f:
        places = json.load(f)
    output, history, notes = build(read_raw(), load('address.json.gz'), load('register.json.gz'), places)
    for slug, data in output.items():
        past = history[slug]
        count = data['rows'] = (sum(len(c['sales']) for c in data['communities'] + data['unplaced']) + len(data['singles'])
                                + sum(map(len, past['sales'].values())) + len(past['singles']))
        if count < before.get(slug, 0) * .98:
            raise SystemExit('city %s dropped from %d to %d; nothing written' % (slug, before[slug], count))
    for slug, data in output.items():
        # The stamp tells the page that both files come from the same run
        text = json.dumps(history[slug], ensure_ascii=False, separators=(',', ':'))
        stamp = hashlib.md5((text + json.dumps(data, ensure_ascii=False)).encode()).hexdigest()[:8]
        for name, content in ((slug, {'through': through, 'stamp': stamp} | data), (slug + '-old', {'stamp': stamp} | history[slug])):
            with open(os.path.join(folder, name + '.json'), 'w', encoding='utf-8', newline='\n') as f:
                json.dump(content, f, ensure_ascii=False, separators=(',', ':'))
    lines = ['%s：社區 %d 處（有案名 %d），成屋成交 %d 筆、預售 %d 筆' % (d, n['communities'], n['named'], n['completed'], n['presale']) for d, n in notes.items()]
    print('\n'.join(['全區資料至 ' + through] + lines))
    if os.environ.get('GITHUB_STEP_SUMMARY'):
        with open(os.environ['GITHUB_STEP_SUMMARY'], 'a', encoding='utf-8') as f:
            f.write('\n'.join('- ' + x for x in lines) + '\n')


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    main()
