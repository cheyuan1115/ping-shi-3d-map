// Two to four communities side by side. Every figure is worked out as in the cards and the report: sales of the last two years,
// size and price per ping without parking, totals with it. A link with ?vs=<name>|<name> opens the same table.
{
 const $=q=>document.querySelector(q),button=$('#compare'),box=$('#comparePanel'),body=$('#compareBody'),input=box.querySelector('input'),hints=box.querySelector('ul')
 const plain=t=>String(t).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt()+';'),most=4,none='<span class="none">－</span>'
 const months=m=>Math.floor(m/100)*12+m%100,now=()=>{
  const [y,m]=salesThrough.split('/').map(Number)
  return y*12+m
 }
 const one=v=>v.toFixed(1),whole=v=>Math.round(v).toLocaleString()
 // Median, with the lowest and highest under it
 const spread=(v,show)=>v.length?'<b>'+show(middle(v))+'</b>'+(Math.max(...v)>Math.min(...v)?'<small>'+show(Math.min(...v))+'～'+show(Math.max(...v))+'</small>':''):none
 let chosen=[],turn=0,message=''
 try{
  chosen=JSON.parse(sessionStorage.vs||'[]').filter(n=>projectAt.has(n)).slice(0,most)
 }catch{}
 const word=name=>chosen.includes(name)?'✓ 已加入比較':'加入比較'
 function refresh(){
  try{
   sessionStorage.vs=JSON.stringify(chosen)
  }catch{}
  button.textContent='社區比較'+(chosen.length?' '+chosen.length:'')
  for(const b of document.querySelectorAll('.versus')){
   b.textContent=b.dataset.short?(chosen.includes(b.dataset.name)?'✓ 比較':'＋比較'):word(b.dataset.name)
   b.setAttribute('aria-pressed',chosen.includes(b.dataset.name))
  }
 }
 // True when the community is in the list afterwards
 function toggle(name){
  if(chosen.includes(name))chosen=chosen.filter(n=>n!==name)
  else if(chosen.length<most)chosen=[...chosen,name]
  else return false
  return true
 }
 // Before the row of a list takes the click
 document.addEventListener('click',e=>{
  const b=e.target.closest?.('.versus')
  if(!b)return
  e.stopPropagation()
  if(toggle(b.dataset.name))return refresh()
  b.textContent='最多 '+most+' 個'
  setTimeout(refresh,1800)
 },true)
 // What the table says about one community; everything it needs has been fetched by then
 async function gather(name){
  const i=projectAt.get(name),[,done,ready,es,js]=finder.rows[i],points=projects[i][4].map(p=>[p[1],p[2]]),center=[0,1].map(k=>points.reduce((s,p)=>s+p[k],0)/points.length)
  const house=houses.has(name),late=(sales[name]||[]).filter(r=>r[5]&&now()-months(r[2])<24),clear=late.filter(r=>r[10]!==2),last=late.reduce((a,r)=>!a||r[2]>=a[2]?r:a,null)
  const [places,soil]=await Promise.all([placesAround(...center),soilAt(points).catch(()=>null)]),stops=stationsOf(i)
  const h=homes[name],reg=registry[name]||[],floors=Math.max(...projects[i][4].map(p=>p[6])),share=facts[name]?.[0],lot=[...facts[name]?.[1]||[]].sort((a,b)=>b[1]-a[1])[0]
  const age=done&&ready?Math.floor((now()-months(done))/12):-1,state=due(i)[1].replace(/（.*$/,'')
  const near=kind=>{
   const [,s,remark,reach]=places.find(p=>p[0]===kind)
   return s?plain(kind==='全聯'?s.name.replace(/^全聯(台南)?(?=.{2})/,''):s.name)+'<small>'+(s.far<10?'旁邊':'約 '+storeDistance(s.far))+(remark?'，'+remark:'')+'</small>':'<small>'+reach/1000+' 公里內沒有核對到</small>'
  }
  const schools=(list,all)=>list.length?list.map(k=>plain(all[k][0])).join('或'):none
  return {name,house,cells:{
   類型:house?'透天':'大樓',行政區:areaTitle(projectArea(i)),
   坪數:spread(clear.map(r=>r[4]).filter(Boolean),one),單價:spread(clear.map(r=>r[3]).filter(Boolean),one),總價:spread(late.map(r=>r[5]),whole),
   近兩年成交:late.length?late.length+' 筆':'<small>近兩年無成交</small>',
   最近一筆:last?Math.floor(last[2]/100)+'/'+last[2]%100+'<small>'+(last[10]===2?'車位無法扣除':one(last[4])+' 坪，'+(last[10]===1?'約 ':'')+one(last[3])+' 萬／坪')+'，總價 '+whole(last[5])+' 萬</small>':none,
   屋齡:(age>=0?'<b>'+(age<1?'未滿 1':age)+' 年</b>':done?'未完工':'<b>不明</b>')+'<small>'+plain(state)+'</small>',
   戶數:h?h[0].toLocaleString()+' 戶'+(h[1]?'<small>店面 '+h[1]+' 間</small>':''):none,
   樓層:reg.length===1&&reg[0][2]?'地上 '+reg[0][2]+' 層'+(reg[0][3]?'<small>地下 '+reg[0][3]+' 層</small>':''):'地上 '+floors+' 層',
   產權:plain(tenure[name]?.[0]||'待確認'),公設比:share?'約 '+one(share[0])+'%<small>'+share[1]+' 筆成交'+(share[1]>1?'的中位數':'')+'</small>':none,
   車位:lot?whole(lot[2])+' 萬<small>'+plain(lot[0])+'，'+(lot[5]?'近 3 年 ':'2021 年起 ')+lot[1]+' 筆</small>':none,
   國小:schools(es,finder.elementary),國中:schools(js,finder.junior),
   便利商店:near('便利商店'),全聯:near('全聯'),市場:near('市場'),公園:near('公園'),急診醫院:near('急診醫院'),
   捷運:stops.length?plain(stops[0][0])+'<small>約 '+Math.round(stops[0][1]/10)*10+' 公尺</small>':'<small>1.5 公里內沒有規劃的站</small>',
   土壤液化:soil?.length?soil.map(plain).join('、'):none
  }}
 }
 const groups=[['近兩年成交',{坪數:'中位數，不含車位',單價:'中位數，萬／坪',總價:'中位數，萬，含車位',近兩年成交:'',最近一筆:''}],['社區',{類型:'',行政區:'',屋齡:'',戶數:'',樓層:'',產權:'',公設比:'',車位:'每位中位數'}],
  ['學區（116 學年度，推算）',{國小:'',國中:''}],['周邊（直線距離）',{便利商店:'最近一家',全聯:'最近一家',市場:'',公園:'',急診醫院:'',捷運:'規劃中，未通車',土壤液化:'區域性評估'}]]
 async function collect(names){
  const keys=[...new Set(names.map(n=>projectArea(projectAt.get(n))))]
  await Promise.all([addScript(finderFile),...keys.map(bring)])
  return Promise.all(names.map(gather))
 }
 async function draw(){
  const mine=++turn,names=[...chosen]
  refresh()
  input.disabled=names.length>=most
  input.placeholder=input.disabled?'已選滿 '+most+' 個':'輸入案名加入比較'
  if(!names.length){
   body.innerHTML='<p>'+(message||'選 2 到 '+most+' 個社區並排比較。可以在上面輸入案名，或在社區卡片、條件找房的結果按「比較」。')+'</p>'
   return
  }
  body.innerHTML='<p>整理中…</p>'
  let all
  try{
   all=await collect(names)
  }catch{
   if(mine===turn)body.innerHTML='<p>資料載入失敗，請關掉再開一次。</p>'
   return
  }
  if(mine!==turn)return
  const mixed=new Set(all.map(c=>c.house)).size>1,lease=new Set(all.map(c=>c.cells.產權)).size>1
  body.innerHTML=(message?'<p>'+message+'</p>':'')+'<div class="compareWide"><table style="--n:'+all.length+'"><thead><tr><td></td>'+all.map(c=>'<th scope="col"><button class="goTo" data-name="'+plain(c.name)+'" title="在地圖上看">'+plain(c.name)+'</button><button class="dropOut" data-name="'+plain(c.name)+'" aria-label="移除'+plain(c.name)+'">✕</button></th>').join('')+'</tr></thead>'+
   groups.map(([title,rows])=>'<tbody><tr class="group"><th colspan="'+(all.length+1)+'"><span>'+title+'</span></th></tr>'+Object.entries(rows).map(([key,note])=>'<tr><th scope="row">'+key+(note?'<small>'+note+'</small>':'')+'</th>'+all.map(c=>'<td>'+c.cells[key]+'</td>').join('')+'</tr>').join('')+'</tbody>').join('')+'</table></div>'+
   (all.length>1?'<p><button class="shareAll">分享這張比較表</button></p>':'<p>再加一個社區就能比較。</p>')+
   '<small>'+(mixed?'<b>透天單價含整塊土地，不能和大樓的單價比。</b>':'')+(lease?'<b>產權不同，價格不能直接比。</b>':'')+'成交登記至 '+salesThrough+'，數字下方是最低～最高。筆數少時，一筆就會影響中位數；樓層、屋況和車位也不同，不能只看單價。車位分不出來的成交只計入總價。「－」是查不到資料。學區以教育局公告為準。周邊只列兩個來源對得上的地點，可能還有更近的。來源：內政部實價登錄、市府公開資料、稅籍登記、健保署、© OpenStreetMap contributors。</small>'
 }
 body.addEventListener('click',e=>{
  const b=e.target.closest('button')
  if(!b)return
  if(b.matches('.dropOut')){
   chosen=chosen.filter(n=>n!==b.dataset.name)
   message=''
   draw()
  }else if(b.matches('.goTo')){
   box.close()
   focusProject(projectAt.get(b.dataset.name))
  }else if(b.matches('.shareAll'))shareLink.send(b,'社區比較：'+chosen.join('、'),shareLink.linkTo({vs:chosen.join('|')}))
 })
 function suggest(){
  const seen=new Set(chosen),list=[]
  for(const n of input.value.trim()?findNames(input.value):[]){
   const name=n.as||n.name
   if(n.off||seen.has(name)||!projectAt.has(name))continue
   seen.add(name)
   list.push([name,n.name,n.area])
   if(list.length===8)break
  }
  hints.innerHTML=list.map(([name,title,area])=>'<li><button type="button" data-name="'+plain(name)+'"><b>'+plain(title)+'</b><span>'+areaTitle(area)+(title===name?'':'，地圖上叫「'+plain(name)+'」')+'</span></button></li>').join('')||(input.value.trim()?'<li>找不到這個案名</li>':'')
 }
 const add=name=>{
  input.value=hints.innerHTML=message=''
  if(!chosen.includes(name)&&toggle(name))draw()
 }
 input.oninput=suggest
 hints.onclick=e=>{
  const b=e.target.closest('button')
  if(b)add(b.dataset.name)
 }
 box.querySelector('form').onsubmit=e=>{
  e.preventDefault()
  const b=hints.querySelector('button')
  if(b)add(b.dataset.name)
 }
 box.querySelector('.close').onclick=()=>box.close()
 function open(){
  if(!box.open)box.showModal()
  draw()
 }
 button.onclick=()=>{
  message=''
  open()
 }
 globalThis.compareButton=(name,short)=>'<button type="button" class="versus" data-name="'+plain(name)+'" aria-pressed="'+chosen.includes(name)+'"'+(short?' data-short="1"':'')+'>'+(short?(chosen.includes(name)?'✓ 比較':'＋比較'):word(name))+'</button>'
 globalThis.compareCommunities=collect
 const wanted=new URLSearchParams(location.search).get('vs')
 if(wanted){
  const names=[...new Set(wanted.split('|'))],lost=names.filter(n=>!projectAt.has(n))
  chosen=names.filter(n=>projectAt.has(n)).slice(0,most)
  if(lost.length)message='地圖上找不到：'+lost.map(plain).join('、')+'，可能改過名稱。'
  setTimeout(open)
 }
 refresh()
}
