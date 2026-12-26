// Links from a named building to the homes now for sale on housing platforms. Only links: no price, photo or text is copied from there.
// Trial in the Anping District. Values: the district in the search address of 591, of Yungching and of Singfujia (post code).
{
 const districts={coast:[210,'安平區',708]}
 // Registered names carry endings that sellers leave out
 const shorter={'海閱大樓':'海閱'}
 const wordOf=name=>{
  const plain=name.replace(/（.*?）/g,'').replace(/[・／].*$/,'').trim()
  return shorter[name]||plain.replace(/第?[一二三四五六七八九十\d]+期$/,'').replace(/^(.{3,})(公寓大廈|大樓)$/,'$1').trim()
 }
 const skip=/號$|酒店|會所|度假中心|住宅案|建設$/
 const linkOf=i=>{
  const name=projects[i][0],section=districts[projectArea(i)],year=due(i)[0]
  if(!section||skip.test(name)||onlyRent(name)||!finished.has(name)&&!(year&&year<=new Date().getFullYear()))return ''
  const word=wordOf(name),q=encodeURIComponent(word),[number,district,post]=section
  const sites=[
   ['591','https://sale.591.com.tw/?keywords='+q+'&regionid=15&section='+number+'&firstRow=0&shType=list'],
   ['永慶','https://buy.yungching.com.tw/list/'+encodeURIComponent('台南市-'+district)+'_c/'+q+'_kw'],
   ['樂屋網','https://www.rakuya.com.tw/sell/result?city=14&search=community&landmark='+q],
   ['信義','https://www.sinyi.com.tw/buy/list/'+q+'-keyword/Tainan-city'],
   ['幸福家','https://singfujia.com/buy?city=Tainan-city&areas='+post+'&search='+q]
  ]
  return '<p class="forsale"><b class="lotname">看待售物件</b><span>'+sites.map(([site,url])=>'<a target="_blank" rel="noopener" href="'+url+'">'+site+' ↗</a>').join('')+'</span><small>以「'+word+'」搜尋，可能混入同名或鄰近社區，也可能沒有物件；樂屋網和信義會找全台南。那裡是開價，不是成交價。</small></p>'
 }
 const number=new Map(projects.map((p,i)=>[p[0],i]))
 const homesBefore=homeLine
 homeLine=name=>{
  const i=number.get(name)??projects.findIndex(p=>p[0]===name)
  return homesBefore(name)+(i<0?'':linkOf(i))
 }
 const focusBefore=focusProject
 focusProject=i=>{
  focusBefore(i)
  if(i<0||selected!==i||details.querySelector('.forsale'))return
  details.querySelector('table')?.insertAdjacentHTML('beforebegin',linkOf(i))
 }
 globalThis.saleLinkOf=linkOf
}
