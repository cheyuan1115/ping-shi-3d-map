// Drawing of whole districts. Their towers are joined into a few meshes, and their plain buildings,
// streets and ground (east-land.js, west-land.js, north-land.js, south-land.js, coast-land.js, annan-land.js, yongkang-land.js, rende-land.js, gueiren-land.js, shanhua-land.js, xinhua-land.js, xinshi-land.js, anding-land.js, madou-land.js, jiali-land.js, xinying-land.js, guanmiao-land.js, xigang-land.js, qigu-land.js, yanshui-land.js, liuying-land.js, xuejia-land.js, xiaying-land.js, baihe-land.js, houbi-land.js, jiangjun-land.js, yujing-land.js) are only fetched when the area is opened.
const wides={
 east:{name:'東區',file:'east-land.js?v=20270113b',land:()=>eastLand,from:'barclay'},
 west:{name:'中西區',file:'west-land.js?v=20270113b',land:()=>westLand,from:'west'},
 north:{name:'北區',file:'north-land.js?v=20270113b',land:()=>northLand,from:'zhengzi'},
 south:{name:'南區',file:'south-land.js?v=20270113b',land:()=>southLand,from:'south'},
 coast:{name:'安平區',file:'coast-land.js?v=20270113b',land:()=>coastLand,from:'anping',within:'anping'},
 // A very large district: the ground is drawn in more sheets, finer where people live
 annan:{name:'安南區',file:'annan-land.js?v=20270103a',land:()=>annanLand,from:'jiufen',within:'jiufen',sheets:[14,8]},
 yongkang:{name:'永康區',file:'yongkang-land.js?v=20270113a',land:()=>yongkangLand,from:'yongkang',sheets:[7,7]},
 rende:{name:'仁德區',file:'rende-land.js?v=20270113a',land:()=>rendeLand,from:'rende',sheets:[6,8]},
 gueiren:{name:'歸仁區',file:'gueiren-land.js?v=20270111a',land:()=>gueirenLand,from:'gueiren',sheets:[5,10]},
 shanhua:{name:'善化區',file:'shanhua-land.js?v=20270112a',land:()=>shanhuaLand,from:'shanhua',sheets:[7,6]},
 xinhua:{name:'新化區',file:'xinhua-land.js?v=20270113c',land:()=>xinhuaLand,from:'xinhua',sheets:[8,8]},
 xinshi:{name:'新市區',file:'xinshi-land.js?v=20270113d',land:()=>xinshiLand,from:'xinshi',sheets:[8,5]},
 anding:{name:'安定區',file:'anding-land.js?v=20270113e',land:()=>andingLand,from:'anding',sheets:[6,5]},
 madou:{name:'麻豆區',file:'madou-land.js?v=20270114a',land:()=>madouLand,from:'madou',sheets:[7,8]},
 jiali:{name:'佳里區',file:'jiali-land.js?v=20270114b',land:()=>jialiLand,from:'jiali',sheets:[5,8]},
 xinying:{name:'新營區',file:'xinying-land.js?v=20270114c',land:()=>xinyingLand,from:'xinying',sheets:[8,7]},
 guanmiao:{name:'關廟區',file:'guanmiao-land.js?v=20270114d',land:()=>guanmiaoLand,from:'guanmiao',sheets:[6,10]},
 xigang:{name:'西港區',file:'xigang-land.js?v=20270115a',land:()=>xigangLand,from:'xigang',sheets:[5,7]},
 qigu:{name:'七股區',file:'qigu-land.js?v=20270115b',land:()=>qiguLand,from:'qigu',sheets:[10,12]},
 yanshui:{name:'鹽水區',file:'yanshui-land.js?v=20270115c',land:()=>yanshuiLand,from:'yanshui',sheets:[8,9]},
 liuying:{name:'柳營區',file:'liuying-land.js?v=20270115d',land:()=>liuyingLand,from:'liuying',sheets:[11,6]},
 xuejia:{name:'學甲區',file:'xuejia-land.js?v=20270116a',land:()=>xuejiaLand,from:'xuejia',sheets:[7,7]},
 xiaying:{name:'下營區',file:'xiaying-land.js?v=20270116b',land:()=>xiayingLand,from:'xiaying',sheets:[6,5]},
 baihe:{name:'白河區',file:'baihe-land.js?v=20270116c',land:()=>baiheLand,from:'baihe',sheets:[12,10]},
 houbi:{name:'後壁區',file:'houbi-land.js?v=20270116d',land:()=>houbiLand,from:'houbi',sheets:[9,7]},
 jiangjun:{name:'將軍區',file:'jiangjun-land.js?v=20270116e',land:()=>jiangjunLand,from:'jiangjun',sheets:[8,4]},
 yujing:{name:'玉井區',file:'yujing-land.js?v=20270116f',land:()=>yujingLand,from:'yujing',sheets:[9,10]}
}
for(const [key,wide] of Object.entries(wides)){
 const [x,z]=areas[key].aim,plain=new THREE.Mesh(new THREE.PlaneGeometry(...(key==='annan'?[20000,12000]:key==='yujing'?[16000,18000]:key==='jiangjun'?[15000,10000]:key==='houbi'?[17000,14000]:key==='baihe'?[20000,18000]:key==='xiaying'?[12000,11000]:key==='xuejia'?[14000,14000]:key==='liuying'?[19000,12000]:key==='yanshui'?[15000,17000]:key==='qigu'?[19000,20000]:key==='xigang'?[11000,14000]:key==='guanmiao'?[12000,18000]:key==='xinying'?[15000,14000]:key==='jiali'?[11000,15000]:key==='madou'?[14000,15000]:key==='anding'?[12000,12000]:key==='xinshi'?[15000,10000]:key==='xinhua'?[16000,15000]:key==='shanhua'?[14000,12000]:key==='gueiren'?[11000,17000]:key==='rende'?[13000,15000]:key==='yongkang'?[11000,11000]:key==='south'?[9000,12000]:[7000,7600])),new THREE.MeshBasicMaterial({color:0x203b54}))
 plain.rotation.x=-Math.PI/2
 plain.position.set(x,-1,z)
 // towers: joined meshes, stale: they no longer fit what is shown, hidden: numbers of the Ping-shi buildings it replaces
 Object.assign(wide,{group:new THREE.Group(),towers:[],stale:true,state:'',hidden:new Set()})
 wide.group.visible=false
 wide.group.add(plain)
 scene.add(wide.group)
}
// Facades repeat one drawn window, so the texture is shared by all buildings of a kind.
const wideFacades=[0,1,2,3].map(kind=>{
 const map=facade(3.8,1,kind).map.clone()
 map.repeat.set(1,1)
 map.needsUpdate=true
 return new THREE.MeshLambertMaterial({map})
})
function dressWide(){
 for(const wide of Object.values(wides))wide.stale=true
 if(isWide(area))joinTowers(wides[area])
}
function joinTowers(wide){
 wide.stale=false
 for(const mesh of wide.towers){
  wide.group.remove(mesh)
  mesh.geometry.dispose()
 }
 const kinds=[...wideFacades,roof,solid(0x8296a1),solid(0x55876e)]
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
 for(let i=areaStart[wide.from].projects;i<projects.length;i++){
  if(wides[projectArea(i)]!==wide||!projectMeshes[i][0].visible)continue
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
 wide.towers=lists.map((list,i)=>{
  const geometry=new THREE.BufferGeometry()
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(list.position,3))
  geometry.setAttribute('normal',new THREE.Float32BufferAttribute(list.normal,3))
  geometry.setAttribute('uv',new THREE.Float32BufferAttribute(list.uv,2))
  geometry.setIndex(list.index)
  const mesh=new THREE.Mesh(geometry,kinds[i])
  mesh.castShadow=mesh.receiveShadow=true
  mesh.userData.joined=true
  wide.group.add(mesh)
  return mesh
 })
 renderer.shadowMap.needsUpdate=true
}
// Plain buildings: walls and a flat roof, one mesh per block as elsewhere
function raiseBuildings(name){
 const wide=wides[name]
 const cells=new Map()
 for(const [height,outline,number] of wide.land().buildings){
  const points=clockwise(outline)
  const key=number<0?'cell'+Math.floor(points[0][0]/250)+'/'+Math.floor(points[0][1]/250):'block'+(number+areaStart[name].blocks)
  if(!cells.has(key))cells.set(key,{position:[],normal:[]})
  raise(cells.get(key),height,points)
 }
 for(const [key,cell] of cells){
  const geometry=new THREE.BufferGeometry()
  for(const kind of ['position','normal'])geometry.setAttribute(kind,new THREE.Float32BufferAttribute(cell[kind],3))
  const own=key.startsWith('block'),mass=new THREE.Mesh(geometry,own?new THREE.MeshLambertMaterial({color:plainColor}):solid(plainColor))
  mass.castShadow=mass.receiveShadow=true
  mass.userData.land=true
  wide.group.add(mass)
  if(own){
   mass.userData.block=Number(key.slice(5))
   blockMeshes.push(mass)
  }
 }
}
// The ground is drawn in sheets, four for most districts, and stays clear outside the district
function layGround(key){
 const wide=wides[key],land=wide.land()
 const xs=land.edge.map(p=>p[0]),zs=land.edge.map(p=>p[1]),x0=Math.min(...xs),z0=Math.min(...zs)
 const [across,down]=wide.sheets||[2,2],w=(Math.max(...xs)-x0)/across,h=(Math.max(...zs)-z0)/down,finest=lite?Math.min(1,Math.sqrt((wide.sheets?40e6:16e6)/(w*across*h*down))):1.45
 const boxes=new Map()
 const extent=points=>{
  if(!boxes.has(points)){
   const a=points.map(p=>p[0]),b=points.map(p=>p[1])
   boxes.set(points,[Math.min(...a),Math.min(...b),Math.max(...a),Math.max(...b)])
  }
  return boxes.get(points)
 }
 const own=zones.slice(...spanOf(key,'zones',zones.length)),older=wide.within?zones.slice(...spanOf(wide.within,'zones',zones.length)):[]
 for(let sheetNumber=0;sheetNumber<across*down;sheetNumber++){
  const i=sheetNumber%across,j=Math.floor(sheetNumber/across),x=x0+i*w,z=z0+j*h
  const near=points=>{
   if(!wide.sheets)return true
   const [a,b,c,d]=extent(points)
   return a<x+w+40&&c>x-40&&b<z+h+40&&d>z-40
  }
  const shown=own.filter(q=>near(q[4])),before=older.filter(q=>near(q[4]))
  // Fields, ponds and factories need less detail than streets with homes
  const scale=!wide.sheets?finest:before.length||shown.filter(q=>q[1]==='res').length>12?finest*.85:finest*.35
  if(wide.sheets&&!shown.length&&!before.length&&!land.roads.some(([,points])=>near(points)))continue
  const canvas=document.createElement('canvas')
  canvas.width=Math.ceil(w*scale)
  canvas.height=Math.ceil(h*scale)
  ctx=canvas.getContext('2d')
  ctx.scale(canvas.width/w,canvas.height/h)
  ctx.translate(-x,-z)
  path(land.edge)
  ctx.closePath()
  ctx.clip()
  ctx.fillStyle='#203b54'
  ctx.fillRect(x,z,w,h)
  // An older, smaller area inside the district has zones of its own
  drawZones(before)
  drawZones(shown)
  for(const points of land.water.filter(near)){
   path(points)
   ctx.closePath()
   ctx.fillStyle='#2d7ba3'
   ctx.fill()
   ctx.strokeStyle='#8fc7dc'
   ctx.lineWidth=1
   ctx.stroke()
  }
  drawRoads(land.roads.filter(([,points])=>near(points)))
  for(const [name,a,b,angle,size] of land.captions.filter(c=>!wide.sheets||c[1]>x-150&&c[1]<x+w+150&&c[2]>z-150&&c[2]<z+h+150))caption(name,a,b,angle,size)
  const map=new THREE.CanvasTexture(canvas)
  map.colorSpace=THREE.SRGBColorSpace
  map.anisotropy=8
  // The drawing is no longer needed once it is on the graphics card
  letGo(map,canvas)
  // At once, so that only one drawing is kept at a time
  if(lite)renderer.initTexture(map)
  const sheet=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map,transparent:true,depthWrite:false}))
  sheet.rotation.x=-Math.PI/2
  sheet.position.set(x+w/2,.25,z+h/2)
  sheet.renderOrder=-1
  sheet.userData.land=true
  wide.group.add(sheet)
 }
 ctx=firstContext
}
// Everything that can cast shade while the area is open
function wideShapes(){
 const wide=wides[area]
 return [...district.buildings.filter((b,i)=>!wide.hidden.has(i)),...greyBuildings.filter(b=>!fringe[area].has(b[1])),...(wide.state==='ready'?wide.land().buildings:[])]
}
// Phones keep one district at a time: buildings and ground are made again when it is opened again
function dropLand(key){
 const wide=wides[key]
 for(const mesh of [...wide.group.children].filter(m=>m.userData.land||wide.towers.includes(m))){
  wide.group.remove(mesh)
  mesh.geometry.dispose()
  mesh.material.map&&mesh.userData.land&&mesh.material.map.dispose()
  const at=blockMeshes.indexOf(mesh)
  if(at>=0)blockMeshes.splice(at,1)
 }
 wide.towers=[]
 wide.stale=true
 wide.state='kept'
}
function fetchLand(key){
 const wide=wides[key]
 if(wide.state==='kept'){
  raiseBuildings(key)
  layGround(key)
  wide.state='ready'
  blockers=null
  return
 }
 if(wide.state)return
 wide.state='loading'
 const script=document.createElement('script')
 const loading=()=>{document.querySelector('#loading').hidden=wides[area]?.state!=='loading'}
 script.src=wide.file
 script.onerror=()=>{
  wide.state=''
  script.remove()
  loading()
  document.querySelector('header small').textContent=wide.name+'街道與建物載入失敗，請重新整理網頁'
 }
 script.onload=()=>{
  const land=wide.land()
  raiseBuildings(key)
  layGround(key)
  parkWater.push(...land.water)
  zones.slice(...spanOf(key,'zones',zones.length)).forEach(plantPark)
  wide.group.add(growTrees())
  district.buildings.forEach(([,points],i)=>{
   if(inside(points[0][0],points[0][1],land.edge))wide.hidden.add(i)
  })
  wide.state='ready'
  step(wide.name+'已開')
  loading()
  if(area!==key)return
  heights=null
  heatDate=''
  openWide()
  refreshMode()
  if(sunMode)updateSun()
  render()
 }
 document.head.append(script)
 loading()
}
openWide=()=>{
 const now=wides[area]
 for(const [key,wide] of Object.entries(wides)){
  wide.group.visible=wide===now
  for(const mesh of fringeMeshes[key])mesh.visible=wide!==now
 }
 scene.fog.density=area==='annan'||lite&&now?.00004:now?.00007:lite?.00014:.00026
 shade.scale.setScalar(area==='annan'?7:now?3:1)
 shade.position.y=now?.5:.2
 districtMeshes.forEach((mesh,i)=>{mesh.visible=!now?.hidden.has(i)})
 blockers=null
 document.querySelector('#loading').hidden=now?.state!=='loading'
 if(lite)for(const [key,wide] of Object.entries(wides))if(wide!==now&&wide.state==='ready')dropLand(key)
 if(!now)return
 if(now.stale)joinTowers(now)
 fetchLand(area)
 renderer.shadowMap.needsUpdate=true
}
if(isWide(area))openWide()
