// Link from a named building to the homes now for sale on 591. Only a link: no price, photo or text is copied from there.
// Trial in the Anping District. Value: district number in 591's own search address.
{
 const districts={coast:210}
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
  const url='https://sale.591.com.tw/?keywords='+encodeURIComponent(wordOf(name))+'&regionid=15&section='+section+'&firstRow=0&shType=list'
  return '<p class="forsale"><a target="_blank" rel="noopener" href="'+url+'">到 591 看待售物件 ↗</a><small>以「'+wordOf(name)+'」搜尋，可能混入同名或鄰近社區，也可能沒有物件。那裡是開價，不是成交價。</small></p>'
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
