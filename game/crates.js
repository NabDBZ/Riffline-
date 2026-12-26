// Local files stay at their source. The catalogue contains only the titles
// and counters. Decode at most one new master at a time during import.
window.Crates=(()=>{
 const bridge=window.RifflinePC?{postMessage:window.RifflinePC.crates}:window.webkit?.messageHandlers?.crates||window.WebCrates
 const call=(op,args={})=>bridge.postMessage({op,...args})
 let backTo,accept,stopping=false,busy=false,missing=[],report=null
 const signature=5,web=!!window.WebCrates&&bridge===window.WebCrates
 const supported=()=>!!bridge
 const persisted=()=>imports.filter(s=>s.local44)
 function merge(info){
  const i=imports.findIndex(s=>s.id===info.id)
  if(i<0)imports.push(info);else imports[i]=info
 }
 async function restore(){
  if(!bridge)return
  const library=await call('list')
  missing=library.filter(s=>s.missing)
  const selectedId=chosen().id,known=new Set(library.filter(s=>!s.missing).map(s=>s.id))
  imports=imports.filter(s=>!s.local44||known.has(s.id))
  for(const s of library)if(!s.missing)merge(s)
  const i=songs().findIndex(s=>s.id===selectedId)
  selected=Math.max(0,i)
 }
 async function parts(s){
  if(s.charts)return s
  const data=await call('chart',{id:s.id})
  if(!data?.charts)throw Error('Retrouve le fichier dans Importer.')
  return {...s,...data}
 }
 async function bytes(s,signal){
  if(bridge===window.WebCrates)return bridge.audio(s.id)
  const r=await fetch('riffline://local/'+s.id,{signal})
  if(!r.ok)throw Error('Fichier absent ou modifié. Sélectionne-le à nouveau.')
  return r.arrayBuffer()
 }
 async function audio(s,signal){
  const data=await bytes(s,signal)
  if(signal?.aborted)throw Error('Lecture annulée')
  const buffer=await Music.ctx.decodeAudioData(data)
  if(s.duration&&Math.abs(s.duration-buffer.duration)>.035)throw Error('Fichier modifié. Relance l’analyse.')
  return buffer
 }
 async function make(file,progress,ratio=1){
  const buffer=await audio(file)
  const analysis=await Music.importBuffer(buffer,file.filename||file.title,p=>progress(.05+.82*p),ratio)
  // A separate instrument gives cleaner attacks than the full mix.
  for(const role of roleIds)if(file.stems?.[role]&&web){
   try{
    const alone=await Music.importBuffer(await Music.ctx.decodeAudioData(await bridge.stem(file.id,role)),'part',()=>{},ratio),lag=file.stems[role].lag/Music.ctx.sampleRate
    if(alone.parts[role].length>=12)analysis.parts[role]=alone.parts[role].map(n=>({...n,t:n.t+lag})).filter(n=>n.t>=0)
   }catch{}
  }
  const {parts:discard,buffer:pcm,energyTrack,...meta}=analysis
  const s={...meta,id:file.id,local44:true,algorithm:signature,artist:file.artist||meta.artist,title:file.title||meta.title,album:file.album||'',genre:file.genre||'',style:file.genre||meta.style,...(file.stems?{stems:file.stems}:{})}
  s.energyTrack=Array.from(energyTrack,x=>Math.round(x*1000)/1000)
  s.charts={};s.counts={}
  const sections=partsOf(s)
  for(const role of roleIds){
   s.charts[role]=[];s.counts[role]=[]
   for(let d=0;d<3;d++){
    const original=Music.chart({...analysis,artist:s.artist,title:s.title,style:s.style},role,d)
    const rows=original.filter(n=>Number.isFinite(n.t)&&n.t>=0&&n.t<s.duration).map(n=>[Math.round(n.t*1000),n.l,Math.round((n.hold||0)*1000),+!!n.tap,n.event||'tone',+!!n.accent,Math.round((n.pitch||0)*10),Math.round((n.clarity||0)*100),Math.round((n.harmony||0)*100)])
    if(!rows.length)throw Error('Cette partie ne contient aucune attaque.')
    s.charts[role].push(rows)
    s.counts[role].push([rows.length,...sections.map(p=>rows.filter(n=>n[0]*.001>=p.t&&n[0]*.001<p.end).length)])
   }
  }
  progress(.98)
  await call('save',{id:s.id,song:s})
  delete s.charts;delete s.energyTrack
  cache.delete(s.id);merge(s)
  return s
 }
 function meter(done,total,p,name){
  const label=$('crateLabel')
  if(!label)return
  label.textContent=name
  $('cratePosition').textContent='Piste '+Math.min(total,done+1)+' / '+total
  $('crateBar').style.width=(100*(done+p)/total)+'%'
  $('crateNum').textContent=Math.floor(p*100)+' %'
 }
 function stop(){
  stopping=true
  if($('crateStop'))$('crateStop').textContent='Arrêt après ce titre…'
 }
 async function run(){
  if(busy)return
  busy=true;stopping=false
  clear('crateBatch',stop)
  shell('<div class="cratePanel">'+title('Bibliothèque   /   Analyse locale','Import en cours')+'<article><small id="cratePosition">Choisis tes fichiers</small><h3 id="crateLabel">Sélection du dossier…</h3><div class="crateMeter"><i id="crateBar"></i></div><b id="crateNum"></b><p>Chaque titre est sauvegardé dès que ses neuf partitions sont prêtes.</p></article>'+btn('<span id="crateStop">Arrêter après ce titre</span>',stop)+'</div>')
  report={added:[],existing:[],errors:[],left:0}
  try{
   const files=await call('pick')
   for(let i=0;i<files.length;i++){
    if(stopping){report.left=files.length-i;break}
    const file=files[i],name=file.title||file.filename
    if(file.invalid){report.errors.push(name+' · Fichier illisible');continue}
    const already=imports.find(s=>s.id===file.id)
    if(file.cached&&already?.algorithm===signature){report.existing.push(already);continue}
    const tick=p=>meter(i,files.length,p,name)
    tick(0)
    try{report.added.push(await make(file,tick))}
    catch(err){report.errors.push(name+' · '+(err.message||String(err)))}
    await new Promise(resolve=>setTimeout(resolve,25))
   }
   await restore()
   if(!files.length)report=null
  }catch(err){report.errors.push(err.message||String(err))}
  finally{busy=false;if(page==='crateBatch')web?await AddSong.imported(report):panel()}
 }
 // Rewrite the charts of a song whose parts changed.
 async function rebuild(s){
  const revised=await make(s,()=>{},s.ratio||1)
  await restore();return revised
 }
 function panel(){
  if(web)return AddSong.hub()
  clear('crates',backTo)
  const count=persisted().length
  const r=report,first=r?.added[0]||r?.existing[0]
  const callout=first?btn('Jouer · '+safe(first.title),()=>{section=0;selected=Math.max(0,songs().findIndex(s=>s.id===first.id));accept(selected)},'cta clip'):''
  const pick=btn(icon('add')+' Choisir des fichiers ou dossiers',run,first?'btn':'cta')
  const manage=count+missing.length?btn('Gérer les imports',()=>manager()):''
  const quantity=(n,word)=>n+' '+word+(n>1?'s':'')
  const message=r?'<b>'+quantity(r.added.length,'ajout')+' · '+quantity(r.existing.length,'déjà présent')+' · '+quantity(r.errors.length,'échec')+(r.left?' · '+quantity(r.left,'restant'):'')+'</b>'+(r.errors.length?'<div class="crateErrors">'+r.errors.map(e=>'<p>'+safe(e)+'</p>').join('')+'</div>':'<p>Les titres prêts sont disponibles dans ta bibliothèque et en Survie.</p>'):'<b>Un album ou toute une sélection</b><p>'+'Choisis des dossiers décompressés, y compris leurs sous-dossiers. Les morceaux déjà analysés sont reconnus au prochain import.'+'</p>'
  const art=Array.from({length:51},(_,i)=>'<i style="height:'+Math.round(12+68*Math.abs(Math.cos(i*.73)*Math.cos(i*.145))+(i%5)*3)+'%;--c:'+colors[Math.floor(i/11)]+'"></i>').join('')
  shell('<div class="cratePanel">'+title('Bibliothèque   /   '+quantity(count,'import')+(missing.length?' · '+quantity(missing.length,'indisponible'):''),'Studio d’import')+'<article><div class="crateWave">'+art+'</div>'+message+'<p>Lead, rythmique et basse · 3 niveaux par rôle</p></article><div class="crateActions">'+callout+pick+manage+'</div><p>'+'FLAC, WAV, MP3, M4A, AIFF… Le jeu lit les originaux sur ton ordinateur. Garde-les à leur emplacement.'+'</p></div>')
 }
 function manager(at=0){
  const list=[...missing,...persisted()]
  if(!list.length)return panel()
  clear('crates',panel)
  const rows=list.map((s,i)=>btn('<span class="clip">'+safe(s.artist)+' · '+safe(s.title)+'</span><small>'+(s.missing?'Absent · Retirer':s.bpm+' BPM · Modifier')+'</small>',()=>confirm(s,i),'filterOpt')).join('')
  shell(title('Bibliothèque   /   Fichiers locaux','Gérer les imports')+'<div class="filterGrid">'+rows+'</div>',Math.min(at,list.length-1))
 }
 async function recalculate(s,i,ratio,from){
  if(busy)return
  busy=true;report=null
  clear('crateBatch',()=>{})
  shell('<div class="cratePanel">'+title('Bibliothèque  /  Pulsation','Nouvelle analyse')+'<article><small id="cratePosition">Préparation</small><h3 id="crateLabel">'+safe(s.title)+'</h3><div class="crateMeter"><i id="crateBar"></i></div><b id="crateNum"></b><p>Les neuf partitions seront remplacées ensemble à la fin de l’analyse.</p></article></div>')
  try{
   const revised=await make(s,p=>meter(0,1,p,s.title),ratio)
   await restore();section=0;confirm(revised,i,from);toast('Partitions actualisées · '+revised.bpm+' BPM')
  }catch(e){from?from():manager(i);toast(e.message||'Analyse impossible, ancienne version conservée.')}
  finally{busy=false}
 }
 function confirm(s,i,from){
  const out=from||(()=>manager(i))
  if(!s.missing){
   clear('crates',out)
   const flex=[.5,1,2].filter(k=>s.detected*k>=38&&s.detected*k<=320)
   const keys=flex.map(k=>btn((k===1?'Auto':k===.5?'Demi-temps':'Double temps')+' · '+Math.round(s.detected*k)+' BPM',()=>recalculate(s,i,k,from),s.ratio===k?'cta':'btn')).join('')
   const foot=btn('Retour',out)+btn('Retirer…',()=>remove(s,i,from))
   shell('<div class="cratePanel">'+title('Mes imports  /  '+s.bpm+' BPM','Pulsation')+'<article><b>'+safe(s.title)+'</b><p>Si le jeu compte deux fois trop vite ou trop lentement, choisis une autre pulsation. Les neuf partitions seront recalculées. La vitesse de lecture reste identique.</p></article><div class="crateActions">'+keys+'</div><div class="crateActions">'+foot+'</div></div>',flex.length)
  }else remove(s,i)
 }
 function remove(s,i,from){
  const out=from||(()=>manager(i))
  clear('crates',out)
  shell('<div class="cratePanel">'+title('Retirer la partition ?',safe(s.title))+'<p>Le fichier audio reste intact sur ton ordinateur.</p><div class="crateActions">'+btn('Garder',out,'cta')+btn('Retirer',async()=>{
   try{await call('forget',{id:s.id});cache.delete(s.id);await restore();report=null;if(web)AddSong.forget(s.id);from?panel():manager(i)}
   catch{toast('Impossible de retirer ce titre.')}
  })+'</div></div>')
 }
 function open(back,picked){
  if(!bridge){$('import').click();return}
  if(busy)return
  if(web)return AddSong.open(back,picked)
  backTo=back;accept=picked;report=null;panel()
 }
 return {open,restore,parts,audio,supported,run,panel,confirm,remove,rebuild}
})()
