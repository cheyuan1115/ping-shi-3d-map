// Sun position for the model origin, 22.995 N 120.2364 E, Taiwan time (UTC+8).
const RAD=Math.PI/180
function sunAt(date,minutes){
 const [y,m,d]=date.split('-').map(Number)
 const days=Date.UTC(y,m-1,d)/86400000-10957.5+(minutes-480)/1440
 const g=(357.529+.98560028*days)*RAD
 const q=280.459+.98564736*days
 const l=(q+1.915*Math.sin(g)+.02*Math.sin(2*g))*RAD
 const e=(23.439-.00000036*days)*RAD
 const ra=Math.atan2(Math.cos(e)*Math.sin(l),Math.cos(l))
 const dec=Math.asin(Math.sin(e)*Math.sin(l))
 const hour=((280.46062+360.98564737*days+120.2364)*RAD)-ra
 const lat=22.995*RAD
 const altitude=Math.asin(Math.sin(lat)*Math.sin(dec)+Math.cos(lat)*Math.cos(dec)*Math.cos(hour))
 const east=-Math.cos(dec)*Math.sin(hour)
 const north=Math.sin(dec)*Math.cos(lat)-Math.cos(dec)*Math.cos(hour)*Math.sin(lat)
 return {altitude:altitude/RAD,azimuth:(Math.atan2(east,north)/RAD+360)%360,x:east,y:Math.sin(altitude),z:-north}
}
// Sunrise and sunset use the standard -0.833 degree horizon.
function daylight(date){
 const up=t=>sunAt(date,t).altitude>-.833
 let rise=240,set=1200
 while(!up(rise))rise++
 while(!up(set))set--
 return [rise,set]
}
const clock=t=>String(Math.floor(t/60)).padStart(2,'0')+':'+String(Math.floor(t%60)).padStart(2,'0')
const bearing=a=>['北','東北','東','東南','南','西南','西','西北'][Math.round(a/45)%8]

// Building heights on a 2 m grid, used to test whether a point can see the sun.
const FIELD={x:-900,z:-900,size:900,step:2}
const fields={pingshi:[-900,-900],huwei:[-160,370],east:[-2640,-780,1200,4],west:[-7080,-1440,1170,4],north:[-6200,-3240,1500,4],south:[-7640,650,2170,4],coast:[-9840,-1190,1220,4],annan:[-16630,-9810,2980,6],yongkang:[-2840,-8110,2170,4],rende:[-4610,-240,2880,4],gueiren:[2500,-2370,3380,4],shanhua:[1830,-20160,2410,4],xinhua:[4180,-9870,2980,4],xinshi:[410,-12960,2680,4],anding:[-5090,-15570,2130,4],madou:[-4630,-26310,2840,4],jiali:[-9460,-24250,2720,4],xinying:[1170,-38840,2720,4],guanmiao:[5960,-2150,3540,4],xigang:[-6730,-18740,2420,4],qigu:[-20730,-22320,4140,4],yanshui:[-4640,-40320,3230,4],liuying:[4440,-34550,3740,4],xuejia:[-10620,-33980,2650,4],xiaying:[-1770,-29950,2090,4],baihe:[14670,-46440,4130,4],houbi:[4780,-45450,3200,4],jiangjun:[-17210,-26990,2840,4],yujing:[17350,-21650,3560,4]}
let heights=null
function buildHeights(){
 const c=document.createElement('canvas')
 c.width=c.height=FIELD.size
 const g=c.getContext('2d',{willReadFrequently:true})
 g.fillStyle='#000'
 g.fillRect(0,0,c.width,c.height)
 g.setTransform(1/FIELD.step,0,0,1/FIELD.step,-FIELD.x/FIELD.step,-FIELD.z/FIELD.step)
 const shapes=isWide(area)?wideShapes():[...district.buildings,...greyBuildings]
 for(const [i,p] of projects.entries())if((!isWide(projectArea(i))||projectArea(i)===area)&&projectMeshes[i][0].visible)for(const part of p[4])shapes.push([part[5],[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>partPoint(part,a*part[3]/2,b*part[4]/2))])
 shapes.sort((a,b)=>a[0]-b[0])
 for(const [h,points] of shapes){
  g.fillStyle='rgb('+Math.min(255,Math.round(h*2))+',0,0)'
  g.beginPath()
  for(const [x,z] of points)g.lineTo(x,z)
  g.fill()
 }
 const data=g.getImageData(0,0,c.width,c.height).data
 heights=new Float32Array(FIELD.size*FIELD.size)
 for(let i=0;i<heights.length;i++)heights[i]=data[i*4]/2
}
function heightAt(x,z){
 const i=Math.floor((x-FIELD.x)/FIELD.step),j=Math.floor((z-FIELD.z)/FIELD.step)
 return i<0||j<0||i>=FIELD.size||j>=FIELD.size?-1:heights[j*FIELD.size+i]
}
function lit(x,y,z,sun){
 if(sun.y<=0)return false
 const flat=Math.hypot(sun.x,sun.z),go=FIELD.step/flat,dx=sun.x*go,dz=sun.z*go,dy=sun.y*go
 for(;y<128;){
  x+=dx
  z+=dz
  y+=dy
  const h=heightAt(x,z)
  if(h<0)return true
  if(h>y)return false
 }
 return true
}
function sunSteps(date,step){
 const [rise,set]=daylight(date),list=[]
 for(let t=rise+step/2;t<set;t+=step)list.push([t,sunAt(date,t)])
 return list
}
// Exact check for one clicked point: rays against the building volumes themselves.
const caster=new THREE.Raycaster()
let blockers=null
function clear(origin,sun){
 if(sun.y<=0)return false
 if(!blockers){
  blockers=[]
  scene.updateMatrixWorld(true)
  scene.traverseVisible(o=>{if(o.isMesh&&!o.isInstancedMesh&&o.castShadow&&!o.userData.joined)blockers.push(o)})
  if(isWide(area))blockers.push(...targets().filter(m=>!m.parent))
 }
 caster.set(origin,new THREE.Vector3(sun.x,sun.y,sun.z).normalize())
 return !caster.intersectObjects(blockers,false).length
}
// Direct sun on a surface point; normal is null for open ground.
function sunHours(x,y,z,normal,date){
 const spans=[]
 let total=0
 const origin=new THREE.Vector3(x,y,z)
 if(normal)origin.addScaledVector(normal,.5)
 for(const [t,sun] of sunSteps(date,5)){
  const seen=(!normal||normal.x*sun.x+normal.y*sun.y+normal.z*sun.z>0)&&clear(origin,sun)
  if(!seen)continue
  total+=5
  const last=spans[spans.length-1]
  if(last&&t-last[1]<6)last[1]=t
  else spans.push([t,t])
 }
 return {hours:total/60,spans:spans.map(([a,b])=>[a-2.5,b+2.5])}
}

const sunPanel=document.querySelector('#sun')
const sunButton=document.querySelector('#sunlight')
const dateInput=sunPanel.querySelector('[type=date]')
const timeInput=sunPanel.querySelector('[type=range]')
const heatInput=sunPanel.querySelector('[type=checkbox]')
const playButton=sunPanel.querySelector('#sunPlay')
const sunText=sunPanel.querySelector('output')
const plainSun={color:sun.color.clone(),intensity:sun.intensity,opacity:shade.material.opacity}
const heats={pingshi:{x:-300,z:-380,w:180,h:215,step:4},huwei:{x:190,z:440,w:180,h:280,step:6},east:{x:-2600,z:-740,w:328,h:392,step:12},west:{x:-7020,z:-1380,w:380,h:243,step:12},north:{x:-6140,z:-3180,w:488,h:244,step:12},south:{x:-7580,z:710,w:350,h:534,step:16},coast:{x:-9780,z:-1130,w:394,h:324,step:12},annan:{x:-16570,z:-9750,w:633,h:338,step:28},yongkang:{x:-2780,z:-8050,w:427,h:427,step:20},rende:{x:-4550,z:-180,w:427,h:569,step:20},gueiren:{x:2560,z:-2310,w:337,h:669,step:20},shanhua:{x:1890,z:-20100,w:476,h:397,step:20},xinhua:{x:4240,z:-9810,w:589,h:526,step:20},xinshi:{x:470,z:-12900,w:529,h:325,step:20},anding:{x:-5030,z:-15510,w:420,h:380,step:20},madou:{x:-4570,z:-26250,w:511,h:562,step:20},jiali:{x:-9400,z:-24190,w:365,h:538,step:20},xinying:{x:1230,z:-38780,w:538,h:505,step:20},guanmiao:{x:6020,z:-2090,w:401,h:701,step:20},xigang:{x:-6670,z:-18680,w:362,h:477,step:20},qigu:{x:-20670,z:-22260,w:735,h:821,step:20},yanshui:{x:-4580,z:-40260,w:548,h:639,step:20},liuying:{x:4500,z:-34490,w:741,h:422,step:20},xuejia:{x:-10560,z:-33920,w:509,h:524,step:20},xiaying:{x:-1710,z:-29890,w:412,h:356,step:20},baihe:{x:14730,z:-46380,w:820,h:701,step:20},houbi:{x:4840,z:-45390,w:633,h:503,step:20},jiangjun:{x:-17150,z:-26930,w:561,h:314,step:20},yujing:{x:17410,z:-21590,w:621,h:705,step:20}}
const HEAT={...heats.pingshi}
const heatCanvas=document.createElement('canvas')
heatCanvas.width=HEAT.w
heatCanvas.height=HEAT.h
const heatTexture=new THREE.CanvasTexture(heatCanvas)
heatTexture.colorSpace=THREE.SRGBColorSpace
const heat=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:heatTexture,transparent:true,opacity:.82,depthWrite:false}))
heat.rotation.x=-Math.PI/2
function placeHeat(){
 Object.assign(HEAT,heats[area])
 heatCanvas.width=HEAT.w
 heatCanvas.height=HEAT.h
 heat.scale.set(HEAT.w*HEAT.step,HEAT.h*HEAT.step,1)
 heat.position.set(HEAT.x+HEAT.w*HEAT.step/2,.4,HEAT.z+HEAT.h*HEAT.step/2)
 heatTexture.dispose()
 heatTexture.needsUpdate=true
}
placeHeat()
heat.visible=false
scene.add(heat)
const ramp=[[38,50,110],[48,120,170],[120,190,140],[250,215,90],[255,150,60]]
function heatColor(v){
 const p=Math.min(.999,Math.max(0,v))*4,i=Math.floor(p),f=p-i
 return ramp[i].map((a,k)=>a+(ramp[i+1][k]-a)*f)
}
// One sample per floor and about every 4 m along each facade, plus the roof.
const FACES=[[1,0],[-1,0],[0,1],[0,-1]]
// All faces of one area share a texture, so colouring many buildings stays quick. Clear cells are not drawn.
const skinSets={}
function skinSet(name){
 if(skinSets[name])return skinSets[name]
 const skins=[],size=isWide(name)?8:4,holder=new THREE.Object3D()
 projects.forEach((p,index)=>{
  if(projectArea(index)!==name)return
  for(const part of p[4]){
   const [,x,z,w,d,h,levels]=part,turn=turned(part),c=Math.cos(turn),s=Math.sin(turn)
   const spot=(u,y,v)=>{
    const [a,b]=partPoint(part,u,v)
    return [a,y,b]
   }
   const add=(cols,rows,width,height,point,normal,at,rotation)=>{
    holder.position.set(...at)
    holder.rotation.set(...rotation)
    holder.updateMatrixWorld()
    const corners=[[-1,1],[-1,-1],[1,-1],[1,1]].map(([a,b])=>new THREE.Vector3(a*width/2,b*height/2,0).applyMatrix4(holder.matrixWorld))
    skins.push({index,part,cols,rows,point,normal,corners})
   }
   for(const [nx,nz] of FACES){
    const span=nx?d:w
    add(Math.max(2,Math.round(span/size)),levels,span,h,(u,v)=>spot(nx*w/2+(nx?0:nz*(u-.5)*w),v*h,nz*d/2+(nx?-nx*(u-.5)*d:0)),[nx*c-nz*s,0,nx*s+nz*c],spot(nx*(w/2+.35),h/2,nz*(d/2+.35)),[0,Math.atan2(nx,nz)-turn,0])
   }
   add(Math.max(1,Math.round(w/size)),Math.max(1,Math.round(d/size)),w,d,(u,v)=>spot((u-.5)*w,h,-(v-.5)*d),[0,1,0],[x,h+.15,z],[-Math.PI/2,0,-turn])
  }
 })
 // Faces placed in rows of the shared picture
 const wide=1024
 let x=0,y=0,tall=0
 for(const skin of [...skins].sort((a,b)=>b.rows-a.rows)){
  if(x+skin.cols>wide){
   x=0
   y+=tall
   tall=0
  }
  skin.x=x
  skin.y=y
  x+=skin.cols
  tall=Math.max(tall,skin.rows)
 }
 const canvas=document.createElement('canvas')
 canvas.width=wide
 canvas.height=y+tall
 const map=new THREE.CanvasTexture(canvas)
 map.colorSpace=THREE.SRGBColorSpace
 map.magFilter=map.minFilter=THREE.NearestFilter
 map.generateMipmaps=false
 const position=[],uv=[],index=[]
 for(const {corners,x,y,cols,rows} of skins){
  const n=position.length/3,left=x/wide,right=(x+cols)/wide,top=1-y/canvas.height,low=1-(y+rows)/canvas.height
  for(const v of corners)position.push(v.x,v.y,v.z)
  uv.push(left,top,left,low,right,low,right,top)
  index.push(n,n+1,n+2,n,n+2,n+3)
 }
 const geometry=new THREE.BufferGeometry()
 geometry.setAttribute('position',new THREE.Float32BufferAttribute(position,3))
 geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2))
 geometry.setIndex(index)
 const mesh=new THREE.Mesh(geometry,new THREE.MeshBasicMaterial({map,alphaTest:.5}))
 mesh.visible=false
 scene.add(mesh)
 return skinSets[name]={skins,canvas,map,mesh}
}
function showSkins(on){
 for(const name in skinSets)skinSets[name].mesh.visible=on&&shows(name)
}
function fillSkins(keep,color){
 for(const name of Object.keys(areas).filter(shows)){
  const {skins,canvas,map}=skinSet(name),g=canvas.getContext('2d'),image=g.createImageData(canvas.width,canvas.height)
  for(const skin of skins){
   if(!keep(skin))continue
   for(let j=0;j<skin.rows;j++)for(let i=0;i<skin.cols;i++){
    const k=((skin.y+skin.rows-1-j)*canvas.width+skin.x+i)*4,c=color(skin,i,j)
    image.data[k]=c[0]
    image.data[k+1]=c[1]
    image.data[k+2]=c[2]
    image.data[k+3]=255
   }
  }
  g.putImageData(image,0,0)
  map.needsUpdate=true
 }
}
function skinHours(skin,i,j,steps){
 const [nx,ny,nz]=skin.normal
 const [x,y,z]=skin.point((i+.5)/skin.cols,(j+.5)/skin.rows)
 let n=0
 for(const [,s] of steps)if(nx*s.x+ny*s.y+nz*s.z>0&&lit(x+nx*FIELD.step*1.5,y+ny*.6,z+nz*FIELD.step*1.5,s))n++
 return n*(isWide(area)?40:20)/60
}
function drawSkins(steps){
 fillSkins(skin=>projectMeshes[skin.index][0].visible,(skin,i,j)=>heatColor(skinHours(skin,i,j,steps)/10))
}
let heatDate=''
function drawHeat(date){
 if(heatDate===date)return
 heatDate=date
 if(!heights)buildHeights()
 const step=isWide(area)?40:20,steps=sunSteps(date,step),g=heatCanvas.getContext('2d'),image=g.createImageData(HEAT.w,HEAT.h)
 for(let j=0;j<HEAT.h;j++)for(let i=0;i<HEAT.w;i++){
  const x=HEAT.x+(i+.5)*HEAT.step,z=HEAT.z+(j+.5)*HEAT.step
  if(heightAt(x,z)>0)continue
  let n=0
  for(const [,sun] of steps)if(lit(x,0,z,sun))n++
  const k=(j*HEAT.w+i)*4
  image.data.set([...heatColor(n*step/60/10),255],k)
 }
 g.putImageData(image,0,0)
 heatTexture.needsUpdate=true
 drawSkins(steps)
}
function updateSun(){
 const date=dateInput.value||today()
 const [rise,set]=daylight(date)
 timeInput.min=rise
 timeInput.max=set
 const t=Number(timeInput.value),s=sunAt(date,t)
 const height=Math.max(s.y,.015)
 const far=areas[area].sun
 placeSun(s.x*far,height*far,s.z*far)
 const low=Math.min(1,Math.max(0,s.altitude/25))
 sun.color.setRGB(1,.62+.36*low,.36+.56*low)
 sun.intensity=.7+1.7*low
 shade.material.opacity=.55
 shade.visible=!heatInput.checked
 heat.visible=heatInput.checked
 if(heatInput.checked)drawHeat(date)
 showSkins(heatInput.checked)
 sunPanel.classList.toggle('heat',heatInput.checked)
 sunText.innerHTML='<b>'+clock(t)+'</b> 太陽在'+bearing(s.azimuth)+'方，高度 '+Math.max(0,s.altitude).toFixed(0)+'°<br>日出 '+clock(rise)+'　日落 '+clock(set)
 for(const b of sunPanel.querySelectorAll('[data-day]'))b.setAttribute('aria-pressed',String(date.slice(5)===b.dataset.day))
 renderer.shadowMap.needsUpdate=true
 render()
}
function today(){
 return new Date(Date.now()+288e5).toISOString().slice(0,10)
}
let playing=0
function stopSun(){
 cancelAnimationFrame(playing)
 playing=0
 playButton.textContent='播放'
}
function playSun(){
 if(playing)return stopSun()
 playButton.textContent='暫停'
 heatInput.checked=false
 if(Number(timeInput.value)>=Number(timeInput.max)-1)timeInput.value=timeInput.min
 let last=performance.now()
 const tick=now=>{
  const next=Number(timeInput.value)+Math.min(100,now-last)*.06
  if(now-last>=33){
   last=now
   timeInput.value=next
   updateSun()
   if(next>=Number(timeInput.max))return stopSun()
  }
  playing=requestAnimationFrame(tick)
 }
 playing=requestAnimationFrame(tick)
}
leaveSun=()=>{
 if(!sunMode)return
 sunMode=false
 stopSun()
 sunPanel.hidden=true
 legend.hidden=false
 sunButton.setAttribute('aria-pressed','false')
 plainLight()
 sun.color.copy(plainSun.color)
 sun.intensity=plainSun.intensity
 shade.material.opacity=plainSun.opacity
 shade.visible=true
 heat.visible=false
 showSkins(false)
 renderer.shadowMap.needsUpdate=true
}
// Shared camera for the sunlight and price views
function aimTool(){
 const [x,z,least]=areas[area].tool,distance=Math.max(least,areas[area].wide/camera.aspect)
 controls.maxDistance=Math.max(controls.maxDistance,distance*1.4)
 controls.target.set(x,0,z)
 camera.position.set(x-distance*.5,distance*.62,z+distance*.62)
}
areaChanged=()=>{
 [FIELD.x,FIELD.z,FIELD.size=900,FIELD.step=2]=fields[area]
 heights=null
 heatDate=''
 placeHeat()
}
function enterSun(){
 switchLand(false)
 sunMode=true
 sunPanel.hidden=false
 legend.hidden=true
 sunButton.setAttribute('aria-pressed','true')
 document.querySelector('header small').textContent='日照模擬 · 點樓面或地面看日照時數'
 if(!dateInput.value)dateInput.value=today()
 if(area!=='pingshi')aimTool()
 else{
  controls.target.set(40,0,40)
  const distance=Math.max(1120,900/camera.aspect)
  camera.position.set(-distance*.32,distance*.78,40+distance*.62)
 }
 controls.update()
 updateSun()
}
pickSun=ray=>{
 const hit=ray.intersectObjects(targets(),false)[0]
 let point,normal=null,title,floors=''
 if(hit){
  point=hit.point
  normal=hit.face.normal.clone().transformDirection(hit.object.matrixWorld)
  const mesh=hit.object,project=projects[mesh.userData.index]
  const part=mesh.userData.part
  const side=normal.y>.5?'屋頂':bearing((Math.atan2(normal.x,-normal.z)/RAD+360)%360)+'向立面'
  const floor=normal.y>.5?'':'　約 '+Math.min(part[6],Math.floor(point.y/part[5]*part[6])+1)+' 樓'
  title=project[0]+' '+part[0]+'<br>'+side+floor
  if(normal.y<.5&&part[6]>2)floors='<table><tr><th>同一位置</th><th>當天日照</th></tr>'+[...new Set([part[6],Math.ceil(part[6]*.75),Math.ceil(part[6]/2),Math.ceil(part[6]/4),1])].map(n=>'<tr><td>'+n+' 樓</td><td>'+sunHours(point.x,(n-.5)*part[5]/part[6],point.z,normal,dateInput.value||today()).hours.toFixed(1)+' 小時</td></tr>').join('')+'</table>'
 }else{
  point=ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0,1,0),0),new THREE.Vector3())
  if(!point||heightAtReady(point.x,point.z)!==0)return
  title='地面'
 }
 const date=dateInput.value||today(),year=date.slice(0,4)
 const now=sunHours(point.x,point.y,point.z,normal,date)
 const rows=[['春分','03-20'],['夏至','06-21'],['秋分','09-23'],['冬至','12-22']].map(([name,day])=>'<tr><th>'+name+'</th><td>'+sunHours(point.x,point.y,point.z,normal,year+'-'+day).hours.toFixed(1)+' 小時</td></tr>').join('')
 selected=-1
 details.innerHTML='<button aria-label="關閉">×</button><b>'+title+'</b><p>'+date+' 直接日照 <b>'+now.hours.toFixed(1)+' 小時</b><br>'+(now.spans.map(([a,b])=>clock(a)+' 至 '+clock(b)).join('、')||'整天照不到太陽')+'</p>'+floors+'<table><tr><th>這一點</th><th>四季日照</th></tr>'+rows+'</table><small>假設晴天，以時間軸目前選取的建物計算。建築為簡化量體，未計陽台、樹木與高架橋，棟位多為示意'+({huwei:'，灰色建物除登錄有樓層者外一律假設 4 層',zhengzi:'，灰色建物樓層依計畫圖的地形圖標註',anping:'，灰色建物樓層依計畫圖的地形圖標註，新建物除登錄有樓層者外多為假設',east:'，灰色建物樓層依 2024 至 2025 年測繪的地形圖標註'}[area]||'')+'，不能當作選屋或法定日照依據。</small>'
 details.hidden=false
 details.scrollTop=0
 details.querySelector('button').onclick=()=>{details.hidden=true}
 render()
}
function heightAtReady(x,z){
 if(!heights)buildHeights()
 return heightAt(x,z)
}
sunButton.onclick=()=>sunMode?switchLand(false):enterSun()
// The full-day map takes a second or more, so show a note before starting it.
function refreshSun(){
 if(!heatInput.checked||heatDate===dateInput.value)return updateSun()
 sunText.textContent='逐點計算中…'
 setTimeout(()=>{if(sunMode)updateSun()},40)
}
dateInput.onchange=refreshSun
timeInput.oninput=()=>{
 stopSun()
 updateSun()
}
heatInput.onchange=()=>{
 stopSun()
 refreshSun()
}
playButton.onclick=playSun
for(const b of sunPanel.querySelectorAll('[data-day]'))b.onclick=()=>{
 dateInput.value=(dateInput.value||today()).slice(0,4)+'-'+b.dataset.day
 refreshSun()
}
function openSun(){
 if(location.hash==='#sun')enterSun()
}
window.addEventListener('hashchange',openSun)
openSun()
