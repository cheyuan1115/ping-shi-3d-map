// Ranking of all Tainan districts. Data: rank.js, written by tools/rank.py.
{
 const by={
  preYear:{label:'預售：近 1 年登錄筆數',value:d=>d.preYear,unit:'筆',side:d=>d.top.filter(t=>t[2]).length?'最多：'+[...d.top].sort((a,b)=>b[2]-a[2])[0][0]:''},
  pre:{label:'預售：2023 年起累計筆數',value:d=>d.pre,unit:'筆',side:d=>d.projects+' 案'},
  prePrice:{label:'預售大樓：近 1 年每坪',value:d=>d.prePrice,unit:'萬',n:d=>d.prePriceN,side:d=>d.prePriceN+' 筆'},
  done:{label:'成屋：近 1 年成交筆數',value:d=>d.done,unit:'筆',side:d=>'大樓 '+d.flatN.toLocaleString()+'、透天 '+d.houseN.toLocaleString()},
  flat:{label:'成屋大樓：近 1 年每坪',value:d=>d.flat,unit:'萬',n:d=>d.flatN,side:d=>d.flatN.toLocaleString()+' 筆'},
  house:{label:'成屋透天：近 1 年總價',value:d=>d.house,unit:'萬',n:d=>d.houseN,side:d=>d.houseN.toLocaleString()+' 筆'}
 }
 const inside={東區:['pingshi','huwei'],安南區:['jiufen'],北區:['zhengzi']}
 const enough=10,pick=document.querySelector('#rankBy'),list=document.querySelector('#rankList')
 const show=(v,unit)=>v?v.toLocaleString(undefined,{minimumFractionDigits:unit==='萬'&&v<200?1:0})+' '+unit:'－'
 for(const [key,o] of Object.entries(by))pick.append(new Option(o.label,key))
 const sorted=key=>{
  const o=by[key],all=Object.entries(ranking).filter(([,d])=>o.value(d)>0).sort((a,b)=>o.value(b[1])-o.value(a[1]))
  return [all.filter(([,d])=>!o.n||o.n(d)>=enough),all.filter(([,d])=>o.n&&o.n(d)<enough)]
 }
 function showDistrict(name){
  const d=ranking[name]
  const place=key=>{
   const i=sorted(key)[0].findIndex(([n])=>n===name)
   return i<0?(by[key].value(d)?'樣本少':'－'):'第 '+(i+1)+' 名'
  }
  const line=key=>'<tr><td>'+by[key].label+'</td><td>'+show(by[key].value(d),by[key].unit)+'</td><td>'+place(key)+'</td></tr>'
  const cell=text=>String(text).replace(/[&<>]/g,c=>'&#'+c.charCodeAt()+';')
  const projects=(title,rows)=>rows.length?'<p><b style="font-size:15px">'+title+'</b></p><table class="dense"><tr><th>案名</th><th>近1年</th><th>累計</th><th>萬／坪</th><th>最近簽約</th></tr>'+rows.map(t=>'<tr><td style="white-space:normal">'+cell(t[0])+'</td><td>'+t[2]+'</td><td>'+t[1]+'</td><td>'+(t[3]<0?'透天':t[3]?t[3].toFixed(1):'－')+'</td><td>'+Math.floor(t[4]/100)+'/'+String(t[4]%100).padStart(2,'0')+'</td></tr>').join('')+'</table>':''
  details.innerHTML='<button aria-label="關閉">×</button><b>'+name+'</b>'+
   '<table class="dense">'+Object.keys(by).map(line).join('')+'</table>'+
   (d.years.length?'<table class="dense"><tr><th>預售簽約年</th>'+d.years.map(y=>'<th>'+y[0]+'</th>').join('')+'</tr><tr><td>筆數</td>'+d.years.map(y=>'<td>'+y[1].toLocaleString()+'</td>').join('')+'</tr></table>':'')+
   (inside[name]?'<p>已有細部地圖：</p>'+inside[name].map(a=>'<button class="go" data-go="'+a+'">'+areas[a].title.split(' ')[0]+'</button>').join(''):'')+
   projects('近 1 年登錄最多',[...d.top].filter(t=>t[2]).sort((a,b)=>b[2]-a[2]).slice(0,8))+
   projects('2023 年起累計最多',d.top.slice(0,12))+
   '<small>累計多、近 1 年少，可能是賣完了，也可能是賣不動，登錄資料分不出來。案名中的 □ 是官方檔案遺失的字。</small><p><a target="_blank" rel="noopener" href="https://lvr.land.moi.gov.tw/">內政部實價登錄</a></p>'
  openDetails()
  for(const b of details.querySelectorAll('[data-go]'))b.onclick=()=>openArea(b.dataset.go)
 }
 function fill(){
  const o=by[pick.value],[main,few]=sorted(pick.value),top=main.length?o.value(main[0][1]):1
  list.textContent=''
  const add=([name,d],no)=>{
   const row=document.createElement('button')
   row.innerHTML='<i class="no">'+no+'</i><span>'+name+(inside[name]?' ◆':'')+'</span><b>'+show(o.value(d),o.unit)+'</b><small style="flex:1 0 100%;text-align:right">'+o.side(d).replace(/</g,'&lt;')+'</small><i class="meter"><i style="width:'+Math.min(100,o.value(d)/top*100)+'%"></i></i>'
   row.onclick=()=>showDistrict(name)
   list.append(row)
  }
  main.forEach((item,i)=>add(item,i+1))
  if(few.length)list.append(Object.assign(document.createElement('p'),{className:'group',textContent:'樣本不足 '+enough+' 筆，不列名次'}))
  few.forEach(item=>add(item,'－'))
 }
 pick.onchange=()=>{
  details.hidden=true
  fill()
  render()
 }
 fill()
 document.querySelector('#rankNote').textContent='◆ 有細部地圖。點任一區看建案。內政部實價登錄，登記資料至 '+rankThrough+'，跟著每月 3 次自動更新。已扣解約；單價為中位數，不含特殊關係交易。預售約晚 1 個月登錄，近 1 年是登記截止日往前算 12 個月。'
 tools.rank={button:document.querySelector('#rank'),panel:document.querySelector('#rankPanel'),paint:()=>{},title:'全台南各區排行 · 點行政區看建案'}
 tools.rank.button.onclick=()=>tool===tools.rank?switchLand(false):enterTool(tools.rank)
 if(location.hash==='#rank')openTool()
}
