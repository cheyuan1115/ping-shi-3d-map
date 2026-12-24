// Drawing of the wider East District. Its towers are joined into a few meshes, and its plain buildings,
// streets and ground (east-land.js) are only fetched when the area is opened.
const eastGroup=new THREE.Group()
eastGroup.visible=false
scene.add(eastGroup)
const eastPlain=new THREE.Mesh(new THREE.PlaneGeometry(7000,7600),new THREE.MeshBasicMaterial({color:0x203b54}))
eastPlain.rotation.x=-Math.PI/2
eastPlain.position.set(-620,-1,1650)
eastGroup.add(eastPlain)
// Facades repeat one drawn window, so the texture is shared by all buildings of a kind.
const eastFacades=[0,1,2,3].map(kind=>{
 const map=facade(3.8,1,kind).map.clone()
 map.repeat.set(1,1)
 map.needsUpdate=true
 return new THREE.MeshLambertMaterial({map})
})
let eastTowers=[],eastStale=true
function dressEast(){
 eastStale=true
 if(area==='east')joinTowers()
}
function joinTowers(){
 eastStale=false
 for(const mesh of eastTowers){
  eastGroup.remove(mesh)
  mesh.geometry.dispose()
 }
 const kinds=[...eastFacades,roof,solid(0x8296a1),solid(0x55876e)]
 const lists=kinds.map(()=>({position:[],normal:[],uv:[],index:[]}))
 const quad=(to,corners,normal,wide,high)=>{
  const n=to.position.length/3
  for(const c of corners)to.position.push(...c)
  for(let i=0;i<4;i++)to.normal.push(...normal)
  to.uv.push(0,0,wide,0,wide,high,0,high)
  to.index.push(n,n+1,n+2,n,n+2,n+3)
 }
 // One box of a building: u and v from its middle, base height y
 const box=(part,sides,top,u,y,v,w,h,d,levels)=>{
  const a=turned(part),c=Math.cos(a),s=Math.sin(a)
  const at=(i,j,k)=>{
   const [x,z]=partPoint(part,u+i*w/2,v+j*d/2)
   return [x,y+k*h,z]
  }
  for(const [nx,nz] of [[1,0],[-1,0],[0,1],[0,-1]]){
   const from=nx?[nx,nx]:[-nz,nz],to=nx?[nx,-nx]:[nz,nz]
   quad(lists[sides],[at(...from,0),at(...to,0),at(...to,1),at(...from,1)],[nx*c-nz*s,0,nx*s+nz*c],Math.round((nx?d:w)/3.8)||1,levels||1)
  }
  quad(lists[top],[at(-1,1,1),at(1,1,1),at(1,-1,1),at(-1,-1,1)],[0,1,0],1,1)
 }
 for(let i=areaStart.barclay.projects;i<projects.length;i++){
  if(!projectMeshes[i][0].visible)continue
  for(const part of projects[i][4]){
   const [,,,w,d,h,levels]=part
   box(part,i%4,4,0,0,0,w,h,d,levels)
   box(part,4,4,0,h-.65,0,w+.5,.65,d+.5)
   box(part,5,5,0,h,0,w*.39,2.4,d*.29)
   box(part,6,6,-w*.32,h,d*.26,w*.19,.25,d*.28)
   for(const side of [-1,1]){
    box(part,4,4,side*(w/2-.5),0,0,1.35,h,1.65)
    box(part,4,4,0,0,side*(d/2-.5),1.5,h,1.45)
   }
  }
 }
 eastTowers=lists.map((list,i)=>{
  const geometry=new THREE.BufferGeometry()
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(list.position,3))
  geometry.setAttribute('normal',new THREE.Float32BufferAttribute(list.normal,3))
  geometry.setAttribute('uv',new THREE.Float32BufferAttribute(list.uv,2))
  geometry.setIndex(list.index)
  const mesh=new THREE.Mesh(geometry,kinds[i])
  mesh.castShadow=mesh.receiveShadow=true
  mesh.userData.joined=true
  eastGroup.add(mesh)
  return mesh
 })
 renderer.shadowMap.needsUpdate=true
}
// Plain buildings: walls and a flat roof, one mesh per block as elsewhere
function raiseBuildings(){
 const cells=new Map()
 for(const [height,outline,number] of eastLand.buildings){
  let turn=0
  outline.forEach(([x,z],i)=>{
   const [a,b]=outline[(i+1)%outline.length]
   turn+=x*b-a*z
  })
  const points=turn>0?outline:[...outline].reverse()
  const key=number<0?'cell'+Math.floor(points[0][0]/250)+'/'+Math.floor(points[0][1]/250):'block'+(number+areaStart.east.blocks)
  if(!cells.has(key))cells.set(key,{position:[],normal:[]})
  const {position,normal}=cells.get(key)
  points.forEach(([x,z],i)=>{
   const [a,b]=points[(i+1)%points.length],long=Math.hypot(a-x,b-z)||1,nx=(b-z)/long,nz=(x-a)/long
   position.push(x,0,z,x,height,z,a,height,b,x,0,z,a,height,b,a,0,b)
   for(let k=0;k<6;k++)normal.push(nx,0,nz)
  })
  for(const face of THREE.ShapeUtils.triangulateShape(points.map(([x,z])=>new THREE.Vector2(x,-z)),[])){
   const [p,q,r]=face.map(i=>points[i]),up=(q[0]-p[0])*(r[1]-p[1])-(r[0]-p[0])*(q[1]-p[1])<0
   for(const [x,z] of up?[p,q,r]:[p,r,q]){
    position.push(x,height,z)
    normal.push(0,1,0)
   }
  }
 }
 for(const [key,cell] of cells){
  const geometry=new THREE.BufferGeometry()
  for(const name of ['position','normal'])geometry.setAttribute(name,new THREE.Float32BufferAttribute(cell[name],3))
  const own=key.startsWith('block'),mass=new THREE.Mesh(geometry,own?new THREE.MeshLambertMaterial({color:plainColor}):solid(plainColor))
  mass.castShadow=mass.receiveShadow=true
  eastGroup.add(mass)
  if(own){
   mass.userData.block=Number(key.slice(5))
   blockMeshes.push(mass)
  }
 }
}
// The ground is drawn in four sheets and stays clear outside the district
function layEast(){
 const xs=eastLand.edge.map(p=>p[0]),zs=eastLand.edge.map(p=>p[1]),x0=Math.min(...xs),z0=Math.min(...zs)
 const w=(Math.max(...xs)-x0)/2,h=(Math.max(...zs)-z0)/2,scale=innerWidth<720?1:1.45
 for(const [i,j] of [[0,0],[1,0],[0,1],[1,1]]){
  const canvas=document.createElement('canvas'),x=x0+i*w,z=z0+j*h
  canvas.width=Math.ceil(w*scale)
  canvas.height=Math.ceil(h*scale)
  ctx=canvas.getContext('2d')
  ctx.scale(canvas.width/w,canvas.height/h)
  ctx.translate(-x,-z)
  path(eastLand.edge)
  ctx.closePath()
  ctx.clip()
  ctx.fillStyle='#203b54'
  ctx.fillRect(x,z,w,h)
  drawZones(zones.slice(areaStart.east.zones))
  for(const points of eastLand.water){
   path(points)
   ctx.closePath()
   ctx.fillStyle='#2d7ba3'
   ctx.fill()
   ctx.strokeStyle='#8fc7dc'
   ctx.lineWidth=1
   ctx.stroke()
  }
  drawRoads(eastLand.roads)
  for(const [name,a,b,angle,size] of eastLand.captions)caption(name,a,b,angle,size)
  const map=new THREE.CanvasTexture(canvas)
  map.colorSpace=THREE.SRGBColorSpace
  map.anisotropy=8
  // The drawing is no longer needed once it is on the graphics card
  map.onUpdate=()=>{canvas.width=canvas.height=1}
  const sheet=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map,transparent:true,depthWrite:false}))
  sheet.rotation.x=-Math.PI/2
  sheet.position.set(x+w/2,.25,z+h/2)
  sheet.renderOrder=-1
  eastGroup.add(sheet)
 }
 ctx=firstContext
}
const eastShapes=()=>[...district.buildings.filter((b,i)=>!districtHidden.has(i)),...greyBuildings.filter(b=>!fringe.has(b[1])),...(eastState==='ready'?eastLand.buildings:[])]
const districtHidden=new Set()
let eastState=''
function fetchEast(){
 if(eastState)return
 eastState='loading'
 const note=document.querySelector('header small')
 const script=document.createElement('script')
 script.src='east-land.js?v=20261228a'
 script.onerror=()=>{
  eastState=''
  script.remove()
  note.textContent='東區街道與建物載入失敗，請再按一次「東區」'
 }
 script.onload=()=>{
  raiseBuildings()
  layEast()
  parkWater.push(...eastLand.water)
  zones.slice(areaStart.east.zones).forEach(plantPark)
  eastGroup.add(growTrees())
  district.buildings.forEach(([,points],i)=>{
   if(inside(points[0][0],points[0][1],eastLand.edge))districtHidden.add(i)
  })
  eastState='ready'
  heights=null
  blockers=null
  heatDate=''
  openEast(area==='east')
  document.querySelector('#loading').hidden=true
  if(area==='east')refreshMode()
  if(sunMode)updateSun()
  render()
 }
 document.querySelector('#loading').hidden=false
 document.head.append(script)
}
openEast=on=>{
 eastGroup.visible=on
 scene.fog.density=on?.00007:.00026
 shade.scale.setScalar(on?3:1)
 shade.position.y=on?.5:.2
 for(const mesh of fringeMeshes)mesh.visible=!on
 districtMeshes.forEach((mesh,i)=>{mesh.visible=!on||!districtHidden.has(i)})
 blockers=null
 if(!on)return
 if(eastStale)joinTowers()
 fetchEast()
 renderer.shadowMap.needsUpdate=true
}
if(area==='east')openEast(true)
