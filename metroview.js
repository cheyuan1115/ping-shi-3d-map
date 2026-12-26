// The metro in the scene: viaducts and stations seen from near, coloured lines and dots seen from afar, and the panel with the dates.
const metroGroup=new THREE.Group()
const metroOf={}
scene.add(metroGroup)
{
 const tint=(hex,k)=>new THREE.Color(hex).multiplyScalar(k)
 // Boxes are collected first, then drawn as one mesh per line
 function solidMesh(boxes,material){
  const geometry=new THREE.BufferGeometry(),n=cube.attributes.position.count
  const position=new Float32Array(boxes.length*n*3),normal=new Float32Array(position.length),color=new Float32Array(position.length)
  const index=[],place=new THREE.Matrix4(),turn=new THREE.Matrix3(),v=new THREE.Vector3(),from=cube.attributes.position,up=cube.attributes.normal
  boxes.forEach(([matrix,paint],b)=>{
   place.copy(matrix)
   turn.getNormalMatrix(place)
   for(let i=0;i<n;i++){
    const k=(b*n+i)*3
    v.fromBufferAttribute(from,i).applyMatrix4(place).toArray(position,k)
    v.fromBufferAttribute(up,i).applyMatrix3(turn).normalize().toArray(normal,k)
    paint.toArray(color,k)
   }
   for(const i of cube.index.array)index.push(b*n+i)
  })
  geometry.setAttribute('position',new THREE.BufferAttribute(position,3))
  geometry.setAttribute('normal',new THREE.BufferAttribute(normal,3))
  geometry.setAttribute('color',new THREE.BufferAttribute(color,3))
  geometry.setIndex(index)
  return new THREE.Mesh(geometry,material)
 }
 const painted=new THREE.MeshLambertMaterial({vertexColors:true})
 const glassy=new THREE.MeshLambertMaterial({vertexColors:true,transparent:true,opacity:.42})
 const tones=Object.fromEntries(Object.entries({pier:0x8aabbc,panel:0xdcecf4,glazing:0x274968,steel:0x8ea1ac,timber:0xb38b67,glass:0x88d4ef}).map(([k,c])=>[k,new THREE.Color(c)]))
 const at=(x,y,z,w,h,d,angle,roll=0)=>new THREE.Matrix4().makeTranslation(x,y,z).multiply(new THREE.Matrix4().makeRotationY(angle)).multiply(new THREE.Matrix4().makeRotationZ(roll)).multiply(new THREE.Matrix4().makeScale(w,h,d))
 function viaduct(points,deck,paint,out){
  let left=16
  for(let i=1;i<points.length;i++){
   const [a,b]=points[i-1],[x,z]=points[i],dx=x-a,dz=z-b,long=Math.hypot(dx,dz)
   if(!long)continue
   const angle=Math.atan2(dx,dz),mx=(a+x)/2,mz=(b+z)/2
   out.push([at(mx,deck-.8,mz,1.15,1,long+.4,angle),tones.pier])
   for(const side of [-2.45,2.45]){
    const u=mx+side*Math.cos(angle),v=mz-side*Math.sin(angle)
    out.push([at(u,deck-.4,v,.92,3.2,long+.4,angle),tones.panel],[at(u,deck-.44,v,1,.32,long+.4,angle),paint])
   }
   for(;left<long;left+=32){
    const u=a+left/long*dx,v=b+left/long*dz
    out.push([at(u,(deck-2)/2,v,2,deck-2,2,angle),tones.pier],[at(u,deck-3,v,7,2,2,angle),tones.pier])
   }
   left-=long
  }
 }
 // The concept drawing of the blue line is used for every elevated station
 function station(x,z,angle,deck,paint,out,glass){
  const base=new THREE.Matrix4().makeTranslation(x,deck,z).multiply(new THREE.Matrix4().makeRotationY(angle))
  const local=(a,b,c,w,h,d,tone,roll)=>(tone===tones.glass?glass:out).push([base.clone().multiply(at(a,b,c,w,h,d,0,roll)),tone])
  local(0,-2,0,19,1,78,tones.panel)
  local(0,-3.7,0,15,2.4,53,tones.glazing)
  local(0,-5,0,16,.4,54,tones.panel)
  for(const s of [-1,1]){
   local(s*6.5,.35,0,5.5,3.5,76,tones.timber)
   local(s*6.5,2.15,0,5.6,.2,76,tones.panel)
   local(s*4,2.26,0,.26,.05,74,paint)
   local(s*9,3.25,0,.13,2.2,75,tones.glass)
   local(s*9,4.4,0,.14,.14,76,tones.steel)
   local(s*5.85,8.85,0,10.3,.38,80,tones.panel,-s*.27)
   local(s*10.8,7.48,0,.22,.36,80,paint)
   for(let j=-36;j<=36;j+=12){
    local(s*8.6,4.9,j,.26,6,.32,tones.steel)
    local(s*7.4,6.55,j,.24,4.25,.31,tones.steel,s*.67)
    local(s*4.15,4.8,j,1.1,.25,4.8,paint)
   }
  }
  local(0,10.12,0,1.9,.14,79,tones.glass)
  for(const k of [-30,-10,10,30]){
   local(0,-deck/2-1,k,2.6,deck-2,2.6,tones.pier)
   local(0,-5.55,k,16,1,2.4,tones.pier)
  }
 }
 // A band of constant width on the screen
 const bands=[],scale={value:4},ratio={value:Math.min(devicePixelRatio,2)}
 function band(points,y,color,gap){
  const position=[],side=[],along=[],index=[]
  let far=0
  points.forEach(([x,z],i)=>{
   const p=points[Math.max(0,i-1)],q=points[Math.min(points.length-1,i+1)]
   const a=Math.atan2(z-p[1],x-p[0]),b=Math.atan2(q[1]-z,q[0]-x)
   const u=i?a:b,v=i<points.length-1?b:a,middle=Math.atan2(Math.sin(u)+Math.sin(v),Math.cos(u)+Math.cos(v)),long=1/Math.max(.5,Math.cos((u-v)/2))
   if(i)far+=Math.hypot(x-p[0],z-p[1])
   for(const s of [-1,1]){
    position.push(x,y,z)
    side.push(-Math.sin(middle)*s*long,Math.cos(middle)*s*long)
    along.push(far)
   }
   if(i)index.push(i*2-2,i*2-1,i*2,i*2-1,i*2+1,i*2)
  })
  const geometry=new THREE.BufferGeometry()
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(position,3))
  geometry.setAttribute('side',new THREE.Float32BufferAttribute(side,2))
  geometry.setAttribute('along',new THREE.Float32BufferAttribute(along,1))
  geometry.setIndex(index)
  const mesh=new THREE.Mesh(geometry,new THREE.ShaderMaterial({
   uniforms:{color:{value:new THREE.Color(color)},scale,gap:{value:gap}},side:THREE.DoubleSide,transparent:true,depthWrite:false,
   vertexShader:'attribute vec2 side;attribute float along;uniform float scale;varying float run;void main(){run=along;gl_Position=projectionMatrix*viewMatrix*vec4(position+vec3(side.x,0.,side.y)*scale,1.);}',
   fragmentShader:'uniform vec3 color;uniform float gap,scale;varying float run;void main(){if(gap>0.&&fract(run/(gap*scale))>.62)discard;gl_FragColor=vec4(color,.95);\n#include <colorspace_fragment>\n}'
  }))
  mesh.renderOrder=3
  mesh.frustumCulled=false
  bands.push(mesh)
  return mesh
 }
 function dots(line){
  const geometry=new THREE.BufferGeometry()
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(line.stops.flatMap(([,,x,z])=>[x,line.deck+14,z]),3))
  const points=new THREE.Points(geometry,new THREE.ShaderMaterial({
   uniforms:{color:{value:new THREE.Color(line.color)},ratio},transparent:true,depthTest:false,
   vertexShader:'uniform float ratio;void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_PointSize=13.*ratio;}',
   fragmentShader:'uniform vec3 color;void main(){float r=length(gl_PointCoord-.5)*2.;if(r>1.)discard;gl_FragColor=vec4(r>.62?color:vec3(1.),1.);\n#include <colorspace_fragment>\n}'
  }))
  points.renderOrder=4
  points.frustumCulled=false
  return points
 }
 // Direction of the track at a station
 function heading(line,x,z){
  let best=[Infinity,0]
  for(const [,points] of line.paths)for(let i=1;i<points.length;i++){
   const [a,b]=points[i-1],[c,d]=points[i],long=(c-a)**2+(d-b)**2,t=long?Math.max(0,Math.min(1,((x-a)*(c-a)+(z-b)*(d-b))/long)):0,off=Math.hypot(a+t*(c-a)-x,b+t*(d-b)-z)
   if(off<best[0])best=[off,Math.atan2(c-a,d-b)]
  }
  return best[1]
 }
 const under=line=>new Set(line.stops.filter(([,,x,z])=>{
  let best=[Infinity,'']
  for(const [kind,points] of line.paths)for(const p of points){
   const off=Math.hypot(p[0]-x,p[1]-z)
   if(off<best[0])best=[off,kind]
  }
  return best[1]==='down'
 }).map(s=>s[0]))
 for(const line of transitLines){
  const group=new THREE.Group(),near=new THREE.Group(),far=new THREE.Group(),out=[],glass=[],paint=new THREE.Color(line.color)
  line.under=under(line)
  for(const [kind,points] of line.paths){
   if(kind==='up'){
    viaduct(points,line.deck,paint,out)
    far.add(band(points,line.deck+3,line.color,0))
   }else group.add(band(points,3,line.color,kind==='down'?9:14))
  }
  for(const [code,,x,z] of line.stops)if(!line.under.has(code))station(x,z,heading(line,x,z),line.deck,paint,out,glass)
  if(out.length)near.add(solidMesh(out,painted),solidMesh(glass,glassy))
  if(line.stops.length)far.add(dots(line))
  group.add(near,far)
  metroGroup.add(group)
  metroOf[line.id]={line,group,near,far}
 }
 fitMetro=distance=>{
  scale.value=Math.max(2.2,distance*(metroOpen()?.0019:.0015))
  for(const band of bands)band.material.depthTest=!metroOpen()
  for(const {near,far} of Object.values(metroOf)){
   near.visible=distance<6000
   far.visible=distance>650
  }
 }
}
metroOpen=()=>tool!==null&&tool===tools.metro
const shownYear=line=>line.start+'動工，'+line.end+'完工'
function metroFacts(line){
 return '<table><tr><th>路線</th><td>'+line.route+'</td></tr><tr><th>規模</th><td>'+line.size+'</td></tr><tr><th>現況</th><td>'+line.stage+'</td></tr><tr><th>預計動工</th><td>'+line.start+'</td></tr><tr><th>預計完工</th><td>'+line.end+'</td></tr></table><p>'+line.note+'</p>'
}
const metroLinks=line=>'<p>'+line.links.map(([name,url])=>'<a target="_blank" rel="noopener" href="'+url+'">'+name+'</a>').join('　')+'</p><small>查核日：'+transitChecked+'。路線、站名與時程都可能再變。</small>'
function openMetroCard(title,body){
 details.innerHTML='<button aria-label="關閉">×</button><b>'+title+'</b>'+body
 details.hidden=false
 details.scrollTop=0
 details.querySelector('button').onclick=()=>{details.hidden=true;render()}
}
const lineDot=line=>'<i class="swatch" style="background:'+line.color+'"></i>'
function aimAt(points,margin=1.25){
 const xs=points.map(p=>p[0]),zs=points.map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs)
 const high=(z1-z0)*margin/.62,wide=(x1-x0)*margin/.62/camera.aspect,distance=Math.max(high*(innerWidth<720?1.7:1),wide,1500)
 controls.maxDistance=70000
 // The panel covers the left part of a wide screen and the lower part of a phone
 const shift=innerWidth>900?-distance*.1:0,down=innerWidth<720?distance*.13:0
 controls.target.set((x0+x1)/2+shift,0,(z0+z1)/2+down)
 camera.position.set((x0+x1)/2+shift,distance*.97,(z0+z1)/2+down+distance*.22)
 controls.update()
}
function showLine(id){
 const {line,group}=metroOf[id]
 if(!metroOpen())openMetro()
 group.visible=true
 listMetro()
 aimAt(line.paths.flatMap(p=>p[1]))
 openMetroCard(lineDot(line)+line.name,metroFacts(line)+metroLinks(line))
 render()
}
function showStop(id,code){
 const {line,group}=metroOf[id],[,name,x,z,home,place]=line.stops.find(s=>s[0]===code),deep=line.under.has(code)
 if(home&&!brought(home))return fetchFirst(home,()=>showStop(id,code))
 // Inside a finished district the station is shown among its buildings
 if(home&&!shows(home))setArea(home)
 if(!home&&!metroOpen())openMetro()
 else if(home&&(metroOpen()||landMode||facilityMode||useMode||sunMode||tool))switchLand(false)
 selected=-1
 group.visible=true
 const height=deep?4:line.deck,distance=home?420:700
 controls.target.set(x,height,z)
 camera.position.set(x-distance*.55,height+distance*.5,z+distance*.65)
 openMetroCard(lineDot(line)+code+' '+name,'<p>'+line.name+'・'+(deep?'地下站':'高架站')+'。'+place+'。</p>'+metroFacts(line)+'<p>'+line.place+'站體外形依藍線概念圖，為示意。</p>'+metroLinks(line))
 controls.update()
 render()
}
const metroList=document.querySelector('#metroList')
function listMetro(){
 metroList.textContent=''
 for(const {line,group} of Object.values(metroOf)){
  const row=document.createElement('div'),open=document.createElement('button'),eye=document.createElement('input')
  row.className='metroLine'
  open.innerHTML='<span>'+lineDot(line)+'<b>'+line.name+'</b><small>'+line.route+'</small><small>'+line.stage+'</small><small class="when">動工：'+line.start+'<br>完工：'+line.end+'</small></span>'
  open.onclick=()=>showLine(line.id)
  eye.type='checkbox'
  eye.checked=group.visible
  eye.setAttribute('aria-label','顯示'+line.name)
  eye.onchange=()=>{
   group.visible=eye.checked
   render()
  }
  row.append(eye,open)
  metroList.append(row)
 }
}
// Main roads give the overview its orientation; they are only drawn while the panel is open
const metroRoads=(()=>{
 const points=[]
 for(const road of transitRoads)for(let i=2;i<road.length;i+=2)points.push(road[i-2]*10,1,road[i-1]*10,road[i]*10,1,road[i+1]*10)
 const geometry=new THREE.BufferGeometry()
 geometry.setAttribute('position',new THREE.Float32BufferAttribute(points,3))
 const lines=new THREE.LineSegments(geometry,new THREE.LineBasicMaterial({color:0x5d7c96,fog:false}))
 lines.visible=false
 scene.add(lines)
 return lines
})()
const short={blue:'2027 底起動工',blue2:'目標 2028 動工',orange:'最快 15 年後'}
// Labels: one per line with its dates, one per station, and district names for the overview
for(const line of transitLines){
 const tag=document.createElement('button')
 tag.className='label metroTag'
 tag.style.setProperty('--line',line.color)
 tag.textContent=line.name+'｜'+(innerWidth<720?short[line.id]||'時程未定':line.tag)
 tag.onclick=()=>showLine(line.id)
 const spot={blue:[-1000,-2480],blue2:[7860,3573],green:[-8000,350],red:[-1570,6900],dgreen:[5390,-6900],yellow:[-5100,-6300],orange:[1200,-20890]}[line.id]
 metroPins.push({label:tag,tag:true,line:line.id,group:metroOf[line.id].group,center:new THREE.Vector3(spot[0],line.deck+10,spot[1])})
}
// Inside a district each line is named once, between two of its stations there
for(const line of transitLines)for(const home of new Set(line.stops.map(s=>s[4]).filter(Boolean))){
 const [a,b=a]=line.stops.filter(s=>s[4]===home),tag=document.createElement('button')
 tag.className='label metroTag'
 tag.style.setProperty('--line',line.color)
 tag.textContent='捷運'+line.name+'｜'+(innerWidth<720?short[line.id]||'時程未定':line.tag)
 tag.onclick=()=>showLine(line.id)
 metroPins.push({label:tag,tag:true,area:home,line:line.id,group:metroOf[line.id].group,center:new THREE.Vector3((a[2]+b[2])/2,line.deck+10,(a[3]+b[3])/2)})
}
for(const line of transitLines)line.stops.forEach(([code,name,x,z,home])=>{
 const label=document.createElement('button')
 label.className='label station'
 label.style.color=line.color
 label.textContent=code+' '+name
 label.onclick=()=>showStop(line.id,code)
 const main=/^(B01|B04|B08|B10|BH01|BK08|BH06|G01|G10|G19|R01|R06|DG11|DG16|DG21)$/.test(code)
 metroPins.push({label,main,stop:true,area:home,group:metroOf[line.id].group,center:new THREE.Vector3(x,line.under.has(code)?8:line.deck+12,z)})
})
for(const [name,x,z] of [['中西區',-3300,1000],['東區',-1250,1000],['北區',-3700,-2000],['南區',-4900,3700],['安平區',-8200,-200],['安南區',-7000,-6000],['永康區',2100,-3400],['仁德區',500,4200],['歸仁區',6200,1300],['關廟區',10000,4800],['新化區',7700,-4700],['新市區',7000,-9200],['安定區',1500,-11500],['善化區',8300,-14300],['麻豆區',1200,-19700],['佳里區',-6700,-18000]]){
 const label=document.createElement('span')
 label.className='label place'
 label.textContent=name
 metroPins.push({label,place:true,center:new THREE.Vector3(x,0,z)})
}
for(const pin of metroPins)pin.label.hidden=true
{
 const pick=(ray)=>{
  const limit=controls.getDistance()*.011
  let best=[limit,null]
  for(const line of transitLines)if(metroOf[line.id].group.visible)for(const [code,,x,z] of line.stops){
   const off=ray.ray.distanceToPoint(new THREE.Vector3(x,line.deck+8,z))
   if(off<best[0])best=[off,()=>showStop(line.id,code)]
  }
  if(!best[1]){
   const p=ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0,1,0),0),new THREE.Vector3())
   if(p)for(const line of transitLines)if(metroOf[line.id].group.visible)for(const [,points] of line.paths)for(let i=1;i<points.length;i++){
    const [a,b]=points[i-1],[c,d]=points[i],long=(c-a)**2+(d-b)**2,t=long?Math.max(0,Math.min(1,((p.x-a)*(c-a)+(p.z-b)*(d-b))/long)):0,off=Math.hypot(a+t*(c-a)-p.x,b+t*(d-b)-p.z)
    if(off<best[0])best=[off,()=>showLine(line.id)]
   }
  }
  best[1]?.()
 }
 tools.metro={button:document.querySelector('#metro'),panel:document.querySelector('#metroPanel'),paint:()=>{},title:'台南捷運路網 · 點路線或車站看時程'}
 const leave=leaveSun
 let mist=null
 leaveSun=()=>{
  if(mist!==null){
   scene.fog.density=mist
   mist=null
   metroRoads.visible=false
  }
  leave()
 }
 openMetro=()=>{
  enterTool(tools.metro)
  pickExtra=pick
  mist=scene.fog.density
  scene.fog.density=.000004
  metroRoads.visible=true
  listMetro()
  aimAt([...transitLines.filter(l=>l.id!=='orange').flatMap(l=>l.paths.flatMap(p=>p[1]))])
  render()
 }
 tools.metro.button.onclick=()=>metroOpen()?switchLand(false):openMetro()
}
document.querySelector('#metroAll').onclick=()=>{
 for(const {group} of Object.values(metroOf))group.visible=true
 openMetro()
}
for(const line of transitLines)if(line.stops.length){
 const group=document.createElement('optgroup')
 group.label='捷運'+line.name
 for(const [code,name] of line.stops)group.append(new Option(code+' '+name,'metro/'+line.id+'/'+code))
 list.append(group)
}
{
 const before=list.onchange
 list.onchange=()=>list.value.startsWith('metro/')?showStop(...list.value.split('/').slice(1)):before()
 const go=()=>{
  const view=location.hash.slice(1),line=transitLines.find(l=>l.stops.some(s=>s[0]===view))
  if(view==='metro')openMetro()
  else if(line)showStop(line.id,view)
 }
 window.addEventListener('hashchange',go)
 go()
}
render()
