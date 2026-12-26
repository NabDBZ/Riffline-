// SPDX-License-Identifier: MIT
// "Add a song": one place for files, videos, shared notes and separate parts.
// Audio never leaves the device. Shared links hold notes plus the time and rough
// height of a few attacks, used only to recognise the receiver's own copy.
window.AddSong=(()=>{
'use strict'
const t=(a,b)=>Face52.t(a,b)
const takes=read('takes52',{})
let backTo=()=>home(),accept=null,prior='arcade',where=()=>hub(),pending=null,note='',level=1
const local=()=>imports.filter(s=>s.local44)
const find=id=>local().find(s=>s.id===id)
const leave=()=>{pending=null;note='';mode=prior;backTo()}
function open(back,picked){
 backTo=back;accept=picked||(i=>{mode='arcade';selected=i;section=0;lobby()});prior=mode==='tube'?'arcade':mode;note='';hub()
}
// ---- the hub
function hub(at){
 where=hub;Tube.close();session=null;mode='tube';clear('addSong',leave)
 const video=Platform.video
 const rows=[...local().map(s=>btn('<div><b class="clip" translate="no">'+safe(s.title)+'</b><small>'+safe(s.artist)+' · '+s.bpm+' BPM'+(takes[s.id]?t(' · ta version',' · your version'):'')+(s.stems?t(' · parties',' · parts'):'')+'</small></div>',()=>song(s.id),'pick')),
  ...(video?Tube.list().map(s=>btn('<div><b class="clip" translate="no">'+safe(s.title)+'</b><small>YouTube · '+Math.round(s.bpm)+' BPM</small></div>',()=>Tube.show(s.video),'pick')):[])].join('')
 const offer=pending?'<div class="box stack addOffer"><b>'+t('On t’a envoyé des notes','Someone sent you notes')+'</b><p><span translate="no">'+safe(pending.title)+'</span> · '+fmt(pending.duration)+' · '+pending.take.length+' notes. '+t('Choisis ta propre copie de ce morceau : le jeu cale les notes dessus.','Choose your own copy of this song and the game lines the notes up with it.')+'</p>'+note+'</div>':note?'<div class="box addOffer">'+note+'</div>':''
 shell(title(t('Ta musique','Your music'),t('Ajouter un morceau','Add a song'))+'<div class="layout addHub"><div class="stack">'+offer+
  btn('<span>'+icon('add')+' <b>'+(pending?t('Choisir ma copie','Choose my copy'):t('Choisir un fichier','Choose a music file'))+'</b><small>MP3, WAV, FLAC, M4A'+(Platform.touch?'':t(' · ou dépose-le ici',' · or drop it here'))+'</small></span>',()=>Crates.run(),'cta addDrop')+
  '<div class="addPaste"><div class="searchBox tubeLink"><input id="tubeLink" data-enter="1" type="text" inputmode="url" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="'+(video?t('Lien YouTube ou lien d’un ami','YouTube link or a friend’s link'):t('Lien d’un ami','A friend’s link'))+'" aria-label="'+t('Lien','Link')+'"></div>'+btn(t('Ouvrir','Open'),paste)+'</div>'+
  btn(icon('sound')+t(' J’ai les instruments séparés',' I have separate instrument files'),()=>choose(null))+
  '<small>'+t('Tes fichiers restent sur cet appareil. N’ajoute que de la musique que tu as le droit d’utiliser.','Your files stay on this device. Only add music you have the right to use.')+'</small></div>'+
  '<div class="box stack"><h3>'+t('Mes morceaux','My songs')+'</h3>'+(rows?'<div class="list stack">'+rows+'</div>':'<p>'+t('Ton premier morceau apparaîtra ici.','Your first song will show up here.')+'</p>')+'</div></div>',at||0)
 note=''
}
function paste(){
 const text=$('tubeLink')?.value.trim()||''
 if(receive(text))return
 if(Platform.video&&Tube.add(text))return
 toast(Platform.video?t('Colle un lien YouTube ou un lien de partage.','Paste a YouTube link or a shared link.'):t('Colle un lien de partage.','Paste a shared link.'));$('tubeLink')?.focus()
}
// Called when an import ends, with what was added, recognised or refused.
async function imported(report){
 const all=report?[...report.added,...report.existing]:[]
 note=report?.errors.length?report.errors.map(e=>'<p>'+safe(e)+'</p>').join(''):''
 const parts=waitingParts;waitingParts=null
 if(parts&&all.length===1)return attach(all[0].id,parts.files,parts.fit)
 if(pending&&all.length){
  for(const s of all)if(await matches(s))return
  note='<p>'+t('Ce fichier ne correspond pas aux notes reçues. Il faut le même enregistrement, pas une reprise ni un remix.','This file does not match the notes you were sent. It must be the same recording, not a cover or a remix.')+'</p>'
  return hub()
 }
 all.length===1&&!note?song(all[0].id):hub()
}
// ---- one file
function song(id,pos=0){
 const s=find(id)
 if(!s)return hub()
 where=()=>song(id);Tube.close();session=null;mode='tube';clear('addSong',()=>hub())
 const mine=takes[id],stems=Object.keys(s.stems||{}),names={lead:t('guitare','guitar'),rhythm:t('rythmique','rhythm'),bass:t('basse','bass')}
 const own=mine?{...mine,title:s.title,duration:s.duration,beat:beatOf(s)}:null,count=own?Take.chart(own,level).length:0,top=Take.best(id,level)
 shell(title(safe(s.artist)+' / '+s.bpm+' BPM · '+fmt(Math.round(s.duration)),'<span class="clip" translate="no">'+safe(s.title)+'</span>')+'<div class="addWave" id="addWave" aria-hidden="true"></div><div class="layout addSong"><div class="stack">'+
  btn(icon('play')+t(' Jouer',' Play'),()=>{const i=songs().findIndex(x=>x.id===id);mode=prior;accept(Math.max(0,i))},'cta')+
  '<p>'+t('Le jeu a écrit la guitare, la rythmique et la basse, en trois niveaux.','The game wrote guitar, rhythm and bass, each at three levels.')+'</p>'+
  btn(icon('sound')+(stems.length?t(' Parties séparées : ',' Separate parts: ')+stems.map(k=>names[k]).join(', '):t(' Ajouter les instruments séparés',' Add separate instrument files')),()=>choose(id))+
  btn(icon('time')+t(' Corriger le tempo',' Fix the beat'),()=>Crates.confirm(s,0,()=>song(id)))+
  btn(t('Retirer ce morceau','Remove this song'),()=>Crates.remove(s,0,()=>song(id)))+'</div><div class="box stack"><h3>'+t('Ta version','Your version')+'</h3>'+
  (own?choice(t('Niveau','Difficulty'),levels[level],d=>{level=wrap(level+d,3);song(id,5)})+'<p>'+count+' notes · '+(3+level)+t(' couleurs',' colors')+(top?' · Record '+num(top):'')+'</p>'+btn(icon('play')+t(' Jouer ma version',' Play my version'),()=>play(id))+btn(icon('sound')+t(' Envoyer mes notes',' Send my notes'),()=>send(s))+btn(icon('time')+t(' Refaire ma prise',' Record it again'),()=>record(id)):
   '<p>'+t('Tape le morceau une fois, à ton idée. Le jeu cale tes notes sur la musique, puis tu peux les envoyer à tes amis.','Tap along once, your way. The game lines your notes up with the music, then you can send them to friends.')+'</p>'+btn(icon('fire')+t(' Taper ma version',' Tap my version'),()=>record(id)))+'</div></div>',pos)
 Crates.parts(s).then(d=>{const el=$('addWave');if(el&&page==='addSong')el.innerHTML=wave(d)}).catch(()=>{})
}
// The song's real loudness, coloured by the notes played at each moment.
function wave(d){
 const n=84,track=d.energyTrack||[],rows=d.charts?.lead?.[2]||[],tint=Array.from({length:n},()=>[0,0,0,0,0])
 for(const [ms,l] of rows)tint[Math.min(n-1,Math.floor(ms/1000/d.duration*n))][l]++
 return Array.from({length:n},(_,i)=>{
  const part=track.slice(Math.floor(i*track.length/n),Math.max(1,Math.floor((i+1)*track.length/n))),v=part.reduce((a,b)=>a+b,0)/Math.max(1,part.length)
  return '<i style="height:'+Math.round(12+88*clamp(v,0,1))+'%;--c:'+colors[tint[i].indexOf(Math.max(...tint[i]))]+'"></i>'
 }).join('')
}
const beatOf=s=>s.grid?.active?{bpm:s.grid.tempo,phase:s.grid.phase,steady:1}:null
function onsetsOf(d){
 const all=new Set()
 for(const role of roleIds)for(const [ms] of d.charts?.[role]?.[2]||[])all.add(ms)
 return [...all].sort((a,b)=>a-b)
}
function record(id){
 const s=find(id);let full=null,timer=0,on=false
 if(!s)return hub()
 const pause=()=>{on=false;clearInterval(timer);return Music.pause()}
 Take.recorder({
  load:async()=>{full=await loadSong(s)},
  start:async at=>{await Music.play({...full,dynamic:false},at,1);on=true;clearInterval(timer);timer=setInterval(()=>{if(Music.time()>=s.duration-.05){pause();Take.finish()}},120)},
  pause,close:()=>{pause();Music.stop()},time:Music.time,playing:()=>on,length:()=>s.duration,title:()=>s.title,beat:beatOf(s),onsets:()=>onsetsOf(full),
  again:()=>record(id),back:()=>song(id),
  save:r=>{const take=Take.clean(r.take,s.duration);if(!take)return false;takes[id]={bpm:r.bpm,take};save('takes52',takes);song(id,5);return true}})
}
async function play(id){
 const s=find(id),mine=takes[id]
 if(!s||!mine)return hub()
 const chosenLevel=level
 try{
  waiting(t('Préparation du morceau','Getting the song ready'))
  const full=await loadSong(s)
  run=null;mode='tube';cfg.diff=chosenLevel;saveCfg()
  await launch(Take.songOf({...mine,title:s.title,duration:s.duration,beat:beatOf(s)},chosenLevel,{id:s.id,artist:s.artist,style:s.style,theme:s.theme,buffer:full.buffer,energyTrack:full.energyTrack,stems:s.stems,own:{kind:t('Ta version','Your version'),key:id,again:()=>play(id),back:()=>song(id)}}))
 }catch(e){song(id);toast(e.message)}
}
// ---- sharing notes for a file
function pack(p){
 const w=Take.writer(2)
 w.number(p.bpm*10);w.number(p.duration*10);w.text(p.title)
 w.number(p.marks.length);let at=0
 for(const [ms,l] of p.marks){const x=Math.round(ms/10);w.number(x-at);w.byte(l);at=x}
 w.notes(p.take);return w.code()
}
function unpack(code){
 try{
  const r=Take.reader(code,2),bpm=r.number()/10,duration=r.number()/10,title=r.text().replace(/\s+/g,' ').trim()||t('Morceau','Song'),n=r.number(),marks=[]
  if(n>200||!(duration>2&&duration<=3*3600))return null
  let at=0
  for(let k=0;k<n;k++){at+=r.number();marks.push([at*10,r.byte()])}
  const take=Take.clean(r.notes(),duration)
  return take&&{bpm:clamp(bpm||120,38,320),duration,title,marks,take}
 }catch{return null}
}
const marksOf=d=>(d.charts?.lead?.[2]||[]).map(([ms,l])=>[ms,l])
const sample=(list,n)=>list.length<=n?list:Array.from({length:n},(_,i)=>list[Math.floor((i+.5)*list.length/n)])
async function send(s){
 try{
  const d=await Crates.parts(s),mine=takes[s.id]
  await Take.share(s.title,Platform.link('notes='+pack({...mine,title:s.title,duration:s.duration,marks:sample(marksOf(d),64)})))
 }catch(e){toast(e.message)}
}
// Two copies of one recording have the same attacks, shifted by a few hundredths
// of a second. Find the shift, then check that the melody agrees too: songs at
// the same tempo often share their beat, but not their notes.
function match(marks,rows){
 if(marks.length<8||rows.length<8)return {shift:0,score:0,tune:0,same:false}
 const at=v=>{let lo=0,hi=rows.length;while(lo<hi){const m=lo+hi>>1;if(rows[m][0]<v)lo=m+1;else hi=m}return lo&&(lo===rows.length||v-rows[lo-1][0]<=rows[lo][0]-v)?rows[lo-1]:rows[lo]}
 let top=null
 for(let shift=-1500;shift<=1500;shift+=5){
  let hit=0,tune=0,miss=0
  for(const [ms,l] of marks){const r=at(ms+shift),d=Math.abs(r[0]-ms-shift);if(d<=22){hit++;miss+=d;if(r[1]===l)tune++}}
  const rank=hit+tune-miss/2000-Math.abs(shift)/1e5
  if(!top||rank>top.rank)top={rank,shift,score:hit/marks.length,tune:hit?tune/hit:0}
 }
 return {shift:top.shift,score:top.score,tune:top.tune,same:top.score>=.6&&top.tune>=.6}
}
async function matches(s){
 const p=pending
 if(!p||Math.abs(s.duration-p.duration)>3)return false
 const m=match(p.marks,marksOf(await Crates.parts(s)))
 if(!m.same)return false
 const take=Take.clean(p.take.map(([ms,l,h])=>[ms+m.shift,l,h]),s.duration)
 if(!take)return false
 pending=null
 const use=()=>{takes[s.id]={bpm:p.bpm,take};save('takes52',takes);song(s.id,5);toast(t('Notes reçues et calées sur ta copie.','Notes received and lined up with your copy.'))}
 const old=takes[s.id]
 if(!old||JSON.stringify(old.take)===JSON.stringify(take)){use();return true}
 mode='tube';clear('addSong',()=>song(s.id))
 dialog(t('Remplacer ta version ?','Replace your version?'),safe(s.title)+'<br>'+t('Tu as déjà tapé ce morceau.','You already tapped this song.'),btn(t('Garder la mienne','Keep mine'),()=>song(s.id),'cta')+btn(t('Prendre les notes reçues','Use the notes I was sent'),use),t('Notes partagées','Shared notes'))
 return true
}
// Accepts a full link, a page fragment or nothing at all.
function receive(text){
 const [,kind,code]=String(text||'').match(/#(tube|notes)=([\w-]+)$/)||[]
 if(!code)return false
 const bad=()=>{toast(t('Ce lien est incomplet ou abîmé.','This link is incomplete or damaged.'));return true}
 if(page==='home'){backTo=()=>home('add52');accept=i=>{mode='arcade';selected=i;section=0;lobby()};prior='arcade'}
 if(kind==='tube'){
  if(!Platform.video){toast(t('YouTube n’est pas disponible dans cette édition.','YouTube is not available in this edition.'));return true}
  return Tube.receive(code)||bad()
 }
 const p=unpack(code)
 if(!p)return bad()
 pending=p
 ;(async()=>{for(const s of local())if(await matches(s))return;hub()})().catch(()=>hub())
 return true
}
function arrive(){
 if(!Platform.web||!/^#(tube|notes)=/.test(location.hash)||['game','load','tubeRec','crateBatch'].includes(page))return
 const hash=location.hash
 history.replaceState(null,'',location.pathname+location.search)
 receive(hash)
}
addEventListener('hashchange',arrive)
// ---- separate parts
const kinds=['guitar','rhythm','drums','bass','other','mix','skip']
const kindName=k=>({guitar:t('Guitare','Guitar'),rhythm:t('Guitare rythmique','Rhythm guitar'),drums:t('Batterie','Drums'),bass:t('Basse','Bass'),other:t('Voix ou autre','Vocals or other'),mix:t('Morceau complet','Full song'),skip:t('Ignorer','Ignore')})[k]
function guess(name){
 const n=name.toLowerCase().replace(/\.[^.]+$/,'')
 if(/\b(full|master|mixdown|mix)\b|[_ -](full|master|mix)$/.test(n))return 'mix'
 if(/bass|basse/.test(n))return 'bass'
 if(/drum|batterie|perc|kick|snare/.test(n))return 'drums'
 if(/rh?yth?m|rythmique|gtr ?2|guitar ?2/.test(n))return 'rhythm'
 if(/vocal|voix|vox|chant|choir|keys|piano|synth|other|autre|fx/.test(n))return 'other'
 if(/guitar|guitare|gtr|lead|solo/.test(n))return 'guitar'
 return 'other'
}
// The three playable parts, each taken from the best matching file.
function roleFiles(list){
 const first=(...ks)=>{for(const k of ks){const f=list.find(x=>x.kind===k);if(f)return f.file}return null}
 return Object.fromEntries(Object.entries({lead:first('guitar'),rhythm:first('rhythm','drums'),bass:first('bass')}).filter(([,f])=>f))
}
let waitingParts=null
async function choose(id){
 const files=(await WebCrates.choose()).filter(f=>f.size)
 if(files.length)assign(id,files.slice(0,12).map(file=>({file,kind:guess(file.name)})))
}
function assign(id,list,at=0){
 const s=id&&find(id),hasMix=!!s||list.some(x=>x.kind==='mix'),usable=Object.keys(roleFiles(list)).length
 clear('addSong',()=>id?song(id):hub())
 const name=s?s.title:list[0].file.name.replace(/\.[^.]+$/,'').replace(/[\s_-]*(guitar\w*|gtr|lead|solo|bass\w*|drums?|vocals?|voix|batterie|full|master|mix\w*|rh?yth?m\w*|other|autre)\b.*$/i,'').trim()||t('Mon morceau','My song')
 shell(title(s?safe(s.title):t('Nouveau morceau','New song'),t('Qui joue quoi ?','Who plays what?'))+'<div class="stack tubeSong"><p>'+t('Quand tu rates une note, ta partie disparaît du mix. Quand tu joues juste, elle revient.','When you miss, your part drops out of the mix. When you hit, it comes back.')+'</p>'+
  (s?'':'<div class="searchBox tubeLink"><input id="tubeTitle" type="text" maxlength="100" aria-label="'+t('Titre','Title')+'" value="'+safe(name)+'"></div>')+'<div class="stack addParts">'+
  list.map((x,i)=>choice('<span class="clip" translate="no">'+safe(x.file.name)+'</span>',kindName(x.kind),d=>{x.kind=kinds[wrap(kinds.indexOf(x.kind)+d,kinds.length)];const typed=$('tubeTitle')?.value;assign(id,list,i);if(typed!==undefined)$('tubeTitle').value=typed})).join('')+'</div>'+
  btn(icon('bolt')+(s?t(' Ajouter ces parties',' Add these parts'):t(' Créer le morceau',' Create the song')),()=>{if(!usable)return toast(t('Il faut au moins une guitare, une basse ou une batterie.','Pick at least one guitar, bass or drums file.'));s?attach(id,roleFiles(list)):create(list,$('tubeTitle')?.value.trim()||name,hasMix)},'cta')+'</div>',at)
}
async function decode(file){
 try{return await Music.ctx.decodeAudioData(await file.arrayBuffer())}
 catch{throw Error(t('Format illisible : ','Unreadable file: ')+file.name)}
}
// Without a finished mix, the parts are added together into one.
async function create(list,name,hasMix){
 waiting(t('Mixage des parties','Mixing the parts'))
 try{
  let file=hasMix&&list.find(x=>x.kind==='mix').file,fit=null
  if(!file){
   let sum=null
   for(const x of list){
    if(x.kind==='skip')continue
    const b=await decode(x.file)
    if(b.duration>1200)throw Error(t('Vingt minutes au maximum.','Twenty minutes at most.'))
    if(!sum||b.length>sum[0].length)sum=[0,1].map(c=>{const next=new Float32Array(b.length);if(sum)next.set(sum[c]);return next})
    for(let c=0;c<2;c++){const from=b.getChannelData(Math.min(c,b.numberOfChannels-1)),to=sum[c];for(let i=0;i<from.length;i++)to[i]+=from[i]}
   }
   // Our own mix: the place and level of every part are known exactly.
   const made=wav(sum,Music.ctx.sampleRate);fit={lag:0,gain:made.gain}
   file=new File([made.data],name.replace(/[\\/:*?"<>|]+/g,' ')+'.wav',{type:'audio/wav',lastModified:Date.now()})
  }
  waitingParts={files:roleFiles(list),fit}
  WebCrates.offer([file]);await Crates.run()
 }catch(e){waitingParts=null;hub();toast(e.message)}
}
function wav(ch,rate){
 const n=ch[0].length,out=new DataView(new ArrayBuffer(44+n*4)),word=(o,s)=>{for(let i=0;i<4;i++)out.setUint8(o+i,s.charCodeAt(i))}
 let peak=1;for(const c of ch)for(let i=0;i<n;i++){const v=Math.abs(c[i]);if(v>peak)peak=v}
 word(0,'RIFF');out.setUint32(4,36+n*4,true);word(8,'WAVE');word(12,'fmt ');out.setUint32(16,16,true);out.setUint16(20,1,true);out.setUint16(22,2,true)
 out.setUint32(24,rate,true);out.setUint32(28,rate*4,true);out.setUint16(32,4,true);out.setUint16(34,16,true);word(36,'data');out.setUint32(40,n*4,true)
 const k=32700/peak
 for(let i=0,o=44;i<n;i++,o+=4){out.setInt16(o,ch[0][i]*k,true);out.setInt16(o+2,ch[1][i]*k,true)}
 return {data:out.buffer,gain:k/32768}
}
// Where the part sits in the mix, and how loud. Slopes are compared rather than
// raw samples, so a deep note from another instrument does not mislead it. A
// part from another song, or a different take, fits nowhere and is refused.
function align(mix,part,rate){
 const end=Math.min(mix.length,part.length),size=Math.min(Math.round(rate*.75),end),reach=Math.min(Math.round(rate*.06),Math.max(0,end-size)>>1)
 const slope=(x,i)=>(x[i]||0)-.97*(x[i-1]||0),windows=[]
 for(let i=reach;i+size+reach<=end;i+=size){let e=0;for(let k=0;k<size;k+=16)e+=slope(part,i+k)**2;windows.push([e,i])}
 windows.sort((a,b)=>b[0]-a[0])
 if(!windows.length||windows[0][0]<=1e-9)return {lag:0,gain:0,match:0}
 const cut=from=>{const s=new Float32Array(size),m=new Float32Array(size+2*reach);for(let k=0;k<size;k++)s[k]=slope(part,from+k);for(let k=0;k<m.length;k++)m[k]=slope(mix,from-reach+k);return {s,m}}
 const at=({s,m},lag,step)=>{let ms=0,mm=0,ss=0;for(let k=0;k<size;k+=step){const a=m[k+reach+lag],b=s[k];ms+=a*b;mm+=a*a;ss+=b*b}return {lag,gain:ms/(ss||1),match:ms/Math.sqrt(mm*ss||1)}}
 const main=cut(windows[0][1]),still=at(main,0,1);let top=still
 for(let lag=-reach;lag<=reach;lag++){const v=at(main,lag,3);if(v.match>top.match)top=v}
 for(let lag=Math.max(-reach,top.lag-3),last=Math.min(reach,top.lag+3),best=at(main,top.lag,1);lag<=last;lag++){const v=at(main,lag,1);if(v.match>=best.match)best=top=v}
 // Files from one project start together: only move when clearly better.
 if(still.match>top.match-.02)top=still
 const gains=windows.slice(0,7).filter(w=>w[0]>windows[0][0]*.05).map(w=>at(cut(w[1]),top.lag,1).gain).sort((a,b)=>a-b)
 return {lag:top.lag,gain:gains[gains.length>>1],match:top.match}
}
function mono(b){const a=b.getChannelData(0);if(b.numberOfChannels<2)return a;const c=b.getChannelData(1),out=new Float32Array(a.length);for(let i=0;i<a.length;i++)out[i]=(a[i]+c[i])/2;return out}
async function attach(id,files,known){
 const s=find(id);if(!s)return hub()
 waiting(t('Calage des parties','Lining up the parts'))
 try{
  const mix=mono((await loadSong(s)).buffer),stems={...s.stems},kept={}
  for(const [role,file] of Object.entries(files)){
   const fit=known?{...known,match:1}:align(mix,mono(await decode(file)),Music.ctx.sampleRate)
   if(fit.match<.15||fit.gain<=.05)throw Error(t('Ce fichier ne correspond pas à ce morceau : ','This file does not belong to this song: ')+file.name)
   stems[role]={lag:fit.lag,gain:Math.round(Math.min(2,fit.gain)*1000)/1000};kept[role]=file
  }
  await WebCrates.keep(id,kept)
  await Crates.rebuild({...s,stems})
  last=null;song(id);toast(t('Parties prêtes. Le jeu suit maintenant chaque instrument.','Parts ready. The notes now follow each instrument.'))
 }catch(e){song(id);toast(e.message)}
}
// The selected part, moved and scaled to sit exactly under the mix.
let last=null
async function stem(song,role){
 const key=roleIds[role],fit=song.stems?.[key]
 if(!fit||!window.WebCrates)return null
 if(last?.id===song.id&&last.key===key)return last.buffer
 try{
  const raw=await Music.ctx.decodeAudioData(await WebCrates.stem(song.id,key)),n=song.buffer.length,buffer=Music.ctx.createBuffer(raw.numberOfChannels,n,raw.sampleRate)
  for(let c=0;c<raw.numberOfChannels;c++){const from=raw.getChannelData(c),to=buffer.getChannelData(c);for(let i=Math.max(0,fit.lag);i<n&&i-fit.lag<from.length;i++)to[i]=from[i-fit.lag]*fit.gain}
  last={id:song.id,key,buffer};return buffer
 }catch{return null}
}
function forget(id){if(takes[id]){delete takes[id];save('takes52',takes)}if(last?.id===id)last=null}
return {open,hub,song,paste,imported,arrive,receive,stem,forget,keep:f=>{where=f},resume:()=>where(),pack,unpack,match,guess,align,roleFiles}
})()
