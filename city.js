// Whole-district view: grouped registered sales on the national base map, loaded one district at a time
const $=s=>document.querySelector(s)
const cities={east:['東區',-800,1500,5200],west:['中西區',-4500,300,4200],north:['北區',-3000,-1500,5000],annan:['安南區',-5200,-4300,9000]}
const small=()=>innerWidth<=720
const escape=s=>String(s).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';')
const middle=a=>{a=a.slice().sort((x,y)=>x-y);const n=a.length;return n?(a[(n-1)>>1]+a[n>>1])/2:0}
const wan=n=>Math.round(n).toLocaleString('en-US')
const month=n=>Math.floor(n/100)+'/'+String(n%100).padStart(2,'0')
const isHouse=c=>/透天/.test(c.kind)
const isNew=c=>/預售/.test(c.kind)

const renderer=new THREE.WebGLRenderer({antialias:true})
renderer.setPixelRatio(Math.min(devicePixelRatio,2))
document.body.prepend(renderer.domElement)
const scene=new THREE.Scene()
scene.background=new THREE.Color(0x0c1c31)
const camera=new THREE.PerspectiveCamera(42,1,10,40000)
const controls=new OrbitControls(camera,renderer.domElement)
controls.maxPolarAngle=1.2
controls.minDistance=150
controls.maxDistance=12000
controls.screenSpacePanning=false
scene.add(new THREE.HemisphereLight(0xffffff,0x8899aa,1))
const lamp=new THREE.DirectionalLight(0xffffff,.8)
lamp.position.set(-3,6,4)
scene.add(lamp)

let waiting=false
function draw(){
 if(waiting)return
 waiting=true
 requestAnimationFrame(()=>{
  waiting=false
  camera.near=Math.max(5,camera.position.distanceTo(controls.target)/60)
  camera.updateProjectionMatrix()
  tiles()
  renderer.render(scene,camera)
  labels()
 })
}
controls.addEventListener('change',draw)
function size(){
 renderer.setSize(innerWidth,innerHeight)
 camera.aspect=innerWidth/innerHeight
 draw()
}
addEventListener('resize',size)

// Base map tiles: one coarse and one fine layer around the point looked at
const loader=new THREE.TextureLoader()
loader.setCrossOrigin('anonymous')
const cache=new Map(),plane=new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2)
const lonOf=(i,n)=>i/n*360-180
const latOf=(j,n)=>Math.atan(Math.sinh(Math.PI*(1-2*j/n)))*180/Math.PI
const toX=lon=>(lon-120.2364)*102470
const toZ=lat=>(22.995-lat)*110750
function layer(zoom,reach,height,wanted){
 const n=2**zoom,lon=120.2364+controls.target.x/102470,lat=(22.995-controls.target.z/110750)*Math.PI/180
 const ci=Math.floor((lon+180)/360*n),cj=Math.floor((1-Math.asinh(Math.tan(lat))/Math.PI)/2*n)
 for(let i=ci-reach;i<=ci+reach;i++)for(let j=cj-reach;j<=cj+reach;j++){
  const key=zoom+'/'+j+'/'+i
  wanted.add(key)
  let tile=cache.get(key)
  if(!tile){
   const x0=toX(lonOf(i,n)),x1=toX(lonOf(i+1,n)),z0=toZ(latOf(j,n)),z1=toZ(latOf(j+1,n))
   tile=new THREE.Mesh(plane,new THREE.MeshBasicMaterial({color:0xb9c4ce,depthWrite:false}))
   tile.scale.set(x1-x0,1,z1-z0)
   tile.position.set((x0+x1)/2,0,(z0+z1)/2)
   tile.ready=false
   const mesh=tile
   loader.load('https://wmts.nlsc.gov.tw/wmts/EMAP/default/GoogleMapsCompatible/'+key,t=>{
    if('colorSpace' in t&&THREE.SRGBColorSpace)t.colorSpace=THREE.SRGBColorSpace
    else if(THREE.sRGBEncoding&&renderer.outputEncoding===THREE.sRGBEncoding)t.encoding=THREE.sRGBEncoding
    t.anisotropy=4
    mesh.material.map=t
    mesh.material.needsUpdate=true
    mesh.ready=true
    draw()
   },undefined,()=>{mesh.failed=true})
   scene.add(tile)
   cache.set(key,tile)
  }
  tile.position.y=height
  tile.renderOrder=zoom-30
  tile.visible=tile.ready
 }
}
function tiles(){
 const distance=camera.position.distanceTo(controls.target)
 const zoom=Math.max(13,Math.min(18,Math.round(Math.log2(36900000/(distance*.36)))))
 const wanted=new Set()
 layer(zoom-3,2,-2,wanted)
 layer(zoom,small()?2:3,-1,wanted)
 for(const [key,tile] of cache)if(!wanted.has(key)){
  tile.visible=false
  if(cache.size>260||tile.failed){
   scene.remove(tile)
   if(tile.material.map)tile.material.map.dispose()
   tile.material.dispose()
   cache.delete(key)
  }
 }
}

// Data
const store={}
let city='',data=null,shown=[],kind='all',selected=null,mesh=null,dots=null,owners=[]
const stops=[0x3a5bd0,0x2f9fd0,0x5fc98a,0xfad75a,0xff7a3c].map(c=>new THREE.Color(c))
const none=new THREE.Color(0x8494a3)
function tint(value,house){
 if(!value)return none
 const t=Math.max(0,Math.min(.9999,house?(value-800)/3200:(value-15)/45))*4,i=Math.floor(t)
 return stops[i].clone().lerp(stops[i+1],t-i)
}
const whole=()=>$('#period').value==='all'
function since(){
 const years=+$('#period').value||0
 return years?+data.through.slice(0,6)-years*100:0
}
function measure(c){
 const from=since()
 c.rows=(whole()?[...c.sales,...c.past||[]]:c.sales).filter(r=>!r[8]&&r[2]>from)
 c.value=middle(c.rows.map(r=>isHouse(c)?r[6]:r[3]))
 c.color=tint(c.value,isHouse(c))
}
const priceText=c=>c.value?(isHouse(c)?wan(c.value)+' 萬':c.value.toFixed(1)+' 萬／坪'):'無成交'
const kinds={all:()=>true,tower:c=>/大樓/.test(c.kind)&&!isNew(c),flat:c=>/華廈|公寓/.test(c.kind)&&!isNew(c),house:isHouse,new:isNew}
function matches(c){
 const words=$('#query').value.trim().toLowerCase()
 return kinds[kind](c)&&(!words||[c.name,...(c.official||[]),c.roads].join(' ').toLowerCase().includes(words))
}
const box=new THREE.BoxGeometry(1,1,1).translate(0,.5,0)
function drop(m){
 if(!m)return
 scene.remove(m)
 m.material.dispose()
 m.dispose&&m.dispose()
}
function build(){
 drop(mesh);drop(dots);mesh=dots=null
 owners=[]
 const spots=[],place=new THREE.Matrix4()
 for(const c of shown){
  if(c.x==null)continue
  const wide=c.points?(isHouse(c)?6:13):isHouse(c)?14:22
  for(const [x,z] of c.points||[[c.x,c.z]]){
   spots.push([x,z,wide,Math.max(2,c.floors||3)*3.2,c.color])
   owners.push(c)
  }
 }
 const make=list=>{
  const m=new THREE.InstancedMesh(box,new THREE.MeshLambertMaterial(),list.length)
  list.forEach(([x,z,w,h,color],i)=>{
   m.setMatrixAt(i,place.makeScale(w,h,w).setPosition(x,0,z))
   m.setColorAt(i,color)
  })
  m.frustumCulled=false
  scene.add(m)
  return m
 }
 if(spots.length)mesh=make(spots)
 if($('#single').checked&&!$('#query').value.trim()&&kind!=='new'){
  const from=since()
  dots=[...data.singles,...whole()?data.pastSingles||[]:[]].filter(s=>(kind==='all'||kinds[kind]({kind:s[3]}))&&!s[12]&&s[6]>from)
  const list=dots.map(s=>[s[0],s[1],5,s[3]==='透天'?7:4,tint(s[3]==='透天'?s[10]:s[7],s[3]==='透天')])
  const rows=dots
  dots=list.length?make(list):null
  if(dots)dots.rows=rows
 }
}
// Sales before 2021 sit in a second file, fetched when a community is opened or the long period is chosen
function past(slug){
 const d=store[slug]
 return d.loading||(d.loading=(async()=>{
  const load=()=>fetch('city/'+slug+'-old.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error(r.status);return r.json()})
  const old=await load().catch(()=>new Promise(r=>setTimeout(r,1500)).then(load))
  if(old.stamp!==d.stamp)throw Error('stamp')
  const all=[...d.communities,...d.unplaced]
  for(const i in old.sales)all[i].past=old.sales[i]
  d.pastSingles=old.singles
  d.whole=true
 })().catch(e=>{d.loading=null;throw e}))
}
async function longPeriod(){
 const slug=city
 if(whole()&&!data.whole){
  $('#count').textContent='載入 2012 年起的成交'
  try{await past(slug)}catch(e){
   if(city===slug){$('#period').value='0';refresh();$('#count').textContent='舊成交載入失敗，請重新整理後再試。'}
   return
  }
  if(city!==slug||!data)return
 }
 refresh()
 if(selected)open(selected)
}
function refresh(){
 const all=[...data.communities,...data.unplaced]
 all.forEach(measure)
 shown=all.filter(matches)
 const order=$('#order').value
 const by={count:c=>-c.rows.length,high:c=>c.value?-c.value:1e9,low:c=>c.value||1e9,year:c=>isNew(c)?-9999:-(c.year||0)}[order]
 shown.sort((a,b)=>by(a)-by(b)||b.rows.length-a.rows.length)
 const mixed=/high|low/.test(order)&&kind==='all'
 if(mixed)shown.sort((a,b)=>isHouse(a)-isHouse(b))
 const sold=shown.filter(c=>c.rows.length)
 $('#count').textContent=sold.length.toLocaleString()+' 處有成交、'+(shown.length-sold.length)+' 處沒有，'+sold.reduce((n,c)=>n+c.rows.length,0).toLocaleString()+' 筆列入計算'+(mixed?'。單價與總價不同單位，透天排在後面':'')
 const list=$('#list')
 list.replaceChildren(...shown.slice(0,200).map(c=>{
  const b=document.createElement('button')
  b.innerHTML='<span>'+escape(c.name)+'<small>'+[c.kind,c.year?c.year+' 年完工':'',c.floors?c.floors+' 樓':'',c.rows.length||!c.old?c.rows.length+' 筆':'2021 年前 '+c.old+' 筆',c.x==null?'位置待確認':''].filter(Boolean).join(' · ')+'</small></span><b>'+priceText(c)+'</b>'
  b.onclick=()=>{open(c);go(c)}
  return b
 }))
 if(shown.length>200)list.append(Object.assign(document.createElement('small'),{textContent:'只列前 200 處，請用搜尋縮小範圍。'}))
 if(!shown.length)list.textContent='沒有符合的社區。'
 build()
 draw()
}

// Labels: busiest communities first, skipping any that would overlap
const pool=[]
function labels(){
 const host=$('#labels'),v=new THREE.Vector3()
 const taken=['#side','article'].map($).filter(e=>!e.hidden).map(e=>{const r=e.getBoundingClientRect();return [r.left,r.top,r.right,r.bottom]})
 let used=0
 const limit=small()?12:38
 const list=selected&&selected.x!=null?[selected,...shown.filter(c=>c!==selected)]:shown
 for(const c of list){
  if(used>=limit)break
  if(c.x==null||c!==selected&&!c.rows.length&&shown.length>60)continue
  v.set(c.x,Math.max(2,c.floors||3)*3.2+4,c.z).project(camera)
  if(v.z>1||Math.abs(v.x)>.98||Math.abs(v.y)>.98)continue
  const text=c.name+(c.value?' '+(isHouse(c)?wan(c.value):c.value.toFixed(1)):'')
  const w=[...text].reduce((n,s)=>n+(s>'\u2e80'?13:7.5),16),x=(v.x+1)/2*innerWidth,y=(1-v.y)/2*innerHeight
  const r=[x-w/2,y-26,x+w/2,y]
  if(taken.some(t=>r[0]<t[2]+4&&r[2]>t[0]-4&&r[1]<t[3]+3&&r[3]>t[1]-3))continue
  taken.push(r)
  const b=pool[used]||(pool[used]=host.appendChild(document.createElement('button')))
  b.className='label'+(c===selected?' on':'')
  b.style.setProperty('--c','#'+c.color.getHexString())
  b.style.transform='translate('+Math.round(x)+'px,'+Math.round(y)+'px) translate(-50%,-100%)'
  b.textContent=text
  b.onclick=()=>open(c)
  b.hidden=false
  used++
 }
 for(let i=used;i<pool.length;i++)pool[i].hidden=true
}

// Details
const origins=[
 '沒有查到案名。程式把同一天完工、門牌相鄰的成交歸成一區，範圍可能與實際社區不同。',
 '案名取自預售實價登錄，並以相同成交日與總價對到完工後的門牌。',
 '預售案，位置取自登錄的門牌。',
 '預售案，登錄只寫路口、路段或尚未編定的門牌，位置為推估。',
 '案名取自市府公寓大廈管理組織清冊，由程式依門牌、樓層和使照年份配對，少數可能配錯。',
 '市府清冊有報備，但 2012 年起沒有對到成交。',
 '預售案，位置取自本站精細 3D 地圖。',
 '預售案，登錄位置不明確。位置改用建案網頁寫的門牌，再查官方門牌座標。',
 '預售案，登錄位置不明確。位置改用建案網頁寫的路口或地標，和實際基地可能差數十公尺以上。']
function table(title,rows,key,house){
 const groups=[...new Set(rows.map(key))].filter(Boolean).sort()
 if(!groups.length)return ''
 return '<table><tr><th>'+title+'</th><th>筆數</th>'+(house?'':'<th>萬／坪</th>')+'<th>總價萬</th></tr>'+groups.map(g=>{
  const part=rows.filter(r=>key(r)===g)
  return '<tr><td>'+g+'</td><td>'+part.length+'</td>'+(house?'':'<td>'+middle(part.map(r=>r[3])).toFixed(1)+'</td>')+'<td>'+wan(middle(part.map(r=>r[6])))+'</td></tr>'
 }).join('')+'</table>'
}
function open(c,keep){
 selected=c
 const house=isHouse(c),near=c.x!=null&&(c.x>-420&&c.x<200&&c.z>-150&&c.z<480?'index.html':c.x>200&&c.x<1260&&c.z>430&&c.z<2150?'index.html#huwei':'')
 const facts=[c.kind,c.floors?'地上 '+c.floors+' 樓':'',c.year?c.year+' 年完工':'',c.households?'使照 '+c.households+' 戶':'',c.homes?(isNew(c)?'已登錄 ':'有成交 ')+c.homes+' 戶':'',c.height?'高 '+c.height+' 公尺':'',c.site?'基地 '+wan(c.site/3.305785)+' 坪':''].filter(Boolean)
 let html='<button class="close" aria-label="關閉">×</button><h2>'+escape(c.name)+'</h2><small>'+facts.join(' · ')+'</small>'
 if(c.x==null)html+='<p class="note">登錄只寫路名，無法判斷位置，沒有放在地圖上。</p>'
 if(c.rows.length){
  const v=c.rows.map(r=>house?r[6]:r[3]),t=c.rows.map(r=>r[6])
  html+='<p><span class="big">'+(house?wan(c.value)+' 萬元':c.value.toFixed(1)+' 萬元／坪')+'</span><br>'+(house?'每戶總價中位數':'每坪中位數')+'，共 '+c.rows.length+' 筆<br>'+(house?'':'單價 '+Math.min(...v).toFixed(1)+' 至 '+Math.max(...v).toFixed(1)+'；')+'總價 '+wan(Math.min(...t))+' 至 '+wan(Math.max(...t))+' 萬元</p>'
  html+=table('房型',c.rows,r=>r[7]&&r[7]+' 房',house)
 }else html+='<p>'+(c.sales.length||c.old?'這段期間沒有可計算的成交。':'2012 年起沒有對到成交登錄。')+'</p>'
 const full=[...c.sales,...c.past||[]]
 html+=table('歷年',full.filter(r=>!r[8]),r=>Math.floor(r[2]/100),house)
 if(c.old&&!c.past)html+='<p class="note" id="older">載入 2012 至 2020 年的成交</p>'
 if(full.length){
  const every=full.sort((a,b)=>b[2]-a[2]),aside=every.filter(r=>r[8]).length
  html+='<details'+(every.length<=12?' open':'')+'><summary>全部 '+every.length+' 筆成交</summary><table><tr><th>年月</th><th>'+(house?'門牌':'戶別')+'</th><th>建坪</th>'+(house?'<th>地坪</th>':'<th>萬／坪</th>')+'<th>總價萬</th></tr>'+every.map(r=>'<tr><td>'+month(r[2])+'</td><td>'+escape(r[0]||(r[1]?r[1]+' 樓':'－'))+(r[8]?'<br><small>* '+r[8]+'</small>':'')+'</td><td>'+(r[4]>0?r[4].toFixed(1):'－')+'</td><td>'+(house?r[5]||'－':r[3]||'－')+'</td><td>'+wan(r[6])+'</td></tr>').join('')+'</table>'+(aside?'<small>* '+aside+' 筆沒有列入中位數。</small>':'')+'</details>'
 }
 if((c.official||[]).length>1||c.official&&c.official[0]!==c.name)html+='<p>市府清冊名稱：'+c.official.map(escape).join('、')+'</p>'
 if(c.permit)html+='<p>使用執照：'+escape(c.permit)+'</p>'
 html+='<p class="note">'+origins[c.source]+(c.link?' <a href="'+escape(c.link)+'" target="_blank" rel="noopener">位置來源</a>':'')+'</p>'
 if(near)html+='<p><a href="'+near+'">這一帶有精細 3D 地圖</a></p>'
 html+='<small>實價登錄資料至 '+dated()+'。大樓坪數與單價已扣車位；總價含車位。</small>'
 const at=keep?$("article").scrollTop:0
 card(html)
 $("article").scrollTop=at
 if(c.old&&!c.past){
  const slug=city
  past(slug).then(()=>selected===c&&open(c,true),()=>{const e=$('#older');if(e)e.textContent='2012 至 2020 年的成交載入失敗，請重新整理後再試。'})
 }
 history.replaceState(null,'','#'+city+'/'+encodeURIComponent(c.name))
 draw()
}
function card(html){
 const a=$('article')
 a.innerHTML=html
 a.hidden=false
 a.scrollTop=0
 if(small())fold(true)
 a.querySelector('.close').onclick=()=>{a.hidden=true;selected=null;history.replaceState(null,'','#'+city);draw()}
}
function openSingle(s){
 selected=null
 const house=s[3]==='透天'
 card('<button class="close" aria-label="關閉">×</button><h2>'+escape(s[2])+' 號</h2><small>'+[s[3],s[4]?s[4]+' 年完工':'',s[5]?s[5]+' 樓':''].filter(Boolean).join(' · ')+'</small><p><span class="big">'+wan(s[10])+' 萬元</span><br>'+month(s[6])+' 成交，建坪 '+s[8]+(s[9]?'、地坪 '+s[9]:'')+(house?'':'，每坪 '+s[7]+' 萬元')+'</p><p class="note">這一帶同批完工的成交未滿 3 戶，沒有歸成社區。</p>')
 draw()
}
const dated=()=>data.through.slice(0,4)+'/'+data.through.slice(4,6)+'/'+data.through.slice(6)
function go(c){
 if(c.x==null)return
 look(c.x,c.z,Math.min(camera.position.distanceTo(controls.target),900))
}
function look(x,z,distance){
 controls.target.set(x,0,z)
 camera.position.set(x,distance*.8,z+distance*.6)
 controls.update()
 draw()
}
function fold(closed){
 $('#side').classList.toggle('folded',closed)
 $('#fold').setAttribute('aria-expanded',String(!closed))
 $('#fold').textContent=closed?'清單':'收起'
}
async function enter(next,name){
 city=next
 for(const b of document.querySelectorAll('[data-city]'))b.setAttribute('aria-pressed',String(b.dataset.city===next))
 $('h1').textContent='載入 '+cities[next][0]
 $('article').hidden=true
 selected=data=null
 shown=[]
 $('#list').replaceChildren()
 $('#count').textContent=''
 drop(mesh);drop(dots);mesh=dots=null
 draw()
 try{
  if(!store[next]){
   const load=()=>fetch('city/'+next+'.json',{cache:'no-cache'})
   const reply=await load().catch(()=>new Promise(r=>setTimeout(r,1500)).then(load))
   if(!reply.ok)throw Error(reply.status)
   store[next]=await reply.json()
   for(const c of store[next].communities)c.roads=/透天/.test(c.kind)?[...new Set(c.sales.map(r=>r[0]))].join(' '):''
  }
 }catch(e){
  if(city===next)$('h1').textContent=cities[next][0]+'資料載入失敗，請重新整理'
  return
 }
 if(city!==next)return
 data=store[next]
 $('h1').textContent=cities[next][0]+'成交社區'
 if(whole()){await longPeriod();if(city!==next)return}
 else refresh()
 const c=name&&shown.find(c=>c.name===name)
 const [,x,z,distance]=cities[next]
 look(x,z,distance*(small()?1.5:1))
 if(c){open(c);go(c)}
 else history.replaceState(null,'','#'+next)
}
for(const b of document.querySelectorAll('[data-city]'))b.onclick=()=>enter(b.dataset.city)
for(const b of document.querySelectorAll('[data-kind]')){
 b.setAttribute('aria-pressed',String(b.dataset.kind===kind))
 b.onclick=()=>{
  kind=b.dataset.kind
  for(const o of document.querySelectorAll('[data-kind]'))o.setAttribute('aria-pressed',String(o===b))
  refresh()
 }
}
$('#period').onchange=()=>data&&longPeriod()
for(const id of ['#order','#single'])$(id).onchange=()=>data&&(refresh(),selected&&open(selected))
let typing
$('#query').oninput=()=>{clearTimeout(typing);typing=setTimeout(()=>{if(data){refresh();if(small()&&$('#query').value)fold(false)}},180)}
$('#fold').onclick=()=>fold(!$('#side').classList.contains('folded'))
let start
renderer.domElement.addEventListener('pointerdown',e=>{start=[e.clientX,e.clientY]})
renderer.domElement.addEventListener('pointerup',e=>{
 if(!start||Math.hypot(start[0]-e.clientX,start[1]-e.clientY)>5)return
 const ray=new THREE.Raycaster()
 ray.setFromCamera(new THREE.Vector2(2*e.clientX/innerWidth-1,1-2*e.clientY/innerHeight),camera)
 const hit=ray.intersectObjects([mesh,dots].filter(Boolean),false)[0]
 if(!hit)return
 if(hit.object===mesh)open(owners[hit.instanceId])
 else openSingle(dots.rows[hit.instanceId])
})
function route(){
 const [next,...rest]=location.hash.slice(1).split('/')
 let name=''
 try{name=decodeURIComponent(rest.join('/'))}catch(e){}
 enter(cities[next]?next:'east',name)
}
addEventListener('hashchange',route)
if(small())fold(true)
size()
route()
