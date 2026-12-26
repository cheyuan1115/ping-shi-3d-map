// Communities by condition: price, size, rooms, age, district and school. Price, size and rooms have to fit one and the same sale of the last two years.
// Data: sales/finder.js (tools/pack.cjs), fetched when the panel is first opened. Row of a community: [district, completed as year and month,
// 1 when completed, elementary schools, junior high schools, 1 when only the right to use the land is sold, sales: size, price per ping, total, rooms …]
(()=>{
 const $=q=>document.querySelector(q),button=$('#finder'),panel=$('#finderPanel'),form=panel.querySelector('form'),result=$('#finderResult')
 const plain=t=>String(t).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt()+';'),first=20
 let asked=null,shown=first,found=[]
 const load=()=>asked??=addScript(finderFile).catch(e=>{
  asked=null
  throw e
 })
 const months=m=>Math.floor(m/100)*12+m%100,mid=v=>{
  const a=[...v].sort((x,y)=>x-y),h=a.length>>1
  return a.length%2?a[h]:(a[h-1]+a[h])/2
 }
 function fillLists(){
  if(form.d.options.length>1)return
  for(const d of new Set(finder.places.map(areaTitle)))form.d.append(new Option(d,d))
  for(const [box,list] of [[form.es,finder.elementary],[form.js,finder.junior]]){
   const groups={}
   for(const [name,d] of list)(groups[d]??=[]).push(name)
   for(const [d,names] of Object.entries(groups)){
    const group=document.createElement('optgroup')
    group.label=d
    for(const n of names)group.append(new Option(n,n))
    box.append(group)
   }
  }
 }
 const values=()=>Object.fromEntries([...new FormData(form)].map(([k,v])=>[k,v.trim()]).filter(([,v])=>v))
 // Pure, so that tests can ask it directly
 function search(v){
  const [y,m]=salesThrough.split('/').map(Number),now=y*12+m,num=k=>Number(v[k])||0
  const lo=num('min'),hi=num('max')||Infinity,small=num('from'),big=num('to')||Infinity,rooms=num('r'),bySale=!!(v.min||v.max||v.from||v.to||v.r)
  const school=(list,name)=>name?list.findIndex(s=>s[0]===name):-1,es=school(finder.elementary,v.es),js=school(finder.junior,v.js)
  const out=[]
  finder.rows.forEach((row,i)=>{
   if(!row)return
   const [place,done,ready,e,j,lease,sold]=row,name=projects[i][0]
   if(houses.has(name)!==(v.t==='house')||v.d&&areaTitle(finder.places[place])!==v.d||es>=0&&!e.includes(es)||js>=0&&!j.includes(js))return
   if(v.a==='new'&&(ready||!done))return
   if(Number(v.a)&&!(ready&&now-months(done)<=v.a*12))return
   const fits=[]
   for(let k=0;k<sold.length;k+=4){
    const [size,price,total,room]=sold.slice(k,k+4)
    if(total<lo||total>hi||(small||big<Infinity)&&(!size||size<small||size>big)||rooms&&(rooms===4?room<4:room!==rooms))continue
    fits.push([size,price,total])
   }
   if(bySale&&!fits.length)return
   const some=k=>fits.map(f=>f[k]).filter(Boolean),of=k=>some(k).length?mid(some(k)):0
   out.push({i,name,place:areaTitle(finder.places[place]),done,ready,lease,count:fits.length,size:of(0),price:of(1),total:of(2)})
  })
  const key={n:x=>-x.count,p:x=>x.price||Infinity,s:x=>x.total||Infinity,z:x=>-x.size}[v.o||'n']
  return out.sort((a,b)=>key(a)-key(b)||b.count-a.count)
 }
 const ageText=x=>{
  if(!x.done)return '完工年不明'
  const year=Math.floor(x.done/100)
  if(!x.ready)return '未完工，預計 '+year+' 年'
  const [y,m]=salesThrough.split('/').map(Number),age=Math.floor((y*12+m-months(x.done))/12)
  return age<1?'屋齡未滿 1 年':'屋齡 '+age+' 年'
 }
 function draw(){
  const v=values()
  result.innerHTML='<p class="finderCount"><b>找到 '+found.length.toLocaleString()+' 個社區</b>'+(found.length?'<button type="button" class="shareFind">分享這組條件</button>':'')+'</p>'+
   (found.length?'<table class="dense"><thead><tr><th>社區</th><th>坪數</th><th>單價<br>萬／坪</th><th>總價<br>萬</th></tr></thead><tbody>'+found.slice(0,shown).map(x=>'<tr data-i="'+x.i+'" tabindex="0"><td>'+plain(x.name)+(x.lease?' <span class="tenure lease">地上權</span>':'')+'<small>'+x.place+'，'+ageText(x)+'，'+(x.count?'符合 '+x.count+' 筆':'近兩年無成交')+'</small>'+compareButton(x.name,true)+'</td><td>'+(x.size?x.size.toFixed(1):'－')+'</td><td>'+(x.price?x.price.toFixed(1):'－')+'</td><td>'+(x.total?Math.round(x.total).toLocaleString():'－')+'</td></tr>').join('')+'</tbody></table>'+
    (found.length>shown?'<button type="button" class="moreFind">再看 '+Math.min(50,found.length-shown)+' 個</button>':''):'<p>可以放寬總價或坪數，或少選一個條件。</p>')+
   '<small>數字是符合條件那幾筆的中位數，成交登記至 '+salesThrough+'，往前兩年。'+(v.t==='house'?'透天單價含土地。':'')+'坪數和單價已扣車位，總價含車位；車位分不出來的成交，選坪數時不列入。這是成交紀錄，不是現在有房子在賣。'+(v.es||v.js?'學區為推算，共同學區也算符合，入學以教育局公告為準。':'')+'</small>'
  result.querySelector('.moreFind')?.addEventListener('click',()=>{
   shown+=50
   draw()
  })
  result.querySelector('.shareFind')?.addEventListener('click',e=>shareLink.send(e.target,'台南找房條件：'+describe(v),shareLink.linkTo({find:new URLSearchParams(v).toString()})))
  for(const row of result.querySelectorAll('tr[data-i]')){
   row.onclick=()=>focusProject(Number(row.dataset.i))
   row.onkeydown=e=>{if(e.key==='Enter')row.onclick()}
  }
 }
 const span=(a,b,unit)=>a&&b?a+'～'+b+unit:a?a+unit+'以上':b?b+unit+'以下':''
 const describe=v=>[v.d||'全台南',v.t==='house'?'透天':'大樓',span(v.min,v.max,'萬'),span(v.from,v.to,'坪'),v.r?(v.r==='4'?'4房以上':v.r+'房'):'',v.a==='new'?'未完工':v.a?'屋齡'+v.a+'年內':'',v.es||'',v.js||''].filter(Boolean).join('、')
 async function run(){
  result.innerHTML='<p>尋找中…</p>'
  try{
   await load()
  }catch{
   result.innerHTML='<p>資料載入失敗，請再按一次「找社區」。</p>'
   return
  }
  shown=first
  found=search(values())
  draw()
 }
 form.onsubmit=e=>{
  e.preventDefault()
  document.activeElement?.blur()
  // On a phone the list starts below the form
  run().then(()=>{panel.scrollTop+=result.getBoundingClientRect().top-panel.getBoundingClientRect().top-8})
 }
 form.onchange=run
 form.querySelector('[type=reset]').onclick=e=>{
  e.preventDefault()
  form.reset()
  run()
 }
 tools.finder={button,panel,title:'條件找房 · 依近兩年成交找社區',paint:()=>{}}
 const open=async wanted=>{
  if(tool!==tools.finder)enterTool(tools.finder)
  if(result.childElementCount&&!wanted)return
  try{
   await load()
   fillLists()
   for(const [k,v] of new URLSearchParams(wanted||''))if(form.elements[k])form.elements[k].value=v
  }catch{}
  run()
 }
 button.onclick=()=>tool===tools.finder?switchLand(false):open()
 globalThis.findCommunities=v=>load().then(()=>search(v))
 const wanted=new URLSearchParams(location.search).get('find')
 if(wanted)setTimeout(()=>open(wanted))
})()
