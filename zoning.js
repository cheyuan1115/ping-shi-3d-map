// Zoning blocks traced from figure 6-14 (PDF page 60) of the 2026 public-exhibition draft of the
// East District detailed plan, fitted to the road grid in streets.js (mean error about 2 m).
// Each zone: code, use, [building coverage %, floor area ratio %], official area, outline.
const uses={
 res:['住宅區','#f2cd4e','以居住為主'],
 com:['商業區','#f0605a','店鋪、辦公及商業使用'],
 renew:['更新商業區','#ff9b73','都市更新的商業街廓'],
 station:['車站專用區','#3cc4e6','客運轉乘、商業與辦公'],
 park:['公園','#3fb873','公園綠地'],
 school:['學校','#b07cf0','國中、國小用地'],
 gov:['機關','#5a8ef5','政府機關用地'],
 plaza:['廣場','#ee5fa7','廣場用地'],
 market:['市場','#b98045','市場用地']
}
const zones=[
 ['車(專)3','station',[50,360],"1.42 公頃",[[-153.0,-358.2],[-78.3,-358.6],[-75.7,-203.1],[-173.1,-202.6],[-163.2,-351.9]]],
 ['廣 E6','plaza',[0,0],null,[[-78.8,-359.7],[-63.0,-359.8],[-62.7,-313.6],[-77.5,-313.6]]],
 ['公 84','park','park',"7.00 公頃",[[-63.0,-359.8],[57.6,-360.4],[62.1,238.9],[57.0,244.6],[-41.0,248.5],[-47.8,243.4]]],
 ['商五','com',[60,360],'與東側住五（3 地號）合計 17,109.70 ㎡',[[57.6,-360.4],[249.6,-362.5],[249.9,-318.7],[57.9,-316.5]]],
 ['機 73','gov',[60,250],"1.59 公頃",[[250.8,-363.7],[355.0,-364.2],[351.3,-312.3],[341.3,-275.3],[336.1,-195.5],[251.7,-195.0]]],
 ['商五','com',[60,360],'11,993.58 ㎡（30、31 地號）',[[-175.9,-191.1],[-75.1,-191.7],[-71.7,-83.4],[-186.6,-82.9]]],
 ['商五','com',[60,360],'12,640 ㎡（32、33 地號）',[[-188.8,-72.0],[-71.6,-72.6],[-68.8,27.6],[-196.2,28.3]]],
 ['更商','renew',[60,380],null,[[-198.4,44.8],[-68.1,44.1],[-66.0,127.9],[-208.7,128.6]]],
 ['更商','renew',[60,380],'16,444.3 ㎡（36、37 地號）',[[-210.3,140.0],[-65.9,139.3],[-63.1,247.5],[-219.4,240.9]]],
 ['住五','res',[60,210],'11,595.22 ㎡（5、6 地號）',[[72.1,-305.8],[174.0,-306.3],[174.7,-194.7],[72.7,-194.1]]],
 ['住五','res',[60,210],'與北側商五（2 地號）合計 17,109.70 ㎡',[[184.2,-317.2],[250.4,-317.5],[251.1,-195.0],[184.8,-194.7]]],
 ['住五','res',[60,210],'11,570.06 ㎡（8、8-1 地號）',[[72.8,-183.3],[175.3,-183.8],[176.5,-73.3],[73.4,-72.8]]],
 ['住五','res',[60,210],null,[[185.5,-183.9],[336.1,-184.7],[333.9,-74.1],[186.1,-73.4]]],
 ['住五','res',[60,210],'10,375.14 ㎡（15、16 地號）',[[73.4,-62.0],[176.5,-62.5],[177.6,37.2],[74.0,37.7]]],
 ['住五','res',[60,210],'14,706.42 ㎡（13、14 地號）',[[186.7,-62.0],[334.0,-62.7],[332.2,35.8],[187.2,36.6]]],
 ['住五','res',[60,210],'9,300.39 ㎡（17、18、19 地號）',[[74.1,53.7],[177.1,53.1],[178.2,141.4],[74.6,142.0]]],
 ['住五','res',[60,210],'13,132.03 ㎡（20、21 地號）',[[187.9,52.5],[331.8,51.8],[336.8,140.0],[188.4,140.8]]],
 ['住五','res',[60,210],null,[[75.2,152.8],[178.3,152.2],[178.7,237.7],[75.7,242.2]]],
 ['住五','res',[60,210],'13,205.39 ㎡（22、23 地號）',[[188.4,152.2],[338.0,150.9],[345.5,183.3],[347.9,206.1],[342.9,223.2],[328.8,232.9],[188.9,238.2]]],
 ['住五','res',[60,210],null,[[-52.0,302.1],[69.2,300.9],[73.5,371.0],[-52.8,371.6]]],
 ['住五','res',[60,210],null,[[-176.2,383.6],[-64.0,382.5],[-64.9,433.8],[-174.7,435.5]]],
 ['住五','res',[60,210],null,[[-52.7,382.4],[74.7,381.8],[78.4,434.2],[-53.5,434.8]]],
 ['公 87','park',[15,45],"東西兩塊合計 1.01 公頃",[[-223.2,264.2],[-63.5,268.6],[-60.5,301.6],[-225.3,302.4]]],
 ['公 87','park',[15,45],"東西兩塊合計 1.01 公頃",[[-51.1,268.5],[65.6,264.5],[69.2,299.8],[-50.9,301.5]]],
 ['商五','com',[60,360],'12,090.98 ㎡（45、46 地號標售時）',[[-226.4,303.6],[-61.1,301.6],[-62.9,371.7],[-233.4,372.5]]],
 ['文中小 3','school',[50,150],"4.51 公頃",[[75.8,264.4],[337.4,253.4],[337.2,431.7],[90.3,433.0],[80.0,315.7]]],
 ['公 85','park',[15,45],"1.67 公頃",[[339.7,253.4],[374.2,252.6],[417.0,319.6],[389.9,334.0],[392.0,393.8],[400.7,433.6],[338.4,430.6]]],
 ['商三(3)','com',[80,280],null,[[-233.2,-308.8],[-195.2,-304.4],[-205.4,-204.1],[-244.0,-208.5]]],
 ['商(3)(申)','com',null,'4,166 ㎡（東光段 83 地號）',[[-243.9,-197.1],[-207.1,-191.6],[-220.6,-86.7],[-254.7,-91.6]]],
 ['商三(3)','com',[80,280],null,[[-256.9,-80.8],[-220.0,-74.7],[-231.3,26.7],[-267.1,21.2]]],
 ['住五','res',[60,210],null,[[-271.5,38.9],[-231.8,44.4],[-239.9,127.6],[-277.8,122.7]]],
 ['商一-1','com',[60,210],null,[[-279.5,134.1],[-241.5,138.4],[-250.0,239.3],[-278.9,237.2]]],
 ['市 E16','market',[60,240],null,[[-62.6,444.0],[33.7,443.5],[33.9,472.0],[-62.4,472.5]]]
]
function inside(x,z,points){
 let hit=false
 for(let i=0,j=points.length-1;i<points.length;j=i++){
  const [a,b]=points[i],[c,d]=points[j]
  if(b>z!==d>z&&x<(c-a)*(z-b)/(d-b)+a)hit=!hit
 }
 return hit
}
const zoneAt=(x,z)=>zones.findIndex(zone=>inside(x,z,zone[4]))
function zoneArea(points){
 return Math.abs(points.reduce((sum,[x,z],i)=>{
  const [a,b]=points[(i+1)%points.length]
  return sum+x*b-a*z
 },0))/2
}
function zoneCenter(points){
 const xs=points.map(p=>p[0]),zs=points.map(p=>p[1])
 return [(Math.min(...xs)+Math.max(...xs))/2,(Math.min(...zs)+Math.max(...zs))/2]
}
function zoneLimits(limits){
 if(limits==='park')return '5 公頃以下部分 15%／45%，超過部分 12%／35%'
 return limits?limits[0]+'%／'+limits[1]+'%':'待查'
}
function drawZones(list=zones.slice(0,areaStart.east.zones)){
 for(const [,use,,,points] of list){
  path(points)
  ctx.closePath()
  // Quiet, so that buildings stand out; the land-use view adds the full colours
  ctx.globalAlpha=use==='park'?.5:.2
  ctx.fillStyle=uses[use][1]
  ctx.fill()
  ctx.globalAlpha=.5
  ctx.strokeStyle=uses[use][1]
  ctx.lineWidth=1.6
  ctx.stroke()
  ctx.globalAlpha=1
 }
}
// Translucent curtains around the blocks, shown in the land-use view: one mesh per use and region, made when first shown.
function buildZoneWalls(){
 const fade=document.createElement('canvas')
 fade.width=1
 fade.height=64
 const c=fade.getContext('2d')
 const g=c.createLinearGradient(0,0,0,64)
 g.addColorStop(0,'#000')
 g.addColorStop(1,'#fff')
 c.fillStyle=g
 c.fillRect(0,0,1,64)
 const alphaMap=new THREE.CanvasTexture(fade)
 const made={}
 return region=>made[region]=made[region]||Object.entries(zones.reduce((sorted,[,use,,,points],i)=>{
  if(zoneRegion(i)===region)(sorted[use]=sorted[use]||[]).push(points)
  return sorted
 },{})).flatMap(([use,shapes])=>{
  const position=[],uv=[]
  for(const points of shapes)points.forEach(([x,z],i)=>{
   const [a,b]=points[(i+1)%points.length]
   position.push(x,0,z,a,0,b,a,20,b,x,0,z,a,20,b,x,20,z)
   uv.push(0,0,1,0,1,1,0,0,1,1,0,1)
  })
  const geometry=new THREE.BufferGeometry()
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(position,3))
  geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2))
  const wall=new THREE.Mesh(geometry,new THREE.MeshBasicMaterial({color:uses[use][1],alphaMap,transparent:true,opacity:.85,side:THREE.DoubleSide,depthWrite:false}))
  wall.visible=false
  wall.userData.use=use
  scene.add(wall)
  const flat=[]
  for(const points of shapes)for(const face of THREE.ShapeUtils.triangulateShape(points.map(([x,z])=>new THREE.Vector2(x,z)),[]))for(const k of face)flat.push(points[k][0],.6,points[k][1])
  const sheet=new THREE.BufferGeometry()
  sheet.setAttribute('position',new THREE.Float32BufferAttribute(flat,3))
  const cover=new THREE.Mesh(sheet,new THREE.MeshBasicMaterial({color:uses[use][1],transparent:true,opacity:.5,side:THREE.DoubleSide,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}))
  cover.visible=false
  cover.userData.use=use
  scene.add(cover)
  return [wall,cover]
 })
}
