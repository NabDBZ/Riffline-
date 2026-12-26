// SPDX-License-Identifier: MIT
// YouTube songs. The official embedded player supplies picture and sound, stays
// visible beside the stage and is never covered. Its audio cannot be read, so
// the player taps the song once (take.js). Shared links carry the video's id,
// title and notes, never sound.
window.Tube=(()=>{
'use strict'
const t=(a,b)=>Face52.t(a,b)
const idOK=id=>typeof id==='string'&&/^[\w-]{11}$/.test(id)
const maxLength=3*3600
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
 if(!s||!idOK(s.video))return null
 const duration=Number(s.duration)
 if(!(duration>5&&duration<=maxLength))return null
 const take=Take.clean(s.take,duration)
 return take&&{video:s.video,title:String(s.title||'YouTube').replace(/\s+/g,' ').trim().slice(0,100)||'YouTube',duration,bpm:clamp(Math.round(Number(s.bpm)*10)/10||120,40,320),take}
}
let library=(read('tube52',[])||[]).map(clean).filter(Boolean)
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
 const w=Take.writer(1)
 for(const c of s.video)w.byte(c.charCodeAt(0))
 w.number(s.bpm*10);w.number(s.duration*10);w.text(s.title);w.notes(s.take)
 return w.code()
}
function unpack(code){
 try{
  const r=Take.reader(code,1),video=Array.from({length:11},()=>String.fromCharCode(r.byte())).join('')
  const bpm=r.number()/10,duration=r.number()/10,title=r.text()
  return clean({video,title,duration,bpm,take:r.notes()})
 }catch{return null}
}
const link=s=>Platform.link('tube='+pack(s))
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
// The iPhone app shows YouTube's player in a second web view placed over the
// empty box, because the game's own page has no web address to identify itself.
function hostPlayer(id,on){
 const send=(what,value)=>window.webkit.messageHandlers.rifflineHost.postMessage({op:'tube',what,value})
 let at=0,stamp=0,moving=false,length=0,name=''
 const place=()=>{const r=box?.getBoundingClientRect();if(r)send('place',[r.left,r.top,r.width,r.height])}
 window.hostTube=m=>{
  if(m.id!==id)return
  if(m.kind==='time'){at=m.at;stamp=m.now;moving=m.moving;length=m.length||length;name=m.title||name}
  else if(m.kind==='ready')on.onReady()
  else if(m.kind==='state')on.onStateChange({data:m.code})
  else if(m.kind==='error')on.onError({data:m.code})
 }
 send('open',id);place();addEventListener('resize',place)
 return {playVideo:()=>send('play'),pauseVideo:()=>send('pause'),seekTo:v=>{at=v;stamp=Date.now();send('seek',v)},setVolume:v=>send('volume',v),getCurrentTime:()=>moving?at+(Date.now()-stamp)/1000:at,getDuration:()=>length,getVideoData:()=>({title:name}),destroy(){removeEventListener('resize',place);window.hostTube=null;send('close')}}
}
function layout(kind){document.documentElement.dataset.tube=kind;if(!kind)delete document.documentElement.dataset.tube}
async function mount(id){
 if(player&&video===id)return ready
 unmount();video=id;trouble=''
 box=document.createElement('aside');box.id='tube52';box.innerHTML='<div></div>'
 document.body.append(box);layout('on')
 return ready=(async()=>{
  const YT=Platform.app?null:await loadApi()
  if(video!==id||!box)throw Error(t('Lecture annulée','Playback cancelled'))
  await new Promise((ok,no)=>{
   const timer=setTimeout(()=>no(Error(t('YouTube ne répond pas.','YouTube is not responding.'))),20000)
   const events={
    onReady:()=>{clearTimeout(timer);ok()},
    onStateChange:e=>state(e.data),
    onError:e=>{clearTimeout(timer);trouble=t(...(errors[e.data===150?101:e.data]||['La vidéo ne peut pas être lue.','The video cannot be played.']));no(Error(trouble));failed()}
   }
   player=YT?new YT.Player(box.firstElementChild,{videoId:id,width:'100%',height:'100%',playerVars:{playsinline:1,rel:0,origin:location.origin},events}):hostPlayer(id,events)
  })
 })()
}
function unmount(){
 clearTimeout(watch);running=wanted=false;cursor=0;ready=null;video=''
 try{player?.destroy?.()}catch{}
 player=null;box?.remove();box=null;layout('')
}
function failed(){
 if(page==='tubeRec'||page==='game'){Music.stop();AddSong.hub();unmount();toast(trouble)}
}
function state(code){
 // 1 playing, 2 paused, 3 buffering, 0 ended
 if(code===1){clearTimeout(watch);rawLast=-1;offset=NaN;running=true;if(!wanted){player.pauseVideo();return}if(page==='tubeRec')Take.live()}
 else if(code===2){freeze();if(wanted&&page==='game'){wanted=false;pauseGame()}else if(wanted&&page==='tubeRec'){wanted=false;Take.live()}}
 else if(code===3)freeze()
 else if(code===0&&page==='tubeRec')Take.finish()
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
 if(e.type==='keydown'&&e.key==='Enter'){e.preventDefault();e.target.dataset.enter?AddSong.paste():e.target.blur()}
 if(e.type==='keydown'&&e.key==='Escape'){e.preventDefault();e.target.blur()}
 return true
}
// ---- one video
let level=1
function show(video,pos=0){
 const s=library.find(x=>x.video===video)
 unmount();session=null;mode='tube'
 if(!s)return AddSong.hub()
 clear('tubeSong',()=>AddSong.hub());AddSong.keep(()=>show(video))
 const notes=Take.chart(s,level),top=Take.best(video,level)
 shell(title('YouTube  /  '+Math.round(s.bpm)+' BPM · '+fmt(s.duration),'<span class="clip" translate="no">'+safe(s.title)+'</span>')+'<div class="stack tubeSong">'+
  choice(t('Niveau','Difficulty'),levels[level],d=>{level=wrap(level+d,3);show(video,0)})+'<p>'+notes.length+' notes · '+(3+level)+t(' couleurs',' colors')+(top?' · Record '+num(top):'')+'</p>'+
  btn(icon('play')+t(' Jouer',' Play'),()=>begin(s),'cta')+btn(icon('sound')+t(' Partager la partition',' Share the chart'),()=>Take.share(s.title,link(s)))+btn(icon('time')+t(' Refaire ma prise',' Record it again'),()=>record(video))+btn(t('Supprimer','Delete'),()=>erase(s))+'</div>',pos||1)
}
function erase(s){
 clear('tubeErase',()=>show(s.video))
 dialog(t('Supprimer ?','Delete?'),safe(s.title),btn(t('Garder','Keep'),()=>show(s.video),'cta')+btn(t('Supprimer la partition','Delete the chart'),()=>{library=library.filter(x=>x!==s);store();AddSong.hub()}),'YouTube')
}
function begin(s){
 run=null;mode='tube';cfg.diff=level;saveCfg()
 launch(Take.songOf(s,level,{id:'tube-'+s.video,tube:s.video,artist:'YouTube',style:'YouTube',own:{kind:'YouTube',key:s.video,close:unmount,again:()=>begin(s),back:()=>show(s.video)}}))
}
function record(id){
 Take.recorder({rename:true,load:()=>mount(id),start,pause:()=>Music.pause(),close:unmount,time:now,playing:()=>wanted,length:()=>player.getDuration(),title:()=>player.getVideoData?.()?.title||'YouTube',
  again:()=>record(id),back:()=>library.some(s=>s.video===id)?show(id):AddSong.hub(),save:s=>{const saved=put({...s,video:id});if(saved)show(id);return saved}})
}
// A pasted link opens its chart, or starts a recording.
function add(text){
 const id=parse(text)
 if(id)library.some(s=>s.video===id)?show(id):record(id)
 return !!id
}
// A shared link opens on the song it carries.
function receive(code){
 const s=unpack(code)
 if(!s)return false
 const old=library.find(x=>x.video===s.video)
 if(!old||JSON.stringify(old.take)===JSON.stringify(s.take)){if(old||put(s))show(s.video);return true}
 mode='tube';clear('tubeShared',()=>AddSong.hub())
 dialog(t('Remplacer ta partition ?','Replace your chart?'),safe(s.title)+'<br>'+t('Tu as déjà une partition pour cette vidéo.','You already have a chart for this video.'),btn(t('Garder la mienne','Keep mine'),()=>show(s.video),'cta')+btn(t('Prendre la nouvelle','Use the new one'),()=>{if(put(s))show(s.video)}),'YouTube')
 return true
}
return {list:()=>library,show,add,receive,close:unmount,focused,typing,parse,pack,unpack,clean}
})()
