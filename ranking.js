// Ranking of all Tainan districts. Data: rank.js, written by tools/rank.py.
{
 // Each row: price per ping, total, count of sales
 const kinds={
  new:{label:'預售大樓（近 1 年）',row:d=>[d.new[0],d.new[1],d.new[3]]},
  flat:{label:'成屋大樓（近 1 年）',row:d=>[d.flat[0],d.flat[1],d.flat[3]]},
  house:{label:'成屋透天（近 1 年）',row:d=>[d.house[0],d.house[1],d.house[3]]},
  pre:{label:'預售銷量（全部類型）',row:d=>[d.preYear,d.pre,d.projects]}
 }
 const heads=['單價','總價','筆數'],volume=['近 1 年','2023 年起','案數']
 const inside={東區:['east','pingshi','huwei'],安南區:['jiufen'],北區:['zhengzi'],安平區:['anping'],中西區:['west']}
 const enough=10,pick=document.querySelector('#rankBy'),table=document.querySelector('#rankTable')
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
 function showDistrict(name){
  const d=ranking[name]
  const place=(kind,column)=>{
   const [main]=sorted(kind,column),i=main.findIndex(([n])=>n===name)
   return i<0?'':'<br><small>第 '+(i+1)+' 名</small>'
  }
  const line=(label,key)=>{
   const [price,sum,area,n]=d[key]
   return '<tr><td>'+label+(n&&n<enough?'<br><small>樣本少</small>':'')+'</td><td>'+unit(price)+place(key,0)+'</td><td>'+total(sum)+place(key,1)+'</td><td>'+(n?area.toFixed(1):'－')+'</td><td>'+n.toLocaleString()+'</td></tr>'
  }
  details.innerHTML='<button aria-label="關閉">×</button><b>'+name+'</b>'+
   '<table class="dense"><tr><th>近 1 年中位數</th><th>單價<br><small>萬／坪</small></th><th>總價<br><small>萬</small></th><th>坪數</th><th>筆數</th></tr>'+line('預售大樓','new')+line('成屋大樓','flat')+line('成屋透天','house')+'</table>'+
   (d.years.length?'<table class="dense"><tr><th>預售簽約年</th>'+d.years.map(y=>'<th>'+y[0]+'</th>').join('')+'</tr><tr><td>筆數</td>'+d.years.map(y=>'<td>'+y[1].toLocaleString()+'</td>').join('')+'</tr></table>':'')+
   (inside[name]?'<p>已有細部地圖：</p>'+inside[name].map(a=>'<button class="go" data-go="'+a+'">'+areas[a].title.split(' ')[0]+'</button>').join(''):'')+
   (d.top.length?'<p><b style="font-size:15px">預售建案排行</b><br>2023 年起 '+d.projects+' 案，點欄位換排序</p><table class="dense" id="projectRank"><thead></thead><tbody></tbody></table>':'')+
   '<small>單價已扣車位，總價含車位，都是中位數，坪數為扣車位後的建物面積。透天單價含土地價值，不能和大樓比。累計多、近 1 年少，可能是賣完了，也可能是賣不動，登錄資料分不出來。案名中的 □ 是官方檔案遺失的字。</small><p><a target="_blank" rel="noopener" href="https://lvr.land.moi.gov.tw/">內政部實價登錄</a></p>'
  openDetails()
  const box=details.querySelector('#projectRank')
  // Columns: price per ping, total, contracts in the last year, contracts since 2023
  const columns=[['單價',3],['總價',4],['近1年',2],['累計',1]]
  let order=3
  const draw=()=>{
   box.tHead.innerHTML='<tr><th></th><th>案名</th>'+columns.map(([h,c])=>'<th><button data-c="'+c+'" aria-pressed="'+(c===order)+'">'+h+(c===order?'▼':'')+'</button></th>').join('')+'</tr>'
   for(const b of box.querySelectorAll('button'))b.onclick=()=>{
    order=Number(b.dataset.c)
    draw()
   }
   // Prices of houses include the land, so they follow the flats
   const rows=[...d.top].sort((a,b)=>(order>2?a[5]-b[5]:0)||b[order]-a[order]||b[1]-a[1])
   let no=0,last=0
   box.tBodies[0].innerHTML=rows.map(t=>{
    const head=order>2&&t[5]!==last?'<tr><td colspan="6"><small>透天，單價含土地價值，另外排名</small></td></tr>':''
    if(head)no=0
    last=t[5]
    return head+'<tr><td>'+(t[order]?++no:'－')+'</td><td style="white-space:normal">'+cell(t[0])+(t[5]?'<small>透天</small>':'')+'<small>最近簽約 '+Math.floor(t[6]/100)+'/'+String(t[6]%100).padStart(2,'0')+'</small></td>'+columns.map(([,c])=>'<td'+(c===order?' class="on"':'')+'>'+(c===3?unit(t[3]):c===4?total(t[4]):t[c])+'</td>').join('')+'</tr>'
   }).join('')
  }
  if(box)draw()
  for(const b of details.querySelectorAll('[data-go]'))b.onclick=()=>openArea(b.dataset.go)
 }
 function fill(){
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
  document.querySelector('#rankNote').textContent=(kind==='pre'?'單位：筆。':'單價為萬元／坪，總價為萬元，都是中位數。單價已扣車位，總價含車位。'+(kind==='house'?'透天單價含土地價值，不能和大樓比。':''))+'點欄位名稱換排序，點行政區看建案，◆ 有細部地圖。內政部實價登錄，登記資料至 '+rankThrough+'，每月自動更新 3 次。已扣解約，單價和總價不含特殊關係交易。預售約晚 1 個月登錄。'
 }
 pick.onchange=()=>{
  details.hidden=true
  by=0
  fill()
  render()
 }
 fill()
 tools.rank={button:document.querySelector('#rank'),panel:document.querySelector('#rankPanel'),paint:()=>{},title:'全台南各區排行 · 點行政區看建案'}
 tools.rank.button.onclick=()=>tool===tools.rank?switchLand(false):enterTool(tools.rank)
 if(location.hash==='#rank')openTool()
}
