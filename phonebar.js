// On a phone one row on top holds the district, the function menu and the search;
// everything else waits in a menu that closes after a choice, so the map keeps the screen.
// On a wide screen only the districts are in a menu
{
const small=matchMedia('(max-width:720px),(max-height:480px)')
const $=q=>document.querySelector(q)
const make=(tag,id,text='')=>Object.assign(document.createElement(tag),{id,textContent:text})
const bar=make('div','bar'),areaKey=make('button','barArea'),modeKey=make('button','barMode'),off=make('button','barOff','✕')
const extra=make('span','barExtra'),credit=make('p','barCredit')
const transit=$('#transit'),search=$('select'),header=$('header'),nav=$('nav'),footer=$('footer')
const modes=['finder','use','sunlight','price','rank','school','flood','amenities','land','metro'].map(id=>document.getElementById(id))
const moved=[$('#plan'),$('#names'),nav.querySelector('a')]
off.setAttribute('aria-label','關閉目前功能')
for(const key of [areaKey,modeKey])key.setAttribute('aria-expanded','false')
bar.append(modeKey,off)
credit.textContent=footer.textContent.replace('右鍵平移 · 滾動縮放','雙指平移、縮放')
let hint=0
function menu(which){
 const open=document.body.dataset.menu===which?'':which
 if(open)document.body.dataset.menu=open
 else delete document.body.dataset.menu
 areaKey.setAttribute('aria-expanded',String(open==='areas'))
 modeKey.setAttribute('aria-expanded',String(open==='modes'))
}
function label(){
 areaKey.textContent=($('#areas [aria-pressed=true]')?.textContent||'區域')+' ▾'
 const on=modes.find(b=>b.getAttribute('aria-pressed')==='true')
 modeKey.textContent=(on?on.textContent:'功能')+' ▾'
 modeKey.classList.toggle('on',!!on)
 off.hidden=!on
}
areaKey.onclick=()=>menu('areas')
modeKey.onclick=()=>menu('modes')
off.onclick=()=>{
 modes.find(b=>b.getAttribute('aria-pressed')==='true')?.click()
 menu('')
}
transit.addEventListener('click',e=>{
 const key=e.target.closest('button,a')
 if(key&&key!==areaKey)menu('')
})
addEventListener('pointerdown',e=>{
 if(document.body.dataset.menu&&!e.target.closest('#bar,#transit'))menu('')
},true)
new MutationObserver(label).observe(transit,{subtree:true,attributes:true,attributeFilter:['aria-pressed']})
// The line under the title says what a function does or that loading failed: show it for a moment
new MutationObserver(()=>{
 const text=header.querySelector('small').textContent
 clearTimeout(hint)
 header.classList.toggle('show',!text.startsWith('長寬'))
 if(!text.includes('失敗'))hint=setTimeout(()=>header.classList.remove('show'),3500)
}).observe(header.querySelector('small'),{childList:true,characterData:true,subtree:true})
function arrange(){
 if(small.matches){
  header.after(bar)
  bar.prepend(areaKey)
  bar.append(search)
  extra.append(...moved)
  transit.append(extra,credit)
 }else if(bar.isConnected){
  bar.after(search)
  bar.remove()
  nav.append(...moved)
  extra.remove()
  credit.remove()
  menu('')
 }
 if(!small.matches)transit.prepend(areaKey)
 label()
}
// A panel covers the lower part of the screen: move the middle of the view up by half of it
const sheets=[...document.querySelectorAll('.tool,#sun')]
function centre(){
 const open=small.matches&&sheets.find(s=>!s.hidden),up=open?Math.round(open.offsetHeight/2):0
 if(up)camera.setViewOffset(innerWidth,innerHeight,0,up,innerWidth,innerHeight)
 else if(camera.view?.enabled)camera.clearViewOffset()
 else return
 render()
}
const watch=new MutationObserver(()=>setTimeout(centre,60))
for(const sheet of sheets)watch.observe(sheet,{attributes:true,attributeFilter:['hidden']})
addEventListener('resize',()=>setTimeout(centre,60))
small.addEventListener('change',arrange)
arrange()
}
