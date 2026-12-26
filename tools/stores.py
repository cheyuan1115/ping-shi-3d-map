"""Makes stores.js, the PX Mart branches near homes: python tools/stores.py five.csv addr.csv

five.csv is the Ministry of Economic Affairs' monthly register of supermarket branches (data.gov.tw/dataset/32086); addr.csv is the city's open file
of house numbers. Only branches registered as open (status 01) in Tainan are taken. A branch without a house number in the file is reported and left out.
"""
import csv, json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from addresses import ROOT, WIDE, place

DIGITS = str.maketrans('一二三四五六七八九', '123456789')
AREAS = {'01': '新營', '02': '鹽水', '03': '白河', '04': '柳營', '05': '後壁', '06': '東山', '07': '麻豆', '08': '下營', '09': '六甲', '10': '官田', '11': '大內', '12': '佳里',
         '13': '學甲', '14': '西港', '15': '七股', '16': '將軍', '17': '北門', '18': '新化', '19': '善化', '20': '新市', '21': '安定', '22': '山上', '23': '玉井', '24': '楠西',
         '25': '南化', '26': '左鎮', '27': '仁德', '28': '歸仁', '29': '關廟', '30': '龍崎', '31': '永康', '32': '東', '33': '南', '34': '北', '35': '安南', '36': '安平', '37': '中西'}


def same(text):
    text = text.translate(WIDE).replace(' ', '').replace('台', '臺').replace('塩', '鹽')
    text = re.sub(r'([一二三四五六七八九])(?=段|路|街)', lambda m: m[1].translate(DIGITS), text)
    return text


def main(register, numbers):
    branches = []
    for r in csv.DictReader(open(register, encoding='utf-8-sig')):
        if r['公司統一編號'] != '16740494' or r['分公司狀態'].strip() != '01' or not re.match('[臺台]南市', r['分公司地址']):
            continue
        whole = same(r['分公司地址'])
        m = re.match(r'臺南市(.+?)區(?:.{1,4}里(?=.{2,}(?:路|街|道|\d)))?(?:.{1,3}村)?(?:\d+鄰)?(.*?(?:路|街|道)(?:\d段)?|\D*?)((?:\d+巷)?(?:\d+弄)?)(\d+)(?:-(\d+))?(?:之(\d+))?', whole)
        name = re.sub('全聯實業股份有限公司|分公司', '', r['分公司名稱'])
        branches.append((name, m[1], m[2], m[3], [x for x in (m[4], m[5] or m[6]) if x], r['分公司地址'], r['分公司核准設立日期']))
    wanted = {}
    for b in branches:
        wanted.setdefault((b[1], b[2]), []).append(b)
    spots, beside = {}, {}
    with open(numbers, encoding='utf-8-sig', errors='replace', newline='') as f:
        rows = csv.reader(f)
        next(rows)
        for r in rows:
            if len(r) < 11:
                continue
            area = AREAS.get(r[1][3:5])
            for road in {same(r[4] + r[5]), same(r[4]), same(r[5])} - {''}:
                for b in wanted.get((area, road), ()):
                    door = re.match(r'(\d+)(?:[之-](\d+))?號?(?:之(\d+))?', same(r[8]))
                    if not door or same(r[6] + r[7]) != b[3]:
                        continue
                    if [x for x in door.groups() if x] == b[4]:
                        spots.setdefault(b[0], []).append(place(float(r[9]), float(r[10])))
                    elif abs(int(door[1]) - int(b[4][0])) <= 12:
                        beside.setdefault(b[0], []).append((abs(int(door[1]) - int(b[4][0])) + (int(door[1]) - int(b[4][0])) % 2 * 6, place(float(r[9]), float(r[10]))))
    out = []
    for name, *_, text, since in branches:
        if name not in spots:
            if name not in beside:
                print('no house number:', name, text)
                continue
            # The nearest number on the same side of the road
            step = min(beside[name])
            print('placed by the number beside it:', name, text, step)
            spots[name] = [step[1]]
        x, z = (round(sum(v) / len(v)) for v in zip(*spots[name]))
        name = {'台南': '大全聯台南店', '台南佳里店': '大全聯佳里店'}.get(name, '全聯' + name + '店')
        out.append([name, x, z, re.sub(r'^[臺台]南市(.{1,2}區)(?:.{2}[里村](?:\d+鄰)?(?=.))?', r'\1', text), (int(since[:3]) + 1911) * 100 + int(since[3:5])])
    out.sort()
    open(os.path.join(ROOT, 'stores.js'), 'w', encoding='utf-8', newline='\n').write(
        '// PX Mart branches registered as open: [name, x, z, address, yyyymm registered]. Made by tools/stores.py\nconst stores=' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + '\n')
    print(len(branches), 'branches,', len(out), 'placed')


if __name__ == '__main__':
    main(*sys.argv[1:])
