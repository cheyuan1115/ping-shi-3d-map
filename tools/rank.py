"""Refresh rank.js, the ranking of all Tainan districts, from the same releases as prices.js.

data/rank.csv keeps one short row per sale: presales signed since 2023 and completed homes signed
in the last 13 months. A quarter's releases are replaced once its season file is out.
"""
import collections, csv, datetime, hashlib, io, json, os, re, statistics, subprocess, sys
import update_prices as base

STORE = os.path.join(base.ROOT, 'data', 'rank.csv')
FIELDS = ['來源', '檔別', '區', '日期', '型態', '每坪萬元', '坪數', '總價萬元', '案名', '戶別', '狀態', '編號']
SINCE = '1120101'
KINDS = {'住宅大樓': '大樓', '華廈': '大樓', '透天厝': '透天', '公寓': '公寓', '套房': '大樓'}
# The ministry's files lose rare characters
WHOLE = {'國城?實': '國城寳實', '南科?揚': '南科悅揚', '良勳森?': '良勳森悅', '?讀耶魯': '悅讀耶魯', '悦讀耶魯': '悅讀耶魯', '潤隆鉑?': '潤隆鉑悅', '春福天?': '春福天駅',
         '和紘大景?': '和紘大景閲', '佳順 ? 大悅': '佳順・大悅', '佳展 ? 大新': '佳展・大新'}


def back(day, months):
    y, m = divmod(day.year * 12 + day.month - 1 - months, 12)
    return '%03d%02d%02d' % (y - 1911, m + 1, min(day.day, 28))


def parse(text, kind, source):
    reader = csv.DictReader(io.StringIO(text))
    if not {'鄉鎮市區', '交易年月日', '總價元', '編號', '單價元平方公尺', '建物型態'} <= set(reader.fieldnames or []):
        raise SystemExit('Unexpected columns in ' + source)
    for r in reader:
        date = (r['交易年月日'] or '').zfill(7)
        if not r['鄉鎮市區'].endswith('區') or '建物' not in r['交易標的'] or not r['編號'] or date < SINCE:
            continue
        state = '解約' if (r.get('解約情形') or '').strip() else '特殊' if re.search('親友|親屬|員工|特殊關係|共有人', r['備註'] or '') else ''
        name = (r.get('建案名稱') or '').strip()
        yield dict(zip(FIELDS, [source, kind, r['鄉鎮市區'], date, KINDS.get(r['建物型態'].split('(')[0], '其他'),
                                '%.1f' % (float(r['單價元平方公尺'] or 0) * 3.305785 / 1e4),
                                '%.1f' % ((float(r['建物移轉總面積平方公尺'] or 0) - float(r['車位移轉總面積平方公尺'] or 0)) / 3.305785), str(round(int(r['總價元'] or 0) / 1e4)),
                                WHOLE.get(name, name.replace('?', '□')), ((r.get('棟及號') or '') + ' ' + (r['移轉層次'] or '')).strip(), state, r['編號']]))


def marker(source):
    return dict.fromkeys(FIELDS, '') | {'來源': source}


def update(rows):
    have = {r['來源'] for r in rows}
    page = base.fetch('DownloadHistory_ajax_list').decode('utf-8', 'replace')
    paths = ['DownloadHistory?type=history&fileName=' + d for d in sorted(set(re.findall(r"""['"](20\d{6})['"]""", page)))]
    good = 0
    for path in paths + ['Download?type=zip&fileName=lvr_landcsv.zip']:
        archive = base.opened(base.fetch(path))
        if not archive:
            continue
        good += 1
        end = base.release_end(archive)
        source = end.strftime('%Y%m%d')
        if source in have or base.quarter_of(end) in have:
            continue
        rows += [r for k in 'ab' for r in parse(archive.read('d_lvr_land_%s.csv' % k).decode('utf-8-sig', 'replace'), k, source)] + [marker(source)]
        have.add(source)
        print('rank: added release', source)
    if not good:
        raise SystemExit('No release could be opened')
    waiting = collections.defaultdict(set)
    for source in have:
        if 'S' not in source:
            waiting[base.quarter_of(datetime.datetime.strptime(source, '%Y%m%d').date())].add(source)
    for season, sources in waiting.items():
        new = []
        try:
            for k in 'ab':
                text = base.fetch('DownloadSeason?season=%s&fileName=d_lvr_land_%s.csv' % (season, k)).decode('utf-8-sig', 'replace')
                if '鄉鎮市區' not in text[:200]:
                    raise ValueError
                new += parse(text, k, season)
        except (ValueError, subprocess.CalledProcessError):
            continue
        if len(new) < .95 * sum(r['來源'] in sources and bool(r['編號']) for r in rows):
            print('rank: season', season, 'looks incomplete')
            continue
        rows = [r for r in rows if r['來源'] not in sources] + new + [marker(max(sources))]
    return rows


def on_map():
    """Names on the map of the presale projects, by district and registered name"""
    out = {}
    with open(base.STORE, encoding='utf-8', newline='') as f:
        for r in csv.DictReader(f):
            place = re.match('^[臺台]南市(..?區)', r['土地位置建物門牌'])
            name = (r['建案名稱'] or '').strip()
            if r['檔別'] == 'b' and place and name and base.presale_of(r):
                name = WHOLE.get(name, name.replace('?', '□'))
                out.setdefault((place[1], name), set()).add(base.presale_of(r))
    return out


def table(rows, through):
    year = back(through, 12)
    # The newest file wins when a sale is filed again
    last = {r['編號']: r for r in sorted(rows, key=lambda r: r['來源']) if r['編號']}.values()
    contract = lambda r: (r['區'], r['案名'], r['戶別'], r['日期'])
    void = {contract(r) for r in last if r['檔別'] == 'b' and r['狀態'] == '解約'}
    live = [r for r in last if r['狀態'] != '解約' and not (r['檔別'] == 'b' and contract(r) in void) and r['日期'] <= back(through, 0)[:5] + '31']
    middle = lambda v: round(statistics.median(v), 1) if v else 0
    good = lambda part, kind: [r for r in part if r['型態'] == kind and r['狀態'] == '' and float(r['每坪萬元']) > 0 and int(r['總價萬元']) > 0]
    # The highest prices leave out ground floors, shops, factories and sales of several homes at once
    def upper(part):
        size = lambda r: float(r['坪數'])
        ground = lambda r: re.search('一層|店|見其他登記事項', re.sub('[二三四五六七八九十]+一層', '', r['戶別'])) or len(re.split('[,，、]', r['戶別'])) > 2
        return [r for r in part if (20 <= size(r) <= 150 if r['型態'] == '透天' else size(r) <= 250 and not ground(r))]
    # Medians: price per ping, total, floor area; then the number of sales behind them, highest price per ping and highest total
    # Medians use the price without parking where update_prices.py could take it out. The highest prices are as filed
    prices = lambda part: [base.PRICED.get(r['編號']) or float(r['每坪萬元']) for r in part]
    line = lambda part: [middle(prices(part)), round(middle([int(r['總價萬元']) for r in part])), middle([float(r['坪數']) for r in part]), len(part), most(part), dear(part)]
    most = lambda part: max((float(r['每坪萬元']) for r in upper(part)), default=0)
    dear = lambda part: max((int(r['總價萬元']) for r in upper(part)), default=0)
    drawn = on_map()
    out = {}
    for d in sorted({r['區'] for r in live}):
        pre = [r for r in live if r['區'] == d and r['檔別'] == 'b']
        done = [r for r in live if r['區'] == d and r['檔別'] == 'a' and r['日期'] > year and r['狀態'] == '']
        recent = [r for r in pre if r['日期'] > year]
        years = collections.Counter(int(r['日期'][:3]) + 1911 for r in pre)
        groups = collections.defaultdict(list)
        for r in pre:
            groups[r['案名'] or '未填案名'].append(r)
        top = []
        for name, part in sorted(groups.items(), key=lambda t: (-len(t[1]), t[0])):
            newest = max(r['日期'] for r in part)
            house = sum(r['型態'] == '透天' for r in part) * 2 > len(part)
            fair = good(part, '透天' if house else '大樓')
            late = [r for r in fair if r['日期'] > year]
            p, q = line(fair), line(late)
            top.append([name, len(part), sum(r['日期'] > year for r in part), p[0], p[1], int(house), int(newest[:3]) * 100 + 191100 + int(newest[3:5]),
                        p[3], p[4], q[0], q[1], q[3], q[4], sorted(drawn.get((d, name), [])), p[5], q[5]])
        out[d] = {'pre': len(pre), 'preYear': len(recent), 'projects': len(groups), 'done': len(done),
                  'new': line(good(recent, '大樓')), 'flat': line(good(done, '大樓')), 'house': line(good(done, '透天')),
                  'years': [[y, years[y]] for y in sorted(years)], 'top': top}
    return out


def main():
    with open(STORE, encoding='utf-8', newline='') as f:
        rows = list(csv.DictReader(f))
    if '--offline' not in sys.argv:
        before = sum(r['檔別'] == 'b' for r in rows)
        rows = update(rows)
        if sum(r['檔別'] == 'b' for r in rows) < before * .98:
            raise SystemExit('Presale rows dropped; nothing written')
    day = max(r['來源'] for r in rows if 'S' not in r['來源'])
    through = datetime.datetime.strptime(day, '%Y%m%d').date()
    keep = back(through, 13)
    rows = [r for r in rows if r['檔別'] != 'a' or r['日期'] >= keep]
    with open(base.STORE, encoding='utf-8', newline='') as f:
        stored = list(csv.DictReader(f))
    base.build(stored)
    data = table(rows, through)
    if len(data) < 30:
        raise SystemExit('Only %d districts; nothing written' % len(data))
    with open(STORE, 'w', encoding='utf-8', newline='') as f:
        writer = csv.DictWriter(f, FIELDS, lineterminator='\n')
        writer.writeheader()
        writer.writerows(rows)
    with open(os.path.join(base.ROOT, 'rank.js'), 'w', encoding='utf-8', newline='\n') as f:
        f.write('// Written by tools/rank.py. Do not edit by hand.\n'
                '// top: project, presales since 2023, in the last year, median price per ping and total, 1 for houses, month of the newest contract,\n'
                '// sales behind the medians, highest price per ping, then median price, total, sales and highest price in the last year, names on the map,\n'
                '// highest total, highest total in the last year\n'
                '// new, flat, house: median price per ping, total, floor area (ping), number of sales, highest price per ping, highest total, all in the last year\n'
                "const rankThrough='%s'\nconst ranking={\n" % through.strftime('%Y/%m/%d')
                + ',\n'.join(" '%s':%s" % (d, json.dumps(v, ensure_ascii=False, separators=(',', ':'))) for d, v in data.items()) + '\n}\n')
    index = os.path.join(base.ROOT, 'index.html')
    with open(index, encoding='utf-8', newline='') as f:
        page = f.read()
    # Named after the content, so a browser never pairs new code with stored old data
    with open(os.path.join(base.ROOT, 'rank.js'), 'rb') as f:
        version = hashlib.sha256(f.read().replace(b'\r\n', b'\n')).hexdigest()[:10]
    page, count = re.subn(r'rank\.js(\?v=[\w-]+)?"', 'rank.js?v=%s-%s"' % (day, version), page)
    if count != 1:
        raise SystemExit('rank.js is not linked once in index.html')
    with open(index, 'w', encoding='utf-8', newline='') as f:
        f.write(page)
    print('rank: %d districts, %d rows, through %s' % (len(data), len(rows), day))


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    main()
