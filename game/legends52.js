// Keep scores and unlocks independent of the optional highlight cache.
// Replays contain performance events only. Music stays in the local library.
window.Legends52=(()=>{
'use strict'
const key='riffline.mastery52',cacheKey='riffline.takes52',t=(a,b)=>Face52.t(a,b)
const data={world:0,wins:0,played:0,team:{},tracks:{},history:[],awards:[],days:{},...read(key,{})}
const takes=read(cacheKey,[])
const mastery=k=>data.team[k]||0
const tier=p=>[45,60,75,88,97].filter(n=>p>=n).length
const medal=p=>['—','I','II',t('Or','Gold'),t('Platine','Platinum'),t('Diamant','Diamond')][tier(p)]
const version=(s,c)=>JSON.stringify([s.id,c.role,c.diff,+c.strum,Math.round(s.duration*10)])
const best=g=>takes.find(r=>r.ghost&&r.version===version(g.song,g)&&r.total===g.notes.length)
function target(song,cfg){
 const info=takes.find(r=>r.ghost&&r.version===version(song,cfg))
 return info?t('Record','Best')+' · '+num(info.score)+' PTS':t('Enregistre ton premier passage, puis affronte-le.','Record a take, then challenge it.')
}
function persist(){
 try{localStorage.setItem(key,JSON.stringify(data))}
 catch{
  // Prefer the player's progress over optional local replays.
  try{localStorage.removeItem(cacheKey);takes.length=0;localStorage.setItem(key,JSON.stringify(data))}
  catch{toast(t('Espace insuffisant pour enregistrer','Not enough space to save'))}
 }
}
function advance(n,g){
 data.tour??={}
 const q=grade(g,true)
 if(!data.tour[n-1]||data.tour[n-1].grade<q)data.tour[n-1]={grade:q,song:g.song.id}
 if(n===8&&data.world<n){
  if(!data.awards.includes('World Tour'))data.awards.push('World Tour')
  const paid=Shop.bonus52('world',1,500)
  Alerts.send('World Tour',[t('Stade comble','Sold-out stadium')+(paid?' · +500':'')])
 }
 data.world=Math.max(data.world,n);persist()
}
function start(g){
 if(['tutorial','practice'].includes(mode))return
 const outfit=Shop.closet.snapshot()
 if(g.cart?.artist>=0){
  const v=Shop.closet.get('c'+g.cart.artist)
  Object.assign(outfit,{skin:v.key,gear:Shop.design(v),gilt:!!Shop.closet.gilded(v)})
 }
 const actor=Shop.closet.get(outfit.skin)
 g.take52={version:version(g.song,g),id:g.song.id,artist:actor?.name||Career.musician().name,who:Encore.family(actor)||'local-'+Career.data.active,outfit,mode:g.kind52||mode,ghost:g.kind52==='ghost',from:g.from,to:g.to,total:g.notes.length,hits:[],lanes:g.diff+3,grade:0,score:0,date:Date.now(),scene:g.show52}
 g.snap52=-1
}
function hit(g,n,time,played){
 const r=g.take52
 if(!r)return
 r.hits.push([Math.round(time*1000),n.lanes?.reduce((a,b)=>a|(1<<b),0)??(n.tech52==='open'?0:1<<(n.tech52==='solo'?played:n.l)),g.score,g.combo,Math.round(1000*(n.hold||0))])
 if(g.combo>g.snap52&&(g.combo===1||g.combo===25||g.combo===100||g.combo===300||n.drop))g.photo52=true
}
function frame(g,time){
 if(!g.photo52||!g.take52||time<g.from)return
 g.photo52=false;g.snap52=g.combo
 try{
  const canvas=document.createElement('canvas');canvas.width=480;canvas.height=270
  canvas.getContext('2d').drawImage($('world'),0,0,480,270)
  g.photoCanvas52=canvas
 }catch{}
}
function keep(r){
 const i=takes.findIndex(x=>x.version===r.version&&x.mode===r.mode)
 if(i>=0){
  if(takes[i].score>=r.score)return
  takes.splice(i,1)
 }
 takes.unshift(r)
 // Limit footprint. Never overwrite the user's library to keep a replay.
 while(takes.length>1&&(takes.length>24||JSON.stringify(takes).length>1420000)){
  const j=takes.findLastIndex(x=>!x.ghost)
  takes.splice(j>0?j:takes.length-1,1)
 }
 while(takes.length){
  try{localStorage.setItem(cacheKey,JSON.stringify(takes));return}catch{takes.pop()}
 }
}
function calendar(date=new Date()){
 const now=Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())
 const day=Math.floor(now/86400000)
 return [day,day-((date.getDay()+6)%7)]
}
function contract(){
 const [day,week]=calendar()
 const played=data.days[day]||0,total=Array.from({length:7},(_,i)=>data.days[week+i]||0).reduce((a,b)=>a+b,0)
 return {day,week,played,total,goal:1+day%3,weekly:8+Math.floor(week/7)%5}
}
function complete(g,won){
 const r=g.take52
 if(!r||g.saved52||!g.hits)return
 g.saved52=true
 if(g.photoCanvas52){
  try{r.photo=g.photoCanvas52.toDataURL('image/jpeg',.62)}catch{}
  g.photoCanvas52=null
 }
 r.grade=grade(g,true);r.score=g.score;r.combo=g.best
 const full=g.idx>=g.notes.length
 if(!full)return
 const pass=won&&r.grade>=45
 data.played++
 const list=[]
 if(r.from<.1&&r.to>=(g.song.endAt||g.song.duration)-.1&&!g.song.mixNotes&&!g.memory52){
  const song=data.tracks[r.id]??={best:0,plays:0,combo:0}
  const previous=tier(song.best)
  song.best=Math.max(song.best,r.grade);song.plays++;song.combo=Math.max(song.combo,g.best)
  if(tier(song.best)>previous)list.push(g.song.title.slice(0,22)+' · '+medal(song.best))
 }
 if(pass){
  const k=r.who
  data.team[k]=mastery(k)+1;data.wins++
  const n=mastery(k)
  if(n<=9&&k==='c42')list.push(Shop.closet.get('c'+(226+n))?.name)
  else if([1,3,5,8,12].includes(n))list.push(r.artist+' · ★ '+([1,3,5,8,12].indexOf(n)+1))
  const [day]=calendar()
  data.days[day]=(data.days[day]||0)+1
  for(const d of Object.keys(data.days))if(+d<day-14)delete data.days[d]
  const c=contract()
  if(c.played===c.goal&&Shop.bonus52('daily',c.day,75))list.push(t('Défi du jour +75','Daily +75'))
  if(c.total===c.weekly&&Shop.bonus52('week',c.week,350))list.push(t('Contrat +350','Contract +350'))
  if(g.chaos!=null&&g.coins41&&Shop.bonus52('chaos',r.date,Math.ceil(g.coins41/2)))g.coins41+=Math.ceil(g.coins41/2)
  if([1,3,5,8,12,16,20].includes(data.wins))list.push(t('Nouveau lieu dans la loge 3D','New backstage venue'))
  if(g.kind52==='life'&&!data.flawless){data.flawless=true;list.push(t('Aura de diamant','Diamond aura'))}
 }
 for(const [name,ok] of [['Supernova',g.best>=300],['Encore',g.hits===r.total&&!g.mistakes],['Fusion',g.p2?.sync>=20],['Fantôme',g.ghost&&won],['Maestro',r.grade===100],['Blackout',g.kind52==='life'&&won],['Titan',g.fight?.ko&&g.fight?.boss===11],['FM',g.kind52==='radio']]){
  if(ok&&!data.awards.includes(name)){data.awards.push(name);list.push('★ '+name)}
 }
 data.history.push([r.grade,r.score,g.best,r.id]);data.history=data.history.slice(-40)
 keep(r);persist()
 if(list.length)Alerts.send(t('Palmarès','Milestones'),list)
}
function cover(g){
 const r=g.take52
 const img=r?.photo?'<img src="'+r.photo+'" alt="">':''
 return '<div class="mag52">'+img+'<div class="model52">'+(r?Shop.closet.render(r.outfit):Shop.display(g.look))+'</div><h2>RIFFLINE</h2><p>'+safe(g.song.title)+'</p><b>'+safe(r?.artist||'Riffline')+'</b><small>LIVE / '+new Date().getFullYear()+' · '+medal(grade(g,true))+'</small></div>'
}
const pages=['Records','Albums','Replays']
let back,idx=0,tab=0,replay=null
function mark(s){
 const a=data.tracks[s.id]
 return a?.best?' · '+medal(a.best)+' '+a.best+'/100':''
}
function souvenir(g,backToResult){
 const r=g.take52
 const show=()=>{
  Face52.page52('Print',backToResult,show)
  shell('<section class="split52 result52">'+cover(g)+'<div class="box52 stack">'+Face52.strip(t('Souvenir','Highlight'),'LIVE  /  '+r.grade+' · 100')+
  '<h3>'+safe(g.song.title)+'</h3><p>'+num(g.score)+' PTS · '+g.best+' combo</p>'+
  btn(icon('play')+' Replay',()=>watch(r,g.song,show),'cta')+btn(t('Palmarès','Records'),()=>open(show))+btn(t('Retour','Back'),backToResult)+'</div></section>')
 }
 show()
}
function open(parent,first=0){
 back=parent;tab=first;idx=0;panel()
}
function panel(at=0){
 Face52.page52('Records',back,()=>panel(at))
 const c=contract(),stats=data.history.map(([q])=>'<i title="'+q+'/100" style="height:'+Math.max(2,q)+'%"></i>').join('')
 const navigation=choice(t('Rubrique','Page'),pages[tab],d=>{tab=wrap(tab+d,3);idx=0;panel()})
 let txt='',action='',left='<div class="stats52">'+(stats||t('Termine un concert','Complete a show'))+'</div>'
 if(!tab){
  const n=mastery(Encore.family(Shop.skin())||'local-'+Career.data.active)
  txt='<p>'+t('Concerts réussis','Shows won')+' · '+data.wins+' / '+data.played+'</p><p>'+t('Défi du jour','Daily')+' · '+c.played+'/'+c.goal+' (+75)</p><p>'+t('Contrat de la semaine','Weekly')+' · '+c.total+'/'+c.weekly+' (+350)</p><p>'+safe(Shop.skin()?.name||Career.musician().name)+' · '+n+' '+t('victoires','wins')+'</p><p>★ '+(data.awards.join(' · ')||'???')+'</p>'
 }else if(tab===1){
  const groups=new Map()
  for(const song of songs()){
   const k=Shelf.group(song)
   if(!groups.has(k))groups.set(k,[])
   groups.get(k).push(song)
  }
  const all=[...groups.values()],list=all[idx]||all[0],s=list[0]
  const scores=list.map(s=>data.tracks[s.id]?.best||0)
  left='<div class="album52">'+coverArt(s)+'</div>'
  txt='<p>'+safe(s.artist)+' · '+scores.filter(q=>q>=45).length+'/'+list.length+'</p><div class="albumMarks52">'+scores.map((q,i)=>'<span title="'+safe(list[i].title)+'" style="--rank:'+tier(q)+'">'+(q?medal(q):'·')+'</span>').join('')+'</div>'
  action=choice('Album',Shelf.album(s)||s.artist,d=>{idx=wrap(idx+d,all.length);panel(1)})+btn(t('Jouer le moins maîtrisé','Play weakest track'),()=>{selected=songs().indexOf(list[scores.indexOf(Math.min(...scores))]);Face52.open(0)})
 }else if(takes.length){
  const r=takes[idx],s=songs().find(x=>x.id===r.id)
  const label=s?.title||t('Titre indisponible','Missing song')
  left='<div class="replayStill52">'+(r.photo?'<img src="'+r.photo+'" alt="">':'')+'<div class="model52">'+Shop.closet.render(r.outfit)+'</div></div>'
  txt='<h3>'+safe(label)+'</h3><p>'+safe(r.artist)+' · '+safe(r.mode)+' · '+r.grade+'/100</p><p>'+num(r.score)+' PTS · '+r.combo+' combo</p>'
  action=choice(t('Prise','Take'),(idx+1)+' / '+takes.length,d=>{idx=wrap(idx+d,takes.length);panel(1)})+(s?btn(icon('play')+' Replay',()=>watch(r,s),'cta'):'')
 }else txt='<p>'+t('Termine une chanson pour revoir ta performance.','Complete a track to save a replay.')+'</p>'
 shell('<section class="split52"><div>'+Face52.strip(pages[tab],t('PALMARÈS','HIGHLIGHTS'))+left+'</div><div class="box52 stack">'+navigation+action+txt+btn(t('Retour','Back'),back)+'</div></section>',at)
}
function coverArt(s){return Shelf.art(s)}
let generation=0
async function watch(r,s,exit=()=>panel(2)){
 const ticket=++generation
 try{
  waiting(t('Préparation du replay','Loading replay'))
  const song=await playable(s,0)
  if(ticket!==generation)return
  replay={r,song,cursor:r.from,playing:true,ticket,frame:0}
  const end=()=>{Music.stop();replay=null;generation++;exit()}
  Face52.page52('Replay',end,end)
  shell('<section class="split52"><div>'+Face52.strip(safe(s.title),'REPLAY')+'<canvas id="reel52" width="760" height="420"></canvas></div><div class="box52 stack"><div class="watch52">'+Shop.closet.render(r.outfit)+'</div><h3 id="reelScore52">0</h3>'+btn('▶ / Ⅱ',pauseReplay,'cta')+btn(t('Retour','Back'),end)+'</div></section>')
  await Music.play(song,r.from)
  const tick=()=>{
   if(!replay||ticket!==generation||page!=='face52Replay')return
   if(replay.playing)replay.cursor=Music.time()
   const now=replay.cursor
   if(now>=r.to+.25)return end()
   const c=$('reel52').getContext('2d')
   c.fillStyle='#100e22';c.fillRect(0,0,760,420)
   let score=0,combo=0
   for(let i=0;i<r.lanes;i++){
    c.fillStyle=colors[i];c.fillRect(40+i*680/r.lanes,345,680/r.lanes-4,6)
   }
   let played=0
   for(const [ms,mask,points,chain,hold] of r.hits){
    const dt=ms/1000-now
    if(dt<=0){score=points;combo=chain;played++}
    if(dt>2.4)break
    if(dt<-.4-hold/1000)continue
    for(let i=0;i<r.lanes;i++)if(mask===0||mask&1<<i){
     const x=40+(i+.5)*680/r.lanes,y=345-dt*150
     c.fillStyle=mask===0?'white':colors[i]
     if(hold)c.fillRect(x-4,y-hold*.15,8,hold*.15)
     c.beginPath();c.arc(x,y,Math.abs(dt)<.1?24:15,0,Math.PI*2);c.fill()
    }
   }
   if(replay.frame!==played){replay.frame=played;Foundry.hit({l:Math.log2(r.hits[played-1]?.[1]||1)|0})}
   textAt('reelScore52',fmt(now)+'  /  '+num(played===r.hits.length?r.score:score)+' PTS   ·   ×'+combo)
   requestAnimationFrame(tick)
  }
  tick()
 }catch(e){Music.stop();replay=null;exit();toast(e.message)}
}
function pauseReplay(force=false){
 if(!replay)return
 if(replay.playing){replay.cursor=Music.pause();replay.playing=false}
 else if(force!==true){replay.playing=true;Music.play(replay.song,replay.cursor)}
}
return {data,mastery,mark,souvenir,advance,open,start,hit,frame,complete,best,target,cover,pauseReplay,tier,calendar}
})()
