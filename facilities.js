const planPage=page=>'https://w3fs.tainan.gov.tw/Download.ashx?n=5YWs5bGVLeadseWNgOe0sOioiCjkuInpgJop5qGILeioiOeVq%2BabuCjnrKzlha3nq6B%2B6ZmE5Lu2KS5wZGY%3D&u=LzAwMi9GUzAxLzE2Ni9yZWxmaWxlLzE3OTc2Lzg4MTk1NjkvNTMwZTc3MzktMjgyMy00MjUxLWE1NDQtY2Y0ZTBkZjkyMTY2LnBkZg%3D%3D#page='+page
const osmLink=(x,z)=>'https://www.openstreetmap.org/#map=19/'+(22.995-z/110750)+'/'+(120.2364+x/102500)
const facilities=[
 ['後甲里活動中心',34,287,14,'社區服務 · 平實路 123 號','地上三層，設有教室及社區活動空間。可在市府網站查看場地與收費。','https://tnda.tainan.gov.tw/acthouse/actpage.asp?mainid=21607FB6-9C79-4C86-8EE0-F50EF1782135'],
 ['平實排球場',251,307,4,'運動 · 平實路 21 號','五面標準排球場，設有夜間照明和性別友善廁所。位於文中小 3 用地範圍內。','https://sports.tainan.gov.tw/html2/sportsvenues_site?sid=616a6d49641b2'],
 ['籃球場',-2,117,5,'運動 · 平實公園內','戶外籃球場，位於露天階梯南側。',osmLink(-2,117)],
 ['平實公園',0,-125,8,'公 84 · 公園用地 7 公頃','平實中央綠帶，介於後甲一路與後甲二路之間。南段有球場、階梯與地下停車場。',planPage(11)],
 ['精忠公園遊戲場',-150,285,6,'公 87 · 公園用地 1.01 公頃','中華東路與平實路口，設軍事主題特色遊具。公 87 範圍亦延伸至後甲一路東側。','https://publicworks.tainan.gov.tw/News_Content.aspx?n=49246&s=8850322'],
 ['學校預定地',130,369,3,'文中小 3 · 4.51 公頃','慈幼工商北側。市府公展資料列為部分開闢，已有幼兒園，另可見排球場與停車場。新設國中、國小時程待確認。',planPage(14)],
 ['全人裕文幼兒園',310,389,10,'非營利幼兒園 · 瑞吉街 255 號','2024 年落成，規劃 13 班。位於學校用地東南側。','https://www.tainan.gov.tw/News_Content.aspx?n=13370&s=8645003&sms=9748'],
 ['機 73 機關用地',281,-277,5,'機關用地 · 1.59 公頃','市府用地表列為臺南憲兵隊。圖示為都市計畫街廓。',planPage(15)],
 ['公 85 公園用地',375,327,2,'公園用地 · 1.67 公頃','慈幼工商東北側、重劃區東緣。標示為都市計畫用地，實際開放範圍待確認。',planPage(11)],
 ['平實地下停車場',6,211,3,'停車 · 平實路 101 號 B1','平實公園南端，地面標示車道出入口。','https://www.youparking.com.tw/parking-detail.php?id=724'],
 ['瑞吉街停車場',233,395,2,'路外停車場','位於排球場南側、幼兒園西側。','https://parkboss.tw/parking-space/tnn-9167-99102387'],
 ['公道 17',105,254,2,'平實路 · 公園道用地','市府資料列文中小 3 北側路段面積 1.17 公頃。',planPage(13)],
 ['露天階梯',0,94,3,'公園設施','籃球場北側，座位與階梯以簡化模型呈現。',osmLink(0,94)],
 ['公廁',-25,69,4,'公園設施','平實公園南段。',osmLink(-25,69)],
 ['平實轉運站',-119,-279,56,'車站專用區 · 平實段 28','國有土地，平實森活 BOT 案。客運轉乘、商業及辦公空間。',lots.find(l=>l[0].startsWith('28｜'))[5]],
 ['R10 托嬰與公宅',146,-155,45,'社會住宅 · 都審規劃','平實段 8 地號，規劃托嬰中心、175 戶公宅與店鋪。',dali],
 ...['A','B','C','D'].map((id,i)=>['安居 '+id,[155,19,-117,40][i],[122,337,411,413][i],43,'國家住都中心 · 社會住宅','規劃 '+[138,552,348,325][i]+' 戶，工程進度請見住都中心。',housing+(i+1)]),
 ...[['平實公園',-35,-369],['平實後甲路口',-17,281],['後甲一平實三',-48,11],['精忠公園特色遊戲場',-217,284],['臺南榮民之家',323,-74],['憲兵指揮部',328,-374]].map(([name,x,z])=>['單車 · '+name,x,z,2,'公共自行車','站點依 OpenStreetMap 標示，營運與車輛狀態依現場為準。',osmLink(x,z)])
]
function drawAmenities(){
 ctx.fillStyle='#313f4d'
 ctx.fillRect(191,348,90,81)
 ctx.fillStyle='#e3e2ca'
 for(let i=0;i<26;i++){
  for(const z of [351,369,375,393,399,418])ctx.fillRect(194+i*3.3,z,.35,5)
 }
 ctx.fillStyle='#86b276'
 ctx.fillRect(201,282,99,49)
 for(let i=0;i<5;i++){
  const x=217+i*17
  ctx.fillStyle='#3069af'
  ctx.fillRect(x-4.5,298,9,18)
  ctx.strokeStyle='white'
  ctx.lineWidth=.35
  ctx.strokeRect(x-4.5,298,9,18)
  for(const z of [304,310])ctx.strokeRect(x-4.5,z,9,.12)
  block(x,0,307,11,2.3,.09,solid(0x425462))
  block(x,2.3,307,11,.13,.12,solid(0xffffff))
  for(const side of [-5.5,5.5])block(x+side,0,307,.15,2.55,.15,solid(0xf5faf2))
 }
 ctx.fillStyle='#cd7756'
 ctx.fillRect(-20,106,36,22)
 ctx.fillStyle='#237979'
 ctx.fillRect(-16,109.5,28,15)
 ctx.strokeStyle='white'
 ctx.lineWidth=.4
 ctx.strokeRect(-16,109.5,28,15)
 ctx.strokeRect(-2,109.5,.1,15)
 ctx.beginPath()
 ctx.arc(-2,117,1.8,0,Math.PI*2)
 ctx.stroke()
 for(const x of [-16,12]){
  ctx.strokeRect(x<0?x:x-5,114.5,5,5)
  block(x,0,117,.18,3.2,.18,solid(0xeeeeee))
  block(x,3,117,.12,1.2,1.8,solid(0xffffff))
 }
 for(let i=0;i<4;i++)block(0,0,99-i*1.7,35+i*2,.4+i*.42,1.6,solid(0xc8bca7))
 for(const x of [-11,19])block(x,0,216,6,.42,15,solid(0x213541))
 for(const x of [-199,-181,-161,-137,-116,-92]){
  block(x,0,284,11,.3,12,solid(0xe2bb82))
  block(x,.3,284,4,3,4,solid(0xbd6847))
  block(x,3.3,284,5,.4,5,solid(0x568993))
 }
 function building(x,z,w,d,levels){
  for(let i=0;i<levels;i++){
   block(x,i*3.8,z,w,3.35,d,solid(0x577485))
   block(x,i*3.8+3.35,z,w+1,.45,d+1,solid(0xffecd2))
   for(let a=-w/2;a<=w/2;a+=4)block(x+a,i*3.8,z,.6,3.4,d+.4,solid(0xe8d9bf))
  }
 }
 building(34,286,34,18,3)
 building(322,392,14,60,2)
 building(309,362,40,12,2)
 building(309,418,40,12,2)
 building(-25,69,9,6,1)
 for(const [,x,z] of facilities.slice(20))block(x,0,z,6,1.5,1,solid(0xffcf5d))
}
