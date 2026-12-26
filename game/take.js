// SPDX-License-Identifier: MIT
// Player-made charts. Tap along to a song once and those taps become notes, for
// a file or for a video. A source supplies the sound and its clock; this module
// does the recording, the tidying, the three levels and the shared format.
window.Take=(()=>{
'use strict'
const t=(a,b)=>Face52.t(a,b)
const maxNotes=6000
const best=read('tubeBest52',{})
// ---- notes: [milliseconds, colour, hold in milliseconds]
function clean(list,duration){
 if(!Array.isArray(list))return null
 let last=-1
 const out=list.slice(0,maxNotes).map(n=>[Math.round(Number(n?.[0])),n?.[1]|0,Math.max(0,Math.round(Number(n?.[2])||0))]).filter(n=>n[0]>=0&&n[0]<=duration*1000&&n[1]>=0&&n[1]<5).sort((a,b)=>a[0]-b[0]).filter(n=>{if(last>=0&&n[0]-last<60)return false;last=n[0];return true})
 return out.length<8?null:out
}
const tempos=new WeakMap()
function tempoOf(s){
 if(s.beat)return s.beat
 if(!tempos.has(s))tempos.set(s,tempo(s.take.map(n=>n[0]/1000)))
 return tempos.get(s)
}
// Find the tempo whose eighth notes sit closest to every tap. The opening taps
// give a coarse value, then each longer stretch of the song narrows it down.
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
// Move each tap to the attack the player was aiming for, when the audio of the
// song is known. A delay shared by every tap (wireless headphones, or a habit)
// is taken out first. Two taps never land on the same attack.
function near(list,v){let lo=0,hi=list.length;while(lo<hi){const m=lo+hi>>1;if(list[m]<v)lo=m+1;else hi=m}return lo&&(lo===list.length||v-list[lo-1]<=list[lo]-v)?lo-1:lo}
function delay(take,onsets){
 if(take.length<12)return 0 // too few taps to tell a delay from chance
 const fit=lag=>take.reduce((sum,n)=>sum+Math.max(0,1-Math.abs(onsets[near(onsets,n[0]-lag)]-(n[0]-lag))/45),0)/take.length-Math.abs(lag)/1500
 let top=0,score=fit(0)+.08
 for(let lag=-90;lag<=210;lag+=6){const v=fit(lag);if(v>score){score=v;top=lag}}
 return top
}
function tidy(take,onsets,reach=75){
 if(!onsets.length)return take.map(n=>n.slice())
 const lag=delay(take,onsets);let used=-1
 return take.map(([ms,l,h])=>{
  const v=Math.max(0,ms-lag),i=near(onsets,v)
  const pick=[i,i+1,i-1].filter(k=>k>used&&k<onsets.length&&Math.abs(onsets[k]-v)<=reach).sort((a,b)=>Math.abs(onsets[a]-v)-Math.abs(onsets[b]-v))[0]
  if(pick===undefined)return [v,l,h]
  used=pick;return [Math.round(onsets[pick]),l,h]
 })
}
// Loop the player's own bars, on the grid, until the end of the song.
function extend(take,duration,grid=null){
 const times=take.map(n=>n[0]/1000),g=grid||tempo(times)
 if(!g||g.steady<.72)return null
 const beat=60/g.bpm,bar=beat*4,start=times[0],origin=g.phase+Math.floor((start-g.phase+beat*.3)/beat)*beat
 const bars=[]
 for(const [ms,l,h] of take){
  const at=ms/1000-origin,k=Math.floor(at/bar+.06),q=Math.round((at-k*bar)/(beat/2))
  if(k<0||q>7||q<0)continue
  ;(bars[k]??=new Map()).set(q,[l,Math.min(h/1000,bar)])
 }
 const bank=Array.from(bars,b=>b?.size>1?b:null).slice(0,-1).filter(Boolean)
 if(!bank.length)return null
 const out=take.map(n=>n.slice()),from=bars.length,end=duration-1.5,phrase=Math.min(bank.length,8)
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
// `own` marks a chart made by a player: no picks, XP or official records.
function songOf(s,level,extra){
 const mixNotes=chart(s,level),last=mixNotes.at(-1),end=Math.min(s.duration,last.t+last.hold+2),cues=[0,end/3,end*2/3]
 return {title:s.title,style:'',theme:'neon',bpm:Math.round(s.bpm),duration:s.duration,endAt:end,mixNotes,grid:{phase:tempoOf(s)?.phase||0,active:true},cues,sections:cues.map((_,i)=>t('Partie ','Part ')+(i+1)),drops:[],...extra}
}
// ---- compact text for shared links
function writer(version){
 const out=[version]
 const byte=v=>out.push(v&255)
 const number=v=>{v=Math.max(0,Math.round(v));while(v>127){out.push(v&127|128);v=Math.floor(v/128)}out.push(v)}
 const text=s=>{const b=new TextEncoder().encode(s).slice(0,240);number(b.length);out.push(...b)}
 const notes=take=>{let at=0;number(take.length);for(const [ms,l,h] of take){const x=Math.round(ms/10);number(x-at);at=x;out.push(l|(h?8:0));if(h)number(h/10)}}
 const code=()=>btoa(out.map(c=>String.fromCharCode(c)).join('')).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')
 return {byte,number,text,notes,code}
}
function reader(code,version){
 if(typeof code!=='string'||code.length>60000||!/^[\w-]+$/.test(code))throw Error()
 const raw=atob(code.replace(/-/g,'+').replace(/_/g,'/'));let i=0
 const byte=()=>{if(i>=raw.length)throw Error();return raw.charCodeAt(i++)}
 const number=()=>{let v=0,m=1,b;do{b=byte();v+=(b&127)*m;m*=128;if(m>2**42)throw Error()}while(b&128);return v}
 const text=()=>{const n=number();if(n>240)throw Error();return new TextDecoder().decode(Uint8Array.from({length:n},byte)).replace(/\uFFFD+$/,'')}
 const notes=()=>{const n=number(),out=[];if(n>maxNotes)throw Error();let at=0;for(let k=0;k<n;k++){at+=number();const f=byte();out.push([at*10,f&7,f&8?number()*10:0])}return out}
 if(byte()!==version)throw Error()
 return {byte,number,text,notes}
}
async function share(title,url){
 if(Platform.app){window.webkit.messageHandlers.rifflineHost.postMessage({op:'share',value:url});return}
 try{
  if(Platform.touch&&navigator.share){await navigator.share({title:'Riffline · '+title,url});return}
  await navigator.clipboard.writeText(url);toast(t('Lien copié. Il contient tes notes, jamais la musique.','Link copied. It holds your notes, never the music.'))
 }catch(e){if(e?.name!=='AbortError')toast(t('Copie impossible dans ce navigateur.','This browser cannot copy the link.'))}
}
// ---- recording
let source=null,rec=null,flow=0
function recorder(from){
 Music.stop();session=null;mode='tube';source=from;rec={notes:[],open:new Map(),step:0,ready:false,started:false,saving:false}
 const ticket=++flow
 clear('tubeRec',()=>{flow++;const s=source;source=rec=null;s.close();s.back()})
 const pads=colors.map((c,i)=>'<div id="rec'+i+'" style="--color:'+c+'">'+(Touch.active()?'':safe(Keys.short(i)))+'</div>').join('')
 shell('<div class="tubeRec">'+title(t('Enregistrement','Recording'),t('Tape le morceau','Tap the song'))+'<p>'+(Touch.active()?t('Touche les couleurs en rythme. Garde le doigt pour une note tenue.','Tap the colors in time. Hold for a long note.'):t('Joue les couleurs en rythme, ou seulement ','Play the colors in time, or just ')+safe(Keys.short(5))+t(' : le jeu choisit alors les couleurs. Garde la touche pour une note tenue.',' and the game picks colors for you. Hold for a long note.'))+'</p><div class="frets">'+pads+'</div><h3 id="tubeLive">'+t('Chargement…','Loading…')+'</h3>'+btn(icon('play')+t(' Démarrer',' Start'),()=>rec?.started&&source.playing()?finish():begin(),'cta','id="tubeGo"')+'</div>')
 from.load().then(()=>{if(ticket===flow){rec.ready=true;live()}}).catch(e=>{if(ticket===flow){flow++;source=rec=null;from.close();from.back();toast(e.message)}})
}
async function begin(){
 if(!rec?.ready)return
 try{
  if(!rec.started){rec.started=true;rec.notes=[];await source.start(0)}
  else await source.start(source.time())
  live()
 }catch(e){toast(e.message)}
}
function live(){
 if(page!=='tubeRec'||!rec||!$('tubeLive'))return
 $('tubeLive').textContent=rec.notes.length?rec.notes.length+' notes':rec.started?t('À toi de jouer','Your turn'):rec.ready?t('Prêt','Ready'):t('Chargement…','Loading…')
 const go=$('tubeGo');if(go)go.innerHTML=rec.started&&source.playing()?t('Terminer la prise','Finish recording'):icon('play')+(rec.started?t(' Reprendre',' Resume'):t(' Démarrer',' Start'))
}
// One key only: walk through the colours in short, repeating shapes.
const shape=[0,1,2,1, 0,2,3,2, 1,2,3,4, 3,2,1,0]
function record(i,on){
 if(!rec||page!=='tubeRec')return
 const at=source.time()-cfg.audio/1000
 if(!on){
  const n=rec.open.get(i);rec.open.delete(i)
  if(n){const h=Math.round(at*1000)-n[0];if(h>=380)n[2]=h;$('rec'+n[1])?.classList.remove('held')}
  return
 }
 if(!source.playing()||at<0)return
 if(rec.notes.length>=maxNotes||at*1000-(rec.notes.at(-1)?.[0]??-100)<60)return
 const n=[Math.round(at*1000),i<5?i:shape[rec.step++%shape.length],0]
 rec.notes.push(n);rec.open.set(i,n);$('rec'+n[1])?.classList.add('held');live()
}
function finish(){
 if(!rec||rec.saving||page!=='tubeRec')return
 if(rec.notes.length<8){toast(t('Tape au moins huit notes.','Tap at least eight notes.'));return}
 rec.saving=true;flow++
 const from=source,duration=from.length(),name=from.title(),raw=rec.notes.map(n=>n.slice())
 from.pause()
 const beat=from.beat||tempo(raw.map(n=>n[0]/1000)),notes=from.onsets?tidy(raw,from.onsets()):raw,take={title:name,duration,bpm:beat?.bpm||120,take:notes}
 const more=notes.at(-1)[0]/1000>duration*.85?null:extend(notes,duration,from.beat)
 from.close();source=rec=null
 clear('tubeSave',()=>from.back())
 const keep=s=>()=>{const typed=$('tubeTitle')?.value.trim();if(!from.save({...s,title:typed||s.title}))toast(t('Prise trop courte ou illisible.','The take is too short or unreadable.'))}
 shell(title(notes.length+' notes · '+Math.round(take.bpm)+' BPM',t('Prise enregistrée','Take recorded'))+'<div class="stack tubeSong">'+
  (from.rename?'<div class="searchBox tubeLink"><input id="tubeTitle" type="text" maxlength="100" aria-label="'+t('Titre','Title')+'" value="'+safe(name)+'"></div>':'')+
  (from.onsets?'<p>'+t('Tes notes ont été calées sur les attaques de la musique.','Your notes were lined up with the music.')+'</p>':'')+
  (more?'<p>'+t('Tu t’es arrêté avant la fin. Le jeu peut reprendre tes mesures jusqu’au bout du morceau, au même tempo.','You stopped before the end. The game can loop your own bars to the end of the song at the same tempo.')+'</p>'+btn(icon('star')+t(' Compléter le morceau',' Fill in the rest'),keep({...take,...more}),'cta')+btn(t('Garder seulement ma prise','Keep only my take'),keep(take)):btn(t('Garder cette prise','Keep this take'),keep(take),'cta'))+
  btn(t('Recommencer','Start over'),()=>from.again())+'</div>')
}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&page==='tubeRec'&&source?.playing()){source.pause();live()}})
// ---- playing a player-made chart
const record100=(key,level)=>best[key+'.'+level]||0
function result(g){
 const own=g.song.own,key=own.key+'.'+g.diff,fresh=g.score>(best[key]||0)
 if(fresh){best[key]=g.score;save('tubeBest52',best)}
 const rank=letter(grade(g,true))
 own.close?.();session=null
 clear('tubeResult',()=>own.back())
 const stats=[['Notes',g.hits+' / '+g.notes.length],[t('Parfaites','Perfect'),g.perfect],[t('Série max.','Best streak'),g.best]]
 shell('<div class="result">'+title(own.kind+' / <span translate="no">'+safe(g.song.title)+'</span>',t('Fin du concert','Show’s over'))+'<div class="spread"><div><div class="big">'+num(g.score)+'</div><small class="hot">'+t('Points','Points')+(fresh?t(' · Nouveau record',' · New record'):'')+'</small></div><div class="rating">'+rank+'</div></div><div class="stats">'+stats.map(([k,v])=>'<div class="stat"><small>'+k+'</small><strong>'+v+'</strong></div>').join('')+'</div>'+btn(t('Rejouer','Play again'),()=>own.again(),'cta')+btn(t('Retour','Back'),()=>own.back())+'</div>',0)
}
return {clean,tempo,tempoOf,tidy,extend,chart,songOf,writer,reader,share,recorder,record,live,finish,result,best:record100}
})()
