// Cards of communities: the four figures people ask for first, then three pages. The building of the open card is coloured.
(()=>{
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
  if(part.matches('.schoolLine'))return 2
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
 // The builder in one line: the name it is sold under, with the company that filed it where that is another name
 window.makerOf=name=>{
  const firm=(builders[name]||[]).join('、'),brand=brands[name]?.[0]||'',stem=brand.replace(/(土地|資產|房地產|地產)?(開發|建設|建築|機構|地產)+$/,'')
  if(!brand||firm.includes(stem))return firm
  const extra=[brands[name][1]==='案名'?'依案名判斷':'',firm?'登記起造人 '+firm:''].filter(Boolean).join('，')
  return brand+(extra?'（'+extra+'）':'')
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
  let acts=top.nextElementSibling
  if(!acts?.querySelector('.report')){
   acts=document.createElement('p')
   top.after(acts)
  }
  acts.className='acts'
  acts.insertAdjacentHTML('beforeend',shareLink.button(top.dataset.name)+compareButton(top.dataset.name))
  const why=noReport(top.dataset.name)
  if(why)acts.insertAdjacentHTML('afterend','<p class="noreport" style="margin:4px 0"><small>'+why+'，不提供開價報告</small></p>')
  keepAddress(top.dataset.name)
  const name=top.dataset.name,firm=builders[name],brand=brands[name],byName=brand?.[1]==='案名'
  const said=(head,text)=>'<b class="lotname">'+head+'</b> '+plain(text)
  const told=!brand?'':byName?'<small>建商是依案名系列判斷，沒有逐案查證。</small>':brand[1]&&!brand[1].startsWith('http')?'<small>建商依'+plain(brand[1])+'登載的資料。</small>':'<small>建商依<a target="_blank" rel="noopener" href="'+(brand[1]||projects[projectAt.get(name)][2])+'">這個來源</a>。</small>'
  const filed=firm?'<small>'+(brand?'起造人是':'這是')+'預售備查時登記的'+(brand?'公司':'起造人，多半就是建商')+'，也可能是為這個案子成立的公司、關係企業或合建的一方。來源：<a target="_blank" rel="noopener" href="https://data.gov.tw/dataset/176351">內政部預售屋備查資料</a></small>':''
  sheets[1].insertAdjacentHTML('afterbegin','<p class="builder">'+(brand?said('建商',brand[0])+(firm?'<br>'+said('登記起造人',firm.join('、')):''):firm?said('建商',firm.join('、')):said('建商','沒有查到')+'<br><small>內政部只公開 2021 年 7 月以後申報的預售案。'+(/號$|號之/.test(name.replace(/（.*?）/g,''))?'':'<a target="_blank" rel="noopener" href="https://www.google.com/search?q='+encodeURIComponent('台南 "'+name.replace(/（.*?）/g,'').trim()+'" 建設公司 591')+'">上網查這個社區的建商 ↗</a>')+'</small>')+(told||filed?'<br>'+told+filed:'')+'</p>')
  if(!sheets[0].childElementCount)sheets[0].innerHTML='<p>還沒有成交登錄。</p>'
  if(brand||firm)sheets[0].insertAdjacentHTML('afterbegin','<p class="maker" style="margin:0">'+said('建商',brand?brand[0]:firm.join('、'))+(byName?' <small style="display:inline">依案名判斷</small>':'')+'</p>')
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
 // Everyday places (nearby.js) are fetched with the first card
 let placesAsked=null
 const places=()=>placesAsked??=addScript('nearby.js?v=20270204a').catch(e=>{
  placesAsked=null
  throw e
 })
 const nearestOf=(list,x,z)=>list.map(s=>({name:s[0],x:s[1],z:s[2],level:s[3],far:Math.hypot(s[1]-x,s[2]-z)})).sort((a,b)=>a.far-b.far)[0]
 // Metres to the edge of a park, 0 inside, and the point of the edge that is nearest
 function toPark([name,ring],x,z){
  let best={name,far:Infinity},within=false
  for(let k=0;k<ring.length;k+=2){
   const [a,b,c,d]=[ring[k],ring[k+1],ring[(k+2)%ring.length],ring[(k+3)%ring.length]],u=c-a,v=d-b,t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v||1))),px=a+t*u,pz=b+t*v,far=Math.hypot(px-x,pz-z)
   if(far<best.far)best={name,far,x:px,z:pz}
   if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)within=!within
  }
  return within?{...best,far:0}:best
 }
 // What is near a point: [kind, place, remark]. Beyond a kind's reach nothing is said about it
 function around(x,z){
  const shop=nearestOf(nearby.conv,x,z),count=nearby.conv.filter(s=>Math.hypot(s[1]-x,s[2]-z)<=500).length,rows=[]
  const add=(kind,place,reach,remark='')=>rows.push([kind,place&&place.far<=reach?place:null,remark,reach])
  add('便利商店',shop,2000,count>1?'500 公尺內至少 '+count+' 家':'')
  storesNear(x,z).slice(0,2).forEach(s=>add('全聯',s,Infinity,s.since>=202609?'新登記，是否開始營業請先確認':''))
  add('其他超市賣場',nearestOf(nearby.super,x,z),3000)
  const market=nearestOf(nearby.market,x,z)
  add('市場',market,3000,market.level?'位置依路名估計':'')
  add('公園',nearby.park.map(p=>toPark(p,x,z)).sort((a,b)=>a.far-b.far)[0],2000)
  const doctor=nearestOf(nearby.hospital,x,z)
  add('急診醫院',doctor,Infinity,doctor.level)
  return rows
 }
 const placeRows=(x,z)=>around(x,z).map(([kind,s,remark,reach])=>'<tr><th>'+kind+'</th><td>'+(s?plain(s.name.replace(/^全聯(台南)?(?=.{2})/,kind==='全聯'?'':'$&'))+(remark?'<br><small>'+remark+'</small>':''):'<small>'+reach/1000+' 公里內沒有核對到</small>')+'</td><td>'+(s?s.far<10?'旁邊':'約 '+distance(s.far):'')+'</td></tr>').join('')
 const sources='<details class="placeNote"><summary>距離與資料說明</summary><small>距離是直線，不是走路距離。只列兩個來源都對得上的地點，對不上的不列，所以可能還有更近的。店家是登記資料，實際營業以現場為準。'+
  '便利商店含 7-ELEVEN、全家、萊爾富，不含軍營和校園內的店；其他超市賣場含美廉社、萬家福、樂家康、好市多、愛買。<br>來源：財政部稅籍登記（2026/12/24）、經濟部分公司登記（2026/11）、健保署特約醫院、臺南市公有與民有市場名冊、公園清冊、都市計畫、門牌資料，以及 © OpenStreetMap contributors。</small></details>'
 let asked=0
 function storeLine(x,z){
  const id='places'+ ++asked,fill=html=>{
   const table=document.getElementById(id)
   if(table)table.innerHTML=html
  }
  places().then(()=>setTimeout(()=>fill(placeRows(x,z))),()=>fill('<tr><td>載入失敗，請關掉卡片再試一次。</td></tr>'))
  return '<p><b class="lotname">生活機能</b></p><table class="places" id="'+id+'"><tr><td>載入中…</td></tr></table>'+sources
 }
 Object.assign(globalThis,{storeLine,placesAround:(x,z)=>places().then(()=>around(x,z)),storeDistance:distance})
 // The nearest of each kind on the map while the card is open
 const storePins=[],foundBefore=searchPins
 searchPins=()=>[...foundBefore(),...storePins]
 function pinStores(i){
  for(const {label} of storePins)label.remove()
  storePins.length=0
  if(i<0||!projects[i][4].length)return
  const [x,z]=middleOf(i)
  places().then(()=>{
   if(marked!==i)return
   const seen=new Set()
   for(const [kind,s] of around(x,z)){
    if(!s||s.far>3000||seen.has(kind))continue
    seen.add(kind)
    const label=document.createElement('button')
    label.className='label store'
    label.textContent=s.name
    label.title=kind
    label.hidden=true
    container.append(label)
    storePins.push({label,beside:true,center:new THREE.Vector3(s.x,25,s.z)})
   }
   render()
  },()=>{})
 }
 globalThis.stationsOf=i=>{
  const [x,z]=middleOf(i),found=[]
  for(const [text,far] of metroPins.filter(p=>p.stop).map(p=>[p.label.textContent,Math.hypot(p.center.x-x,p.center.z-z)]).sort((a,b)=>a[1]-b[1]))
   if(far<1500&&found.length<2&&!found.some(f=>f[0][0]===text[0]))found.push([text,far])
  return found
 }
 function stationsNear(i){
  const found=stationsOf(i)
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
  const other=marked!==i
  marked=i
  if(other)pinStores(i)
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
})()
