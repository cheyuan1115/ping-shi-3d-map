// Splits the data by district, so that the page first loads only what the opening view needs.
// Run after tools/update_prices.py and tools/rank.py, and after any change to a district file: node tools/pack.cjs
// Reads prices.js, history.js, rank.js and the district files. Writes districts.js (the light list of every district), summary.js (figures for the
// rankings), sales/<district>.js, sales/finder.js (search by condition), past/<district>.js, around/<district>-p.bin (boxes of the named buildings) and the versions in index.html.
const fs=require('fs'),path=require('path'),{createHash}=require('crypto')
const root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8')
const first=['huwei','jiufen','zhengzi','anping','barclay']
// A new district goes at the end: the numbers of blocks and lots in data/ follow this order
const later=['east','west','north','south','coast','annan','yongkang','rende','gueiren','shanhua','xinhua','xinshi','anding','madou','jiali','xinying','guanmiao','xigang','qigu','yanshui','liuying','xuejia','xiaying','baihe','houbi','jiangjun','yujing']
const inside={pingshi:'core',huwei:'core',jiufen:'annan',zhengzi:'north',anping:'coast',barclay:'east'}
const packs=['core',...later]
const fringed=later.filter(k=>read(k+'.js').includes('const '+k+'Fringe='))
const page=['projects.js','metro.js','zoning.js',...first.map(k=>k+'.js')].map(read).join('\n;')
const early=new Function(page+';return Object.keys(uses)')()
const all=new Function(page+'\n;'+later.map(k=>read(k+'.js')).join('\n;')+'\n;'+read('prices.js')+'\n;'+read('history.js')+'\n;'+read('rank.js')+
 `;return {projects,zones,blockNames,areaStart,uses,houses,sales,facts,setAside,transfers,registered,blockSales,pastSales,pastBlocks,rankThrough,salesThrough,
 facilities:{${later.map(k=>k+':'+k+'Facilities').join(',')}},fringe:{${fringed.map(k=>k+':'+k+'Fringe').join(',')}}}`)()
const starts=Object.entries(all.areaStart)
// The updater files the sales of a block by its number, so its ranges have to be those of the map: once they were one off, sales stood in the wrong block
const ranges=[...read('tools/update_prices.py').match(/OUTER_BLOCKS = \{(.*?)\}/s)[1].matchAll(/\((\d+), (\d+)\)/g)].map(m=>m.slice(1).map(Number)),outer=starts.slice(-ranges.length)
ranges.forEach(([from,to],k)=>{
 const [name,{blocks}]=outer[k],next=outer[k+1]?outer[k+1][1].blocks:all.blockNames.length
 if(from!==blocks||to!==next-1)throw new Error('Blocks of '+name+' are '+blocks+' to '+(next-1)+', tools/update_prices.py says '+from+' to '+to)
})
const packOf=kind=>i=>{
 const region=starts.reduce((found,[name,s])=>i>=s[kind]?name:found,'pingshi')
 return inside[region]||region
}
const projectPack=packOf('projects'),blockPack=packOf('blocks')
const json=JSON.stringify,hash=text=>createHash('sha256').update(text).digest('hex').slice(0,10)
const version=f=>hash(fs.readFileSync(path.join(root,f)).toString('latin1').replace(/\r\n/g,'\n'))
function write(f,data){
 const file=path.join(root,f)
 fs.mkdirSync(path.dirname(file),{recursive:true})
 if(!fs.existsSync(file)||!fs.readFileSync(file).equals(Buffer.from(data)))fs.writeFileSync(file,data)
}
const note='// Written by tools/pack.cjs. Do not edit by hand.\n'
// Sales by district. A name off the map would never be shown, so it stops the run
const place=new Map(all.projects.map((p,i)=>[p[0],projectPack(i)]))
const split=(table,where)=>{
 const out=Object.fromEntries(packs.map(k=>[k,{}]))
 for(const [name,rows] of Object.entries(table)){
  const pack=where(name)
  if(!out[pack])throw new Error('No district for '+name)
  out[pack][name]=rows
 }
 return out
}
// The city's list of management committees: name, buildings, floors above and below ground, occupancy permit, founded
const registry=JSON.parse(read('data/registry.json'))
const byName=t=>split(t,n=>place.get(n)),byBlock=t=>split(t,b=>blockPack(Number(b)))
const tables={sales:byName(all.sales),setAside:byName(all.setAside),transfers:byName(all.transfers),registered:byName(all.registered),facts:byName(all.facts),registry:byName(registry.rows),builders:byName(JSON.parse(read('data/builders.json')).rows),brands:byName(JSON.parse(read('data/brands.json')).rows),blockSales:byBlock(all.blockSales)}
const past={pastSales:byName(all.pastSales),pastBlocks:byBlock(all.pastBlocks)}
const lines=t=>'{\n'+Object.entries(t).map(([k,v])=>' '+json(k)+':'+json(v)).join(',\n')+'\n}'
const parts=(set,k)=>'{'+Object.entries(set).map(([name,t])=>name+':'+lines(t[k])).join(',\n')+'}'
for(const k of packs){
 const head=k==='core'?`// Row: building, floor, year and month, price per ping excluding parking (10,000 TWD), floor area (ping), total (10,000 TWD). Floor 0 is a whole house.
// Then: reason when set aside, unit, rooms, parking price (10,000 TWD, 0 when not split out).
// setAside: rows left out of the medians, with the reason. registered: distinct units with a contract that was not cancelled.
// transfers: presale contracts sold on: year and month, price per ping with parking at its first price (0 unknown), floor area, total, first total, unit.
// facts: [median share of common area in %, sales, usual range], [kind of parking, sales, median price of one space (10,000 TWD), usual range,
// 1 when only the last three years count], [sales that name a management organisation, sales that say either].
// blockSales: completed homes sold in each block since 2021: address, type, year and month, price per ping, floor area, land (ping), total, year built, reason.
const salesThrough=${json(all.salesThrough)}
const sales={},setAside={},transfers={},registered={},blockSales={},facts={},registry={},builders={},brands={}
function takeSales(part){
 Object.assign(sales,part.sales)
 Object.assign(setAside,part.setAside)
 Object.assign(transfers,part.transfers)
 Object.assign(registered,part.registered)
 Object.assign(facts,part.facts)
 Object.assign(registry,part.registry)
 Object.assign(builders,part.builders)
 Object.assign(brands,part.brands)
 Object.assign(blockSales,part.blockSales)
}
`:''
 write('sales/'+k+'.js',note+head+'takeSales('+parts(tables,k)+')\n')
 write('past/'+k+'.js',note+'// Sales filed from 2012 to 2020, same columns as in sales/\ntakePast('+json(k)+','+parts(past,k)+')\n')
}
// Per project with sales: 1 for houses, then for 2023 on and for the last year: median price per ping, highest as filed, 1 when that was a resold contract,
// median total, highest total, 1 when resold, number of sales
const middle=v=>{
 if(!v.length)return 0
 const a=[...v].sort((x,y)=>x-y),h=a.length>>1
 return a.length%2?a[h]:(a[h-1]+a[h])/2
}
const top=v=>v.reduce((a,b)=>Math.max(a,b),0),end=Number(all.rankThrough.slice(0,4))*100+Number(all.rankThrough.slice(5,7))
const summary=Object.entries(all.sales).map(([name,list])=>' '+json(name)+':'+json([all.houses.has(name)?1:0,...[202301,end-99].flatMap(from=>{
 const rows=list.filter(r=>r[2]>=from&&r[3]),sold=(all.transfers[name]||[]).filter(r=>r[0]>=from&&r[1])
 const most=top(rows.map(r=>r[11]||r[3])),again=top(sold.map(r=>r[1])),dear=top(rows.map(r=>r[5])),more=top(sold.map(r=>r[3]))
 return [middle(rows.map(r=>r[3])),Math.max(most,again),again>most?1:0,middle(rows.map(r=>r[5])),Math.max(dear,more),more>dear?1:0,rows.length]
})]))
write('summary.js',note+`// Per project: 1 for houses, then for 2023 on and for the last year: median price per ping, highest, 1 when that was a resold contract,
// median total, highest total, 1 when that was a resold contract, number of sales
const summary={
`+summary.join(',\n')+'\n}\n// Names in the list of management committees for buildings that the map calls by their address\nconst registryNames='+json(registry.names)+'\n')
// For the search by condition: every community with its completion, schools and the sales of the last two years
{
 const script=read('explore.js'),own=script.slice(script.indexOf('const schedule={'),script.indexOf('// Notes of a district join'))
 const files=[...first,...later],notes=new Function(page+'\n;'+later.map(k=>read(k+'.js')).join('\n;')+'\n;'+own+
  ';Object.assign(schedule,'+files.map(k=>k+'Schedule').join(',')+');Object.assign(tenure,'+files.map(k=>"typeof "+k+"Tenure==='undefined'?{}:"+k+'Tenure').join(',')+');return {schedule,tenure}')()
 const {zones:elementary,junior}=new Function(read('schools.js')+';return {zones:schoolZones.elementary,junior:schoolZones.junior}')()
 const within=(x,z,ring)=>{
  let hit=false
  for(let i=0,j=ring.length-1;i<ring.length;j=i++)if((ring[i][1]>z)!==(ring[j][1]>z)&&x<(ring[j][0]-ring[i][0])*(z-ring[i][1])/(ring[j][1]-ring[i][1])+ring[i][0])hit=!hit
  return hit
 }
 const open=set=>set.zones.map(([basic,shared,shapes])=>({schools:[...basic,...shared],shapes:shapes.map(rings=>rings.map(steps=>{
  const points=[[steps[0],steps[1]]]
  for(let i=2;i<steps.length;i+=2)points.push([points.at(-1)[0]+steps[i],points.at(-1)[1]+steps[i+1]])
  return points
 })).map(rings=>({rings,box:[0,1].flatMap(k=>[Math.min(...rings[0].map(p=>p[k])),Math.max(...rings[0].map(p=>p[k]))])}))}))
 const zonesOf={e:open(elementary),j:open(junior)},schoolsAt=(set,parts)=>[...new Set(parts.flatMap(([,x,z])=>set.find(zone=>zone.shapes.some(({rings,box:[a,b,c,d]})=>x>=a&&x<=b&&z>=c&&z<=d&&within(x,z,rings[0])&&!rings.slice(1).some(r=>within(x,z,r))))?.schools||[]))]
 const [year,month]=all.salesThrough.split('/').map(Number),now=year*12+month,places=packs.map(k=>k==='core'?'pingshi':k)
 const rows=all.projects.map(([name,,,,parts],i)=>{
  if(!parts.length)return 0
  const [done,text='']=notes.schedule[name]||[],at=/(\d{4}) 年 (\d+) 月/.exec(text)
  const late=(all.sales[name]||[]).filter(r=>r[5]&&now-(Math.floor(r[2]/100)*12+r[2]%100)<24)
  // Parking that cannot be told apart is still in the size and the price per ping of a sale marked 2: those stay unknown
  return [packs.indexOf(projectPack(i)),done?(at&&Number(at[1])===done?done*100+Number(at[2]):done*100+12):0,/已完工/.test(text)?1:0,schoolsAt(zonesOf.e,parts),schoolsAt(zonesOf.j,parts),
   /^地上權/.test((notes.tenure[name]||[''])[0])?1:0,late.flatMap(r=>[r[10]===2?0:r[4],r[10]===2?0:r[3],r[5],Number((/^(\d+)房/.exec(r[8]||'')||[])[1]||0)])]
 })
 const names=set=>set.schools.map(s=>[s[0],s[1]])
 write('sales/finder.js',note+'const finder={places:'+json(places)+',elementary:'+json(names(elementary))+',junior:'+json(names(junior))+',rows:[\n'+rows.map(json).join(',\n')+'\n]}\n')
}
// Named buildings as boxes for the dim surroundings, written like around/<district>.bin
const mids=new Function('return {'+/const aroundAreas=\{([\s\S]*?)\}\s*(?:\n|$)/.exec(read('around.js'))[1]+'}')()
for(const k of later){
 const rows=all.projects.flatMap((p,i)=>projectPack(i)===k?p[4]:[]),[cx,cz]=mids[k].mid,data=new Int16Array(rows.length*6)
 rows.forEach((r,i)=>[(r[1]-cx)*3,(r[2]-cz)*3,r[3]*10,r[4]*10,r[5]*10,(r[7]||0)*Math.PI/180*1000].forEach((v,j)=>{
  const n=Math.round(v)
  if(Math.abs(n)>32767)throw new Error('Out of range in '+k+': '+r)
  data[i*6+j]=n
 }))
 write('around/'+k+'-p.bin',Buffer.from(data.buffer))
}
// The light list: every name and number that the page needs before a district is opened
const count=(k,kind,total)=>{
 const own=all.areaStart[k][kind],next=starts.map(([,s])=>s[kind]).filter(n=>n>own)
 return Math.min(total,...next)-own
}
const list=later.map(k=>{
 const s=all.areaStart[k],names=all.projects.slice(s.projects,s.projects+count(k,'projects',all.projects.length)).map(p=>p[0])
 return ` ${k}:{start:[${s.projects},${s.zones},${s.blocks}],zones:${count(k,'zones',all.zones.length)},blocks:${count(k,'blocks',all.blockNames.length)},files:${json([k+'.js?v='+version(k+'.js'),'sales/'+k+'.js?v='+version('sales/'+k+'.js')])},past:${json('past/'+k+'.js?v='+version('past/'+k+'.js'))},boxes:${json(version('around/'+k+'-p.bin'))},
  notes:()=>[${k}Schedule,${k}Homes,${k}Tenure],
  houses:'${names.map(n=>all.houses.has(n)?1:0).join('')}',
  names:${json(names)}}`
})
write('districts.js',note+`// Districts that load when they are opened. start: first number of their projects, zones and blocks, as in data/. houses: 1 for each name that is a row of houses. files: the district and its sales.
const districts={
${list.join(',\n')}
}
const finderFile=${json('sales/finder.js?v='+version('sales/finder.js'))}
const corePast=${json('past/core.js?v='+version('past/core.js'))}
// Older outlines near the edge of a district, replaced while it is open
const fringeOf=${json(all.fringe)}
const placeFacilities=${lines(all.facilities)}
${Object.entries(all.uses).filter(([k])=>!early.includes(k)).map(([k,v])=>'uses.'+k+'='+json(v)).join('\n')}
// Places are kept for what is still to come. A district file adds its rows as before: writing areaStart.<district> tells whose places they take
{
 const later={projects:['','','',true,[]],zones:['','',null,null,[]],blocks:''},lists={projects,zones,blocks:blockNames},add={},next={}
 for(const [kind,rows] of Object.entries(lists)){
  add[kind]=rows.push
  Object.defineProperty(rows,'push',{value:(...more)=>{
   for(const row of more)rows[next[kind]++]=row
   return rows.length
  }})
 }
 for(const [key,d] of Object.entries(districts)){
  const start={projects:d.start[0],zones:d.start[1],blocks:d.start[2]}
  d.names.forEach((name,i)=>{
   add.projects.call(projects,[name,...later.projects.slice(1)])
   if(d.houses[i]==='1')houses.add(name)
  })
  for(let i=0;i<d.zones;i++)add.zones.call(zones,later.zones)
  for(let i=0;i<d.blocks;i++)add.blocks.call(blockNames,later.blocks)
  Object.defineProperty(areaStart,key,{enumerable:true,get:()=>start,set:()=>{Object.assign(next,start)}})
 }
}
`)
// Versions follow the content, so a browser never pairs new code with stored old data
const index=path.join(root,'index.html')
let html=fs.readFileSync(index,'utf8')
for(const f of ['districts.js','sales/core.js','summary.js']){
 let n=0
 html=html.replace(new RegExp('"'+f.replace('.','\\.')+'(\\?v=[\\w-]+)?"','g'),()=>(n++,'"'+f+'?v='+version(f)+'"'))
 if(n!==1)throw new Error(f+' is not linked once in index.html')
}
write('index.html',html)
console.log('packs',packs.length,'projects',all.projects.length,'zones',all.zones.length,'blocks',all.blockNames.length,'summary',summary.length)
