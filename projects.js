// Local metres from 120.2364 E, 22.995 N. East and south are positive.
// Each mass: label, east, south, east-west span, north-south span, height, floors.
const dali = 'https://w3fs.tainan.gov.tw/Download.ashx?n=MTEyLTE25aeU5ZOh5pyD6K2w57SA6YyEKOWFrOWRiueJiCkucGRm&u=LzAwMS9VcGxvYWQvMTY2L3JlbGZpbGUvMTgwMzMvODYwMzA5OC83ZmEwNjQwNy03NmM1LTQ4MTktODk2MC1kZTBiNGMyNzYyZmMucGRm#page=11'
const housing = 'https://sh.hurc.org.tw/D/D-300-00'
const projects = [
 ['平實轉運站','2023 年 9 月動工，原訂 2026 年 6 月底完工。2026 年初因土方去化申報停工，至 2026 年 9 月報導仍未復工，交通局曾估 2027 年完工。一期 13 層。依參考圖分成裙樓與上層，兩段高度均自地面起算。','https://tlarchi.com/projects/%E5%8F%B0%E5%8D%97%E5%B9%B3%E5%AF%A6%E8%BD%89%E9%81%8B%E7%AB%99/',true,[
 ['裙樓',-119,-279,79,101,19,4],['主樓',-116,-287,59,66,56,13]]],
 ['國城寳實','平實段 2、3 地號，國城建設公辦都更，基地 17,109.70 ㎡。111 年第 21 次都審為住宅 1,026 戶（含公宅）、地下 4 層。國城寳實分兩期銷售，媒體 2026 年 10 月報導合計 834 戶、約售 8 成，實登每坪 52.78 至 68.97 萬元。各棟在街廓內的位置為示意，期別與棟別對應待查。','https://w3fs.tainan.gov.tw/Download.ashx?icon=.pdf&n=MTExLTIx5aeU5ZOh5pyD6K2w57SA6YyEKOWFrOWRiueJiCkucGRm&u=LzAwMS9VcGxvYWQvMTY2L3JlbGZpbGUvMTgwMzMvNzkzMzE4OC84NWE4Zjc4Mi0zNTBhLTQ2ODQtOWJjZC1hNmNjMDI1MzBmMjAucGRm#page=10',false,[
 ['E',82,-339,33,26,88.1,24],['J',121,-339,28,26,68.4,20],['K',157,-340,28,26,68.4,20],['I',224,-341,30,26,71.6,21],
 ['H',204,-287,26,33,71.6,21],['F',204,-245,26,28,71.6,21],['G',204,-210,26,24,71.6,21],['公宅',237,-222,22,44,49.99,15]]],
 ['國城都更｜5、6 地號','平實段 5、6 地號，與國城寳實同一公辦都更案，基地 11,595.22 ㎡。111 年都審規劃住宅 392 戶。四棟位置為示意，目前銷售狀態待查。','https://w3fs.tainan.gov.tw/Download.ashx?icon=.pdf&n=MTExLTIx5aeU5ZOh5pyD6K2w57SA6YyEKOWFrOWRiueJiCkucGRm&u=LzAwMS9VcGxvYWQvMTY2L3JlbGZpbGUvMTgwMzMvNzkzMzE4OC84NWE4Zjc4Mi0zNTBhLTQ2ODQtOWJjZC1hNmNjMDI1MzBmMjAucGRm#page=10',false,[
 ['A',92,-279,30,32,95.1,26],['B',92,-222,30,32,95.1,26],['C',151,-279,30,32,91.6,25],['D',151,-222,30,32,91.6,25]]],
 ['達麗 R10','平實段 8-1 地號，基地 8,492.93 ㎡。112 年第 16 次都審規劃 341 戶住宅、7 戶店鋪。都更計畫 2025 年 11 月 29 日生效。',dali,false,[
 ['A',91,-153,33,31,80.1,23],['B',91,-99,33,30,76.7,22],['C',135,-98,36,21,20.2,4]]],
 ['宜居後甲・R10 公宅','平實段 8 地號，175 戶社會住宅，2025 年 12 月 22 日動土。採都審高度。',dali,false,[['公宅',146,-155,34,39,44.8,13]]],
 ['達麗 R11','平實段 15、16 地號，基地 10,375.14 ㎡。都審規劃 446 戶住宅、13 戶店鋪。都更計畫 2025 年 11 月 29 日生效。',dali,false,[
 ['A',93,-29,34,32,100.5,29],['B',94,19,34,31,100.5,29],['C',146,-29,33,27,20.2,4],['D',125,-5,13,12,5,1]]],
 ['平實薈・厚森','平實段 18 地號，R12 住宅，位於平實六路與後甲三街口。基地 2,210.30 ㎡，都審規劃 105 戶住宅、2 戶店鋪，地下 4 層。媒體 2026 年 10 月報導已進入潛銷，每坪屬 5 字頭。','https://w3fs.tainan.gov.tw/Download.ashx?n=MTEyLTE25aeU5ZOh5pyD6K2w57SA6YyEKOWFrOWRiueJiCkucGRm&u=LzAwMS9VcGxvYWQvMTY2L3JlbGZpbGUvMTgwMzMvODYwMzA5OC83ZmEwNjQwNy03NmM1LTQ4MTktODk2MC1kZTBiNGMyNzYyZmMucGRm#page=18',false,[['住宅',152,75,35,28,46.1,13]]],
 ['國泰平實','平實段 25 地號，基地 4,688.87 ㎡。114 年第 9 次都審變更方案，150 戶。國泰以約 9.28 億元（每坪約 65.5 萬元）標得抵費地。媒體 2026 年 10 月報導仍在籌備推案。','https://w3fs.tainan.gov.tw/Download.ashx?icon=.pdf&n=MTE0LTnlp5Tlk6HmnIPorbDntIDpjIQo5YWs5ZGK54mIKS5wZGY%3D&u=LzAwMS9VcGxvYWQvMTY2L3JlbGZpbGUvMTgwMzMvODc0NzQ3Mi9kMjRkYjM3MC04YThjLTQ1Y2UtYTQxZS04NjczY2MwZGZlZDEucGRm#page=12',false,[['住宅',96,194,36,39,94,26]]],
 ['和宜世界巨星','平實路、後甲三街。按 15 層估算。','https://hanhua-group.com.tw/hotcase.aspx?id=40',true,[
 ['①',137,189,20,22,49.5,15],['②',162,190,19,22,49.5,15],['③',150,220,25,21,49.5,15]]],
 ['浩瀚無極','平實段 45、45-1 地號。建照（111）南工造字第 01465-02 號，六棟套用同一建物高度。社區 885 戶，實登每坪 53.4 至 69.78 萬元（媒體 2026 年 10 月整理）。','https://dualtaipei.datazen.info/tainan/project/%E6%B5%A9%E7%80%9A%E7%84%A1%E6%A5%B5',false,
 [-194,-145,-96].flatMap((x,i)=>[319,352].map((z,j)=>['示意 '+(2*i+j+1),x,z,30,30,96.9,28]))],
 ['平實安居 A','138 戶，地上 12 層、地下 3 層，預計 2028 年完工。棟位依住都中心點位估算。',housing+1,true,[['住宅',155,122,31,26,39.6,12]]],
 ['平實安居 B','552 戶，BC 合計五棟，2025 年 11 月動土，預計 2029 年完工。棟數分配與 12 至 13 層配置依街廓估算。',housing+2,true,[
 ['①',-26,321,27,33,42.9,13],['②',16,339,27,32,39.6,12],['③',50,322,24,34,42.9,13]]],
 ['平實安居 C','348 戶，2025 年 11 月動土，預計 2029 年完工。依住都中心點位與 BC 案層數估算。',housing+3,true,[
 ['①',-149,413,33,26,42.9,13],['②',-98,413,32,26,39.6,12]]],
 ['平實安居 D','325 戶，2026 年 1 月 8 日動土，預計 2029 年完工。依瑞祥街南側街廓與層數估算。',housing+4,true,[
 ['①',-28,413,23,25,39.6,12],['②',9,413,23,25,42.9,13],['③',47,413,23,25,42.9,13]]]
,
 ['艾美新時代','平實段 23 地號，後甲三街東側。111 年都審規劃，基地 6,445.19 平方公尺，地下 3 層。','https://w3fs.tainan.gov.tw/Download.ashx?n=MTExLTnmrKHlp5Tlk6HmnIPorbDntIDpjIQo57eaKSjlhazlkYrniYgpLnBkZg%3D%3D&u=LzAwMS9VcGxvYWQvMTY2L3JlbGZpbGUvMTgwMzMvNzg5Nzc5MC8yMmYzY2I4Mi02MTMyLTQ5ZDYtYTg2Ny04MGRkYTI5ZWRkZDIucGRm#page=20',false,[
 ['①',224,173,38,27,49.95,15],['②',224,218,38,27,49.95,15]]],
 ['清景麟夢公園','平實段 22 地號，鄰裕永路。111 年都審規劃，基地 6,760.20 平方公尺，274 戶住宅，地下 3 層。','https://w3fs.tainan.gov.tw/Download.ashx?n=MTExLTE15qyh5aeU5ZOh5pyD5pyD6K2w57SA6YyEKOWFrOWRiueJiCkucGRm&u=LzAwMS9VcGxvYWQvMTY2L3JlbGZpbGUvMTgwMzMvNzkxNDc4Ni8yZmQwOGZkNy1jYzA1LTQzMjYtOTQ4My1iZWNlNzU3NTlhYWQucGRm#page=5',false,[
 ['①',279,175,26,27,49.95,15],['②',321,175,26,27,49.95,15],['③',303,219,33,28,49.95,15]]]
 ,['遠雄｜原國賓廣場','東光段 83 地號。2026 年 1 月都審提案，368 戶住宅、12 間店鋪。以單一量體示意整案高度。','https://w3fs.tainan.gov.tw/Download.ashx?n=MTE1LTHlp5Tlk6HmnIPorbDntIDpjIQo5YWs5ZGK54mIKS5wZGY%3D&u=LzAwMS9VcGxvYWQvMTY2L3JlbGZpbGUvMTgwMzMvODc5NjE1NC9hYjNiMGJjZC00ZTU3LTQzY2MtYTFjMi0zODIwOWNiYzIyNjAucGRm#page=10',false,[
 ['都審',-234,-147,29,58,87.85,25]]],
 ['嘉鑲｜平實段 32','國有地上權案。按 2024 年都審方案呈現。三地開發後續推案資料列艾美新時代 II 期 18 層，最終設計待核實。','https://w3fs.tainan.gov.tw/Download.ashx?n=MTEzLTE3LeWnlOWToeacg%2BitsOe0gOmMhCjkuI3lkKvnrKwz5qGIKSjlhazlkYrniYgpLnBkZg%3D%3D&u=LzAwMS9VcGxvYWQvMTY2L3JlbGZpbGUvMTgwMzMvODcwODk4Ni8wODY1OTk3OC0xZDYyLTRlMmEtOTk0MS0wM2VhOWQ5OWU5MjkucGRm#page=18',false,[
 ['都審',-104,-20,34,59,49.95,15]]]
]
