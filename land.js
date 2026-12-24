const districtPlan='https://w3fs.tainan.gov.tw/Download.ashx?n=5oq16LK75Zyw5oOF5b2i56S65oSP5ZyWLnBkZg%3D%3D&u=LzAwMS9VcGxvYWQvNTMvcmVsZmlsZS8xMDk1Ny8zODAyNDc3L2MzZjFlZDNhLTFjY2EtNGNjNi05MjE5LWY5ZDE3ODQwOGU4My5wZGY%3D#page=2'
const lots=[
 ['東光 83｜遠雄案',-233,-149,'西側 · 原國賓廣場，商(3)(申)','2024 年欣睿信公告出售，媒體報導買方為良勳建設，現行登記地主待查。2026 年遠雄建設申請店鋪及集合住宅，地上 25 層、地下 6 層，368 戶住宅、12 間店鋪。','https://w3fs.tainan.gov.tw/Download.ashx?n=MTE1LTHlp5Tlk6HmnIPorbDntIDpjIQo5YWs5ZGK54mIKS5wZGY%3D&u=LzAwMS9VcGxvYWQvMTY2L3JlbGZpbGUvMTgwMzMvODc5NjE1NC9hYjNiMGJjZC00ZTU3LTQzY2MtYTFjMi0zODIwOWNiYzIyNjAucGRm#page=10',[['交易報導','https://news.nextapple.com/finance/20240612/A5B3B3FDA0CEA9787D44495E57858BDB'],['出售資料','https://www.fbs168.com/news/6473']]],
 ['西側 · 東平路',-280,35,'東平路至凱旋路','圖面依 OpenStreetMap 建物輪廓顯示現有街區，這段尚未查到可定位的整街廓更新案。','https://www.openstreetmap.org/#map=18/22.9942/120.2337'],
 ['東光 1011｜南紡北側',-316,330,'西側 · 南紡 A2 商場一帶','台南紡織 2016 年公告於東光段 1011 地號投資興建商場出租。地號為公告當時記載，現行分割及所有權待查。','https://news.cnyes.com/news/id/3611574'],
 ['西側 · 南紡 A1',-343,450,'中華東路一段 366 號','既有購物中心。旁側約 4,200 坪為三期預定地，2026 年 11 月仍在規劃及招商，公司表示尚無明確完工時間表。','https://m.moneydj.com/f1a.aspx?a=7e08b050-26ae-406c-a5f2-e48e69d9eacc&c=MB06'],
 ['學校用地',209,350,'文中小 3（附） · 4.51 公頃','慈幼工商北側。市府 2026 年東區細部計畫公展資料列為部分開闢（幼兒園）。其他校舍興建時程待確認。','https://w3fs.tainan.gov.tw/Download.ashx?n=5YWs5bGVLeadseWNgOe0sOioiCjkuInpgJop5qGILeioiOeVq%2BabuCjnrKzlha3nq6B%2B6ZmE5Lu2KS5wZGY%3D&u=LzAwMi9GUzAxLzE2Ni9yZWxmaWxlLzE3OTc2Lzg4MTk1NjkvNTMwZTc3MzktMjgyMy00MjUxLWE1NDQtY2Y0ZTBkZjkyMTY2LnBkZg%3D%3D#page=14'],
 ['45、45-1｜浩瀚',-145,319,'浩瀚開發建設實施','2022 年 4 月 1 日起，平實段 45 地號等兩筆土地都市更新事業計畫生效。原為 45、46 地號抵費地 12,090.98 ㎡，豐邑旗下旌旗開發以 36.14 億元（每坪 98.8 萬元）標得。','https://udweb.tainan.gov.tw/News_Content.aspx?n=17112&s=7911249'],
 ['24｜和宜',154,220,'和宜建設提案','約 1,375 坪，抵費地以約 8.02 億元標出。平實段 24 地號店舖及集合住宅，依市府都審紀錄標示。','https://w3fs.tainan.gov.tw/Download.ashx?n=MTA4LTfmrKHlp5Tlk6HmnIPorbDntIDpjIQo5YWs5ZGK54mIKS5wZGY%3D&u=LzAwMS9VcGxvYWQvMTY2L3JlbGZpbGUvMTgwMzMvNzY2NDk0Ni9jNGJiZGM0Mi04NzYwLTQ3N2YtYjA5Mi01MzVkMDdhOTIxNjkucGRm#page=15'],
 ['30、31｜商五',-130,-138,'國有 · 國軍營舍及設施改建基金財產','平實一街至三街，共 11,993.58 ㎡。2024 年 3 月首次招標設定地上權，底價約 27.04 億元，流標。2025 年 5 月 5 日再招標，底價約 26.38 億元，結果尚未查到。','https://esvc.fnp.gov.tw/tenderSetSuperficies/showInfomation?active=1&tblOMId=2680c3f0216b4a59ad41b1f95f41bcf1'],
 ['32｜嘉鑲案',-101,-18,'國有 · 地上權開發','後甲一路側，6,368 ㎡。三地開發 2023 年 10 月以約 11.42 億元標得地上權，每坪約 59.3 萬元。三地開發於 2024 年簽約移轉地上權予嘉鑲開發建築，經國產署核准。都審為地上 15 層、地下 4 層，464 戶住宅及 14 間店鋪。公司後續推案規劃列 18 層，最終樓層待核實。','https://w3fs.tainan.gov.tw/Download.ashx?n=MTEzLTE3LeWnlOWToeacg%2BitsOe0gOmMhCjkuI3lkKvnrKwz5qGIKSjlhazlkYrniYgpLnBkZg%3D%3D&u=LzAwMS9VcGxvYWQvMTY2L3JlbGZpbGUvMTgwMzMvODcwODk4Ni8wODY1OTk3OC0xZDYyLTRlMmEtOTk0MS0wM2VhOWQ5OWU5MjkucGRm#page=18',[['地上權移轉','https://www.sandirealestate.com.tw/files/San-di-group/Investor/1-3-1_financial%20information/2025Q4.pdf#page=27'],['公司推案表','https://mopsov.twse.com.tw/nas/STR/143820251224M001.pdf#page=13']]],
 ['33｜商五',-165,-22,'國產署 2025 年招標','平實三街至五路之間的國有地，6,272 ㎡。約 1,897 坪，曾兩度列標設定地上權。最近一次訂於 2025 年 8 月 4 日開標，底價約 13.09 億元，結果尚未查到。使用範圍以地籍為準。','https://esvc.fnp.gov.tw/download?filePath=%2Fupload%2FGM%2FC%2F114%2F%2F1749785238962_9102008235533411.pdf#page=5'],
 ['五路至七街',-140,84,'更新商業區 · 地主待查','市府重劃圖標示為更商。目前沒有查到地主、建案或招標的公開資料。',districtPlan],
 ['36、37｜國防部',-147,193,'國有 · 國防部政治作戰局管理','16,444.3 ㎡（約 4,974 坪）。曾出租作貨櫃商店街及大益夜市，夜市於 2025 年 11 月 2 日結束營業。目前沒有查到後續開發或招標公告。街廓位置依面積與報導比對。','https://www.tainan.gov.tw/News_Content.aspx?n=13303&s=7944282',[['夜市報導','https://house.ettoday.net/news/3053983']]],
 ['2、3｜國城寳實',215,-262,'公有地都更 · 國城建設實施','2024 年一期都市更新及權利變換計畫核定。案內包含公營住宅回饋。2、3 地號基地 17,109.70 ㎡，都審規劃 E 至 K 棟與 15 層公宅。','https://udweb.tainan.gov.tw/News_Content.aspx?n=17112&s=8691879'],
 ['5、6｜國城都更',122,-250,'公有地都更 · 國城建設實施','2024 年一期都市更新及權利變換計畫核定。案內包含公營住宅回饋。5、6 地號基地 11,595.22 ㎡，都審規劃 A 至 D 棟，25 至 26 層，392 戶。','https://udweb.tainan.gov.tw/News_Content.aspx?n=17112&s=8691879'],
 ['8｜托嬰與公宅',145,-152,'平實二期公辦都更 · 達麗建設','2023 年都審規劃 175 戶、4 間店鋪及托嬰中心。基地 3,077.13 ㎡。',dali],
 ['8-1、15、16、18',99,-30,'平實二期公辦都更 · 達麗建設','8-1 為 R10 住宅，15、16 為 R11，18 為 R12。與 8 地號合計 24,155.5 ㎡，2025 年核定權利變換。','https://www.askalvin.tw/tainan/pingshi/'],
 ['17｜抵費地',101,97,'臺南市有抵費地','4,720.16 ㎡，住宅區。2025 年 2 月公告標租 2 年，3 月開標無人投標。','https://land.tainan.gov.tw/News_Content.aspx?n=29646&s=8721448',[['結果整理','https://www.askalvin.tw/tainan/pingshi/']]],
 ['臺南榮家｜平實園區',258,-150,'國軍退除役官兵輔導委員會','450 床長照、養護與失智中心，2023 年 12 月 22 日啟用。','https://twpowernews.com/news_pagein.php?iType=1009&n_id=258097'],
 ['13、14｜R6',272,0,'國有地設定地上權招標','基地 14,706.42 ㎡。2026 年 8 月 24 日開標未標脫。','https://www.askalvin.tw/tainan/pingshi/'],
 ['20、21｜R5',272,104,'國有地設定地上權招標','基地 13,132.03 ㎡。2026 年 1 月 12 日開標未標脫。','https://www.askalvin.tw/tainan/pingshi/'],
 ['22、23｜地上權',270,205,'國有地設定地上權','22 地號清景麟夢公園，23 地號艾美新時代。23 地號由三地開發取得地上權。','https://www.askalvin.tw/tainan/pingshi/'],
 ['25｜國泰',96,194,'國泰建設實施','4,688.87 ㎡。2026 年 11 月 11 日起，變更都市更新事業計畫生效。現行權屬須查登記資料。','https://udweb.tainan.gov.tw/News_Content.aspx?n=17112&s=8845818&sms=17986'],
 ['28｜轉運站',-120,-280,'國有 · 財政部國有財產署管理','車站專用區 14,220.38 ㎡，平實森活股份有限公司取得 BOT 案。規劃客運轉乘、餐飲零售與辦公。2026 年初因土方去化停工，9 月報導仍未復工，業者表示會繼續興建。','https://esvc.fnp.gov.tw/result/singlehtml/291e5656dcdb46bdbb948c6cb5c411d8?cntId=968baf1235ae4fd28d78a0abfcbb383f',[['停工報導','https://news.pts.org.tw/article/827279'],['轉運站開發','https://www.santigroup.com.tw/news-post/news-post-3']]],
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
