// Land, parking and other sales that belong to no project or residential block (plots.js, plots-old.js; written by tools/plots.py)
// Both files are fetched when somebody opens a lot or the land view
;(()=>{
const version=document.currentScript.dataset.plots
let ready=0
const LAND=[5,60]
const landRows=i=>(plotSales[i]||[]).filter(r=>r[2]==='土地'&&!r[7])
const allRows=i=>[...ready>1&&pastPlots[i]||[],...plotSales[i]||[]].sort((a,b)=>b[1]-a[1])
const waiting=[]
function load(src){
 return new Promise((done,fail)=>{
  const tag=document.createElement('script')
  tag.src=src
  tag.onload=done
  tag.onerror=()=>{
   tag.remove()
   fail()
  }
  document.head.append(tag)
 })
}
let loading=null
function fetchPlots(){
 loading??=load('plots.js?v='+version).then(()=>{
  ready=1
  return load('plots-old.js?v=20270116f')
 }).then(()=>{ready=2}).catch(error=>{
  loading=null
  throw error
 })
 return loading
}
function table(rows){
 return '<table class="dense"><tr><th>年月</th><th>地號或門牌</th><th>建／地<br><small>坪數</small></th><th>單價<br><small>萬／坪</small></th><th>總價<br><small>萬</small></th></tr>'+
 rows.map(r=>'<tr><td>'+month(r[1])+'</td><td>'+r[0]+'<br><small>'+r[2]+(r[7]?'，* '+r[7]:'')+(r[8]?'，位置取鄰近地號或門牌':'')+'</small></td><td>'+(r[4]||'－')+'<br>'+(r[5]||'－')+'</td><td>'+perPing(r[3])+'</td><td>'+wan(r[6])+'</td></tr>').join('')+'</table>'
}
const note='<small>內政部實價登錄，登記至 '+salesThrough+'，每月自動更新 3 次。土地單價是總價除以土地坪數，位置依市府宗地座標。* 不計入中位數：特殊關係、協議價購、公共設施用地、面積小於 3 坪。</small>'
// Registered sales of one parcel. Section names repeat between districts, so only zones around the place count
// title: a pattern, as the ministry writes the government's own characters as a number
window.lotSales=(title,x,z)=>fetchPlots().then(()=>{
 const near=i=>Math.hypot(zones[i][4][0][0]-x,zones[i][4][0][1]-z)<2500,rows=[]
 for(const from of [plotSales,pastPlots])for(const [i,all] of Object.entries(from))if(all.some(r=>title.test(r[0]))&&near(i))rows.push(...all.filter(r=>title.test(r[0])))
 rows.sort((a,b)=>b[1]-a[1])
 return '<p><b class="lotname">這筆地號的成交</b> '+(rows.length?rows.length+' 筆</p>'+table(rows):'2012 年起沒有查到。</p>')+'<small>多筆土地一起賣時，登錄只寫第一筆地號，所以可能漏列。有房屋的買賣用門牌登錄，不在這裡。</small>'
})
function byYear(rows){
 const land=rows.filter(r=>r[2]==='土地'&&!r[7])
 return yearTable('土地',land.map(r=>[r[1],r[3]]),1)
}
function showPlots(i){
 selected=-1
 const rows=allRows(i),land=landRows(i)
 details.innerHTML='<button aria-label="關閉">×</button><b>'+zones[i][0]+'｜土地與其他成交</b>'+
 (land.length?'<p>土地每坪中位數 <b>'+middle(land.map(r=>r[3])).toFixed(1)+' 萬元</b>（2021 年起 '+land.length+' 筆）</p>':'<p>2021 年起沒有可計入行情的土地成交。</p>')+
 byYear(rows)+'<p><b class="lotname">2012 年起共 '+rows.length+' 筆</b></p>'+(rows.length?table(rows.slice(0,300)):'')+
 (rows.length>300?'<p><button class="allsales">再列出其餘 '+(rows.length-300)+' 筆</button></p>':'')+
 '<p><button class="go">看用地規定</button></p>'+note
 const more=details.querySelector('.allsales')
 if(more)more.onclick=()=>{more.parentElement.outerHTML=table(rows.slice(300))}
 details.querySelector('.go').onclick=()=>plainZone(i)
 openDetails()
}
// A line in the card of a lot or block; the rows come after a tap on phones and by themselves elsewhere
function addLine(i){
 const place=document.createElement('p')
 const last=[...details.children].filter(e=>e.tagName==='SMALL').pop()||details.lastChild
 const fill=()=>{
  const rows=allRows(i),land=landRows(i)
  place.innerHTML='<b class="lotname">土地、車位與其他成交</b> '+(rows.length?rows.length+' 筆'+(land.length?'，土地每坪中位數 '+middle(land.map(r=>r[3])).toFixed(1)+' 萬元':'')+'<br><button class="go">看這塊地 2012 年起全部成交</button>':'2012 年起沒有登錄。')
  const button=place.querySelector('button')
  if(button)button.onclick=()=>showPlots(i)
 }
 const get=()=>{
  place.textContent='土地成交載入中…'
  fetchPlots().then(fill,()=>offer('載入失敗，再試一次'))
 }
 const offer=text=>{
  place.innerHTML='<button class="go">'+text+'</button>'
  place.firstChild.onclick=get
 }
 last.before(place)
 if(ready>1)fill()
 else if(lite)offer('載入土地與其他成交')
 else get()
}
const plainZone=showZone
showZone=i=>{
 if(landView&&tool===tools.price)return showPlots(i)
 plainZone(i)
 if(!(tool===tools.price&&blockOf(i)>=0))addLine(i)
}
const plainBlock=showBlock
showBlock=b=>{
 if(landView&&tool===tools.price)return showPlots(zoneOfBlock(b))
 plainBlock(b)
 addLine(zoneOfBlock(b))
}
// The land tab of the price panel: every lot in the colour of its median land price
let landView=false,sheet=null,order='top'
const panel=document.querySelector('#pricePanel'),views=document.querySelector('#views')
const tab=Object.assign(document.createElement('button'),{textContent:'土地'})
tab.dataset.view='land'
tab.setAttribute('aria-pressed','false')
views.append(tab)
const box=Object.assign(document.createElement('div'),{id:'landView',hidden:true})
document.querySelector('#sellView').after(box)
function drop(){
 if(!sheet)return
 scene.remove(sheet)
 sheet.geometry.dispose()
 sheet.material.dispose()
 sheet=null
}
function paintLand(){
 drop()
 paintBlocks(false)
 paintSkins(()=>grey,false)
 if(!ready)return
 const at=[],colors=[]
 zones.forEach((zone,i)=>{
  if(!shows(zoneRegion(i)))return
  const rows=landRows(i)
  const [r,g,b]=rows.length?heatColor((middle(rows.map(r=>r[3]))-LAND[0])/(LAND[1]-LAND[0])):[44,58,72],color=new THREE.Color().setStyle('rgb('+[r,g,b].map(Math.round)+')')
  const flat=zone[4].map(([x,z])=>new THREE.Vector2(x,z))
  for(const face of THREE.ShapeUtils.triangulateShape(flat,[])){
   const [p,q,s]=face.map(n=>flat[n]),turn=(q.x-p.x)*(s.y-p.y)-(q.y-p.y)*(s.x-p.x)
   for(const v of turn>0?[p,s,q]:[p,q,s]){
    at.push(v.x,.9,v.y)
    colors.push(color.r,color.g,color.b)
   }
  }
 })
 const geometry=new THREE.BufferGeometry()
 geometry.setAttribute('position',new THREE.Float32BufferAttribute(at,3))
 geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3))
 sheet=new THREE.Mesh(geometry,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.9,side:THREE.DoubleSide,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}))
 scene.add(sheet)
}
const districtsOf={pingshi:['東區'],huwei:['東區'],east:['東區'],west:['中西區'],north:['北區'],south:['南區'],coast:['安平區'],annan:['安南區'],yongkang:['永康區'],rende:['仁德區'],gueiren:['歸仁區'],shanhua:['善化區'],xinhua:['新化區'],xinshi:['新市區'],anding:['安定區'],madou:['麻豆區'],jiali:['佳里區'],xinying:['新營區'],guanmiao:['關廟區'],xigang:['西港區'],qigu:['七股區'],yanshui:['鹽水區'],liuying:['柳營區'],xuejia:['學甲區'],xiaying:['下營區'],baihe:['白河區'],houbi:['後壁區'],jiangjun:['將軍區'],yujing:['玉井區']}
function list(){
 box.textContent=''
 if(ready<2){
  box.innerHTML='<p>土地成交載入中…</p>'
  return
 }
 const rows=[]
 zones.forEach((zone,i)=>{
  if(!shows(zoneRegion(i)))return
  const land=landRows(i)
  if(land.length)rows.push([i,Math.max(...land.map(r=>r[3])),middle(land.map(r=>r[3])),land.length,land.reduce((a,b)=>b[3]>a[3]?b:a)[0]])
 })
 const by=order==='top'?1:2
 rows.sort((a,b)=>b[by]-a[by])
 box.innerHTML='<div class="kinds"><button data-order="top">最高單價</button><button data-order="median">中位單價</button></div><b>土地｜每坪'+(by===1?'最高價':'中位數')+'（萬元，2021 年起）</b><div class="rows"></div><p class="scale"><span>'+LAND[0]+'</span><i class="warm"></i><span>'+LAND[1]+'</span></p><small>點地圖上任一塊地可看逐筆成交。排行只列前 100 塊；灰色是 2021 年起沒有可計入行情的土地成交。</small>'
 for(const button of box.querySelectorAll('[data-order]')){
  button.setAttribute('aria-pressed',String(button.dataset.order===order))
  button.onclick=()=>{
   order=button.dataset.order
   list()
  }
 }
 const place=box.querySelector('.rows')
 rows.slice(0,100).forEach((r,n)=>{
  const row=document.createElement('button')
  row.innerHTML='<small style="min-width:16px">'+(n+1)+'</small><span>'+r[4].split(' 等')[0]+' <small style="float:none">'+zones[r[0]][0]+'</small></span><b>'+r[by].toFixed(1)+'</b><small>'+(by===1?'中位 '+r[2].toFixed(1):'最高 '+r[1].toFixed(1))+'<br>'+r[3]+' 筆</small>'
  row.onclick=()=>{
   const [x,z]=zoneCenter(zones[r[0]][4])
   controls.target.set(x,0,z)
   camera.position.set(x+160,420,z+520)
   controls.update()
   showPlots(r[0])
  }
  place.append(row)
 })
 const lost=districtsOf[area].flatMap(d=>[...pastLoose[d]||[],...plotLoose[d]||[]].map(r=>[...r])).sort((a,b)=>b[1]-a[1])
 if(!lost.length)return
 const more=document.createElement('button')
 more.textContent='位置不明的成交 '+lost.length+' 筆（'+districtsOf[area][0]+'）'
 more.onclick=()=>{
  selected=-1
  details.innerHTML='<button aria-label="關閉">×</button><b>'+districtsOf[area][0]+'｜位置不明的成交</b><p>登錄資料只有路名、地號已改編，或查不到門牌，所以沒有放在地圖上。共 '+lost.length+' 筆，2012 年起。</p>'+table(lost)+note
  openDetails()
 }
 box.append(more)
}
const baseSell=setSellView
function setView(view){
 landView=view==='land'
 if(!landView)drop()
 baseSell(view==='sell')
 for(const b of views.children)b.setAttribute('aria-pressed',String(b.dataset.view===view))
 document.querySelector('#priceView').hidden=view!=='price'
 box.hidden=!landView
 const small=panel.querySelector(':scope>small')
 if(small)small.hidden=landView
 if(landView){
  list()
  fetchPlots().then(()=>{
   if(!landView||!tool)return
   list()
   refreshMode()
  },()=>{box.innerHTML='<p>土地成交載入失敗，請再按一次「土地」。</p>'})
 }
}
for(const b of views.children)b.onclick=()=>setView(b.dataset.view)
const plainPaint=tools.price.paint
tools.price.paint=()=>{
 if(!landView)return plainPaint()
 paintLand()
 if(ready>1)list()
}
const leavePrices=leaveSun
leaveSun=()=>{
 drop()
 leavePrices()
}
})()
