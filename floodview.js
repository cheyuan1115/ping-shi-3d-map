// Flood potential: the ground in the colour of the simulated depth for one of three amounts of rain. Buildings are not coloured:
// the simulation leaves them out, and one square of the map says nothing about one building. flood.js is fetched when it is needed.
(()=>{
 const button=document.querySelector('#flood'),panel=document.querySelector('#floodPanel'),key=document.querySelector('#floodKey')
 // The colours of the official map
 const tones=['#ffd37f','#ffb400','#ff6a13','#ff1f1f','#a30012'],depths=['0.3～0.5 公尺','0.5～1 公尺','1～2 公尺','2～3 公尺','3 公尺以上']
 const rains=['350','500','650']
 let rain='500',group=null,built=''
 const load=()=>addScript('flood.js?v=20270208a')
 const rowOf=(name,j)=>{
  const list=[]
  let at=0
  for(const [,letter,length] of (floodGrid.rain[name][j]||'').matchAll(/([A-F])([0-9a-z]+)/g)){
   const end=at+parseInt(length,36)
   list.push([letter.charCodeAt(0)-65,at,end])
   at=end
  }
  return list
 }
 const cell=(x,z)=>[Math.floor((x-floodGrid.x)/floodGrid.size),Math.floor((z-floodGrid.z)/floodGrid.size)]
 function depthAt(name,x,z){
  const [i,j]=cell(x,z)
  return rowOf(name,j).find(r=>i>=r[1]&&i<r[2])?.[0]||0
 }
 function deepest(name,x,z,reach){
  let most=0
  const [i0,j0]=cell(x-reach,z-reach),[i1,j1]=cell(x+reach,z+reach)
  for(let j=j0;j<=j1;j++)for(const [c,a,b] of rowOf(name,j))if(c>most&&b>i0&&a<=i1)for(let i=Math.max(a,i0);i<Math.min(b,i1+1);i++)
   if(Math.hypot(floodGrid.x+(i+.5)*floodGrid.size-x,floodGrid.z+(j+.5)*floodGrid.size-z)<=reach)most=c
  return most
 }
 const say=c=>c?'<i class="swatch" style="background:'+tones[c-1]+'"></i>'+depths[c-1]:'未達 0.3 公尺'
 function drop(){
  if(!group)return
  scene.remove(group)
  group.geometry.dispose()
  group.material.map.dispose()
  group.material.dispose()
  group=null
  built=''
 }
 function draw(){
  const now=[area,rain,wides[area]?.state].join()
  if(built===now)return
  drop()
  built=now
  const [cx,cz,least]=areas[area].tool,edge=wides[area]?.state==='ready'?wides[area].land().edge:null,r=wides[area]?9000:Math.max(1500,least)
  const xs=edge?edge.map(p=>p[0]):[cx-r,cx+r],zs=edge?edge.map(p=>p[1]):[cz-r,cz+r]
  const [i0,j0]=cell(Math.min(...xs)-1200,Math.min(...zs)-1200),[i1,j1]=cell(Math.max(...xs)+1200,Math.max(...zs)+1200),wide=i1-i0,high=j1-j0,data=new Uint8Array(wide*high*4)
  const colors=tones.map(t=>[1,3,5].map(k=>parseInt(t.slice(k,k+2),16)))
  for(let j=0;j<high;j++)for(const [c,a,b] of rowOf(rain,j0+j))if(c)for(let i=Math.max(0,a-i0);i<Math.min(wide,b-i0);i++)data.set([...colors[c-1],200],(j*wide+i)*4)
  const map=new THREE.DataTexture(data,wide,high),s=floodGrid.size,x0=floodGrid.x+i0*s,z0=floodGrid.z+j0*s,x1=x0+wide*s,z1=z0+high*s
  map.colorSpace=THREE.SRGBColorSpace
  map.needsUpdate=true
  const shape=new THREE.BufferGeometry()
  shape.setAttribute('position',new THREE.Float32BufferAttribute([x0,1,z0, x0,1,z1, x1,1,z1, x0,1,z0, x1,1,z1, x1,1,z0],3))
  shape.setAttribute('uv',new THREE.Float32BufferAttribute([0,0, 0,1, 1,1, 0,0, 1,1, 1,0],2))
  group=new THREE.Mesh(shape,new THREE.MeshBasicMaterial({map,transparent:true,depthWrite:false,fog:false}))
  group.renderOrder=1
  scene.add(group)
 }
 const on=()=>tool===tools.flood
 function pick(ray){
  const tower=ray.intersectObjects(targets(),false)[0],floor=ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0,1,0),0),new THREE.Vector3())
  if(!tower&&!floor)return
  selected=-1
  let x,z,name='這個地點'
  if(tower){
   const project=projects[tower.object.userData.index]
   name=project[0]+' 一帶'
   ;[x,z]=[1,2].map(k=>project[4].reduce((s,p)=>s+p[k],0)/project[4].length)
  }else [x,z]=[floor.x,floor.z]
  details.innerHTML='<button aria-label="關閉">×</button><b>'+name+'</b><table class="dense"><tr><th>一天下雨量</th><th>這個位置</th><th>100 公尺內最深</th></tr>'+
   rains.map(r=>'<tr><td>'+r+' 毫米</td><td>'+say(depthAt(r,x,z))+'</td><td>'+say(deepest(r,x,z,100))+'</td></tr>').join('')+'</table>'+
   '<small>電腦模擬的路面淹水深度，不是淹水紀錄，也不是預測。用的是 2010～2012 年地形與 2015 年 6 月以前的排水設施，之後的整地、滯洪池和下水道都沒算進去，也沒考慮建築物。不能用來判斷這棟會不會淹。</small>'
  openDetails()
 }
 tools.flood={button,panel,title:'淹水潛勢 · 點地面看模擬深度',paint(){
  if(!group)key.textContent='載入中…'
  load().then(()=>{
   if(!on())return
   key.innerHTML=tones.map((t,k)=>'<div>'+say(k+1)+'</div>').join('')
   draw()
   render()
  },()=>{key.textContent='資料載入失敗，請重新整理網頁。'})
 }}
 for(const b of panel.querySelectorAll('[data-rain]'))b.onclick=()=>{
  rain=b.dataset.rain
  for(const c of panel.querySelectorAll('[data-rain]'))c.setAttribute('aria-pressed',c===b)
  tools.flood.paint()
 }
 const leave=leaveSun
 leaveSun=()=>{
  drop()
  leave()
 }
 function openFlood(){
  enterTool(tools.flood)
  pickExtra=pick
 }
 button.onclick=()=>on()?switchLand(false):openFlood()
 const goArea=openArea
 openArea=next=>{
  if(!brought(next))return goArea(next)
  const stay=on()
  goArea(next)
  if(stay)openFlood()
 }
 globalThis.floodAt=depthAt
})()
