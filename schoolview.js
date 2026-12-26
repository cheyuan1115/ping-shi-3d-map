// School zones: ground and roofs in the colour of the school, school names, a list to pick one, and a line in the cards of the projects.
// schools.js is only fetched when it is needed. x and z in metres; a zone is [basic schools, shared schools, polygons].
const schoolFile='schools.js?v=20270114e';
(()=>{
 const $=q=>document.querySelector(q)
 const button=$('#school'),panel=$('#schoolPanel'),pickList=$('#schoolList')
 const palette=[0x4fa8ff,0xff7d6b,0x58cf8a,0xc58bff,0xff9fd0,0x35c9d0,0xf2934a,0x9fb4ff,0xa8d65c],sharedColor=0xffe066,otherColor=0x46586a
 const css=c=>'#'+c.toString(16).padStart(6,'0')
 const levels={elementary:'國小',junior:'國中'}
 const source='https://www.tneast.gov.tw/News_Content.aspx?n=21136&s=8851854'
 let level='elementary',chosen=-1,group=null,ready=null,built=''
 function load(){
  ready??=new Promise((done,fail)=>{
   const script=document.createElement('script')
   script.src=schoolFile
   script.onload=()=>{
    for(const {zones} of Object.values(schoolZones))for(const zone of zones||[]){
     // Steps become points; each ring gets its extent for quick lookups
     zone[2]=zone[2].map(rings=>rings.map(steps=>{
      const points=[[steps[0],steps[1]]]
      for(let i=2;i<steps.length;i+=2)points.push([points[points.length-1][0]+steps[i],points[points.length-1][1]+steps[i+1]])
      return points
     }))
     zone.boxes=zone[2].map(([outer])=>{
      const xs=outer.map(p=>p[0]),zs=outer.map(p=>p[1])
      return [Math.min(...xs),Math.min(...zs),Math.max(...xs),Math.max(...zs)]
     })
    }
    done()
   }
   script.onerror=()=>{
    ready=null
    script.remove()
    fail(new Error('schools'))
   }
   document.head.append(script)
  })
  return ready
 }
 const holds=(zone,x,z)=>zone[2].some((rings,i)=>{
  const [a,b,c,d]=zone.boxes[i]
  return x>=a&&x<=c&&z>=b&&z<=d&&inside(x,z,rings[0])&&!rings.slice(1).some(hole=>inside(x,z,hole))
 })
 const zoneOf=(name,x,z)=>schoolZones[name].zones.findIndex(zone=>holds(zone,x,z))
 // Two schools with the same basic zone are a choice too
 const only=zone=>zone[0].length===1&&!zone[1].length?zone[0][0]:-1
 const title=s=>s[0]+(s[5]===1?'（總量管制）':s[5]===2?'（實驗學校）':'')
 function lines(name,found,x,z){
  const {schools,zones}=schoolZones[name]
  const far=i=>{
   const d=Math.hypot(schools[i][2]-x,schools[i][3]-z)
   return '<small style="display:inline;margin:0"> 直線約 '+(d<950?Math.round(d/50)*50+' 公尺':(d/1000).toFixed(1)+' 公里')+'</small>'
  }
  const text=list=>list.map(i=>title(schools[i])+far(i)).join('<br>')
  return found.map(k=>{
   if(k<0)return '查無學區'
   const [basic,shared]=zones[k]
   if(only(zones[k])>=0)return text(basic)
   return '<small style="display:inline;margin:0;color:#ffe066">共同學區，下列學校擇一</small><br>'+text([...basic,...shared])
  }).join('<br><small style="display:inline;margin:0;color:#ffe39a">或（位於學區交界）</small><br>')
 }
 // Every point is looked up: a site across a border names both sides
 function schoolText(points){
  const [x,z]=points[0]
  return Object.entries(levels).map(([name,text])=>{
   const found=[...new Set(points.map(p=>zoneOf(name,...p)))].filter(k=>k>=0),{schools,zones}=schoolZones[name]
   const near=found.length===1&&[[25,0],[-25,0],[0,25],[0,-25]].some(([a,b])=>points.some(p=>{
    const k=zoneOf(name,p[0]+a,p[1]+b)
    return k>=0&&k!==found[0]
   }))
   const capped=found.some(k=>[...zones[k][0],...zones[k][1]].some(i=>schools[i][5]===1))
   return '<p><b class="lotname">'+text+'</b> '+lines(name,found.length?found:[-1],x,z)+(near?'<br><small>靠近學區界線，務必以門牌的里鄰核對。</small>':'')+(capped?'<br><small>總量管制學校額滿時，學區內的學生也可能改分發。</small>':'')+'</p>'
  }).join('')+(inside(x,z,schoolZones.park)?'<p><small>也在南科實中國中小部的學區範圍內（依公告備註）。</small></p>':'')
 }
 const caution='<small>116 學年度學區，由門牌里鄰推算；預售與新建案的門牌可能不同。入學以戶籍與教育局公告為準。<a target="_blank" rel="noopener" href="'+source+'">市府公告</a></small>'
 // A project is looked up at the middle of each of its buildings
 const spotsOf=i=>projects[i][4].map(part=>[part[1],part[2]])
 const plainHome=homeLine
 let asked=0
 homeLine=name=>{
  const i=projectAt.get(name)
  if(i===undefined||!projects[i][4].length)return plainHome(name)
  const id='schoolLine'+ ++asked
  const fill=()=>{
   const place=document.getElementById(id)
   if(place)place.innerHTML='<summary>學區</summary>'+schoolText(spotsOf(i))+caution
  }
  load().then(()=>setTimeout(fill),()=>{
   const place=document.getElementById(id)
   if(place)place.innerHTML='<summary>學區</summary><p>學區資料載入失敗，請重新整理網頁。</p>'
  })
  return plainHome(name)+'<details id="'+id+'"><summary>學區</summary><p>載入中…</p></details>'
 }
 function drop(){
  if(!group)return
  scene.remove(group)
  for(const mesh of group.children){
   mesh.geometry.dispose()
   mesh.material.dispose()
  }
  group=null
  built=''
 }
 function colorOf(zone){
  const one=only(zone)
  if(chosen>=0)return one===chosen?palette[schoolZones[level].schools[chosen][4]]:zone[0].includes(chosen)||zone[1].includes(chosen)?sharedColor:otherColor
  return one>=0?palette[schoolZones[level].schools[one][4]]:sharedColor
 }
 // What the open area covers, with some of its surroundings
 function reach(){
  const wide=wides[area],[x,z,least]=areas[area].tool
  if(!wide||wide.state!=='ready'){
   const r=wide?9000:Math.max(1500,least)
   return [x-r,z-r,x+r,z+r]
  }
  const xs=wide.land().edge.map(p=>p[0]),zs=wide.land().edge.map(p=>p[1])
  return [Math.min(...xs)-1200,Math.min(...zs)-1200,Math.max(...xs)+1200,Math.max(...zs)+1200]
 }
 function draw(){
  const key=[area,wides[area]?.state,level,chosen].join()
  if(built===key)return
  drop()
  built=key
  group=new THREE.Group()
  const {zones}=schoolZones[level],[x0,z0,x1,z1]=reach()
  const near=([a,b,c,d])=>a<x1&&c>x0&&b<z1&&d>z0
  const mine=zone=>chosen>=0&&(zone[0].includes(chosen)||zone[1].includes(chosen)),shown=zones.filter(zone=>mine(zone)||zone.boxes.some(near))
  const ground={position:[],color:[]},roofs={position:[],color:[]},edges=[],tint=new THREE.Color()
  const cap=(to,rings,y,color)=>{
   tint.setHex(color)
   const flat=rings.map(points=>points.map(([x,z])=>new THREE.Vector2(x,-z)))
   const all=rings.flat()
   for(const face of THREE.ShapeUtils.triangulateShape(flat[0],flat.slice(1))){
    const [p,q,r]=face.map(i=>all[i]),up=(q[0]-p[0])*(r[1]-p[1])-(r[0]-p[0])*(q[1]-p[1])<0
    for(const [x,z] of up?[p,q,r]:[p,r,q]){
     to.position.push(x,y,z)
     to.color.push(tint.r,tint.g,tint.b)
    }
   }
  }
  for(const zone of shown)zone[2].forEach((rings,i)=>{
   if(!near(zone.boxes[i])&&!mine(zone))return
   cap(ground,rings.map(clockwise),1,colorOf(zone))
   for(const ring of rings)ring.forEach(([x,z],k)=>{
    const [a,b]=ring[(k+1)%ring.length]
    edges.push(x,1.6,z,a,1.6,b)
   })
  })
  let last=null
  const colorAt=(x,z)=>{
   if(!last||!holds(last,x,z))last=shown.find(zone=>holds(zone,x,z))||null
   return last?colorOf(last):otherColor
  }
  const middleOf=points=>[points.reduce((n,p)=>n+p[0],0)/points.length,points.reduce((n,p)=>n+p[1],0)/points.length]
  for(const [height,points] of isWide(area)?wideShapes():[...district.buildings,...greyBuildings.filter(b=>{
   const [x,z]=b[1][0]
   return x>x0&&x<x1&&z>z0&&z<z1
  })])cap(roofs,[points],height+.35,colorAt(...middleOf(points)))
  projects.forEach((project,i)=>{
   if(!shows(projectArea(i))||!projectMeshes[i][0].visible)return
   for(const part of project[4])cap(roofs,[[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>partPoint(part,u*(part[3]/2+.3),v*(part[4]/2+.3)))],part[5]+.4,colorAt(part[1],part[2]))
  })
  for(const [list,opacity] of [[ground,.42],[roofs,1]]){
   const geometry=new THREE.BufferGeometry()
   geometry.setAttribute('position',new THREE.Float32BufferAttribute(list.position,3))
   geometry.setAttribute('color',new THREE.Float32BufferAttribute(list.color,3))
   const mesh=new THREE.Mesh(geometry,new THREE.MeshBasicMaterial({vertexColors:true,transparent:opacity<1,opacity,depthWrite:opacity===1,fog:false}))
   mesh.renderOrder=opacity<1?1:0
   group.add(mesh)
  }
  const outline=new THREE.BufferGeometry()
  outline.setAttribute('position',new THREE.Float32BufferAttribute(edges,3))
  group.add(new THREE.LineSegments(outline,new THREE.LineBasicMaterial({color:0xffffff,transparent:true,opacity:.75,fog:false})))
  scene.add(group)
 }
 function pins(){
  for(const {label} of schoolPins)label.remove()
  schoolPins.length=0
  schoolZones[level].schools.forEach((s,i)=>{
   const label=document.createElement('button')
   label.className='label schoolTag'
   label.textContent=s[0]
   label.style.setProperty('--school',css(palette[s[4]]))
   label.hidden=true
   label.onclick=()=>choose(i,false)
   schoolPins.push({label,i,text:s[0]+'§',center:new THREE.Vector3(s[2],8,s[3])})
  })
 }
 const on=()=>tool===tools.school
 schoolTags=()=>{
  if(!on())return []
  return chosen>=0?[schoolPins[chosen],...schoolPins.filter(p=>p.i!==chosen)].filter(Boolean):schoolPins
 }
 function list(){
  const {schools}=schoolZones[level],here=wides[area]?.name||'東區',groups=new Map()
  schools.forEach((s,i)=>{
   if(!groups.has(s[1]))groups.set(s[1],[])
   groups.get(s[1]).push([s,i])
  })
  pickList.replaceChildren(new Option('全部'+levels[level]+'（'+schools.length+' 所）',-1))
  for(const [name,items] of [...groups].sort((a,b)=>(b[0]===here)-(a[0]===here))){
   const set=document.createElement('optgroup')
   set.label=name
   for(const [s,i] of items)set.append(new Option(title(s),i))
   pickList.append(set)
  }
  pickList.value=chosen
  for(const b of panel.querySelectorAll('[data-level]'))b.setAttribute('aria-pressed',String(b.dataset.level===level))
  $('#schoolKey').innerHTML=chosen>=0?
   '<i class="swatch" style="background:'+css(palette[schools[chosen][4]])+'"></i>基本學區　<i class="swatch" style="background:'+css(sharedColor)+'"></i>共同學區':
   '<i class="swatch" style="background:'+css(sharedColor)+'"></i>共同學區（可選兩所以上）　其他顏色各為一所學校'
 }
 // The district of a school is opened first when it is on the map
 function choose(i,move=true){
  chosen=i
  details.hidden=true
  if(i<0){
   list()
   draw()
   return render()
  }
  const s=schoolZones[level].schools[i],home=Object.keys(wides).find(key=>wides[key].name===s[1])
  const now={pingshi:'east',huwei:'east',barclay:'east',jiufen:'annan',zhengzi:'north',anping:'coast'}[area]||area
  if(move&&home&&home!==now){
   openArea(home)
   return
  }
  list()
  draw()
  if(move)aimSchool()
  showSchool()
 }
 function aimSchool(){
  const mine=schoolZones[level].zones.filter(z=>z[0].includes(chosen)||z[1].includes(chosen)),s=schoolZones[level].schools[chosen]
  const boxes=[[s[2]-300,s[3]-300,s[2]+300,s[3]+300],...mine.flatMap(z=>z.boxes)]
  const [x0,z0,x1,z1]=[0,1,2,3].map(k=>Math[k<2?'min':'max'](...boxes.map(b=>b[k])))
  const wide=x1-x0,high=z1-z0,distance=Math.max(700,high*1.9*(innerWidth<720?1.5:1),wide*1.9/Math.min(1.6,camera.aspect))
  controls.maxDistance=Math.max(controls.maxDistance,distance*1.4)
  const shift=innerWidth>900?-distance*.1:0
  controls.target.set((x0+x1)/2+shift,0,(z0+z1)/2)
  camera.position.set((x0+x1)/2+shift,distance*.85,(z0+z1)/2+distance*.52)
  controls.update()
 }
 function showSchool(){
  const s=schoolZones[level].schools[chosen],{zones,schools}=schoolZones[level],partners=new Set()
  for(const zone of zones)if(only(zone)<0&&(zone[0].includes(chosen)||zone[1].includes(chosen)))for(const i of [...zone[0],...zone[1]])if(i!==chosen)partners.add(schools[i][0])
  selected=-1
  details.innerHTML='<button aria-label="關閉">×</button><b>'+s[0]+'</b><p>'+s[1]+' · '+levels[level]+'</p>'+
  (s[5]===1?'<p>116 學年度總量管制學校，額滿時學區內的學生也可能改分發。</p>':s[5]===2?'<p>實驗教育學校，可招收設籍本市的學生。</p>':'')+
  (partners.size?'<p><b class="lotname">共同學區</b> 部分里鄰可和 '+[...partners].join('、')+' 擇一。</p>':'')+
  (zones.some(z=>only(z)===chosen)?'':'<p>沒有單獨的基本學區。</p>')+caution
  openDetails()
 }
 function pick(ray){
  const tower=ray.intersectObjects(targets(),false)[0]
  const walls=isWide(area)?wides[area].group.children.filter(m=>m.isMesh&&m.userData.land):blockTargets()
  const mass=ray.intersectObjects(walls,false).find(h=>h.point.y>1)
  const floor=ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0,1,0),0),new THREE.Vector3())
  const best=tower&&(!mass||tower.distance<mass.distance+15)?tower:mass
  if(!best&&!floor)return
  selected=-1
  let points,name='這個地點'
  if(best===tower&&tower){
   const i=tower.object.userData.index
   points=spotsOf(i)
   name=projects[i][0]
  }else{
   const p=best?best.point:floor
   // A step into the wall, away from the camera
   points=[[p.x+(best?ray.ray.direction.x*.5:0),p.z+(best?ray.ray.direction.z*.5:0)]]
   if(best)name='這棟建物'
  }
  details.innerHTML='<button aria-label="關閉">×</button><b>'+name+'</b>'+schoolText(points)+caution
  openDetails()
 }
 tools.school={button,panel,title:'學區 · 點建物或地面看國小與國中',paint(){
  if(!group&&!schoolPins.length)$('#schoolKey').textContent='載入中…'
  load().then(()=>{
   if(!on())return
   if(!schoolPins.length)pins()
   list()
   draw()
   if(chosen>=0&&built!==''&&wides[area]?.state!=='loading'&&aimNext){
    aimNext=false
    aimSchool()
    showSchool()
   }
   render()
  },()=>{$('#schoolKey').textContent='學區資料載入失敗，請重新整理網頁。'})
 }}
 let aimNext=false
 const leave=leaveSun
 leaveSun=()=>{
  drop()
  leave()
 }
 function openSchools(){
  enterTool(tools.school)
  pickExtra=pick
 }
 button.onclick=()=>on()?switchLand(false):openSchools()
 // Another district keeps the view of the schools
 const goArea=openArea
 openArea=next=>{
  // Comes back here once the district has been fetched
  if(!brought(next))return goArea(next)
  const stay=on(),keep=chosen
  goArea(next)
  if(!stay)return
  const s=keep>=0?schoolZones[level].schools[keep]:null
  chosen=s&&wides[next]?.name===s[1]?keep:-1
  aimNext=chosen>=0
  openSchools()
 }
 for(const b of panel.querySelectorAll('[data-level]'))b.onclick=()=>{
  if(level===b.dataset.level)return
  level=b.dataset.level
  chosen=-1
  details.hidden=true
  for(const {label} of schoolPins)label.remove()
  schoolPins.length=0
  refreshMode()
 }
 pickList.onchange=()=>choose(Number(pickList.value))
 const go=()=>{
  if(location.hash==='#school'&&!on())openSchools()
 }
 addEventListener('hashchange',go)
 go()
})()
