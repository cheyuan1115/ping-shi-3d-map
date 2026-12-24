// Approximate road centerlines in the local east/south coordinate system.
const blueSource='https://traffic.tainan.gov.tw/rto/StaticPage/ScheduleLine?page=1'
const greenSource='https://traffic.tainan.gov.tw/RTO/Announcement/bulletin?PageType=1&id=8d645169-d330-491c-8582-a6869cb6b17c&pageIndex=2'
const transitLines=[
 {id:'blue',color:0x38afff,deck:14,
  path:[[-134,-760],[-172,-379],[-240,251],[-285,708]],
  stops:[
   ['B04 · 平實',-179,-310,'中華東路一段與小東路口南側，鄰平實轉運站，規劃銜接綠線。',blueSource],
   ['B05 · 南紡',-247,323,'中華東路一段與平實路口南側，鄰南紡購物中心與浩瀚無極。',blueSource]
  ]},
 {id:'green',color:0x41e79a,deck:23,
  path:[[-714,-489],[-470,-408],[-172,-379],[0,-380],[365,-388],[685,-392]],
  stops:[['綠線 · 平實轉乘',-90,-379,'綠線修正方案沿小東路經過平實轉運站，往西連接臺南車站，往東延伸至台 39 線。站址與線形仍在規劃。',greenSource]]}
]
function buildTransit(){
 const stations=[]
 for(const line of transitLines){
  const group=new THREE.Group()
  scene.add(group)
  const paint=new THREE.MeshBasicMaterial({color:line.color})
  const piers=solid(0x8aabbc)
  const panel=solid(0xdcecf4)
  const glazing=solid(0x274968)
  const elevation=line.deck
  function piece(x,y,z,width,height,depth,angle,material){
   const mesh=new THREE.Mesh(cube,material)
   mesh.position.set(x,y+height/2,z)
   mesh.rotation.y=angle
   mesh.scale.set(width,height,depth)
   group.add(mesh)
  }
  for(let i=1;i<line.path.length;i++){
   const [a,b]=line.path[i-1]
   const [x,z]=line.path[i]
   const dx=x-a,dz=z-b
   const length=Math.hypot(dx,dz)
   const angle=Math.atan2(dx,dz)
   const midX=(a+x)/2,midZ=(b+z)/2
   piece(midX,elevation-1.3,midZ,1.15,1,length+.4,angle,piers)
   for(const offset of [-2.45,2.45]){
    const beamX=midX+offset*Math.cos(angle),beamZ=midZ-offset*Math.sin(angle)
    piece(beamX,elevation-2,beamZ,.92,3.2,length+.4,angle,panel)
    piece(beamX,elevation-.6,beamZ,1,.32,length+.4,angle,paint)
   }
   const count=Math.ceil(length/32)
   for(let j=0;j<count;j++){
    const t=(j+.5)/count
    const px=a+t*dx,pz=b+t*dz
    if(Math.abs(pz+379)<18 || Math.abs(pz-252)<13)continue
    piece(px,0,pz,2,elevation-2,2,angle,piers)
    piece(px,elevation-4,pz,7,2,2,angle,piers)
   }
  }
  for(const [name,x,z,copy,source] of line.stops){
   const angle=line.id==='blue'?-.105:Math.PI/2
   const station=new THREE.Group()
   station.position.set(x,elevation,z)
   station.rotation.y=angle
   group.add(station)
   function local(a,b,c,w,h,d,mat,roll=0){
    const part=new THREE.Mesh(cube,mat)
    part.scale.set(w,h,d)
    part.position.set(a,b,c)
    part.rotation.z=roll
    station.add(part)
   }
   const steel=solid(0x8ea1ac)
   const timber=solid(0xb38b67)
   const glass=new THREE.MeshLambertMaterial({color:0x88d4ef,transparent:true,opacity:.42})
   local(0,-2,0,19,1,78,panel)
   local(0,-3.7,0,15,2.4,53,glazing)
   local(0,-5,0,16,.4,54,panel)
   for(const sign of [-1,1]){
    local(sign*6.5,.35,0,5.5,3.5,76,timber)
    local(sign*6.5,2.15,0,5.6,.2,76,panel)
    local(sign*4,2.26,0,.26,.05,74,paint)
    local(sign*9,3.25,0,.13,2.2,75,glass)
    local(sign*9,4.4,0,.14,.14,76,steel)
    local(sign*5.85,8.85,0,10.3,.38,80,panel,-sign*.27)
    local(sign*10.8,7.48,0,.22,.36,80,paint)
    for(let j=-36;j<=36;j+=6){
     local(sign*8.6,4.9,j,.26,6,.32,steel)
     local(sign*7.4,6.55,j,.24,4.25,.31,steel,sign*.67)
     local(sign*5.85,8.56,j,10.3,.2,.25,steel,-sign*.27)
     local(0,9.94,j,2.1,.22,.3,steel)
     local(sign*4.15,4.8,j,1.1,.25,4.8,paint)
    }
   }
   local(0,10.12,0,1.9,.14,79,glass)
   for(const pos of [-30,-10,10,30]){
    local(0,-elevation/2-1,pos,2.6,elevation-2,2.6,piers)
    local(0,-5.55,pos,16,1,2.4,piers)
   }
   if(line.id==='blue'){
    // A static scale reference for the straddle monorail.
    for(const zCar of [0,11,22,33]){
     local(-2.45,3.1,zCar,2.76,2.86,10.7,panel)
     local(-2.45,3.55,zCar,2.82,1.18,10.74,glazing)
     local(-2.45,2.74,zCar,2.87,.28,10.77,paint)
     for(const gap of [-4,-2,0,2,4])local(-2.45,3.53,zCar+gap,2.84,1.21,.14,steel)
    }
    local(-2.45,3.42,38.44,2.54,1.94,.23,glazing)
    for(const side of [-1,1])local(-2.45+side*.87,2.77,38.6,.33,.22,.12,paint)
   }
   if(name.includes('B04')){
    local(16,-4.6,0,18,.5,5,panel)
    local(16,-3.25,0,18,2.3,4.9,glass)
    local(16,-2,0,18,.35,5.3,panel)
   }
   const label=document.createElement('button')
   label.className='label station'
   label.style.color=line.id==='blue'?'#83d7ff':'#86ffc6'
   label.textContent=name
   container.append(label)
   label.onclick=()=>{
    selected=-1
    list.value=''
    container.hidden=true
    document.querySelector('#names').textContent='顯示案名'
    details.hidden=false
    details.innerHTML='<button aria-label="關閉">×</button><b>'+name+'</b><p>'+copy+'</p><small>站名以鄰近地標標示。路線依道路中心示意，站體長寬、軌道高度及交會方式為模型假設。</small><p><a target="_blank" rel="noopener" href="'+source+'">臺南市交通局</a></p>' +
     (line.id==='blue'?'<p><a href="https://w3fs.tainan.gov.tw/Download.ashx?icon=..pdf&n=MTEzMDMxMiDluILmlL%2FmnIPorbAt5Lqk6YCa5bGALeiHuuWNl%2BW4guaNt%2BmBi%2BiXjee3muaOqOWLlemAsuW6puWPiuWxleacmy5wZGY%3D&u=LzAwMS9VcGxvYWQvMS9yZWxmaWxlLzIwODY2Lzg2MjQyODYvOTE4ZjRjMzAtZmQ2Yy00MjU4LTgyYmYtZGE3NmU2OTk5ZDA0LnBkZg%3D%3D#page=8" target="_blank" rel="noopener">交通局模擬圖 · 第 8 頁</a></p><small>雙坡屋頂、中央採光帶與側式月台依模擬圖重建，兩站共用概念外型。跨座式單軌列車為比例示意。</small>':'<small>綠線站體沿用藍線造型示意。</small>') 
    details.querySelector('button').onclick=()=>{details.hidden=true;container.hidden=false;document.querySelector('#names').textContent='隱藏案名';render()}
    controls.target.set(x+6,elevation+3,z+10)
    camera.position.set(x-22,elevation+14,z+85)
    controls.update()
   }
   stations.push({label,center:new THREE.Vector3(x,elevation+12,z),group})
  }
  const toggle=document.getElementById(line.id)
  toggle.onclick=()=>{
   group.visible=!group.visible
   toggle.setAttribute('aria-pressed',String(group.visible))
   render()
  }
 }
 return stations
}
