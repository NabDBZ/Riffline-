// Offline setlists and routes. The active challenge never writes over the
// global difficulty, house, calibration or character slots.
window.Face52=(()=>{
'use strict'
const en=()=>Lang.english(),t=(fr,english)=>en()?english:fr
const modes=[
 ['live','Showtime','La scène change au fil du concert. Vise 300 notes de suite.','The venue evolves with the song. Chain 300 notes.',2,'fire'],
 ['battle','Battle of the Bands','Prends la foule au groupe adverse. Gagne plus de phrases que lui.','Win the crowd. Take more phrases than the other band.',0,'bolt'],
 ['ghost','Ghost Rival','Bats ton meilleur concert à réglages égaux. La première prise crée ton rival.','Outplay your best take on this chart. Your first run records your rival.',7,'time'],
 ['coop','Double Trouble','Deux guitares, une scène. J1 joue le lead, J2 la basse.','Two guitars share one stage. P1 plays lead and P2 plays bass.',4,'shield'],
 ['frontman','Frontman','Vise les syllabes et les accents de la voix.','Follow the vocal phrases and their accents.',6,'sound'],
 ['groove','Groove Machine','Prends la batterie. Suis grosse caisse, caisse claire et cymbales.','Take the kit and follow the kick, snare and cymbals.',8,'disc'],
 ['memory','Memory Jam','Observe les couleurs du rival puis rejoue-les au passage des repères.','Watch the rival, then play the same colours on the markers.',10,'star'],
 ['chaos','Chaos Tour','Trois manches. Accepte un handicap pour augmenter tes gains.','Three rounds. Take a handicap to raise the stakes.',1,'bolt'],
 ['world','World Tour','Pars du garage et remplis les stades. Chaque concert débloque une date.','From garage to packed arenas. Win each show to unlock the next stop.',3,'star'],
 ['radio','Endless Radio','Des extraits enchaînés sans menu. Le niveau monte tous les trois titres.','Play continuous excerpts. Difficulty rises every three tracks.',9,'disc'],
 ['life','One Life','Une faute et le rideau tombe. Termine le morceau pour gagner une aura.','One mistake ends the show. Finish a song to unlock an aura.',11,'heart'],
 ['rogue','Survie 2.0','Dix duels, chemins à embranchements, reliques et synergies.','Ten duels, branching paths, relics and synergies.',5,'shield']
]
const key='riffline.face52',state={show:0,global:false,risk:1,pet:-1,celebration:0,...read(key,{})}
const saveState=()=>save(key,state)
function useHall(){
 if(!state.global)return
 state.global=false
 saveState()
}
let which=0,backPanel,series=null
const keyOf=i=>i===8?'tour':i===11?'arena':modes[i][0]
function collection(back){home('coop');if(back)onBack=back}
function career(){open(8)}
function hub(at=which){
 series=null
 home(at>=12?['room52','records52','effects52','guide52'][at-12]:keyOf(at))
}
const item=()=>modes[which],id=()=>mode==='face52'?item()[0]:''
const title52=()=>id()==='rogue'?t('Survie 2.0','Survival 2.0'):item()[1]
const venue=()=>state.shows?.[item()[0]]??item()[4]
const venues=()=>Show52.venues
const cta=(label,fn)=>btn(label,fn,'cta')
const stamp=n=>String(n).padStart(2,'0')
function page52(p,back,restore){
 mode='face52';clear('face52'+p,back);backPanel=restore
}
const restore=()=>backPanel?backPanel():hub()
function strip(head,sub,extra=''){
 return '<div class="head52"><div><small>RIFFLINE &nbsp; / &nbsp; '+sub+'</small><h2>'+head+'</h2></div>'+extra+'</div>'
}
function open(i){
 mode='face52';which=i;series=null
 if(id()==='rogue')return Arena.hub(0,()=>hub(11))
 if(id()==='world')return tour()
 setup()
}
function booth(done,at=0,local=false){
 page52('Scene',done,()=>booth(done,at,local))
 const selectedStage=local?venue():state.show
 const v=venues()[selectedStage]
 const change=(field,n,offset=0)=>d=>{
  if(local&&field==='show'){
   state.shows??={};state.shows[id()]=wrap(selectedStage+d,n)
  }else state[field]=wrap(state[field]+d+offset,n)-offset
  saveState();booth(done,focus,local)
 }
 const title=(arr,n)=>arr[n]?.[en()?'en':'fr']||t('Aucun','Off')
 const choices=choice(t('Scène','Venue'),v.name,change('show',venues().length))+
 (local?'':choice(t('En arcade','Arcade shows'),state.global?t('Scène choisie','This venue'):t('Régie','Stage control'),()=>{state.global=!state.global;saveState();booth(done,focus)}))+
 choice(t('Compagnon','Companion'),title(Show52.pets,state.pet),change('pet',Show52.pets.length+1,1))+
 choice(t('Célébration','Celebration'),title(Show52.celebrations,state.celebration),change('celebration',Show52.celebrations.length+1,1))+
 (window.Legends52?.data.flawless?choice(t('Aura de diamant','Diamond aura'),state.diamond===false?t('Non','Off'):t('Oui','On'),()=>{state.diamond=state.diamond===false;saveState();booth(done,focus,local)}):'')+
 cta(t('Terminé','Done'),done)
 shell('<section class="split52"><div>'+strip(v.name,'SHOWTIME  /  '+stamp(selectedStage+1)+' · 12')+'<canvas id="stage52" width="800" height="450"></canvas><p>'+v[en()?'en':'fr']+'</p></div><div class="stack box52">'+choices+'</div></section>',at)
 Show52.preview($('stage52'),selectedStage,.64)
}
const stops=['Garage','Café','Métro','Club','Théâtre','Festival','Arène','Stade']
const stopName=i=>t(stops[i],['Garage','Café','Subway','Club','Theatre','Festival','Arena','Stadium'][i])
const tourScenes=[10,11,0,1,10,4,8,7]
const tourTips=[
 ['Accroche tes premiers fans avec 5 notes de suite.','Win over your first fans with a 5-note streak.'],
 ['Joue au moins une note parfaite sur quatre.','Hit a quarter of the chart perfectly.'],
 ['Attrape 60 % des accents.','Catch 60% of the accents.'],
 ['Fais danser la salle avec un combo de 15.','Get the floor moving with a streak of 15.'],
 ['Garde 65 % des notes tenues jusqu’au bout.','Finish 65% of sustains.'],
 ['Vise 50 % de notes parfaites.','Get 50% perfect hits.'],
 ['Réussis 80 % des accents.','Catch 80% of the accents.'],
 ['Termine la tournée avec un combo de 30.','Close the tour with a streak of 30.']
]
function goal(g){
 const at=g.world52,all=g.notes.length
 let [key,need,label]=[
  ['best',5,'Combo'],['perfect',all*.25,t('Parfaites','Perfect')],['accentHits',g.notes.filter(n=>n.accent).length*.6,t('Accents','Accents')],
  ['best',15,'Combo'],['kept',g.notes.filter(n=>n.hold).length*.65,t('Tenues','Holds')],['perfect',all*.5,t('Parfaites','Perfect')],
  ['accentHits',g.notes.filter(n=>n.accent).length*.8,t('Accents','Accents')],['best',30,'Combo']
 ][at]
 if(!need){key='hits';label=t('Notes','Hits');need=all*(.52+.046*at)}
 g.target52={key,label,need:Math.min(all,Math.ceil(need))}
}
function showGoal(g){
 const q=g.target52
 return q.label+' '+g[q.key]+'/'+q.need
}
function tour(){
 const index=Math.min(7,Legends52.data.world)
 page52('Tour',()=>home('tour'),tour)
 const cells=stops.map((s,i)=>{
  const html='<canvas width="360" height="202" data-tour52="'+i+'"></canvas><span>'+stamp(i+1)+'</span><b>'+stopName(i)+' · '+(i<Legends52.data.world?'★ '+(Legends52.data.tour?.[i]?.grade||'✓'):(48+5*i)+'/100')+'</b>'
  return i<=index?btn(html,()=>{series={at:i};setup()},'poster52'):'<div class="poster52 locked52">'+html+'</div>'
 }).join('')
 shell('<section class="portal52 tour52">'+strip('World Tour',t('Carrière','Career'),' <p>'+(Legends52.data.world===8?t('Tournée terminée · améliore tes records.','Tour complete · beat your records.'):t('Atteins la note et réussis la mission du lieu.','Reach the grade and complete the venue goal.'))+'</p>')+'<div class="grid52">'+cells+'</div><div class="nav52 tourNav52">'+btn(icon('bolt')+t('Sprint · 4 dates, une vie','Sprint · 4 shows, one life'),()=>{mode='tour';lobby()})+btn(icon('time')+t('Palmarès','Records'),()=>Legends52.open(tour))+'</div></section>',index)
 for(const c of ui.querySelectorAll('[data-tour52]'))Tour52.preview(c,+c.dataset.tour52)
}
const modifiers=[['Miroir','Mirror'],['Piste rapide','Fast lane'],['Précision','Precision'],['Accents serrés','Tight accents']]
const modName=n=>modifiers[n][+en()]
const randomSong=(exclude=[])=>{
 const lib=songs(),pool=lib.filter(x=>!exclude.includes(x.id))
 const list=pool.length?pool:lib.filter(x=>x.id!==chosen()?.id)
 return list[Math.floor(Math.random()*list.length)]||chosen()
}
function config(){
 const k=id()
 return {...cfg,role:k==='frontman'||k==='coop'?0:k==='groove'?1:cfg.role,
 diff:k==='radio'?Math.min(2,cfg.diff+Math.floor((series?.at||0)/3)):cfg.diff}
}
function setup(at){
 Music.stop();session=null
 const k=item()[0]
 if(k==='chaos'&&!series)series={at:0,score:0,mods:[0,1,2,3].map(n=>[Math.random(),n]).sort((a,b)=>a[0]-b[0]).map(x=>x[1])}
 if(k==='world'&&!series)return tour()
 if(k==='radio'&&!series)series={at:0,score:0,done:[]}
 page52('Setup',k==='world'?tour:()=>hub(),()=>setup(at))
 const song=chosen(),v=k==='world'?tourScenes[series.at]:venue()
 const track=btn(cover(song)+'<span><b>'+safe(song.title)+'</b><small>'+safe(song.artist)+' · '+song.bpm+' BPM</small></span>'+icon('next'),()=>Shelf.open(i=>{selected=i;section=0;setup(0)},()=>setup(0)),'pick selected song52',Audition.tag(song))
 function change(field,arr,label){
  return choice(label,arr[cfg[field]],d=>{cfg[field]=wrap(cfg[field]+d,arr.length);saveCfg();setup(focus)})
 }
 const risk=k==='chaos'?choice(modName(series.mods[series.at]),state.risk?t('Gains × 1,5','Picks × 1.5'):t('Sans risque','No risk'),()=>{state.risk=+!state.risk;saveState();setup(focus)}):''
 const settings=risk+(!['frontman','groove','coop'].includes(k)?change('role',roles,t('Rôle','Role')):'')+change('diff',levels,t('Niveau','Level'))+
 choice(t('Jeu','Input'),cfg.strum?t('Médiator','Strum'):t('Touches','Tap'),()=>{cfg.strum=!cfg.strum;saveCfg();setup(focus)})+
 (k==='world'?'':btn(icon('gear')+venues()[v].name,()=>{const before=focus;booth(()=>setup(before),0,true)}))
 const label=k==='world'?stopName(series.at)+' · '+(48+series.at*5)+'/100':k==='chaos'?t('Manche ','Round ')+(series.at+1)+'/3':t('Jouer','Play')
 const go=cta(icon('play')+label,()=>launch(song))
 const tips={chaos:k==='chaos'?t(...[
 ['Les couleurs sont inversées sur la piste.','The order of the colours is reversed.'],
 ['La piste défile plus vite. La musique garde son tempo.','The notes approach faster. The music stays at its original tempo.'],
 ['La fenêtre de frappe est réduite de 27 %.','The timing window shrinks by 27%.'],
 ['Les accents exigent 28 % de précision en plus.','The timing window on accents shrinks by 28%.']
 ][series.mods[series.at]]):'',radio:t('42 s par titre · 50/100 pour continuer. Pause pour arrêter la série.','42 s per song · 50/100 to continue. Pause to end the set.'),world:k==='world'?t(...tourTips[series.at])+([2,4,6].includes(series.at)?t(' Sans ces gestes, vise les notes indiquées.','If absent, play the displayed hit target.'):''):'',frontman:t('Sans repère vocal, suis la mélodie principale.','Without vocal markers, follow the melody.'),groove:t('Vert · grosse caisse. Rouge · caisse claire. Jaune · charleston.','Green · kick. Red · snare. Yellow · hi-hat.'),coop:t('J2 · H J K L ; ou deuxième guitare, même réglage de jeu. Visez 50 % chacun.','P2 · H J K L ; or a second guitar, same input mode. Each player needs 50%.'),life:t('Les notes facultatives sont sans pénalité.','Optional notes carry no penalty.'),ghost:Legends52.target(song,config()),battle:t('Remporte chaque manche en dépassant le taux de réussite adverse.','Beat the rival hit rate in each round.'),memory:t('En réponse, suis les pulsations blanches.','Follow the white pulses during your turn.')}
 shell('<section class="split52"><div>'+strip(title52(),t('Modes de jeu','Game modes'))+'<canvas id="stage52" width="800" height="425"></canvas><p>'+item()[en()?3:2]+'</p><strong>'+(tips[k]||'')+'</strong></div><div class="box52 stack">'+track+settings+go+'</div></section>',at??actions.length-1,'<span class="hint">'+dot(2)+dot(3)+' '+t('Régler','Adjust')+'</span><span class="hint"><span class="key">Start</span> '+t('Jouer','Play')+'</span>')
 if(k==='world')Tour52.preview($('stage52'),series.at)
 else Show52.preview($('stage52'),v)
}
function prep(g){
 const k=g.kind52=id()
 g.show52=k?(k==='world'?tourScenes[series.at]:k==='radio'?(venue()+series.at)%12:venue()):mode==='arcade'&&state.global?state.show:-1
 if(k==='world')g.world52=series.at
 g.pet52=state.pet;g.celebration52=state.celebration
 g.diamond52=!!window.Legends52?.data.flawless&&state.diamond!==false
 if(k==='radio'){
  const span=Math.min(g.to,42),mid=g.song.drops?.find(x=>typeof x==='number'&&x>12)||g.notes[Math.floor(g.notes.length*.4)].t
  const from=clamp(mid-7,0,g.to-span)
  const slice=g.notes.filter(n=>n.t>=from&&n.t<from+span-.15)
  if(slice.length){
   g.notes.splice(0,g.notes.length,...slice);g.from=from;g.to=from+span
   for(const n of g.notes)n.hold=Math.max(0,Math.min(n.hold,g.to-n.t-.06))
  }
 }
 if(k==='chaos'&&state.risk){
  g.chaos=series.mods[series.at]
  if(g.chaos===0)for(const n of g.notes){
   n.l=g.diff+2-n.l
   if(n.lanes){n.lanes=n.lanes.map(l=>2+g.diff-l).reverse();n.l=n.lanes.at(-1)}
  }
  if(g.chaos===1)g.travel*=.72
  if(g.chaos===2)g.window*=.73
  if(g.chaos===3)for(const n of g.notes)if(n.accent)n.tight52=true
 }
 Partner52.arrange(g)
}
function mission(g){
 const k=g.kind52
 if(k==='life')return '♥  ONE LIFE'
 if(k==='world')return stopName(g.world52)+'  ·  '+(48+g.world52*5)+'/100  ·  '+showGoal(g)
 if(k==='radio')return 'RADIO  /  '+stamp(series.at+1)+'     '+num(series.score+g.score)
 if(k==='chaos')return 'CHAOS   '+(series.at+1)+'/3  ·  '+(g.chaos!=null?modName(g.chaos)+' ×1.5':t('Sans risque','No risk'))
 return Partner52.mission(g)||venues()[g.show52]?.name||title52()
}
function win(g,finished){
 if(!finished)return false
 const k=g.kind52
 if(k==='life')return !g.mistakes&&!g.dropped
 if(k==='world')return grade(g,true)>=48+g.world52*5&&g[g.target52.key]>=g.target52.need
 return Partner52.win(g)??grade(g,true)>=50
}
function stopRadio(){
 const {at,score}=series
 Music.stop();session=null
 function recap(){
  page52('Radio',()=>hub(),recap)
  shell('<section class="split52"><div>'+strip('Endless Radio',t('FIN D’ANTENNE','OFF AIR'))+
   '<canvas id="stage52" width="800" height="425"></canvas></div><div class="box52 stack">'+
   '<h3>'+num(score)+' PTS</h3><p>'+at+' '+t('extraits réussis','excerpts cleared')+' · '+t('Record','Best')+' '+num(state.radioBest||0)+'</p>'+
   cta(t('Nouvelle série','New set'),()=>open(9))+btn(t('Palmarès','Records'),()=>Legends52.open(recap))+btn(t('Accueil','Home'),()=>hub())+'</div></section>')
  Show52.preview($('stage52'),(venue()+Math.max(0,at-1))%12)
 }
 recap()
}
function result(g,won){
 const k=g.kind52,q=grade(g,true)
 if(k==='radio'&&won){
  Career.earn(g,won)
  series.at++;series.score+=g.score;series.done.push(g.song.id)
  if(series.score>(state.radioBest||0)){state.radioBest=series.score;saveState()}
  if(series.done.length>=songs().length)series.done=[g.song.id]
  const s=randomSong(series.done);selected=songs().indexOf(s)
  return launch(s)
 }
 if(k==='world'&&won)Legends52.advance(g.world52+1,g)
 if(k==='chaos'||k==='radio')series.score+=g.score
 const total=series?.score??g.score
 const award=g.idx<g.notes.length?{xp:0}:Career.earn(g,won)
 const next=k==='chaos'&&won&&series.at<2?()=>{series.at++;selected=songs().indexOf(randomSong([g.song.id]));setup()}:k==='world'?tour:()=>{series=null;setup()}
 const heading=k==='chaos'&&won&&series.at<2?t('Manche suivante','Next round'):k==='world'?'World Tour':t('Autre titre','Change song')
 function show(){
  page52('Result',()=>hub(),show)
  const photo=Legends52.cover(g)
  const recap52=k==='radio'?series.at+' '+t('extraits réussis','excerpts cleared'):g.target52?showGoal(g)+' · '+stopName(g.world52)+' '+(48+g.world52*5)+'/100':Partner52.summary(g)||g.hits+' / '+g.notes.length+' notes'
  const buttons=cta(heading,next)+btn(t('Rejouer','Retry'),()=>{if(k==='chaos'||k==='radio')series.score-=g.score;launch(g.song)})+btn(t('Palmarès','Records'),()=>Legends52.open(show))+btn(t('Accueil','Home'),()=>hub())
  shell('<section class="split52 result52">'+photo+'<div class="box52 stack">'+strip(won?t('Triomphe','Victory'):t('Rideau','Curtain'),title52())+'<div class="spread"><h3>'+num(total)+' PTS</h3><b>'+q+'/100</b></div><p>'+recap52+' · '+g.best+' combo '+Shop.payout(g)+'</p><p>+'+award.xp+' XP</p>'+buttons+'</div></section>')
 }
 show()
}
return {t,id,hub,goal,collection,career,state,saveState,useHall,stopRadio,open,setup,booth,modes,keyOf,config,prep,mission,win,result,restore,page52,strip}
})()
