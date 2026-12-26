// Links from a named building to the homes now for sale on housing platforms. Only links: no price, photo or text is copied from there.
// Values: the district in the search address of 591, of Yungching and of Singfujia (post code).
{
 const districts={}
 for(const row of `pingshi,huwei,east 206 東區 701
west 208 中西區 700
north 209 北區 704
south 207 南區 702
coast 210 安平區 708
annan 211 安南區 709
yongkang 212 永康區 710
gueiren 213 歸仁區 711
xinhua 214 新化區 712
yujing 216 玉井區 714
rende 219 仁德區 717
guanmiao 220 關廟區 718
madou 223 麻豆區 721
jiali 224 佳里區 722
xigang 225 西港區 723
qigu 226 七股區 724
jiangjun 227 將軍區 725
xuejia 228 學甲區 726
xinying 230 新營區 730
houbi 231 後壁區 731
baihe 232 白河區 732
xiaying 235 下營區 735
liuying 236 柳營區 736
yanshui 237 鹽水區 737
shanhua 238 善化區 741
xinshi 241 新市區 744
anding 242 安定區 745`.split('\n')){
  const [keys,...values]=row.split(' ')
  for(const key of keys.split(','))districts[key]=values
 }
 // Registered names carry phases, blocks and endings that sellers leave out
 const shorter={'海閱大樓':'海閱'}
 // Names under which Rakuya lists a building, where the usual one finds nothing there (tried by hand)
 const onRakuya={'和宜世界巨星':'世界巨星'}
 const tail=/\s*(第?[一二三四五六七八九十\d]+期|N[Oo]\.?\s*\d*|[A-Z\d]+([、.][A-Z]+)*\s*[區棟]|第.[標區]|透天區?|華廈區)$/
 const wordOf=name=>{
  if(shorter[name])return shorter[name]
  let word=name.replace(/（.*?）|\(.*?\)/g,'').replace(/[・．／/｜].*$/,'').trim(),before
  do{before=word;const cut=word.replace(tail,'').trim();if(cut.length>1)word=cut}while(word!==before)
  return word.replace(/^(.{3,})(公寓大廈|大樓)$/,'$1').trim()
 }
 const skip=/號$|號之|酒店|飯店|度假中心|黃金會所|住宅案|建設|廠|辦公|轉運|附小|金融中心/
 const linkOf=i=>{
  const name=projects[i][0],section=districts[projectArea(i)],year=due(i)[0]
  if(!section||skip.test(name.replace(/（.*?）/g,'').trim())||wordOf(name).length<2||onlyRent(name)||!finished.has(name)&&!(year&&year<=new Date().getFullYear()))return ''
  const word=wordOf(name),q=encodeURIComponent(word),[number,district,post]=section
  const sites=[
   ['591','https://sale.591.com.tw/?keywords='+q+'&regionid=15&section='+number+'&firstRow=0&shType=list'],
   ['永慶','https://buy.yungching.com.tw/list/'+encodeURIComponent('台南市-'+district)+'_c/'+q+'_kw'],
   ['樂屋網','https://www.rakuya.com.tw/sell/result?city=14&search=community&landmark='+encodeURIComponent(onRakuya[name]||word)],
   ['信義','https://www.sinyi.com.tw/buy/list/'+q+'-keyword/Tainan-city'],
   ['幸福家','https://singfujia.com/buy?city=Tainan-city&areas='+post+'&search='+q]
  ]
  return '<p class="forsale"><b class="lotname">看待售物件</b><span>'+sites.map(([site,url])=>'<a target="_blank" rel="noopener" href="'+url+'">'+site+' ↗</a>').join('')+'</span><small>以「'+word+'」搜尋，可能混入同名或鄰近社區，也可能沒有物件；樂屋網和信義會找全台南。樂屋網查不到時，可去掉案名前的建商名再搜。那裡是開價，不是成交價。</small></p>'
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
