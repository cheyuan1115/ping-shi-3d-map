// 開價報告: a page to print for one finished building, in a new tab. Everything comes from what the map has loaded.
(()=>{
 const wan=n=>Math.round(n).toLocaleString(),one=n=>n.toFixed(1),esc=t=>String(t??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c])
 const mid=v=>{
  const s=[...v].sort((a,b)=>a-b),h=s.length>>1
  return s.length%2?s[h]:(s[h-1]+s[h])/2
 }
 const ENOUGH=4,done=i=>due(i)[1].includes('已完工')
 const able=name=>{
  const i=projectAt.get(name)
  return i!==undefined&&!houses.has(name)&&projects[i][4].length&&done(i)&&(sales[name]||[]).length>0
 }
 const cards=homeLine
 homeLine=name=>(able(name)?'<p><button class="report" data-name="'+esc(name)+'">開價報告</button></p>':'')+cards(name)
 // Months since year 0 and the start of the last two years
 const months=m=>Math.floor(m/100)*12+m%100
 const now=()=>{
  const [y,m]=salesThrough.split('/').map(Number)
  return y*12+m
 }
 const fair=r=>r[3]&&r[10]!==2
 // The newest sales whose price leaves parking out, from the last two years, eight at most
 const recent=name=>(sales[name]||[]).filter(r=>fair(r)&&now()-months(r[2])<24).slice(-8)
 function gather(name){
  const i=projectAt.get(name),parts=projects[i][4],rows=sales[name].filter(fair),left=sales[name].length-rows.length,last=recent(name)
  const kinds=[...facts[name]?.[1]||[]].sort((a,b)=>b[1]-a[1]),aside=(setAside[name]||[]).filter(r=>r[6]!=='解約').length
  const away=list=>Math.round(Math.min(...list.flatMap(a=>parts.map(b=>Math.hypot(a[1]-b[1],a[2]-b[2])))))
  const near=[],land=[]
  projects.forEach((p,k)=>{
   if(k===i||!p[4].length||houses.has(p[0])||!sales[p[0]])return
   const far=away(p[4]),own=recent(p[0]),all=sales[p[0]].filter(r=>fair(r)&&now()-months(r[2])<24)
   if(far>800||own.length<3)return
   if((tenure[p[0]]?.[0]||'')!==(tenure[name]?.[0]||''))return land.push(p[0])
   near.push({name:p[0],far,state:due(k)[1].replace(/（.*$/,''),ready:done(k),count:all.length,price:mid(all.map(r=>r[3]))})
  })
  near.sort((a,b)=>a.far-b.far)
  const c=[parts.reduce((s,p)=>s+p[1],0)/parts.length,parts.reduce((s,p)=>s+p[2],0)/parts.length],stops=[]
  for(const [text,far] of metroPins.filter(p=>p.stop).map(p=>[p.label.textContent,Math.hypot(p.center.x-c[0],p.center.z-c[1])]).sort((a,b)=>a[1]-b[1]))
   if(far<1500&&stops.length<2&&!stops.some(s=>s[0][0]===text[0]))stops.push([text,Math.round(far/10)*10])
  return {name,i,rows,left,last,kinds,aside,near:near.slice(0,5),land,stops}
 }
 // The building from the side where the fewest named towers stand in the way, with its name on the picture
 function photograph(i,name){
  const parts=projects[i][4],c=[parts.reduce((s,p)=>s+p[1],0)/parts.length,parts.reduce((s,p)=>s+p[2],0)/parts.length],tall=Math.max(...parts.map(p=>p[5]))
  const size=Math.max(tall*1.15,...parts.map(p=>2*Math.hypot(p[1]-c[0],p[2]-c[1])+Math.max(p[3],p[4]))),far=Math.max(110,size*2.1)
  const eye=camera.position.clone(),goal=controls.target.clone(),aspect=camera.aspect,ray=new THREE.Raycaster(),old=renderer.getSize(new THREE.Vector2()),ratio=renderer.getPixelRatio()
  let best=null
  for(let k=0;k<8;k++){
   const turn=k*Math.PI/4+.5,from=new THREE.Vector3(c[0]+Math.sin(turn)*far*.72,tall*.5+far*.62,c[1]+Math.cos(turn)*far*.72)
   let hidden=0
   for(const p of parts)for(const h of [.95,.5]){
    const to=new THREE.Vector3(p[1],p[5]*h,p[2]),way=to.clone().sub(from)
    ray.set(from,way.clone().normalize())
    ray.far=way.length()
    const hit=ray.intersectObjects(targets(),false)[0]
    if(hit&&hit.object.userData.index!==i)hidden++
   }
   if(!best||hidden<best.hidden)best={hidden,from}
  }
  const picture=document.createElement('canvas')
  picture.width=900
  picture.height=600
  try{
   renderer.setPixelRatio(1)
   renderer.setSize(900,600,false)
   camera.aspect=1.5
   camera.updateProjectionMatrix()
   camera.position.copy(best.from)
   camera.lookAt(c[0],tall*.42,c[1])
   camera.updateMatrixWorld()
   renderer.render(scene,camera)
   const pen=picture.getContext('2d'),at=new THREE.Vector3(c[0],tall+4,c[1]).project(camera),x=(at.x+1)*450,y=Math.max(44,(1-at.y)*300-12)
   pen.drawImage(renderer.domElement,0,0,900,600)
   pen.font='bold 26px "Microsoft JhengHei","PingFang TC",sans-serif'
   const wide=pen.measureText(name).width+26,left=Math.min(Math.max(4,x-wide/2),896-wide)
   pen.fillStyle='#fff'
   pen.fillRect(left,y-38,wide,38)
   pen.beginPath()
   pen.moveTo(x-9,y)
   pen.lineTo(x+9,y)
   pen.lineTo(x,y+13)
   pen.fill()
   pen.fillStyle='#12344f'
   pen.fillText(name,left+13,y-10)
   return picture.toDataURL('image/jpeg',.86)
  }finally{
   renderer.setPixelRatio(ratio)
   renderer.setSize(old.x,old.y,false)
   camera.aspect=aspect
   camera.updateProjectionMatrix()
   camera.position.copy(eye)
   controls.target.copy(goal)
   controls.update()
   render()
  }
 }
 function chart(rows){
  const first=Math.floor(rows[0][2]/100),end=Math.floor(now()/12-.01)+1,prices=rows.map(r=>r[3]),step=Math.max(...prices)-Math.min(...prices)>45?20:10
  const low=Math.floor(Math.min(...prices)/step)*step,high=Math.max(low+step,Math.ceil(Math.max(...prices)/step)*step)
  const X=m=>44+(m-first)/(end-first)*636,Y=v=>186-(v-low)/(high-low)*172
  let g=''
  for(let v=low;v<=high;v+=step)g+='<line x1="44" x2="680" y1="'+Y(v)+'" y2="'+Y(v)+'" stroke="#dde4e9"/><text x="37" y="'+(Y(v)+4)+'" text-anchor="end" font-size="12" fill="#566674">'+v+'</text>'
  for(let y=first;y<end;y++)g+='<text x="'+X(y+.5)+'" y="206" text-anchor="middle" font-size="12" fill="#566674">'+y+'</text>'
  return '<svg viewBox="0 0 690 212" role="img" aria-label="歷年每坪單價，共 '+rows.length+' 筆">'+g+rows.map((r,i)=>'<circle cx="'+X(Math.floor(r[2]/100)+(r[2]%100-.5+((i*7)%11-5)/16)/12).toFixed(1)+'" cy="'+Y(r[3]).toFixed(1)+'" r="4" fill="'+(r[10]===1?'#fff':'#2a78d6')+'" stroke="'+(r[10]===1?'#2a78d6':'#fff')+'" stroke-width="'+(r[10]===1?2:1)+'"><title>'+month(r[2])+'　'+esc(r[7])+'　'+one(r[3])+' 萬／坪</title></circle>').join('')+'</svg>'
 }
 const line=(k,v)=>v?'<dt>'+k+'</dt><dd>'+v+'</dd>':''
 function page(name,picture,school,soil){
  const {i,rows,left,last,kinds,aside,near,land,stops}=gather(name),units=last.map(r=>r[3]).sort((a,b)=>a-b),priced=units.length>=ENOUGH
  const inner=units.length>4?units.slice(1,-1):units,lot=kinds[0],h=homes[name],reg=registry[name]||[],share=facts[name]?.[0],about=last.some(r=>r[10]===1)
  const spaces=last.filter(r=>r[9]||r[10]===1).length*2>=last.length&&last.length?1:0,today=new Date(),stamp=today.getFullYear()+'/'+(today.getMonth()+1)+'/'+today.getDate()
  const years=[...new Set(rows.map(r=>Math.floor(r[2]/100)))].sort().slice(-6),end=now(),part=(a,b)=>rows.filter(r=>end-months(r[2])>=a&&end-months(r[2])<b).map(r=>r[3]),late=part(0,24),before=part(24,48)
  const pre=near.filter(n=>!n.ready),floors=Math.max(...projects[i][4].map(p=>p[6]))
  return `<!DOCTYPE html><html lang="zh-Hant" translate="no"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>開價參考報告｜${esc(name)}</title><style>
@page{size:A4;margin:9mm 14mm}*{box-sizing:border-box}body{margin:0;background:#dfe5ea;color:#16222d;font:13.5px/1.5 "Microsoft JhengHei","PingFang TC",sans-serif;font-variant-numeric:tabular-nums;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.sheet{width:210mm;margin:14px auto;background:#fff;padding:11mm 14mm;display:grid;gap:4mm}h1{font-size:27px;margin:0;line-height:1.25}h2{font-size:16px;margin:0 0 5px;border-bottom:2px solid #16222d;padding-bottom:3px}p{margin:0}small,.dim{color:#566674;font-size:12px}
.top{display:flex;justify-content:space-between;align-items:flex-end;gap:10mm}.top .dim{text-align:right}.lead{display:grid;grid-template-columns:70mm minmax(0,1fr);gap:6mm}.lead img{width:100%;display:block}
fieldset{border:1px solid #b9c6d0;margin:0;padding:7px 11px 9px;display:grid;grid-template-columns:1fr 1fr;gap:5px 14px;white-space:nowrap}legend{font-weight:700;padding:0 5px}label{display:flex;justify-content:space-between;align-items:center;gap:6px}input{width:58px;font:inherit;text-align:right;border:1px solid #8fa1af;padding:2px 6px;background:#fffbe9;color:inherit}
.price{background:#12344f;color:#fff;padding:10px 16px;display:grid;grid-template-columns:1.25fr 1fr;gap:12px;margin-top:4mm}.price b{display:block;white-space:nowrap;font-size:23px;line-height:1.3}.price small{color:#c9dae6}.none{border:1px solid #b9c6d0;padding:12px 16px}
table{width:100%;border-collapse:collapse}th,td{padding:2.5px 6px;border-bottom:1px solid #d5dde3;text-align:right}th{font-size:12px;color:#445563;line-height:1.35}th:first-child,td:first-child,.l{text-align:left}td.k{font-weight:700}tr,li,.sign,.part{break-inside:avoid}svg{width:100%;display:block}
.two{display:grid;grid-template-columns:1fr 1fr;gap:4mm 9mm}dl{margin:0;display:grid;grid-template-columns:auto 1fr;gap:3px 12px}dt{color:#445563}dd{margin:0}ul{margin:0;padding-left:19px}li{margin:2px 0}.sign{border-top:1px solid #8fa1af;padding-top:7px;display:flex;justify-content:space-between;gap:8px}.sign input{width:120px;text-align:left}
#save{position:fixed;right:18px;bottom:18px;font:inherit;font-weight:700;padding:10px 18px;border:0;background:#12344f;color:#fff;cursor:pointer}
@media print{body{background:#fff;font-size:13px;line-height:1.42}.sheet{width:auto;margin:0;padding:0;gap:3mm}.sheet+.sheet{break-before:page}#save{display:none}input{border:0;background:none;padding:0}}
@media screen and (max-width:800px){.sheet{width:100%;margin:0 0 12px;padding:16px}.lead,.two{grid-template-columns:minmax(0,1fr)}.price,fieldset{grid-template-columns:1fr}.sign{flex-wrap:wrap}.top{display:block}.top .dim{text-align:left}.wide{overflow-x:auto}}</style></head><body>
<section class="sheet"><div class="top"><div><small>開價參考報告</small><h1>${esc(name)}</h1><p>${esc(areas[projectArea(i)].title.split(" ")[0])}</p></div><p class="dim">成交登記至 ${salesThrough}<br>製作日 ${stamp}</p></div>
<div class="lead"><div>${picture?'<img alt="3D 位置圖" src="'+picture+'"><small>建築外型為示意。底圖 © OpenStreetMap contributors。</small>':''}</div><div>${priced?`<fieldset><legend>這一戶的條件（可修改）</legend><label>坪數（不含車位）<input id="area" type="number" step="0.1" value="${one(mid(last.map(r=>r[4])))}"></label><label>車位數<input id="lots" type="number" min="0" value="${lot?spaces:0}"></label><label>每個車位（萬）<input id="lot" type="number" value="${lot?lot[2]:0}"></label><label>議價空間（%）<input id="room" type="number" step="0.5" value="5"></label></fieldset>
<div class="price"><div><small>成交參考區間（含車位）</small><b id="range"></b><small>每坪 ${one(inner[0])} 至 ${one(inner.at(-1))} 萬，中位 ${one(mid(units))} 萬</small></div><div><small>開價參考</small><b id="ask"></b><small id="how"></small></div></div><p class="dim" style="margin-top:6px">坪數先填近期成交的中位數，請改成這一戶的。議價空間 5% 是假設，不是統計結果。未計樓層、座向、裝潢與屋況差異。${lot?'':'本社區沒有車位行情，有車位請自行填價。'}</p>`:`<div class="none"><b>近期成交太少，不提供開價數字</b><p>近兩年扣除車位後可比較的成交只有 ${units.length} 筆，少於 ${ENOUGH} 筆。以下資料供參考，請搭配附近個案與現場狀況判斷。</p></div>`}</div></div>
<div><h2>${last.length?'近兩年最新 '+last.length+' 筆成交':'最近成交'}</h2>${(last.length?last:rows.slice(-5)).length?`<div class="wide"><table><thead><tr><th>成交年月</th><th class="l">戶別</th><th>坪數<br>不含車位</th><th>單價 萬／坪<br>扣除車位</th><th>總價 萬<br>含車位</th><th>車位價 萬</th></tr></thead><tbody>${[...last.length?last:rows.slice(-5)].reverse().map(r=>'<tr><td>'+month(r[2])+'</td><td class="l">'+unitText(r).replace('<br>','　')+'</td><td>'+one(r[4])+'</td><td class="k">'+(r[10]===1?'約 ':'')+one(r[3])+'</td><td>'+wan(r[5])+'</td><td>'+(r[9]?wan(r[9]):r[10]===1?'未分開':'－')+'</td></tr>').join('')}</tbody></table></div>`:'<p>沒有可比較的成交。</p>'}<small>${about?'「約」：登記時沒有把車位價格分開，用本社區車位中位數扣除後估算。這幾筆登記的單價含車位，數字會不同。':''}${left?'另有 '+left+' 筆車位價格或面積不明，無法扣除，未列入本報告。':''}</small></div>
${rows.length>2?`<div class="part"><h2>歷年每坪單價</h2>${chart(rows)}<small>每點一筆成交，共 ${rows.length} 筆，單位萬／坪${rows.some(r=>r[10]===1)?'。空心點為扣除車位後的估算':''}。</small></div>`:''}
<div class="sign"><label>承辦人 <input aria-label="承辦人"></label><label>電話 <input aria-label="電話"></label><label>門牌 <input aria-label="門牌"></label></div></section>
<section class="sheet">${rows.length?`<div><h2>走勢</h2><table><thead><tr><th>年度</th><th>筆數</th><th>單價中位數 萬／坪</th><th>最低至最高</th></tr></thead><tbody>${years.map(y=>{
   const v=rows.filter(r=>Math.floor(r[2]/100)===y).map(r=>r[3])
   return '<tr><td>'+y+'</td><td>'+v.length+'</td><td class="k">'+one(mid(v))+'</td><td>'+one(Math.min(...v))+' 至 '+one(Math.max(...v))+'</td></tr>'
  }).join('')}</tbody></table>${late.length&&before.length?'<p style="margin-top:6px">近兩年 '+late.length+' 筆的中位數是 '+one(mid(late))+' 萬，再前兩年 '+before.length+' 筆是 '+one(mid(before))+' 萬。'+(Math.min(late.length,before.length)<10?'筆數少，成交的樓層與坪數也不同，不能據此斷定漲跌。':'')+'</p>':''}</div>`:''}
<div><h2>附近個案</h2>${near.length?`<div class="wide"><table><thead><tr><th>個案</th><th>直線距離</th><th class="l">狀態</th><th>近兩年筆數</th><th>單價中位數 萬／坪</th></tr></thead><tbody>${near.map(n=>'<tr><td>'+esc(n.name)+'</td><td>約 '+n.far+' 公尺</td><td class="l">'+esc(n.state)+'</td><td>'+n.count+'</td><td class="k">'+one(n.price)+'</td></tr>').join('')}</tbody></table></div><small>800 公尺內、近兩年至少 3 筆可比較成交的大樓，單價已扣除車位。屋齡、坪數不同，只能看相對位置。${pre.length?'未完工的是預售價，不等於成屋價。':''}${land.length?'產權不同的未列入：'+esc(land.join('、'))+'。':''}</small>`:'<p>800 公尺內沒有近兩年至少 3 筆可比較成交的大樓。</p>'}</div>
<div class="two"><div class="part"><h2>社區資料</h2><dl>${line('完工',esc(due(i)[1].replace(/已完工.*$/,'').trim()))}${line('戶數',h?wan(h[0])+' 戶'+(h[1]?'，店面 '+h[1]+' 間':''):'')}${line('樓層',reg.length===1&&reg[0][2]?'地上 '+reg[0][2]+' 層'+(reg[0][3]?'、地下 '+reg[0][3]+' 層':''):'地上 '+floors+' 層')}${line('產權',esc(tenure[name]?.[0]))}${line('公設比',share?'約 '+one(share[0])+'%（'+share[1]+' 筆'+(share[1]>1?'中位數':'')+'）':'')}${line('車位',kinds.map(k=>k[0]+'，每位 '+k[2]+' 萬（'+(k[5]?'近 3 年 ':'2021 年起 ')+k[1]+' 筆）').join('<br>'))}${line('管理組織',reg.length?reg[0][5]+' 核准成立'+(reg.length>1?'，共 '+reg.length+' 筆登記':''):'')}${line('使用執照',reg.length===1?esc(reg[0][4]):'')}</dl></div>
<div class="part"><h2>周邊條件</h2><dl>${school.map(t=>line(t.slice(0,2),esc(t.slice(2).trim())+'（116 學年度學區）')).join('')}${stops.map(([t,far])=>line('捷運',esc(t.replace(/站$/,''))+'站（規劃中），直線約 '+far+' 公尺')).join('')}${line('土壤液化',soil?esc(soil)+'（區域性評估，不代表建築安全與否）':'')}</dl></div></div>
<div class="part"><h2>屋主可能會問</h2><ul>${about?'<li><b>「登記的單價和這裡不一樣？」</b> 有些成交沒有把車位分開登記，車位面積也算進去，單價通常會被攤低。扣掉車位後才能互相比較。</li>':''}${pre.some(n=>rows.length&&n.price>mid(late.length?late:rows.map(r=>r[3])))?'<li><b>「附近預售比較貴，我能不能比照？」</b> 預售是未來新屋，付款方式和屋齡都不同，買方通常會拿本社區的成交來比。</li>':''}<li><b>「這些數字準嗎？」</b> ${priced?'參考的是最近 '+units.length+' 筆成交，'+(units.length<8?'樣本不多，':'')+'單一成交就可能影響結果，請以區間為主，開價參考只是推算的起點。':'近兩年成交太少，所以不給開價數字，只整理可查證的資料。'}</li></ul></div>
<div class="part"><h2>怎麼算的</h2><ul>${priced?'<li>成交參考區間：近兩年最新 '+units.length+' 筆的扣車位單價'+(units.length>4?'，去掉最高與最低各一筆':'')+'，乘以坪數再加車位。</li><li>開價參考：中位單價乘以坪數，加車位，再加上議價空間。</li>':''}<li>不含特殊關係交易與一樓店面${aside?'（本社區 '+aside+' 筆）':''}。</li></ul></div>
<p class="dim">資料來源：內政部實價登錄、臺南市公寓大廈管理組織清冊（2026 年 5 月版）、市府學區公告、土壤液化潛勢圖。本報告是公開資料整理，不是不動產估價報告書。</p></section><button id="save" onclick="print()">列印或存成 PDF</button>
<script>
const $=q=>document.querySelector(q)
function work(){
 const [a,n,p,m]=['area','lots','lot','room'].map(k=>Number($('#'+k).value)||0),t=u=>Math.round((u*a+n*p)/10)*10,s=v=>v.toLocaleString()
 $('#range').textContent=s(t(${inner[0]||0}))+' 至 '+s(t(${inner.at(-1)||0}))+' 萬'
 $('#ask').textContent=s(Math.round((${units.length?mid(units):0}*a+n*p)*(1+m/100)/10)*10)+' 萬'
 $('#how').textContent='中位估價 '+s(t(${units.length?mid(units):0}))+' 萬，加 '+m+'%'
}
if($('#area')){
 document.querySelectorAll('fieldset input').forEach(i=>i.oninput=work)
 work()
}
<\/script></body></html>`
 }
 details.addEventListener('click',async e=>{
  const button=e.target.closest('.report')
  if(!button)return
  const name=button.dataset.name,tab=open('','_blank')
  if(!tab){
   button.textContent='瀏覽器擋住了新分頁，請允許後再按'
   return
  }
  tab.document.write('<meta charset="utf-8"><title>開價報告</title><p style="font:16px sans-serif;padding:20px">開價報告產生中…</p>')
  // Schools and soil fill their lines of the card a moment after it opens
  const read=()=>[[...details.querySelectorAll('.schoolShort')].map(x=>x.textContent),details.querySelector('.soilLine summary')?.textContent||'']
  let [school,soil]=read()
  for(let k=0;k<25&&(school.some(t=>t.includes('載入'))||soil.includes('載入'));k++){
   await new Promise(go=>setTimeout(go,200))
   ;[school,soil]=read()
  }
  let picture=''
  try{
   picture=photograph(projectAt.get(name),name)
  }catch{}
  const html=page(name,picture,school.filter(t=>/^國[小中]/.test(t)&&!t.includes('查無')),/潛勢/.test(soil)?soil.replace('土壤液化','').trim():'')
  tab.document.open()
  tab.document.write(html)
  tab.document.close()
 })
})()
