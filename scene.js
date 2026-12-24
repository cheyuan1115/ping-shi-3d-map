const scene = new THREE.Scene()
const sky=document.createElement('canvas')
sky.width=4
sky.height=512
const skyCtx=sky.getContext('2d')
const dusk=skyCtx.createLinearGradient(0,0,0,512)
dusk.addColorStop(0,'#0b1d38')
dusk.addColorStop(.55,'#2b5078')
dusk.addColorStop(1,'#182f4a')
skyCtx.fillStyle=dusk
skyCtx.fillRect(0,0,4,512)
scene.background=new THREE.CanvasTexture(sky)
scene.background.colorSpace=THREE.SRGBColorSpace
scene.fog = new THREE.FogExp2(0x1d3a59,0.00026)
const camera = new THREE.PerspectiveCamera(38,1,10,5500)
const renderer = new THREE.WebGLRenderer({antialias:true})
renderer.setPixelRatio(Math.min(devicePixelRatio,2))
document.body.prepend(renderer.domElement)
const controls = new OrbitControls(camera,renderer.domElement)
controls.maxPolarAngle = 1.47
controls.minDistance = 60
controls.maxDistance = 2450
scene.add(new THREE.HemisphereLight(0xe6f4ff,0x9fb2cc,1.95))
const sun = new THREE.DirectionalLight(0xfff6de,2.1)
sun.position.set(-420,600,384)
scene.add(sun)
renderer.shadowMap.enabled=true
renderer.shadowMap.type=THREE.PCFSoftShadowMap
renderer.shadowMap.autoUpdate=false
renderer.shadowMap.needsUpdate=true
sun.castShadow=true
sun.shadow.mapSize.set(4096,4096)
Object.assign(sun.shadow.camera,{left:-620,right:620,top:620,bottom:-620,near:10,far:1700})
sun.shadow.normalBias=.8
const cube = new THREE.BoxGeometry()
const materials = new Map()
function solid(color){
 if(!materials.has(color)) materials.set(color,new THREE.MeshLambertMaterial({color}))
 return materials.get(color)
}
function block(x,y,z,w,h,d,material){
 const mesh=new THREE.Mesh(cube,material)
 mesh.scale.set(w,h,d)
 mesh.position.set(x,y+h/2,z)
 mesh.castShadow=mesh.receiveShadow=true
 scene.add(mesh)
 return mesh
}
const ground=document.createElement('canvas')
ground.width=ground.height=4096
const ctx=ground.getContext('2d')
ctx.translate(2048,2048)
ctx.scale(2,2)
ctx.fillStyle='#203b54'
ctx.fillRect(-1024,-1024,2048,2048)
function path(points){
 ctx.beginPath()
 for(const [x,z] of points)ctx.lineTo(x,z)
}
drawZones()
path(district.park)
ctx.lineWidth=3
ctx.strokeStyle='#aec1ac'
ctx.stroke()
for(let i=0;i<3;i++){
 ctx.beginPath()
 for(let z=-298;z<233;z++)ctx.lineTo((i-1)*32+Math.sin(z/40+i)*10,z)
 ctx.stroke()
}
for(const [width,points] of district.roads){
 path(points)
 ctx.strokeStyle='#728b9b'
 ctx.lineWidth=width+2
 ctx.stroke()
 ctx.strokeStyle='#10263b'
 ctx.lineWidth=width
 ctx.stroke()
 if(width>=10){
  ctx.strokeStyle='#a69c77'
  ctx.lineWidth=.6
  ctx.setLineDash([4,5])
  ctx.stroke()
  ctx.setLineDash([])
 }
}
function caption(name,x,z,angle,size){
 ctx.save()
 ctx.translate(x,z)
 ctx.rotate(angle)
 ctx.font='bold '+size+'px sans-serif'
 ctx.textAlign='center'
 ctx.strokeStyle='#081a2c'
 ctx.lineWidth=size*.28
 ctx.lineJoin='round'
 ctx.strokeText(name,0,size*.35)
 ctx.fillStyle='#ffffff'
 ctx.fillText(name,0,size*.35)
 ctx.restore()
}
caption('中 華 東 路 一 段',-218,60,1.69,17)
caption('平 實 路',150,252,0,14)
caption('小 東 路',150,-383,0,16)
caption('瑞 祥 街',-120,376,0,10)
caption('後 甲 一 路',-58,100,Math.PI/2,11)
caption('後 甲 二 路',65,-10,Math.PI/2,11)
caption('後 甲 三 街',183,-20,Math.PI/2,9)
caption('裕 永 路',344,-20,Math.PI/2,12)
drawAmenities()
const texture=new THREE.CanvasTexture(ground)
texture.colorSpace=THREE.SRGBColorSpace
texture.anisotropy=8
const floor=new THREE.Mesh(new THREE.PlaneGeometry(2048,2048),new THREE.MeshBasicMaterial({map:texture}))
floor.rotation.x=-Math.PI/2
scene.add(floor)
const shade=new THREE.Mesh(floor.geometry,new THREE.ShadowMaterial({color:0x04101f,opacity:.42,depthWrite:false}))
shade.rotation.x=-Math.PI/2
shade.position.y=.2
shade.receiveShadow=true
scene.add(shade)
for(const [height,points] of district.buildings){
 const shape=new THREE.Shape(points.map(([x,z])=>new THREE.Vector2(x,-z)))
 const geometry=new THREE.ExtrudeGeometry(shape,{depth:height,bevelEnabled:false})
 geometry.rotateX(-Math.PI/2)
 const mass=new THREE.Mesh(geometry,solid(0x5b7d9b))
 mass.castShadow=mass.receiveShadow=true
 scene.add(mass)
}
const trees=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,1),new THREE.MeshLambertMaterial(),420)
const dummy=new THREE.Object3D()
let treeCount=0
for(let i=0;i<420;i++){
 const r=2+Math.abs(Math.sin(i*32))*2
 dummy.scale.set(r,r*1.4,r)
 dummy.position.set((Math.sin(i*247.13)*1346%1)*48,r,((i*137.7)%515)-291)
 dummy.updateMatrix()
 if(dummy.position.z<60||Math.abs(dummy.position.x)>34){
  trees.setColorAt(treeCount,new THREE.Color([0x3fae6b,0x2f9459,0x63bd6a,0x86c46a][i%4]))
  trees.setMatrixAt(treeCount++,dummy.matrix)
 }
}
trees.count=treeCount
trees.castShadow=true
scene.add(trees)
function facade(span,levels,kind){
 const key=[span,levels,kind].join('/')
 if(materials.has(key))return materials.get(key)
 const tile=document.createElement('canvas')
 tile.width=128
 tile.height=64
 const c=tile.getContext('2d')
 c.fillStyle=['#f1efe8','#dcebe4','#dfe6f2','#f3e3c8'][kind]
 c.fillRect(0,0,128,64)
 c.fillStyle='#233d58'
 c.fillRect(7,4,118,53)
 c.fillStyle='#7fb4d0'
 c.fillRect(10,6,48,35)
 c.fillStyle='#4f7f9e'
 c.fillRect(63,6,58,35)
 c.fillStyle='#d3e0e5'
 c.fillRect(7,43,118,3)
 c.fillStyle='#829aaa'
 c.fillRect(0,56,128,4)
 c.fillRect(59,4,3,52)
 const map=new THREE.CanvasTexture(tile)
 map.colorSpace=THREE.SRGBColorSpace
 map.wrapS=map.wrapT=THREE.RepeatWrapping
 map.repeat.set(Math.round(span/3.8),levels)
 map.anisotropy=8
 const mat=new THREE.MeshLambertMaterial({map})
 materials.set(key,mat)
 return mat
}
const pickable=[]
const labels=[]
const projectMeshes=[]
const list=document.querySelector('select')
const details=document.querySelector('article')
const roof=solid(0xc5d5db)
projects.forEach(([name,info,url,estimated,parts],i)=>{
 const label=document.createElement('button')
 label.className='label'
 label.textContent=name
 label.onclick=()=>focusProject(i)
 document.querySelector('#labels').append(label)
 list.add(new Option(name,i))
 const center=new THREE.Vector3()
 const before=scene.children.length
 for(const [,x,z,w,d,h,levels] of parts){
  const east=facade(d,levels,i%4)
  const north=facade(w,levels,i%4)
  const tower=block(x,0,z,w,h,d,[east,east,roof,roof,north,north])
  tower.userData.index=i
  pickable.push(tower)
  center.x+=x/parts.length
  center.z+=z/parts.length
  center.y=Math.max(center.y,h)
  if(i===0 && h===19)continue
  block(x,h-.65,z,w+.5,.65,d+.5,roof)
  block(x,h,z,w*.39,2.4,d*.29,solid(0x8296a1))
  block(x-w*.32,h,z+d*.26,w*.19,.25,d*.28,solid(0x55876e))
  for(const side of [-1,1]){
   block(x+side*(w/2-.5),0,z,1.35,h,1.65,roof)
   block(x,0,z+side*(d/2-.5),1.5,h,1.45,roof)
  }
 }
 projectMeshes.push(scene.children.slice(before))
 labels.push({label,center,group:projectMeshes[i][0]})
})
let selected=-1
function focusProject(i){
 if(landMode||facilityMode||useMode)switchLand(false)
 container.hidden=false
 document.querySelector('#names').textContent='隱藏案名'
 if(i<0)return overview()
 selected=i
 list.value=String(i)
 const [name,info,url,estimated,parts]=projects[i]
 const center=labels[i].center
 controls.target.set(center.x,center.y*.43,center.z)
 const distance=innerWidth<740?355:280
 camera.position.copy(controls.target).add(new THREE.Vector3(-distance,distance*.56,distance*.35))
 details.innerHTML='<button aria-label="關閉">×</button><b>'+name+'</b><p>'+info+'</p>'+
 '<table><tr><th>棟別</th><th>長 × 寬</th><th>高</th><th>樓層</th></tr>'+
 parts.map(([id,x,z,w,d,h,levels])=>'<tr><td>'+id+'</td><td>'+Math.max(w,d)+' × '+Math.min(w,d)+'</td><td>'+h+'</td><td>'+levels+'</td></tr>').join('')+
 '</table><small>單位為公尺。長寬、棟位與立面為示意。高度'+(estimated?'依樓層估算':'採公開方案資料')+'，不含模型屋頂設備。</small><p><a target="_blank" rel="noopener" href="'+url+'">查看資料來源</a></p>'
 details.hidden=false
 details.scrollTop=0
 details.querySelector('button').onclick=()=>{details.hidden=true;selected=-1;list.value='';render()}
 controls.update()
 render()
}
function overview(top=false){
 selected=-1
 details.hidden=true
 list.value=''
 controls.target.set(0,22,30)
 const ratio=innerWidth/innerHeight
 top=top||ratio<.85
 const distance=top?Math.max(1460,775/ratio):Math.max(950,1390/ratio)
 camera.position.set(top?0:-distance*.89,top?distance:distance*.44,top?31:30+distance*.14)
 controls.maxDistance=Math.max(distance*1.5,2450)
 controls.update()
}


document.querySelector('#plan').onclick=()=>overview(true)
const container=document.querySelector('#labels')
const stations=buildTransit()
const landLabels=createLandLabels()
for(const item of landLabels.slice(1,4)){
 const label=item.label.cloneNode(true)
 label.onclick=item.label.onclick
 label.className='label'
 container.append(label)
 const center=item.center.clone()
 center.y=35
 stations.push({label,center})
}
for(const item of stations.slice(0,2)){
 list.add(new Option(item.label.textContent,item.label.textContent))
}
list.onchange=()=>{
 const station=stations[list.selectedIndex-projects.length-1]
 if(station){
  if(landMode||facilityMode||useMode)switchLand(false)
  station.group.visible=true
  document.querySelector('#blue').setAttribute('aria-pressed','true')
  station.label.click()
 }else focusProject(list.selectedIndex-1)
}
const facilityButton=document.querySelector('#amenities')
const facilityList=document.querySelector('#facilityList')
let facilityMode=false
const amenityLabels=facilities.map(([name,x,z,height,kind,copy,url],i)=>{
 const label=document.createElement('button')
 label.className='label facility'+([5,7,8,11].includes(i)?' planning':'')
 label.textContent=name
 container.append(label)
 facilityList.add(new Option(name,i))
 label.onclick=()=>{
  selected=-1
  facilityList.selectedIndex=i+1
  const range=innerWidth<720?135:105
  controls.target.set(x,height*.4,z)
  camera.position.set(x-range*.5,height+range*.85,z+range)
  details.innerHTML='<button aria-label="關閉">×</button><b>'+name+'</b><p>'+kind+'</p><p>'+copy+'</p><small>模型位置、邊界及外觀為街廓示意。</small><p><a href="'+url+'" target="_blank" rel="noopener">查看來源</a></p>'
  details.hidden=false
  details.scrollTop=0
  details.querySelector('button').onclick=()=>{details.hidden=true;facilityList.selectedIndex=0}
  controls.update()
  render()
 }
 return {label,center:new THREE.Vector3(x,height,z)}
})
facilityList.onchange=()=>{
 const item=amenityLabels[facilityList.selectedIndex-1]
 if(item)item.label.click()
 else overview(true)
}
function setFacilities(active){
 facilityMode=active
 facilityList.hidden=!active
 facilityList.selectedIndex=0
 facilityButton.setAttribute('aria-pressed',String(active))
}
facilityButton.onclick=()=>showFacilities(!facilityMode)
function showFacilities(active){
 switchLand(false)
 if(!active)return
 setFacilities(true)
 document.querySelector('header small').textContent='點選設施看近景 · 用地邊界示意'
 controls.target.set(25,0,63)
 const distance=Math.max(1430,865/camera.aspect)
 camera.position.set(25,distance*.96,63+distance*.28)
 controls.update()
 render()
}
const landButton=document.querySelector('#land')
let landMode=false
let sunMode=false
let leaveSun=()=>{}
let pickSun=()=>{}
let pickExtra=null
function switchLand(active){
 leaveSun()
 setFacilities(false)
 setUse(false)
 landMode=active
 landButton.setAttribute('aria-pressed',String(active))
 container.hidden=false
 document.querySelector('#names').textContent='隱藏案名'
 document.querySelector('header small').textContent=active?'中華東路兩側 · 點標籤看權屬與計畫':'長寬與棟位估算｜點建築看尺寸'
 overview(active)
 render()
}
landButton.onclick=()=>switchLand(!landMode)
document.querySelector('#reset').onclick=()=>switchLand(false)
document.querySelector('#names').onclick=e=>{
 container.hidden=!container.hidden
 render()
 e.target.textContent=container.hidden?'顯示案名':'隱藏案名'
}
let start
renderer.domElement.addEventListener('pointerdown',e=>{start=[e.clientX,e.clientY]})
renderer.domElement.addEventListener('pointerup',e=>{
 if(!start||Math.hypot(start[0]-e.clientX,start[1]-e.clientY)>5)return
 const ray=new THREE.Raycaster()
 ray.setFromCamera(new THREE.Vector2(2*e.clientX/innerWidth-1,1-2*e.clientY/innerHeight),camera)
 if(pickExtra)return pickExtra(ray)
 if(sunMode)return pickSun(ray)
 const hit=!landMode&&!useMode&&ray.intersectObjects(pickable.filter(m=>m.visible),false)[0]
 if(hit)return focusProject(hit.object.userData.index)
 const point=ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0,1,0),0),new THREE.Vector3())
 const zone=point?zoneAt(point.x,point.z):-1
 if(zone>=0)showZone(zone)
})
const zoneWalls=buildZoneWalls()
const useButton=document.querySelector('#use')
const legend=document.querySelector('#legend')
let useMode=false
let useFilter=''
function showZone(i){
 const [code,use,limits,area,points]=zones[i]
 const within=list=>list.map(([name,x,z])=>inside(x,z,points)?name:'').filter(Boolean)
 const names=[...new Set([
  ...projects.filter(p=>p[4].some(([,x,z])=>inside(x,z,points))).map(p=>p[0]),
  ...within(facilities).filter(name=>!/^(單車|安居|R10)/.test(name))
 ])]
 selected=-1
 list.value=''
 details.innerHTML='<button aria-label="關閉">×</button><b><i class="swatch" style="background:'+uses[use][1]+'"></i>'+uses[use][0]+' · '+code+'</b><p>'+uses[use][2]+'</p>'+
 '<table><tr><th>建蔽率／容積率</th><td>'+zoneLimits(limits)+'</td></tr><tr><th>面積</th><td>'+(area||'約 '+(Math.round(zoneArea(points)/100)*100).toLocaleString()+' ㎡（圖面量測）')+'</td></tr><tr><th>街廓內</th><td>'+(names.join('、')||'模型尚無建案或設施')+'</td></tr></table>'+
 lots.filter(([,x,z])=>inside(x,z,points)).map(([name,,,role,copy,link])=>'<p><b class="lotname">'+name+'</b><br>'+role+'。'+copy+' <a target="_blank" rel="noopener" href="'+link+'">來源</a></p>').join('')+
 '<small>分區為都市計畫用途，不代表現況。依 2026 年東區細部計畫公展計畫書，實際以核定圖及使用分區證明為準。邊界為示意。</small><p><a target="_blank" rel="noopener" href="'+planPage(60)+'">分區圖</a>　<a target="_blank" rel="noopener" href="'+planPage(72)+'">管制規定</a></p>'
 details.hidden=false
 details.scrollTop=0
 details.querySelector('button').onclick=()=>{details.hidden=true}
 render()
}
const useLabels=zones.map(([code,use,,,points],i)=>{
 const label=document.createElement('button')
 label.className='label zone'
 label.style.setProperty('--use',uses[use][1])
 label.textContent=code+'｜'+uses[use][0]
 label.onclick=()=>showZone(i)
 container.append(label)
 const [x,z]=zoneCenter(points)
 return {label,use,center:new THREE.Vector3(x,4,z)}
})
function setUse(active,filter=''){
 useMode=active
 useFilter=filter
 useButton.setAttribute('aria-pressed',String(active))
 zoneWalls.forEach((wall,i)=>{wall.visible=active&&(!filter||zones[i][1]===filter)})
 for(const row of legend.querySelectorAll('button'))row.setAttribute('aria-pressed',String(active&&row.dataset.use===filter))
}
function showUses(active,filter=''){
 const stay=useMode&&active
 if(!stay)switchLand(false)
 setUse(active,filter)
 if(active&&!stay){
  document.querySelector('header small').textContent='都市計畫用途 · 點地塊看建蔽與容積'
  controls.target.set(50,0,45)
  const distance=Math.max(1290,900/camera.aspect)
  camera.position.set(50,distance*.86,45+distance*.5)
  controls.update()
 }
 render()
}
useButton.onclick=()=>showUses(!useMode)
for(const [use,[name,color]] of Object.entries(uses)){
 const row=document.createElement('button')
 row.dataset.use=use
 row.setAttribute('aria-pressed','false')
 row.innerHTML='<i class="swatch" style="background:'+color+'"></i>'+name
 row.onclick=()=>showUses(true,useMode&&useFilter===use?'':use)
 legend.append(row)
}
legend.insertAdjacentHTML('beforeend','<small>2026 年公展計畫書，非核定圖</small>')
legend.open=innerWidth>720
function render(){
 renderer.render(scene,camera)
 document.querySelector('#compass').style.transform='rotate('+controls.getAzimuthalAngle()+'rad)'
 const used=[]
 const buildings=[...labels,...stations]
 for(const item of landMode?buildings:landLabels)item.label.hidden=true
 for(const item of useLabels)item.label.hidden=true
 const distance=camera.position.distanceTo(controls.target)
 const publicPins=amenityLabels.filter(({label,center},i)=>{
  label.hidden=true
  if(selected>=0||landMode||useMode||sunMode||pickExtra)return false
  if(facilityMode)return i<16||distance<850
  return i<8||distance<500
 })
 if(facilityMode||useMode)for(const item of buildings)item.label.hidden=true
 const visible=useMode?useLabels.filter(item=>!useFilter||item.use===useFilter):facilityMode?publicPins:landMode?landLabels:[...buildings,...publicPins]
 visible.forEach(({center,label,group},i)=>{
  const p=center.clone().project(camera)
  const x=(p.x+1)*innerWidth/2
  let y=(1-p.y)*innerHeight/2-8
  label.hidden=group?.visible===false||p.z>1||p.z< -1||x<0||x>innerWidth||y<0||y>innerHeight||selected>=0&&i!==selected
  if(label.hidden)return
  const anchor=y
  const half=label.offsetWidth/2
  while(used.some(([u,v,w])=>Math.abs(u-x)<w+half+3&&Math.abs(y-v)<26))y-=27
  if(y<27 || (y<anchor-80 && !landMode && !facilityMode)){
   label.hidden=true
   return
  }
  label.style.setProperty('--stem',(anchor-y)+'px')
  used.push([x,y,half])
  label.style.left=x+'px'
  label.style.top=y+'px'
 })
}
function resize(){
 renderer.setSize(innerWidth,innerHeight)
 camera.aspect=innerWidth/innerHeight
 camera.updateProjectionMatrix()
 if(selected<0 && details.hidden && !facilityMode && !useMode && !sunMode && !pickExtra)overview(landMode)
 render()
}
controls.addEventListener('change',render)
window.addEventListener('resize',resize)
resize()


function openView(){
 const view=location.hash.slice(1)
 if(view==='use')showUses(true)
 else if(view==='facilities')showFacilities(true)
 else if(view==='corridor'){
  switchLand(true)
  controls.target.set(-160,0,55)
  camera.position.set(-160,Math.max(1630,860/camera.aspect),56)
  controls.update()
 }else if(view==='B04'||view==='B05'){
  if(landMode||facilityMode||useMode)switchLand(false)
  const station=stations[view==='B04'?0:1]
  station.group.visible=true
  document.querySelector('#blue').setAttribute('aria-pressed','true')
  station.label.click()
 }
}
window.addEventListener('hashchange',openView)
openView()
