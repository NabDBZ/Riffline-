window.Alerts=(()=>{
 let running=false
 const list=[]
 function send(title,details,pass=false){
  const items=details.filter(Boolean)
  if(!items.length)return
  list.push({title,items,pass})
  if(!running){running=true;setTimeout(show,180)}
 }
 function show(){
  if(!list.length){running=false;return}
  if(page==='game'||page==='cal'||page==='load'||page==='seasonMovie'){setTimeout(show,950);return}
  const {title,items,pass}=list.shift()
  const el=document.createElement('aside')
  el.className='prize47'
  el.setAttribute('role','status')
  el.innerHTML='<strong>'+(pass?'★':'◆')+' '+safe(title)+'</strong><div>'+items.slice(0,3).map(safe).join(' · ')+(items.length>3?' +'+(items.length-3):'')+'</div>'
  document.body.appendChild(el)
  let timer
  const hide=()=>{clearTimeout(timer);el.remove();setTimeout(show,120)}
  el.onclick=hide;timer=setTimeout(hide,3600)
 }
 return {send}
})()
