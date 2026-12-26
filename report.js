// 開價報告: a page to print for one finished building, in a new tab. Everything comes from what the map has loaded.
(()=>{
 const wan=n=>Math.round(n).toLocaleString(),one=n=>n.toFixed(1),esc=t=>String(t??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c])
 const mid=v=>{
  const s=[...v].sort((a,b)=>a-b),h=s.length>>1
  return s.length%2?s[h]:(s[h-1]+s[h])/2
 }
 const middlePoint=i=>[1,2].map(k=>projects[i][4].reduce((s,p)=>s+p[k],0)/projects[i][4].length)
 const ENOUGH=4,done=i=>due(i)[1].includes('已完工')
 const able=name=>{
  const i=projectAt.get(name)
  return i!==undefined&&!houses.has(name)&&projects[i][4].length&&done(i)&&(sales[name]||[]).length>0
 }
 // Why a card has no report button
 window.noReport=name=>{
  const i=projectAt.get(name)
  return i===undefined||able(name)?'':houses.has(name)?'透天社區':!done(i)?'還沒完工':'還沒有成交登錄'
 }
 const cards=homeLine
 homeLine=name=>(able(name)?'<p><button class="report" data-name="'+esc(name)+'">開價報告</button></p>':'')+cards(name)
 // Months since year 0 and the start of the last two years
 const months=m=>Math.floor(m/100)*12+m%100
 const now=()=>{
  const [y,m]=salesThrough.split('/').map(Number)
  return y*12+m
 }
 const fair=r=>r[3]&&r[10]!==2
 // The newest sales whose price leaves parking out, from the last two years, eight at most
 const recent=name=>(sales[name]||[]).filter(r=>fair(r)&&now()-months(r[2])<24).slice(-8)
 function gather(name){
  const i=projectAt.get(name),parts=projects[i][4],rows=sales[name].filter(fair),left=sales[name].length-rows.length,last=recent(name)
  const kinds=[...facts[name]?.[1]||[]].sort((a,b)=>b[1]-a[1]),aside=(setAside[name]||[]).filter(r=>r[6]!=='解約').length
  const away=list=>Math.round(Math.min(...list.flatMap(a=>parts.map(b=>Math.hypot(a[1]-b[1],a[2]-b[2])))))
  const near=[],land=[]
  projects.forEach((p,k)=>{
   if(k===i||!p[4].length||houses.has(p[0])||!sales[p[0]])return
   const far=away(p[4]),own=recent(p[0]),all=sales[p[0]].filter(r=>fair(r)&&now()-months(r[2])<24)
   if(far>800||own.length<3)return
   if((tenure[p[0]]?.[0]||'')!==(tenure[name]?.[0]||''))return land.push(p[0])
   near.push({name:p[0],far,state:due(k)[1].replace(/（.*$/,''),ready:done(k),count:all.length,price:mid(all.map(r=>r[3]))})
  })
  near.sort((a,b)=>a.far-b.far)
  const c=[parts.reduce((s,p)=>s+p[1],0)/parts.length,parts.reduce((s,p)=>s+p[2],0)/parts.length],stops=[]
  for(const [text,far] of metroPins.filter(p=>p.stop).map(p=>[p.label.textContent,Math.hypot(p.center.x-c[0],p.center.z-c[1])]).sort((a,b)=>a[1]-b[1]))
   if(far<1500&&stops.length<2&&!stops.some(s=>s[0][0]===text[0]))stops.push([text,Math.round(far/10)*10])
  return {name,i,rows,left,last,kinds,aside,near:near.slice(0,5),land,stops}
 }
 // A pale drawing of the surroundings, from the south so that north is up: this building in colour, the others grey, names upright
 function photograph(i,name){
  const parts=projects[i][4],c=[parts.reduce((s,p)=>s+p[1],0)/parts.length,parts.reduce((s,p)=>s+p[2],0)/parts.length],tall=Math.max(...parts.map(p=>p[5]))
  const size=Math.max(tall*1.1,...parts.map(p=>2*Math.hypot(p[1]-c[0],p[2]-c[1])+Math.max(p[3],p[4]))),far=Math.max(230,size*3.1),R=far*2.6
  const inside=([x,z],r=R)=>Math.abs(x-c[0])<r&&Math.abs(z-c[1])<r,view=new THREE.Scene(),made=[],keep=x=>{
   made.push(x)
   return x
  }
  view.background=new THREE.Color('#e9eef1')
  view.add(new THREE.HemisphereLight(0xffffff,0xc3ccd3,2.1))
  const light=new THREE.DirectionalLight(0xffffff,1.5)
  light.position.set(-.55,1,.35)
  view.add(light)
  // Ground
  const sheet=document.createElement('canvas'),pen=sheet.getContext('2d')
  sheet.width=sheet.height=lite?1024:2048
  pen.scale(sheet.width/2/R,sheet.width/2/R)
  pen.translate(R-c[0],R-c[1])
  pen.fillStyle='#e9eef1'
  pen.fillRect(c[0]-R,c[1]-R,2*R,2*R)
  const trace=points=>{
   pen.beginPath()
   for(const [x,z] of points)pen.lineTo(x,z)
  }
  const fill=(points,color)=>{
   trace(points)
   pen.closePath()
   pen.fillStyle=color
   pen.fill()
  }
  for(const q of zones)if((q[1]==='park'||q[1]==='school')&&q[4].some(p=>inside(p)))fill(q[4],q[1]==='park'?'#c9e3c6':'#e6ddf0')
  const land=wides[area]?.state==='ready'?wides[area].land():null
  for(const points of land?.water||[])if(points.some(p=>inside(p)))fill(points,'#b9d9ea')
  const roads=[...paved].filter(r=>r[1].some(p=>inside(p,R*1.3)))
  pen.lineCap=pen.lineJoin='round'
  for(const [more,color] of [[2.4,'#c3ced6'],[0,'#ffffff']])for(const [width,points] of roads){
   trace(points)
   pen.lineWidth=width+more
   pen.strokeStyle=color
   pen.stroke()
  }
  const paper=keep(new THREE.CanvasTexture(sheet))
  paper.colorSpace=THREE.SRGBColorSpace
  paper.anisotropy=8
  const floor=new THREE.Mesh(keep(new THREE.PlaneGeometry(2*R,2*R)),keep(new THREE.MeshBasicMaterial({map:paper})))
  floor.rotation.x=-Math.PI/2
  floor.position.set(c[0],0,c[1])
  view.add(floor)
  // Buildings
  const block=(list,color,edge)=>{
   const lists={position:[],normal:[]}
   for(const [height,points] of list)raise(lists,height,clockwise(points))
   const shape=keep(new THREE.BufferGeometry())
   for(const kind of ['position','normal'])shape.setAttribute(kind,new THREE.Float32BufferAttribute(lists[kind],3))
   const mesh=new THREE.Mesh(shape,keep(new THREE.MeshLambertMaterial({color,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1})))
   view.add(mesh)
   view.add(new THREE.LineSegments(keep(new THREE.EdgesGeometry(shape,30)),keep(new THREE.LineBasicMaterial({color:edge}))))
   return mesh
  }
  const outline=p=>[p[5],[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>partPoint(p,u*p[3]/2,v*p[4]/2))]
  const plain=(wides[area]?wideShapes():[...district.buildings,...greyBuildings]).filter(b=>inside(b[1][0])),others=[]
  const here=projects.map((p,k)=>k).filter(k=>k!==i&&projects[k][4].length&&inside(projects[k][4][0].slice(1,3))&&projectMeshes[k]?.length)
  for(const k of here)others.push(...projects[k][4].map(outline))
  const crowd=[...plain,...others].length?block([...plain,...others],'#cfd8de','#a9b6bf'):null
  block(parts.map(outline),'#ee8a2b','#9a4d0c')
  // A line for each floor
  const rows=[]
  for(const p of parts){
   const ring=outline(p)[1]
   for(let f=1;f<p[6];f++)ring.forEach(([x,z],k)=>rows.push(x,p[5]*f/p[6],z,ring[(k+1)%4][0],p[5]*f/p[6],ring[(k+1)%4][1]))
  }
  if(rows.length){
   const lines=keep(new THREE.BufferGeometry())
   lines.setAttribute('position',new THREE.Float32BufferAttribute(rows,3))
   view.add(new THREE.LineSegments(lines,keep(new THREE.LineBasicMaterial({color:'#c96d18'}))))
  }
  // From the south, turned a little where that shows more of the building
  view.updateMatrixWorld(true)
  const eye=new THREE.PerspectiveCamera(32,1.5,5,far*9),ray=new THREE.Raycaster()
  let best=null
  for(const turn of [.35,-.35,0,.75,-.75]){
   const from=new THREE.Vector3(c[0]+Math.sin(turn)*far*.8,tall*.4+far*.85,c[1]+Math.cos(turn)*far*.8)
   let hidden=0
   for(const p of parts)for(const h of [.9,.5,.2]){
    const way=new THREE.Vector3(p[1],p[5]*h,p[2]).sub(from)
    ray.set(from,way.clone().normalize())
    ray.far=way.length()-Math.max(p[3],p[4])/2
    if(crowd&&ray.intersectObject(crowd,false).length)hidden++
   }
   if(!best||hidden<best.hidden)best={hidden,from}
  }
  eye.position.copy(best.from)
  eye.lookAt(c[0],tall*.35,c[1])
  eye.updateMatrixWorld()
  const picture=document.createElement('canvas'),old=renderer.getSize(new THREE.Vector2()),ratio=renderer.getPixelRatio()
  picture.width=1200
  picture.height=800
  const ink=picture.getContext('2d')
  try{
   renderer.setPixelRatio(1)
   renderer.setSize(1200,800,false)
   renderer.render(view,eye)
   ink.drawImage(renderer.domElement,0,0,1200,800)
  }finally{
   renderer.setPixelRatio(ratio)
   renderer.setSize(old.x,old.y,false)
   for(const x of made)x.dispose()
   render()
  }
  // Names, the nearest first, each only where it fits
  const taken=[],at=(x,y,z)=>{
   const p=new THREE.Vector3(x,y,z).project(eye)
   return [(p.x+1)*600,(1-p.y)*400,p.z]
  }
  const box=(x,y,w,h)=>{
   if(x<8||y<8||x+w>1192||y+h>792||taken.some(t=>x<t[0]+t[2]+8&&x+w+8>t[0]&&y<t[1]+t[3]+6&&y+h+6>t[1]))return false
   taken.push([x,y,w,h])
   return true
  }
  const font=(size,bold)=>{ink.font=(bold?'bold ':'')+size+'px "Microsoft JhengHei","PingFang TC",sans-serif'}
  ink.textBaseline='middle'
  ink.lineJoin='round'
  const top=[...parts].sort((a,b)=>b[5]-a[5]||at(a[1],a[5],a[2])[1]-at(b[1],b[5],b[2])[1])[0],[tx,ty]=at(top[1],top[5],top[2])
  // The building itself stays free of other names
  const corners=parts.flatMap(p=>outline(p)[1].flatMap(([x,z])=>[at(x,0,z),at(x,p[5],z)])),xs=corners.map(p=>p[0]),ys=corners.map(p=>p[1])
  font(50,true)
  const wide=ink.measureText(name).width+36,left=Math.min(Math.max(8,tx-wide/2),1192-wide),above=Math.max(10,ty-96)
  taken.push([left,above,wide,70],[Math.min(...xs),Math.min(...ys),Math.max(...xs)-Math.min(...xs),Math.max(...ys)-Math.min(...ys)],[1120,10,70,96])
  ink.fillStyle='#12344f'
  ink.fillRect(left,above,wide,70)
  ink.beginPath()
  ink.moveTo(tx-13,above+69)
  ink.lineTo(tx+13,above+69)
  ink.lineTo(tx,Math.max(above+86,ty-4))
  ink.fill()
  ink.fillStyle='#ffffff'
  ink.fillText(name,left+18,above+36)
  const write=(text,x,y,size,color)=>{
   font(size,true)
   const w=ink.measureText(text).width
   if(!box(x-w/2,y-size*.6,w,size*1.2))return false
   ink.strokeStyle='#ffffff'
   ink.lineWidth=7
   ink.strokeText(text,x-w/2,y)
   ink.fillStyle=color
   ink.fillText(text,x-w/2,y)
   return true
  }
  const away=(x,z)=>Math.hypot(x-c[0],z-c[1]),said=new Set()
  for(const [text,x,z] of [...written.values()].filter(t=>inside([t[1],t[2]])).sort((a,b)=>away(a[1],a[2])-away(b[1],b[2]))){
   const road=text.replace(/\s/g,''),[px,py]=at(x,0,z)
   if(said.size<5&&!said.has(road)&&write(road,px,py,36,'#4a5b68'))said.add(road)
  }
  let named=0
  for(const k of here.filter(k=>!houses.has(projects[k][0])&&!/號$/.test(projects[k][0])).sort((a,b)=>away(...projects[a][4][0].slice(1,3))-away(...projects[b][4][0].slice(1,3)))){
   const p=projects[k][4][0]
   if(named<4&&write(projects[k][0],...at(p[1],p[5],p[2]).slice(0,2),34,'#12344f'))named++
  }
  // North
  const [ax,ay]=at(c[0],0,c[1]),[bx,by]=at(c[0],0,c[1]-20),turn=Math.atan2(bx-ax,ay-by)
  ink.save()
  ink.translate(1155,62)
  ink.rotate(turn)
  ink.fillStyle='#12344f'
  ink.beginPath()
  ink.moveTo(0,-30)
  ink.lineTo(13,22)
  ink.lineTo(0,12)
  ink.lineTo(-13,22)
  ink.fill()
  ink.restore()
  font(22,true)
  ink.fillText('北',1144,106)
  return picture.toDataURL('image/jpeg',.88)
 }
 function chart(rows){
  const first=Math.floor(rows[0][2]/100),end=Math.floor(now()/12-.01)+1,prices=rows.map(r=>r[3]),step=Math.max(...prices)-Math.min(...prices)>45?20:10
  const low=Math.floor(Math.min(...prices)/step)*step,high=Math.max(low+step,Math.ceil(Math.max(...prices)/step)*step)
  const X=m=>44+(m-first)/(end-first)*636,Y=v=>186-(v-low)/(high-low)*172
  let g=''
  for(let v=low;v<=high;v+=step)g+='<line x1="44" x2="680" y1="'+Y(v)+'" y2="'+Y(v)+'" stroke="#dde4e9"/><text x="37" y="'+(Y(v)+4)+'" text-anchor="end" font-size="12" fill="#566674">'+v+'</text>'
  for(let y=first;y<end;y++)g+='<text x="'+X(y+.5)+'" y="206" text-anchor="middle" font-size="12" fill="#566674">'+y+'</text>'
  return '<svg viewBox="0 0 690 212" role="img" aria-label="歷年每坪單價，共 '+rows.length+' 筆">'+g+rows.map((r,i)=>'<circle cx="'+X(Math.floor(r[2]/100)+(r[2]%100-.5+((i*7)%11-5)/16)/12).toFixed(1)+'" cy="'+Y(r[3]).toFixed(1)+'" r="4" fill="'+(r[10]===1?'#fff':'#2a78d6')+'" stroke="'+(r[10]===1?'#2a78d6':'#fff')+'" stroke-width="'+(r[10]===1?2:1)+'"><title>'+month(r[2])+'　'+esc(r[7])+'　'+one(r[3])+' 萬／坪</title></circle>').join('')+'</svg>'
 }
 const line=(k,v)=>v?'<dt>'+k+'</dt><dd>'+v+'</dd>':''
 function page(name,picture,school,places){
  const {i,rows,left,last,kinds,aside,near,land,stops}=gather(name),units=last.map(r=>r[3]).sort((a,b)=>a-b),priced=units.length>=ENOUGH
  const inner=units.length>4?units.slice(1,-1):units,lot=kinds[0],h=homes[name],reg=registry[name]||[],share=facts[name]?.[0],about=last.some(r=>r[10]===1)
  const spaces=last.filter(r=>r[9]||r[10]===1).length*2>=last.length&&last.length?1:0,today=new Date(),stamp=today.getFullYear()+'/'+(today.getMonth()+1)+'/'+today.getDate()
  const years=[...new Set(rows.map(r=>Math.floor(r[2]/100)))].sort().slice(-6),end=now(),part=(a,b)=>rows.filter(r=>end-months(r[2])>=a&&end-months(r[2])<b).map(r=>r[3]),late=part(0,24),before=part(24,48)
  const pre=near.filter(n=>!n.ready),floors=Math.max(...projects[i][4].map(p=>p[6]))
  return `<!DOCTYPE html><html lang="zh-Hant" translate="no"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>開價參考報告｜${esc(name)}</title><style>
@page{size:A4;margin:9mm 14mm}*{box-sizing:border-box}body{margin:0;background:#dfe5ea;color:#16222d;font:13.5px/1.5 "Microsoft JhengHei","PingFang TC",sans-serif;font-variant-numeric:tabular-nums;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.sheet{width:210mm;margin:14px auto;background:#fff;padding:11mm 14mm;display:grid;gap:4mm}h1{font-size:27px;margin:0;line-height:1.25}h2{font-size:16px;margin:0 0 5px;border-bottom:2px solid #16222d;padding-bottom:3px}p{margin:0}small,.dim{color:#566674;font-size:12px}
.top{display:flex;justify-content:space-between;align-items:flex-end;gap:10mm}.top .dim{text-align:right}.lead{display:grid;grid-template-columns:70mm minmax(0,1fr);gap:6mm}.lead img{width:100%;display:block}
fieldset{border:1px solid #b9c6d0;margin:0;padding:7px 11px 9px;display:grid;grid-template-columns:1fr 1fr;gap:5px 14px;white-space:nowrap}legend{font-weight:700;padding:0 5px}label{display:flex;justify-content:space-between;align-items:center;gap:6px}input{width:58px;font:inherit;text-align:right;border:1px solid #8fa1af;padding:2px 6px;background:#fffbe9;color:inherit}
.price{background:#12344f;color:#fff;padding:10px 16px;display:grid;grid-template-columns:1.25fr 1fr;gap:12px;margin-top:4mm}.price b{display:block;white-space:nowrap;font-size:23px;line-height:1.3}.price small{color:#c9dae6}.none{border:1px solid #b9c6d0;padding:12px 16px}
table{width:100%;border-collapse:collapse}th,td{padding:2.5px 6px;border-bottom:1px solid #d5dde3;text-align:right}th{font-size:12px;color:#445563;line-height:1.35}th:first-child,td:first-child,.l{text-align:left}td.k{font-weight:700}tr,li,.sign,.part{break-inside:avoid}svg{width:100%;display:block}
.two{display:grid;grid-template-columns:1fr 1fr;gap:4mm 9mm}dl{margin:0;display:grid;grid-template-columns:auto 1fr;gap:3px 12px}dt{color:#445563}dd{margin:0}ul{margin:0;padding-left:19px}li{margin:2px 0}.sign{border-top:1px solid #8fa1af;padding-top:7px;display:flex;justify-content:space-between;gap:8px}.sign input{width:120px;text-align:left}
#save{position:fixed;right:18px;bottom:18px;font:inherit;font-weight:700;padding:10px 18px;border:0;background:#12344f;color:#fff;cursor:pointer}
@media print{body{background:#fff;font-size:13px;line-height:1.38}.sheet{width:auto;margin:0;padding:0;gap:2.4mm}.sheet+.sheet{break-before:page}#save{display:none}input{border:0;background:none;padding:0}}
@media screen and (max-width:800px){.sheet{width:100%;margin:0 0 12px;padding:16px}.lead,.two{grid-template-columns:minmax(0,1fr)}.price,fieldset{grid-template-columns:1fr}.sign{flex-wrap:wrap}.top{display:block}.top .dim{text-align:left}.wide{overflow-x:auto}}</style></head><body>
<section class="sheet"><div class="top"><div><small>開價參考報告</small><h1>${esc(name)}</h1><p>${esc(areas[projectArea(i)].title.split(" ")[0])}</p></div><p class="dim">成交登記至 ${salesThrough}<br>製作日 ${stamp}</p></div>
<div class="lead"><div>${picture?'<img alt="位置圖" src="'+picture+'"><small>橘色為本社區，外型為示意。底圖 © OpenStreetMap contributors。</small>':''}</div><div>${priced?`<fieldset><legend>這一戶的條件（可修改）</legend><label>坪數（不含車位）<input id="area" type="number" step="0.1" value="${one(mid(last.map(r=>r[4])))}"></label><label>車位數<input id="lots" type="number" min="0" value="${lot?spaces:0}"></label><label>每個車位（萬）<input id="lot" type="number" value="${lot?lot[2]:0}"></label><label>議價空間（%）<input id="room" type="number" step="0.5" value="5"></label></fieldset>
<div class="price"><div><small>成交參考區間（含車位）</small><b id="range"></b><small>每坪 ${one(inner[0])} 至 ${one(inner.at(-1))} 萬，中位 ${one(mid(units))} 萬</small></div><div><small>開價參考</small><b id="ask"></b><small id="how"></small></div></div><p class="dim" style="margin-top:6px">坪數先填近期成交的中位數，請改成這一戶的。議價空間 5% 是假設，不是統計結果。未計樓層、座向、裝潢與屋況差異。${lot?'':'本社區沒有車位行情，有車位請自行填價。'}</p>`:`<div class="none"><b>近期成交太少，不提供開價數字</b><p>近兩年扣除車位後可比較的成交只有 ${units.length} 筆，少於 ${ENOUGH} 筆。以下資料供參考，請搭配附近個案與現場狀況判斷。</p></div>`}</div></div>
<div><h2>${last.length?'近兩年最新 '+last.length+' 筆成交':'最近成交'}</h2>${(last.length?last:rows.slice(-5)).length?`<div class="wide"><table><thead><tr><th>成交年月</th><th class="l">戶別</th><th>坪數<br>不含車位</th><th>單價 萬／坪<br>扣除車位</th><th>總價 萬<br>含車位</th><th>車位價 萬</th></tr></thead><tbody>${[...last.length?last:rows.slice(-5)].reverse().map(r=>'<tr><td>'+month(r[2])+'</td><td class="l">'+unitText(r).replace('<br>','　')+'</td><td>'+one(r[4])+'</td><td class="k">'+(r[10]===1?'約 ':'')+one(r[3])+'</td><td>'+wan(r[5])+'</td><td>'+(r[9]?wan(r[9]):r[10]===1?'未分開':'－')+'</td></tr>').join('')}</tbody></table></div>`:'<p>沒有可比較的成交。</p>'}<small>${about?'「約」：登記時沒有把車位價格分開，用本社區車位中位數扣除後估算。這幾筆登記的單價含車位，數字會不同。':''}${left?'另有 '+left+' 筆車位價格或面積不明，無法扣除，未列入本報告。':''}</small></div>
${rows.length>2?`<div class="part"><h2>歷年每坪單價</h2>${chart(rows)}<small>每點一筆成交，共 ${rows.length} 筆，單位萬／坪${rows.some(r=>r[10]===1)?'。空心點為扣除車位後的估算':''}。</small></div>`:''}
<div class="sign"><label>承辦人 <input aria-label="承辦人"></label><label>電話 <input aria-label="電話"></label><label>門牌 <input aria-label="門牌"></label></div></section>
<section class="sheet">${rows.length?`<div><h2>走勢</h2><table><thead><tr><th>年度</th><th>筆數</th><th>單價中位數 萬／坪</th><th>最低至最高</th></tr></thead><tbody>${years.map(y=>{
   const v=rows.filter(r=>Math.floor(r[2]/100)===y).map(r=>r[3])
   return '<tr><td>'+y+'</td><td>'+v.length+'</td><td class="k">'+one(mid(v))+'</td><td>'+one(Math.min(...v))+' 至 '+one(Math.max(...v))+'</td></tr>'
  }).join('')}</tbody></table>${late.length&&before.length?'<p style="margin-top:6px">近兩年 '+late.length+' 筆的中位數是 '+one(mid(late))+' 萬，再前兩年 '+before.length+' 筆是 '+one(mid(before))+' 萬。'+(Math.min(late.length,before.length)<10?'筆數少，成交的樓層與坪數也不同，不能據此斷定漲跌。':'')+'</p>':''}</div>`:''}
<div><h2>附近個案</h2>${near.length?`<div class="wide"><table><thead><tr><th>個案</th><th>直線距離</th><th class="l">狀態</th><th>近兩年筆數</th><th>單價中位數 萬／坪</th></tr></thead><tbody>${near.map(n=>'<tr><td>'+esc(n.name)+'</td><td>約 '+n.far+' 公尺</td><td class="l">'+esc(n.state)+'</td><td>'+n.count+'</td><td class="k">'+one(n.price)+'</td></tr>').join('')}</tbody></table></div><small>800 公尺內、近兩年至少 3 筆可比較成交的大樓，單價已扣除車位。屋齡、坪數不同，只能看相對位置。${pre.length?'未完工的是預售價，不等於成屋價。':''}${land.length?'產權不同的未列入：'+esc(land.join('、'))+'。':''}</small>`:'<p>800 公尺內沒有近兩年至少 3 筆可比較成交的大樓。</p>'}</div>
<div class="two"><div class="part"><h2>社區資料</h2><dl>${line('完工',esc(due(i)[1].replace(/已完工.*$/,'').trim()))}${line('戶數',h?wan(h[0])+' 戶'+(h[1]?'，店面 '+h[1]+' 間':''):'')}${line('建商（起造人）',esc((builders[name]||[]).join('、')))}${line('樓層',reg.length===1&&reg[0][2]?'地上 '+reg[0][2]+' 層'+(reg[0][3]?'、地下 '+reg[0][3]+' 層':''):'地上 '+floors+' 層')}${line('產權',esc(tenure[name]?.[0]))}${line('公設比',share?'約 '+one(share[0])+'%（'+share[1]+' 筆'+(share[1]>1?'中位數':'')+'）':'')}${line('車位',kinds.map(k=>k[0]+'，每位 '+k[2]+' 萬（'+(k[5]?'近 3 年 ':'2021 年起 ')+k[1]+' 筆）').join('<br>'))}${line('管理組織',reg.length?reg[0][5]+' 核准成立'+(reg.length>1?'，共 '+reg.length+' 筆登記':''):'')}${line('使用執照',reg.length===1?esc(reg[0][4]):'')}</dl></div>
<div class="part"><h2>周邊條件</h2><dl>${school.map(t=>line(t.slice(0,2),esc(t.slice(2).trim())+'（116 學年度學區）')).join('')}${stops.map(([t,far])=>line('捷運',esc(t.replace(/站$/,''))+'站（規劃中），直線約 '+far+' 公尺')).join('')}${places.filter(([kind,s],k,all)=>s&&all.findIndex(p=>p[0]===kind)===k).map(([kind,s,remark])=>line(kind==='其他超市賣場'?'超市賣場':kind,esc(kind==='全聯'?s.name.replace(/^全聯(台南)?(?=.{2})/,''):s.name)+(kind==='急診醫院'?'（'+remark+'）':'')+(s.far<10?'，旁邊':'，約 '+storeDistance(s.far)))).join('')}</dl></div></div>
<div class="part"><h2>屋主可能會問</h2><ul>${about?'<li><b>「登記的單價和這裡不一樣？」</b> 有些成交沒有把車位分開登記，車位面積也算進去，單價通常會被攤低。扣掉車位後才能互相比較。</li>':''}${pre.some(n=>rows.length&&n.price>mid(late.length?late:rows.map(r=>r[3])))?'<li><b>「附近預售比較貴，我能不能比照？」</b> 預售是未來新屋，付款方式和屋齡都不同，買方通常會拿本社區的成交來比。</li>':''}<li><b>「這些數字準嗎？」</b> ${priced?'參考的是最近 '+units.length+' 筆成交，'+(units.length<8?'樣本不多，':'')+'單一成交就可能影響結果，請以區間為主，開價參考只是推算的起點。':'近兩年成交太少，所以不給開價數字，只整理可查證的資料。'}</li></ul></div>
<div class="part"><h2>怎麼算的</h2><ul>${priced?'<li>成交參考區間：近兩年最新 '+units.length+' 筆的扣車位單價'+(units.length>4?'，去掉最高與最低各一筆':'')+'，乘以坪數再加車位。</li><li>開價參考：中位單價乘以坪數，加車位，再加上議價空間。</li>':''}<li>不含特殊關係交易與一樓店面${aside?'（本社區 '+aside+' 筆）':''}。</li></ul></div>
<p class="dim">資料來源：內政部實價登錄與預售屋備查、臺南市公寓大廈管理組織清冊（2026 年 5 月版）、市府學區公告、財政部稅籍與經濟部分公司登記、健保署、市府市場與公園清冊。周邊距離為直線。本報告是公開資料整理，不是不動產估價報告書。</p></section><button id="save" onclick="print()">列印或存成 PDF</button>
<script>
const $=q=>document.querySelector(q)
function work(){
 const [a,n,p,m]=['area','lots','lot','room'].map(k=>Number($('#'+k).value)||0),t=u=>Math.round((u*a+n*p)/10)*10,s=v=>v.toLocaleString()
 $('#range').textContent=s(t(${inner[0]||0}))+' 至 '+s(t(${inner.at(-1)||0}))+' 萬'
 $('#ask').textContent=s(Math.round((${units.length?mid(units):0}*a+n*p)*(1+m/100)/10)*10)+' 萬'
 $('#how').textContent='中位估價 '+s(t(${units.length?mid(units):0}))+' 萬，加 '+m+'%'
}
if($('#area')){
 document.querySelectorAll('fieldset input').forEach(i=>i.oninput=work)
 work()
}
<\/script></body></html>`
 }
 details.addEventListener('click',async e=>{
  const button=e.target.closest('.report')
  if(!button)return
  const name=button.dataset.name,tab=open('','_blank')
  if(!tab){
   button.textContent='瀏覽器擋住了新分頁，請允許後再按'
   return
  }
  tab.document.write('<meta charset="utf-8"><title>開價報告</title><p style="font:16px sans-serif;padding:20px">開價報告產生中…</p>')
  // Schools fill their lines of the card a moment after it opens
  const read=()=>[...details.querySelectorAll('.schoolShort')].map(x=>x.textContent)
  let school=read()
  for(let k=0;k<25&&school.some(t=>t.includes('載入'));k++){
   await new Promise(go=>setTimeout(go,200))
   school=read()
  }
  let picture=''
  try{
   picture=photograph(projectAt.get(name),name)
  }catch{}
  let places=[]
  try{
   places=await placesAround(...middlePoint(projectAt.get(name)))
  }catch{}
  const html=page(name,picture,school.filter(t=>/^國[小中]/.test(t)&&!t.includes('查無')),places)
  tab.document.open()
  tab.document.write(html)
  tab.document.close()
 })
})()
