// SPDX-License-Identifier: MIT
// YouTube songs. The official embedded player supplies picture and sound, stays
// visible beside the stage and is never covered. Its audio cannot be read, so
// the player taps the song once and those taps become the chart. Shared links
// carry timings and colours only. No points, picks or season XP are granted.
window.Tube=(()=>{
'use strict'
const t=(a,b)=>Face52.t(a,b)
const idOK=id=>typeof id==='string'&&/^[\w-]{11}$/.test(id)
const maxNotes=6000,maxLength=3*3600
// ---- links, storage and sharing
function parse(text){
 const s=String(text??'').trim()
 if(idOK(s))return s
 let u
 try{u=new URL(/^https?:\/\//i.test(s)?s:'https://'+s)}catch{return null}
 const host=u.hostname.toLowerCase().replace(/^(www|m|music)\./,'')
 const id=host==='youtu.be'?u.pathname.slice(1).split('/')[0]:host==='youtube.com'||host==='youtube-nocookie.com'?u.searchParams.get('v')||u.pathname.match(/^\/(?:embed|shorts|live|v)\/([\w-]{11})(?:\/|$)/)?.[1]:null
 return idOK(id)?id:null
}
function clean(s){
 if(!s||!idOK(s.video)||!Array.isArray(s.take))return null
 const duration=Number(s.duration)
 if(!(duration>5&&duration<=maxLength))return null
 let last=-1
 const take=s.take.slice(0,maxNotes).map(n=>[Math.round(Number(n?.[0])),n?.[1]|0,Math.max(0,Math.round(Number(n?.[2])||0))]).filter(n=>n[0]>=0&&n[0]<=duration*1000&&n[1]>=0&&n[1]<5).sort((a,b)=>a[0]-b[0]).filter(n=>{if(n[0]-last<60)return false;last=n[0];return true})
 if(take.length<8)return null
 return {video:s.video,title:String(s.title||'YouTube').replace(/\s+/g,' ').trim().slice(0,100)||'YouTube',duration,bpm:clamp(Math.round(Number(s.bpm)*10)/10||120,40,320),take}
}
let library=(read('tube52',[])||[]).map(clean).filter(Boolean)
const best=read('tubeBest52',{})
function store(){
 library=library.slice(0,150)
 try{localStorage.setItem('tube52',JSON.stringify(library));return true}
 catch{toast(t('Espace plein. Supprime un morceau YouTube.','Storage is full. Delete a YouTube song.'));return false}
}
function put(song){
 const s=clean(song)
 if(!s)return null
 library=[s,...library.filter(x=>x.video!==s.video)]
 return store()?s:null
}
function pack(s){
 const out=[1],text=new TextEncoder().encode(s.title).slice(0,240)
 const number=v=>{v=Math.max(0,Math.round(v));while(v>127){out.push(v&127|128);v=Math.floor(v/128)}out.push(v)}
 out.push(...Array.from(s.video,c=>c.charCodeAt(0)));number(s.bpm*10);number(s.duration*10);number(text.length);out.push(...text)
 let at=0
 number(s.take.length)
 for(const [ms,l,h] of s.take){const x=Math.round(ms/10);number(x-at);at=x;out.push(l|(h?8:0));if(h)number(h/10)}
 return btoa(out.map(c=>String.fromCharCode(c)).join('')).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')
}
function unpack(code){
 try{
  if(typeof code!=='string'||code.length>60000||!/^[\w-]+$/.test(code))return null
  const raw=atob(code.replace(/-/g,'+').replace(/_/g,'/'));let i=0
  const byte=()=>{if(i>=raw.length)throw Error();return raw.charCodeAt(i++)}
  const number=()=>{let v=0,m=1,b;do{b=byte();v+=(b&127)*m;m*=128;if(m>2**42)throw Error()}while(b&128);return v}
  if(byte()!==1)return null
  const video=Array.from({length:11},()=>String.fromCharCode(byte())).join(''),bpm=number()/10,duration=number()/10,len=number()
  if(len>240)return null
  const title=new TextDecoder().decode(Uint8Array.from({length:len},byte)).replace(/\uFFFD+$/,''),count=number(),take=[]
  if(count>maxNotes)return null
  let at=0
  for(let k=0;k<count;k++){at+=number();const f=byte();take.push([at*10,f&7,f&8?number()*10:0])}
  return clean({video,title,duration,bpm,take})
 }catch{return null}
}
const link=s=>location.origin+location.pathname+'#tube='+pack(s)
// ---- charts
// Find the tempo whose eighth notes sit closest to every tap. The opening taps
// give a coarse value, then each longer stretch of the song narrows it down.
const tempos=new WeakMap()
function tempoOf(s){
 if(!tempos.has(s))tempos.set(s,tempo(s.take.map(n=>n[0]/1000)))
 return tempos.get(s)
}
function tempo(times){
 if(times.length<8)return null
 const fit=(bpm,list)=>{
  const w=Math.PI*4*bpm/60;let x=0,y=0
  for(const v of list){x+=Math.cos(v*w);y+=Math.sin(v*w)}
  return {bpm,r:Math.hypot(x,y)/list.length,phase:((Math.atan2(y,x)/w)%(30/bpm)+30/bpm)%(30/bpm)}
 }
 const score=f=>f.r-.09*Math.abs(Math.log2(f.bpm/118))
 let size=Math.min(48,times.length),list=times.slice(0,size),span=Math.max(4,list.at(-1)-list[0]),top=null
 const first=Math.min(.25,3/span)
 for(let bpm=68;bpm<=190;bpm+=first){const f=fit(bpm,list);if(!top||score(f)>score(top))top=f}
 for(let reach=first;;reach=4/span){
  const center=top.bpm,step=reach/12
  top=fit(center,list)
  for(let k=-12;k<=12;k++){const f=fit(center+k*step,list);if(f.r>top.r)top=f}
  if(size===times.length)break
  size=Math.min(size*2,times.length);list=times.slice(0,size);span=Math.max(4,list.at(-1)-list[0])
 }
 // Studio recordings nearly always use a whole number of beats per minute.
 const whole=fit(Math.round(top.bpm),times)
 if(Math.abs(whole.bpm-top.bpm)<Math.max(.06,2/span)&&whole.r>top.r-.03)top=whole
 // Which eighth carries the beat? The one with the most taps.
 const beat=60/top.bpm,half=beat/2,even=times.filter(v=>Math.round((v-top.phase)/half)%2===0).length
 return {bpm:top.bpm,phase:even*2>=times.length?top.phase:top.phase+half,steady:top.r}
}
// Loop the player's own bars, on the grid, until the end of the video.
function extend(take,duration){
 const times=take.map(n=>n[0]/1000),g=tempo(times)
 if(!g||g.steady<.72)return null
 const beat=60/g.bpm,bar=beat*4,start=times[0],origin=g.phase+Math.floor((start-g.phase+beat*.3)/beat)*beat
 const bars=[]
 for(const [ms,l,h] of take){
  const at=ms/1000-origin,k=Math.floor(at/bar+.06),q=Math.round((at-k*bar)/(beat/2))
  if(k<0||q>7||q<0)continue
  ;(bars[k]??=new Map()).set(q,[l,Math.min(h/1000,bar)])
 }
 const good=Array.from(bars,b=>b?.size>1?b:null).slice(0,-1),bank=good.filter(Boolean)
 if(!bank.length)return null
 const out=take.map(n=>n.slice()),from=bars.length,end=duration-1.5
 const phrase=Math.min(bank.length,8)
 for(let k=from;origin+k*bar<end;k++){
  const source=bank[bank.length-phrase+(k-from)%phrase]
  for(const [q,[l,h]] of [...source].sort((a,b)=>a[0]-b[0])){
   const at=origin+k*bar+q*beat/2
   if(at<end)out.push([Math.round(at*1000),l,Math.round(h*1000)])
  }
 }
 return {take:out,bpm:g.bpm}
}
// The take is the hard chart. Easier levels keep the taps nearest the beat.
function chart(s,level){
 const all=s.take.map(([ms,l,h])=>({t:ms/1000,l,hold:h/1000}))
 const g=tempoOf(s),beat=60/(g?.bpm||s.bpm),gap=[.46,.24,.09][level]
 const off=n=>{const x=(n.t-(g?.phase||0))/beat;return Math.abs(x-Math.round(x))}
 const kept=[]
 for(const n of level===2?all:[...all].sort((a,b)=>off(a)-off(b)||a.t-b.t)){
  let lo=0,hi=kept.length
  while(lo<hi){const m=lo+hi>>1;if(kept[m].t<n.t)lo=m+1;else hi=m}
  if((!kept[lo-1]||n.t-kept[lo-1].t>=gap)&&(!kept[lo]||kept[lo].t-n.t>=gap))kept.splice(lo,0,n)
 }
 const lanes=3+level
 return kept.map((n,i)=>{
  const room=(kept[i+1]?.t??s.duration)-n.t,hold=Math.min(n.hold,room-.12)
  return {t:n.t,l:Math.min(lanes-1,Math.floor((n.l+.5)*lanes/5)),hold:hold>=.35?hold:0,tap:false,event:'guitar',accent:off(n)<.12&&Math.round((n.t-(g?.phase||0))/beat)%4===0}
 })
}
function songOf(s,level){
 const notes=chart(s,level),end=Math.min(s.duration,notes.at(-1).t+notes.at(-1).hold+2),cues=[0,end/3,end*2/3]
 return {id:'tube-'+s.video,tube:s.video,title:s.title,artist:'YouTube',style:'YouTube',theme:'neon',bpm:Math.round(s.bpm),duration:s.duration,endAt:end,mixNotes:notes,grid:{phase:tempoOf(s)?.phase||0,active:true},cues,sections:cues.map((_,i)=>t('Partie ','Part ')+(i+1)),drops:[]}
}
// ---- player and clock
let api=null,player=null,box=null,video='',ready=null,running=false,cursor=0,offset=0,rawLast=-1,sampled=0,wanted=false,watch=0,trouble=''
const base={play:Music.play,pause:Music.pause,stop:Music.stop,time:Music.time}
const errors={2:['Lien invalide.','Invalid link.'],5:['Ce navigateur ne peut pas lire la vidéo.','This browser cannot play the video.'],100:['Vidéo privée ou supprimée.','This video is private or was removed.'],101:['Le propriétaire de cette vidéo n’autorise pas la lecture hors de YouTube. Choisis une autre version.','The owner of this video does not allow playback outside YouTube. Pick another version.'],153:['YouTube n’a pas reconnu ce site. Ouvre le jeu depuis son adresse web.','YouTube did not recognise this site. Open the game from its web address.']}
function loadApi(){
 return api??=new Promise((ok,no)=>{
  const fail=()=>{api=null;no(Error(t('YouTube est inaccessible. Vérifie ta connexion.','YouTube is unreachable. Check your connection.')))}
  const timer=setTimeout(fail,15000),s=document.createElement('script')
  window.onYouTubeIframeAPIReady=()=>{clearTimeout(timer);ok(window.YT)}
  s.src='https://www.youtube.com/iframe_api';s.onerror=()=>{clearTimeout(timer);s.remove();fail()}
  document.head.append(s)
 })
}
function layout(kind){document.documentElement.dataset.tube=kind;if(!kind)delete document.documentElement.dataset.tube}
async function mount(id){
 if(player&&video===id)return ready
 unmount();video=id;trouble=''
 box=document.createElement('aside');box.id='tube52';box.innerHTML='<div></div>'
 document.body.append(box);layout('on')
 return ready=(async()=>{
  const YT=await loadApi()
  if(video!==id||!box)throw Error(t('Lecture annulée','Playback cancelled'))
  await new Promise((ok,no)=>{
   const timer=setTimeout(()=>no(Error(t('YouTube ne répond pas.','YouTube is not responding.'))),20000)
   player=new YT.Player(box.firstElementChild,{videoId:id,width:'100%',height:'100%',playerVars:{playsinline:1,rel:0,origin:location.origin},events:{
    onReady:()=>{clearTimeout(timer);ok()},
    onStateChange:e=>state(e.data),
    onError:e=>{clearTimeout(timer);trouble=t(...(errors[e.data===150?101:e.data]||['La vidéo ne peut pas être lue.','The video cannot be played.']));no(Error(trouble));failed()}
   }})
  })
 })()
}
function unmount(){
 clearTimeout(watch);running=wanted=false;cursor=0;ready=null;video=''
 try{player?.destroy?.()}catch{}
 player=null;box?.remove();box=null;layout('')
}
function failed(){
 if(page==='tubeRec'||page==='game'){Music.stop();open();toast(trouble)}
}
function state(code){
 // 1 playing, 2 paused, 3 buffering, 0 ended
 if(code===1){clearTimeout(watch);rawLast=-1;offset=NaN;running=true;if(!wanted){player.pauseVideo();return}if(page==='tubeRec')live()}
 else if(code===2){freeze();if(wanted&&page==='game'){wanted=false;pauseGame()}else if(wanted&&page==='tubeRec'){wanted=false;live()}}
 else if(code===3)freeze()
 else if(code===0&&page==='tubeRec')finishTake()
}
function freeze(){if(running){cursor=now();running=false}}
// The player reports its position in steps. Follow it with the local clock and
// absorb small differences gradually, so notes never jump.
function now(){
 if(!running||!player)return cursor
 const clock=performance.now()/1000,raw=player.getCurrentTime()
 if(raw!==rawLast){
  const gap=raw-clock
  if(!Number.isFinite(offset)||Math.abs(gap-offset)>.3)offset=gap
  else offset+=(gap-offset)*(1-Math.exp(-Math.min(.5,clock-sampled)/.7))
  rawLast=raw;sampled=clock
 }
 const value=clock+offset
 // Never run backwards, except after a real seek.
 return cursor=value<cursor&&cursor-value<.3?cursor:value
}
async function start(at){
 await ready
 if(!player)return
 wanted=true;running=false;cursor=at
 player.setVolume(cfg.vol)
 if(Math.abs(player.getCurrentTime()-at)>.25)player.seekTo(at,true)
 player.playVideo();clearTimeout(watch)
 watch=setTimeout(()=>{if(wanted&&!running)toast(t('Appuie sur lecture dans la vidéo pour commencer.','Press play in the video to begin.'))},2600)
}
Music.play=async(song,at=0,rate=1)=>{
 if(!song?.tube)return base.play(song,at,rate)
 base.stop();await mount(song.tube);await start(Math.max(0,at))
}
Music.pause=()=>{
 if(!player)return base.pause()
 freeze();wanted=false;clearTimeout(watch)
 try{player.pauseVideo()}catch{}
 return cursor
}
Music.stop=()=>{if(player){Music.pause();cursor=0}base.stop()}
Music.time=()=>player?now():base.time()
// A click inside the video must not pause the game or keep the keyboard.
function focused(){
 if(!box||document.activeElement?.tagName!=='IFRAME')return false
 setTimeout(()=>{document.activeElement?.blur?.();window.focus()},0);return true
}
const typing=e=>{
 if(!['tubeLink','tubeTitle'].includes(e.target?.id))return false
 if(e.type==='keydown'&&e.key==='Enter'){e.preventDefault();e.target.dataset.enter?add():e.target.blur()}
 if(e.type==='keydown'&&e.key==='Escape'){e.preventDefault();e.target.blur()}
 return true
}
// ---- screens
let leaving=()=>home(),level=1,at=0,take=null,open52=new Map(),flow=0
function open(back){
 if(back)leaving=back
 unmount();session=null;mode='tube';clear('tube',()=>leaving())
 const rows=library.map((s,i)=>btn('<div><b class="clip" translate="no">'+safe(s.title)+'</b><small>'+Math.round(s.bpm)+' BPM · '+fmt(s.duration)+'</small></div>',()=>detail(i),'pick')).join('')
 shell(title(t('Vidéo officielle · tes notes','Official video · your notes'),'YouTube')+'<div class="layout"><div class="stack"><p class="desc">'+t('Colle un lien, tape le morceau une fois pendant la vidéo, puis joue ta partition ou envoie-la à tes amis.','Paste a link, tap along to the video once, then play your chart or send it to friends.')+'</p><div class="searchBox tubeLink"><input id="tubeLink" data-enter="1" type="text" inputmode="url" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="https://youtu.be/…" aria-label="'+t('Lien YouTube','YouTube link')+'"></div>'+btn(icon('add')+t(' Ajouter cette vidéo',' Add this video'),add,'cta')+'<small>'+t('La vidéo reste visible pendant le jeu. Le son n’est ni copié ni modifié.','The video stays visible while you play. Its sound is never copied or changed.')+'</small></div><div class="box stack"><h3>'+t('Mes morceaux','My songs')+'</h3>'+(rows?'<div class="list stack">'+rows+'</div>':'<p>'+t('Aucun morceau pour l’instant.','No songs yet.')+'</p>')+'</div></div>')
}
function add(){
 const id=parse($('tubeLink')?.value)
 if(!id){toast(t('Colle un lien YouTube valide.','Paste a valid YouTube link.'));$('tubeLink')?.focus();return}
 const i=library.findIndex(s=>s.video===id)
 i>=0?detail(i):recorder(id)
}
function detail(i,pos=0){
 const s=library[i]
 if(!s)return open()
 at=i;unmount();session=null;mode='tube';clear('tubeSong',()=>open())
 const notes=chart(s,level),key=s.video+'.'+level
 shell(title('YouTube  /  '+Math.round(s.bpm)+' BPM · '+fmt(s.duration),'<span class="clip" translate="no">'+safe(s.title)+'</span>')+'<div class="stack tubeSong">'+
  choice(t('Niveau','Difficulty'),levels[level],d=>{level=wrap(level+d,3);detail(i,0)})+'<p>'+notes.length+' notes · '+(3+level)+t(' couleurs',' colors')+(best[key]?' · Record '+num(best[key]):'')+'</p>'+
  btn(icon('play')+t(' Jouer',' Play'),()=>begin(s),'cta')+btn(icon('sound')+t(' Partager la partition',' Share the chart'),()=>share(s))+btn(icon('time')+t(' Refaire ma prise',' Record it again'),()=>recorder(s.video))+btn(t('Supprimer','Delete'),()=>erase(i))+'</div>',pos||1)
}
function erase(i){
 clear('tubeErase',()=>detail(i))
 dialog(t('Supprimer ?','Delete?'),safe(library[i].title),btn(t('Garder','Keep'),()=>detail(i),'cta')+btn(t('Supprimer la partition','Delete the chart'),()=>{library.splice(i,1);store();open()}),'YouTube')
}
async function share(s){
 const url=link(s)
 try{
  if(Platform.touch&&navigator.share){await navigator.share({title:'Riffline · '+s.title,url});return}
  await navigator.clipboard.writeText(url);toast(t('Lien copié. Il contient tes notes, jamais la musique.','Link copied. It holds your notes, never the music.'))
 }catch(e){if(e?.name!=='AbortError')toast(t('Copie impossible dans ce navigateur.','This browser cannot copy the link.'))}
}
function begin(s){run=null;mode='tube';cfg.diff=level;saveCfg();launch(songOf(s,level))}
// ---- recording
function recorder(id){
 session=null;mode='tube';take={id,notes:[],open:new Map(),step:0,started:false,saving:false}
 const ticket=++flow
 clear('tubeRec',()=>{flow++;open()})
 const pads=colors.map((c,i)=>'<div id="rec'+i+'" style="--color:'+c+'">'+(Touch.active()?'':safe(Keys.short(i)))+'</div>').join('')
 shell('<div class="tubeRec">'+title(t('Enregistrement','Recording'),t('Tape le morceau','Tap the song'))+'<p>'+(Touch.active()?t('Touche les couleurs en rythme. Garde le doigt pour une note tenue.','Tap the colors in time. Hold for a long note.'):t('Joue les couleurs en rythme, ou seulement ','Play the colors in time, or just ')+safe(Keys.short(5))+t(' : le jeu choisit alors les couleurs. Garde la touche pour une note tenue.',' and the game picks colors for you. Hold for a long note.'))+'</p><div class="frets">'+pads+'</div><h3 id="tubeLive">'+t('Chargement de la vidéo…','Loading the video…')+'</h3>'+btn(icon('play')+t(' Démarrer la vidéo',' Start the video'),()=>take?.started&&wanted?finishTake():begun(),'cta','id="tubeGo"')+'</div>')
 mount(id).then(()=>{if(ticket===flow)live()}).catch(e=>{if(ticket===flow){open();toast(e.message)}})
}
async function begun(){
 if(!take||!player)return
 if(!take.started){take.started=true;take.notes=[];await start(0)}
 else await start(cursor)
}
function live(){
 if(page!=='tubeRec'||!$('tubeLive'))return
 $('tubeLive').textContent=take.notes.length?take.notes.length+' notes':take.started?t('À toi de jouer','Your turn'):t('Prêt','Ready')
 const go=$('tubeGo');if(go)go.innerHTML=take.started&&wanted?t('Terminer la prise','Finish recording'):icon('play')+(take.started?t(' Reprendre',' Resume'):t(' Démarrer la vidéo',' Start the video'))
}
// One key only: walk through the colours in short, repeating shapes.
const shape=[0,1,2,1, 0,2,3,2, 1,2,3,4, 3,2,1,0]
function record(i,on){
 if(!take||page!=='tubeRec')return
 const at=now()-cfg.audio/1000
 if(!on){
  const n=take.open.get(i);take.open.delete(i)
  if(n){const h=Math.round(at*1000)-n[0];if(h>=380)n[2]=h;$('rec'+n[1])?.classList.remove('held')}
  return
 }
 if(!running||at<0)return
 if(take.notes.length>=maxNotes||at*1000-(take.notes.at(-1)?.[0]??-100)<60)return
 const n=[Math.round(at*1000),i<5?i:shape[take.step++%shape.length],0]
 take.notes.push(n);take.open.set(i,n);$('rec'+n[1])?.classList.add('held');live()
}
function finishTake(){
 if(!take||take.saving)return
 if(take.notes.length<8){toast(t('Tape au moins huit notes.','Tap at least eight notes.'));return}
 take.saving=true
 const duration=player.getDuration(),name=player.getVideoData?.()?.title||''
 Music.pause();flow++
 const notes=take.notes.slice(),g=tempo(notes.map(n=>n[0]/1000)),song={video:take.id,title:name||'YouTube',duration,bpm:g?.bpm||120,take:notes}
 take=null
 const covered=notes.at(-1)[0]/1000>duration*.85,more=covered?null:extend(notes,duration)
 unmount();clear('tubeSave',()=>open())
 const keep=s=>()=>{s.title=$('tubeTitle')?.value||s.title;const saved=put(s);if(!saved)return toast(t('Prise trop courte ou illisible.','The take is too short or unreadable.'));detail(library.indexOf(saved))}
 shell(title(notes.length+' notes · '+Math.round(song.bpm)+' BPM',t('Prise enregistrée','Take recorded'))+'<div class="stack tubeSong"><div class="searchBox tubeLink"><input id="tubeTitle" type="text" maxlength="100" aria-label="'+t('Titre','Title')+'" value="'+safe(song.title)+'"></div>'+
  (more?'<p>'+t('Tu t’es arrêté avant la fin. Le jeu peut reprendre tes mesures jusqu’au bout du morceau, au même tempo.','You stopped before the end. The game can loop your own bars to the end of the song at the same tempo.')+'</p>'+btn(icon('star')+t(' Compléter le morceau',' Fill in the rest'),keep({...song,...more}),'cta')+btn(t('Garder seulement ma prise','Keep only my take'),keep(song)):btn(t('Garder cette prise','Keep this take'),keep(song),'cta'))+
  btn(t('Recommencer','Start over'),()=>recorder(song.video))+'</div>')
}
function result(g,won){
 const grade100=grade(g,true),video=g.song.tube,key=video+'.'+g.diff,record=g.score>(best[key]||0)
 if(record){best[key]=g.score;save('tubeBest52',best)}
 unmount();session=null
 const i=Math.max(0,library.findIndex(s=>s.video===video))
 clear('tubeResult',()=>detail(i))
 const stats=[['Notes',g.hits+' / '+g.notes.length],[t('Parfaites','Perfect'),g.perfect],[t('Série max.','Best streak'),g.best]]
 shell('<div class="result">'+title('YouTube / <span translate="no">'+safe(g.song.title)+'</span>',t('Fin du concert','Show’s over'))+'<div class="spread"><div><div class="big">'+num(g.score)+'</div><small class="hot">'+t('Points','Points')+(record?t(' · Nouveau record',' · New record'):'')+'</small></div><div class="rating">'+letter(grade100)+'</div></div><div class="stats">'+stats.map(([k,v])=>'<div class="stat"><small>'+k+'</small><strong>'+v+'</strong></div>').join('')+'</div>'+btn(t('Rejouer','Play again'),()=>begin(library[i]),'cta')+btn(t('Retour','Back'),()=>detail(i))+'</div>',0)
}
// A shared link opens on the song it carries.
function receive(){
 const code=location.hash.match(/^#tube=([\w-]+)$/)?.[1]
 if(!code||!Platform.web)return
 history.replaceState(null,'',location.pathname+location.search)
 const s=unpack(code)
 if(!s)return toast(t('Ce lien est incomplet ou abîmé.','This link is incomplete or damaged.'))
 leaving=()=>home('tube52')
 const old=library.findIndex(x=>x.video===s.video)
 if(old<0||JSON.stringify(library[old].take)===JSON.stringify(s.take)){const saved=old<0?put(s):library[old];if(saved)detail(library.indexOf(saved));return}
 mode='tube';clear('tubeShared',()=>open())
 dialog(t('Remplacer ta partition ?','Replace your chart?'),safe(s.title)+'<br>'+t('Tu as déjà une partition pour cette vidéo.','You already have a chart for this video.'),btn(t('Garder la mienne','Keep mine'),()=>detail(old),'cta')+btn(t('Prendre la nouvelle','Use the new one'),()=>{const saved=put(s);if(saved)detail(library.indexOf(saved))}),'YouTube')
}
addEventListener('hashchange',()=>{if(!['game','load','tubeRec','crateBatch'].includes(page))receive()})
return {open,record,result,receive,focused,typing,parse,pack,unpack,clean,tempo,extend,chart}
})()
