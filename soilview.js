// Soil liquefaction potential: ground and roofs in the colour of the class, and a line in the cards.
// soil.js is only fetched when it is needed. The city's own map comes first; the national map fills the districts that it leaves out.
(()=>{
 const button=document.querySelector('#soil'),panel=document.querySelector('#soilPanel'),key=document.querySelector('#soilKey')
 const tones=[0xff5a4d,0xffd23f,0x4fcf70],names=['高潛勢','中潛勢','低潛勢'],css=c=>'#'+c.toString(16).padStart(6,'0')
 const effects=['可能出現噴砂或顯著沉陷，地基影響中度至嚴重','地基影響輕微至中度','地基無影響或影響輕微']
 const caution='<small>區域性評估，不代表這棟建築不安全，也不能取代基地鑽探；基樁、地下室等設計都會影響結果。<a target="_blank" rel="noopener" href="https://www.liquid.net.tw/tainan/QA.aspx">市府說明</a></small>'
 let ready=null,group=null,built=''
 function load(){
  ready??=new Promise((done,fail)=>{
   const script=document.createElement('script')
   script.src='soil.js?v=20270130a'
   script.onload=()=>done()
   script.onerror=()=>{
    ready=null
    script.remove()
    fail(new Error('soil'))
   }
   document.head.append(script)
  })
  return ready
 }
 // Runs of one row as [class, first cell, end]
 function runs(row){
  const list=[]
  let at=0
  for(const [,letter,length] of (soilGrid.rows[row]||'').matchAll(/([A-G])([0-9a-z]+)/g)){
   const end=at+parseInt(length,36)
   list.push([letter.charCodeAt(0)-65,at,end])
   at=end
  }
  return list
 }
 const cell=(x,z)=>[Math.floor((x-soilGrid.x)/soilGrid.size),Math.floor((z-soilGrid.z)/soilGrid.size)]
 function classAt(x,z){
  const [i,j]=cell(x,z)
  return runs(j).find(r=>i>=r[1]&&i<r[2])?.[0]||0
 }
 // The classes at a place; near: another class starts within 30 m
 function about(points){
  const here=new Set(points.map(([x,z])=>classAt(x,z)).filter(Boolean)),round=new Set()
  for(const [x,z] of points)for(let k=0;k<8;k++)round.add(classAt(x+30*Math.cos(k*Math.PI/4),z+30*Math.sin(k*Math.PI/4)))
  const level=c=>(c-1)%3,found=[...new Set([...here].map(level))].sort()
  return {found,near:[...round].some(c=>c&&!found.includes(level(c))),national:[...here].some(c=>c>3)}
 }
 const chip=k=>'<i class="swatch" style="background:'+css(tones[k])+'"></i>'+names[k]
 function soilText(points){
  const {found,near,national}=about(points)
  if(!found.length)return '<p>這裡沒有公開的液化潛勢資料。</p>'
  return found.map(k=>'<p>'+chip(k)+'：'+effects[k]+'。</p>').join('')+(near?'<p>靠近分級界線，等級可能和鄰地不同。</p>':'')+
  '<small>'+(national?'地質調查及礦業管理中心 1/25,000 圖（2026 年 9 月）。市府沒有公開這一區較細的圖。':'臺南市政府土壤液化潛勢圖。')+'指震度 5 至 6 級時的情況。</small>'+caution
 }
 globalThis.soilAt=points=>load().then(()=>about(points).found.map(k=>names[k]))
 let count=0
 const schoolsBefore=schoolLine
 schoolLine=points=>{
  const id='soilLine'+ ++count,put=html=>{
   const place=document.getElementById(id)
   if(place)place.innerHTML=html
  }
  load().then(()=>setTimeout(()=>{
   const {found}=about(points)
   put('<summary><b class="lotname">土壤液化</b> '+(found.length?found.map(chip).join('、'):'無資料')+'</summary>'+soilText(points))
  }),()=>put('<summary>土壤液化</summary><p>資料載入失敗，請重新整理網頁。</p>'))
  return schoolsBefore(points)+'<details class="soilLine" id="'+id+'"><summary><b class="lotname">土壤液化</b> 載入中…</summary></details>'
 }
 function drop(){
  if(!group)return
  scene.remove(group)
  for(const mesh of group.children){
   mesh.geometry.dispose()
   mesh.material.dispose()
  }
  group=null
  built=''
 }
 // The open area with its surroundings, no more than 18 km wide
 function reach(){
  const wide=wides[area],[x,z,least]=areas[area].tool
  if(!wide||wide.state!=='ready'){
   const r=wide?9000:Math.max(1500,least)
   return [x-r,z-r,x+r,z+r]
  }
  const xs=wide.land().edge.map(p=>p[0]),zs=wide.land().edge.map(p=>p[1])
  return [Math.min(...xs)-1200,Math.min(...zs)-1200,Math.max(...xs)+1200,Math.max(...zs)+1200]
 }
 // One colour channel per class, so that smoothing between cells keeps the borders clean
 function picture([x0,z0,x1,z1]){
  const step=Math.max(1,Math.ceil(Math.max(x1-x0,z1-z0)/soilGrid.size/2000)),size=soilGrid.size*step
  const [i0,j0]=cell(x0,z0),wide=Math.ceil((x1-x0)/size),high=Math.ceil((z1-z0)/size),data=new Uint8Array(wide*high*4)
  for(let j=0;j<high;j++)for(const [c,from,to] of runs(j0+j*step)){
   if(!c)continue
   const last=Math.min(wide,Math.ceil((to-i0)/step))
   for(let i=Math.max(0,Math.ceil((from-i0)/step));i<last;i++)data[(j*wide+i)*4+(c-1)%3]=255
  }
  const texture=new THREE.DataTexture(data,wide,high)
  texture.magFilter=texture.minFilter=THREE.LinearFilter
  texture.needsUpdate=true
  return {texture,box:new THREE.Vector4(soilGrid.x+i0*soilGrid.size,soilGrid.z+j0*soilGrid.size,wide*size,high*size)}
 }
 function paintOn({texture,box},opacity){
  const material=new THREE.MeshBasicMaterial({transparent:opacity<1,opacity,depthWrite:opacity===1,fog:false})
  material.onBeforeCompile=shader=>{
   Object.assign(shader.uniforms,{soil:{value:texture},soilBox:{value:box},soilTones:{value:tones.map(c=>new THREE.Color(c))}})
   shader.vertexShader='uniform vec4 soilBox;varying vec2 vSoil;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvSoil=(position.xz-soilBox.xy)/soilBox.zw;')
   shader.fragmentShader='uniform sampler2D soil;uniform vec3 soilTones[3];varying vec2 vSoil;\n'+shader.fragmentShader.replace('#include <color_fragment>','vec3 s=texture2D(soil,vSoil).rgb;float most=max(s.r,max(s.g,s.b));if(vSoil.x<0.||vSoil.y<0.||vSoil.x>1.||vSoil.y>1.||most<.34)discard;diffuseColor.rgb=s.r>=most?soilTones[0]:s.g>=most?soilTones[1]:soilTones[2];')
  }
  return material
 }
 function draw(){
  const now=[area,wides[area]?.state].join()
  if(built===now)return
  drop()
  built=now
  group=new THREE.Group()
  const box=reach(),[x0,z0,x1,z1]=box,view=picture(box),roofs=[]
  const cap=(points,y)=>{
   const flat=points.map(([x,z])=>new THREE.Vector2(x,-z))
   for(const face of THREE.ShapeUtils.triangulateShape(flat,[])){
    const [p,q,r]=face.map(i=>flat[i]),up=(q.x-p.x)*(r.y-p.y)-(r.x-p.x)*(q.y-p.y)>0
    for(const v of up?[p,q,r]:[p,r,q])roofs.push(v.x,y,-v.y)
   }
  }
  for(const [height,points] of isWide(area)?wideShapes():[...district.buildings,...greyBuildings.filter(b=>{
   const [x,z]=b[1][0]
   return x>x0&&x<x1&&z>z0&&z<z1
  })])cap(points,height+.35)
  projects.forEach((project,i)=>{
   if(!shows(projectArea(i))||!projectMeshes[i][0].visible)return
   for(const part of project[4])cap([[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>partPoint(part,u*(part[3]/2+.3),v*(part[4]/2+.3))),part[5]+.4)
  })
  const ground=[x0,1,z0, x0,1,z1, x1,1,z1, x0,1,z0, x1,1,z1, x1,1,z0]
  for(const [list,opacity] of [[ground,.7],[roofs,1]]){
   const geometry=new THREE.BufferGeometry()
   geometry.setAttribute('position',new THREE.Float32BufferAttribute(list,3))
   const mesh=new THREE.Mesh(geometry,paintOn(view,opacity))
   mesh.renderOrder=opacity<1?1:0
   group.add(mesh)
  }
  group.children[0].material.addEventListener('dispose',()=>view.texture.dispose())
  scene.add(group)
 }
 const on=()=>tool===tools.soil
 function pick(ray){
  const tower=ray.intersectObjects(targets(),false)[0]
  const walls=isWide(area)?wides[area].group.children.filter(m=>m.isMesh&&m.userData.land):blockTargets()
  const mass=ray.intersectObjects(walls,false).find(h=>h.point.y>1)
  const floor=ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0,1,0),0),new THREE.Vector3())
  const best=tower&&(!mass||tower.distance<mass.distance+15)?tower:mass
  if(!best&&!floor)return
  selected=-1
  let points,name='這個地點'
  if(best===tower&&tower){
   const project=projects[tower.object.userData.index]
   points=project[4].map(part=>[part[1],part[2]])
   name=project[0]
  }else{
   const p=best?best.point:floor
   points=[[p.x+(best?ray.ray.direction.x*.5:0),p.z+(best?ray.ray.direction.z*.5:0)]]
   if(best)name='這棟建物'
  }
  details.innerHTML='<button aria-label="關閉">×</button><b>'+name+'</b>'+soilText(points)
  openDetails()
 }
 tools.soil={button,panel,title:'土壤液化潛勢 · 點建物或地面看等級',paint(){
  if(!group)key.textContent='載入中…'
  load().then(()=>{
   if(!on())return
   key.innerHTML=tones.map((c,k)=>'<div>'+chip(k)+'</div>').join('')
   draw()
   render()
  },()=>{key.textContent='資料載入失敗，請重新整理網頁。'})
 }}
 const leave=leaveSun
 leaveSun=()=>{
  drop()
  leave()
 }
 function openSoil(){
  enterTool(tools.soil)
  pickExtra=pick
 }
 button.onclick=()=>on()?switchLand(false):openSoil()
 // Another district keeps this view
 const goArea=openArea
 openArea=next=>{
  if(!brought(next))return goArea(next)
  const stay=on()
  goArea(next)
  if(stay)openSoil()
 }
})()
