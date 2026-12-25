"""Sales that belong to no project and no residential block: land, single parking spaces,
buildings on industrial, farm or public land, and addresses that cannot be matched.

data/spots.json.gz gives the zone (its number in the page) of every door number and parcel of the
finished districts. data/plots.csv keeps the raw rows filed since 2021; update_prices.py calls this file.
plots-old.js (filed 2012 to 2020) does not change and is not written here.
"""
import bisect, collections, csv, functools, gzip, json, os, re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
STORE = os.path.join(ROOT, 'data', 'plots.csv')
SPOTS = os.path.join(ROOT, 'data', 'spots.json.gz')
FIELDS = ['編號', '鄉鎮市區', '交易標的', '土地位置建物門牌', '交易年月日', '交易筆棟數', '建物型態', '土地移轉總面積平方公尺', '建物移轉總面積平方公尺',
          '車位移轉總面積平方公尺', '總價元', '單價元平方公尺', '備註', '建案名稱', '棟及號', '移轉層次', '解約情形', '來源', '檔別']
WIDE = str.maketrans('０１２３４５６７８９－　', '0123456789- ')


@functools.lru_cache(None)
def spots():
    with gzip.open(SPOTS, 'rt', encoding='utf-8') as f:
        data = json.load(f)
    unpack = lambda groups: {n: int(zone) for zone, numbers in groups.items() for n in numbers.split()}
    doors = {tuple(k.split('|')): unpack(v) for k, v in data['doors'].items()}
    parcels = {tuple(k.split('|')): unpack(v) for k, v in data['parcels'].items()}
    owners = collections.defaultdict(set)
    for district, section in parcels:
        owners[section].add(district)
    return data['districts'], doors, parcels, owners


@functools.lru_cache(None)
def numbered(kind, key):
    """Zones by leading number, for the neighbours of a number that no longer exists"""
    table = collections.defaultdict(list)
    for number, zone in spots()[1 if kind == 'door' else 2][key].items():
        lead = re.match(r'\d+', number)
        if lead:
            table[int(lead[0])].append(zone)
    return sorted(table), table


def beside(kind, key, number, reach):
    keys, table = numbered(kind, key)
    if number in table:
        return collections.Counter(table[number]).most_common(1)[0][0]
    i = bisect.bisect(keys, number)
    near = [k for k in keys[max(0, i - 1):i + 1] if abs(k - number) <= reach]
    return collections.Counter(table[min(near, key=lambda k: abs(k - number))]).most_common(1)[0][0] if near else None


def parcel(district, text):
    """(zone, 0 for the parcel itself or 1 for its neighbour) or None"""
    text = text.translate(WIDE).replace(' ', '').replace('9ab7豬厝', '\ueac2豬厝')
    found = re.search(r'(?:.*[市區])?([^市區]+?段(?:[^\d地]*小段)?)(\d+(?:-\d+)?)地號', text)
    if not found:
        return None
    _, _, parcels, owners = spots()
    section, number = found[1], '-'.join(str(int(n)) for n in re.sub('-0+$', '', found[2]).split('-'))
    if (district, section) not in parcels:
        if len(owners.get(section, ())) != 1:
            return None
        district = next(iter(owners[section]))
    zone = parcels[district, section].get(number)
    if zone is not None:
        return zone, 0
    zone = beside('parcel', (district, section), int(number.split('-')[0]), 6)
    return None if zone is None else (zone, 1)


def door(district, text, short_address, ordinal):
    text = re.sub('(?:[臺台]南市)?%s(?=.*%s)' % (district, district), '', text.translate(WIDE).replace(' ', ''))
    text = '臺南市' + district + re.sub('^(?:[臺台]南市)?(?:%s)?' % district, '', text).replace('\uedd6', '緯').replace('臺江大道', '台江大道').replace('体育', '體育').replace('路東里', '')
    # Several numbers in one sale: the first one places it
    text = re.sub(r'(\d+(?:之\d+)?)號?[、，,及~～][0-9之、，,及~～號]*號', r'\1號', text)
    key = re.sub(r'^([^路街巷段號0-9]{2,3})(\d{1,2})(街|路)', lambda m: m[1] + ordinal(int(m[2])) + m[3], short_address(text))
    key = re.sub('^[^路街巷段號]{1,3}里(?=[^路街巷段號]+[路街])', '', key)
    found = re.match(r'(.*\D)(\d+)(-\d+)?$', key)
    if not found:
        return None
    lane = spots()[1].get((district, found[1]))
    if not lane:
        return None
    for number in (found[2] + (found[3] or ''), found[2]):
        if number in lane:
            return lane[number], 0
    zone = beside('door', (district, found[1]), int(found[2]), 8)
    return None if zone is None else (zone, 1)


def attached(row, prices):
    """Already on the map as part of a project or a block"""
    if row['檔別'] == 'b':
        return bool(prices.presale_of(row))
    return '建物' in row['交易標的'] and bool(prices.community_of(row) or prices.block_of(row) is not None)


def pick(text, kind, source, prices):
    """Rows of one file that belong here"""
    for row in csv.DictReader(text.splitlines()):
        district = row['鄉鎮市區']
        if district not in spots()[0]:
            continue
        row['檔別'], row['來源'] = kind, source
        address = row['土地位置建物門牌']
        if '地號' not in address and district not in address:
            row['土地位置建物門牌'] = '臺南市' + district + re.sub('^[臺台]南市', '', address)
        row = {k: v.strip() for k, v in row.items() if isinstance(v, str)}
        if not attached(row, prices):
            yield {f: row.get(f, '') for f in FIELDS}


def number(row, field):
    try:
        return float(row[field] or 0)
    except ValueError:
        return 0


def line(row, near):
    land = row['交易標的'] == '土地'
    parking = row['交易標的'] == '車位'
    ground = number(row, '土地移轉總面積平方公尺') / 3.305785
    area = (number(row, '建物移轉總面積平方公尺') - number(row, '車位移轉總面積平方公尺')) / 3.305785
    total = number(row, '總價元') / 1e4
    text = re.sub('^(?:[臺台]南市)?(?:%s)*' % row['鄉鎮市區'], '', row['土地位置建物門牌'].translate(WIDE)).strip()
    text = '' if text == 'null' else text
    if row['檔別'] == 'b':
        text = ' '.join(x for x in (row['建案名稱'], text, row['棟及號'], row['移轉層次']) if x)
    count = re.search(r'土地(\d+)', row['交易筆棟數'])
    if land and count and int(count[1]) > 1:
        text += ' 等 %s 筆' % count[1]
    kind = '土地' if land else '車位' if parking else ('預售 ' if row['檔別'] == 'b' else '') + row['建物型態'].split('(')[0].replace('透天厝', '透天')
    note = row['備註']
    reason = ('解約' if row['解約情形'] else '特殊關係' if re.search('親友|員工|特殊關係|共有人', note) else '協議價購' if re.search('協議價購|徵收', note)
              else '公設用地' if land and re.search('公共設施保留地|道路用地', note) else '面積過小' if land and ground < 3 else '')
    unit = total / ground if land and ground else 0 if parking else number(row, '單價元平方公尺') * 3.305785 / 1e4
    date = row['交易年月日'].zfill(7)
    return [text or '（沒有登錄地址）', int(date[:3]) * 100 + 191100 + int(date[3:5]), kind, round(unit, 1), round(area, 1), round(ground, 1), round(total), reason, near]


def build(rows, prices):
    table, loose, seen = collections.defaultdict(list), collections.defaultdict(list), set()
    for row in rows:
        key = row['編號'], row['檔別']
        if not row['編號'] or key in seen or attached({'建築完成年月': '', **row}, prices):
            continue
        seen.add(key)
        text, district = row['土地位置建物門牌'], row['鄉鎮市區']
        place = parcel(district, text) if '地號' in text else door(district, text, prices.short_address, prices.ordinal)
        entry = line(row, place[1] if place else 0)
        (table[place[0]] if place else loose[district]).append(entry)
    for found in [*table.values(), *loose.values()]:
        found.sort(key=lambda r: r[1])
    return table, loose


def script(names, table, loose, head):
    dump = lambda v: json.dumps(v, ensure_ascii=False, separators=(',', ':'))
    return ('// ' + head + '\n// Row: address or parcel, year and month, kind, price per ping (10,000 TWD; of the land for land), floor area (ping), land (ping), total (10,000 TWD),\n'
            '// reason when left out of the medians, 1 when placed next to its renumbered parcel or address\n'
            'const %s={\n' % names[0] + ',\n'.join(' %d:%s' % (z, dump(table[z])) for z in sorted(table)) + '\n}\n'
            '// Sales whose place is not known, by district\n'
            'const %s={\n' % names[1] + ',\n'.join(' %s:%s' % (dump(d), dump(loose[d])) for d in sorted(loose)) + '\n}\n')


def write(rows, prices):
    """plots.js and data/plots.csv; returns the number of sales with and without a place"""
    table, loose = build(rows, prices)
    placed, lost = sum(map(len, table.values())), sum(map(len, loose.values()))
    path = os.path.join(ROOT, 'plots.js')
    if os.path.exists(path):
        with open(path, encoding='utf-8') as f:
            before = f.read().count('],[')
        if placed + lost < before * .95:
            raise SystemExit('Land and other sales dropped from %d to %d; nothing written' % (before, placed + lost))
    with open(path, 'w', encoding='utf-8', newline='\n') as f:
        f.write(script(('plotSales', 'plotLoose'), table, loose, 'Written by tools/plots.py. Do not edit by hand.'))
    with open(STORE, 'w', encoding='utf-8', newline='') as f:
        writer = csv.DictWriter(f, FIELDS, lineterminator='\n')
        writer.writeheader()
        writer.writerows(rows)
    return placed, lost
