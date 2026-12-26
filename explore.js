// Completion year and the wording shown for it. A null year means no published date was found.
const schedule={
 '平實轉運站':[2027,'停工中。原訂 2026 年 6 月底，交通局曾估 2027 年'],
 '國城寳實':[2032,'預計 2032 年第 2 季（591 建案資料）'],
 '宜居後甲・R10 公宅':[2029,'預計 2029 年（市府）'],
 '平實薈・厚森':[2031,'預計 2031 年 12 月（591 建案資料）'],
 '和宜世界巨星':[2024,'2024 年 1 月已完工（實價登錄登載）'],
 '浩瀚無極':[2028,'結構體已達 28 樓，預計 2028 年上半年完工（591 建案資料）'],
 '平實安居 A':[2028,'預計 2028 年（住都中心）'],
 '平實安居 B':[2029,'預計 2029 年（住都中心）'],
 '平實安居 C':[2029,'預計 2029 年（住都中心）'],
 '平實安居 D':[2029,'預計 2029 年（住都中心）'],
 '艾美新時代':[2027,'預計 2027 年下半年'],
 '清景麟夢公園':[2027,'預計 2027 年 6 月（591 建案資料）']
}
// Tenure label and the evidence behind it.
const press='<a target="_blank" rel="noopener" href="https://news.nextapple.com/property/20261019/E354F72184838881F23B611A64421516">媒體 2026 年 10 月報導</a>'
const owned='實價登錄每筆都有移轉土地'
const leased='國有地設定地上權，買方沒有土地所有權'
const rented='只租不售'
const tenure={
 '平實轉運站':['不出售住宅','國有土地，BOT 案'],
 '國城寳實':['所有權',owned+'。15 層公宅為社會住宅，不出售'],
 '國城都更｜5、6 地號':['待確認','尚無成交登錄'],
 '達麗 R10':['待確認','尚無成交登錄'],
 '宜居後甲・R10 公宅':['社會住宅',rented],
 '達麗 R11':['待確認','尚無成交登錄'],
 '平實薈・厚森':['所有權',owned],
 '國泰平實':['所有權','依'+press+'，尚未推案'],
 '和宜世界巨星':['所有權',owned],
 '浩瀚無極':['所有權',owned],
 '平實安居 A':['社會住宅',rented],
 '平實安居 B':['社會住宅',rented],
 '平實安居 C':['社會住宅',rented],
 '平實安居 D':['社會住宅',rented],
 '艾美新時代':['地上權',leased],
 '清景麟夢公園':['地上權',leased],
 '遠雄｜原國賓廣場':['待確認','尚無成交登錄'],
 '嘉鑲｜平實段 32':['地上權',leased]
}
// Notes of a district join when it is fetched; those of the small areas inside others came with the page
const smallNotes={core:[[huweiSchedule,huweiHomes]],annan:[[jiufenSchedule,jiufenHomes]],north:[[zhengziSchedule,zhengziHomes]],coast:[[anpingSchedule,anpingHomes]],east:[[barclaySchedule,barclayHomes]]}
function takeNotes(key){
 const sets=[...smallNotes[key]||[],...districts[key]?[districts[key].notes()]:[]]
 for(const [years,units,held={}] of sets){
  Object.assign(schedule,years)
  Object.assign(homes,units)
  for(const name of Object.keys(years))tenure[name]=held[name]||(registered[name]?['所有權',owned]:['待確認','尚無成交登錄'])
  Object.assign(tenure,held)
 }
}
const tenureTag=name=>'<span class="tenure'+(tenure[name][0]==='地上權'?' lease':tenure[name][0]==='所有權'?' own':'')+'">'+tenure[name][0]+'</span>'
const tenureLine=name=>'<p>'+tenureTag(name)+' '+tenure[name][1]+'</p>'
// Homes, shops and source note. Distinct registered units come from sales/.
const link=(text,url)=>'<a target="_blank" rel="noopener" href="'+url+'">'+text+'</a>'
const planned='都審規劃數，日後可能調整'
const homes={
 '國城寳實':[834,0,'媒體報導一、二期合計，另有 238 戶公宅。各來源不一：'+link('591','https://newhouse.591.com.tw/139497/detail')+' 列 1,075 戶住宅、13 間店面，都審為 1,026 戶含公宅'],
 '國城都更｜5、6 地號':[392,0,planned+'，店面數未查到'],
 '達麗 R10':[341,7,planned],
 '宜居後甲・R10 公宅':[175,0,'社會住宅'],
 '達麗 R11':[446,13,planned],
 '平實薈・厚森':[105,2,link('591','https://newhouse.591.com.tw/142243/detail')+'，與都審相符'],
 '國泰平實':[150,0,planned+'，未分住宅與店面'],
 '和宜世界巨星':[168,8,'依實價登錄門牌整理'],
 '浩瀚無極':[832,53,link('591','https://newhouse.591.com.tw/131601/detail')],
 '平實安居 A':[138,0,'社會住宅'],
 '平實安居 B':[552,0,'社會住宅'],
 '平實安居 C':[348,0,'社會住宅'],
 '平實安居 D':[325,0,'社會住宅'],
 '艾美新時代':[278,15,link('PTT 建案文','https://www.ptt.cc/bbs/home-sale/M.1726752582.A.C33.html')+'，總數與 591 相符'],
 '清景麟夢公園':[274,19,link('591','https://newhouse.591.com.tw/135463/detail')],
 '遠雄｜原國賓廣場':[368,12,planned],
 '嘉鑲｜平實段 32':[464,14,planned]
}
takeNotes('core')
tenure['水雲川']=['所有權','實價登錄 275 筆中有 273 筆移轉土地，另 2 筆未載']
// On every card of a community: homes, then what the sales and the register tell about the building
function homeLine(name){
 return unitLine(name)+(houses.has(name)?'':factLines(name))+registryLine(name)
}
function unitLine(name){
 const h=homes[name]
 if(!h)return ''
 if(finished.has(name)){
  const all=h[0]+h[1],done=registered[name]||0
  return '<p><b class="lotname">戶數</b> '+h[0]+' 戶'+(h[1]?'，店面 '+h[1]+' 間':'')+'<br><b class="lotname">有成交</b> '+done+' 戶／共 '+all.toLocaleString()+' 戶（'+Math.round(done/all*100)+'%）<br><span class="meter"><i style="width:'+done/all*100+'%"></i></span><small>'+h[2]+(done<all?'。成交戶數含轉手的同一戶只算一次，其餘可能是未出售、建商或地主保留，無法分辨。':'。同一戶轉手多次只算一次。')+'</small></p>'
 }
 const [units,shops,note]=h,sold=registered[name],total=units+shops,about=name==='國城寳實'?'約 ':''
 return '<p><b class="lotname">戶數</b> '+about+units.toLocaleString()+' 戶'+(shops?'，店面 '+shops+' 間':'')+
 (sold?'<br><b class="lotname">已登錄</b> '+sold+' 戶／共'+(about||' ')+total.toLocaleString()+' 戶（'+about+Math.round(sold/total*100)+'%）<br><span class="meter"><i style="width:'+sold/total*100+'%"></i></span>':'')+
 '<small>'+note+(sold?'。登錄資料至 '+salesThrough+'，已扣解約與同戶重複，不等於實際銷售率':'')+'。</small></p>'
}
const due=i=>schedule[projects[i][0]]||[null,'尚未查到公開日期']
const yearInput=document.querySelector('#year')
const yearText=document.querySelector('#yearText')
const standing=i=>Number(yearInput.value)>2032||(due(i)[0]||9999)<=Number(yearInput.value)
function setYear(year){
 yearInput.value=year
 yearText.textContent=year>2032?'全部建案':year+' 年底'
 projectMeshes.forEach((list,i)=>{for(const mesh of list)mesh.visible=standing(i)})
 dressWide()
 heights=null
 blockers=null
 heatDate=''
 if(selected>=0&&!standing(selected)){
  selected=-1
  list.value=''
  details.hidden=true
 }
 renderer.shadowMap.needsUpdate=true
 if(sunMode){
  details.hidden=true
  updateSun()
 }
 refreshMode()
 render()
}
let yearTimer=0
yearInput.oninput=()=>{
 const year=Number(yearInput.value)
 yearText.textContent=year>2032?'全部建案':year+' 年底'
 clearTimeout(yearTimer)
 yearTimer=setTimeout(()=>setYear(year),120)
}
const baseFocus=focusProject
focusProject=i=>{
 if(i>=0&&!brought(projectArea(i)))return fetchFirst(projectArea(i),()=>focusProject(i))
 // In the price view, labels and the project menu open the sales panel.
 if(tool===tools.price&&i>=0&&shows(projectArea(i))){
  if(!standing(i))setYear(2033)
  showPrice(i,null,0)
  return
 }
 if(i>=0&&!standing(i))setYear(2033)
 baseFocus(i)
 if(i<0)return
 const stats=priceStats(projects[i][0])
 details.querySelector('p').insertAdjacentHTML('afterend',tenureLine(projects[i][0])+homeLine(projects[i][0])+'<p><b class="lotname">完工</b> '+due(i)[1]+(stats&&houses.has(projects[i][0])?'<br><b class="lotname">實價</b> '+stats.count+' 筆，每戶總價中位數 '+wan(stats.total)+' 萬元':stats?'<br><b class="lotname">實價</b> '+stats.count+' 筆，中位數每坪 '+stats.median.toFixed(1)+' 萬元':'')+'</p>'+(stats?recentSales(stats,projects[i][0]):''))
 const all=details.querySelector('.allsales')
 if(all)all.onclick=()=>showPrice(i,null,0)
}
// Blocks outside Ping-shi, commercial zones included from Zhengziliao on: completed sales grouped by block
const blockOf=i=>{
 const start=areaStart[regionOf('zones')(Math.max(i,0))]
 return i>=areaStart.huwei.zones&&(zones[i][1]==='res'||zones[i][1]==='com'&&['east','west','north','south','coast','annan','yongkang','rende','gueiren','shanhua','xinhua','xinshi','anding','madou','jiali','xinying','guanmiao','xigang','qigu','yanshui','liuying','xuejia','xiaying','baihe','houbi','jiangjun','yujing'].includes(zoneRegion(i)))?i-start.zones+start.blocks:-1
}
function blockStats(b,kind='透天'){
 const rows=(blockSales[b]||[]).filter(r=>!r[8]&&(kind==='透天')===(r[1]==='透天'))
 return rows.length?{rows,count:rows.length,total:middle(rows.map(r=>r[6])),unit:middle(rows.map(r=>r[3]))}:null
}
const perPing=v=>v?v.toFixed(1):'－'
function blockRows(rows){
 return '<table class="dense"><tr><th>年月</th><th>門牌</th><th>建／地<br><small>坪數</small></th><th>單價<br><small>萬／坪</small></th><th>總價<br><small>萬</small></th></tr>'+rows.map(r=>'<tr><td>'+month(r[2])+'</td><td>'+r[0]+'<br><small>'+r[1]+(r[7]?'，'+r[7]+' 年建':'')+(r[8]?'，* '+r[8]:'')+'</small></td><td>'+r[4]+'<br>'+r[5]+'</td><td>'+perPing(r[3])+'</td><td>'+wan(r[6])+'</td></tr>').join('')+'</table>'
}
function blockSummary(b){
 return ['透天','大樓'].map(kind=>{
  const s=blockStats(b,kind)
  return s?'<p><b class="lotname">'+(kind==='透天'?'透天':'大樓與華廈')+'</b> '+s.count+' 筆，'+(kind==='透天'?'每戶總價中位數 <b>'+wan(s.total)+' 萬元</b>（'+wan(Math.min(...s.rows.map(r=>r[6])))+' 至 '+wan(Math.max(...s.rows.map(r=>r[6])))+'）':'每坪中位數 <b>'+s.unit.toFixed(1)+' 萬元</b>')+'</p>':''
 }).join('')
}
// past/ holds the sales filed from 2012 to 2020 by district; medians and colours keep to 2021 onwards
// They follow after a district has opened; phones fetch them only when somebody asks for them
const pastSales={},pastBlocks={},pastState={}
const pastOf=()=>area==='pingshi'||area==='huwei'?['core']:area==='east'?['east','core']:[area]
const pastReady=()=>pastOf().every(key=>pastState[key]==='ready')
function takePast(key,part){
 Object.assign(pastSales,part.pastSales)
 Object.assign(pastBlocks,part.pastBlocks)
 pastState[key]='ready'
}
function fetchPast(){
 for(const key of pastOf()){
  if(pastState[key])continue
  pastState[key]='loading'
  addScript(key==='core'?corePast:districts[key].past).then(()=>{
   if(!pastReady())return
   for(const spot of document.querySelectorAll('.past')){
    if(spot.dataset.block)showBlock(Number(spot.dataset.block))
    else spot.outerHTML=pastSection(spot.dataset.name)||'<p>2012 至 2020 年沒有成交登錄。</p>'
   }
  },()=>{
   pastState[key]=''
   for(const button of document.querySelectorAll('.past button'))button.textContent='載入失敗，再試一次'
  })
 }
}
if(!lite)scriptsRun.then(fetchPast)
document.addEventListener('click',e=>{
 if(!e.target.closest?.('.past button'))return
 e.target.textContent='載入中…'
 fetchPast()
})
const pastButton=kind=>'<div class="past" '+kind+'><p><button class="allsales">載入 2012 至 2020 年的成交</button></p></div>'
const blockAll=b=>[...pastReady()&&pastBlocks[b]||[],...blockSales[b]||[]].sort((x,y)=>x[2]-y[2])
function yearTable(title,pairs,unit){
 const years=[...new Set(pairs.map(p=>Math.floor(p[0]/100)))].sort()
 return years.length?'<table><tr><th>'+title+'成交年</th><th>筆數</th><th>'+(unit?'每坪中位數萬':'總價中位數萬')+'</th></tr>'+years.map(y=>{
  const list=pairs.filter(p=>Math.floor(p[0]/100)===y).map(p=>p[1])
  return '<tr><td>'+y+'</td><td>'+list.length+'</td><td>'+(unit?middle(list).toFixed(1):wan(middle(list)))+'</td></tr>'
 }).join('')+'</table>':''
}
function pastSection(name){
 if(!pastReady())return pastButton('data-name="'+name+'"')
 const rows=pastSales[name]
 if(!rows)return ''
 const house=houses.has(name)
 return '<p><b class="lotname">歷年行情（2012 年起）</b></p>'+yearTable('',[...rows,...sales[name]||[]].filter(r=>!r[6]&&(house||r[3])).map(r=>[r[2],house?r[5]:r[3]]),!house)+
 '<details><summary>2012 至 2020 年登記的 '+rows.length+' 筆</summary><table class="dense"><tr><th>年月</th><th>'+(house?'門牌':'戶別')+'</th><th>坪數</th><th>單價<br><small>萬／坪</small></th><th>總價<br><small>萬</small></th></tr>'+[...rows].reverse().map(r=>'<tr><td>'+month(r[2])+(r[6]?'<br>* '+r[6]:'')+'</td><td>'+unitText(r)+'</td><td>'+r[4]+'</td><td>'+perPing(r[3])+'</td><td>'+totalText(r)+'</td></tr>').join('')+'</table><small>這些單價照登記，車位沒有分開的會含車位。</small></details>'
}
function showBlock(b){
 selected=-1
 const all=blockAll(b).reverse(),since=pastReady()?'2012':'2021'
 details.innerHTML='<button aria-label="關閉">×</button><b>'+blockNames[b]+'街廓</b><p>'+zones[zoneOfBlock(b)][0]+'</p>'+
 (all.length?(blockSales[b]?blockSummary(b):'<p>2021 年起沒有成交，以下是更早的紀錄。</p>')+yearTable('透天',all.filter(r=>!r[8]&&r[1]==='透天').map(r=>[r[2],r[6]]))+yearTable('大樓與華廈',all.filter(r=>!r[8]&&r[1]!=='透天'&&r[3]).map(r=>[r[2],r[3]]),1)+
 '<p><b class="lotname">'+since+' 年起共 '+all.length+' 筆</b></p>'+blockRows(all):'<p>'+since+' 年起沒有成屋成交登錄。</p>')+(pastReady()?'':pastButton('data-block="'+b+'"'))+
 '<small>內政部實價登錄成屋資料，登記至 '+salesThrough+'，每月自動更新 3 次。依門牌歸入街廓，* 不計入中位數。這裡的大樓單價照登記，車位沒有分開的會含車位。透天總價受地坪、屋齡、裝修影響，筆數少時中位數僅供參考。</small><p><a target="_blank" rel="noopener" href="https://lvr.land.moi.gov.tw/">內政部實價登錄</a></p>'
 openDetails()
}
const baseZone=showZone
showZone=i=>{
 const b=blockOf(i)
 if(tool===tools.price&&b>=0)return showBlock(b)
 baseZone(i)
 if(b<0)return
 details.querySelector('table').insertAdjacentHTML('afterend','<p><b class="lotname">'+blockNames[b]+'街廓的成交</b></p>'+(blockAll(b).length?blockSummary(b)+blockRows(blockAll(b).slice(-3).reverse())+'<p><button class="allsales">看這個街廓 2012 年起全部 '+blockAll(b).length+' 筆</button></p>':'<p>2012 年起沒有成屋成交登錄。</p>'))
 const all=details.querySelector('.allsales')
 if(all)all.onclick=()=>showBlock(b)
}
function paintBlocks(on){
 for(const mesh of blockMeshes){
  const s=on&&blockStats(mesh.userData.block)
  mesh.material.color.set(plainColor)
  if(on)mesh.material.color.setStyle('rgb('+(s?heatColor((s.total-HOUSE[0])/(HOUSE[1]-HOUSE[0])).map(v=>Math.round(v*.85)):[70,84,98]).join(',')+')')
 }
}
// The highest price at which a presale contract was sold on
function resoldLine(name){
 const list=(transfers[name]||[]).filter(r=>r[1])
 if(!list.length)return ''
 const r=list.reduce((a,b)=>b[1]>a[1]?b:a)
 return '<p><b class="lotname">預售轉讓</b> '+transfers[name].length+' 筆，最高每坪 '+r[1].toFixed(1)+' 萬元（'+month(r[0])+'，'+r[5]+'，'+r[2]+' 坪，總價 '+r[3].toLocaleString()+' 萬元）</p>'
}
function recentSales(s,name){
 const totals=s.rows.map(r=>r[5]),units=s.rows.map(r=>r[3]).filter(Boolean)
 return (units.length?'<p><b class="lotname">成交單價</b> 每坪 '+Math.min(...units).toFixed(1)+' 至 '+Math.max(...units).toFixed(1)+' 萬元</p>'+parkingNote(s.rows):'')+'<p><b class="lotname">成交總價</b> '+wan(Math.min(...totals))+' 至 '+wan(Math.max(...totals))+' 萬元（車位計入總價）</p>'+resoldLine(name)+'<table><tr><th>最近成交</th><th>戶別</th><th>坪數</th><th>單價<br><small>萬／坪</small></th><th>總價<br><small>萬</small></th></tr>'+s.rows.slice(-5).reverse().map(r=>'<tr><td>'+month(r[2])+'</td><td>'+unitText(r)+'</td><td>'+r[4]+'</td><td>'+unitPrice(r)+'</td><td>'+wan(r[5])+'</td></tr>').join('')+'</table><p><button class="allsales">看全部成交</button></p>'
}

// Registered prices
const middle=a=>{
 const s=[...a].sort((x,y)=>x-y),n=s.length
 return n%2?s[n>>1]:(s[n/2-1]+s[n/2])/2
}
const statsKept=new Map()
function priceStats(name,building='',low=0,high=99){
 const key=[name,building,low,high].join('|')
 if(!statsKept.has(key))statsKept.set(key,countStats(name,building,low,high))
 return statsKept.get(key)
}
function countStats(name,building,low,high){
 const rows=(sales[name]||[]).filter(r=>(!building||r[0]===building)&&r[1]>=low&&r[1]<=high)
 if(!rows.length)return null
 const units=rows.map(r=>r[3])
 return {rows,total:middle(rows.map(r=>r[5])),count:rows.length,median:middle(units),min:Math.min(...units),max:Math.max(...units)}
}
// Only these model towers carry the same letters as the registered sales.
const towerOf=(name,part)=>name==='國城寳實'?part[0]:''
const wan=n=>Math.round(n).toLocaleString()
const PRICE=[25,70]
// Whole houses are compared by total price (10,000 TWD).
const HOUSE=[1500,5500]
const grey=[92,108,122]
function paintSkins(color,roofs){
 heatDate=''
 fillSkins(skin=>standing(skin.index)&&(roofs||!skin.normal[1]),color)
 showSkins(true)
}
function paintPrices(){
 paintBlocks(area!=='pingshi')
 const cache=new Map()
 paintSkins((skin,i,j)=>{
  const name=projects[skin.index][0],tower=towerOf(name,skin.part),house=houses.has(name),key=name+tower+(house?'':j)
  if(!cache.has(key)){
   const s=house?priceStats(name):priceStats(name,tower,j+1,j+1)
   cache.set(key,s&&house?heatColor((s.total-HOUSE[0])/(HOUSE[1]-HOUSE[0])):s?heatColor((s.median-PRICE[0])/(PRICE[1]-PRICE[0])):grey)
  }
  return cache.get(key)
 },false)
}
// Parking filed inside the price: taken out at the usual price in the community (r[10] is 1), or still in it (2)
const unitPrice=r=>r[3]?r[10]===1?'約 '+r[3].toFixed(1):r[3].toFixed(1)+(r[10]===2?'<br><small>含車位</small>':''):'－'
function parkingNote(rows){
 const about=rows.filter(r=>r[10]===1).length,within=rows.filter(r=>r[10]===2).length
 return about||within?'<p><small>'+(about?'「約」'+about+' 筆：登記時車位沒有分開，用同社區車位中位數扣除後估算。':'')+(within?'「含車位」'+within+' 筆：車位價格或面積不明，無法扣除，單價照登記，通常偏低。':'')+'</small></p>':''
}
const unitText=r=>(r[1]&&!/樓/.test(r[7])?r[1]+' 樓 ':'')+(r[7]||'')+(r[8]?'<br><small>'+r[8]+'</small>':'')
const totalText=r=>wan(r[5])+(r[9]?'<br><small>含車位 '+wan(r[9])+'</small>':'')
const month=m=>Math.floor(m/100)+'/'+String(m%100).padStart(2,'0')
// Small table by building or room count, shown when there are at least two groups
function splitTable(title,rows,key){
 const groups=[...new Set(rows.map(key))].filter(Boolean).sort()
 if(groups.length<2)return ''
 return '<table><tr><th>'+title+'</th><th>筆數</th><th>萬元／坪</th><th>總價萬</th></tr>'+groups.map(g=>{
  const part=rows.filter(r=>key(r)===g)
  return '<tr><td>'+g+'</td><td>'+part.length+'</td><td>'+middle(part.map(r=>r[3])).toFixed(1)+'</td><td>'+wan(middle(part.map(r=>r[5])))+'</td></tr>'
 }).join('')+'</table>'
}
function showHouses(i){
 const name=projects[i][0],s=priceStats(name)
 selected=-1
 if(!s){
  details.innerHTML='<button aria-label="關閉">×</button><b>'+name+'</b>'+tenureLine(name)+homeLine(name)+'<p>'+(!pastReady()?'2021 年起沒有可計入行情的成交。':pastSales[name]?'2021 年起沒有可計入行情的成交，以下是更早的紀錄。':'還沒有成交登錄。')+'</p>'+pastSection(name)+'<small>內政部實價登錄，登記資料至 '+salesThrough+'。</small>'
  openDetails()
  return
 }
 const totals=s.rows.map(r=>r[5]),aside=setAside[name]||[],every=[...s.rows,...aside].sort((a,b)=>b[2]-a[2])
 details.innerHTML='<button aria-label="關閉">×</button><b>'+name+'</b>'+tenureLine(name)+homeLine(name)+
 '<p>每戶總價中位數 <b>'+wan(s.total)+' 萬元</b><br>'+wan(Math.min(...totals))+' 至 '+wan(Math.max(...totals))+' 萬元，共 '+s.count+' 筆（'+month(s.rows[0][2])+' 至 '+month(s.rows[s.count-1][2])+'）<br>建物每坪中位數 '+s.median.toFixed(1)+' 萬元</p>'+
 '<table class="dense"><tr><th>年月</th><th>門牌</th><th>建物<br><small>坪數</small></th><th>單價<br><small>萬／坪</small></th><th>總價<br><small>萬</small></th></tr>'+every.map(r=>'<tr><td>'+month(r[2])+(r[6]?'<br>* '+r[6]:'')+'</td><td>'+unitText(r)+'</td><td>'+r[4]+'</td><td>'+(r[3]?r[3].toFixed(1):'－')+'</td><td>'+wan(r[5])+'</td></tr>').join('')+'</table>'+
 (aside.length?'<p>* 未計入中位數。</p>':'')+pastSection(name)+'<p>透天含整塊土地，每坪單價不能和大樓直接比較。</p><small>內政部實價登錄，登記資料至 '+salesThrough+'，每月自動更新 3 次。中位數只用 2021 年起的登記，依門牌與完工日歸戶。</small><p><a target="_blank" rel="noopener" href="https://lvr.land.moi.gov.tw/">內政部實價登錄</a></p>'
 openDetails()
}
// What the city's list of management committees says
function registryLine(name){
 const rows=registry[name]
 if(!rows)return ''
 return '<details class="facts" open><summary>管委會登記資料</summary>'+rows.slice(0,3).map(([title,blocks,up,down,permit,since])=>'<p>'+(title?'<b class="lotname">'+title+'</b><br>':'')+[blocks&&blocks+' 棟',up&&'地上 '+up+' 層',down&&'地下 '+down+' 層'].filter(Boolean).join('、')+(permit?'<br>使用執照 '+permit:'')+(since?'<br>'+since+' 核准成立':'')+'</p>').join('')+(rows.length>3?'<p>另有 '+(rows.length-3)+' 筆登記。</p>':'')+'<small>'+link('臺南市公寓大廈管理組織清冊','https://data.gov.tw/dataset/120168')+'，2026 年 5 月版，依門牌與名稱對應。</small></details>'
}
// Common area, parking prices and management, from the registered sales
function factLines(name){
 const [share,parking,manage]=facts[name]||[]
 let html=''
 if(share)html+='<p><b class="lotname">公設比</b> 約 '+share[0].toFixed(1)+'%（'+(share[1]>1?share[1]+' 筆的中位數，多為 '+share[2].toFixed(1)+'% 至 '+share[3].toFixed(1)+'%':'只有 1 筆')+'）</p>'
 if(parking?.length)html+='<table><tr><th>車位</th><th>筆數</th><th>每位中位數<br><small>萬</small></th><th>多為<br><small>萬</small></th></tr>'+parking.map(([kind,n,price,low,high,late])=>'<tr><td>'+kind+(late?'':'<br><small>2021 年起</small>')+'</td><td>'+n+'</td><td>'+price+'</td><td>'+(low===high?'－':low+' 至 '+high)+'</td></tr>').join('')+'</table>'
 if(manage&&manage[0]>manage[1]*.8)html+='<p><b class="lotname">管理組織</b> 有（依成交登記）</p>'
 else if(manage&&!registry[name]&&manage[0]<manage[1]*.2)html+='<p><b class="lotname">管理組織</b> 登記為無</p>'
 return html&&'<details class="facts" open><summary>公設比與車位</summary>'+html+'<small>由成交登記計算，不是建商公布的數字。公設比不含車位，雨遮等附屬建物算專有；車位取近 3 年，不足 3 筆則用 2021 年起。「多為」在 10 筆以上時去掉最高、最低各一成。</small></details>'
}
function showPrice(i,part,floor){
 if(houses.has(projects[i][0]))return showHouses(i)
 const name=projects[i][0],tower=part?towerOf(name,part):'',s=priceStats(name,tower)
 selected=-1
 let html='<button aria-label="關閉">×</button><b>'+name+(tower?' '+tower+(tower==='公宅'?'':' 棟'):'')+'</b>'+tenureLine(name)+homeLine(name)
 if(!s)html+='<p>官方資料沒有這棟的住宅成交登錄。'+(tenure[name][0]!=='社會住宅'&&part&&part[0]==='公宅'?'社會住宅只租不售。':'')+'</p><p>完工：'+due(i)[1]+'</p>'
 else{
  const top=part?part[6]:Math.max(...projects[i][4].map(p=>p[6])),a=Math.round(top/3),b=Math.round(top*2/3)
  const line=(label,x)=>'<tr><td>'+label+'</td><td>'+(x?x.count:0)+'</td><td>'+(x?x.median.toFixed(1):'－')+'</td></tr>'
  const quarters=[...new Set(s.rows.map(r=>Math.floor(r[2]/100)+' Q'+Math.ceil(r[2]%100/3)))]
  const at=floor?priceStats(name,tower,floor,floor):null
  html+='<p>每坪中位數 <b>'+s.median.toFixed(1)+' 萬元</b><br>'+s.min.toFixed(1)+' 至 '+s.max.toFixed(1)+' 萬元，共 '+s.count+' 筆（'+month(s.rows[0][2])+' 至 '+month(s.rows[s.count-1][2])+'）</p>'+parkingNote(s.rows)+
  (floor?'<p>'+floor+' 樓：'+(at?at.count+' 筆，中位數 '+at.median.toFixed(1)+' 萬元':'沒有登錄')+'</p>':'')+
  '<table><tr><th>樓層</th><th>筆數</th><th>萬元／坪</th></tr>'+line('2 至 '+a+' 樓',priceStats(name,tower,2,a))+line(a+1+' 至 '+b+' 樓',priceStats(name,tower,a+1,b))+line(b+1+' 樓以上',priceStats(name,tower,b+1))+'</table>'+
  '<table><tr><th>成交季</th><th>筆數</th><th>萬元／坪</th></tr>'+quarters.map(q=>{
   const rows=s.rows.filter(r=>Math.floor(r[2]/100)+' Q'+Math.ceil(r[2]%100/3)===q)
   return line(q,{count:rows.length,median:middle(rows.map(r=>r[3]))})
  }).join('')+'</table>'+
  splitTable('棟別',s.rows,r=>tower?'':r[0]&&r[0]+' 棟')+splitTable('房型',s.rows,r=>(/^\d+房/.exec(r[8])||[''])[0])+'<table class="dense"><tr><th>最近成交</th><th>戶別</th><th>坪數</th><th>單價<br><small>萬／坪</small></th><th>總價<br><small>萬</small></th></tr>'+s.rows.slice(-5).reverse().map(r=>'<tr><td>'+month(r[2])+'</td><td>'+unitText(r)+'</td><td>'+r[4]+'</td><td>'+unitPrice(r)+'</td><td>'+totalText(r)+'</td></tr>').join('')+'</table>'
  if(name==='和宜世界巨星'){
   const part=(label,test)=>{
    const rows=s.rows.filter(test)
    return line(label,{count:rows.length,median:middle(rows.map(r=>r[3]))})
   }
   html+='<table><tr><th>簽約時間</th><th>筆數</th><th>萬元／坪</th></tr>'+part('完工前',r=>r[2]<202401)+part('完工後',r=>r[2]>=202401)+'</table><p>全案 176 戶（含店面）都有成交登錄，共 '+(s.count+setAside[name].length)+' 筆。其中 '+setAside[name].length+' 筆為店面或特殊關係交易，列在清單但不計入中位數。多數成交在 2021 年，全案中位數低於近年行情。</p>'
  }
  const later=transfers[name]
  if(later)html+='<p><b class="lotname">預售轉讓價</b></p><table class="dense"><tr><th>轉讓年月</th><th>戶別</th><th>坪數</th><th>單價<br><small>萬／坪</small></th><th>總價<br><small>萬</small></th><th>原價<br><small>萬</small></th></tr>'+[...later].reverse().map(r=>'<tr><td>'+month(r[0])+'</td><td>'+r[5]+'</td><td>'+r[2]+'</td><td>'+(r[1]?r[1].toFixed(1):'－')+'</td><td>'+r[3].toLocaleString()+'</td><td>'+r[4].toLocaleString()+'</td></tr>').join('')+'</table><small>取自實價登錄備註中寫明日期和金額的換約，車位以原價計，不計入中位數。</small>'
  const aside=(setAside[name]||[]).filter(r=>!tower||r[0]===tower)
  const every=[...s.rows,...aside].sort((a,b)=>b[2]-a[2])
  html+='<details><summary>全部 '+every.length+' 筆成交'+(aside.length?'（* '+aside.length+' 筆未計入中位數）':'')+'</summary><table class="dense"><tr><th>年月</th><th>戶別</th><th>坪數</th><th>單價<br><small>萬／坪</small></th><th>總價<br><small>萬</small></th></tr>'+every.map(r=>'<tr><td>'+month(r[2])+(r[6]?'<br>* '+r[6]:'')+'</td><td>'+unitText(r)+'</td><td>'+r[4]+'</td><td>'+unitPrice(r)+'</td><td>'+totalText(r)+'</td></tr>').join('')+'</table></details>'
  if(/艾美|清景麟/.test(name))html+='<p>地上權和所有權住宅不能直接比價。</p>'
 }
 details.innerHTML=html+pastSection(name)+'<small>內政部實價登錄，登記資料至 '+salesThrough+'，每月自動更新 3 次，預售成交約晚 1 個月。單價以扣車位為準，「約」為估算，標「含車位」的無法扣除；坪數為扣車位後的建物面積，總價含車位。中位數排除一樓、店面、解約及特殊關係交易。</small><p><a target="_blank" rel="noopener" href="https://lvr.land.moi.gov.tw/">內政部實價登錄</a></p>'
 openDetails()
}
function openDetails(){
 details.hidden=false
 details.scrollTop=0
 details.querySelector('button').onclick=()=>{
  details.hidden=true
  render()
 }
 render()
}

// Shared mode handling
// Sales progress: share of homes that appear in the registered sales
let sellView=false
const allSold=name=>homes[name]?(registered[name]||0)/(homes[name][0]+homes[name][1]):null
const onlyRent=name=>tenure[name]&&tenure[name][0]==='社會住宅'
function paintProgress(){
 paintBlocks(false)
 paintSkins(skin=>{
  const name=projects[skin.index][0],share=onlyRent(name)||name==='國城寳實'&&skin.part[0]==='公宅'||!registered[name]?null:allSold(name)
  return share===null?grey:heatColor(share)
 },false)
}
function listProgress(){
 const place=document.querySelector('#sellList'),groups=[['預售與新建',[]],['已完工',[]],['還沒有成交登錄',[]],['社會住宅，不出售',[]]]
 projects.forEach((p,i)=>{
  const name=p[0]
  if(!listed(i)||!homes[name])return
  groups[onlyRent(name)?3:!registered[name]?2:finished.has(name)?1:0][1].push([name,i])
 })
 place.textContent=''
 for(const [title,items] of groups){
  if(!items.length)continue
  const total=items.reduce((n,[name])=>n+homes[name][0]+homes[name][1],0),sold=items.reduce((n,[name])=>n+(registered[name]||0),0)
  place.append(Object.assign(document.createElement('p'),{className:'group',textContent:title+'｜'+(sold?sold.toLocaleString()+'／':'')+total.toLocaleString()+' 戶'}))
  for(const [name,i] of items.sort((a,b)=>allSold(b[0])-allSold(a[0]))){
   const row=document.createElement('button'),all=homes[name][0]+homes[name][1],n=registered[name]
   row.className='sell'
   row.innerHTML='<span>'+name+'</span><b>'+(n?Math.round(n/all*100)+'%':all.toLocaleString()+' 戶')+'</b>'+(n?'<small>'+n+'／'+all.toLocaleString()+' 戶</small><i class="meter"><i style="width:'+n/all*100+'%"></i></i>':'')
   row.onclick=()=>{
    if(!standing(i))setYear(2033)
    showPrice(i,null,0)
   }
   place.append(row)
  }
 }
}
function setSellView(on){
 sellView=on
 document.querySelector('#priceView').hidden=on
 document.querySelector('#sellView').hidden=!on
 for(const b of document.querySelectorAll('[data-view]'))b.setAttribute('aria-pressed',String((b.dataset.view==='sell')===on))
 if(tool)refreshMode()
}
for(const b of document.querySelectorAll('[data-view]'))b.onclick=()=>setSellView(b.dataset.view==='sell')
const tools={
 price:{button:document.querySelector('#price'),panel:document.querySelector('#pricePanel'),paint:()=>sellView?paintProgress():paintPrices(),title:'實價登錄 · 點建築看樓層與走勢'}
}
let tool=null
const leaveSunOnly=leaveSun
leaveSun=()=>{
 leaveSunOnly()
 if(!tool)return
 tool.panel.hidden=true
 tool.button.setAttribute('aria-pressed','false')
 tool=null
 pickExtra=null
 refreshMode=()=>{}
 legend.hidden=false
 details.hidden=true
 showSkins(false)
 paintBlocks(false)
}
function pickTower(ray){
 const hit=ray.intersectObjects(targets(),false)[0]
 if(area!=='pingshi'){
  const mass=ray.intersectObjects(blockTargets(),false)[0]
  if(!hit||mass&&mass.distance<hit.distance-15){
   const point=ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0,1,0),0),new THREE.Vector3())
   const b=mass?mass.object.userData.block:point?blockOf(zoneAt(point.x,point.z)):-1
   if(b>=0)showBlock(b)
   return
  }
 }
 if(!hit)return
 const i=hit.object.userData.index,m=hit.object
 const part=m.userData.part
 showPrice(i,part,hit.face.normal.y>.5?0:Math.min(part[6],Math.floor(hit.point.y/part[5]*part[6])+1))
}
function enterTool(next){
 switchLand(false)
 tool=next
 pickExtra=pickTower
 tool.panel.hidden=false
 tool.button.setAttribute('aria-pressed','true')
 legend.hidden=true
 document.querySelector('header small').textContent=tool.title
 refreshMode=()=>{
  details.hidden=true
  const current=tool
  setTimeout(()=>{
   if(tool!==current)return
   current.paint()
   render()
  },30)
 }
 aimTool()
 controls.update()
 refreshMode()
}
for(const item of Object.values(tools))item.button.onclick=()=>tool===item?switchLand(false):enterTool(item)
let priceSort='top'
// What the price list can be sorted by: title, value of a project
const highest=(name,column)=>Math.max(...priceStats(name).rows.map(r=>column===1?r[11]||r[3]:r[5]),...(transfers[name]||[]).map(r=>r[column===1?1:3]))
const priceSorts={top:['每坪最高價（萬元）',n=>highest(n,1)],median:['每坪中位數（萬元）',n=>priceStats(n).median],dear:['每戶最高總價（萬元）',n=>highest(n,2)],total:['每戶總價中位數（萬元）',n=>priceStats(n).total]}
const priceText=(kind,name)=>(kind==='top'||kind==='median'?priceSorts[kind][1](name).toFixed(1):wan(priceSorts[kind][1](name)))
const projectAt=new Map(projects.map((p,i)=>[p[0],i]))
function addPriceRow(name,place,no){
 const s=priceStats(name),house=houses.has(name),row=document.createElement('button')
 row.innerHTML='<small style="min-width:16px">'+no+'</small><span>'+name+(area==='pingshi'?' '+tenureTag(name):'')+'</span><b>'+priceText(priceSort,name)+'</b><small>'+{top:'中位 ',median:'最高 ',dear:'中位 ',total:'最高 '}[priceSort]+priceText({top:'median',median:'top',dear:'total',total:'dear'}[priceSort],name)+'<br>'+s.count+' 筆</small>'
 row.onclick=()=>{
  const i=projectAt.get(name)
  if(!standing(i))setYear(2033)
  showPrice(i,null,0)
 }
 place.append(row)
}
function listPrices(){
 const names=Object.keys(sales).filter(name=>listed(projectAt.get(name)))
 const flats=document.querySelector('#priceList'),rows=document.querySelector('#houseList')
 flats.textContent=rows.textContent=''
 const [what,value]=priceSorts[priceSort],byPrice=(a,b)=>value(b)-value(a)
 document.querySelector('#flatTitle').textContent='大樓｜'+what
 document.querySelector('#houseTitle').textContent='透天｜'+what
 listProgress()
 for(const [i,name] of names.filter(n=>!houses.has(n)).sort(byPrice).entries())addPriceRow(name,flats,i+1)
 for(const [i,name] of names.filter(n=>houses.has(n)).sort(byPrice).entries())addPriceRow(name,rows,i+1)
 document.querySelector('#houses').hidden=area==='pingshi'
 document.querySelector('#flatNote').hidden=area!=='pingshi'
 document.querySelector('#blockNote').hidden=area==='pingshi'
}
for(const b of document.querySelectorAll('[data-sort]'))b.onclick=()=>{
 priceSort=b.dataset.sort
 for(const c of document.querySelectorAll('[data-sort]'))c.setAttribute('aria-pressed',String(c===b))
 listPrices()
}
listPrices()
const sunArea=areaChanged
areaChanged=()=>{
 sunArea()
 listPrices()
 if(!lite)fetchPast()
}
if(area!=='pingshi')areaChanged()
document.querySelector('#through').textContent='登記資料至 '+salesThrough+'。'
function openTool(){
 const item=tools[location.hash.slice(1)]
 if(item)enterTool(item)
}
window.addEventListener('hashchange',openTool)
openTool()
adopters.push(key=>{
 takeNotes(key)
 statsKept.clear()
 const [first]=districts[key].start
 districts[key].names.forEach((name,k)=>{for(const mesh of projectMeshes[first+k])mesh.visible=standing(first+k)})
 for(const {index} of pickable.map(m=>m.userData))if(projectArea(index)===key&&index<first)for(const mesh of projectMeshes[index])mesh.visible=standing(index)
})
