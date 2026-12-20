"""Build the historical vector layer from a local CShapes download and Natural Earth.

From the project root, install pyshp==2.3.1 and shapely==2.1.2. Download
https://icr.ethz.ch/data/cshapes/CShapes-2.0.zip to tmp/period.zip and
https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_lakes.geojson
to tmp/ne_10m_lakes.geojson (same input as tools/campaign-water.cjs).
Then run python tools/period-geography.py. No network calls in the browser.

Derived CShapes vector layer under CC BY-NC-SA 4.0, same as its source.
Guy Schvitz, Seraina Rüegger, Luc Girardin, Lars-Erik Cederman, Nils Weidmann
and Kristian Skrede Gleditsch (2022), Mapping the International System,
1886–2017: The CShapes 2.0 Dataset, Journal of Conflict Resolution 66(1), 144–61.
https://doi.org/10.1177/00220027211013563
https://creativecommons.org/licenses/by-nc-sa/4.0/
Changes: time and geographic selection, shared-edge simplification, labels in
Chinese, minor islands omitted, date fixes documented below. Natural Earth
1:10m lake outlines are public domain and are independent of this layer.
"""
from collections import defaultdict
from hashlib import sha256
from pathlib import Path
import json
import re
import shapefile
from shapely import is_valid_reason, set_precision, LineString, Point, Polygon, get_parts
from shapely.geometry import shape

# Geographic coverage for this reader: North Atlantic and northern Eurasia.
# These names refer to mapped regions and may include dependent territories.
REGIONS = """
2 usa 美国
3 alaska 阿拉斯加
20 canada 加拿大
21 newfoundland 纽芬兰
31 bahamas 巴哈马
40 cuba 古巴
41 haiti 海地
42 dominican 多米尼加
51 jamaica 牙买加
70 mexico 墨西哥
80 belize 英属洪都拉斯
90 guatemala 危地马拉
91 honduras 洪都拉斯
92 salvador 萨尔瓦多
93 nicaragua 尼加拉瓜
94 costarica 哥斯达黎加
95 panama 巴拿马
100 colombia 哥伦比亚
101 venezuela 委内瑞拉
200 uk 英国
205 ireland 爱尔兰
210 netherlands 荷兰
211 belgium 比利时
212 luxembourg 卢森堡
220 france 法国
225 switzerland 瑞士
230 spain 西班牙
235 portugal 葡萄牙
255 germany 德国
260 germany-west 德国西部占领区
265 germany-east 德国苏占区
290 poland 波兰
291 danzig 但泽自由市
300 austria-hungary 奥匈帝国
305 austria 奥地利
310 hungary 匈牙利
315 czechoslovakia 捷克斯洛伐克
325 italy 意大利
338 malta 马耳他
339 albania 阿尔巴尼亚
340 serbia 塞尔维亚
341 montenegro 黑山
345 yugoslavia 南斯拉夫
350 greece 希腊
352 cyprus 塞浦路斯
355 bulgaria 保加利亚
360 romania 罗马尼亚
365 russia 苏联
366 estonia 爱沙尼亚
367 latvia 拉脱维亚
368 lithuania 立陶宛
375 finland 芬兰
380 sweden 瑞典
385 norway 挪威
390 denmark 丹麦
395 iceland 冰岛
432 mali 法属苏丹
433 senegal 塞内加尔
434 dahomey 达荷美
435 mauritania 毛里塔尼亚
436 niger 尼日尔
438 guinea 几内亚
439 volta 上沃尔特
475 nigeria 尼日利亚
483 chad 乍得
530 ethiopia 埃塞俄比亚
531 eritrea 厄立特里亚
600 morocco 摩洛哥
602 spanish-morocco 西属摩洛哥
610 spanish-west-africa 西属西非
615 algeria 阿尔及利亚
616 tunisia 突尼斯
620 libya 利比亚
625 sudan 苏丹
630 iran 伊朗
640 turkey 土耳其
645 iraq 伊拉克
651 egypt 埃及
652 syria 叙利亚
660 lebanon 黎巴嫩
663 jordan 外约旦
665 palestine 巴勒斯坦
666 israel 以色列
670 arabia 阿拉伯半岛
678 yemen 也门
681 aden 亚丁
694 qatar 卡塔尔
696 trucial 特鲁西尔海岸
698 oman 阿曼
700 afghanistan 阿富汗
710 china 中国
711 tibet 西藏地区
712 mongolia 蒙古
713 taiwan 台湾
730 korea 朝鲜半岛
731 north-korea 朝鲜
732 south-korea 韩国
740 japan 日本
750 india 印度
760 bhutan 不丹
770 pakistan 巴基斯坦
775 burma 缅甸
790 nepal 尼泊尔
800 thailand 暹罗
812 laos 老挝
815 vietnam 越南
840 philippines 菲律宾
6511 gaza 加沙
6631 west-bank 约旦河西岸
7020 bukhara 布哈拉
7030 khiva 希瓦
7351 sakhalin 南萨哈林
7506 kashmir 克什米尔
7708 kashmir-north 北克什米尔
"""
keys = {int(c): (tag, title) for c, tag, title in
        (row.split() for row in REGIONS.strip().splitlines())}

# Anchor labels well inside the primary land mass, away from chapter markers.
labels = {
    2: (-96, 39), 20: (-101, 56), 200: (-2.7, 54), 210: (5.75, 52.2),
    220: (2.3, 46.5), 230: (-3.6, 39.9), 255: (10.8, 51.4),
    260: (9.4, 50.6), 265: (12.4, 52), 290: (20.2, 51.2),
    300: (18.5, 47.5), 305: (14.3, 47.6), 310: (19.7, 47.1),
    315: (17.8, 49.1), 325: (12.55, 43.05), 345: (19.8, 44.1),
    355: (25.2, 42.8), 360: (25.7, 45.3), 365: (44.8, 58.3),
    366: (25.8, 58.65), 367: (25.45, 56.85), 368: (23.75, 55.5),
    375: (26.5, 63.7), 380: (15.1, 61.1), 385: (8.8, 61.6),
    640: (34.5, 39.2), 710: (108.6, 35.5), 712: (103, 46.8)
}
lake_names = {
    "Lake Erie": "伊利湖", "Lake Ontario": "安大略湖", "Lake Superior": "苏必利尔湖",
    "Lake Michigan": "密歇根湖", "Lake Huron": "休伦湖", "Lake Ladoga": "拉多加湖",
    "Lake Saimaa": "塞马湖", "Päijänne": "派延奈湖", "Lake Baikal": "贝加尔湖",
    "Lake Balkhash": "巴尔喀什湖", "Lake Onega": "奥涅加湖", "Lake Pskov": "普斯科夫湖",
    "Lake Peipus": "楚德湖", "Lake Il'Men'": "伊尔门湖", "Vänern": "维纳恩湖"
}


def states():
    path = Path("tmp/period.zip")
    expected = "7048e08742648c8ed5a99454bba17de845746e90035c23d5efcf6d1751f3deb6"
    if sha256(path.read_bytes()).hexdigest() != expected:
        raise ValueError("Expected CShapes 2.0 (GW), check download/version")
    reader = shapefile.Reader(str(path), encoding="latin-1")
    # CShapes 2.0 ends Danzig in 1938, a year early. Keep the independent
    # outline through August 1939 and subtract it from the 1938 German shape.
    # https://encyclopedia.ushmm.org/content/en/article/danzig
    # https://www.iz.poznan.pl/archiwum/wp-content/uploads/2019/10/DOCUMENTA-OCCUPATIONIS-V_ENG.pdf#page=88
    danzig = shape(reader.shape(98).__geo_interface__)
    for i, row in enumerate(reader.records()):
        code = row.gwcode
        if code not in keys or row.gweyear < 1914 or row.gwsyear > 1949:
            continue
        start, end = map(str, (row.gwsdate, row.gwedate))
        outline = shape(reader.shape(i).__geo_interface__)
        if code == 291:
            end = "1939-08-31"
        if code == 255 and start == "1938-09-30":
            yield code, start, "1939-08-31", outline.difference(danzig)
            start = "1939-09-01"
        yield code, start, end, outline


def lakes():
    lake_file = Path("tmp/ne_10m_lakes.geojson")
    for record in json.loads(lake_file.read_text(encoding="utf-8"))["features"]:
        name = record["properties"]["name"]
        if name in lake_names:
            yield name, shape(record["geometry"])

def compact(data):
    return json.dumps(data, ensure_ascii=False, separators=(",", ":"))


def retained(geometry):
    # Preserve the main polygon even for a very small territory.
    islands = sorted(get_parts(geometry), key=lambda p: p.area, reverse=True)
    for index, poly in enumerate(islands):
        x, y, *_ = poly.bounds
        if not index or poly.area > (0.015 if -14 < x < 56 and 39 < y < 71 else 0.30):
            yield poly


def coordinates(ring):
    out = []
    for x, y in ring.coords:
        p = (round(x, 4), round(y, 4))
        if not out or p != out[-1]:
            out.append(p)
    return tuple(out)


def tolerance(x, y):
    if 18 < x < 42 and 47 < y < 65:
        return 0.019
    if -15 < x < 65 and 35 < y < 72:
        return 0.043
    return 0.15


class Lines:
    """Split where neighbours change. Simplify each shared arc only once."""
    def __init__(self):
        self.neighbours = defaultdict(set)
        self.edges = {}
        self.arcs = []
        self.reduced = []
        self.detail = set()
        self.shapes = []

    def add(self, code, start, end, geometry):
        rings = []
        parts = list(retained(set_precision(geometry, 0.01)))
        for poly in parts:
            for loop in (poly.exterior, *poly.interiors):
                if loop != poly.exterior and Polygon(loop).area < 0.008:
                    continue
                points = coordinates(loop)
                if len(points) < 4:
                    continue
                rings.append(points)
                for a, b in zip(points, points[1:]):
                    self.neighbours[a].add(b)
                    self.neighbours[b].add(a)
        anchor = labels.get(code, ())
        if not anchor or not geometry.contains(Point(*anchor)):
            p = parts[0].representative_point()
            anchor = [round(p.x, 2), round(p.y, 2)]
        bounds = [round(v, 2) for v in geometry.bounds]
        self.shapes.append((code, start, end, anchor, bounds, rings))

    def arc(self, points):
        if points in self.edges:
            return self.edges[points]
        index = len(self.arcs) + 1
        self.edges[points] = index
        self.edges[points[::-1]] = -index
        self.arcs.append(points)
        return index

    def simplify(self, points):
        # Keep narrow inlets and isthmuses that would intersect after
        # independently simplifying the neighbouring coastal arcs.
        cuts = [0, *[i for i, p in enumerate(points[1:-1], 1) if p in self.detail], len(points)-1]
        out = []
        for start, stop in zip(cuts, cuts[1:]):
            batch = points[start:stop+1]
            eps = min(tolerance(*p) for p in batch)
            line = LineString(batch).simplify(eps).coords if len(batch)>2 else batch
            out.extend(line[:-1])
        return [*out, points[-1]]

    def validate(self, shapes):
        for _ in range(10):
            self.reduced = [self.simplify(arc) for arc in self.arcs]
            crossed = set()
            for _,_,_,_,_,rings in shapes:
                for ring in rings:
                    outline = Polygon([(round(x*100),round(y*100)) for i in ring for x,y in
                        self.reduced[abs(i) - 1][::1 if i > 0 else -1]])
                    if outline.is_valid:
                        continue
                    x, y = map(float, re.search(r'\[(.*)\]',is_valid_reason(outline))[1].split())
                    crossed.add((x/100, y/100))
            if not crossed:
                return
            self.detail.update(p for arc in self.arcs for p in arc if any(
                abs(p[0] - a) < .5 and abs(p[1] - b) < .5 for a, b in crossed))
        raise ValueError(f"Unresolved self-intersections: {crossed}")

    def ring(self, points):
        cuts = [i for i, p in enumerate(points[:-1]) if len(self.neighbours[p]) != 2]
        if not cuts:
            return [self.arc(points)]
        chunks = [self.arc(points[a:b + 1]) for a, b in zip(cuts, cuts[1:])]
        chunks.append(self.arc(points[cuts[-1]:] + points[1:cuts[0] + 1]))
        return chunks

    def serialize(self):
        shapes = [[c, start, end, label, box, [self.ring(r) for r in rings]]
                  for c, start, end, label, box, rings in self.shapes]
        self.validate(shapes)
        paths = [' '.join(f'{round(x * 100)},{round(y * -100)}' for x, y in arc) for arc in self.reduced]
        return ("const arcs = [null,\n" + ",\n".join(map(compact, paths)) + "\n]\n"
                + "const shapes = [\n" + ",\n".join(map(compact, shapes)) + "\n]\n")


def generate():
    vectors = Lines()
    for row in states():
        vectors.add(*row)
    for name, lake in lakes():
        vectors.add(name, None, None, lake)
    meta = dict(keys)
    meta.update({n: ('lake-' + str(i), name) for i, (n, name) in enumerate(lake_names.items())})
    out = Path("data/period-geography.js")
    out.write_text(HEADER + "const keys = " + compact(meta) + "\n" +
                   vectors.serialize() + SCRIPT, encoding="utf-8", newline="\n")
    print(len(vectors.shapes), "records,", len(vectors.arcs), "shared arcs,", out.stat().st_size, "bytes")


HEADER = """// Generated with tools/period-geography.py · 北大西洋与欧亚大陆北部，1914—1949
// CShapes 2.0 (GW), Schvitz, Rüegger, Girardin, Cederman, Weidmann & Gleditsch (2022)
// https://icr.ethz.ch/data/cshapes/ · doi:10.1177/00220027211013563
// Selection, date corrections, Chinese names and simplified SVG paths.
// Derived layer licensed under CC BY-NC-SA 4.0 https://creativecommons.org/licenses/by-nc-sa/4.0/
// Selected lake outlines from Natural Earth 1:10m, public domain.
;window.PERIOD_GEO = (() => {
"""
SCRIPT = """
const reverse = new Map()
function arc(i) {
  if (i > 0) return arcs[i]
  if (!reverse.has(i)) reverse.set(i, arcs[-i].split(' ').reverse().join(' '))
  return reverse.get(i)
}
const rows = shapes.map(([code,start,end,label,box,rings]) => {
  const [id,name] = keys[code]
  return {id,name,start,end,label,box,d:rings.map(r=>'M'+r.map(arc).join(' ')+'Z').join('')}
})
function title(date, item) {
  switch (item.id) {
    case 'russia': return date < '1917-03-15' ? '俄罗斯帝国' : date < '1917-11-07' ? '俄国'
      : date < '1922-12-30' ? '苏俄' : '苏联'
    case 'germany-west': return date < '1949-05-23' ? item.name : '联邦德国'
    case 'germany-east': return date < '1949-10-07' ? item.name : '民主德国'
    case 'austria': return date >= '1938-03-13' && date < '1945-05-08' ? '奥地利地区' : item.name
    case 'czechoslovakia': return date >= '1939-03-15' && date < '1945-05-08' ? '捷克和斯洛伐克' : item.name
    case 'poland': return date >= '1939-09-28' && date < '1945-05-08' ? '波兰旧界' : item.name
    case 'yugoslavia': return date < '1929-10-03' ? '塞·克·斯王国' : item.name
    case 'turkey': return date < '1922-11-01' ? '奥斯曼帝国' : item.name
    case 'iran': return date < '1935-03-21' ? '波斯' : item.name
    case 'arabia': return date < '1932-09-23' ? item.name : '沙特阿拉伯'
    case 'jordan': return date < '1949-04-26' ? item.name : '约旦'
    default: return item.name
  }
}
// Keep row identity across repaints so the canvas WeakMap can reuse every Path2D.
const names = new WeakMap()
function named(row, date) {
  const name = title(date,row)
  if (name === row.name) return row
  if (!names.has(row)) names.set(row,new Map())
  const variants = names.get(row)
  if (!variants.has(name)) variants.set(name,{...row,name})
  return variants.get(name)
}
return {
  credit:'CShapes 2.0 · Schvitz、Rüegger、Girardin、Cederman、Weidmann、Gleditsch（2022），据原图选编、简化并调整部分日期',
  url:'https://icr.ethz.ch/data/cshapes/',
  license:'https://creativecommons.org/licenses/by-nc-sa/4.0/',
  dates:['1914-07-01','1915-05-01','1918-03-03','1919-06-28','1920-04-01','1920-12-01','1922-07-01',
         '1925-06-01','1929-06-01','1933-04-01','1937-06-01','1939-08-01','1939-11-01','1940-03-13',
         '1941-06-22','1942-07-01','1943-01-18','1944-06-24','1945-02-04','1945-04-16','1945-05-08',
         '1947-06-01','1948-06-24','1949-12-01'],
  lakes:rows.filter(r => r.start === null),
  at(value) {
    const [year,month='01',day='01'] = String(value).split('-')
    const date = [year,month,day].join('-')
    if (!(date >= '1914-01-01' && date <= '1949-12-31')) return []
    return rows.filter(r => r.start && r.start <= date && date <= r.end)
      .map(r => named(r,date))
  }
}
})()
"""

if __name__ == "__main__":
    generate()
