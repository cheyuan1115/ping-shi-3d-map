"""Common area, parking and management of each community, from the same files as the prices.

data/parts.csv holds what data/sales.csv leaves out, one line per sale: serial number, private floor area (main, annex and
balcony, square metres), kind of parking space, number of spaces, 1 when the building has a management organisation.
update_prices.py calls take() for every file it opens and without_parking() for the prices and facts() after its tables are built."""
import csv, io, os, re, statistics

STORE = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'data', 'parts.csv')
FIELDS = ['編號', '專有面積', '車位種類', '車位數', '管理組織']
KINDS = ['坡道平面', '坡道機械', '升降平面', '升降機械', '塔式車位', '一樓平面']


def amount(text):
    try:
        return float(text or 0)
    except ValueError:
        return 0


def take(text, known):
    """Adds the flats of one file, for sales (a) as well as presales (b)."""
    for row in csv.DictReader(io.StringIO(text)):
        if not re.search('大樓|華廈|公寓|套房', row.get('建物型態') or '') or not row.get('編號'):
            continue
        private = sum(amount(row.get(k)) for k in ('主建物面積', '附屬建物面積', '陽台面積')) if amount(row.get('主建物面積')) else 0
        spaces = re.search(r'車位(\d+)', row.get('交易筆棟數') or '')
        kind = (row.get('車位類別') or '').strip()
        known[row['編號'].strip()] = [round(private, 2), kind if kind in KINDS else '', int(spaces[1]) if spaces else 0,
                                    {'有': 1, '無': 0}.get((row.get('有無管理組織') or '').strip(), '')]


def load():
    if not os.path.exists(STORE):
        return {}
    with open(STORE, encoding='utf-8', newline='') as f:
        return {r['編號']: [float(r['專有面積']), r['車位種類'], int(r['車位數']), int(r['管理組織']) if r['管理組織'] else ''] for r in csv.DictReader(f)}


def save(known, kept):
    wanted = {row['編號'] for rows in kept.values() for row in rows}
    with open(STORE, 'w', encoding='utf-8', newline='') as f:
        writer = csv.writer(f, lineterminator='\n')
        writer.writerow(FIELDS)
        writer.writerows([k, *v] for k, v in sorted(known.items()) if k in wanted)


def shared(row, private):
    """Common area as a share of the building area without parking; None when parking area is not split out."""
    total, bay = amount(row['建物移轉總面積平方公尺']), amount(row['車位移轉總面積平方公尺'])
    if not private or '車位' in row['交易標的'] and not bay or total <= bay:
        return None
    share = (1 - private / (total - bay)) * 100
    return share if 1 < share < 60 else None


def months(row):
    date = row['交易年月日'].zfill(7)
    return int(date[:3]) * 12 + int(date[3:5])


def markets(known, kept):
    """Prices of one parking space by community and kind, with their month, from the sales that split them out."""
    out = {}
    for name, rows in kept.items():
        for row in rows:
            k = known.get(row['編號'])
            each = amount(row['車位總價元']) / 1e4 / k[2] if k and k[2] else 0
            if k and k[1] and 10 <= each <= 1000:
                out.setdefault((name, k[1]), []).append((months(row), each))
    return out


def without_parking(name, row, known, market):
    """[] when the filed price per ping already leaves parking out or there is none.
    [price, 1] in 10,000 TWD per ping when parking was filed inside the total and its usual price in the community is known:
    the median of the same kind within 18 months, or of all when those are fewer than three. [None, 2] when it cannot be taken out."""
    k = known.get(row['編號'])
    if '車位' not in row['交易標的'] and not (k and k[2]):
        return []
    bay, split = amount(row['車位移轉總面積平方公尺']), amount(row['車位總價元'])
    if bay and split:
        return []
    area = (amount(row['建物移轉總面積平方公尺']) - bay) / 3.305785
    if not bay or not k or not k[2] or area <= 0:
        return [None, 2]
    every = market.get((name, k[1]), [])
    near = [p for when, p in every if abs(when - months(row)) <= 18]
    used = near if len(near) >= 3 else [p for _, p in every]
    price = (amount(row['總價元']) / 1e4 - statistics.median(used) * k[2]) / area if len(used) >= 3 else 0
    # Far from the filed price: a tiny home with parking worth as much, or a mistake in the filing
    filed = amount(row['單價元平方公尺']) * 3.305785 / 1e4
    return [round(price, 1), 1] if .75 * filed < price < 1.5 * filed else [None, 2]


def usual(values):
    """Lowest and highest, without the outer tenth on each side when there are ten or more."""
    values = sorted(values)
    cut = len(values) // 10
    return values[cut], values[-1 - cut]


def facts(known, kept, houses):
    """Per community: [median share, sales, lowest, highest], parking [kind, spaces' sales, median price, lowest, highest, 1 when of the last three years], [with, all] for management."""
    out = {}
    newest = max((row['交易年月日'].zfill(7)[:5] for rows in kept.values() for row in rows), default='0')
    since = '%05d' % (int(newest) - 300)
    for name, rows in kept.items():
        if name in houses:
            continue
        found = [(row, known[row['編號']]) for row in rows if row['編號'] in known]
        shares = sorted(s for s in (shared(row, k[0]) for row, k in found) if s)
        parking = {}
        for row, (_, kind, spaces, _) in found:
            each = amount(row['車位總價元']) / 1e4 / spaces if spaces else 0
            if kind and 10 <= each <= 1000:
                parking.setdefault(kind, []).append((row['交易年月日'].zfill(7)[:5], each))
        table = []
        for kind in KINDS:
            every = parking.get(kind, [])
            late = [p for when, p in every if when >= since]
            used = late if len(late) >= 3 else [p for _, p in every]
            if used:
                table.append([kind, len(used), round(statistics.median(used)), *map(round, usual(used)), int(used is late)])
        manage = [k[3] for row, k in found if row['檔別'] == 'a' and k[3] != '']
        if shares or table or manage:
            out[name] = [[round(statistics.median(shares), 1), len(shares), *(round(s, 1) for s in usual(shares))] if shares else 0,
                         table, [sum(manage), len(manage)] if manage else 0]
    return out
