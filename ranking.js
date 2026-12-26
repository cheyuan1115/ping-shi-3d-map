// Ranking of all Tainan: every community in one list, and the districts side by side.
// Data: rank.js (tools/rank.py) for presales everywhere, summary.js (tools/pack.cjs) for the communities on the map. A new area joins by its entry in "inside".
// For the search: names in the ranking that are not projects on the map, or that the map calls otherwise (on)
const moreNames=[]
{
 // Highest or median, for every table of this page
 let mode=0
 const modes=['最高','中位']
 const modeBar=()=>modes.map((t,i)=>'<button data-mode="'+i+'" aria-pressed="'+(i===mode)+'">比'+t+(i?'數':'價')+'</button>').join('')
 // Each row: price per ping, total, count of sales
 const kinds={
  new:{label:'預售大樓（近 1 年）',row:d=>[d.new[mode?0:4],d.new[mode?1:5],d.new[3]]},
  flat:{label:'成屋大樓（近 1 年）',row:d=>[d.flat[mode?0:4],d.flat[mode?1:5],d.flat[3]]},
  house:{label:'成屋透天（近 1 年）',row:d=>[d.house[mode?0:4],d.house[mode?1:5],d.house[3]]},
  pre:{label:'預售銷量（全部類型）',row:d=>[d.preYear,d.pre,d.projects]}
 }
 const heads=['單價','總價','筆數'],volume=['近 1 年','2023 年起','案數']
 const inside={東區:['east','pingshi','huwei'],安南區:['annan'],永康區:['yongkang'],仁德區:['rende'],歸仁區:['gueiren'],善化區:['shanhua'],新化區:['xinhua'],新市區:['xinshi'],安定區:['anding'],麻豆區:['madou'],佳里區:['jiali'],新營區:['xinying'],關廟區:['guanmiao'],西港區:['xigang'],七股區:['qigu'],鹽水區:['yanshui'],柳營區:['liuying'],學甲區:['xuejia'],下營區:['xiaying'],白河區:['baihe'],後壁區:['houbi'],將軍區:['jiangjun'],玉井區:['yujing'],北區:['north'],安平區:['coast'],中西區:['west'],南區:['south']}
 const enough=10,least=3,first=20,pick=document.querySelector('#rankBy'),table=document.querySelector('#rankTable')
 let by=0
 const cell=text=>String(text).replace(/[&<>]/g,c=>'&#'+c.charCodeAt()+';')
 const unit=v=>v?v.toFixed(1):'－',total=v=>v?v.toLocaleString():'－'
 for(const [key,o] of Object.entries(kinds))pick.append(new Option(o.label,key))
 // Districts with enough sales in order, then those with too few to rank
 function sorted(kind,column){
  const all=Object.entries(ranking).map(([name,d])=>[name,kinds[kind].row(d)]).filter(([,r])=>kind==='pre'?r[1]:r[2]).sort((a,b)=>b[1][column]-a[1][column])
  const ok=([,r])=>kind==='pre'||r[2]>=enough
  return [all.filter(ok),all.filter(x=>!ok(x))]
 }
 const districtOf={}
 for(const [d,list] of Object.entries(inside))for(const a of list)districtOf[a]=d
 const end=Number(rankThrough.slice(0,4))*100+Number(rankThrough.slice(5,7))
 // Periods: the first month counted
 const periods=[['2023 年起',202301],['近 1 年',end-99]]
 // Every community: name, district, house, place in projects (-1 off the map), then per period price per ping, highest, total, count, resold contracts
 const items=[]
 projects.forEach(([name],i)=>{
  const d=districtOf[projectArea(i)]
  if(!d||!summary[name])return
  const [house,...figures]=summary[name],by=periods.map((p,k)=>{
   const [price,most,passed,total,dear,again,count]=figures.slice(k*7,k*7+7)
   return {price,most,passed:!!passed,total,dear,again:!!again,count}
  })
  items.push({name,d,house:!!house,i,by})
 })
 for(const [d,{top}] of Object.entries(ranking))for(const t of top){
  if(t[13].some(n=>projectAt.has(n))||t[0]==='未填案名')continue
  items.push({name:t[0],d,house:!!t[5],i:-1,row:t,by:[{price:t[3],most:t[8],total:t[4],dear:t[14],count:t[7]},{price:t[9],most:t[12],total:t[10],dear:t[15],count:t[11]}]})
 }
 const round=v=>total(Math.round(v)),columnsOf=m=>[[modes[m]+'單價',m?'price':'most',unit],[modes[m]+'總價',m?'total':'dear',round],['筆數','count',total]]
 for(const x of items)if(x.i<0)moreNames.push({name:x.name,district:x.d,house:x.house,show:()=>showProject(x)})
 for(const [d,{top}] of Object.entries(ranking))for(const t of top){
  const on=t[13].find(n=>projectAt.has(n))
  if(on)moreNames.push({name:t[0],district:d,house:!!t[5],on})
 }
 // Names are often typed with a character that sounds the same
 const plain=t=>t.toLowerCase().replace(/[\s・·.]/g,'').replace(/[盤盘]/g,'磐').replace(/[雲云]/g,'耘').replace(/寶/g,'寳').replace(/台/g,'臺')
 // One ranking table: all of Tainan, or one district when given
 function board(box,fixed){
  let type=0,order=0,period=0,where=fixed||'',shown=first,find=''
  const pool=()=>items.filter(x=>!where||x.d===where)
  if(!pool().some(x=>!x.house))type=1
  box.className='board'
  box.innerHTML='<div class="kinds"></div><div class="kinds modes"></div>'+(fixed?'':'<div class="kinds"><select aria-label="行政區"><option value="">全台南</option>'+Object.keys(ranking).map(d=>'<option>'+d+'</option>').join('')+'</select><input type="search" placeholder="找案名" aria-label="找案名"></div>')+'<div class="list"></div>'
  const bar=box.firstChild,modeBox=box.querySelector('.modes'),list=box.lastChild,area=box.querySelector('select'),search=box.querySelector('input')
  const draw=()=>{
   const columns=columnsOf(mode),here=pool(),key=columns[order][1],match=here.filter(x=>x.house===(type===1)),ranked=match.filter(x=>x.by[period].count>=least).sort((a,b)=>b.by[period][key]-a.by[period][key]||b.by[period].count-a.by[period].count)
   const rows=ranked.map((x,k)=>[x,k+1]).filter(([x])=>!find||plain(x.name).includes(find)),few=find?match.filter(x=>x.by[period].count<least&&plain(x.name).includes(find)):[]
   bar.innerHTML=['大樓','透天'].map((t,i)=>'<button data-type="'+i+'" aria-pressed="'+(i===type)+'">'+t+' '+here.filter(x=>x.house===(i===1)).length+'</button>').join('')+'<i></i>'+periods.map(([t],i)=>'<button data-period="'+i+'" aria-pressed="'+(i===period)+'">'+t+'</button>').join('')
   modeBox.innerHTML=modeBar()
   for(const b of modeBox.children)b.onclick=()=>{
    mode=Number(b.dataset.mode)
    shown=first
    draw()
    fill()
   }
   list.innerHTML='<table class="dense"><thead><tr><th></th><th>建案</th>'+columns.map(([h],i)=>'<th><button data-c="'+i+'" aria-pressed="'+(i===order)+'">'+h.replace(/^(..)(..)$/,'$1<br>$2')+(i===order?'▼':'')+'</button></th>').join('')+'</tr></thead><tbody>'+
    [...rows.slice(0,shown),...few.map(x=>[x,'－'])].map(([x,no])=>'<tr data-i="'+items.indexOf(x)+'" tabindex="0"><td>'+no+'</td><td>'+cell(x.name)+(x.i>=0?' ◆':'')+(where?'':'<small>'+x.d+'</small>')+'</td>'+columns.map(([,k,show],c)=>'<td'+(c===order?' class="on"':'')+'>'+show(x.by[period][k])+(k==='most'&&x.by[period].passed||k==='dear'&&x.by[period].again?'<small>轉讓</small>':'')+'</td>').join('')+'</tr>').join('')+'</tbody></table>'+
    (rows.length>shown?'<button class="go more">再看 '+Math.min(50,rows.length-shown)+' 個（共 '+rows.length+' 個）</button>':'')+
    (rows.length||few.length?'':'<p>沒有符合的建案</p>')+
    '<small>'+(type?'透天單價含土地價值，不能和大樓比。':'')+(match.length>ranked.length?'另有 '+(match.length-ranked.length)+' 個在這段期間成交不足 '+least+' 筆，不列名次。':'')+'</small>'
   for(const b of bar.querySelectorAll('[data-type]'))b.onclick=()=>{
    type=Number(b.dataset.type)
    // The price per ping of a house includes its land, so houses start with the total
    order=type?1:0
    shown=first
    draw()
   }
   for(const b of bar.querySelectorAll('[data-period]'))b.onclick=()=>{
    period=Number(b.dataset.period)
    shown=first
    draw()
   }
   for(const b of list.querySelectorAll('[data-c]'))b.onclick=()=>{
    order=Number(b.dataset.c)
    draw()
   }
   const more=list.querySelector('.more')
   if(more)more.onclick=()=>{
    shown+=50
    draw()
   }
   for(const row of list.querySelectorAll('tr[data-i]')){
    const x=items[row.dataset.i]
    row.onclick=()=>x.i>=0?focusProject(x.i):showProject(x)
    row.onkeydown=e=>{if(e.key==='Enter')row.onclick()}
   }
  }
  if(area)area.onchange=()=>{
   where=area.value
   shown=first
   draw()
  }
  if(search)search.oninput=()=>{
   find=plain(search.value)
   draw()
  }
  draw()
  return draw
 }
 const source='<p><a target="_blank" rel="noopener" href="https://lvr.land.moi.gov.tw/">內政部實價登錄</a></p>'
 // A presale project outside the detailed maps
 function showProject(x){
  const t=x.row,columns=[...columnsOf(0).slice(0,2),...columnsOf(1)]
  details.innerHTML='<button aria-label="關閉">×</button><b>'+cell(x.name)+'</b><p>'+x.d+'・'+(x.house?'透天':'大樓')+'，這個案子還沒畫進細部地圖</p>'+
   '<table class="dense"><tr><th>預售登錄</th>'+columns.map(([h])=>'<th>'+h+'</th>').join('')+'</tr>'+periods.map(([label],k)=>'<tr><td>'+label+'</td>'+columns.map(([,key,show])=>'<td>'+show(x.by[k][key])+'</td>').join('')+'</tr>').join('')+'</table>'+
   '<p>最近簽約 '+Math.floor(t[6]/100)+'/'+String(t[6]%100).padStart(2,'0')+'</p><button class="go">看'+x.d+'排行</button><small>單價為萬元／坪，已扣車位（車位沒有分開登記的以估算扣除，最高價照登記）。總價為萬元，含車位。中位是排在中間那一戶的價格。</small>'+source
  openDetails()
  details.querySelector('.go').onclick=()=>showDistrict(x.d)
 }
 function showDistrict(name){
  const d=ranking[name]
  const place=(kind,column)=>{
   const [main]=sorted(kind,column),i=main.findIndex(([n])=>n===name)
   return i<0?'':'<small>第 '+(i+1)+' 名</small>'
  }
  const line=(label,key)=>{
   const [price,sum,area,n]=d[key]
   return '<tr><td>'+label+(n&&n<enough?'<br><small>樣本少</small>':'')+'</td><td>'+unit(mode?price:d[key][4])+'<small>'+(mode?'最高 '+unit(d[key][4]):'中位 '+unit(price))+'</small>'+place(key,0)+'</td><td>'+total(mode?sum:d[key][5])+'<small>'+(mode?'最高 '+total(d[key][5]):'中位 '+total(sum))+'</small>'+place(key,1)+'</td><td>'+(n?area.toFixed(1):'－')+'</td><td>'+n.toLocaleString()+'</td></tr>'
  }
  details.innerHTML='<button aria-label="關閉">×</button><b>'+name+'</b>'+
   '<table class="dense"><tr><th>近 1 年'+(mode?'中位數':'最高價')+'</th><th>單價<br><small>萬／坪</small></th><th>總價<br><small>萬</small></th><th>坪數</th><th>筆數</th></tr>'+line('預售大樓','new')+line('成屋大樓','flat')+line('成屋透天','house')+'</table>'+
   (inside[name]?'<p>已有細部地圖：</p>'+inside[name].map(a=>'<button class="go" data-go="'+a+'">'+areas[a].title.split(' ')[0]+'</button>').join(''):'')+
   (d.years.length?'<table class="dense"><tr><th>預售簽約年</th>'+d.years.map(y=>'<th>'+y[0]+'</th>').join('')+'</tr><tr><td>筆數</td>'+d.years.map(y=>'<td>'+y[1].toLocaleString()+'</td>').join('')+'</tr></table>':'')+
   '<p><b style="font-size:15px">建案排行</b><br>點建案看位置或明細，◆ 在細部地圖上</p><div id="mapRank"></div>'+
   '<small>單價已扣車位（沒有分開登記的為估算），總價含車位，坪數是中位數，為扣車位後的建物面積。透天單價含土地價值，不能和大樓比。◆ 含預售與成屋成交，其他只有預售。案名中的 □ 是官方檔案遺失的字。</small><p><a target="_blank" rel="noopener" href="https://lvr.land.moi.gov.tw/">內政部實價登錄</a></p>'
  openDetails()
  board(details.querySelector('#mapRank'),name)
  for(const b of details.querySelectorAll('[data-go]'))b.onclick=()=>openArea(b.dataset.go)
 }
 function fill(){
  const box=document.querySelector('#districtMode')
  box.innerHTML=modeBar()
  box.hidden=pick.value==='pre'
  for(const b of box.children)b.onclick=()=>{
   mode=Number(b.dataset.mode)
   city()
   fill()
  }
  const kind=pick.value,[main,few]=sorted(kind,by),names=kind==='pre'?volume:heads,body=table.tBodies[0]
  table.tHead.innerHTML='<tr><th></th><th>區</th>'+names.map((h,i)=>'<th><button data-by="'+i+'" aria-pressed="'+(i===by)+'">'+h+(i===by?' ▼':'')+'</button></th>').join('')+'</tr>'
  for(const b of table.tHead.querySelectorAll('button'))b.onclick=()=>{
   by=Number(b.dataset.by)
   fill()
  }
  body.textContent=''
  const add=([name,r],no)=>{
   const row=body.insertRow()
   row.tabIndex=0
   row.innerHTML='<td>'+no+'</td><td>'+name+(inside[name]?' ◆':'')+'</td>'+r.map((v,i)=>'<td'+(i===by?' class="on"':'')+'>'+(kind!=='pre'&&i===0?unit(v):v.toLocaleString())+'</td>').join('')
   row.onclick=()=>showDistrict(name)
   row.onkeydown=e=>{if(e.key==='Enter')showDistrict(name)}
  }
  main.forEach((item,i)=>add(item,i+1))
  if(few.length){
   const row=body.insertRow()
   row.className='few'
   row.innerHTML='<td colspan="5">以下樣本不足 '+enough+' 筆，不列名次</td>'
   few.forEach(item=>add(item,'－'))
  }
  document.querySelector('#rankNote').textContent=(kind==='pre'?'單位：筆。':'單價為萬元／坪，已扣車位；沒有分開登記的，中位數用估算扣除，無法估算的照登記，最高價一律照登記。總價為萬元，含車位。'+(mode?'中位是排在中間那一戶的價格。':'最高是近 1 年最貴的那一筆，大樓不含一樓和店面，透天只算建物 20 至 150 坪的。')+(kind==='house'?'透天單價含土地價值，不能和大樓比。':''))+'點欄位名稱換排序，點行政區看建案，◆ 有細部地圖。內政部實價登錄，登記資料至 '+rankThrough+'，每月自動更新 3 次。已扣解約，單價和總價不含特殊關係交易。預售約晚 1 個月登錄。'
 }
 pick.onchange=()=>{
  details.hidden=true
  by=0
  fill()
  render()
 }
 const city=board(document.querySelector('#cityRank'))
 fill()
 document.querySelector('#cityNote').textContent='單價為萬元／坪，已扣車位；車位沒有分開登記的，中位數用估算扣除，無法估算的照登記，最高價一律照登記。總價為萬元，含車位。中位是排在中間那一戶的價格。最高是最貴的那一筆，大樓不含一樓和店面，標「轉讓」的是預售屋換約價，取自登錄備註，車位以原價計。◆ 在細部地圖上，含預售與成屋成交；其他建案目前只有預售成交。登記資料至 '+rankThrough+'，每月自動更新 3 次，已扣解約與特殊關係交易。'
 for(const b of document.querySelectorAll('[data-rank]'))b.onclick=()=>{
  for(const c of document.querySelectorAll('[data-rank]')){
   c.setAttribute('aria-pressed',c===b)
   document.querySelector('#'+c.dataset.rank).hidden=c!==b
  }
  details.hidden=true
  render()
 }
 tools.rank={button:document.querySelector('#rank'),panel:document.querySelector('#rankPanel'),paint:()=>{},title:'全台南建案排行 · 點建案看位置'}
 tools.rank.button.onclick=()=>tool===tools.rank?switchLand(false):enterTool(tools.rank)
 if(location.hash==='#rank')openTool()
}
