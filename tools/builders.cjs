// Makes data/builders.json, the companies that filed each presale project: node tools/builders.cjs <d_lvr_buildcase.xml> <date of the file>, then node tools/pack.cjs
// The file is in lvr_buildcasexml.zip of the Ministry of the Interior (data.gov.tw/dataset/176351): every presale filed since July 2021, renewed monthly.
// A project gets its company only when name and district agree. Left out: private persons, trustees of the building site, and names with a lost character.
const fs=require('fs'),path=require('path')
const [file,through]=process.argv.slice(2),root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8')
const source=fs.readFileSync(path.join(__dirname,'pack.cjs'),'utf8')
const all=new Function('require','__dirname','process',source.slice(0,source.indexOf('const starts='))+';return all')(require,__dirname,process)
const titles=Object.fromEntries([...read('scene.js').matchAll(/(\w+):\{title:'([^' ]+)/g)].map(m=>[m[1],m[2]]))
Object.assign(titles,{pingshi:'東區',huwei:'東區',barclay:'東區',jiufen:'安南區',zhengzi:'北區',anping:'安平區'})
const starts=Object.entries(all.areaStart),place=i=>titles[starts.reduce((a,[k,s])=>i>=s.projects?k:a,'pingshi')]
const digits='零一二三四五六七八九',number=t=>{
 const m=/^([一二三四五六七八九]?)十([一二三四五六七八九]?)$/.exec(t)
 return m?String((m[1]?digits.indexOf(m[1]):1)*10+(m[2]?digits.indexOf(m[2]):0)):t.length===1&&digits.includes(t)?String(digits.indexOf(t)):t
}
// 「某某第八期」, 「某某NO.8」 and 「某某8」 are one name
const plain=t=>t.normalize('NFKC').toLowerCase().replace(/臺/g,'台').replace(/寳/g,'寶').replace(/第?([一二三四五六七八九十]+|\d+)期/g,(m,n)=>number(n)).replace(/no\.?(?=\d)/g,'').replace(/[^\p{L}\p{N}]/gu,'')
const text=t=>t.replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&').trim()
const firms=t=>t.normalize('NFKC').replace(/臺/g,'台').split(/[\s、,(;:]*(?:法定)?(?:代表人|負責人|董事長|法代)/)[0].replace(/\s/g,'').split(/(?<=公司)[、,;及與和]?/).map(f=>f.replace(/^[();,:、]+|[();,:、]+$/g,''))
 .filter(f=>/(公司|合作社|都市更新會)$/.test(f)&&!/[?？\ufffd]|建築經理|銀行|信託/.test(f))
const filed={}
for(const [,row] of fs.readFileSync(file,'utf8').matchAll(/<data>([\s\S]*?)<\/data>/g)){
 const get=k=>text((new RegExp('<'+k+'>([\\s\\S]*?)</'+k+'>').exec(row)||[])[1]||'')
 for(const firm of firms(get('起造人')))(filed[get('鄉鎮市區')+plain(get('建案名稱'))]??=new Set()).add(firm)
}
const rows={}
all.projects.forEach(([name],i)=>{
 const found=filed[place(i)+plain(name)]
 if(found)rows[name]=[...found].sort()
})
fs.writeFileSync(path.join(root,'data/builders.json'),JSON.stringify({note:'Companies that filed the presale (起造人), data.gov.tw 176351',through,rows}))
console.log('filed',Object.keys(filed).length,'on the map',Object.keys(rows).length)
