// Search: names of buildings and communities, roads, parcels, and every house number (addr/, made by tools/addresses.py from the city's open file).
// The road list loads with the first search, the numbers of a road when it is typed or chosen.
{
 const foundPins=[]
 searchPins=()=>foundPins
 const addressVersion='2aabcb2122'
 const $=q=>document.querySelector(q)
 const button=$('#find'),panel=$('#findPanel'),input=panel.querySelector('input'),list=panel.querySelector('ul'),hint=panel.querySelector('small')
 const cell=text=>String(text).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt()+';')
 const districtName=key=>areas[key].title.split(' ')[0]
 const digits='零一二三四五六七八九'
 const chinese=n=>n<10?digits[n]:n<100?(n<20?'':digits[Math.floor(n/10)])+'十'+(n%10?digits[n%10]:''):String(n)
 // One way of writing: half-width figures, 台, and Chinese numerals in the names of roads
 const plain=text=>text.normalize('NFKC').toLowerCase().replace(/[\s,，、.。・·‧_]/g,'').replace(/[‐-―−]/g,'-').replace(/臺/g,'台').replace(/(\d+)(?=[路街段])/g,(m,n)=>chinese(Number(n)))
 // Names are often typed with a character that looks or sounds the same
 const loose=text=>plain(text).replace(/[盤盘磐]/g,'磐').replace(/[雲云耘]/g,'耘').replace(/[寳寶宝]/g,'寶').replace(/[-()（）「」]/g,'')

 // Names. Presales that are not on the map yet come from ranking.js; other registered names lead to the project on the map
 const names=[]
 projects.forEach(([name],i)=>names.push({name,key:loose(name),area:projectArea(i),house:houses.has(name),go:()=>focusProject(i)}))
 for(const {name,district,house,show,on} of moreNames){
  const at=on===undefined?undefined:projectAt.get(on)
  if(at===undefined)names.push({name,key:loose(name),district,house,go:show,off:true})
  else if(loose(on)!==loose(name))names.push({name,key:loose(name),area:projectArea(at),house,as:on,go:()=>focusProject(at)})
 }
 for(const [name,title] of Object.entries(registryNames)){
  const i=projectAt.get(name)
  names.push({name:title,key:loose(title),area:projectArea(i),house:houses.has(name),as:name,go:()=>focusProject(i)})
 }
 function findNames(text){
  const want=loose(text)
  if(!want)return []
  return names.map(n=>[n,n.key===want?0:n.key.startsWith(want)?1:n.key.includes(want)?2:9]).filter(([,rank])=>rank<9)
   .sort((a,b)=>a[1]-b[1]||!!a[0].off-!!b[0].off||a[0].key.length-b[0].key.length).map(([n])=>n)
 }

 globalThis.findNames=findNames

 // Addresses
 let roads=null,asking=null
 const parts={}
 const fetchJson=file=>fetch('addr/'+file+'?v='+addressVersion).then(r=>{
  if(!r.ok)throw new Error(file)
  return r.json()
 })
 const loadRoads=()=>asking??=fetchJson('index.json').then(index=>{
  roads=[]
  for(const [area,files] of Object.entries(index))files.forEach((all,part)=>{for(const road of all)roads.push({road,key:plain(road),area,part})})
 }).catch(error=>{
  asking=null
  throw error
 })
 const loadPart=({area,part})=>parts[area+part]??=fetchJson(area+'-'+part+'.json').catch(error=>{
  delete parts[area+part]
  throw error
 })
 const districtKeys=Object.keys(districts).map(key=>[plain(districtName(key)),key])
 // Splits "台南市東區東門路三段100巷5號3樓" into district, road and the rest. A village and neighbourhood before the road is dropped when that finds a road
 function readAddress(text){
  let rest=plain(text).replace(/^\d{3,6}(?=\D)/,'').replace(/^台南市?/,''),area=null
  for(const [name,key] of districtKeys)if(rest.startsWith(name)){
   area=key
   rest=rest.slice(name.length)
   break
  }
  const tries=[rest,rest.replace(/^[^\d]{1,4}里(\d+鄰)?/,''),rest.replace(/^\d+鄰/,'')]
  for(const t of tries){
   const all=roads.filter(r=>(!area||r.area===area)&&r.key&&t.startsWith(r.key)),longest=Math.max(0,...all.map(r=>r.key.length))
   const hits=all.filter(r=>r.key.length===longest)
   if(hits.length)return {area,hits,rest:t.slice(longest)}
  }
  const part=tries[1]||rest
  const like=part?roads.filter(r=>(!area||r.area===area)&&r.key.includes(part)).sort((a,b)=>b.key.startsWith(part)-a.key.startsWith(part)||a.key.length-b.key.length):area?roads.filter(r=>r.area===area):[]
  return {area,like}
 }
 // "100巷5弄3之2號4樓" -> lane 100巷5弄, number 3-2
 function readNumber(rest,lanes){
  const lane=Object.keys(lanes).filter(l=>l&&rest.startsWith(l)).sort((a,b)=>b.length-a.length)[0]||''
  const left=rest.slice(lane.length),m=left.match(/^(\d+)(?:[之-](\d+))?(號)?(?:[之-](\d+))?/)
  return {lane,number:m?[m[1],m[2],m[4]].filter(Boolean).join('-'):'',whole:!!m?.[3],unknown:!m&&left?left:/^\d+[巷弄]/.test(left)?left.match(/^\d+[巷弄]/)[0]:''}
 }
 function doorsOf([text,steps]){
  let x=0,z=0
  return text.split(' ').map((number,i)=>({number,x:x+=steps[i*2],z:z+=steps[i*2+1]}))
 }
 const doorText=number=>number.replace('-','之')+'號'

 // What is typed becomes a list of choices: {title, note, go}
 let turn=0,choices=[]
 async function findAddresses(text){
  await loadRoads()
  const {area:key,hits,like,rest}=readAddress(text)
  if(!hits&&key&&like.length===roads.filter(r=>r.area===key).length)return [{title:'打開'+districtName(key),note:'整區地圖，也可接著輸入路名',go:()=>openArea(key)},...like.slice(0,30).map(r=>({title:r.road,note:districtName(r.area)+' · 路名',go:()=>fill(districtName(r.area)+r.road)}))]
  if(!hits)return like.slice(0,30).map(r=>({title:r.road,note:districtName(r.area)+' · 路名',go:()=>fill(districtName(r.area)+r.road)}))
  const out=[],exact=[]
  for(const [road,lanes] of await Promise.all(hits.slice(0,12).map(async r=>[r,(await loadPart(r))[r.road]]))){
   const where=districtName(road.area),{lane,number,unknown}=readNumber(rest,lanes),base=where+road.road+lane
   if(unknown){
    const near=Object.keys(lanes).filter(l=>l.startsWith(lane)&&l!==lane&&l.slice(lane.length).startsWith(unknown.replace(/[巷弄]$/,'')))
    out.push(...near.slice(0,8).map(l=>({title:road.road+l,note:where+' · 巷弄',go:()=>fill(where+road.road+l)})))
    if(!near.length)out.push({title:road.road+lane,note:where+' · 門牌檔沒有「'+unknown+'」，改看這裡',go:()=>fill(base)})
    continue
   }
   const doors=lanes[lane]?doorsOf(lanes[lane]):[],place=d=>({title:road.road+lane+doorText(d.number),note:where+' · 門牌',go:()=>goDoor(road.area,road.road+lane,d)})
   if(!number){
    const inner=Object.keys(lanes).filter(l=>l!==lane&&l.startsWith(lane))
    if(doors.length)out.push({title:road.road+lane,note:where+' · '+doors.length+' 個門牌，可接著輸入號碼',go:()=>goRoad(road.area,road.road+lane,doors)})
    else out.push({title:road.road+lane,note:where+' · 接著輸入巷弄',go:()=>fill(base)})
    if(hits.length===1)out.push(...inner.slice(0,30).map(l=>({title:road.road+l,note:where+' · 巷弄',go:()=>fill(where+road.road+l)})))
    continue
   }
   const same=doors.find(d=>d.number===number)
   if(same)exact.push(place(same))
   const first=parseInt(number),more=doors.filter(d=>d!==same&&d.number.startsWith(number))
   const inner=/號/.test(rest)?[]:Object.keys(lanes).filter(l=>l.startsWith(lane+number)&&l!==lane).slice(0,5).map(l=>({title:road.road+l,note:where+' · 巷弄',go:()=>fill(where+road.road+l)}))
   if(same||more.length)out.push(...more.slice(0,8).map(place),...inner)
   else{
    // The nearest number on the same side of the road
    const side=doors.filter(d=>parseInt(d.number)%2===first%2).sort((a,b)=>Math.abs(parseInt(a.number)-first)-Math.abs(parseInt(b.number)-first))[0]
    out.push(...inner)
    if(side)out.push({...place(side),note:where+' · 沒有 '+doorText(number)+'，最近的門牌'})
   }
  }
  return [...exact,...out]
 }
 // Parcels (lots/, made by tools/lots.py from the city's open file). "平實段45-1地號", "東區平實段 0045-0001" -> district, section, number
 const lotVersion='ada76224c9'
 const lotParts={}
 const fetchLots=file=>lotParts[file]??=fetch('lots/'+file+'.json?v='+lotVersion).then(r=>{
  if(!r.ok)throw new Error(file)
  return r.json()
 }).catch(error=>{
  delete lotParts[file]
  throw error
 })
 // Some names hold a character of the government's own that no screen shows. Those known for certain are written out; □ stands for the rest and fits any character
 const known={'\ue0a7':'腳','\ue000':'廍','\ue032':'坔','\ue5bd':'檨','\ue122':'那'}
 const shown=name=>name.replace(/[\ue000-\uf8ff]/g,c=>known[c]||'□')
 const fits=(s,want,whole)=>s.key.includes('□')?new RegExp((whole?'^':'^.*?')+s.key.slice(0,whole?undefined:want.length).replace(/□/g,'.')+(whole?'$':'')).test(want):whole?s.key===want:s.key.startsWith(want)
 let sections=null
 function readLot(text){
  // Of a list of parcels, the first
  let rest=plain(text.split(/[,，、;；~～及和]/)[0].replace(/(\d+)(?=小段)/g,(m,n)=>chinese(Number(n)))).replace(/^台南市?/,''),area=null
  for(const [name,key] of districtKeys)if(rest.startsWith(name)){
   area=key
   rest=rest.slice(name.length)
   break
  }
  const m=/^(.+?段(?:[^\d段]+小段)?)(?:(\d+)(?:[-之](\d+))?)?(?:地號?)?$/.exec(rest)||/^([^\d]+?)(\d+)(?:[-之](\d+))?地號?$/.exec(rest)
  if(m)return {area,section:m[1],number:m[2]?Number(m[2])+(Number(m[3])?'-'+Number(m[3]):''):''}
  return {area,section:rest,part:true}
 }
 const lotsOf=([text,steps])=>{
  let x=0,z=0
  return text?text.split(' ').map((number,i)=>({number,x:x+=steps[i*2],z:z+=steps[i*2+1]})):[]
 }
 async function findLots(text){
  const {area:key,section,number,part}=readLot(text)
  if(!section)return []
  if(!sections){
   sections=[]
   for(const [area,files] of Object.entries(await fetchLots('index')))files.forEach((all,k)=>{for(const name of all)sections.push({raw:name,name:shown(name),key:plain(shown(name)),area,file:area+'-'+k})})
  }
  const inside=sections.filter(s=>!key||s.area===key),exact=inside.filter(s=>fits(s,section,true)||fits(s,section+'段',true))
  const some=(!part&&exact.length?exact:inside.filter(s=>fits(s,section)||!part&&s.key.includes(section))).slice(0,part?4:number?8:20)
  if(!number)return some.map(s=>({title:s.name,note:districtName(s.area)+' · 地段，接著輸入地號',go:()=>fill(districtName(s.area)+s.name)}))
  const out=[]
  for(const [s,[now,steps,gone,goneSteps]] of await Promise.all(some.map(async s=>[s,(await fetchLots(s.file))[s.raw]]))){
   const where=districtName(s.area),all=lotsOf([now,steps]),old=gone?lotsOf([gone,goneSteps]):[]
   const row=(l,was)=>({title:s.name+l.number+'地號',note:where+' · '+(was?'舊地號，現在可能已合併、分割或重測':'地號'),go:()=>goLot(s.area,s,l,was)})
   const same=all.find(l=>l.number===number),before=!same&&old.find(l=>l.number===number)
   if(same)out.unshift(row(same))
   if(before)out.unshift(row(before,true))
   out.push(...all.filter(l=>l!==same&&l.number.startsWith(number.split('-')[0]+'-')).slice(0,same?6:12).map(l=>row(l)))
   if(!same&&!before&&exact.length)out.unshift({title:s.name,note:where+' · 查無 '+number+' 地號，可能已合併、分割或重測',go:()=>fill(where+s.name)})
  }
  return out
 }
 function fill(text){
  input.value=text
  input.focus()
  search()
 }
 function draw(message){
  list.innerHTML=choices.map((c,i)=>'<li><button data-i="'+i+'"><b>'+cell(c.title)+'</b><span>'+cell(c.note)+'</span></button></li>').join('')
  hint.textContent=message
 }
 async function search(){
  const text=input.value.trim(),mine=++turn
  if(!text){
   choices=[]
   return draw('可輸入案名、門牌或地號，例如「國泰磐耘」「東區東門路三段100號」「平實段45地號」。')
  }
  const found=findNames(text),named=found.slice(0,40).map(n=>({title:n.name,note:(n.district||districtName(n.area))+' · '+(n.house?'透天':'大樓')+(n.as?' · 地圖上叫「'+n.as+'」':n.off?' · 還沒畫進地圖，看成交':''),go:n.go}))
  choices=named
  draw('找門牌與地號中…')
  let message=''
  try{
   const [doors,parcels]=await Promise.all([findAddresses(text),findLots(text)])
   if(mine!==turn)return
   // A section and a parcel number are no road, so what only looks like one comes after
   const places=parcels.length&&/段|地號/.test(text)&&!doors.some(d=>d.note.endsWith('· 門牌'))?[...parcels,...doors]:[...doors,...parcels]
   // With a house number the address comes first, otherwise the names
   choices=/\d/.test(plain(text))&&!found.some(n=>n.key===loose(text))?[...places,...named]:[...named,...places]
   message=choices.length?(found.length>40?'案名共 '+found.length+' 個，只列前 40 個，多打幾個字會更準。':''):'找不到。可以只打案名、路名或地段的一部分；目前收錄 '+Object.keys(districts).length+' 個行政區，其他區還沒加入。'
  }catch{
   if(mine!==turn)return
   message='門牌或地號資料載入失敗，請再試一次。'
  }
  draw(message)
 }

 // On the map: a post with a ring, and the address as a label
 const post=new THREE.Group(),glow=new THREE.MeshBasicMaterial({color:0xffe03a,transparent:true,opacity:.95,depthTest:false,fog:false})
 const pole=new THREE.Mesh(new THREE.CylinderGeometry(.7,.7,60,8),glow),ring=new THREE.Mesh(new THREE.RingGeometry(7,10,40),glow)
 pole.position.y=30
 ring.rotation.x=-Math.PI/2
 ring.position.y=1.5
 for(const m of [pole,ring])m.renderOrder=9
 post.add(pole,ring)
 function clear(){
  for(const {label} of foundPins)label.remove()
  foundPins.length=0
  post.visible=false
 }
 function mark(title,x,z){
  clear()
  const label=document.createElement('button')
  label.className='label found'
  label.textContent=title
  foundPins.push({label,center:new THREE.Vector3(x,60,z)})
  // Added here, not at the start: around.js sorts everything it finds then into districts
  if(!post.parent)scene.add(post)
  post.position.set(x,0,z)
  post.visible=true
 }
 // The district first, then the view
 function travel(key,then){
  if(!brought(key))return fetchFirst(key,()=>travel(key,then))
  if(area!==key||metroOpen()||landMode)openArea(key)
  else if(facilityMode||useMode)switchLand(false)
  then()
 }
 function look(x,z,distance){
  controls.maxDistance=Math.max(controls.maxDistance,distance*1.5)
  controls.target.set(x,0,z)
  camera.position.set(x-distance*.45,distance*.75,z+distance*.5)
  controls.update()
 }
 function goRoad(key,title,doors){
  travel(key,()=>{
   const xs=doors.map(d=>d.x).sort((a,b)=>a-b),zs=doors.map(d=>d.z).sort((a,b)=>a-b),mid=doors[doors.length>>1]
   mark(title,mid.x,mid.z)
   details.hidden=true
   selected=-1
   look((xs[0]+xs.at(-1))/2,(zs[0]+zs.at(-1))/2,Math.max(450,Math.hypot(xs.at(-1)-xs[0],zs.at(-1)-zs[0])*1.2/Math.min(1,camera.aspect)))
   render()
  })
 }
 // Metres from a point to the outline of a building, 0 inside
 function gap(part,x,z){
  const a=turned(part),dx=x-part[1],dz=z-part[2],u=dx*Math.cos(a)+dz*Math.sin(a),v=dz*Math.cos(a)-dx*Math.sin(a)
  return Math.hypot(Math.max(0,Math.abs(u)-part[3]/2),Math.max(0,Math.abs(v)-part[4]/2))
 }
 const doorOf=text=>{
  const m=plain(text).match(/^(.*?)(\d+)(?:[之-](\d+))?號?(?:之(\d+))?(?:(?:[^號]*[樓f層].*)|)$/)
  return m?m[1].replace(/^.*?里(\d+鄰)?/,'')+[m[2],m[3],m[4]].filter(Boolean).join('-'):''
 }
 function goDoor(key,street,door){
  const {x,z,number}=door,title=street+doorText(number)
  travel(key,()=>{
   mark(title,x,z)
   selected=-1
   look(x,z,innerWidth<740?300:260)
   const near=projects.map((p,i)=>[i,shows(projectArea(i))||projectArea(i)===key?Math.min(...p[4].map(part=>gap(part,x,z))):Infinity]).filter(([,d])=>d<80).sort((a,b)=>a[1]-b[1]).filter(([,d],k,all)=>all[0][1]>3||d<=3).slice(0,3)
   // A door may lie on the edge of the road: then the nearest block within some metres
   let block=-1
   for(const r of [0,6,12,20])for(let k=0;k<(r?8:1)&&block<0;k++){
    const zone=zoneAt(x+r*Math.cos(k*Math.PI/4),z+r*Math.sin(k*Math.PI/4))
    if(zone>=0)block=blockOf(zone)
   }
   const own=plain(street)+number
   {
    const rows=block<0?[]:blockAll(block).filter(r=>doorOf(r[0])===own).reverse()
    details.innerHTML='<button aria-label="關閉">×</button><b>'+cell(title)+'</b><p>'+districtName(key)+'</p>'+schoolLine([[x,z]])+storeLine(x,z)+
     (near.length?'<p><b class="lotname">'+(near[0][1]<=3?'位在這個建案':'附近的建案')+'</b></p>'+near.map(([i,d])=>'<button class="go near" data-project="'+i+'">'+cell(projects[i][0])+(d>3?'（約 '+Math.round(d)+' 公尺）':'')+'</button>').join(''):'')+
     (rows.length?'<p><b class="lotname">這個門牌的成交 '+rows.length+' 筆</b></p>'+blockRows(rows):'')+
     (block<0?'':'<p><button class="go" data-around>看整個街廓的成交（'+blockAll(block).length+' 筆）</button></p>')+
     '<button class="go" data-clear>移除標記</button>'+
     '<small>位置依臺南市政府門牌資料。'+(rows.length?'成交為 '+(pastReady()?'2012':'2021')+' 年起的實價登錄。':'')+'有案名的建案，成交列在該建案裡。</small>'
    openDetails()
    for(const b of details.querySelectorAll('[data-project]'))b.onclick=()=>focusProject(Number(b.dataset.project))
    const around=details.querySelector('[data-around]')
    if(around)around.onclick=()=>showBlock(block)
    details.querySelector('[data-clear]').onclick=()=>{
     clear()
     details.hidden=true
     render()
    }
   }
  })
 }

 function goLot(key,section,lot,was){
  const {x,z,number}=lot,title=section.name+number+'地號'
  travel(key,()=>{
   mark(title,x,z)
   selected=-1
   look(x,z,innerWidth<740?380:330)
   const zone=zoneAt(x,z)
   const near=projects.map((p,i)=>[i,shows(projectArea(i))||projectArea(i)===key?Math.min(...p[4].map(part=>gap(part,x,z))):Infinity]).filter(([,d])=>d<60).sort((a,b)=>a[1]-b[1]).slice(0,3)
   details.innerHTML='<button aria-label="關閉">×</button><b>'+cell(title)+'</b><p>'+districtName(key)+(was?'</p><p class="doubt"><b>舊地號</b> 今年的地籍資料已經沒有這個號碼，可能合併、分割或重測了。位置是較早年度的。':'')+'</p>'+
    (zone<0?'<p>中心點不在用地街廓內，可能是道路、水路，或街廓資料沒有涵蓋。</p>':'<p><b class="lotname">土地用途</b> '+cell(uses[zones[zone][1]][0]+' · '+zones[zone][0])+'<br><button class="go" data-zone>看用地規定</button></p>')+
    (near.length?'<p><b class="lotname">這裡或附近的建案</b></p>'+near.map(([i,d])=>'<button class="go near" data-project="'+i+'">'+cell(projects[i][0])+(d>3?'（約 '+Math.round(d)+' 公尺）':'')+'</button>').join(''):'')+
    '<div data-sold></div>'+schoolLine([[x,z]])+storeLine(x,z)+
    '<button class="go" data-clear>移除標記</button>'+
    '<small>標記是這筆土地的中心點，不是地界；面積、界線和所有權請以地政事務所資料為準。位置依<a target="_blank" rel="noopener" href="https://data.gov.tw/dataset/179440">臺南市政府宗地資料</a>。</small>'
   openDetails()
   for(const b of details.querySelectorAll('[data-project]'))b.onclick=()=>focusProject(Number(b.dataset.project))
   const rule=details.querySelector('[data-zone]'),sold=details.querySelector('[data-sold]')
   if(rule)rule.onclick=()=>showZone(zone)
   const get=()=>{
    sold.innerHTML='<p>土地成交載入中…</p>'
    lotSales(new RegExp('^'+section.raw.replace(/[()]/g,'\\$&').replace(/[\ue000-\uf8ff]/g,'(?:\\d{4,5}|\\D)?')+number+'地號'),x,z).then(html=>{sold.innerHTML=html},()=>offer('載入失敗，再試一次'))
   }
   const offer=text=>{
    sold.innerHTML='<p><button class="go">'+text+'</button></p>'
    sold.querySelector('button').onclick=get
   }
   lite?offer('查這筆地號的土地成交'):get()
   details.querySelector('[data-clear]').onclick=()=>{
    clear()
    details.hidden=true
    render()
   }
  })
 }

 function openFind(on){
  panel.hidden=!on
  button.setAttribute('aria-expanded',String(on))
  if(!on)return input.blur()
  input.focus()
  input.select()
  search()
 }
 function choose(i){
  const choice=choices[i]
  if(!choice)return
  const typed=input.value
  choice.go()
  // A road only fills the box, to go on typing
  if(input.value===typed||document.activeElement!==input)openFind(false)
 }
 button.onclick=()=>openFind(panel.hidden)
 panel.querySelector('.close').onclick=()=>openFind(false)
 let wait=0
 input.oninput=()=>{
  clearTimeout(wait)
  wait=setTimeout(search,120)
 }
 panel.querySelector('form').onsubmit=async e=>{
  e.preventDefault()
  clearTimeout(wait)
  await search()
  choose(0)
 }
 list.onclick=e=>{
  const b=e.target.closest('button')
  if(b)choose(Number(b.dataset.i))
 }
 panel.onkeydown=e=>{
  if(e.key==='Escape')openFind(false)
  if(e.key!=='ArrowDown'&&e.key!=='ArrowUp')return
  e.preventDefault()
  const all=[input,...list.querySelectorAll('button')],at=all.indexOf(document.activeElement)
  all[Math.max(0,Math.min(all.length-1,at+(e.key==='ArrowDown'?1:-1)))].focus()
 }
 addEventListener('keydown',e=>{
  if(e.key!=='/'||e.target.closest?.('input,select,textarea'))return
  e.preventDefault()
  openFind(true)
 })
 addEventListener('pointerdown',e=>{
  if(!panel.hidden&&!e.target.closest('#findPanel,#find'))openFind(false)
 },true)
}
