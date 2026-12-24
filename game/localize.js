window.Lang=(()=>{
 'use strict'
 const dict=new Map(Object.entries({...window.RiffEN,...Cart.translations(),...Retro.tr,...Cast52.tr,...window.Fight?.tr,
 'Campagne':'Campaign','Survie 2.0':'Survival 2.0','Corde fantôme':'Ghost string','Gestes avancés':'Advanced techniques',
 'Dix duels. Forge tes reliques et choisis ta route.':'Ten duels. Forge relics and choose your path.',
 'Du garage au stade. Huit concerts à débloquer.':'From the garage to the stadium. Unlock eight gigs.',
 'Voir les styles':'View styles','Voir les':'View','styles':'styles','acquis':'owned','Retour à la Loge':'Back to locker',
 'Céleste':'Celestial','Nocturne':'Night','16 bits':'16-bit','Pixel 8':'8-bit','Tropic':'Tropical','Style':'Style'
 }))
 const original=new WeakMap()
 const normalize=s=>s.trim().replace(/\s+/g,' ')
 const aliases=new Map([...dict].filter(([k])=>k.length<54).map(([k,v])=>[k.toLowerCase(),v]))
 const markers=new Map(Object.entries({
 'PV':'HP','Échap':'Esc','Artiste':'Artist','Parfaites':'Perfect','Jauge':'Meter','Série':'Streak','Niv.':'Lv.',
 'vert':'green','rouge':'red','jaune':'yellow','bleu':'blue','orange':'orange','bloqué':'locked','dans':'in',
 'à gagner':'to go','gagnés':'earned','de suite':'in a row','sur':'of','récompenses':'rewards','fois':'times',
 'notes réussies':'notes hit','temps':'beats','temps forts':'accents','liées':'taps','couleurs':'colors','cordes':'strings',
 'décharges':'bursts','décharge':'burst','parfaites':'perfect','victoires':'wins','nouveau':'new','nouveaux':'new',
 'victoire':'win','cartes':'cards','carte':'card','achats':'purchases','concerts':'shows','concert':'show',
 'critiques':'crits','cristaux':'crystals','titre':'song','titres':'songs','médiators':'picks','coffres':'crates','précision':'accuracy',
 'débloqué':'unlocked','coup':'hit','contrés':'countered','contres':'counters','contre':'counter','disponibles':'available',
 'touches':'frets','niveau':'difficulty','accords':'chords','à acheter':'to buy','tenues':'holds','et':'and','gratuit':'free'
 }))
 const english=()=>cfg.language47==='en'
 const known=s=>dict.get(s)??markers.get(s)??(s===s.toUpperCase()?aliases.get(s.toLowerCase())?.toUpperCase():undefined)
 function segment(s){
  if(known(s))return known(s)
  let chunks=s.split(' '),out=[]
  for(let i=0;i<chunks.length;){
   let j=Math.min(i+10,chunks.length)
   while(j>i&&!known(chunks.slice(i,j).join(' ')))j--
   if(j===i){out.push(chunks[i]);i++}
   else{out.push(known(chunks.slice(i,j).join(' ')));i=j}
  }
  return out.join(' ')
 }
 let exclusions=new Set(),size=-1
 function text(value){
  if(!english()||typeof value!=='string'||!/[A-Za-zÀ-ž]/.test(value))return value
  const s=normalize(value)
  if(!s||exclusions.has(s)||/^(?:ADC|LMF)\s*·|^[\d\s+×.,:/%A-Z-]+$/.test(s)&&!known(s))return value
  if(s.startsWith('Fermeture ')||s.includes(' dans ')&&/\d+ temps$/.test(s)){
   const m=s.match(/^(.+?) dans (\d+) temps$/)
   if(m)return segment(m[1])+' in '+m[2]+(m[2]==='1'?' beat':' beats')
  }
  const direct=known(s)
  const translated=direct||s.split(/(\s*[·|/•↗→←★✓↑↓◎▸↵×◀▶⚡]+\s*)/u).map(x=>segment(x)).join('')
  return value.slice(0,value.indexOf(value.trim()))+translated+value.slice(value.trimEnd().length)
 }
 function stamp(node){
  if(!node?.parentElement||!node.isConnected)return
  if(node.parentElement.closest(' #songname,#artistName,script,style,.songtext,.record b,.record small,.albumHero h2,[translate="no"]'))return
  let item=original.get(node)
  if(item&&node.data===item.en)return
  const en=text(node.data)
  if(en===node.data)return
  original.set(node,{fr:node.data,en});node.data=en
 }
 function scan(node){
  if(node.nodeType===3)return stamp(node)
  if(!node.isConnected||node.nodeType!==1||node.matches('script,style,svg,canvas'))return
  const tree=document.createTreeWalker(node,NodeFilter.SHOW_TEXT)
  while(tree.nextNode())stamp(tree.currentNode)
  for(const el of node.querySelectorAll('[title],[placeholder],[aria-label]')){
   for(const n of ['title','placeholder','aria-label'])if(el.hasAttribute(n))el.setAttribute(n,text(el.getAttribute(n)))
  }
 }
 const observer=new MutationObserver(batch=>{
  if(!english())return
  for(const mutation of batch){
   if(mutation.type==='characterData')stamp(mutation.target)
   else for(const node of mutation.addedNodes)scan(node)
  }
 })
 function refresh(){
  observer.disconnect()
  document.documentElement.lang=english()?'en':'fr'
  if(english()){
   const lib=songs()
   if(size!==lib.length){
    size=lib.length
    exclusions=new Set(lib.flatMap(s=>[s.title,s.artist,s.album]).filter(Boolean))
   }
   scan(document.body)
   observer.observe(document.body,{childList:true,characterData:true,subtree:true})
  }else{
   const tree=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT)
   while(tree.nextNode()){
    const n=tree.currentNode,i=original.get(n)
    if(i&&n.data===i.en)n.data=i.fr
   }
  }
 }
 function flip(){
  cfg.language47=english()?'fr':'en';saveCfg()
  refresh()
  if(page==='settings')settings(focus)
  else if(page==='home')home(10)
 }
 return {english,refresh,flip,text}
})()
