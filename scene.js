// The areas share one scene. Entries follow the order Ping-shi, Huweiliao, Jiufenzi, Zhengziliao, Anping, Barclay Park, rest of the East District, West Central District, North District, South District, Anping District;
// areaStart holds where each begins. Barclay Park is shown as part of the East District, Zhengziliao as part of the North District, the Anping city hall area as part of the Anping District.
const areas={
 pingshi:{title:'東區・平實園區 · 建築模型',aim:[0,0],reach:620,far:1700,sun:830,wide:900,home:[0,22,30],use:[50,45,1290],tool:[60,20,1120]},
 huwei:{title:'東區・虎尾寮重劃區 · 建築模型',aim:[740,1270],reach:930,far:2900,sun:1500,wide:1700,home:[740,0,1270],use:[740,1270,2350],tool:[740,1270,1900]},
 east:{title:'東區 · 建築模型',aim:[-620,1650],reach:2850,far:9000,sun:4200,wide:3900,home:[-620,0,1650],use:[-620,1650,5200],tool:[-620,1650,4300]},
 west:{title:'中西區 · 建築模型',aim:[-4740,70],reach:3100,far:9000,sun:4200,wide:4920,home:[-4740,0,70],use:[-4740,70,4130],tool:[-4740,70,3490]},
 north:{title:'北區 · 建築模型',aim:[-3210,-1720],reach:3980,far:9000,sun:4200,wide:6320,home:[-3210,0,-1720],use:[-3210,-1720,4150],tool:[-3210,-1720,3510]},
 south:{title:'南區 · 建築模型',aim:[-4790,4980],reach:5300,far:12000,sun:5600,wide:8390,home:[-4790,0,4980],use:[-4790,4980,12130],tool:[-4790,4980,10250]},
 coast:{title:'安平區 · 建築模型',aim:[-7420,810],reach:2930,far:9000,sun:4200,wide:5100,home:[-7420,0,810],use:[-7420,810,5510],tool:[-7420,810,4650]},
 annan:{title:'安南區 · 建築模型',aim:[-7710,-5030],reach:9600,far:22000,sun:7000,wide:12600,home:[-4700,0,-5900],use:[-5400,-5700,7600],tool:[-5400,-5700,6800]},
 yongkang:{title:'永康區 · 建築模型',aim:[1490,-3780],reach:6300,far:16000,sun:6500,wide:9200,home:[1490,0,-3780],use:[1490,-3780,11900],tool:[1490,-3780,10100]},
 rende:{title:'仁德區 · 建築模型',aim:[-290,5510],reach:7960,far:20000,sun:8530,wide:11940,home:[-290,0,5510],use:[-290,5510,10800],tool:[-290,5510,12730]},
 gueiren:{title:'歸仁區 · 建築模型',aim:[5930,4370],reach:9350,far:20000,sun:10020,wide:14030,home:[5930,0,4370],use:[5930,4370,12690],tool:[5930,4370,14970]},
 shanhua:{title:'善化區 · 建築模型',aim:[6650,-16130],reach:5560,far:20000,sun:5950,wide:8330,home:[6650,0,-16130],use:[6650,-16130,7540],tool:[6650,-16130,8890]},
 xinhua:{title:'新化區 · 建築模型',aim:[10130,-4550],reach:7360,far:20000,sun:7890,wide:11040,home:[10130,0,-4550],use:[10130,-4550,9990],tool:[10130,-4550,11780]},
 xinshi:{title:'新市區 · 建築模型',aim:[5760,-9660],reach:5920,far:20000,sun:6340,wide:8880,home:[5760,0,-9660],use:[5760,-9660,8030],tool:[5760,-9660,9470]},
 anding:{title:'安定區 · 建築模型',aim:[-830,-11720],reach:5320,far:20000,sun:5700,wide:7980,home:[-830,0,-11720],use:[-830,-11720,7220],tool:[-830,-11720,8510]},
 madou:{title:'麻豆區 · 建築模型',aim:[530,-20640],reach:7860,far:20000,sun:8430,wide:11800,home:[530,0,-20640],use:[530,-20640,10670],tool:[530,-20640,12580]},
 jiali:{title:'佳里區 · 建築模型',aim:[-5750,-18810],reach:7530,far:20000,sun:8060,wide:11290,home:[-5750,0,-18810],use:[-5750,-18810,10210],tool:[-5750,-18810,12040]},
 xinying:{title:'新營區 · 建築模型',aim:[6610,-33740],reach:7070,far:20000,sun:7570,wide:10600,home:[6610,0,-33740],use:[6610,-33740,9590],tool:[6610,-33740,11310]},
 guanmiao:{title:'關廟區 · 建築模型',aim:[10030,4910],reach:9800,far:20000,sun:10500,wide:14700,home:[10030,0,4910],use:[10030,4910,13300],tool:[10030,4910,15680]},
 xigang:{title:'西港區 · 建築模型',aim:[-3060,-13910],reach:6680,far:20000,sun:7150,wide:10010,home:[-3060,0,-13910],use:[-3060,-13910,9060],tool:[-3060,-13910,10680]},
 qigu:{title:'七股區 · 建築模型',aim:[-13320,-14050],reach:11490,far:20000,sun:12310,wide:17230,home:[-13320,0,-14050],use:[-13320,-14050,15590],tool:[-13320,-14050,18380]},
 yanshui:{title:'鹽水區 · 建築模型',aim:[900,-33880],reach:8940,far:20000,sun:9580,wide:13410,home:[900,0,-33880],use:[900,-33880,12130],tool:[900,-33880,14310]},
 liuying:{title:'柳營區 · 建築模型',aim:[11910,-30280],reach:8300,far:20000,sun:8890,wide:12440,home:[11910,0,-30280],use:[11910,-30280,11260],tool:[11910,-30280,13270]},
 xuejia:{title:'學甲區 · 建築模型',aim:[-5480,-28690],reach:7330,far:20000,sun:7860,wide:11000,home:[-5480,0,-28690],use:[-5480,-28690,9950],tool:[-5480,-28690,11730]},
 xiaying:{title:'下營區 · 建築模型',aim:[2410,-26340],reach:4970,far:20000,sun:5330,wide:7460,home:[2410,0,-26340],use:[2410,-26340,6750],tool:[2410,-26340,7950]},
 baihe:{title:'白河區 · 建築模型',aim:[22920,-39370],reach:9810,far:20000,sun:10510,wide:14720,home:[22920,0,-39370],use:[22920,-39370,13320],tool:[22920,-39370,15700]},
 houbi:{title:'後壁區 · 建築模型',aim:[11160,-40360],reach:7080,far:20000,sun:7590,wide:10620,home:[11160,0,-40360],use:[11160,-40360,9610],tool:[11160,-40360,11330]},
 jiangjun:{title:'將軍區 · 建築模型',aim:[-11550,-23800],reach:6280,far:20000,sun:6730,wide:9420,home:[-11550,0,-23800],use:[-11550,-23800,8520],tool:[-11550,-23800,10040]},
 yujing:{title:'玉井區 · 建築模型',aim:[23610,-14540],reach:9860,far:20000,sun:10570,wide:14790,home:[23610,0,-14540],use:[23610,-14540,13390],tool:[23610,-14540,15780]}
}
let area='pingshi'
const regionOf=kind=>i=>Object.keys(areaStart).reduce((found,name)=>i>=areaStart[name][kind]?name:found,'pingshi')
const areaOf=kind=>i=>regionOf(kind)(i).replace('barclay','east').replace('zhengzi','north').replace('anping','coast').replace('jiufen','annan')
// Whole districts: their plain buildings, streets and ground come from a file of their own (wideview.js)
const isWide=name=>name==='east'||name==='west'||name==='north'||name==='south'||name==='coast'||name==='annan'||name==='yongkang'||name==='rende'||name==='gueiren'||name==='shanhua'||name==='xinhua'||name==='xinshi'||name==='anding'||name==='madou'||name==='jiali'||name==='xinying'||name==='guanmiao'||name==='xigang'||name==='qigu'||name==='yanshui'||name==='liuying'||name==='xuejia'||name==='xiaying'||name==='baihe'||name==='houbi'||name==='jiangjun'||name==='yujing'
// First and next number of what an area added to one of the shared lists
const spanOf=(name,kind,total)=>[areaStart[name][kind],Math.min(total,...Object.values(areaStart).map(s=>s[kind]).filter(n=>n>areaStart[name][kind]))]
const projectArea=areaOf('projects')
const zoneRegion=areaOf('zones')
// The East District view also lists what stands in Ping-shi and Huweiliao
const shows=name=>name===area||area==='east'&&(name==='pingshi'||name==='huwei')
// Development zones drawn as part of their district, each with a view of its own: district, title, x, z, distance, outline
const spots={
 jiufen:['annan','安南區・九份子重劃區',-5700,-2850,1500,[[-6359,-3133],[-6358,-3108],[-6352,-3100],[-6208,-2938],[-5970,-2654],[-5962,-2645],[-5911,-2645],[-5934,-2614],[-5928,-2604],[-5751,-2398],[-5746,-2398],[-5626,-2253],[-5613,-2248],[-5596,-2260],[-5502,-2149],[-5495,-2148],[-5125,-2422],[-5118,-2445],[-5098,-2441],[-5048,-2477],[-5067,-2552],[-5129,-2538],[-5142,-2568],[-5189,-2813],[-5061,-2830],[-5077,-2924],[-5141,-2913],[-5141,-2892],[-5203,-2887],[-5208,-2918],[-5229,-2959],[-5223,-2965],[-5249,-3117],[-5234,-3128],[-5247,-3195],[-5262,-3197],[-5298,-3402],[-5304,-3417],[-5312,-3421],[-5347,-3515],[-5339,-3540],[-5379,-3527],[-5387,-3513],[-5406,-3519],[-5786,-3399],[-5780,-3417],[-5786,-3417],[-6090,-3320],[-6164,-3278],[-6359,-3133]]],
 zhengzi:['north','北區・鄭子寮重劃區',-3650,-2280,2050,[[-4348,-1709],[-4345,-1645],[-4224,-1644],[-4189,-1657],[-4183,-1672],[-4169,-1665],[-4001,-1731],[-3996,-1741],[-3986,-1737],[-3901,-1770],[-3892,-1783],[-3883,-1777],[-3796,-1811],[-3789,-1822],[-3781,-1817],[-3537,-1911],[-3532,-1921],[-3522,-1916],[-3448,-1933],[-3372,-1942],[-3361,-1954],[-3350,-1943],[-3215,-1936],[-3205,-1945],[-3196,-1934],[-3082,-1915],[-3070,-1923],[-3060,-1910],[-2999,-1896],[-2987,-1903],[-2981,-1891],[-2854,-1848],[-2843,-1853],[-2831,-1891],[-2837,-1903],[-2828,-1907],[-2783,-2038],[-2793,-2058],[-2772,-2061],[-2732,-2192],[-2704,-2258],[-2710,-2273],[-2696,-2278],[-2681,-2308],[-2684,-2324],[-2669,-2326],[-2656,-2346],[-2658,-2357],[-2769,-2440],[-2781,-2438],[-2784,-2452],[-2913,-2550],[-2926,-2547],[-2930,-2564],[-2998,-2621],[-3057,-2692],[-3070,-2694],[-3067,-2707],[-3110,-2784],[-3129,-2793],[-3124,-2802],[-3140,-2851],[-3149,-2857],[-3143,-2864],[-3151,-2907],[-3159,-2913],[-3153,-2920],[-3157,-2953],[-3163,-2957],[-3229,-2944],[-3238,-2932],[-3250,-2940],[-3435,-2903],[-3441,-2894],[-3450,-2899],[-3549,-2876],[-3606,-2860],[-3614,-2846],[-3627,-2854],[-3954,-2728],[-3961,-2714],[-3972,-2721],[-4024,-2700],[-4029,-2690],[-4037,-2695],[-4154,-2648],[-4160,-2639],[-4167,-2643],[-4188,-2635],[-4165,-2474],[-4160,-2493],[-4153,-2444],[-4142,-2475],[-4124,-2334],[-4134,-2332],[-4146,-2056],[-4159,-1912],[-4200,-1907],[-4211,-1895],[-4222,-1904],[-4346,-1890],[-4351,-1884],[-4348,-1723],[-4342,-1716],[-4348,-1709]]],
 newcore:['east','東區・南台南站副都心',-1432,3160,2350,[[-1494,2508],[-1404,2478],[-1326,2544],[-1326,2581],[-1350,2584],[-1372,2728],[-1272,2890],[-1188,2968],[-1186,3139],[-1152,3142],[-918,3142],[-918,3352],[-970,3352],[-970,3412],[-918,3412],[-918,3697],[-1151,3710],[-1154,3358],[-1684,3367],[-1676,3685],[-1571,3682],[-1610,3745],[-1640,3798],[-1662,3810],[-1925,3832],[-1946,3700],[-1946,3505],[-1932,3348],[-1898,2905],[-1892,2698],[-1494,2695],[-1494,2508]]],
 canal:['west','中西區・運河星鑽',-4823,30,760,[[-5041,-206],[-4950,-180],[-4868,-151],[-4813,-140],[-4810,-122],[-4769,-100],[-4708,-87],[-4605,-46],[-4608,10],[-4618,59],[-4626,87],[-4642,150],[-4728,132],[-4738,154],[-4755,162],[-4760,202],[-4713,212],[-4726,224],[-4737,258],[-4772,247],[-4875,240],[-4950,40],[-5041,-206]]],
 shuijiao:['south','南區・水交社重劃區',-3660,1980,1100,[[-3952,2210],[-3955,1905],[-3698,1899],[-3695,1721],[-3702,1717],[-3655,1715],[-3365,1721],[-3368,2016],[-3525,2010],[-3529,2146],[-3366,2134],[-3390,2194],[-3442,2205],[-3598,2208],[-3739,2210],[-3952,2210]]],
 guoping:['coast','安平區・國平重劃區',-6917,1310,900,[[-7210,1098],[-7112,1117],[-6796,1176],[-6624,1210],[-6634,1296],[-6654,1533],[-6832,1512],[-6960,1498],[-7068,1486],[-7108,1464],[-7148,1408],[-7184,1336],[-7204,1296],[-7210,1098]]],
 heshun:['annan','安南區・和順寮',-180,-7130,3700,[[-1177,-7673],[-1071,-7846],[-997,-7981],[-925,-7954],[-884,-8031],[-824,-8100],[-756,-8049],[-576,-8026],[-475,-7959],[-464,-7817],[-437,-7803],[-267,-7908],[-292,-7978],[-291,-8072],[-425,-8165],[-367,-8264],[-355,-8347],[-320,-8347],[-154,-8282],[-22,-8151],[158,-7963],[450,-7970],[491,-7879],[578,-7883],[549,-7858],[616,-7783],[695,-7858],[819,-7734],[718,-7542],[650,-7452],[-115,-6728],[-673,-6148],[-835,-6130],[-673,-6282],[-700,-6485],[-666,-6609],[-734,-6890],[-763,-7030],[-824,-7160],[-824,-7430],[-948,-7588],[-1177,-7673]]],
 dongqiao:['yongkang','永康區・東橋重劃區與總圖',-190,-3010,1900,[[-678,-3133],[-500,-3250],[-275,-3383],[-92,-3512],[92,-3592],[258,-3200],[113,-3103],[308,-2733],[158,-2633],[-120,-2442],[-678,-3133]]]
}
let spot=''
const projectRegion=regionOf('projects')
// What the lists and labels name: the open area, or only its development zone
const spotLists={}
function inSpotList(i){
 if(areaStart[spot])return projectRegion(i)===spot
 const part=projects[i][4]?.[0]
 return !!part&&((spotLists[spot]??={})[i]??=inSpot(part[1],part[2]))
}
const listed=i=>shows(projectArea(i))&&(!spot||inSpotList(i))
const inSpot=(x,z)=>{
 let inside=false
 const ring=spots[spot][5]
 for(let i=0,j=ring.length-1;i<ring.length;j=i++){
  const [a,b]=ring[i],[c,d]=ring[j]
  if(b>z!==d>z&&x<(c-a)*(z-b)/(d-b)+a)inside=!inside
 }
 return inside
}
// A building part is [label,x,z,width,depth,height,floors,degrees]; u and v run along its width and depth.
const turned=part=>(part[7]||0)*Math.PI/180
function partPoint(part,u,v){
 const a=turned(part),c=Math.cos(a),s=Math.sin(a)
 return [part[1]+u*c-v*s,part[2]+u*s+v*c]
}
const scene = new THREE.Scene()
const sky=document.createElement('canvas')
sky.width=4
sky.height=512
const skyCtx=sky.getContext('2d')
const dusk=skyCtx.createLinearGradient(0,0,0,512)
dusk.addColorStop(0,'#0b1d38')
dusk.addColorStop(.55,'#2b5078')
dusk.addColorStop(1,'#182f4a')
skyCtx.fillStyle=dusk
skyCtx.fillRect(0,0,4,512)
scene.background=new THREE.CanvasTexture(sky)
scene.background.colorSpace=THREE.SRGBColorSpace
scene.fog = new THREE.FogExp2(0x1d3a59,0.00026)
const camera = new THREE.PerspectiveCamera(38,1,10,5500)
// Phones and tablets close a page that uses too much memory, so they get coarser ground, shadows and picture
const phone=innerWidth<720||matchMedia('(pointer:coarse)').matches&&Math.min(screen.width,screen.height)<1100
// A phone closes the page without a word. The last step is kept meanwhile, so the next visit starts lighter and tells where it stopped
const keep={
 get:name=>{try{return JSON.parse(localStorage.getItem('map3d'+name))}catch{return null}},
 set:(name,value)=>{try{value===null?localStorage.removeItem('map3d'+name):localStorage.setItem('map3d'+name,JSON.stringify(value))}catch{}}
}
if(location.search.includes('full'))for(const name of ['Step','Level'])keep.set(name,null)
const stopped=phone?keep.get('Step'):null
const level=!phone?0:Math.min(2,(keep.get('Level')||0)+(stopped?1:0))
const lite=phone
let lastStep='開始'
const opened=Date.now()
function step(name){
 if(!phone)return
 lastStep=name||lastStep
 if(!document.hidden)keep.set('Step',[lastStep,Math.round((Date.now()-opened)/1000)])
}
if(phone){
 if(stopped)keep.set('Level',level)
 step('建立地圖')
 setInterval(step,2000)
 addEventListener('pagehide',()=>keep.set('Step',null))
 document.addEventListener('visibilitychange',()=>document.hidden?keep.set('Step',null):step())
 if(level){
  const note=document.createElement('div')
  note.id='lighter'
  note.innerHTML='<button aria-label="關閉">×</button>已改用輕量畫面'+(stopped?'<br>上次停在：'+stopped[0]+'，第 '+stopped[1]+' 秒':'')+(level>1?'<br><a href="map.html">仍打不開時，改看平面地圖</a>':'')
  note.firstChild.onclick=()=>note.remove()
  document.body.append(note)
 }
}
const fine=lite?level>1?.5:1:2
const renderer = new THREE.WebGLRenderer({antialias:!level})
renderer.setPixelRatio(Math.min(devicePixelRatio,level?1:lite?1.5:2))
renderer.domElement.addEventListener('webglcontextlost',e=>{
 e.preventDefault()
 const note=document.querySelector('#loading')
 note.textContent='裝置記憶體不足，畫面中斷。點這裡重新載入'
 note.hidden=false
 note.onclick=()=>location.reload()
})
// A drawing is no longer needed once it is on the graphics card
const letGo=(map,canvas)=>{map.onUpdate=()=>{canvas.width=canvas.height=1}}
document.body.prepend(renderer.domElement)
const controls = new OrbitControls(camera,renderer.domElement)
controls.maxPolarAngle = 1.47
controls.minDistance = 60
controls.maxDistance = 2450
scene.add(new THREE.HemisphereLight(0xe6f4ff,0x9fb2cc,1.95))
const sun = new THREE.DirectionalLight(0xfff6de,2.1)
scene.add(sun,sun.target)
// Direction seen from the middle of the current area
function placeSun(x,y,z){
 const {aim,reach,far}=areas[area]
 sun.position.set(aim[0]+x,y,aim[1]+z)
 sun.target.position.set(aim[0],0,aim[1])
 Object.assign(sun.shadow.camera,{left:-reach,right:reach,top:reach,bottom:-reach,near:10,far})
 sun.shadow.camera.updateProjectionMatrix()
}
function plainLight(){
 const k=areas[area].sun/830
 placeSun(-420*k,600*k,384*k)
}
plainLight()
renderer.shadowMap.enabled=!level
renderer.shadowMap.type=THREE.PCFSoftShadowMap
renderer.shadowMap.autoUpdate=false
renderer.shadowMap.needsUpdate=true
sun.castShadow=true
sun.shadow.mapSize.setScalar(lite?1024:4096)
sun.shadow.normalBias=.8
const cube = new THREE.BoxGeometry()
const materials = new Map()
function solid(color){
 if(!materials.has(color)) materials.set(color,new THREE.MeshLambertMaterial({color}))
 return materials.get(color)
}
function block(x,y,z,w,h,d,material,turn=0){
 const mesh=new THREE.Mesh(cube,material)
 mesh.scale.set(w,h,d)
 mesh.position.set(x,y+h/2,z)
 mesh.rotation.y=-turn
 mesh.castShadow=mesh.receiveShadow=true
 scene.add(mesh)
 return mesh
}
const ground=document.createElement('canvas')
ground.width=ground.height=2048*fine
let ctx=ground.getContext('2d')
ctx.scale(fine,fine)
ctx.translate(1024,1024)
ctx.fillStyle='#203b54'
ctx.fillRect(-1024,-1024,2048,2048)
function path(points){
 ctx.beginPath()
 for(const [x,z] of points)ctx.lineTo(x,z)
}
drawZones()
path(district.park)
ctx.lineWidth=3
ctx.strokeStyle='#aec1ac'
ctx.stroke()
for(let i=0;i<3;i++){
 ctx.beginPath()
 for(let z=-298;z<233;z++)ctx.lineTo((i-1)*32+Math.sin(z/40+i)*10,z)
 ctx.stroke()
}
// Roads and names drawn so far, for the picture in the report (report.js)
const paved=new Set(),written=new Map()
function drawRoads(roads){
 for(const road of roads){
 const [width,points]=road
 paved.add(road)
 path(points)
 ctx.strokeStyle='#728b9b'
 ctx.lineWidth=width+2
 ctx.stroke()
 ctx.strokeStyle='#10263b'
 ctx.lineWidth=width
 ctx.stroke()
 if(width>=10){
  ctx.strokeStyle='#a69c77'
  ctx.lineWidth=.6
  ctx.setLineDash([4,5])
  ctx.stroke()
  ctx.setLineDash([])
 }
 }
}
drawRoads(district.roads)
function caption(name,x,z,angle,size){
 written.set(name+x+'/'+z,[name,x,z])
 ctx.save()
 ctx.translate(x,z)
 ctx.rotate(angle)
 ctx.font='bold '+size+'px sans-serif'
 ctx.textAlign='center'
 ctx.strokeStyle='#081a2c'
 ctx.lineWidth=size*.28
 ctx.lineJoin='round'
 ctx.strokeText(name,0,size*.35)
 ctx.fillStyle='#ffffff'
 ctx.fillText(name,0,size*.35)
 ctx.restore()
}
caption('中 華 東 路 一 段',-218,60,1.69,17)
caption('平 實 路',150,252,0,14)
caption('小 東 路',150,-383,0,16)
caption('瑞 祥 街',-120,376,0,10)
caption('後 甲 一 路',-58,100,Math.PI/2,11)
caption('後 甲 二 路',65,-10,Math.PI/2,11)
caption('後 甲 三 街',183,-20,Math.PI/2,9)
caption('裕 永 路',344,-20,Math.PI/2,12)
drawAmenities()
const texture=new THREE.CanvasTexture(ground)
texture.colorSpace=THREE.SRGBColorSpace
texture.anisotropy=8
letGo(texture,ground)
const floor=new THREE.Mesh(new THREE.PlaneGeometry(2048,2048),new THREE.MeshBasicMaterial({map:texture}))
floor.rotation.x=-Math.PI/2
scene.add(floor)
// Ground of the Huweiliao area, slightly above the first one where they overlap
const south={x:150,z:435,w:1200,h:1720}
const ground2=document.createElement('canvas')
ground2.width=south.w*fine
ground2.height=south.h*fine
const firstContext=ctx
ctx=ground2.getContext('2d')
ctx.scale(fine,fine)
ctx.translate(-south.x,-south.z)
ctx.fillStyle='#203b54'
ctx.fillRect(south.x,south.z,south.w,south.h)
drawZones()
drawRoads(district.roads.filter(r=>r[1].some(([x,z])=>x<250&&z>400)))
drawRoads(huwei.roads)
for(const [name,x,z,angle,size] of huwei.captions)caption(name,x,z,angle,size)
ctx=firstContext
const texture2=new THREE.CanvasTexture(ground2)
texture2.colorSpace=THREE.SRGBColorSpace
texture2.anisotropy=8
letGo(texture2,ground2)
const floor2=new THREE.Mesh(new THREE.PlaneGeometry(south.w,south.h),new THREE.MeshBasicMaterial({map:texture2}))
floor2.rotation.x=-Math.PI/2
floor2.position.set(south.x+south.w/2,.1,south.z+south.h/2)
scene.add(floor2)
// Ground of the areas from Jiufenzi on, with ponds and channels
// Each is drawn when its district is opened for the first time
function layGround(plane,data){
 const plain=new THREE.Mesh(new THREE.PlaneGeometry(plane.w,plane.h),new THREE.MeshBasicMaterial({color:0x203b54}))
 plain.rotation.x=-Math.PI/2
 plain.position.set(plane.x+plane.w/2,.1,plane.z+plane.h/2)
 plain.userData.draw=()=>{
  plain.material.map??=groundMap(plane,data)
  plain.material.color.set(0xffffff)
  plain.material.needsUpdate=true
 }
 plain.userData.drop=()=>{
  plain.material.map?.dispose()
  plain.material.map=null
 }
 scene.add(plain)
}
function groundMap(plane,data){
 const canvas=document.createElement('canvas')
 canvas.width=plane.w*fine
 canvas.height=plane.h*fine
 ctx=canvas.getContext('2d')
 ctx.scale(fine,fine)
 ctx.translate(-plane.x,-plane.z)
 ctx.fillStyle='#203b54'
 ctx.fillRect(plane.x,plane.z,plane.w,plane.h)
 drawZones()
 // Water around the area stays darker than the water inside it
 for(const points of [...data.ponds,...data.water]){
  const near=data.water.includes(points)
  path(points)
  ctx.closePath()
  ctx.fillStyle=near?'#2d7ba3':'#234a66'
  ctx.fill()
  ctx.strokeStyle=near?'#8fc7dc':'#35627f'
  ctx.lineWidth=1
  ctx.stroke()
 }
 drawRoads(data.roads)
 for(const [name,x,z,angle,size] of data.captions)caption(name,x,z,angle,size)
 ctx=firstContext
 const texture=new THREE.CanvasTexture(canvas)
 texture.colorSpace=THREE.SRGBColorSpace
 texture.anisotropy=8
 letGo(texture,canvas)
 return texture
}
layGround({x:-6520,z:-3680,w:1620,h:1660},jiufen)
layGround({x:-4520,z:-3170,w:2060,h:1720},zhengzi)
layGround({x:-7560,z:-30,w:1610,h:1840},anping)
layGround({x:-2420,z:2030,w:1820,h:2170},barclay)
const shade=new THREE.Mesh(floor.geometry,new THREE.ShadowMaterial({color:0x04101f,opacity:.42,depthWrite:false}))
shade.rotation.x=-Math.PI/2
shade.position.y=.2
shade.receiveShadow=true
scene.add(shade)
const districtMeshes=[]
for(const [height,points] of district.buildings){
 const shape=new THREE.Shape(points.map(([x,z])=>new THREE.Vector2(x,-z)))
 const geometry=new THREE.ExtrudeGeometry(shape,{depth:height,bevelEnabled:false})
 geometry.rotateX(-Math.PI/2)
 const mass=new THREE.Mesh(geometry,solid(0x5b7d9b))
 mass.castShadow=mass.receiveShadow=true
 scene.add(mass)
 districtMeshes.push(mass)
}
// Walls and flat roof of a plain building, added to the lists of its block
function clockwise(outline){
 let turn=0
 outline.forEach(([x,z],i)=>{
  const [a,b]=outline[(i+1)%outline.length]
  turn+=x*b-a*z
 })
 return turn>0?outline:[...outline].reverse()
}
function raise({position,normal},height,points){
 points.forEach(([x,z],i)=>{
  const [a,b]=points[(i+1)%points.length],long=Math.hypot(a-x,b-z)||1,nx=(b-z)/long,nz=(x-a)/long
  position.push(x,0,z,x,height,z,a,height,b,x,0,z,a,height,b,a,0,b)
  for(let k=0;k<6;k++)normal.push(nx,0,nz)
 })
 for(const face of THREE.ShapeUtils.triangulateShape(points.map(([x,z])=>new THREE.Vector2(x,-z)),[])){
  const [p,q,r]=face.map(i=>points[i]),up=(q[0]-p[0])*(r[1]-p[1])-(r[0]-p[0])*(q[1]-p[1])<0
  for(const [x,z] of up?[p,q,r]:[p,r,q]){
   position.push(x,height,z)
   normal.push(0,1,0)
  }
 }
}
// Outlines of one residential block form one mesh, so the price view can colour it. Others are joined in 120 m cells.
const blockMeshes=[]
const plainColor=0x5b7d9b
const cells=new Map()
const greyBuildings=[...huwei.buildings,...[[jiufen,'jiufen'],[zhengzi,'zhengzi'],[anping,'anping'],[barclay,'barclay']].flatMap(([data,name])=>data.buildings.map(([height,points,block])=>[height,points,block<0?-1:block+areaStart[name].blocks]))]
// Hidden while a whole district is open that has newer outlines there
const fringe={
 east:new Set([...fringeOf.east[0].map(i=>huwei.buildings[i][1]),...fringeOf.east[1].map(i=>barclay.buildings[i][1])]),
 west:new Set([...fringeOf.west[0].map(i=>anping.buildings[i][1]),...fringeOf.west[1].map(i=>zhengzi.buildings[i][1])]),
 north:new Set(fringeOf.north.map(i=>zhengzi.buildings[i][1])),
 south:new Set([...fringeOf.south[0].map(i=>anping.buildings[i][1]),...fringeOf.south[1].map(i=>barclay.buildings[i][1])]),
 coast:new Set([...fringeOf.coast[0].map(i=>anping.buildings[i][1]),...fringeOf.coast[1].map(i=>zhengzi.buildings[i][1])]),
 annan:new Set(fringeOf.annan[0].map(i=>jiufen.buildings[i][1])),
 yongkang:new Set(),
 rende:new Set(),
 gueiren:new Set(),
 shanhua:new Set(),
 xinhua:new Set(),
 xinshi:new Set(),
 anding:new Set(),
 madou:new Set(),
 jiali:new Set(),
 xinying:new Set(),
 guanmiao:new Set(),
 xigang:new Set(),
 qigu:new Set(),
 yanshui:new Set(),
 liuying:new Set(),
 xuejia:new Set(),
 xiaying:new Set(),
 baihe:new Set(),
 houbi:new Set(),
 jiangjun:new Set(),
 yujing:new Set()
}
const fringeMeshes={east:[],west:[],north:[],south:[],coast:[],annan:[],yongkang:[],rende:[],gueiren:[],shanhua:[],xinhua:[],xinshi:[],anding:[],madou:[],jiali:[],xinying:[],guanmiao:[],xigang:[],qigu:[],yanshui:[],liuying:[],xuejia:[],xiaying:[],baihe:[],houbi:[],jiangjun:[],yujing:[]}
for(const [height,points,block] of greyBuildings){
 const key=block>=0?'block'+block:fringe.east.has(points)?'east':fringe.west.has(points)?'west':fringe.north.has(points)?'north':fringe.south.has(points)?'south':fringe.coast.has(points)?'coast':fringe.annan.has(points)?'annan':Math.floor(points[0][0]/120)+'/'+Math.floor(points[0][1]/120)
 if(!cells.has(key))cells.set(key,{position:[],normal:[]})
 raise(cells.get(key),height,clockwise(points))
}
for(const [key,cell] of cells){
 const geometry=new THREE.BufferGeometry()
 for(const name of ['position','normal'])geometry.setAttribute(name,new THREE.Float32BufferAttribute(cell[name],3))
 const mass=new THREE.Mesh(geometry,key.startsWith('block')?new THREE.MeshLambertMaterial({color:plainColor}):solid(plainColor))
 mass.castShadow=mass.receiveShadow=true
 scene.add(mass)
 fringeMeshes[key]?.push(mass)
 if(key.startsWith('block')){
  mass.userData.block=Number(key.slice(5))
  blockMeshes.push(mass)
 }
}
// Trees on a jittered 11 m grid inside the parks outside Ping-shi, not in the water
const parkTrees=[]
const parkWater=[...jiufen.water,...zhengzi.water]
function plantPark([,use,,,points]){
 if(use!=='park')return
 const xs=points.map(p=>p[0]),zs=points.map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs)
 // Only the water beside this park matters: testing every pond of a district for every tree froze the page
 const ponds=parkWater.filter(pond=>pond.some(p=>p[0]>x0-9)&&pond.some(p=>p[0]<x1+9)&&pond.some(p=>p[1]>z0-9)&&pond.some(p=>p[1]<z1+9)).map(pond=>{
  const a=pond.map(p=>p[0]),b=pond.map(p=>p[1])
  return [pond,Math.min(...a),Math.max(...a),Math.min(...b),Math.max(...b)]
 })
 // Very large parks get their trees further apart
 const step=Math.max(11,Math.sqrt((x1-x0)*(z1-z0)/2500))
 // Edges of a shape near one column of trees, and whether a point is inside, counting those edges on one side of it
 const edges=(shape,x)=>shape.map((p,i)=>[p,shape[(i+1)%shape.length]]).filter(([p,q])=>Math.min(p[0],q[0])<x+9&&Math.max(p[0],q[0])>x-9)
 const within=(x,z,sides)=>sides.reduce((odd,[p,q])=>(p[0]>x)!==(q[0]>x)&&z<p[1]+(q[1]-p[1])*(x-p[0])/(q[0]-p[0])?!odd:odd,false)
 for(let x=x0+4;x<x1;x+=step){
  const sides=edges(points,x)
  if(sides.length)for(let z=z0+4;z<z1;z+=step){
   const a=x+Math.sin(x*12.9+z*78.2)*4,b=z+Math.sin(x*39.3+z*11.1)*4
   if([[4,0],[-4,0],[0,4],[0,-4]].every(([i,j])=>within(a+i,b+j,sides)&&!ponds.some(([pond,u0,u1,v0,v1])=>a+i>=u0&&a+i<=u1&&b+j>=v0&&b+j<=v1&&inside(a+i,b+j,pond))))parkTrees.push([a,b])
  }
 }
}
function growTrees(){
// Many trees are drawn with fewer faces each
const grove=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,parkTrees.length>9000?0:1),new THREE.MeshLambertMaterial(),parkTrees.length)
const spot=new THREE.Object3D()
parkTrees.forEach(([x,z],i)=>{
 const r=2.2+Math.abs(Math.sin(i*32))*2
 spot.scale.set(r,r*1.4,r)
 spot.position.set(x,r,z)
 spot.updateMatrix()
 grove.setColorAt(i,new THREE.Color([0x3fae6b,0x2f9459,0x63bd6a,0x86c46a][i%4]))
 grove.setMatrixAt(i,spot.matrix)
})
grove.castShadow=true
parkTrees.length=0
return grove
}
for(const name of ['huwei','jiufen','zhengzi','anping','barclay']){
 zones.slice(...spanOf(name,'zones',zones.length)).forEach(plantPark)
 if(parkTrees.length)scene.add(growTrees())
}
const trees=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,1),new THREE.MeshLambertMaterial(),420)
const dummy=new THREE.Object3D()
let treeCount=0
for(let i=0;i<420;i++){
 const r=2+Math.abs(Math.sin(i*32))*2
 dummy.scale.set(r,r*1.4,r)
 dummy.position.set((Math.sin(i*247.13)*1346%1)*48,r,((i*137.7)%515)-291)
 dummy.updateMatrix()
 if(dummy.position.z<60||Math.abs(dummy.position.x)>34){
  trees.setColorAt(treeCount,new THREE.Color([0x3fae6b,0x2f9459,0x63bd6a,0x86c46a][i%4]))
  trees.setMatrixAt(treeCount++,dummy.matrix)
 }
}
trees.count=treeCount
trees.castShadow=true
scene.add(trees)
function facade(span,levels,kind){
 const windows=Math.round(span/3.8),key=[windows,levels,kind].join('/')
 if(materials.has(key))return materials.get(key)
 const tile=document.createElement('canvas')
 tile.width=128
 tile.height=64
 const c=tile.getContext('2d')
 c.fillStyle=['#f1efe8','#dcebe4','#dfe6f2','#f3e3c8'][kind]
 c.fillRect(0,0,128,64)
 c.fillStyle='#233d58'
 c.fillRect(7,4,118,53)
 c.fillStyle='#7fb4d0'
 c.fillRect(10,6,48,35)
 c.fillStyle='#4f7f9e'
 c.fillRect(63,6,58,35)
 c.fillStyle='#d3e0e5'
 c.fillRect(7,43,118,3)
 c.fillStyle='#829aaa'
 c.fillRect(0,56,128,4)
 c.fillRect(59,4,3,52)
 const map=new THREE.CanvasTexture(tile)
 map.colorSpace=THREE.SRGBColorSpace
 map.wrapS=map.wrapT=THREE.RepeatWrapping
 map.repeat.set(windows,levels)
 map.anisotropy=8
 const mat=new THREE.MeshLambertMaterial({map})
 materials.set(key,mat)
 return mat
}
const pickable=[]
const labels=[]
const projectMeshes=[]
const list=document.querySelector('select')
const details=document.querySelector('article')
const roof=solid(0xc5d5db)
const groups=['東區・平實園區','東區・虎尾寮大樓與華廈','東區・虎尾寮透天社區','東區大樓與華廈','東區透天社區','中西區大樓與華廈','中西區透天社區','北區大樓與華廈','北區透天社區','南區大樓與華廈','南區透天社區','安平區大樓與華廈','安平區透天社區','安南區大樓與華廈','安南區透天社區','永康區大樓與華廈','永康區透天社區','仁德區大樓與華廈','仁德區透天社區','歸仁區大樓與華廈','歸仁區透天社區','善化區大樓與華廈','善化區透天社區','新化區大樓與華廈','新化區透天社區','新市區大樓與華廈','新市區透天社區','安定區大樓與華廈','安定區透天社區','麻豆區大樓與華廈','麻豆區透天社區','佳里區大樓與華廈','佳里區透天社區','新營區大樓與華廈','新營區透天社區','關廟區大樓與華廈','關廟區透天社區','西港區大樓與華廈','西港區透天社區','七股區大樓與華廈','七股區透天社區','鹽水區大樓與華廈','鹽水區透天社區','柳營區大樓與華廈','柳營區透天社區','學甲區大樓與華廈','學甲區透天社區','下營區大樓與華廈','下營區透天社區','白河區大樓與華廈','白河區透天社區','後壁區大樓與華廈','後壁區透天社區','將軍區大樓與華廈','將軍區透天社區','玉井區大樓與華廈','玉井區透天社區'].map(name=>{
 const group=document.createElement('optgroup')
 group.label=name
 list.append(group)
 return group
})
const menuItem=(name,i)=>groups[{pingshi:0,huwei:1,east:3,west:5,north:7,south:9,coast:11,annan:13,yongkang:15,rende:17,gueiren:19,shanhua:21,xinhua:23,xinshi:25,anding:27,madou:29,jiali:31,xinying:33,guanmiao:35,xigang:37,qigu:39,yanshui:41,liuying:43,xuejia:45,xiaying:47,baihe:49,houbi:51,jiangjun:53,yujing:55}[projectArea(i)]+(houses.has(name)?1:0)].append(new Option(name,i))
// Chrome on iPhones reads the whole menu when the page opens and closed it over thousands of entries: phones list the open area only
function fillMenu(){
 if(!phone)return
 for(const group of groups)group.replaceChildren()
 projects.forEach(([name],i)=>{if(projectArea(i)===area&&listed(i))menuItem(name,i)})
 for(const group of groups)group.hidden=!group.childElementCount
}
fillMenu()
function makeProject(i){
 const [name,info,url,estimated,parts]=projects[i]
 const label=document.createElement('button')
 label.className='label'
 label.textContent=name
 label.onclick=()=>focusProject(i)
 label.hidden=true
 const center=new THREE.Vector3()
 const before=scene.children.length
 const joined=isWide(projectArea(i))?[]:null
 for(const part of parts){
  const [,x,z,w,d,h,levels]=part,turn=turned(part)
  if(joined){
   // Only used for clicks: the many buildings of a whole district are drawn as a few joined meshes (wideview.js)
   const box=new THREE.Mesh(cube,roof)
   box.scale.set(w,h,d)
   box.position.set(x,h/2,z)
   box.rotation.y=-turn
   box.updateMatrixWorld()
   Object.assign(box.userData,{index:i,part})
   pickable.push(box)
   joined.push(box)
   center.x+=x/parts.length
   center.z+=z/parts.length
   center.y=Math.max(center.y,h)
   continue
  }
  const piece=(u,y,v,wide,high,deep,material)=>{
   const [a,b]=partPoint(part,u,v)
   return block(a,y,b,wide,high,deep,material,turn)
  }
  const east=facade(d,levels,i%4)
  const north=facade(w,levels,i%4)
  const tower=piece(0,0,0,w,h,d,[east,east,roof,roof,north,north])
  Object.assign(tower.userData,{index:i,part})
  pickable.push(tower)
  center.x+=x/parts.length
  center.z+=z/parts.length
  center.y=Math.max(center.y,h)
  if(i===0 && h===19)continue
  piece(0,h-.65,0,w+.5,.65,d+.5,roof)
  piece(0,h,0,w*.39,2.4,d*.29,solid(0x8296a1))
  piece(-w*.32,h,d*.26,w*.19,.25,d*.28,solid(0x55876e))
  for(const side of [-1,1]){
   piece(side*(w/2-.5),0,0,1.35,h,1.65,roof)
   piece(0,0,side*(d/2-.5),1.5,h,1.45,roof)
  }
 }
 projectMeshes[i]=joined||scene.children.slice(before)
 labels[i]={label,center,group:projectMeshes[i][0],area:projectArea(i),top:Math.max(...parts.map(p=>p[6])),plain:/號$/.test(name)}
}
// Projects of a district that is not open yet have a name and a number only
const unmade={hidden:true},nowhere=new THREE.Vector3()
projects.forEach(([name,,,,parts],i)=>{
 if(!phone)menuItem(name,i)
 if(parts.length)return makeProject(i)
 projectMeshes[i]=[]
 labels[i]={label:unmade,center:nowhere,area:projectArea(i)}
})
// Districts are fetched when they are opened for the first time: the district and its sales, then the parts of each script that need them
const bringing={},adopters=[]
const brought=key=>!districts[key]||bringing[key]==='ready'
// A file that has run is not run again when the one beside it failed
const ran={}
const addScript=src=>ran[src]??=new Promise((done,fail)=>{
 const script=document.createElement('script')
 script.src=src
 script.onload=done
 script.onerror=()=>{
  script.remove()
  delete ran[src]
  fail(new Error(src))
 }
 document.head.append(script)
})
// A direct link can ask for a district while the page is still loading its own scripts
const scriptsRun=new Promise(done=>document.readyState==='complete'?done():addEventListener('DOMContentLoaded',done))
function bring(key){
 if(brought(key))return Promise.resolve()
 return bringing[key]??=Promise.all([...districts[key].files.map(addScript),scriptsRun]).then(()=>{
  const {start,names}=districts[key]
  if(!names.every((name,k)=>projects[start[0]+k][0]===name&&projects[start[0]+k][4].length))throw new Error(key)
  bringing[key]='ready'
  names.forEach((name,k)=>makeProject(start[0]+k))
  for(const adopt of adopters)adopt(key)
 }).catch(error=>{
  delete bringing[key]
  throw error
 })
}
let wanted=null
function forget(){
 if(!wanted)return
 wanted=null
 document.querySelector('#loading').hidden=wides[area]?.state!=='loading'
}
// Fetches the district, then goes on, unless something else was asked for meanwhile
function fetchFirst(key,then){
 wanted=then
 document.querySelector('#loading').hidden=false
 step('下載'+key)
 bring(key).then(()=>{
  if(wanted!==then)return
  forget()
  then()
 },()=>{
  if(wanted!==then)return
  forget()
  document.querySelector('header small').textContent=areas[key].title.split(' ')[0]+'載入失敗，請再試一次'
 })
}
const targets=()=>pickable.filter(m=>m.visible&&(m.parent?m.parent===scene||m.parent.visible:projectArea(m.userData.index)===area))
const blockTargets=()=>blockMeshes.filter(m=>m.parent===scene||m.parent.visible)
let selected=-1
function focusProject(i){
 if(i>=0&&!brought(projectArea(i)))return fetchFirst(projectArea(i),()=>focusProject(i))
 forget()
 if(i>=0&&!shows(projectArea(i)))setArea(projectArea(i))
 if(landMode||facilityMode||useMode)switchLand(false)
 container.hidden=false
 document.querySelector('#names').textContent='隱藏案名'
 if(i<0)return overview()
 selected=i
 list.value=String(i)
 const [name,info,url,estimated,parts]=projects[i]
 const center=labels[i].center
 controls.target.set(center.x,center.y*.43,center.z)
 const distance=innerWidth<740?355:280
 camera.position.copy(controls.target).add(new THREE.Vector3(-distance,distance*.56,distance*.35))
 details.innerHTML='<button aria-label="關閉">×</button><b>'+name+'</b><p>'+info+'</p>'+
 '<table><tr><th>棟別</th><th>長 × 寬</th><th>高</th><th>樓層</th></tr>'+
 parts.map(([id,x,z,w,d,h,levels])=>'<tr><td>'+id+'</td><td>'+Math.max(w,d)+' × '+Math.min(w,d)+'</td><td>'+h+'</td><td>'+levels+'</td></tr>').join('')+
 '</table><small>單位為公尺。長寬、棟位與立面為示意。高度'+(estimated?'依樓層估算':'採公開方案資料')+'，不含模型屋頂設備。</small><p><a target="_blank" rel="noopener" href="'+url+'">查看資料來源</a></p>'
 details.hidden=false
 details.scrollTop=0
 details.querySelector('button').onclick=()=>{details.hidden=true;selected=-1;list.value='';render()}
 controls.update()
 render()
}
// 45 degrees down, from the south-west: how an upright screen opens a district
const slanted=(x,z,far)=>camera.position.set(x-far*.5,far*.707,z+far*.5)
function overview(top=false){
 selected=-1
 details.hidden=true
 list.value=''
 const ratio=innerWidth/innerHeight
 if(spot){
  const [,,x,z,reach]=spots[spot],tall=ratio<.85,far=top||tall?Math.max(reach,1500/ratio):reach
  controls.target.set(x,0,z)
  top?camera.position.set(x,far,z+1):tall?slanted(x,z,far):camera.position.set(x-far*.55,far*.62,z+far*.45)
  controls.maxDistance=far*3
  controls.update()
  return
 }
 if(area!=='pingshi'){
  const [x,,z]=areas[area].home
  const tall=ratio<.85
  const [low,high,across]={huwei:[2050,2560,2600],east:[3500,5600,4700],west:[4550,4130,6110],north:[5850,4150,7860],south:[7670,12130,10300],coast:[4720,5510,6340],annan:[6200,8300,9400],yongkang:[7700,11900,11400],rende:[9890,15230,13810],gueiren:[11630,17910,16240],shanhua:[6910,10640,12850],xinhua:[9150,14100,15900],xinshi:[7360,11330,14270],anding:[6610,10180,11340],madou:[9770,15050,13780],jiali:[9350,14410,13060],xinying:[8780,13530,14510],guanmiao:[12180,18760,17010],xigang:[8300,12780,11590],qigu:[14280,21990,19940],yanshui:[11110,17120,15520],liuying:[10310,15880,20000],xuejia:[9110,14040,13720],xiaying:[6180,9520,11110],baihe:[12200,18790,22120],houbi:[8800,13560,17070],jiangjun:[7800,12020,15130],yujing:[12260,18880,17120]}[area]
  const distance=Math.max(top||tall?high:low,top||tall?1700/ratio:across/ratio)
  controls.target.set(x,0,z)
  top?camera.position.set(x,distance,z+1):tall?slanted(x,z,distance):camera.position.set(x-distance*.62,distance*.62,z+distance*.42)
  controls.maxDistance=distance*1.5
  controls.update()
  return
 }
 controls.target.set(0,22,30)
 // The opening view: 45 degrees down, from the south-west corner, on phones as well
 const distance=top?Math.max(1460,775/ratio):Math.max(1100,960/ratio)
 camera.position.set(top?0:-distance*.5,top?distance:22+distance*.707,top?31:30+distance*.5)
 controls.maxDistance=Math.max(distance*1.5,2450)
 controls.update()
}


document.querySelector('#plan').onclick=()=>overview(true)
const container=document.querySelector('#labels')
const stations=[]
// Filled by metroview.js: names of lines and stations
const metroPins=[]
let fitMetro=()=>{}
let openMetro=()=>{}
let metroOpen=()=>false
const landLabels=createLandLabels()
for(const item of landLabels.slice(1,4)){
 const label=item.label.cloneNode(true)
 label.onclick=item.label.onclick
 label.className='label'
 label.hidden=true
 const center=item.center.clone()
 center.y=35
 stations.push({label,center})
}
list.onchange=()=>focusProject(list.value===''?-1:Number(list.value))
const facilityButton=document.querySelector('#amenities')
const facilityList=document.querySelector('#facilityList')
let facilityMode=false
const ownFacilities=facilities.length
const facilityAreas=facilities.map(()=>'pingshi')
for(const [name,items] of [['huwei',huweiFacilities],...Object.entries(placeFacilities).map(([key,own])=>[key,[...({east:barclayFacilities,north:zhengziFacilities,coast:anpingFacilities,annan:jiufenFacilities}[key]||[]),...own]])]){
 facilities.push(...items)
 facilityAreas.push(...items.map(()=>name))
}
const facilityArea=i=>facilityAreas[i]
const facilityGroups=['東區・平實園區','東區・虎尾寮','東區','中西區','北區','南區','安平區','安南區','永康區','仁德區','歸仁區','善化區','新化區','新市區','安定區','麻豆區','佳里區','新營區','關廟區','西港區','七股區','鹽水區','柳營區','學甲區','下營區','白河區','後壁區','將軍區','玉井區'].map(name=>{
 const group=document.createElement('optgroup')
 group.label=name
 facilityList.append(group)
 return group
})
const amenityLabels=facilities.map(([name,x,z,height,kind,copy,url],i)=>{
 const label=document.createElement('button')
 label.className='label facility'+([5,7,8,11].includes(i)?' planning':'')
 label.textContent=name
 label.hidden=true
 facilityGroups[Object.keys(areas).indexOf(facilityArea(i))].append(new Option(name,i))
 label.onclick=()=>{
  if(!brought(facilityArea(i)))return fetchFirst(facilityArea(i),label.onclick)
  selected=-1
  if(!shows(facilityArea(i))){
   openArea(facilityArea(i))
   showFacilities(true)
  }
  facilityList.selectedIndex=i+1
  const range=innerWidth<720?135:105
  controls.target.set(x,height*.4,z)
  camera.position.set(x-range*.5,height+range*.85,z+range)
  details.innerHTML='<button aria-label="關閉">×</button><b>'+name+'</b><p>'+kind+'</p><p>'+copy+'</p><small>模型位置、邊界及外觀為街廓示意。</small><p><a href="'+url+'" target="_blank" rel="noopener">查看來源</a></p>'
  details.hidden=false
  details.scrollTop=0
  details.querySelector('button').onclick=()=>{details.hidden=true;facilityList.selectedIndex=0}
  controls.update()
  render()
 }
 return {label,area:facilityArea(i),center:new THREE.Vector3(x,height,z)}
})
if(phone)for(const group of facilityGroups)group.remove()
facilityList.onchange=()=>{
 const item=amenityLabels[facilityList.selectedIndex-1]
 if(item)item.label.click()
 else overview(true)
}
function setFacilities(active){
 facilityMode=active
 if(phone)for(const group of facilityGroups)active?facilityList.append(group):group.remove()
 facilityList.hidden=!active
 facilityList.selectedIndex=0
 facilityButton.setAttribute('aria-pressed',String(active))
}
facilityButton.onclick=()=>showFacilities(!facilityMode)
function showFacilities(active){
 switchLand(false)
 if(!active)return
 setFacilities(true)
 document.querySelector('header small').textContent='點選設施看近景 · 用地邊界示意'
 if(area!=='pingshi'){
  const [x,z,least]=areas[area].use,distance=Math.max(least-100,areas[area].wide/camera.aspect)
  controls.maxDistance=distance*1.4
  controls.target.set(x,0,z)
  camera.position.set(x,distance*.9,z+distance*.36)
 }else{
  controls.target.set(25,0,63)
  const distance=Math.max(1430,865/camera.aspect)
  camera.position.set(25,distance*.96,63+distance*.28)
 }
 controls.update()
 render()
}
const landButton=document.querySelector('#land')
let landMode=false
let sunMode=false
let leaveSun=()=>{}
let pickSun=()=>{}
let pickExtra=null
let refreshMode=()=>{}
let areaChanged=()=>{}
let openWide=()=>{}
function setArea(next){
 if(area===next)return
 markSpot('')
 leaveSun()
 area=next
 document.querySelector('header b').textContent=areas[area].title
 for(const b of document.querySelectorAll('[data-area]'))b.setAttribute('aria-pressed',String(b.dataset.area===area))
 landButton.hidden=area!=='pingshi'
 openWide()
 shade.position.x=areas[area].aim[0]
 shade.position.z=areas[area].aim[1]
 plainLight()
 renderer.shadowMap.needsUpdate=true
 showLegend()
 fillMenu()
 areaChanged()
}
function openArea(next){
 if(!brought(next))return fetchFirst(next,()=>openArea(next))
 forget()
 step('打開'+next)
 markSpot('')
 setArea(next)
 switchLand(false)
}
for(const b of document.querySelectorAll('[data-area]'))b.onclick=()=>openArea(b.dataset.area)
const spotWalls={}
// A glowing wall along the outline of a development zone
function spotWall(key){
 const at=[],ring=spots[key][5],high=26
 ring.slice(1).forEach(([c,d],i)=>{
  const [a,b]=ring[i]
  at.push(a,0,b,c,0,d,c,high,d,a,0,b,c,high,d,a,high,b)
 })
 const shape=new THREE.BufferGeometry()
 shape.setAttribute('position',new THREE.Float32BufferAttribute(at,3))
 const wall=new THREE.Group()
 wall.add(new THREE.Mesh(shape,new THREE.MeshBasicMaterial({color:'#ffd35c',transparent:true,opacity:.45,side:THREE.DoubleSide,depthWrite:false})))
 // The line on the ground is drawn over the buildings, so that it also shows from above
 const flat=[],half=6
 ring.slice(1).forEach(([c,d],i)=>{
  const [a,b]=ring[i],l=Math.hypot(c-a,d-b)||1,u=(c-a)/l*half,v=(d-b)/l*half
  flat.push(a-u-v,2,b-v+u,c+u-v,2,d+v+u,c+u+v,2,d+v-u,a-u-v,2,b-v+u,c+u+v,2,d+v-u,a-u+v,2,b-v-u)
 })
 const line=new THREE.BufferGeometry()
 line.setAttribute('position',new THREE.Float32BufferAttribute(flat,3))
 const mark=new THREE.Mesh(line,new THREE.MeshBasicMaterial({color:'#ffd35c',side:THREE.DoubleSide,depthTest:false,depthWrite:false,transparent:true,opacity:.9}))
 mark.renderOrder=5
 wall.add(mark)
 scene.add(wall)
 return wall
}
function markSpot(key){
 if(spot===key)return
 spot=key
 if(key)spotWalls[key]??=spotWall(key)
 for(const k in spotWalls)spotWalls[k].visible=k===key
 document.querySelector('header b').textContent=key?spots[key][1]+' · 建築模型':areas[area].title
 for(const b of document.querySelectorAll('[data-area]'))b.setAttribute('aria-pressed',String(!key&&b.dataset.area===area))
 for(const b of document.querySelectorAll('[data-spot]'))b.setAttribute('aria-pressed',String(b.dataset.spot===key))
 fillMenu()
 areaChanged()
}
function openSpot(key){
 const [home]=spots[key]
 if(!brought(home))return fetchFirst(home,()=>openSpot(key))
 openArea(home)
 markSpot(key)
 overview()
 render()
}
for(const b of document.querySelectorAll('[data-spot]'))b.onclick=()=>openSpot(b.dataset.spot)
function switchLand(active){
 leaveSun()
 setFacilities(false)
 setUse(false)
 landMode=active
 landButton.setAttribute('aria-pressed',String(active))
 container.hidden=false
 document.querySelector('#names').textContent='隱藏案名'
 document.querySelector('header small').textContent=active?'中華東路兩側 · 點標籤看權屬與計畫':'長寬與棟位估算｜點建築看尺寸'
 overview(active)
 render()
}
landButton.onclick=()=>switchLand(!landMode)
document.querySelector('#reset').onclick=()=>switchLand(false)
document.querySelector('#names').onclick=e=>{
 container.hidden=!container.hidden
 render()
 e.target.textContent=container.hidden?'顯示案名':'隱藏案名'
}
// Filled by schoolview.js: the schools of a place, for any card. clickSpot: where the click being handled met a building or the ground
let schoolLine=()=>'',clickSpot=null
let start
renderer.domElement.addEventListener('pointerdown',e=>{start=[e.clientX,e.clientY]})
renderer.domElement.addEventListener('pointerup',e=>{
 if(!start||Math.hypot(start[0]-e.clientX,start[1]-e.clientY)>5)return
 const ray=new THREE.Raycaster()
 ray.setFromCamera(new THREE.Vector2(2*e.clientX/innerWidth-1,1-2*e.clientY/innerHeight),camera)
 const wall=ray.intersectObjects(blockTargets(),false)[0]?.point,ground=ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0,1,0),0),new THREE.Vector3())
 // A step into the wall, away from the camera
 clickSpot=wall?[wall.x+ray.ray.direction.x*.5,wall.z+ray.ray.direction.z*.5]:ground?[ground.x,ground.z]:null
 try{click(ray)}finally{clickSpot=null}
})
function click(ray){
 if(pickExtra)return pickExtra(ray)
 if(sunMode)return pickSun(ray)
 const hit=!landMode&&!useMode&&ray.intersectObjects(targets(),false)[0]
 if(hit)return focusProject(hit.object.userData.index)
 const point=ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0,1,0),0),new THREE.Vector3())
 // A grey building belongs to its block even when the ground behind it is another one.
 const mass=ray.intersectObjects(blockTargets(),false)[0]
 const zone=mass?zoneOfBlock(mass.object.userData.block):point?zoneAt(point.x,point.z):-1
 if(zone>=0&&(shows(zoneRegion(zone))||!isWide(zoneRegion(zone)))){
  if(!shows(zoneRegion(zone)))setArea(zoneRegion(zone))
  showZone(zone)
 }
}
const zoneWalls=buildZoneWalls(),zoneRegions=Object.keys(areas),wallsMade=new Set()
const useButton=document.querySelector('#use')
const legend=document.querySelector('#legend')
let useMode=false
const zoneOfBlock=b=>{
 const start=areaStart[regionOf('blocks')(b)]
 return start.zones+b-start.blocks
}
let useFilter=''
const ruleText={
 '虎住一':'只能作住宅，不得作非住宅使用',
 '虎住一(附)':'完成附帶條件後可依虎住二使用，未完成依虎住一',
 '虎住二':'住宅，另可設零售、餐飲、一般服務、事務所、診所與學前教育等，樓層與面積有限制',
 '虎住二(附)':'沿裕農路、裕義路兩側；完成附帶條件後可依虎住三使用，未完成依虎住二',
 '虎住三':'依臺南市施行細則容許使用，但不得作工業；基地最小面寬 20 公尺',
 '虎住三(附)':'已完成附帶條件，依虎住三使用，不受 20 公尺面寬限制',
 '住四(附)':'設有附帶條件，內容依計畫書；未完成前依住四使用',
 '商特-1(61)(附)':'國平重劃區的商業區，可作住宅、零售、餐飲、旅館、辦公等使用，項目依計畫書',
 '商四(130)(附)':'設有附帶條件；舞廳、酒家等營業場所不得設置，大型商場與戲院等依規定辦理回饋',
 '商四-1(142)':'三樓以下應作商業使用，不得作住宅；其他依臺南市施行細則的商業區規定',
 '住四-1':'建築物高度不得超過 21 公尺',
 '住六-1':'策略性發展街廓另有建蔽率 40%、容積率 350% 的規定',
 '住八':'策略性發展街廓另有建蔽率 40%、容積率 560% 的規定'
}
const houseRules=code=>/^(虎住|住[四六八]|商特-1\(61|商四\(130|商四-1)/.test(code)?code.split('／').filter(c=>ruleText[c]).map(c=>'<p><b class="lotname">'+c+'</b> '+ruleText[c]+'</p>').join(''):''
const planLinks={
 pingshi:[['分區圖',planPage(60)],['管制規定',planPage(72)]],
 huwei:[['分區圖',planPage(10)],['管制規定',planPage(72)]],
 yujing:[['變更玉井都市計畫（第四次通盤檢討）（第一階段）','https://udweb.tainan.gov.tw/News_Content.aspx?n=17104&s=7663599'],['變更玉井都市計畫（第四次通盤檢討）（第二階段）','https://udweb.tainan.gov.tw/News_Content.aspx?n=17104&s=8825333'],['變更玉井都市計畫（第四次通盤檢討）（土地使用分區管制要點）細部計畫','https://udweb.tainan.gov.tw/News_Content.aspx?n=17104&s=7663603']],
 jiangjun:[['「變更將軍（漚汪地區）都市計畫（第四次通盤檢討）主要計畫案」、「變更將軍（漚汪地區）都市計畫（第四次通盤檢討）（土地使用分區管制要點）細部計畫案」公開展覽','https://udweb.tainan.gov.tw/News_Content.aspx?n=17102&s=8585729'],['檢送「變更將軍（漚汪地區）都市計畫（第四次通盤檢討）主要計畫案」計畫書圖文件','https://udweb.tainan.gov.tw/News_Content.aspx?n=17103&s=8714153'],['將軍漚汪地區都市計畫圖重製專案通檢案生效公告','https://tnh.org.tw/news.asp?ID=10895&q=']],
 houbi:[['變更後壁主要計畫(第四次通盤檢討)（含都市計畫圖重製）（第一階段）','https://udweb.tainan.gov.tw/News_Content.aspx?n=17104&s=7944817'],['變更後壁主要計畫(第四次通盤檢討)（含都市計畫圖重製）（第二階段）','https://udweb.tainan.gov.tw/News_Content.aspx?n=17104&s=8653417'],['變更後壁主要計畫(第四次通盤檢討)（含都市計畫圖重製）（第三階段）','https://udweb.tainan.gov.tw/News_Content.aspx?n=17104&s=8851550'],['變更後壁都市計畫（第四次通盤檢討）（第一階段）（土地使用分區管制要點）細部計畫','https://udweb.tainan.gov.tw/News_Content.aspx?n=17104&s=7944894']],
 baihe:[['變更白河都市計畫（都市計畫圖重製專案通盤檢討）','https://udweb.tainan.gov.tw/News_Content.aspx?n=17104&s=8711615'],['變更白河都市計畫(主要計畫及細部計畫分離專案通盤檢討)(土地使用分區管制要點)細部計畫案','https://udweb.tainan.gov.tw/News_Content.aspx?n=17104&s=7705934'],['變更關子嶺（含枕頭山附近地區）特定區計畫（公共設施用地專案通盤檢討）案','https://udweb.tainan.gov.tw/News_Content.aspx?n=17104&s=8707769'],['變更關子嶺（含枕頭山附近地區）特定區計畫（第三次通盤檢討）（第二階段）','https://udweb.tainan.gov.tw/News_Content.aspx?n=17104&s=7911368']],
 xiaying:[['變更下營主要計畫（第四次通盤檢討)（含計畫圖重製）（第三階段）案','https://udweb.tainan.gov.tw/News_Content.aspx?n=17104&s=8808981'],['變更下營主要計畫（第四次通盤檢討）(含計畫圖重製)（第二階段）','https://udweb.tainan.gov.tw/News_Content.aspx?n=17104&s=8694452'],['變更下營都市計畫(修訂市場用地土地使用分區管制要點)案','https://udweb.tainan.gov.tw/News_Content.aspx?n=17102&s=7662922']],
 xuejia:[['變更學甲都市計畫（第三次通盤檢討）主要計畫（第一階段）','https://udweb.tainan.gov.tw/News_Content.aspx?n=17104&s=8764349'],['變更學甲都市計畫（第三次通盤檢討）主要計畫（第二階段）','https://udweb.tainan.gov.tw/News_Content.aspx?n=17104&s=8819241'],['變更學甲都市計畫（土地使用分區及都市設計管制要點）（第三次通盤檢討）細部計畫（第一階段）','https://udweb.tainan.gov.tw/News_Content.aspx?n=17104&s=8764588']],
 liuying:[['變更柳營主要計畫(第三次通盤檢討)（含都市計畫圖重製）（第一階段）案','https://udweb.tainan.gov.tw/News_Content.aspx?n=17104&s=7935629'],['變更柳營都市計畫（第三次通盤檢討）（土地使用分區管制要點）細部計畫（第一階段）','https://udweb.tainan.gov.tw/News_Content.aspx?n=17104&s=7935838'],['變更柳營主要計畫(第三次通盤檢討)（含都市計畫圖重製）（第二階段）','https://udweb.tainan.gov.tw/News_Content.aspx?n=17104&s=8720687'],['變更柳營都市計畫（第三次通盤檢討）（土地使用分區管制要點）細部計畫（第二階段）','https://udweb.tainan.gov.tw/News_Content.aspx?n=17104&s=8720670'],['高速公路新營交流道附近特定區計畫第四次通盤檢討主要計畫第一階段','https://udweb.tainan.gov.tw/News_Content.aspx?n=17104&s=8730811'],['高速公路新營交流道附近特定區計畫第四次通盤檢討細部計畫第一階段','https://udweb.tainan.gov.tw/News_Content.aspx?n=17104&s=8731061']],
 yanshui:[['更正「變更鹽水都市計畫（第三次通盤檢討）案（含都市計畫圖重製）（第一階段）」案公告圖說之比例尺','https://udweb.tainan.gov.tw/News_Content.aspx?n=17104&s=7663595'],['變更鹽水都市計畫（第三次通盤檢討）（土地使用分區管制）細部計畫（第一階段）','https://udweb.tainan.gov.tw/News_Content.aspx?n=17104&s=7663612'],['變更鹽水都市計畫（部分私立南榮工專為文教區（供玉秀雙語學校使用））案','https://udweb.tainan.gov.tw/News_Content.aspx?n=17104&s=8744855'],['變更鹽水都市計畫（土地使用分區管制要點）細部計畫（配合玉秀雙語學校使用）案','https://udweb.tainan.gov.tw/News_Content.aspx?n=17104&s=8744969'],['變更鹽水都市計畫（部分私立南榮工專為文教區、部分農業區為文教區（附））案公開展覽（計畫書內附現行計畫圖）','https://udweb.tainan.gov.tw/News_Content.aspx?n=17102&s=8643800'],['高速公路新營交流道附近特定區計畫第四次通盤檢討主要計畫第一階段','https://udweb.tainan.gov.tw/News_Content.aspx?n=17104&s=8730811'],['高速公路新營交流道附近特定區計畫第四次通盤檢討細部計畫第一階段','https://udweb.tainan.gov.tw/News_Content.aspx?n=17104&s=8731061']],
 qigu:[['擬定七股都市計畫（土地使用分區管制要點）細部計畫','https://udweb.tainan.gov.tw/News_Content.aspx?n=17104&s=7705947']],
 xigang:[['變更西港都市計畫（第五次通盤檢討）再公開展覽（僅作為底圖）','https://udweb.tainan.gov.tw/News_Content.aspx?n=17102&s=8804079']],
 guanmiao:[['變更關廟都市計畫（第四次通盤檢討）（第五階段）','https://udweb.tainan.gov.tw/News_Content.aspx?n=17104&s=8821340'],['變更關廟都市計畫（都市計畫圖重製專案通盤檢討）公開展覽','https://udweb.tainan.gov.tw/News_Content.aspx?n=17102&s=8815862'],['變更關廟都市計畫（第四次通盤檢討）（土地使用管制要點）2016 年公開展覽','https://udweb.tainan.gov.tw/News_Content.aspx?n=17102&s=7663028']],
 xinying:[['新營都市計畫第三次通盤檢討（含計畫圖重製）第一階段','https://udweb.tainan.gov.tw/News_Content.aspx?n=17104&s=7705939'],['新營都市計畫第三次通盤檢討（含計畫圖重製）第三階段','https://udweb.tainan.gov.tw/News_Content.aspx?n=17104&s=8561342'],['新營都市計畫第三次通盤檢討（含計畫圖重製）第四階段','https://udweb.tainan.gov.tw/News_Content.aspx?n=17104&s=8615262'],['新營都市計畫第三次通盤檢討（含計畫圖重製）第五階段','https://udweb.tainan.gov.tw/News_Content.aspx?n=17104&s=8786683'],['新營都市計畫土地使用分區管制要點暨都市設計準則（第二次通盤檢討）第一階段細部計畫','https://udweb.tainan.gov.tw/News_Content.aspx?n=17104&s=7705940'],['高速公路新營交流道附近特定區計畫第四次通盤檢討主要計畫第一階段','https://udweb.tainan.gov.tw/News_Content.aspx?n=17104&s=8730811'],['高速公路新營交流道附近特定區計畫第四次通盤檢討細部計畫第一階段','https://udweb.tainan.gov.tw/News_Content.aspx?n=17104&s=8731061']],
 jiali:[['變更佳里主要計畫：農田水利設施專用區改為機關用地','https://udweb.tainan.gov.tw/News_Content.aspx?n=17104&s=8741165'],['變更佳里主要計畫：公墓用地改為機關、綠地與道路用地','https://udweb.tainan.gov.tw/News_Content.aspx?n=17104&s=7869654'],['佳里都市計畫第五次通盤檢討（公開展覽，僅作為底圖）','https://udweb.tainan.gov.tw/News_Content.aspx?n=17102&s=8590149']],
 madou:[['麻豆交流道特定區計畫圖','https://udweb.tainan.gov.tw/News_Content.aspx?n=17104&s=8782234'],['土地使用分區管制要點細部計畫','https://udweb.tainan.gov.tw/News_Content.aspx?n=17104&s=8782238'],['第三次通盤檢討變更案第8案','https://udweb.tainan.gov.tw/News_Content.aspx?n=17104&s=8718200']],
 anding:[['安定主要計畫（2026 年）','https://udweb.tainan.gov.tw/News_Content.aspx?n=17104&s=8825135'],['安定細部計畫與土地使用管制要點（2026 年）','https://udweb.tainan.gov.tw/News_Content.aspx?n=17104&s=8825137'],['南科特定區（科學園區部分）','https://udweb.tainan.gov.tw/News_Content.aspx?n=17104&s=8717807'],['南科新市區 A 至 O 區塊細部計畫','https://udweb.tainan.gov.tw/News_Content.aspx?n=17104&s=8797385']],
 xinshi:[['新市都市計畫圖','https://udweb.tainan.gov.tw/News_Content.aspx?n=17104&s=7948907'],['新市信義段兩筆土地的變更','https://udweb.tainan.gov.tw/News_Content.aspx?n=17104&s=8607819'],['南科特定區（科學園區部分）','https://udweb.tainan.gov.tw/News_Content.aspx?n=17104&s=8717807'],['南科新市區 A 至 O 區塊細部計畫','https://udweb.tainan.gov.tw/News_Content.aspx?n=17104&s=8797385'],['液晶電視專用區','https://udweb.tainan.gov.tw/News_Content.aspx?n=17104&s=8721689']],
 xinhua:[['新化都市計畫圖（第一階段）','https://udweb.tainan.gov.tw/News_Content.aspx?n=17104&s=7937103'],['新化都市計畫圖（第二階段）','https://udweb.tainan.gov.tw/News_Content.aspx?n=17104&s=8598476'],['新化都市計畫圖（第三階段）','https://udweb.tainan.gov.tw/News_Content.aspx?n=17104&s=8795197'],['新化土地使用管制要點','https://udweb.tainan.gov.tw/News_Content.aspx?n=17104&s=7937400'],['虎頭埤特定區','https://udweb.tainan.gov.tw/News_Content.aspx?n=17104&s=8601610']],
 shanhua:[['善化主要計畫圖','https://udweb.tainan.gov.tw/News_Content.aspx?n=17104&s=7705941'],['善化細部計畫書','https://udweb.tainan.gov.tw/News_Content.aspx?n=17104&s=7711792'],['南科特定區計畫圖','https://udweb.tainan.gov.tw/News_Content.aspx?n=17104&s=8717807'],['南科特定區細部計畫','https://udweb.tainan.gov.tw/News_Content.aspx?n=17104&s=8797385']],
 gueiren:[['歸仁都市計畫圖','https://udweb.tainan.gov.tw/News_Content.aspx?n=17104&s=8556261'],['歸仁都市計畫書','https://udweb.tainan.gov.tw/News_Content.aspx?n=17104&s=7663666'],['高鐵臺南車站特定區計畫圖','https://udweb.tainan.gov.tw/News_Content.aspx?n=17104&s=7914615'],['高鐵臺南車站特定區細部計畫','https://udweb.tainan.gov.tw/News_Content.aspx?n=17104&s=7920714']],
 rende:[['仁德都市計畫圖','https://udweb.tainan.gov.tw/News_Content.aspx?n=17104&s=8773442'],['仁德（文賢地區）計畫圖','https://udweb.tainan.gov.tw/News_Content.aspx?n=17104&s=7909847'],['都會公園特定區計畫圖','https://udweb.tainan.gov.tw/News_Content.aspx?n=17104&s=7929637'],['交流道附近特定區計畫圖','https://udweb.tainan.gov.tw/News_Content.aspx?n=17102&s=7662938']],
 yongkang:[['永康六甲頂細部計畫（第四階段）','https://udweb.tainan.gov.tw/News_Content.aspx?n=17104&s=8774141'],['永康交流道特定區計畫（第 14、26 案）','https://udweb.tainan.gov.tw/News_Content.aspx?n=17104&s=7763565'],['邊界調整公展圖','https://udweb.tainan.gov.tw/News_Content.aspx?n=17102&s=7712190']],
 annan:[['公展計畫圖','https://www.tainan.gov.tw/news_content.aspx?n=13373&s=7701038'],['建蔽與容積',jiufenPlan+140],['策略性發展街廓',jiufenPlan+87],['2022 年第一階段公告','https://udweb.tainan.gov.tw/News_Content.aspx?n=17104&s=7926532'],['2026 年第五階段公告','https://udweb.tainan.gov.tw/News_Content.aspx?n=17104&s=8841860']],
 east:[['公告與計畫書圖','https://udweb.tainan.gov.tw/News_Content.aspx?n=17102&s=8819569'],['管制規定',planPage(72)]],
 west:[['第二次通盤檢討公告與計畫書圖','https://udweb.tainan.gov.tw/News_Content.aspx?n=17104&s=7663605'],['2020 年公告版本','https://udweb.tainan.gov.tw/News_Content.aspx?n=17104&s=7705942']],
 north:[['2019 年再公展計畫圖','https://udweb.tainan.gov.tw/News_Content.aspx?n=17104&s=7576416'],['2020 年公告與計畫書圖','https://udweb.tainan.gov.tw/News_Content.aspx?n=17104&s=7705944'],['2024 年公告','https://udweb.tainan.gov.tw/News_Content.aspx?n=17104&s=8644472'],['建蔽與容積','https://w3fs.tainan.gov.tw/Download.ashx?u=LzAwMS9VcGxvYWQvMTY2L3JlbGZpbGUvMTc5NzgvODY0NDQ3Mi83NTZiZjJkMi0wZDNhLTQ3N2MtOWQzNy04NGVkZmNkYjk3MzcucGRm&n=5YyX5Y2A5LqM6YCa5YaNMuWGjTPmoYjntLDpg6joqIjnlavmm7gt55m85biD5a%2bm5pa9LeabuOexpC5wZGY%3d#page=52']],
 south:[['2022 年公告與計畫書圖','https://udweb.tainan.gov.tw/News_Content.aspx?n=17104&s=7932529'],['2020 年公展計畫圖','https://udweb.tainan.gov.tw/News_Content.aspx?n=17102&s=7711732'],['建蔽與容積','https://w3fs.tainan.gov.tw/Download.ashx?u=LzAwMS9VcGxvYWQvMTY2L3JlbGZpbGUvMTc5NzgvODY0NDQ3Mi83NTZiZjJkMi0wZDNhLTQ3N2MtOWQzNy04NGVkZmNkYjk3MzcucGRm&n=5YyX5Y2A5LqM6YCa5YaNMuWGjTPmoYjntLDpg6joqIjnlavmm7gt55m85biD5a%2bm5pa9LeabuOexpC5wZGY%3d#page=52']],
 coast:[['公告與計畫書圖','https://udweb.tainan.gov.tw/News_Content.aspx?n=17104&s=7861349'],['核定計畫書',
  'https://w3fs.tainan.gov.tw/Download.ashx?u=LzAwMS9VcGxvYWQvMTY2L3JlbGZpbGUvMTc5NzgvNzg2MTM0OS84NGY0NWYyNS0xZWIyLTRmYmUtODVhOC1lOWM4OTQ2ZWVlZGQucGRm&n=5a6J5bmz57Sw6KiI5pu45qC45a6a54mIKOS4iue2sueUqCkucGRm'],['安平港歷史風貌園區 2020 年公展計畫圖','https://udweb.tainan.gov.tw/News_Content.aspx?n=17102&s=7705926'],['安平港歷史風貌園區 2026 年公告','https://udweb.tainan.gov.tw/News_Content.aspx?n=17104&s=8853051'],['2024 年國宅都更變更案','https://udweb.tainan.gov.tw/News_Content.aspx?n=17104&s=8631641']]
}
// Lots that the plan maps do not settle: said on top of their card. Numbers count from the first lot of the district
const handDrawn={
 madou:[266,267,514,515,516,517,518,519,520,521,522,523,524,525,526,528,529,530],
 xuejia:[142,143,296,299,300,301,302,303,304,305,306,307],
 xiaying:[215,216],
 jiangjun:[122,245]
}
function doubtOf(i){
 const region=zoneRegion(i),code=zones[i][0]
 if(region==='yongkang'&&/^第[一二]種住宅區/.test(code))return '六甲頂一帶有些街廓在計畫圖上讀不清楚，第一種或第二種住宅區的種別不確定'
 if(region==='jiali'&&/（住[一二]）/.test(code))return '圖上沒有畫出住一和住二的界線，是依圖上文字的位置判讀'
 return handDrawn[region]?.includes(i-areaStart[region].zones)?'範圍是依公告圖說人工補畫，邊界為概略':''
}
function showZone(i){
 const [code,use,limits,size,points]=zones[i]
 const within=list=>list.map(([name,x,z])=>inside(x,z,points)?name:'').filter(Boolean)
 const names=[...new Set([
  ...projects.filter(p=>p[4].some(([,x,z])=>inside(x,z,points))).map(p=>p[0]),
  ...within(facilities).filter(name=>!/^(單車|安居|R10)/.test(name))
 ])]
 selected=-1
 list.value=''
 details.innerHTML='<button aria-label="關閉">×</button><b><i class="swatch" style="background:'+uses[use][1]+'"></i>'+uses[use][0]+' · '+code+'</b><p>'+uses[use][2]+'</p>'+(doubtOf(i)?'<p class="doubt"><b>推定</b> '+doubtOf(i)+'。請以使用分區證明為準。</p>':'')+houseRules(code)+
 '<table><tr><th>建蔽率／容積率</th><td>'+zoneLimits(limits)+'</td></tr><tr><th>面積</th><td>'+(size||'約 '+(Math.round(zoneArea(points)/100)*100).toLocaleString()+' ㎡（圖面量測）')+'</td></tr><tr><th>街廓內</th><td>'+(names.join('、')||'模型尚無建案或設施')+'</td></tr></table>'+
 lots.filter(([,x,z])=>inside(x,z,points)).map(([name,,,role,copy,link])=>'<p><b class="lotname">'+name+'</b><br>'+role+'。'+copy+' <a target="_blank" rel="noopener" href="'+link+'">來源</a></p>').join('')+
 '<small>分區為都市計畫用途，不代表現況。'+({south:'地塊形狀依南區細部計畫第二次通盤檢討（第一階段）計畫圖，規定依 2022 年 11 月發布的計畫書，之後的個案變更未納入',yujing:'玉井市區的地塊形狀依玉井都市計畫第四次通盤檢討的計畫圖（2018 年第一階段，並加入 2026 年 7 月第二階段「市五」市場用地改為住宅區、公園與道路的變更），由程式讀出，邊界有數公尺誤差，規定依計畫書。計畫區外為非都市土地分區',jiangjun:'將軍（漚汪地區）都市計畫依 2021 年 6 月 16 日發布實施的內容（都市計畫圖重製專案通盤檢討）。地塊形狀由程式讀自第四次通盤檢討報部審議的向量計畫圖，該案審議中、尚未生效的變更已依計畫書的現行都市計畫示意圖還原。建蔽率與容積率依 2023 年公開展覽的細部計畫書所列現行土地使用分區管制要點。計畫區外為非都市土地分區',houbi:'後壁市區的地塊形狀依後壁主要計畫第四次通盤檢討的計畫圖（2023 年第一階段，並加入 2024 年第二階段與 2026 年第三階段的變更），由程式讀出，邊界有數公尺誤差，規定依計畫書。計畫區外為非都市土地分區',baihe:'白河市區的地塊形狀依白河都市計畫的計畫圖（2024 年重製專案通盤檢討），關子嶺、枕頭山與白河水庫一帶依關子嶺特定區計畫書的全區示意圖，並加入 2024 年公共設施用地專案通盤檢討的變更，由程式讀出，邊界有數公尺誤差，規定依計畫書。關子嶺特定區各分區的建蔽率與容積率未查到現行條文，所以沒有標示。計畫區外為非都市土地分區',xiaying:'地塊形狀依 2026 年 4 月發布實施的下營主要計畫第四次通盤檢討（第三階段）計畫書所附的變更後都市計畫示意圖，由程式讀出。建蔽率與容積率依 2012 年公開展覽資料所列的下營土地使用分區管制要點；2021 年 12 月發布的細部計畫沒有找到全文，數值可能已調整。計畫區外為非都市土地分區',xuejia:'地塊形狀依 2025 年 8 月發布實施的學甲都市計畫第三次通盤檢討（第一階段）計畫圖，由程式讀出；2026 年 6 月發布的第二階段（機關用地變更為住宅區）以手工概略補上。建蔽率與容積率依 2025 年 8 月發布的細部計畫。計畫區外為非都市土地分區',liuying:'地塊形狀依柳營都市計畫的計畫圖（2022 年第三次通盤檢討第一階段，並加入 2025 年第二階段的變更）與高速公路新營交流道附近特定區計畫的計畫圖，由程式讀出，邊界有數公尺誤差，規定依計畫書。面積很小的電路鐵塔用地沒有畫出。計畫區外為非都市土地分區',yanshui:'地塊形狀依鹽水都市計畫的現行計畫圖（2018 年第三次通盤檢討，圖取自 2024 年計畫書內的現行計畫示意圖，並加入 2025 年玉秀雙語學校的變更）與高速公路新營交流道附近特定區計畫的計畫圖，由程式讀出，邊界有數公尺誤差，規定依計畫書。計畫圖上的「商業區（低強度）」範圍太小讀不出來，沒有另外分出。計畫區外為非都市土地分區',qigu:'地塊形狀依 2020 年 8 月發布實施的七股都市計畫圖，由程式讀出，規定依計畫書。計畫區外為非都市土地分區，其中國家公園區另依台江國家公園計畫管制',xigang:'地塊形狀依西港都市計畫的計畫圖，由程式讀出，規定依計畫書與土地使用分區管制要點；部分街廓為推估。計畫區外為非都市土地分區',guanmiao:'地塊形狀依 2026 年 5 月公開展覽的關廟都市計畫重製圖，由程式讀出；該圖是現行計畫的重製，另有 3 處合計約 1 公頃的變更還在審議。2026 年 6 月發布的第四次通盤檢討第五階段以手工概略補上。建蔽率與容積率依 2016 年公展書所列的現行條文，2020 年發布版未能核對。計畫區外為非都市土地分區',xinying:'地塊形狀依新營都市計畫（重製通盤檢討）與高速公路新營交流道附近特定區計畫的計畫圖，由程式讀出，規定依計畫書。計畫區外為非都市土地分區',jiali:'地塊形狀依佳里都市計畫的計畫圖，由程式讀出，規定依計畫書；住一與住二的界線依圖上文字判讀，部分街廓為推估。計畫區外為非都市土地分區',madou:'地塊形狀依高速公路麻豆交流道附近特定區計畫（第四次通盤檢討，含圖重製）的計畫圖，由程式讀出，規定依土地使用分區管制要點。計畫區外為非都市土地分區',anding:'地塊形狀依安定都市計畫（第五次通盤檢討第一階段）與南科特定區的計畫圖，由程式讀出，規定依計畫書。計畫區外為非都市土地分區',xinshi:'地塊形狀依新市都市計畫（重製通盤檢討）與南科特定區的計畫圖，由程式讀出，規定依計畫書。計畫區外為非都市土地分區',xinhua:'地塊形狀依新化都市計畫（第三次通盤檢討）的計畫圖，由程式讀出，規定依計畫書；虎頭埤特定區邊界為概略，限制未逐項查證。計畫區外為非都市土地分區',shanhua:'地塊形狀依善化都市計畫（第四次通盤檢討）與南部科學園區特定區的計畫圖，由程式讀出；規定依計畫書。計畫區外為非都市土地分區',gueiren:'地塊形狀依歸仁都市計畫與高速鐵路臺南車站特定區的計畫圖，由程式讀出；規定依計畫書。計畫區外為非都市土地分區。還在公展的行政中心區段徵收與自來水專用區變更未納入',rende:'地塊形狀依仁德、仁德（文賢地區）、臺南都會公園特定區與高速公路臺南交流道附近特定區的計畫圖，由程式讀出；規定依計畫書。計畫區外為非都市土地分區。2026 年的個案變更未納入，交流道特定區的圖是 2013 年版，可能與現行計畫有出入',yongkang:'地塊形狀依高速公路永康交流道附近特定區與永康六甲頂的都市計畫圖，由程式讀出，六甲頂部分住宅區的種別為推定；規定依計畫書。較近期的個案與階段變更未納入',annan:'地塊形狀與分區編號依 2020 年 8 月安南區細部計畫公展計畫圖，由程式讀出；規定依 2022 年 10 月核定計畫書，並與 2026 年 10 月公告的分區面積比對。之後的小範圍變更未納入',north:'地塊形狀依 2019 年 12 月北區細部計畫再公展計畫圖，規定依 2020 年 7 月與 2024 年 6 月發布的計畫書，之後的個案變更未納入',coast:'地塊形狀依 2020 年安平區與安平港歷史風貌園區細部計畫公展計畫圖，規定依 2021 年 12 月核定與 2026 年 12 月公告的計畫書；漁光島與安平二期國宅已改依最新變更，其他個案變更未納入',east:'地塊形狀依 2026 年 6 月東區細部計畫第三次通盤檢討公展圖，規定依同案公展計畫書，尚未核定',west:'地塊形狀依 2018 年 6 月發布的中西區細部計畫第二次通盤檢討計畫圖，並依 2020 年 6 月公告版本更新，規定依計畫書，之後的個案變更未納入'}[zoneRegion(i)]||'依 2026 年東區細部計畫公展計畫書')+'，實際以核定圖及使用分區證明為準。邊界為示意。</small><p>'+planLinks[zoneRegion(i)].map(([text,url])=>'<a target="_blank" rel="noopener" href="'+url+'">'+text+'</a>').join('　')+'</p>'
 details.hidden=false
 details.scrollTop=0
 details.querySelector('button').onclick=()=>{details.hidden=true}
 render()
}
// There are thousands of blocks: a label is made when there is room for it, and names that read the same are measured once
const useLabels=[],textWidth=new Map()
const zoneSpots={}
const makeSpots=region=>zones.map((zone,i)=>i).filter(i=>zoneRegion(i)===region).map(i=>{
 const [code,use,,,points]=zones[i]
 const [x,z]=zoneCenter(points),text=code+'｜'+uses[use][0]
 let label
 return {use,text,area:zoneRegion(i),center:new THREE.Vector3(x,4,z),get label(){
  if(!label){
   label=document.createElement('button')
   label.className='label zone'
   label.style.setProperty('--use',uses[use][1])
   label.textContent=text
   label.onclick=()=>showZone(i)
   label.hidden=true
   useLabels.push(this)
  }
  return label
 }}
})
function setUse(active,filter=''){
 useMode=active
 useFilter=filter
 useButton.setAttribute('aria-pressed',String(active))
 for(const region of zoneRegions){
  const on=active&&shows(region)
  if(on)wallsMade.add(region)
  if(wallsMade.has(region))for(const wall of zoneWalls(region))wall.visible=on&&(!filter||wall.userData.use===filter)
 }
 for(const row of legend.querySelectorAll('button'))row.setAttribute('aria-pressed',String(active&&row.dataset.use===filter))
}
function showUses(active,filter=''){
 const stay=useMode&&active
 if(!stay)switchLand(false)
 setUse(active,filter)
 if(active&&!stay){
  document.querySelector('header small').textContent='都市計畫用途 · 點地塊看建蔽與容積'
  const [x,z,least]=areas[area].use
  const distance=Math.max(least,areas[area].wide/camera.aspect)
  controls.maxDistance=Math.max(controls.maxDistance,distance*1.3)
  controls.target.set(x,0,z)
  camera.position.set(x,distance*.86,z+distance*.5)
  controls.update()
 }
 render()
}
useButton.onclick=()=>showUses(!useMode)
for(const [use,[name,color]] of Object.entries(uses)){
 const row=document.createElement('button')
 row.dataset.use=use
 row.setAttribute('aria-pressed','false')
 row.innerHTML='<i class="swatch" style="background:'+color+'"></i>'+name
 row.onclick=()=>showUses(true,useMode&&useFilter===use?'':use)
 legend.append(row)
}
legend.insertAdjacentHTML('beforeend','<small></small>')
legend.open=innerWidth>720
function showLegend(){
 legend.querySelector('small').textContent={south:'南區細部計畫第二次通盤檢討計畫圖，規定依 2022 年 11 月發布的計畫書，之後的個案變更未納入',yujing:'玉井都市計畫第四次通盤檢討（2018 年第一階段、2026 年第二階段）的計畫圖，計畫區外為非都市土地分區；公展中的變更未納入',jiangjun:'將軍（漚汪地區）都市計畫現行計畫（2021 年 6 月發布實施），計畫區外為非都市土地分區',houbi:'後壁主要計畫第四次通盤檢討（2023 年第一階段、2024 年第二階段、2026 年第三階段）的計畫圖，計畫區外為非都市土地分區；公展中的變更未納入',baihe:'白河都市計畫（2024 年重製專案通盤檢討）的計畫圖與關子嶺特定區計畫（2024 年）計畫書的全區示意圖，計畫區外為非都市土地分區；公展中的變更未納入',xiaying:'下營主要計畫第四次通盤檢討第三階段計畫書附圖（2026 年 4 月發布），計畫區外為非都市土地分區',xuejia:'學甲都市計畫第三次通盤檢討第一階段計畫圖（2025 年 8 月發布）與第二階段（2026 年 6 月發布，手工概略），計畫區外為非都市土地分區',liuying:'柳營都市計畫（2022 年第三次通盤檢討第一階段與 2025 年第二階段）與新營交流道附近特定區計畫（2025 年）的計畫圖，計畫區外為非都市土地分區；規劃或公展中的變更未納入',yanshui:'鹽水都市計畫（2018 年第三次通盤檢討第一階段與 2025 年變更）與新營交流道附近特定區計畫（2025 年）的計畫圖，計畫區外為非都市土地分區；規劃或公展中的變更未納入',qigu:'七股都市計畫（2020 年 8 月發布實施）；2022 年公開展覽的整體開發變更還沒有查到發布，未納入。計畫區外為非都市土地分區',xigang:'西港都市計畫現行內容，底圖取自第五次通盤檢討再公開展覽圖（2026 年 3 月），還在審議的變更已還原、未納入；計畫區外為非都市土地分區',guanmiao:'關廟都市計畫重製圖（2026 年 5 月公開展覽，內容為現行計畫的重製，含 3 處審議中的小變更）與第四次通盤檢討第五階段（2026 年 6 月發布，手工概略），計畫區外為非都市土地分區',xinying:'新營都市計畫（第一至第五階段，2020 至 2025 年）與新營交流道附近特定區計畫（2025 年）的計畫圖，計畫區外為非都市土地分區；規劃或公展中的變更未納入',jiali:'佳里都市計畫已發布實施的內容（至 2025 年 5 月），底圖取自第五次通盤檢討公開展覽圖（2023 年），還在審議的變更已還原、未納入；計畫區外為非都市土地分區',madou:'高速公路麻豆交流道附近特定區計畫第四次通盤檢討（2025 年 11 月）與第三次通盤檢討第 8 案（2025 年 1 月）的計畫圖，計畫區外為非都市土地分區；規劃或公展中的變更未納入',anding:'安定都市計畫（2026 年 7 月）與南科特定區（2025 至 2026 年）的計畫圖，計畫區外為非都市土地分區；規劃或公展中的變更未納入',xinshi:'新市都市計畫（2023 年）、南科特定區（2025 至 2026 年）與液晶電視園區（2025 年）的計畫圖，計畫區外為非都市土地分區；規劃或公展中的變更未納入',xinhua:'新化都市計畫（2022 至 2026 年分階段發布）的計畫圖，虎頭埤特定區邊界為概略，計畫區外為非都市土地分區；規劃或公展中的變更未納入',shanhua:'善化都市計畫（2020 年起發布）與南部科學園區特定區（2025 年）的計畫圖，計畫區外為非都市土地分區；規劃或公展中的變更未納入',gueiren:'歸仁都市計畫（2023 年）與高鐵臺南車站特定區（2022 年）的計畫圖，計畫區外為非都市土地分區；公展中的變更未納入',rende:'仁德、文賢、都會公園與臺南交流道附近特定區的都市計畫圖，計畫區外為非都市土地分區；2026 年的個案變更未納入',yongkang:'高速公路永康交流道附近特定區與永康六甲頂的都市計畫圖，近期的個案與階段變更未納入',annan:'2020 年安南區公展計畫圖，規定依 2022 年核定計畫，之後的小範圍變更未納入',north:'2019 年北區細部計畫再公展計畫圖，規定依 2020 與 2024 年發布的計畫書，之後的個案變更未納入',coast:'2020 年安平區與安平港歷史風貌園區公展計畫圖，規定依 2021 與 2026 年公告的計畫書',east:'2026 年 6 月東區細部計畫公展圖與計畫書，尚未核定',west:'2018 年中西區細部計畫圖，依 2020 年公告版本更新，之後的個案變更未納入'}[area]||'2026 年公展計畫書，非核定圖'
 for(const row of legend.querySelectorAll('button'))row.hidden=!zones.some((zone,i)=>zone[1]===row.dataset.use&&shows(zoneRegion(i)))
}
showLegend()
// Names of the dim districts around the open one (around.js)
let districtTags=()=>[]
// School names and when they are shown (schoolview.js)
const schoolPins=[]
// Filled by find.js: the address that was searched
let searchPins=()=>[]
let schoolTags=()=>[]
const districtPins=[]
function render(){
 // A whole district is seen from far away, so the depth range follows the distance
 const distance=camera.position.distanceTo(controls.target),network=metroOpen()
 const near=network?Math.max(10,distance/60):isWide(area)?Math.max(10,Math.min(150,distance/60)):10,far=network?distance*2+20000:isWide(area)?Math.max(15000,distance*1.7+4000):5500
 if(camera.near!==near||camera.far!==far){
  camera.near=near
  camera.far=far
  camera.updateProjectionMatrix()
 }
 fitMetro(distance)
 // Gone well outside the development zone: back to the whole district
 if(spot&&!network){
  const [,,x,z,reach]=spots[spot]
  if(Math.hypot(controls.target.x-x,controls.target.z-z)>Math.max(700,reach*.85))markSpot('')
 }
 renderer.render(scene,camera)
 document.querySelector('#compass').style.transform='rotate('+controls.getAzimuthalAngle()+'rad)'
 const used=[]
 const buildings=[...labels,...stations]
 const here=item=>shows(item.area||'pingshi')
 // From afar a whole district only names its taller buildings
 const crowded=item=>isWide(area)&&item.top&&(distance>1300&&item.plain||distance>2600&&item.top<14||distance>1800&&item.top<8)
 // Labels to show; the others are hidden at the end, so that only changes reach the page
 const shown=new Set()
 const publicPins=amenityLabels.filter(({label},i)=>{
  if(!here(amenityLabels[i])||selected>=0||landMode||useMode||sunMode||pickExtra)return false
  if(i>=ownFacilities||area!=='pingshi'){
   const bike=label.textContent.startsWith('單車')
   return facilityMode?!bike||distance<1300:!bike&&distance<900
  }
  if(facilityMode)return i<16||distance<850
  return i<8||distance<500
 })
 // The network shows its lines first, then the main stations and, from nearer, all of them
 const transit=network?[...metroPins.filter(p=>p.tag&&!p.area),...metroPins.filter(p=>p.main),...metroPins.filter(p=>p.place&&distance>5000),...metroPins.filter(p=>p.stop&&!p.main&&distance<16000)]:selected<0&&!sunMode?metroPins.filter(p=>p.area&&shows(p.area)&&(p.tag?p.area===area&&distance>500:distance<5500||p.main)):[]
 const visible=network?transit:useMode?zoneRegions.filter(shows).flatMap(region=>zoneSpots[region]??=makeSpots(region)).filter(item=>!useFilter||item.use===useFilter):facilityMode?publicPins:landMode?landLabels:[...transit.filter(p=>p.tag),...buildings.filter(item=>here(item)&&(selected>=0||!crowded(item))),...transit.filter(p=>!p.tag),...publicPins]
 if(spot&&!network&&!landMode)visible.splice(0,visible.length,...visible.filter(item=>item.tag||item===labels[selected]||inSpot(item.center.x,item.center.z)))
 if(!network&&!landMode&&!pickExtra)visible.push(...districtTags())
 if(schoolTags().length){
  // Schools first; projects are only named from near
  const others=distance<1400?visible.slice():[]
  visible.length=0
  visible.push(...schoolTags(),...others,...districtTags())
 }
 visible.unshift(...searchPins())
 visible.forEach(item=>{
  const {center,group}=item
  const p=center.clone().project(camera)
  const x=(p.x+1)*innerWidth/2
  let y=(1-p.y)*innerHeight/2-8
  const off=group?.visible===false||p.z>1||p.z< -1||x<0||x>innerWidth||y<0||y>innerHeight||selected>=0&&item!==labels[selected]&&!item.beside
  if(off)return
  // Only names that are shown enter the page: laying out thousands of them took iPhones many seconds and closed the page
  const anchor=y
  let width=item.text?textWidth.get(item.text):item.width
  if(!width){
   if(!item.label.isConnected)container.append(item.label)
   item.label.hidden=false
   width=item.label.offsetWidth
   if(item.text)textWidth.set(item.text,width)
   else item.width=width
  }
  const half=width/2,full=()=>y<27||y<anchor-80&&!landMode&&!facilityMode
  while(!full()&&used.some(([u,v,w])=>Math.abs(u-x)<w+half+3&&Math.abs(y-v)<26))y-=27
  if(full())return
  const label=item.label
  if(!label.isConnected)container.append(label)
  label.style.setProperty('--stem',(anchor-y)+'px')
  used.push([x,y,half])
  shown.add(label)
  if(label.hidden)label.hidden=false
  label.style.left=x+'px'
  label.style.top=y+'px'
 })
 for(const list of [labels,stations,metroPins,landLabels,useLabels,amenityLabels,districtPins,schoolPins,searchPins()])for(const {label} of list)if(!label.hidden&&!shown.has(label))label.hidden=true
}
function resize(){
 textWidth.clear()
 for(const item of [...labels,...stations,...metroPins,...landLabels,...amenityLabels,...districtPins])item.width=0
 renderer.setSize(innerWidth,innerHeight)
 camera.aspect=innerWidth/innerHeight
 camera.updateProjectionMatrix()
 if(selected<0 && details.hidden && !facilityMode && !useMode && !sunMode && !pickExtra)overview(landMode)
 render()
}
// One drawing per frame, however many events a frame brings
let waiting=false
controls.addEventListener('change',()=>{
 if(waiting)return
 waiting=true
 requestAnimationFrame(()=>{waiting=false;render()})
})
window.addEventListener('resize',resize)
resize()


function openView(){
 const view=location.hash.slice(1)
 if(spots[view])return openSpot(view)
 if(view==='huwei'||view==='jiufen'||view==='zhengzi'||view==='anping'||view==='east'||view==='west'||view==='north'||view==='south'||view==='coast'||view==='annan'||view==='yongkang'||view==='rende'||view==='gueiren'||view==='shanhua'||view==='xinhua'||view==='xinshi'||view==='anding'||view==='madou'||view==='jiali'||view==='xinying'||view==='guanmiao'||view==='xigang'||view==='qigu'||view==='yanshui'||view==='liuying'||view==='xuejia'||view==='xiaying'||view==='baihe'||view==='houbi'||view==='jiangjun'||view==='yujing'||view==='barclay')openArea(view==='barclay'?'east':view==='zhengzi'?'north':view==='anping'?'coast':view==='jiufen'?'annan':view)
 if(view==='use')showUses(true)
 else if(view==='facilities')showFacilities(true)
 else if(view==='corridor'){
  switchLand(true)
  controls.target.set(-160,0,55)
  camera.position.set(-160,Math.max(1630,860/camera.aspect),56)
  controls.update()
 }
}
window.addEventListener('hashchange',openView)
openView()
