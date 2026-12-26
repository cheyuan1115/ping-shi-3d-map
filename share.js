// A link that opens one community: ?p=<name>. The address of the page follows the open card, so copying it works too
(()=>{
 const plain=t=>String(t).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt()+';')
 const linkTo=values=>{
  const url=new URL(location.href)
  url.search=url.hash=''
  for(const [key,value] of Object.entries(values))if(value)url.searchParams.set(key,value)
  return url.href
 }
 // The menu of the phone where there is one, otherwise the clipboard
 async function send(button,title,url){
  const was=button.dataset.text??=button.textContent,say=text=>{
   button.textContent=text
   setTimeout(()=>{button.textContent=was},2500)
  }
  if(navigator.share&&matchMedia('(pointer:coarse)').matches)try{
   return await navigator.share({title,text:title,url})
  }catch(e){
   if(e.name==='AbortError')return
  }
  try{
   await navigator.clipboard.writeText(title+'\n'+url)
   say('已複製，可貼到 LINE')
  }catch{
   prompt('請複製這個連結',url)
  }
 }
 details.addEventListener('click',e=>{
  const button=e.target.closest('.share')
  if(!button)return
  const name=button.dataset.name
  send(button,name+'（'+areaTitle(projectArea(projectAt.get(name)))+'）',linkTo({p:name}))
 })
 globalThis.areaTitle=key=>({pingshi:'東區',huwei:'東區'})[key]||areas[key].title.split(' ')[0]
 globalThis.shareLink={send,linkTo,button:name=>'<button class="share" data-name="'+plain(name)+'">分享</button>'}
 globalThis.keepAddress=name=>{
  const url=new URL(location.href)
  if(url.searchParams.get('p')===name)return
  url.searchParams.delete('find')
  url.searchParams.delete('vs')
  url.searchParams.set('p',name)
  url.hash=''
  try{
   history.replaceState(history.state,'',url)
  }catch{}
 }
 const wanted=new URLSearchParams(location.search).get('p')
 if(wanted){
  const i=projectAt.get(wanted)??projectAt.get(Object.keys(registryNames).find(n=>registryNames[n]===wanted))??projectAt.get(moreNames.find(m=>m.name===wanted)?.on)
  // After the page has set its first view
  setTimeout(()=>{
   if(i!==undefined)return focusProject(i)
   details.innerHTML='<button aria-label="關閉">×</button><b>找不到這個社區</b><p>「'+plain(wanted)+'」不在地圖上，可能改過名稱。請用「搜尋」再找一次。</p>'
   openDetails()
  })
 }
})()
