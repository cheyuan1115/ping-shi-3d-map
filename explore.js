// Completion year and the wording shown for it. A null year means no published date was found.
const schedule={
 '平實轉運站':[2027,'停工中。原訂 2026 年 6 月底，交通局曾估 2027 年'],
 '國城寳實':[2032,'預計 2032 年第 2 季（591 建案資料）'],
 '宜居後甲・R10 公宅':[2029,'預計 2029 年（市府）'],
 '平實薈・厚森':[2031,'預計 2031 年 12 月（591 建案資料）'],
 '和宜世界巨星':[2024,'2024 年 1 月已完工（實價登錄登載）'],
 '浩瀚無極':[2028,'結構體已達 28 樓，預計 2028 年上半年完工（591 建案資料）'],
 '平實安居 A':[2028,'預計 2028 年（住都中心）'],
 '平實安居 B':[2029,'預計 2029 年（住都中心）'],
 '平實安居 C':[2029,'預計 2029 年（住都中心）'],
 '平實安居 D':[2029,'預計 2029 年（住都中心）'],
 '艾美新時代':[2027,'預計 2027 年下半年'],
 '清景麟夢公園':[2027,'預計 2027 年 6 月（591 建案資料）']
}
const due=i=>schedule[projects[i][0]]||[null,'尚未查到公開日期']
const yearInput=document.querySelector('#year')
const yearText=document.querySelector('#yearText')
let refreshMode=()=>{}
const standing=i=>Number(yearInput.value)>2032||(due(i)[0]||9999)<=Number(yearInput.value)
function setYear(year){
 yearInput.value=year
 yearText.textContent=year>2032?'全部建案':year+' 年底'
 projectMeshes.forEach((list,i)=>{for(const mesh of list)mesh.visible=standing(i)})
 heights=null
 blockers=null
 heatDate=''
 if(selected>=0&&!standing(selected)){
  selected=-1
  list.value=''
  details.hidden=true
 }
 renderer.shadowMap.needsUpdate=true
 if(sunMode){
  details.hidden=true
  updateSun()
 }
 refreshMode()
 render()
}
let yearTimer=0
yearInput.oninput=()=>{
 const year=Number(yearInput.value)
 yearText.textContent=year>2032?'全部建案':year+' 年底'
 clearTimeout(yearTimer)
 yearTimer=setTimeout(()=>setYear(year),120)
}
const baseFocus=focusProject
focusProject=i=>{
 if(i>=0&&!standing(i))setYear(2033)
 baseFocus(i)
 if(i<0)return
 const stats=priceStats(projects[i][0])
 details.querySelector('p').insertAdjacentHTML('afterend','<p><b class="lotname">完工</b> '+due(i)[1]+(stats?'<br><b class="lotname">實價</b> '+stats.count+' 筆，中位數每坪 '+stats.median.toFixed(1)+' 萬元':'')+'</p>')
}

// Registered prices
const middle=a=>{
 const s=[...a].sort((x,y)=>x-y),n=s.length
 return n%2?s[n>>1]:(s[n/2-1]+s[n/2])/2
}
function priceStats(name,building='',low=0,high=99){
 const rows=(sales[name]||[]).filter(r=>(!building||r[0]===building)&&r[1]>=low&&r[1]<=high)
 if(!rows.length)return null
 const units=rows.map(r=>r[3])
 return {rows,count:rows.length,median:middle(units),min:Math.min(...units),max:Math.max(...units)}
}
// Only these model towers carry the same letters as the registered sales.
const towerOf=(name,part)=>name==='國城寳實'?part[0]:''
const PRICE=[25,70]
const grey=[92,108,122]
function paintSkins(color,roofs){
 if(!skins.length)buildSkins()
 heatDate=''
 for(const skin of skins){
  const on=standing(skin.index)&&(roofs||!skin.normal[1])
  skin.mesh.visible=on
  if(!on)continue
  const g=skin.canvas.getContext('2d'),image=g.createImageData(skin.cols,skin.rows)
  for(let j=0;j<skin.rows;j++)for(let i=0;i<skin.cols;i++)image.data.set([...color(skin,i,j),255],((skin.rows-1-j)*skin.cols+i)*4)
  g.putImageData(image,0,0)
  skin.map.needsUpdate=true
 }
}
function paintPrices(){
 const cache=new Map()
 paintSkins((skin,i,j)=>{
  const name=projects[skin.index][0],tower=towerOf(name,skin.part),key=name+tower+j
  if(!cache.has(key)){
   const s=priceStats(name,tower,j+1,j+1)
   cache.set(key,s?heatColor((s.median-PRICE[0])/(PRICE[1]-PRICE[0])):grey)
  }
  return cache.get(key)
 },false)
}
const month=m=>Math.floor(m/100)+'/'+String(m%100).padStart(2,'0')
function showPrice(i,part,floor){
 const name=projects[i][0],tower=part?towerOf(name,part):'',s=priceStats(name,tower)
 selected=-1
 let html='<button aria-label="關閉">×</button><b>'+name+(tower?' '+tower+' 棟':'')+'</b>'
 if(!s)html+='<p>官方資料沒有這棟的住宅成交登錄。'+(/安居|公宅/.test(name+(part?part[0]:''))?'社會住宅只租不售。':'')+'</p><p>完工：'+due(i)[1]+'</p>'
 else{
  const top=part?part[6]:Math.max(...projects[i][4].map(p=>p[6])),a=Math.round(top/3),b=Math.round(top*2/3)
  const line=(label,x)=>'<tr><td>'+label+'</td><td>'+(x?x.count:0)+'</td><td>'+(x?x.median.toFixed(1):'－')+'</td></tr>'
  const quarters=[...new Set(s.rows.map(r=>Math.floor(r[2]/100)+' Q'+Math.ceil(r[2]%100/3)))].slice(-6)
  const at=floor?priceStats(name,tower,floor,floor):null
  html+='<p>每坪中位數 <b>'+s.median.toFixed(1)+' 萬元</b><br>'+s.min.toFixed(1)+' 至 '+s.max.toFixed(1)+' 萬元，共 '+s.count+' 筆（'+month(s.rows[0][2])+' 至 '+month(s.rows[s.count-1][2])+'）</p>'+
  (floor?'<p>'+floor+' 樓：'+(at?at.count+' 筆，中位數 '+at.median.toFixed(1)+' 萬元':'沒有登錄')+'</p>':'')+
  '<table><tr><th>樓層</th><th>筆數</th><th>萬元／坪</th></tr>'+line('2 至 '+a+' 樓',priceStats(name,tower,2,a))+line(a+1+' 至 '+b+' 樓',priceStats(name,tower,a+1,b))+line(b+1+' 樓以上',priceStats(name,tower,b+1))+'</table>'+
  '<table><tr><th>成交季</th><th>筆數</th><th>萬元／坪</th></tr>'+quarters.map(q=>{
   const rows=s.rows.filter(r=>Math.floor(r[2]/100)+' Q'+Math.ceil(r[2]%100/3)===q)
   return line(q,{count:rows.length,median:middle(rows.map(r=>r[3]))})
  }).join('')+'</table>'+
  '<table><tr><th>最近成交</th><th>樓</th><th>坪</th><th>總價萬</th></tr>'+s.rows.slice(-5).reverse().map(r=>'<tr><td>'+month(r[2])+'</td><td>'+r[1]+'</td><td>'+r[4]+'</td><td>'+r[5].toLocaleString()+'</td></tr>').join('')+'</table>'
  const early=priceStats(name+'|預售')
  if(early)html+='<p>以上為完工後的成屋交易。預售期 '+early.count+' 筆，中位數 '+early.median.toFixed(1)+' 萬元。</p>'
  if(/艾美|清景麟/.test(name))html+='<p>這是地上權住宅，沒有土地所有權，不能和一般產權直接比價。</p>'
 }
 details.innerHTML=html+'<small>內政部實價登錄，資料至 2026 年第 3 季檔案。單價已扣車位，坪數為扣車位後的建物面積，總價含車位。排除一樓、店面、解約及特殊關係交易。</small><p><a target="_blank" rel="noopener" href="https://lvr.land.moi.gov.tw/">內政部實價登錄</a></p>'
 openDetails()
}
function openDetails(){
 details.hidden=false
 details.scrollTop=0
 details.querySelector('button').onclick=()=>{
  exitLook()
  sight.visible=false
  details.hidden=true
  render()
 }
 render()
}

// Views of Ping-shi Park
const parkPoints=[]
for(let x=-60;x<62;x+=17)for(let z=-352;z<245;z+=22)if(inside(x,z,zones[2][4]))parkPoints.push([x,z])
function seesPark(x,y,z,px,pz){
 const dx=px-x,dz=pz-z,n=Math.ceil(Math.hypot(dx,dz)/3)
 for(let k=1;k<n;k++)if(heightAt(x+dx*k/n,z+dz*k/n)>y*(1-k/n))return false
 return true
}
function parkShare(x,y,z,nx,nz){
 let n=0
 for(const [px,pz] of parkPoints)if((px-x)*nx+(pz-z)*nz>0&&seesPark(x,y,z,px,pz))n++
 return n/parkPoints.length
}
const VIEW=[[70,78,92],[60,104,112],[52,140,112],[104,190,104],[196,236,110]]
function paintViews(){
 if(!heights)buildHeights()
 paintSkins((skin,i,j)=>{
  const [x,y,z]=skin.point((i+.5)/skin.cols,(j+.5)/skin.rows),[nx,,nz]=skin.normal
  const p=Math.min(.999,parkShare(x+nx*3,y,z+nz*3,nx,nz))*4,k=Math.floor(p)
  return VIEW[k].map((a,c)=>a+(VIEW[k+1][c]-a)*(p-k))
 },false)
}
const sight=new THREE.LineSegments(new THREE.BufferGeometry(),new THREE.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.75}))
sight.visible=false
sight.frustumCulled=false
scene.add(sight)
function blocker(origin,direction,far){
 clear(origin,{x:0,y:1,z:0})
 caster.set(origin,direction)
 caster.far=far
 const hit=caster.intersectObjects(blockers,false)[0]
 caster.far=Infinity
 return hit
}
const compassOf=v=>bearing((Math.atan2(v.x,-v.z)/RAD+360)%360)
function showView(i,part,point,normal){
 const floor=Math.min(part[6],Math.floor(point.y/part[5]*part[6])+1)
 const eye=new THREE.Vector3(point.x,(floor-.5)*part[5]/part[6],point.z).addScaledVector(normal,.5)
 const position=[],color=[]
 let seen=0
 for(const [px,pz] of parkPoints){
  const to=new THREE.Vector3(px,.5,pz).sub(eye),far=to.length()
  if(to.dot(normal)<=0)continue
  const hit=blocker(eye,to.normalize(),far-1)
  if(!hit)seen++
  const end=hit?hit.point:new THREE.Vector3(px,.5,pz)
  position.push(eye.x,eye.y,eye.z,end.x,end.y,end.z)
  color.push(...(hit?[1,.42,.36,1,.42,.36]:[.5,1,.6,.5,1,.6]))
 }
 sight.geometry.dispose()
 sight.geometry=new THREE.BufferGeometry()
 sight.geometry.setAttribute('position',new THREE.Float32BufferAttribute(position,3))
 sight.geometry.setAttribute('color',new THREE.Float32BufferAttribute(color,3))
 sight.visible=true
 let open=0,nearest=null
 const angles=[]
 for(let a=-80;a<=80;a+=5)angles.push(a)
 for(const a of angles){
  const hit=blocker(eye,normal.clone().applyAxisAngle(new THREE.Vector3(0,1,0),a*RAD),300)
  if(!hit||hit.distance>100)open++
  if(hit&&Math.abs(a)<=45&&(!nearest||hit.distance<nearest.distance))nearest=hit
 }
 const owner=nearest?projectMeshes.findIndex(list=>list.includes(nearest.object)):-1
 const share=Math.round(seen/parkPoints.length*100)
 selected=-1
 details.innerHTML='<button aria-label="關閉">×</button><b>'+projects[i][0]+' '+part[0]+'<br>'+floor+' 樓　朝'+compassOf(normal)+'</b>'+
 '<table><tr><th>看得到平實公園</th><td>'+(share?share+'% 的面積':seen?'不到 1%':'看不到')+'</td></tr>'+
 '<tr><th>100 公尺內無遮擋</th><td>'+Math.round(open/angles.length*100)+'% 的方向</td></tr>'+
 '<tr><th>正前方最近建物</th><td>'+(nearest?(owner>=0?projects[owner][0]:'周邊既有建物')+'，約 '+Math.round(nearest.distance)+' 公尺':'300 公尺內沒有')+'</td></tr></table>'+
 '<p><button id="look">從這裡看出去</button></p>'+
 '<small>以「'+yearText.textContent+'」的建物計算。綠線看得到公園，紅線被擋住。未計樹木、陽台與窗戶大小。棟位多為示意，不能當作選屋依據。</small>'
 openDetails()
 details.querySelector('#look').onclick=()=>looking?exitLook():enterLook(eye,normal)
}
let looking=null
function enterLook(eye,normal){
 looking={position:camera.position.clone(),target:controls.target.clone(),names:container.hidden,skins:skins.map(s=>s.mesh.visible),min:controls.minDistance,polar:controls.maxPolarAngle,speed:controls.rotateSpeed}
 for(const skin of skins)skin.mesh.visible=false
 sight.visible=false
 container.hidden=true
 camera.near=1
 camera.fov=68
 camera.updateProjectionMatrix()
 controls.minDistance=.01
 controls.maxPolarAngle=2.6
 controls.rotateSpeed=-.35
 controls.enableZoom=controls.enablePan=false
 camera.position.copy(eye).addScaledVector(normal,1)
 controls.target.copy(camera.position).addScaledVector(normal,.1).add(new THREE.Vector3(0,-.012,0))
 controls.update()
 details.querySelector('#look').textContent='回到鳥瞰'
 document.body.classList.add('looking')
 render()
}
function exitLook(){
 if(!looking)return
 const old=looking
 looking=null
 document.body.classList.remove('looking')
 camera.near=10
 camera.fov=38
 camera.updateProjectionMatrix()
 controls.minDistance=old.min
 controls.maxPolarAngle=old.polar
 controls.rotateSpeed=old.speed
 controls.enableZoom=controls.enablePan=true
 camera.position.copy(old.position)
 controls.target.copy(old.target)
 container.hidden=old.names
 skins.forEach((s,i)=>{s.mesh.visible=old.skins[i]})
 sight.visible=true
 controls.update()
 const button=details.querySelector('#look')
 if(button)button.textContent='從這裡看出去'
 render()
}
document.addEventListener('click',e=>{
 if(looking&&e.target!==renderer.domElement&&!e.target.closest('article'))exitLook()
},true)

// Shared mode handling
const tools={
 price:{button:document.querySelector('#price'),panel:document.querySelector('#pricePanel'),paint:paintPrices,title:'實價登錄 · 點建築看樓層與走勢'},
 view:{button:document.querySelector('#view'),panel:document.querySelector('#viewPanel'),paint:paintViews,title:'景觀視野 · 點樓面看公園與遮擋'}
}
let tool=null
const leaveSunOnly=leaveSun
leaveSun=()=>{
 leaveSunOnly()
 if(!tool)return
 exitLook()
 tool.panel.hidden=true
 tool.button.setAttribute('aria-pressed','false')
 tool=null
 pickExtra=null
 refreshMode=()=>{}
 legend.hidden=false
 sight.visible=false
 details.hidden=true
 for(const skin of skins)skin.mesh.visible=false
}
function pickTower(ray){
 const hit=ray.intersectObjects(pickable.filter(m=>m.visible),false)[0]
 if(!hit||looking)return
 const i=hit.object.userData.index,m=hit.object
 const part=projects[i][4].find(p=>p[1]===m.position.x&&p[2]===m.position.z&&p[5]===m.scale.y)
 if(tool===tools.price)return showPrice(i,part,hit.face.normal.y>.5?0:Math.min(part[6],Math.floor(hit.point.y/part[5]*part[6])+1))
 if(hit.face.normal.y<.5)showView(i,part,hit.point,hit.face.normal.clone())
}
function enterTool(next){
 switchLand(false)
 tool=next
 pickExtra=pickTower
 tool.panel.hidden=false
 tool.button.setAttribute('aria-pressed','true')
 legend.hidden=true
 document.querySelector('header small').textContent=tool.title
 refreshMode=()=>{
  exitLook()
  sight.visible=false
  details.hidden=true
  const note=tool.panel.querySelector('.busy')
  if(note)note.hidden=false
  const current=tool
  setTimeout(()=>{
   if(tool!==current)return
   current.paint()
   if(note)note.hidden=true
   render()
  },30)
 }
 const distance=Math.max(1120,900/camera.aspect)
 controls.target.set(60,0,20)
 camera.position.set(60-distance*.5,distance*.62,20+distance*.62)
 controls.update()
 refreshMode()
}
for(const item of Object.values(tools))item.button.onclick=()=>tool===item?switchLand(false):enterTool(item)
for(const name of ['國城寳實','浩瀚無極','和宜世界巨星','清景麟夢公園','艾美新時代']){
 const s=priceStats(name),row=document.createElement('button')
 row.innerHTML='<span>'+name+'</span><b>'+s.median.toFixed(1)+'</b><small>'+s.count+' 筆</small>'
 row.onclick=()=>{
  const i=projects.findIndex(p=>p[0]===name)
  if(!standing(i))setYear(2033)
  showPrice(i,null,0)
 }
 document.querySelector('#priceList').append(row)
}
function openTool(){
 const item=tools[location.hash.slice(1)]
 if(item)enterTool(item)
}
window.addEventListener('hashchange',openTool)
openTool()
