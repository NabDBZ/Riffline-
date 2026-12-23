// Local arcade formats. No online scores or streaming. Music time is always authoritative.
window.Rush=(()=>{
'use strict'
const modes=[
 ['Blitz','90 secondes','bolt','#ffca49','Attaque le passage le plus dense du morceau. Charge ton ultime et bats ton record avant le zéro.'],
 ['Medley','10 titres en continu','sound','#69f7f0','Dix extraits de 16 secondes reliés en un concert. La salle change avec la musique. Ta série continue d’un titre à l’autre.'],
 ['Rappel','Scène secrète','star','#ff8451','Décroche une performance de 90/100 pour ouvrir un concert surprise. Réussis ce rappel à 80/100 pour empocher 100 XP.'],
 ['Battle Royale','2 à 4 joueurs · Local','shield','#b6a3ff','Passez la guitare après le même extrait de 40 secondes. La performance, puis les parfaites et la série départagent les joueurs. Le dernier sort.'],
 ['Chasseur de primes','3 contrats','fire','#ff647d','Choisis un contrat et réussis-le pendant un morceau. Gagne une signature animée pour ton compteur de points.'],
 ['Perfection','Série parfaite','disc','#ede9ff','Seules les frappes parfaites maintiennent la série. Une frappe décalée coupe aussi le bonus. Vise la plus longue série possible.'],
 ['Sans fin','Endless · 8 vies','heart','#6cf893','Survis à des extraits de 45 secondes. Récupère deux vies par manche. Le défilement s’accélère et le niveau monte toutes les trois manches.'],
 ['Double ou rien','Mise en jeu','up','#ffa061','Atteins 70/100 sur 60 secondes. Encaisse ton gain ou rejoue pour le doubler. La cible monte de 5 points par manche. Une défaite efface la mise.']
]
const contracts=[
 ['Couronne solaire','Atteins 30 de combo','star','#ffd975',g=>[g.best,Math.min(30,g.notes.length)]],
 ['Orage magnétique','Joue 70 % de parfaites','bolt','#58ecff',g=>[g.perfect,Math.ceil(.7*g.notes.length)]],
 ['Feu sacré','Termine à 95/100','fire','#ff6660',g=>[grade(g),95]]
]
const own=read('seals40',[]),best=read('boards40',{})
let id=0,people=2,bounty=0,game=null,resume=()=>hub(),backIndex=0,setupIndex=0
function key(){return [id,cfg.role,cfg.diff,+cfg.strum,id===4?bounty:'',id===0||id===5?chosen().id:''].join('|')}
function high(){return best[key()]||0}
function unitOf(){return ['pts','pts','/100','','/100','notes','pts','XP'][id]}
function hero(k){
 const m=modes[k]
 const marks=Array.from({length:39},(_,i)=>'<path d="M0 -129v'+(i%4===0?29:10)+'" transform="rotate('+(i*8-154)+')"/>').join('')
 return '<svg class="raceDial" viewBox="-148 -148 296 296" fill="none" aria-hidden="true"><circle r="114" stroke="currentColor" stroke-width=".75" opacity=".45"/><g stroke="currentColor" stroke-width="3">'+marks+'</g><g transform="rotate(-28)"><circle r="94" stroke="currentColor" opacity=".5" stroke-width="6" stroke-dasharray="220 75"/><circle r="139" stroke="currentColor" stroke-width="1.5" stroke-dasharray="3 11"/></g><path d="M-130 98H-44l23 23h42l23-23h86M-138 105h64m148 0h64" stroke="currentColor" stroke-width="2"/><g stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" transform="translate(-72 -72) scale(6) skewX(-5)"><path d="'+shapes[m[2]]+'"/></g></svg>'
}
function hint(i){
 if(page!=='rushHub')return
 const m=modes[i]||['Pouvoirs','Kramer · Vibrato','bolt','#ffbb49','Choisis tes deux ultimes, active les accords ou étalonne la barre de vibrato de ta guitare.']
 const k=$('rushArt')
 k.style.setProperty('--spark',m[3]);k.innerHTML=(i<8?hero(i):hero(0))+'<div class="rushCopy"><small>'+(i<8?'0'+(i+1)+'   /   ':'')+m[1]+'</small><h2>'+m[0]+'</h2><p>'+m[4]+'</p></div>'
}
function hub(at=id){
 mode='overdrive';Music.stop();session=null;run=null;game=null
 clear('rushHub',()=>home(8));resume=()=>hub(backIndex)
 const lines=modes.map((m,i)=>btn('<small>0'+(i+1)+'</small>'+icon(m[2])+'<b>'+m[0]+'</b><span>'+m[1]+'</span>',()=>{id=i;backIndex=i;setup()},'rushRow','style="--spark:'+m[3]+'"')).join('')
 shell('<div class="rushGrid"><div><div class="rushBrand">OVER<span>DRIVE</span><small>04</small></div><div class="rushRows">'+lines+'</div>'+btn(icon('gear')+' Pouvoirs et guitare',()=>{backIndex=8;Drive.open(()=>hub(8))},'btn configure40')+'</div><article id="rushArt"></article></div>',at,'<span class="hint">'+dot(2)+dot(3)+' Parcourir les défis</span>')
}
function setup(at){
 mode='overdrive';Music.stop();session=null;game=null
 clear('rushSetup',()=>hub(id))
 const m=modes[id],s=chosen(),c=contracts[bounty]
 const adjust=(label,name,values)=>choice(label,values[cfg[name]],d=>{cfg[name]=wrap(cfg[name]+d,values.length);saveCfg();setup(focus)})
 let controls=btn(cover(s)+'<div class="clip"><small>'+(id===1?'Ouverture du medley':'Bibliothèque')+'</small><h3 class="clip">'+safe(s.title)+'</h3><span>'+safe(s.artist)+'</span></div>'+icon('next'),()=>Shelf.open(i=>{selected=i;section=0;setup(0)},()=>setup(0)),'pick rushPick',Audition.tag(s))
 controls+=adjust('Rôle','role',roles)+adjust('Niveau','diff',levels)+choice('Jeu',cfg.strum?'Médiator':'Touches seules',()=>{cfg.strum=!cfg.strum;saveCfg();setup(focus)})
 if(id===3)controls+=choice('Joueurs',people+' sur une guitare',d=>{people=2+wrap(people-2+d,3);setup(focus)})
 if(id===4){
  controls+=choice('Contrat',c[0],d=>{bounty=wrap(bounty+d,contracts.length);setup(focus)})
  const unlocked=[-1,...own]
  controls+=choice('Signature',contracts[cfg.seal40]?.[0]||'Classique',d=>{if(unlocked.length===1)return toast('Termine un contrat pour débloquer une signature.');cfg.seal40=unlocked[wrap(unlocked.indexOf(cfg.seal40??-1)+d,unlocked.length)];saveCfg();setup(focus)})
 }
 controls+=btn(icon('bolt')+' Ultime · '+Drive.powers[cfg.power40??0][0],()=>{let pos=focus;Drive.open(()=>setup(pos))},'btn modifyDrive')+btn(icon('play')+(id===3?'Joueur 1 · Jouer':'Jouer'),start,'cta')
 const stamp=id===4?'<div class="prize40" style="--stamp:'+c[3]+'">'+icon(c[2])+'<b>'+c[1]+'</b><small>'+(own.includes(bounty)?'Acquis':'À gagner')+'</small></div>':''
 setupIndex=at??actions.length-1;resume=()=>setup(setupIndex)
 shell('<div class="powerPanel setup40" style="--hot:'+m[3]+'"><article><div class="driveEmblem">'+icon(m[2])+'</div>'+title(m[1],m[0])+'<p>'+m[4]+'</p>'+stamp+(id===3?'':'<strong class="mark40">Record  /  '+num(high())+' '+unitOf()+'</strong>')+'</article><div class="stack">'+controls+'</div></div>',setupIndex,'<span class="hint">'+dot(2)+dot(3)+' Régler</span><span class="hint"><span class="key">Start</span> Jouer</span>')
}
function config(){return {...cfg,diff:id===6?Math.min(2,cfg.diff+Math.floor(game.round/3)):cfg.diff}}
function pool(s){
 const all=shuffle(songs().filter(v=>v.id!==s.id&&v.duration>20))
 const used=new Set([s.artist]),first=[],rest=[]
 for(const v of all){if(used.has(v.artist))rest.push(v);else{used.add(v.artist);first.push(v)}}
 return first.concat(rest)
}
function next(){
 if(!game.queue.length)game.queue=pool(game.song)
 return game.song=game.queue.shift()
}
async function start(){
 const song=chosen()
 game={song,coins41:0,round:0,lives:8,total:0,money:0,queue:pool(song),players:Array.from({length:people},(_,i)=>i+1),turn:0,results:[],target:70}
 if(id!==1)return launch(song)
 waiting('Montage des dix extraits')
 try{const mix=await compile([song,...game.queue.slice(0,9)]);return launch(mix)}
 catch(e){setup();toast(e.message)}
}
// Maximize playable attacks and drops in a contiguous phrase, with a little
// space before the first pick. All times remain on the source recording.
function peak(s,ns,to,len){
 const width=Math.min(len,to)
 let score=-Infinity,offset=0,left=0,value=0
 const weight=n=>1+2*+n.accent+6*+n.drop+.25*+n.tap+.6*!!n.hold+Music.energy(s,n.t)
 for(let i=0;i<ns.length;i++){
  value+=weight(ns[i])
  while(left<i&&ns[i].t-ns[left].t>width-.9)value-=weight(ns[left++])
  if(value>score){score=value;offset=clamp(ns[left].t-.58,0,to-width)}
 }
 return Math.floor(offset*1000)*.001
}
function cut(ns,from,to){
 const out=ns.filter(n=>n.t>=from+.25&&n.t<to-.24)
 if(!out.length)throw Error('Aucune note pour ce passage.')
 out[0].tap=false
 const last=out.at(-1);last.hold=Math.max(0,Math.min(last.hold,to-last.t-.16))
 if(last.hold<.26)last.hold=0
 return out
}
function slice(s,notes,to){
 const len=[90,0,0,40,0,0,45,60][id]
 if(!len||to<=len)return {notes,to,from:0}
 const from=peak(s,notes,to,len)
 return {notes:cut(notes,from,from+len),from,to:from+len}
}
async function compile(list){
 const ctx=Music.ctx,sr=ctx.sampleRate,span=16,size=sr*span
 const buffer=ctx.createBuffer(2,size*list.length,sr),mixNotes=[],drops=[],cues=[],sections=[],energyTrack=[],sequence=[]
 for(let i=0;i<list.length;i++){
  const item=list[i],s=await loadSong(item)
  const ns=chartOf(s,roleIds[cfg.role],cfg.diff),to=s.endAt||s.duration
  articulation(ns,{song:s,role:cfg.role,diff:cfg.diff,to})
  const from=peak(s,ns,to,span),offset=i*span,local=cut(ns,from,from+span)
  Drive.arrange(local,s,cfg.role,cfg.diff)
  for(const n of local)mixNotes.push({...n,t:n.t-from+offset})
  for(const d of s.drops||[])if(d>=from&&d<from+span)drops.push(d-from+offset)
  cues.push(offset);sections.push(item.title)
  sequence.push({s:item,from,offset,pulse:Hall.beatMap(s)})
  for(let j=0;j<400;j++)energyTrack.push(Music.energy(s,from+j*.04))
  const part=s.buffer,start=Math.round(from*part.sampleRate)
  if(!part)throw Error('Extrait indisponible · '+item.title)
  // The synth renders at its own rate. Interpolate in source time rather
  // than concatenating unlike sample indices or changing the play rate.
  const ratio=part.sampleRate/sr

  const total=Math.min(Math.floor((part.length-start)/ratio),size)
  for(let c=0;c<2;c++){
   const a=part.getChannelData(Math.min(c,part.numberOfChannels-1)),b=buffer.getChannelData(c)
   for(let j=0;j<total;j++){
    const x=start+j*ratio,idx=Math.floor(x),v=a[idx]+(x-idx)*((a[idx+1]??a[idx])-a[idx])
    b[i*size+j]=v*Math.min(1,j/(.07*sr),(total-1-j)/(.11*sr))
   }
  }
  $('load').style.width=(i+1)*100/list.length+'%'
 }
 return {id:'mix40',title:'Medley',artist:'Riffline',theme:list[0].theme,bpm:list[0].bpm,duration:buffer.duration,buffer,drops,sections,cues,energyTrack,sequence,mixNotes}
}
function bind(g){
 const c=contracts[cfg.seal40]
 const target=$('seal40')
 if(target){target.innerHTML='';if(c&&own.includes(cfg.seal40)&&mode!=='tutorial'){target.style.color=c[3];target.innerHTML=icon(c[2])}}
 if(mode!=='overdrive')return
 g.rush=id
 if(id===6){g.lives=game.lives;g.travel*=Math.max(.78,1-.032*game.round)}
 if(id===3)g.look={...g.look,persona:-1}
 if(id===4&&bounty===0&&g.notes.length<30)throw Error('Choisis un titre d’au moins 30 notes pour ce contrat.')
}
function frame(g,t){
 const seq=g.song.sequence
 if(!seq)return
 const i=clamp(Math.floor(t/16),0,seq.length-1)
 if(i===g.segment)return
 g.segment=i
 const {s,from,offset,pulse}=seq[i]
 g.pulse=time=>{const [phase,amp]=pulse(time-offset+from);return [phase+offset-from,amp]}
 Object.assign(g,Hall.plan(s));g.song.bpm=s.bpm;g.theme=themeIds[cfg.theme]||s.theme
 Music.setPublic(g.genre,s.bpm)
 textAt('songname',s.title);textAt('part',roles[g.role]+' · '+levels[g.diff]+' · '+s.bpm+' BPM')
 $('battle').style.setProperty('--riff-beat',Math.round(60000/s.bpm)+'ms')
 if(i)shout('Piste '+(i+1))
}
function mission(g,t){
 if(id===4){const [x,y]=contracts[bounty][4](g);return 'Prime  /  '+['Série','Parfaites','Note'][bounty]+' '+x+' / '+y}
 return ['Blitz   /   '+fmt(Math.ceil(g.to-Math.max(t,g.from))),'Medley   /   '+(g.segment+1)+' sur 10',game.round?'Rappel  /  80 requis':'Rappel  /  90 requis','Manche '+(game.round+1)+'   /   Joueur '+game.players[game.turn],'','Parfaites   /   '+g.perfect,'Manche '+(game.round+1)+'   /   ♥ '+g.lives+' sur 8',game.target+' requis   /   '+game.money+' XP en jeu'][id]
}
function penalty(g,risk){if(id===6)g.lives=Math.max(0,g.lives-risk)}
function show(g,headline,desc,cta,alt='',xp=0,record=false){
 const result=()=>{
  clear('rushResult',setup);resume=result
  shell('<div class="result summary40" style="--hot:'+modes[id][3]+'">'+title(modes[id][0]+'   /   '+safe(g.song.title),headline)+'<div class="spread"><div><div class="big">'+num(g.score)+'</div><small class="hot">Points'+(record?' · Record battu':'')+'</small></div><div class="rating">'+letter(grade(g,true))+'</div></div><p>'+desc+'</p>'+recap(g,true)+'<p>'+g.hits+' / '+g.notes.length+' notes · '+g.perfect+' parfaites · Série max. '+g.best+Shop.payout(g)+'</p>'+(xp?'<div class="xpLine"><b>+'+xp+' XP</b>'+Career.badge()+'</div>':'')+'<div class="actions">'+cta()+ (alt?alt():'')+btn('Défis',()=>hub(id))+'</div></div>')
 }
 result()
}
function gift(xp){Career.data.xp+=xp;Career.store();return xp}
function board(value){
 if(value<=high())return false
 best[key()]=value;save('boards40',best);return true
}
function battle(g){
 const q=game.results,p=game.players[game.turn]
 q.push({p,v:grade(g,true),perfect:g.perfect,combo:g.best})
 const line=()=>q.map(e=>'J'+e.p+' · '+e.v+'/100 · '+e.perfect+' parfaites').join('　 /　 ')
 if(++game.turn<game.players.length)return show(g,'Joueur '+game.players[game.turn]+' à toi',line(),()=>btn('Passer la guitare',()=>launch(game.song),'cta'))
 q.sort((a,b)=>b.v-a.v||b.perfect-a.perfect||b.combo-a.combo)
 const a=q.at(-2),b=q.at(-1),tie=a.v===b.v&&a.perfect===b.perfect&&a.combo===b.combo
 if(!tie)game.players=game.players.filter(x=>x!==b.p)
 if(game.players.length===1)return show(g,'Joueur '+q[0].p+' gagne',line(),()=>btn('Revanche',start,'cta'))
 show(g,tie?'Égalité · Prolongation':'Joueur '+b.p+' éliminé',line(),()=>btn('Manche suivante · J'+game.players[0],()=>{game.results=[];game.turn=0;game.round++;return launch(next())},'cta'))
}
function result(g,won){
 const value=grade(g,true),again=()=>btn('Rejouer',start,'cta')
 if(cfg.crowd)Music.crowd(!won||value<40?'boo':value>84?'cheer':'applause',.45*cfg.crowd/100)
 if(id===3)return battle(g)
 if(id===6){
  game.total+=g.score;game.coins41+=g.coins41||0
  if(won){game.lives=Math.min(8,g.lives+2);game.round++;session=null;return launch(next())}
  const xp=gift(Math.min(500,game.round*22))
  return show(g,'Fin de série',game.round+' manches terminées · '+num(game.total)+' points cumulés · +'+game.coins41+' médiators sur la série',again,'',xp,board(game.total))
 }
 if(id===7){
  if(!won||value<game.target)return show(g,'Mise perdue','Objectif '+game.target+'/100 · '+game.money+' XP laissés sur scène.',again)
  game.money=game.money?game.money*2:30
  const max=game.target===95
  const take=()=>{const record=board(game.money);const xp=gift(game.money);game.money=0;show(g,'Gain encaissé','Tes XP sont enregistrés dans la loge.',again,'',xp,record)}
  if(max)return take()
  return show(g,'Mise de '+game.money+' XP','Encaisse ton gain ou vise '+(game.target+5)+'/100 pour '+game.money*2+' XP. Quitter abandonne la mise.',()=>btn('Encaisser',take,'cta'),()=>btn('Doubler',()=>{game.target+=5;game.round++;return launch(next())}))
 }
 const full=[2,4,5].includes(id),award=full?Career.earn(g,won):null
 let xp=full?award.xp:gift(Math.round(value*(id===1?.65:.35)))
 const record=board(id===5?g.best:full?value:g.score)
 if(id===2){
  if(!game.round&&value>=90)return show(g,'Le public en redemande','Rappel débloqué · Un titre surprise et 100 XP en jeu.',()=>btn('Jouer le rappel',()=>{game.round++;return launch(next())},'cta'),'',xp,record)
  if(game.round&&value>=80)xp+=gift(100)
  return show(g,game.round&&value>=80?'Rappel réussi':'Rideau',game.round?'Objectif du rappel · 80/100':'Vise 90/100 pour le rappel.',again,'',xp,record)
 }
 if(id===4){
  const c=contracts[bounty],[x,y]=c[4](g),pass=x>=y
  if(pass&&!own.includes(bounty)){own.push(bounty);save('seals40',own);cfg.seal40=bounty;saveCfg();xp+=gift(60)}
  return show(g,pass?'Prime remportée':'Contrat manqué',c[1]+' · '+x+'/'+y+(pass?' · Signature débloquée · '+c[0]:''),again,'',xp,record)
 }
 return show(g,id===5?'Série de '+g.best:id===1?'Dix titres, un concert':'Temps écoulé',id===5?'Ta plus longue série de frappes parfaites.':id===1?'Concert terminé · 10 extraits':'Blitz · '+fmt(g.to-g.from)+' sur scène',again,'',xp,record)
}
return {hub,hint,setup,start,config,slice,peak,bind,frame,penalty,mission,result,pure:()=>id===5,restore:()=>resume()}
})()
window.overdriveStart=()=>home(8)
