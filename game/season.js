// Port-Cassette. The story, score targets and reward schedule use separate IDs.
// One transaction unlocks every crossed tier and saves the best stars for the concert.
window.Season=(()=>{
'use strict'
const prizes=['c42',100,'g49','hat-37','s10','shoes-37','jacket-37','c44',150,'g50','g51','s11',200,'c45','hat-38','g52','shoes-38',250,'jacket-38','g53','s12','g54',400,'c43']
const shows=[
 ['Briser le silence','hits',35,'Le combiné grésille. Fais passer les premières notes dans le réseau du quai.'],
 ['La ligne rouge','streak',6,'Nacre raccorde les amplis. Tiens la cadence pour rétablir le courant.'],
 ['Au bout du câble','accent',40,'Marque les temps forts. Chaque accent fait descendre la nacelle.'],
 ['Pixels à la mer','perfect',18,'Bitume cale son métronome sur ta guitare. Vise le centre de la ligne.'],
 ['Sous pression','hold',40,'Stabilise le signal en tenant les notes jusqu’au bout des traînées.'],
 ['Le grand relais','hits',60,'Les postes du récif captent ton morceau. Garde le signal jusqu’au phare.'],
 ['Plein faisceau','streak',12,'Vigie te cherche dans le noir. Enchaîne les notes pour guider sa lampe.'],
 ['Verre en fusion','accent',60,'Frappe les accents pour refermer la faille dans la digue.'],
 ['Toutes les voix','grade',65,'Le port entier attend ton dernier accord. Tiens le rythme et évite les coups à vide.']
]
const {chapters,ending}=Prologue,shop=Shop.closet,readState=Shop.season.read
const tier=s=>Math.min(prizes.length,Math.floor(s.xp/100)),num2=n=>String(n).padStart(2,'0')
const next=s=>{let i=0;while(i<shows.length&&s.stars[i])i++;return i}
const stars=n=>'<span class="tStars">'+('★'.repeat(n||0))+'<i>'+('☆'.repeat(3-(n||0)))+'</i></span>'
const ctrl=(label,fn,primary=false)=>btn(label+'<b>↗</b>',fn,'tBtn'+(primary?' bright':''))
const goHome=()=>home(10),chapter=()=>Math.floor(show/3)
let show=0,leaf=0,pos=0,resume
function goto(p,backTo,restore){
 if(p!=='Pass')returning=()=>hub(1)
 mode='season';resume=restore;clear('season'+p,backTo)
}
function persist(s,points,g){
 const old=tier(s)
 s.xp=Math.min(2400,s.xp+points)
 const loot=prizes.slice(old,tier(s))
 if(!Shop.season.write(s,loot))return false
 if(loot.length)Alerts.send('Passe · À récupérer',loot.map(prizeName),true)
 if(g){g.tideXP=s.xp-g.tideFrom;g.tideLoot=loot}
 return true
}
function headline(){
 const s=readState(),i=next(s),level=tier(s)
 return {seen:s.seen,done:i===shows.length,total:shows.length,completed:i,
   title:shows[i]?.[0],level,tiers:prizes.length,progress:level===prizes.length?100:s.xp%100}
}
function spotlight(){
 const s=headline(),index=Math.min(s.level,s.tiers-1),p=prizes[index]
 const title=s.level===s.tiers?'Passe complet':'Palier '+num2(index+1)+' · Encore '+(100-s.progress)+' XP'
 return '<div class="fsPrize" style="--tint:'+(shop.get(p)?.color||'#ffdf42')+'"><div class="tShowcase">'+showPrize(p,true)+'</div><div class="fsPrizeInfo"><small>'+title+'</small><strong>'+prizeName(p)+'</strong><span><i style="width:'+s.progress+'%"></i></span></div></div>'
}
let direct=false
function continueShow(){
 const s=readState()
 if(!s.seen)return open()
 run=null;session=null;mode='season';Music.stop()
 show=Math.min(shows.length-1,next(s))
 if(next(s)===shows.length)return journal(show)
 direct=true
 setup()
}
function open(){
 run=null;session=null;mode='season';Music.stop()
 const s=readState();show=Math.min(8,next(s))
 if(!s.seen)return movie()
 hub()
}
function movie(){
 let ended=false
 const leave=()=>{
  if(ended||page!=='seasonMovie')return
  ended=true;Prologue.stop()
  const s=readState(),first=!s.seen
  if(first){s.seen=true;if(!persist(s,100))return goHome()}
  hub(first?0:3)
  if(first)toast('Pogo à récupérer dans le passe  ·  Palier 01')
 }
 goto('Movie',leave,movie)
 mount('<div class="tFilm"><canvas id="s1Film" width="1600" height="900"></canvas>'+btn(dot(0)+' Passer   ↵',leave,'skip43')+'</div>')
 Prologue.play($('s1Film'),leave)
}
function progress(s){
 const n=tier(s)
 return '<div class="tLevel"><div class="spread"><small>Passe  /  '+num2(n)+' sur 24</small><strong>'+(n===24?'Complet':s.xp%100+' / 100 XP')+'</strong></div><div class="tLine"><i style="width:'+(n===24?100:s.xp%100)+'%"></i></div></div>'
}
function hub(at=0){
 direct=false
 session=null;run=null
 const s=readState(),i=next(s),done=i===9
 show=Math.min(8,i)
 goto('Hub',goHome,()=>hub(at))
 const route=chapters.map((ch,k)=>'<div class="'+(k===chapter()?'here':k<chapter()?'done':'')+'"><small>Acte 0'+(1+k)+'</small><h3>'+ch.name+'</h3>'+[0,1,2].map(j=>'<i class="'+(s.stars[3*k+j]?'lit':'')+'"></i>').join('')+'</div>').join('')
 const items=ctrl(done?'Rejouer un concert':(!i?'Jouer · ':'Continuer · ')+shows[i][0],()=>done?journal(8):setup(),true)+ctrl('Passe de saison',()=>pass())+ctrl('Journal de bord · '+i+'/9',()=>journal(show))+ctrl('Revoir le prologue',movie)+ctrl('La Loge',()=>Locker.open(()=>hub(4)))
 shell('<section class="tHub"><div class="tHero"><small class="tTag">Saison 01  /  Port-Cassette</small><h1>La marée<br><em>muette</em></h1>'+progress(s)+'<div class="tActions">'+items+'</div></div><aside class="tRoute">'+route+'</aside></section>',at)
}
function journal(i=show){
 direct=false
 const s=readState(),lim=next(s)
 show=Math.min(8,i,lim)
 goto('Journal',()=>hub(2),()=>journal(show))
 let list=''
 for(const [k,c] of chapters.entries()){
  list+='<small>0'+(k+1)+' / '+c.name+'</small>'
  for(let j=k*3;j<k*3+3;j++){
   const text='<i>'+num2(j+1)+'</i><strong>'+shows[j][0]+'</strong>'+stars(s.stars[j])
   list+=j<=lim?btn(text,()=>{show=j;setup()},'tSong'):'<div class="tSong locked">'+text+'</div>'
  }
 }
 shell('<div class="tJournal"><div class="tBook"><h2>Journal de bord</h2>'+list+'</div><div id="tLog"></div></div>',show)
 Worlds.refresh()
}
function log(i){
 show=i
 const s=readState(),k=Math.floor(i/3),c=chapters[k],won=s.stars[k*3+2]
 const el=$('tLog')
 if(!el)return
 if(el.dataset.chapter!==String(k)){
  el.dataset.chapter=k
  el.innerHTML='<div class="tShot">'+Worlds.markup(k+10,true)+'</div><h3>'+c.name+'</h3><p>'+c.text+'</p>'+(won?'<p>'+c.after+'</p>':'')+(won&&k===2?'<p class="tEnd">'+ending+'</p>':'')+'<small id="tBest"></small>'
  Worlds.refresh()
 }
 $('tBest').textContent=s.tracks[i]?'Record  ·  '+s.tracks[i].score+'/100  ·  '+s.tracks[i].title:'À jouer  ·  '+shows[i][0]
}
const terms={hits:'Notes',hold:'Tenues',accent:'Accents',perfect:'Parfaites',grade:'Performance',streak:'Série'}
function target(g){
 let [,kind,goal]=shows[show]
 const total=g.notes.length
 let pool=kind==='accent'?g.notes.filter(n=>n.accent).length:kind==='hold'?g.notes.filter(n=>n.hold).length:total
 // Extremely short clips or a chart with no sustains never require nonexistent notes.
 if(!pool){pool=total;kind='hits';goal=45}
 const need=kind==='streak'?Math.min(goal,total):kind==='grade'?goal:Math.ceil(pool*goal/100)
 return {kind,need,pool,id:show}
}
function measure(g){
 const kind=g.tide.kind
 return kind==='accent'?g.accentHits:kind==='hold'?g.kept:kind==='streak'?g.best:kind==='perfect'?g.perfect:kind==='grade'?grade(g,true):g.hits
}
function mission(g){
 const m=g.tide,v=measure(g)
 return terms[m.kind]+'  '+v+'   ·   Cible  '+m.need+(v>=m.need?' ✓':'')
}
function objective(i){
 const [,k,n]=shows[i]
 return ({hits:'Réussis '+n+' % des notes',accent:'Joue '+n+' % des accents',perfect:'Obtiens '+n+' % de notes parfaites',streak:'Fais une série de '+n+' notes',hold:'Termine '+n+' % des tenues',grade:'Atteins '+n+'/100 en performance'})[k]
}
function bind(g){g.house=26+chapter();g.tide=target(g)}
function start(){if(page!=='seasonSetup')return;run=null;return launch(chosen())}
function setup(at=6){
 session=null
 goto('Setup',direct?goHome:()=>journal(show),()=>setup(at))
 const c=chapters[chapter()],song=chosen(),s=readState()
 const change=(k,d,n)=>{cfg[k]=wrap(cfg[k]+d,n);saveCfg();setup(focus)}
 const draw=()=>{const tracks=songs(),pool=tracks.map((v,i)=>i).filter(i=>i!==selected&&!s.tracks.some(x=>x?.title===tracks[i].title));selected=pool.length?pool[Math.floor(Math.random()*pool.length)]:wrap(selected+1,tracks.length);setup(1)}
 const pick=btn(cover(song)+'<div><small>Bibliothèque  /  Changer</small><h3>'+safe(song.title)+'</h3>'+safe(song.artist)+'</div>'+icon('next'),()=>Shelf.open(i=>{selected=i;section=0;setup()},()=>setup(0)),'pick tPick',Audition.tag(song))
 const settings=pick+'<div class="tPair">'+ctrl('Tirage surprise',draw)+ctrl('Importer',()=>$('import').click())+'</div>'+choice('Difficulté',levels[cfg.diff],d=>change('diff',d,3))+choice('Rôle',roles[cfg.role],d=>change('role',d,3))+choice('Jeu',cfg.strum?'Avec médiator':'Touches seules',()=>{cfg.strum=!cfg.strum;saveCfg();setup(5)})+ctrl('Lancer le concert',start,true)
 const alt=['hold','accent'].includes(shows[show][1])?' Sans ces notes, vise 45 % de réussite.':''
 shell('<div class="tTwo"><div class="tMission"><small class="tTag">Concert '+num2(show+1)+' / 09   ·   '+c.name+'</small><h2>'+shows[show][0]+'</h2><div class="tShot">'+Worlds.markup(chapter()+10,true)+'</div><p>'+(show%3===0?c.text:shows[show][3])+'</p><h3>'+objective(show)+'</h3><p>Termine le titre avec au moins 25 % des notes.'+alt+'</p><small class="tThreshold">★★  80/100  ·  ★★★  95/100</small></div><div class="tActions">'+settings+'</div></div>',at,'<span class="hint">'+dot(4)+' Extrait</span><span class="hint"><span class="key">Start</span> Jouer</span>')
}
function earn(g,won){
 const s=readState()
 if(!s.seen||g.tideAwarded||['practice','tutorial'].includes(mode)||g.idx<g.notes.length||!g.notes.length||g.hits/g.notes.length<.25)return
 const quality=grade(g,true),m=g.tide
 g.tideFrom=s.xp
 let xp=Math.round((75+.85*quality)*clamp((g.to-g.from)/90,.15,1))
 if(m&&won&&m.id<=next(s)&&measure(g)>=m.need){
  const i=m.id,old=s.stars[i]||0,n=1+Number(quality>=80)+Number(quality>=95)
  if(!old&&g.song.authored)xp=Math.round(75+.85*quality)
  xp+=(!old?70:0)+10*Math.max(0,n-old)
  s.stars[i]=Math.max(n,old)
  if(!s.tracks[i]||s.tracks[i].score<quality)s.tracks[i]={score:quality,title:g.song.title}
  g.tideStars=n
 }
 g.tideAwarded=true
 if(!persist(s,xp,g)){g.tideStars=0;g.tideError=true}
}
function companion(){
 const cv=$('s1Courier')
 if(!cv?.getContext)return
 const c=cv.getContext('2d')
 let last=-100
 function frame(ms){
  if(!cv.isConnected)return
  if(ms-last>32){
   last=ms
   c.clearRect(0,0,400,400)
   Prologue.mascot(c,200,200,390,ms/1000)
  }
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)requestAnimationFrame(frame)
 }
 frame(performance.now())
}
function result(g){
 direct=false
 const i=g.tide.id,k=Math.floor(i/3),yes=!!g.tideStars,end=i%3===2,s=readState(),ch=chapters[k]
 goto('Result',()=>hub(),()=>result(g))
 const loot=(g.tideLoot||[]).map((v,j)=>'<div class="tDrop" style="--loot:'+(shop.get(v)?.color||'#ffb849')+';--d:'+j+'"><div>'+showPrize(v,false)+'</div><b>'+prizeName(v)+'</b></div>').join('')
 const titleText=g.tideError?'Sauvegarde impossible':yes?(i===8?'Le port chante !':end?'Acte terminé':'Signal reçu !'):'Signal trop faible'
 const note=g.tideError?'Libère de l’espace avant de réessayer. Le passe n’a pas avancé.':yes?(end?ch.after:shows[i+1][3]):'Termine le morceau, joue au moins 25 % des notes et atteins l’objectif du concert.'
 const more=()=>{show=i+1;setup()}
 const actions=(yes&&i<8?ctrl('Concert suivant',more,true):ctrl(yes?'Journal de bord':'Réessayer',()=>yes?journal(i):setup(),true))+ctrl('Voir le passe',()=>pass(undefined,()=>result(g)))+ctrl('Retour au port',()=>hub())
 shell('<div class="tTwo"><div class="tDebrief"><div class="tCourier"><canvas id="s1Courier" width="400" height="400"></canvas><span>'+(yes?['Colis livré !','Livraison en rythme !','Même pas mouillé !'][i%3]:'On reprend au début ?')+'</span></div><small class="tTag">'+ch.name+'  /  '+num2(i+1)+'</small><h2>'+titleText+'</h2>'+stars(g.tideStars)+'<p>'+note+'</p>'+(yes&&i===8?'<p class="tEnd">'+ending+'</p>':'')+'<h3>'+mission(g)+'</h3><p>'+safe(g.song.title)+' · '+grade(g,true)+'/100 · Série '+g.best+' · '+num(g.score)+' pts</p><small>Carrière  +'+(g.careerBonus?.xp||0)+' XP  ·  '+g.hits+' / '+g.notes.length+' notes</small></div><div class="tActions"><h3>+'+(g.tideXP||0)+' XP de saison  ·  +'+((g.coins41||0)+(g.tideLoot||[]).reduce((a,p)=>a+(typeof p==='number'?p:0),0))+' médiators</h3>'+progress(s)+'<div class="tLoot">'+loot+'</div>'+actions+'</div></div>')
 companion()
}
const prizeName=p=>typeof p==='number'?p+' médiators':shop.get(p).name
const coin=n=>'<div class="tCoin"><svg viewBox="0 0 80 86"><path d="M7 21Q8 7 40 7T73 21Q69 51 40 79Q11 52 7 21Z" fill="#da792d" stroke="#61341e" stroke-width="5"/><path d="M7 17Q8 3 40 3T73 17Q69 47 40 75Q11 48 7 17Z" fill="#ffc339" stroke="#ffe786" stroke-width="4"/><path d="M42 15L23 38H38L32 57L55 30H41L53 15Z" fill="#ad470b"/></svg><b>× '+n+'</b></div>'
const showPrize=(p,live)=>typeof p==='number'?coin(p):shop.sprite(shop.get(p),live,{...Rack.base,...Rack.standard})
let returning=()=>hub(1),painting=false
function collect(n){
 const picks=Shop.season.pending().filter(i=>n==null||n===i)
 if(!picks.length)return false
 if(!Shop.season.claim(picks,prizes))return false
 Alerts.send('Récompenses reçues',picks.map(i=>prizeName(prizes[i])),true)
 pass(pos,returning)
 return true
}
function pass(index,backTo=()=>hub(1)){
 const s=readState(),level=tier(s)
 const inbox=Shop.season.pending()
 pos=index??inbox[0]??Math.max(0,level-1);leaf=Math.floor(pos/8)
 returning=backTo
 goto('Pass',backTo,()=>pass(pos,backTo))
 const cards=prizes.slice(leaf*8,leaf*8+8).map((p,i)=>{
  const n=leaf*8+i,v=shop.get(p),own=n<level
  return btn('<div class="tTileArt">'+showPrize(p,false)+'</div><small>'+num2(n+1)+'</small>'+(inbox.includes(n)?'<i class="due47">★</i>':own?'<i>✓</i>':'')+'<strong>'+prizeName(p)+'</strong>',()=>choose(n),'tTile'+(own?' mine':''),'style="--tint:'+(v?.color||'#ffb533')+'"')
 }).join('')
 const row=[0,1,2].map(n=>'<button class="'+(leaf===n?'current':'')+'" onclick="Season.turn('+n+')">'+num2(n*8+1)+' – '+num2(n*8+8)+'</button>').join('')
 const lbl=inbox.length?'<button class="collect47" onclick="Season.collect()">Tout récupérer · '+inbox.length+' <kbd>C</kbd></button>':'Un palier tous les 100 XP. Termine tes concerts avec au moins 25 % des notes réussies. Les victoires et les étoiles de la saison donnent un bonus.'
 painting=true
 shell('<div class="tPass"><article><small class="tTag">Saison 01  /  Gratuit</small><h2>Passe de saison</h2>'+progress(s)+'<div class="tGrid">'+cards+'</div><div class="tTabs">'+row+'</div><p>'+lbl+'</p></article><aside id="s1Preview"></aside></div>',pos%8,'<span class="hint">'+dot(2)+dot(3)+' Paliers</span><span class="hint">'+dot(4)+(inbox.length?' Tout récupérer':' La Loge')+'</span>')
 painting=false
}
function hint(i){
 const el=$('s1Preview')
 if(!el)return
 pos=leaf*8+i
 if(el.dataset.preview===String(pos))return
 el.dataset.preview=pos
 const p=prizes[pos],v=shop.get(p),s=readState(),own=tier(s)>pos
 const label=v?(v.scene?'Décor':v.part?Stock.parts[v.part]:'Skin  /  '+shop.tag(v)):'Monnaie du jeu'
 el.style.setProperty('--tint',v?.color||'#ffc037')
 el.innerHTML='<div class="tShowcase">'+showPrize(p,true)+'</div><small>'+num2(pos+1)+'  /  '+label+'</small><h2>'+prizeName(p)+'</h2><p>'+(v?.info||'Des médiators à dépenser dans la boutique.')+'</p><button class="tStatus" onclick="Season.choose()">'+(Shop.season.pending().includes(pos)?'Récupérer  ↗':own?v?'✓  Voir dans la Loge   ↗':'✓  Crédités  ·  Boutique   ↗':'Encore '+num((pos+1)*100-s.xp)+' XP')+'</button>'
 if(!painting)Shop.mounted()
}
function choose(n=pos){
 if(n>=tier(readState()))return toast('Palier '+(n+1)+'  ·  '+num((n+1)*100-readState().xp)+' XP à gagner')
 if(Shop.season.pending().includes(n))return collect(n)
 const p=prizes[n],v=shop.get(p)
 const toPass=()=>pass(n,returning)
 if(!v)return Shop.open(toPass)
 Locker.open(toPass)
 Locker.section(v.scene?5:!v.part?0:['','axe','hat','jacket','shoes'].indexOf(v.part),v.key)
}
function turn(n){pass(wrap(n,3)*8+pos%8,returning)}
function input(i){
 if(page==='seasonSetup'&&i===4){Audition.toggle();return true}
 if(page!=='seasonPass')return false
 if(i===2||i===3)turn(leaf+(i===2?-1:1))
 else if(i===4&&Shop.season.pending().length)collect()
 else if(i===4)Locker.open(()=>pass(pos,returning))
 else if(i>=5){
  const n=wrap(pos+(i===5?-1:1),24)
  if(Math.floor(n/8)!==leaf)pass(n,returning);else highlight(n%8)
 }else return false
 return true
}
function key(k){
 if(page!=='seasonPass')return false
 if(k==='C'){collect();return true}
 if(k==='PAGEUP'||k==='PAGEDOWN')return input(k==='PAGEUP'?2:3)
 if(k==='ARROWLEFT'||k==='ARROWRIGHT')return input(k==='ARROWLEFT'?5:6)
 if(k==='L')return input(4)
 return false
}
return {headline,collect,spotlight,continueShow,open,pass,hub,hint,choose,turn,setup,start,bind,mission,earn,result,log,input,key,restore:()=>resume(),movie,journal}
})()
