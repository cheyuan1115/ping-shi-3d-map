const districtPlan='https://w3fs.tainan.gov.tw/Download.ashx?n=5oq16LK75Zyw5oOF5b2i56S65oSP5ZyWLnBkZg%3D%3D&u=LzAwMS9VcGxvYWQvNTMvcmVsZmlsZS8xMDk1Ny8zODAyNDc3L2MzZjFlZDNhLTFjY2EtNGNjNi05MjE5LWY5ZDE3ODQwOGU4My5wZGY%3D#page=2'
const lots=[
 ['東光 83｜遠雄案',-233,-149,'西側 · 原國賓廣場，商三甲','2024 年欣睿信公告出售，媒體報導買方為良勳建設，現行登記地主待查。2026 年遠雄建設申請店鋪及集合住宅，地上 25 層、地下 6 層，368 戶住宅、12 間店鋪。','https://w3fs.tainan.gov.tw/Download.ashx?n=MTE1LTHlp5Tlk6HmnIPorbDntIDpjIQo5YWs5ZGK54mIKS5wZGY%3D&u=LzAwMS9VcGxvYWQvMTY2L3JlbGZpbGUvMTgwMzMvODc5NjE1NC9hYjNiMGJjZC00ZTU3LTQzY2MtYTFjMi0zODIwOWNiYzIyNjAucGRm#page=10',[['交易報導','https://news.nextapple.com/finance/20240612/A5B3B3FDA0CEA9787D44495E57858BDB'],['出售資料','https://www.fbs168.com/news/6473']]],
 ['西側 · 東平路',-280,35,'東平路至凱旋路','圖面依 OpenStreetMap 建物輪廓顯示現有街區，這段尚未查到可定位的整街廓更新案。','https://www.openstreetmap.org/#map=18/22.9942/120.2337'],
 ['東光 1011｜南紡北側',-316,330,'西側 · 南紡 A2 商場一帶','台南紡織 2016 年公告於東光段 1011 地號投資興建商場出租。地號為公告當時記載，現行分割及所有權待查。','https://news.cnyes.com/news/id/3611574'],
 ['西側 · 南紡 A1',-343,450,'中華東路一段 366 號','既有購物中心。南紡三期另有開發規劃，確切量體及工期待確認。','https://m.moneydj.com/f1a.aspx?a=7e08b050-26ae-406c-a5f2-e48e69d9eacc&c=MB06'],
 ['學校用地',209,350,'文中小 3（附） · 4.51 公頃','慈幼工商北側。市府 2026 年東區細部計畫公展資料列為部分開闢（幼兒園）。其他校舍興建時程待確認。','https://w3fs.tainan.gov.tw/Download.ashx?n=5YWs5bGVLeadseWNgOe0sOioiCjkuInpgJop5qGILeioiOeVq%2BabuCjnrKzlha3nq6B%2B6ZmE5Lu2KS5wZGY%3D&u=LzAwMi9GUzAxLzE2Ni9yZWxmaWxlLzE3OTc2Lzg4MTk1NjkvNTMwZTc3MzktMjgyMy00MjUxLWE1NDQtY2Y0ZTBkZjkyMTY2LnBkZg%3D%3D#page=14'],
 ['45、45-1｜浩瀚',-145,319,'浩瀚開發建設實施','2022 年 4 月 1 日起，平實段 45 地號等兩筆土地都市更新事業計畫生效。','https://udweb.tainan.gov.tw/News_Content.aspx?n=17112&s=7911249'],
 ['24｜和宜',154,220,'和宜建設提案','平實段 24 地號店舖及集合住宅，依市府都審紀錄標示。','https://w3fs.tainan.gov.tw/Download.ashx?n=MTA4LTfmrKHlp5Tlk6HmnIPorbDntIDpjIQo5YWs5ZGK54mIKS5wZGY%3D&u=LzAwMS9VcGxvYWQvMTY2L3JlbGZpbGUvMTgwMzMvNzY2NDk0Ni9jNGJiZGM0Mi04NzYwLTQ3N2YtYjA5Mi01MzVkMDdhOTIxNjkucGRm#page=15'],
 ['30、31｜商五',-130,-138,'國有 · 國軍營舍及設施改建基金財產','平實一街至三街，共 11,993.58 ㎡。國產署 2025 年 3 月招標設定地上權。後續得標與建築方案待查。','https://esvc.fnp.gov.tw/tenderSetSuperficies/showInfomation?active=1&tblOMId=2680c3f0216b4a59ad41b1f95f41bcf1'],
 ['32｜嘉鑲案',-101,-18,'國有 · 地上權開發','後甲一路側，6,368 ㎡。三地開發於 2024 年簽約移轉地上權予嘉鑲開發建築，經國產署核准。都審為地上 15 層、地下 4 層，464 戶住宅及 14 間店鋪。公司後續推案規劃列 18 層，最終樓層待核實。','https://w3fs.tainan.gov.tw/Download.ashx?n=MTEzLTE3LeWnlOWToeacg%2BitsOe0gOmMhCjkuI3lkKvnrKwz5qGIKSjlhazlkYrniYgpLnBkZg%3D%3D&u=LzAwMS9VcGxvYWQvMTY2L3JlbGZpbGUvMTgwMzMvODcwODk4Ni8wODY1OTk3OC0xZDYyLTRlMmEtOTk0MS0wM2VhOWQ5OWU5MjkucGRm#page=18',[['地上權移轉','https://www.sandirealestate.com.tw/files/San-di-group/Investor/1-3-1_financial%20information/2025Q4.pdf#page=27'],['公司推案表','https://mopsov.twse.com.tw/nas/STR/143820251224M001.pdf#page=13']]],
 ['33｜商五',-165,-22,'國產署 2025 年招標','平實三街至五路之間的國有地，6,272 ㎡。曾招標設定地上權，使用範圍以地籍為準。','https://esvc.fnp.gov.tw/download?filePath=%2Fupload%2FGM%2FC%2F114%2F%2F1749785238962_9102008235533411.pdf#page=5'],
 ['五路至七街',-140,84,'商業用地','市府第二期重劃圖標示為更商。現有資料未確認個別地主、建案或開工時程。',districtPlan],
 ['七街至平實路',-147,193,'商業用地','市府第二期重劃圖標示為更商。現有資料未確認個別地主、建案或開工時程。',districtPlan],
 ['2、3、5、6｜一期',122,-255,'公有地都更 · 國城建設實施','2024 年一期都市更新及權利變換計畫核定。案內包含公營住宅回饋。地號按原計畫列示。','https://udweb.tainan.gov.tw/News_Content.aspx?n=17112&s=8691879'],
 ['8｜托嬰與公宅',145,-152,'平實二期公辦都更 · 達麗建設','2023 年都審規劃 175 戶、4 間店鋪及托嬰中心。基地 3,077.13 ㎡。',dali],
 ['8-1、15、16、18',99,-30,'平實二期公辦都更 · 達麗建設','8-1 為 R10 住宅，15、16 為 R11，18 為 R12。與 8 地號合計 24,155.5 ㎡，2025 年核定權利變換。','https://www.askalvin.tw/tainan/pingshi/'],
 ['13、14｜R6',272,0,'國有地設定地上權招標','基地 14,706.42 ㎡。截至 2026 年 8 月 25 日彙整紀錄，該次未標脫。','https://www.askalvin.tw/tainan/pingshi/'],
 ['20、21｜R5',272,104,'國有地設定地上權招標','基地 13,132.03 ㎡。截至 2026 年 1 月 12 日彙整紀錄，該次未標脫。','https://www.askalvin.tw/tainan/pingshi/'],
 ['22、23｜地上權',270,205,'國有地設定地上權','22 地號清景麟夢公園，23 地號艾美新時代。23 地號由三地開發取得地上權。','https://www.askalvin.tw/tainan/pingshi/'],
 ['25｜國泰',96,194,'國泰建設實施','2026 年 11 月 11 日起，變更都市更新事業計畫生效。現行權屬須查登記資料。','https://udweb.tainan.gov.tw/News_Content.aspx?n=17112&s=8845818&sms=17986'],
 ['28｜轉運站',-120,-280,'國有 · 財政部國有財產署管理','車站專用區 14,220.38 ㎡，平實森活股份有限公司取得 BOT 案。規劃客運轉乘、餐飲零售與辦公。','https://esvc.fnp.gov.tw/result/singlehtml/291e5656dcdb46bdbb948c6cb5c411d8?cntId=968baf1235ae4fd28d78a0abfcbb383f',[['轉運站開發','https://www.santigroup.com.tw/news-post/news-post-3']]],
 ['平實公園',0,54,'公園用地','市府重劃圖標示公 E3，位於後甲一路、後甲二路之間。',districtPlan],
 ['安居 A',155,122,'國家住都中心興辦','規劃 138 戶社會住宅。',housing+1],
 ...['B','C','D'].map((id,i)=>['安居 '+id,[19,-117,40][i],[337,411,413][i],'國家住都中心興辦','規劃 '+[552,348,325][i]+' 戶社會住宅。',housing+(i+2)])
]
function landUseLine(x,z){
 const zone=zones[zoneAt(x,z)]
 return zone?'<p><i class="swatch" style="background:'+uses[zone[1]][1]+'"></i>'+uses[zone[1]][0]+' · '+zone[0]+'　建蔽／容積 '+zoneLimits(zone[2])+'</p>':''
}
function createLandLabels(){
 return lots.map(([name,x,z,role,description,link,extra=[]])=>{
  const label=document.createElement('button')
  label.className='label lot'
  label.textContent=name
  label.onclick=()=>{
   details.hidden=false
   details.innerHTML='<button aria-label="關閉">×</button><b>'+name+'</b><p>'+role+'</p>'+landUseLine(x,z)+'<p>'+description+'</p><small>平實段街廓示意。權屬依文件當時記載，開發與興辦單位另列。現行地主以土地登記為準。</small><p><a target="_blank" rel="noopener" href="'+link+'">查閱資料</a>　<a target="_blank" rel="noopener" href="'+districtPlan+'">重劃圖</a></p>'
   for(const [title,href] of extra){
    const source=document.createElement('a')
    source.href=href
    source.textContent=title
    source.target='_blank'
    source.rel='noopener'
    details.append(source,'　')
   }
   details.querySelector('button').onclick=()=>details.hidden=true
   details.scrollTop=0
  }
  container.append(label)
  return {label,center:new THREE.Vector3(x,4,z)}
 })
}
