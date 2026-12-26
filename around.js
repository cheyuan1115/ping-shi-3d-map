// Dim surroundings: the districts around the open one, so that it does not float on its own.
// around/<area>.webp is the ground, around/<area>.bin the plain buildings as boxes: x and z from the middle (1/3 m), width (0.1 m; negative where
// the Ping-shi model has the same building), depth, height (0.1 m), angle (0.001 rad), largest first. Named buildings: around/<area>-p.bin.
const aroundVersion='20270116f'
const aroundAreas={core:{box:[-1024,-1024,1350,2155],mid:[163,566]},east:{box:[-2600,-741,1354,3956],mid:[-623,1608]},west:{box:[-7034,-1392,-2456,1540],mid:[-4745,74]},north:{box:[-6153,-3038,-276,-245],mid:[-3214,-1641]},south:{box:[-7596,696,-1978,9263],mid:[-4787,4980]},coast:{box:[-9790,-1144,-5044,2758],mid:[-7417,807]},annan:{box:[-16584,-9765,1157,-288],mid:[-7713,-5026]},yongkang:{box:[-2788,-8064,5766,496],mid:[1489,-3784]},rende:{box:[-4563,-190,3992,11203],mid:[-285,5507]},gueiren:{box:[2552,-2323,9312,11065],mid:[5932,4371]},shanhua:{box:[1876,-20115,11420,-12152],mid:[6648,-16133]},xinhua:{box:[4232,-9825,16036,719],mid:[10134,-4553]},xinshi:{box:[462,-12912,11054,-6401],mid:[5758,-9656]},anding:{box:[-5040,-15526,3384,-7906],mid:[-828,-11716]},madou:{box:[-4584,-26266,5644,-15007],mid:[530,-20636]},jiali:{box:[-9412,-24199,-2088,-13424],mid:[-5750,-18811]},xinying:{box:[1220,-38797,11992,-28678],mid:[6606,-33737]},guanmiao:{box:[6010,-2101,14045,11923],mid:[10028,4911]},xigang:{box:[-6684,-18691,561,-9128],mid:[-3061,-13909]},qigu:{box:[-20680,-22268,-5956,-5832],mid:[-13318,-14050]},yanshui:{box:[-4592,-40277,6390,-27480],mid:[899,-33878]},liuying:{box:[4492,-34505,19330,-26058],mid:[11911,-30281]},xuejia:{box:[-10569,-33935,-382,-23436],mid:[-5475,-28685]},xiaying:{box:[-1723,-29903,6535,-22777],mid:[2406,-26340]},baihe:{box:[14713,-46390,31126,-32347],mid:[22920,-39368]},houbi:{box:[4826,-45400,17497,-35322],mid:[11162,-40361]},jiangjun:{box:[-17164,-26940,-5930,-20651],mid:[-11547,-23795]},yujing:{box:[17397,-21599,29824,-7484],mid:[23611,-14541]}}
const dim={plain:new THREE.MeshLambertMaterial({color:0x2c4358}),tower:new THREE.MeshLambertMaterial({color:0x3c566d}),groups:{},state:{}}
const dimBox=new THREE.BoxGeometry(1,1,1).translate(0,.5,0)
// One floor under everything, so that no area ends in a visible edge
const base=new THREE.Mesh(new THREE.PlaneGeometry(300000,300000),new THREE.MeshBasicMaterial({color:0x203b54}))
base.rotation.x=-Math.PI/2
base.position.y=-2
scene.add(base)
// What was drawn first for the small areas is shown in full only inside the district that it belongs to
const early={core:new THREE.Group(),east:new THREE.Group(),north:new THREE.Group(),coast:new THREE.Group(),annan:new THREE.Group()}
{
 const places=[['annan',jiufen],['north',zhengzi],['coast',anping],['east',barclay]].map(([key,data])=>{
  const points=data.buildings.flatMap(b=>b[1])
  const xs=points.map(p=>p[0]),zs=points.map(p=>p[1])
  return [key,Math.min(...xs)-150,Math.max(...xs)+150,Math.min(...zs)-150,Math.max(...zs)+150]
 })
 const apart=new Set([shade,heat,base,metroGroup,metroRoads,...Object.values(wides).map(w=>w.group)])
 const box=new THREE.Box3(),spot=new THREE.Vector3(),place=new THREE.Matrix4()
 for(const thing of [...scene.children]){
  if(apart.has(thing)||!thing.isMesh&&!thing.isGroup&&!thing.isLine)continue
  if(thing.isInstancedMesh){
   thing.getMatrixAt(0,place)
   spot.setFromMatrixPosition(place)
  }else box.setFromObject(thing).getCenter(spot)
  const found=places.find(([,x0,x1,z0,z1])=>spot.x>x0&&spot.x<x1&&spot.z>z0&&spot.z<z1)
  early[found?found[0]:'core'].add(thing)
 }
 scene.add(...Object.values(early))
}
const partOf=key=>key==='core'?area==='pingshi'||area==='huwei'||area==='east':key===area
// Ping-shi and Huweiliao: straight from "projects". The other districts have a file, around/<area>-p.bin, since theirs may not be loaded
function dimTowers(){
 const parts=projects.flatMap((p,i)=>projectArea(i)==='pingshi'||projectArea(i)==='huwei'?p[4]:[])
 const mesh=new THREE.InstancedMesh(dimBox,dim.tower,parts.length),spot=new THREE.Object3D()
 parts.forEach((part,i)=>{
  spot.position.set(part[1],0,part[2])
  spot.scale.set(part[3],part[5],part[4])
  spot.rotation.y=-turned(part)
  spot.updateMatrix()
  mesh.setMatrixAt(i,spot.matrix)
 })
 return mesh
}
function dimPlain(key,data){
 const rows=[[],[]]
 for(let i=0;i<data.length;i+=6)rows[data[i+3]<0?1:0].push(i)
 return rows.filter(list=>list.length).map(list=>{
  const mesh=dimBoxes(key,data,dim.plain,list)
  mesh.userData.twice=data[list[0]+3]<0
  return mesh
 })
}
function dimBoxes(key,data,material,list=Array.from({length:data.length/6},(n,i)=>i*6)){
 const [cx,cz]=aroundAreas[key].mid,spot=new THREE.Object3D(),mesh=new THREE.InstancedMesh(dimBox,material,list.length)
 list.forEach((k,i)=>{
  spot.position.set(cx+data[k]/3,0,cz+data[k+1]/3)
  spot.scale.set(data[k+2]/10,data[k+4]/10,Math.abs(data[k+3])/10)
  spot.rotation.y=-data[k+5]/1000
  spot.updateMatrix()
  mesh.setMatrixAt(i,spot.matrix)
 })
 return mesh
}
// A name for each dim district, in the middle of the part of it that is in view; a click opens it
const dimNames={east:['東區','core','east'],west:['中西區','west'],north:['北區','north'],south:['南區','south'],coast:['安平區','coast'],annan:['安南區','annan'],yongkang:['永康區','yongkang'],rende:['仁德區','rende'],gueiren:['歸仁區','gueiren'],shanhua:['善化區','shanhua'],xinhua:['新化區','xinhua'],xinshi:['新市區','xinshi'],anding:['安定區','anding'],madou:['麻豆區','madou'],jiali:['佳里區','jiali'],xinying:['新營區','xinying'],guanmiao:['關廟區','guanmiao'],xigang:['西港區','xigang'],qigu:['七股區','qigu'],yanshui:['鹽水區','yanshui'],liuying:['柳營區','liuying'],xuejia:['學甲區','xuejia'],xiaying:['下營區','xiaying'],baihe:['白河區','baihe'],houbi:['後壁區','houbi'],jiangjun:['將軍區','jiangjun'],yujing:['玉井區','yujing']}
for(const [key,[name,...parts]] of Object.entries(dimNames)){
 const label=document.createElement('button')
 label.className='label region'
 label.textContent=name
 label.title='打開'+name
 label.hidden=true
 label.onclick=()=>openArea(key)
 districtPins.push({key,parts,label,center:new THREE.Vector3()})
}
const dimSpots={}
districtTags=()=>{
 const spot=new THREE.Vector3()
 return districtPins.filter(pin=>{
  let x=0,z=0,n=0
  for(const part of pin.parts)if(dim.groups[part]?.visible)for(const [a,b] of dimSpots[part]){
   spot.set(a,0,b).project(camera)
   if(spot.z<1&&Math.abs(spot.x)<.92&&spot.y>-.8&&spot.y<.75){
    x+=a
    z+=b
    n++
   }
  }
  if(n<4)return false
  pin.center.set(x/n,0,z/n)
  return true
 })
}
async function dimGround(key){
 const image=await new Promise((done,fail)=>{
  const picture=new Image()
  picture.onload=()=>done(picture)
  picture.onerror=fail
  picture.src='around/'+key+'.webp?v='+aroundVersion
 })
 const canvas=document.createElement('canvas')
 canvas.width=image.width
 canvas.height=image.height
 canvas.getContext('2d').drawImage(image,0,0,canvas.width,canvas.height)
 const map=new THREE.CanvasTexture(canvas)
 map.colorSpace=THREE.SRGBColorSpace
 map.anisotropy=8
 letGo(map,canvas)
 const [x0,z0,x1,z1]=aroundAreas[key].box
 const sheet=new THREE.Mesh(new THREE.PlaneGeometry(x1-x0,z1-z0),new THREE.MeshBasicMaterial({map,transparent:true,opacity:.4,depthWrite:false}))
 sheet.rotation.x=-Math.PI/2
 sheet.position.set((x0+x1)/2,key==='core'?-.8:-.5,(z0+z1)/2)
 sheet.renderOrder=-2
 return sheet
}
async function fetchAround(key){
 dim.state[key]='loading'
 try{
  const boxesOf=file=>fetch('around/'+file).then(r=>{
   if(!r.ok)throw new Error(r.status)
   return r.arrayBuffer()
  })
  const [sheet,data,named]=await Promise.all([dimGround(key),boxesOf(key+'.bin?v='+aroundVersion),districts[key]?boxesOf(key+'-p.bin?v='+districts[key].boxes):null])
  const group=new THREE.Group(),boxes=new Int16Array(data),[cx,cz]=aroundAreas[key].mid,every=Math.ceil(boxes.length/6/150)
  dimSpots[key]=[]
  for(let i=0;i<boxes.length/6;i+=every)dimSpots[key].push([cx+boxes[i*6]/3,cz+boxes[i*6+1]/3])
  dim.groups[key]=group
  group.add(sheet,named?dimBoxes(key,new Int16Array(named),dim.tower):dimTowers(),...dimPlain(key,boxes))
  for(const mesh of group.children)mesh.frustumCulled=!mesh.isInstancedMesh
  group.visible=false
  scene.add(group)
  dim.state[key]='ready'
 }catch{
  // Only the background is missing; it is tried again when another area is opened
  dim.state[key]=''
  return false
 }
 return true
}
let dimBusy=false
async function surround(){
 for(const [key,group] of Object.entries(early)){
  group.visible=partOf(key)
  for(const thing of group.children)if(group.visible)thing.userData.draw?.()
   else if(lite)thing.userData.drop?.()
 }
 const show=()=>{
  for(const [key,group] of Object.entries(dim.groups)){
   group.visible=!partOf(key)
   for(const mesh of group.children)if(mesh.userData.twice)mesh.visible=isWide(area)
  }
 }
 show()
 // Phones go without: it was drawn right before they closed the page
 if(lite)return
 // The open district comes first; the others follow one by one, nearest first
 if(dimBusy||wides[area]&&wides[area].state!=='ready')return
 dimBusy=true
 const missed=new Set()
 while(true){
  const [x,z]=areas[area].aim
  const next=Object.keys(aroundAreas).filter(key=>!dim.state[key]&&!missed.has(key)&&!partOf(key)).sort((a,b)=>Math.hypot(aroundAreas[a].mid[0]-x,aroundAreas[a].mid[1]-z)-Math.hypot(aroundAreas[b].mid[0]-x,aroundAreas[b].mid[1]-z))[0]
  if(!next)break
  if(!await fetchAround(next))missed.add(next)
  show()
  render()
  await new Promise(done=>setTimeout(done,30))
 }
 dimBusy=false
}
{
 const open=openWide
 openWide=()=>{
  open()
  surround()
 }
}
surround()
step('地圖已開')
