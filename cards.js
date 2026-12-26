// Cards of communities: the four figures people ask for first, then three pages. The building of the open card is coloured.
{
 const plain=t=>String(t).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt()+';')
 const monthsOf=m=>Math.floor(m/100)*12+m%100
 const through=()=>{
  const [y,m]=salesThrough.split('/').map(Number)
  return y*12+m
 }
 const tile=(value,unit,label)=>'<div><strong>'+value+'</strong>'+(unit?'<i>'+unit+'</i>':'')+'<span>'+label+'</span></div>'
 // The usual price of the last two years, or since 2021 when nothing was sold lately. Prices with parking still in them are left out
 function priceTile(name){
  const house=houses.has(name),all=(sales[name]||[]).filter(r=>house?r[5]:r[3]&&r[10]!==2),late=all.filter(r=>through()-monthsOf(r[2])<24),rows=late.length?late:all
  const label=(late.length||!all.length?'近兩年':'2021 年起')+(house?'總價中位數':'單價中位數')
  if(!rows.length)return tile('－','',label)
  const m=middle(rows.map(r=>r[house?5:3]))
  return tile(house?wan(m):m.toFixed(1),house?'萬':'萬／坪',label)
 }
 function ageTile(i){
  const [year,text]=due(i),at=/(\d{4}) 年 (\d+) 月/.exec(text)
  if(!year)return tile('－','','完工年不明')
  if(!text.includes('已完工'))return tile(year,'年',year<through()/12-1?'公開資料的完工年':'預計完工')
  const age=Math.floor((through()-(at?at[1]*12+ +at[2]:year*12+12))/12)
  return tile(age<1?'未滿 1':age,'年','屋齡，'+(at?at[1]+'/'+at[2]:year)+' 完工')
 }
 const before=homeLine
 homeLine=name=>{
  const i=projectAt.get(name)
  if(i===undefined)return before(name)
  const recent=(sales[name]||[]).filter(r=>through()-monthsOf(r[2])<24).length,h=homes[name]
  return '<div class="topline" data-name="'+plain(name)+'">'+priceTile(name)+tile(recent.toLocaleString(),'筆','近兩年成交')+ageTile(i)+tile(h?h[0].toLocaleString():'－',h?'戶':'','戶數')+'</div>'+before(name)
 }
 // Each part of a card goes to one of three pages
 const pages=['成交','社區','周邊']
 let open=0
 const pageOf=(part,last)=>{
  if(part.matches('.schoolLine,.soilLine'))return 2
  if(part.matches('.facts')||part.querySelector('.tenure'))return 1
  const word=part.querySelector('.lotname')?.textContent,head=part.matches('table')&&part.querySelector('th:nth-child(2)')?.textContent
  if(word==='戶數'||head==='長 × 寬')return 1
  // The note and the source under the table of sizes stay with it
  return last.sizes&&part.matches('small,p')?1:0
 }
 function show(n,row,sheets){
  open=n
  row.querySelectorAll('button').forEach((b,k)=>b.setAttribute('aria-selected',k===n))
  sheets.forEach((s,k)=>{s.hidden=k!==n})
 }
 function arrange(){
  const top=details.querySelector(':scope>.topline')
  if(!top||details.querySelector(':scope>.tabs'))return
  const title=details.querySelector(':scope>b'),close=details.querySelector(':scope>button'),parts=[...details.children].filter(e=>e!==top&&e!==title&&e!==close)
  const row=document.createElement('div'),sheets=pages.map(name=>{
   const sheet=document.createElement('section')
   sheet.setAttribute('role','tabpanel')
   sheet.setAttribute('aria-label',name)
   return sheet
  })
  row.className='tabs'
  row.setAttribute('role','tablist')
  title.after(top)
  const last={sizes:false}
  let first=true
  for(const part of parts){
   if(part.querySelector('.report')){
    top.after(part)
    continue
   }
   // The description that opens an ordinary card
   const about=first&&part.matches('p')&&!part.querySelector('.tenure')&&selected>=0
   if(!part.matches('.schoolLine'))first=false
   sheets[about?1:pageOf(part,last)].append(part)
   if(part.matches('table')&&part.querySelector('th:nth-child(2)')?.textContent==='長 × 寬')last.sizes=true
  }
  if(!sheets[0].childElementCount)sheets[0].innerHTML='<p>還沒有成交登錄。</p>'
  const at=projectAt.get(top.dataset.name),sale=sheets[0].querySelector(':scope>.forsale')
  const school=sheets[2].querySelector(':scope>.schoolLine'),near=storeLine(...middleOf(at))+stationsNear(at)
  school?school.insertAdjacentHTML('afterend',near):sheets[2].insertAdjacentHTML('afterbegin',near)
  if(sale)sheets[0].append(sale)
  pages.forEach((name,k)=>{
   const button=document.createElement('button')
   button.setAttribute('role','tab')
   button.textContent=name
   button.onclick=()=>{
    show(k,row,sheets)
    details.scrollTop=Math.min(details.scrollTop,row.offsetTop)
   }
   row.append(button)
  })
  details.append(row,...sheets)
  show(open,row,sheets)
  details.scrollTop=0
 }
 const middleOf=i=>{
  const parts=projects[i][4]
  return [1,2].map(k=>parts.reduce((s,p)=>s+p[k],0)/parts.length)
 }
 // PX Mart branches (stores.js): the three nearest within two kilometres, or the nearest one
 const storesNear=(x,z)=>{
  const all=stores.map(s=>({name:s[0],x:s[1],z:s[2],address:s[3],since:s[4],far:Math.hypot(s[1]-x,s[2]-z)})).sort((a,b)=>a.far-b.far)
  return all.filter((s,k)=>!k||k<3&&s.far<2000)
 }
 const distance=far=>far<1000?Math.round(far/10)*10+' 公尺':(far/1000).toFixed(1)+' 公里'
 const storeLine=(x,z)=>'<p><b class="lotname">附近全聯</b>'+storesNear(x,z).map(s=>'<br>'+plain(s.name)+'，直線約 '+distance(s.far)+'<small>'+plain(s.address)+(s.since>=202609?'。新登記，是否開始營業請先確認':'')+'</small>').join('')+'<small>依經濟部分公司登記（2026 年 11 月）與市府門牌定位，實際營業以門市為準。</small></p>'
 Object.assign(globalThis,{storesNear,storeLine,storeDistance:distance})
 // The same branches on the map while the card is open
 const storePins=[],foundBefore=searchPins
 searchPins=()=>[...foundBefore(),...storePins]
 function pinStores(i){
  for(const {label} of storePins)label.remove()
  storePins.length=0
  if(i<0||!projects[i][4].length)return
  for(const s of storesNear(...middleOf(i))){
   const label=document.createElement('button')
   label.className='label store'
   label.textContent=s.name
   label.title=s.address
   label.hidden=true
   container.append(label)
   storePins.push({label,beside:true,center:new THREE.Vector3(s.x,30,s.z)})
  }
 }
 function stationsNear(i){
  const [x,z]=middleOf(i),found=[]
  for(const [text,far] of metroPins.filter(p=>p.stop).map(p=>[p.label.textContent,Math.hypot(p.center.x-x,p.center.z-z)]).sort((a,b)=>a[1]-b[1]))
   if(far<1500&&found.length<2&&!found.some(f=>f[0][0]===text[0]))found.push([text,far])
  return found.length?'<p><b class="lotname">捷運（規劃中，尚未通車）</b><br>'+found.map(([text,far])=>plain(text)+(/站$/.test(text)?'':'站')+'，直線約 '+Math.round(far/10)*10+' 公尺').join('<br>')+'</p>':''
 }
 // The building itself: an orange shell, and a faint one that shows through what stands in front
 let marked=-1,plainShell=null,shell=null
 const face=new THREE.MeshLambertMaterial({color:'#ff9a35'}),ghost=new THREE.MeshBasicMaterial({color:'#ff9a35',transparent:true,opacity:.2,depthTest:false,depthWrite:false})
 const edge=new THREE.LineBasicMaterial({color:'#ffd9a8'}),floors=new THREE.LineBasicMaterial({color:'#b8601a'})
 function mark(i){
  const bare=tool===tools.price||sunMode
  if(marked===i&&plainShell===bare)return
  if(shell){
   scene.remove(shell)
   shell.traverse(m=>m.geometry?.dispose())
   labels[marked]?.label.classList?.remove('chosen')
   shell=null
  }
  if(marked!==i)pinStores(i)
  marked=i
  plainShell=bare
  if(i<0||!projects[i][4].length)return render()
  shell=new THREE.Group()
  const lists={position:[],normal:[]},rows=[]
  for(const p of projects[i][4]){
   const ring=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>partPoint(p,u*(p[3]/2+.7),v*(p[4]/2+.7)))
   raise(lists,p[5]+.8,clockwise(ring))
   for(let f=1;f<p[6];f++)ring.forEach(([x,z],k)=>rows.push(x,p[5]*f/p[6],z,ring[(k+1)%4][0],p[5]*f/p[6],ring[(k+1)%4][1]))
  }
  const solidShape=new THREE.BufferGeometry()
  for(const kind of ['position','normal'])solidShape.setAttribute(kind,new THREE.Float32BufferAttribute(lists[kind],3))
  shell.add(new THREE.LineSegments(new THREE.EdgesGeometry(solidShape,30),edge))
  // Prices and sunshine have colours of their own on the walls: only the outline is drawn there
  if(!bare){
   const lines=new THREE.BufferGeometry(),through=new THREE.Mesh(solidShape,ghost)
   lines.setAttribute('position',new THREE.Float32BufferAttribute(rows,3))
   through.renderOrder=5
   shell.add(new THREE.Mesh(solidShape,face),through,new THREE.LineSegments(lines,floors))
  }
  scene.add(shell)
  labels[i].label.classList?.add('chosen')
  render()
 }
 const update=()=>{
  arrange()
  const name=!details.hidden&&details.querySelector(':scope>.topline')?.dataset.name
  mark(name?projectAt.get(name):-1)
 }
 // After everything that adds to the card in the same step
 new MutationObserver(()=>queueMicrotask(update)).observe(details,{childList:true,attributes:true,attributeFilter:['hidden']})
}
