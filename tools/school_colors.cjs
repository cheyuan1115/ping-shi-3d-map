// Gives every school a colour that its neighbours do not have: node tools/school_colors.cjs
// Rewrites only the fifth value of each school in schools.js. Keep "palette" the same as in schoolview.js.
const fs=require('fs'),path=require('path'),file=path.join(__dirname,'..','schools.js'),text=fs.readFileSync(file,'utf8')
const palette=[0x2f86ff,0xff4d4d,0x2fd16b,0xa259ff,0xff9f1c,0x19d8e0,0xff7fd0,0xffe03a,0xf4f7fb,0xa8744a]
const lab=hex=>{
 const [r,g,b]=[16,8,0].map(s=>(hex>>s&255)/255).map(v=>v>.04045?((v+.055)/1.055)**2.4:v/12.92)
 const f=t=>t>.008856?Math.cbrt(t):7.787*t+16/116,x=f((.4124*r+.3576*g+.1805*b)/.95047),y=f(.2126*r+.7152*g+.0722*b),z=f((.0193*r+.1192*g+.9505*b)/1.08883)
 return [116*y-16,500*(x-y),200*(y-z)]
}
const labs=palette.map(lab),apart=labs.map(a=>labs.map(b=>Math.hypot(...a.map((v,i)=>v-b[i]))))
const start=text.indexOf('{',text.indexOf('const schoolZones=')),data=JSON.parse(text.slice(start))
let seed=7
const random=()=>(seed=(seed*48271)%2147483647)/2147483647
for(const [level,{schools,zones}] of Object.entries(data)){
 if(!schools)continue
 // Zones are neighbours when their outlines come within 60 m, which also crosses roads and channels
 const cell=60,cells=new Map(),near=new Map()
 const spots=zones.flatMap((zone,k)=>zone[2].flatMap(rings=>rings.flatMap(steps=>{
  const points=[[steps[0],steps[1]]]
  for(let i=2;i<steps.length;i+=2)points.push([points.at(-1)[0]+steps[i],points.at(-1)[1]+steps[i+1]])
  return points.flatMap(([x,z],i)=>{
   const [a,b]=points[(i+1)%points.length],n=Math.max(1,Math.ceil(Math.hypot(a-x,b-z)/25))
   return Array.from({length:n},(q,t)=>[x+(a-x)*t/n,z+(b-z)*t/n,k])
  })
 })))
 for(const s of spots){
  const key=Math.floor(s[0]/cell)+','+Math.floor(s[1]/cell)
  cells.has(key)?cells.get(key).push(s):cells.set(key,[s])
 }
 const join=(s,t,n)=>{
  if(s===t)return
  const key=Math.min(s,t)+'|'+Math.max(s,t)
  near.set(key,(near.get(key)||0)+n)
 }
 const all=zone=>[...zone[0],...zone[1]]
 for(const zone of zones)for(const s of all(zone))for(const t of all(zone))if(s<t)join(s,t,20)
 for(const s of spots){
  const seen=new Set()
  for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)for(const t of cells.get((Math.floor(s[0]/cell)+a)+','+(Math.floor(s[1]/cell)+b))||[])
   if(t[2]>s[2]&&!seen.has(t[2])&&Math.hypot(t[0]-s[0],t[1]-s[1])<cell){
    seen.add(t[2])
    for(const p of all(zones[s[2]]))for(const q of all(zones[t[2]]))join(p,q,1)
   }
 }
 const links=schools.map(()=>[])
 for(const [key,n] of near){
  const [s,t]=key.split('|').map(Number),w=1+Math.log2(n)
  links[s].push([t,w])
  links[t].push([s,w])
 }
 const cost=(s,c,col)=>links[s].reduce((sum,[t,w])=>sum+w*(c===col[t]?1000:(40/apart[c][col[t]])**4),0)
 let best=null,least=Infinity
 for(let run=0;run<12;run++){
  const col=schools.map(()=>Math.floor(random()*palette.length))
  for(let step=0,heat=30;step<schools.length*600;step++,heat*=1-8/(schools.length*600)){
   const s=Math.floor(random()*schools.length),c=Math.floor(random()*palette.length),gain=cost(s,col[s],col)-cost(s,c,col)
   if(gain>=0||random()<Math.exp(gain/heat))col[s]=c
  }
  const total=col.reduce((sum,c,s)=>sum+cost(s,c,col),0)
  if(total<least){
   least=total
   best=[...col]
  }
 }
 schools.forEach((s,i)=>{s[4]=best[i]})
 const pairs=[...near.keys()].map(k=>k.split('|').map(Number)),gaps=pairs.map(([s,t])=>s===t?999:apart[best[s]][best[t]]).sort((a,b)=>a-b)
 console.log(level,'pairs',pairs.length,'most neighbours',Math.max(...links.map(l=>l.length)),'same colour',gaps.filter(g=>g===0).length,'smallest difference',gaps.find(g=>g>0).toFixed(0),'used',palette.map((p,i)=>best.filter(c=>c===i).length).join())
}
fs.writeFileSync(file,text.slice(0,start)+JSON.stringify(data)+'\n')
