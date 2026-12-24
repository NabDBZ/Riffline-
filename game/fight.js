// No render clock in combat. Damage and counters follow the chart's judged events.
window.Fight=(()=>{
'use strict'
const relics={
 fang52:['Médiator vampire','Six parfaites de suite rendent 3 PV, jusqu’à 24 PV par concert.','heart','#be80ff'],
 string52:['Corde fantôme','Sauve la première note manquée de chaque refrain ou section.','shield','#87efff'],
 core52:['Réacteur nucléaire','Tous les 100 coups de série, retire 12 % des PV maximum du boss.','fire','#ffb638'],
 cursed52:['Cassette maudite','Dégâts infligés et reçus doublés.','disc','#ff3551'],
 sun52:['Batterie solaire','Une tenue réussie charge 18 points de décharge.','bolt','#f6c351'],
 vine52:['Guitare symbiotique','Évolue à chaque victoire et ajoute 5 % de dégâts par stade.','star','#66ff9f'],
 pogo52:['Cœur de Pogo','Ranime avec 32 PV une fois par tournée.','heart','#ff779e'],
 time52:['Paradoxe temporel','Six parfaites de suite élargissent la fenêtre de 22 ms pendant 5 secondes.','time','#82fff5'],
 drive:['Fuzz solaire','Drive sur le mix dès 4 notes. Les accents font 35 % de dégâts en plus.','fire','#ff804e'],
 width:['Double ampli','Stéréo élargie dès 4 notes. Les frappes parfaites chargent deux fois plus vite.','sound','#60eaff'],
 echo:['Écho fantôme','Écho au tempo dès 4 notes. Chaque 8e note de série frappe en double.','time','#c095ff'],
 shield:['Cotte de scène','Les trois premières erreurs de chaque concert ne coûtent aucun PV.','shield','#62defd'],
 critical:['Médiator rasoir','Chaque note parfaite inflige 18 % de dégâts supplémentaires.','bolt','#ff7052'],
 heart:['Cœur de titane','Gagne 25 PV. Ton maximum passe à 125 PV.','heart','#89f88d'],
 life:['Bain de foule','Récupère jusqu’à 12 PV par concert, un à chaque série de 8.','heart','#7efabb'],
 charge:['Bobine Tesla','Déclenche une décharge avec 65 % de charge.','bolt','#ffe46c'],
 armor:['Retour blindé','Divise par deux les dégâts des attaques de fin de phrase.','shield','#5edaff'],
 finish:['Lame rouge','Sous 30 % de vie adverse, tes frappes infligent 40 % de dégâts en plus.','fire','#ff535f'],
 surge:['Rappel','Une seule fois, reviens sur scène avec 25 PV après un coup fatal.','star','#ffdf6a'],
 flex:['Bande analogique','Élargit ta fenêtre de jeu de 20 ms de chaque côté.','time','#c99aff'],
 score:['Disque d’or','Gagne 30 % de points d’arcade en plus sur les morceaux suivants.','disc','#ffd673'],
 parry:['Contretemps','Une parade réussie renvoie 2 % des PV max du boss en dégâts.','bolt','#f57ed9'],
 ampoule:['Phare de piste','Chaque dixième parfaite ajoute 15 dégâts.','bolt','#ffd957'],
 anvil:['Enclume','Une tenue terminée inflige 8 dégâts en plus.','shield','#89cae7'],
 flame:['Gants de braise','Tes séries de 16 notes et plus font 12 % de dégâts en plus.','fire','#ff7052'],
 riff:['Mémoire vive','Chaque liaison ajoute 3,5 dégâts.','time','#bcb2ff'],
 spark:['Briquet','Commence chaque concert avec 30 charges supplémentaires.','bolt','#ffe76a'],
 rescue:['Coulisses','Les erreurs coûtent 30 % de PV en moins sous 35 PV.','heart','#9dfa8d'],
 cloak:['Cape isolante','Une tenue interrompue ne coûte aucun PV. La série est coupée.','shield','#66efda'],
 cadence:['Métronome','Chaque parade te donne 16 charges.','time','#87e1ff'],
 impact:['Onde de choc','Chaque impact réussi ajoute 20 dégâts et 900 points.','disc','#ffc175'],
 vest:['Pavois','Un bouclier à chaque changement de phase du boss.','shield','#8dc2fe'],
 vampire:['Corde vampirique','Chaque tenue complète rend 2 PV, jusqu’à 20 PV par concert.','heart','#ed89ff'],
 talon:['Médiator maudit','Dégâts doublés, mais chaque erreur de note coûte deux fois plus de PV.','fire','#ff845c'],
 nuke:['Ampli nucléaire','Déclenche une explosion de 65 dégâts tous les 25 coups de série.','bolt','#ff5b65'],
 mic:['Micro de légende','Le public augmente le score de chaque frappe de 0 à 40 %.','sound','#ffe25a'],
 ice:['Bobine cryogénique','Gèle la première riposte non parée du concert.','shield','#76efff'],
 twin:['Double personnalité','Débloque une deuxième technique ultime pour les prochains concerts.','star','#79ff9a'],
 infernal:['Cœur du dragon','Après chaque accent, les 5 coups suivants ajoutent 3 dégâts de feu chacun.','fire','#ff7cad'],
 battery:['Pile de secours','Récupère immédiatement 38 PV. Réutilisable si tu la retrouves.','heart','#91ff87']
}
const signatures=[
 ['Charge','Notes','Touche assez de notes dans chaque phrase.'],
 ['Venin','Série','Enchaîne les notes sans faute dans chaque phrase.'],
 ['Feedback','Parfaites','Vise le centre du repère pour cumuler des notes parfaites.'],
 ['Marée','Accents','Réussis les accents dorés. Sans accent, vise le total de notes.'],
 ['Chaos','Alternance','Surveille les consignes. Le défi change à chaque phrase.'],
 ['Séisme','Pulsations','Le Titan cogne le sol. Vise les notes fortes pour amortir les secousses.'],
 ['Réplique','Échos','La Sirène te chante trois couleurs. Rejoue le motif à la fin de la phrase.'],
 ['Fils croisés','Miroir','Le Marionnettiste inverse la phrase finale. Suis les couleurs affichées.'],
 ['Fouilles','Cristaux','Brise les cristaux sur les notes marquées. Les impacts ratés renforcent son armure.'],
 ['Fournaise','Flammes','Le Dragon solaire attise un feu à chaque erreur. Brise son élan en réussissant des séries.'],
 ['Le plan','Séquence','L’Architecte alterne séries, précision, accents et notes à chaque phrase.'],
 ['Sourdine','Retour','Le Roi du silence efface ta partie. Reprends le rythme pour rétablir le son.']
]
function next(r){
 r.seed=(Math.imul(1664525,r.seed)+1013904223)>>>0
 return r.seed/4294967296
}
function deal(r,pool){
 pool=pool.slice()
 for(let i=pool.length-1;i>0;i--){
  let j=Math.floor(next(r)*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]]
 }
 return pool
}
const has=(r,k)=>r.items.includes(k)
const maxHP=r=>has(r,'heart')?125:100
// Missing fields identify a live v3 save. Never change a fight already offered.
const index=r=>r.lineup?.[r.at]??(r.kind==='saga'?r.at%5:r.kind==='rush'?r.at:r.foe)
const hard=r=>r.kind==='rush'||r.kind==='saga'&&r.at>=5||r.kind==='day'||r.event==='elite'||r.event==='curse'
const total=kind=>kind==='saga'?10:kind==='rush'?5:1
function start(kind,config,foe=0,seed=Math.floor(Math.random()*4294967296)){
 const r={hand:[],cards:[],offers:[],kind,foe,seed,config:{...config},at:0,hp:100,items:[],played:[],total:0,log:[],picks:[],loot:[],phase:'roads',revived:false,coins:0,forge:{},links:[],path:[],event:'',expansion:4}
 if(kind==='saga'){
  const pool=deal(r,[0,1,2,3,4])
  r.lineup=[5,pool[0],6,7,pool[1],8,9,pool[2],10,11]
 }
 if(kind==='rush')r.lineup=[5,...deal(r,[0,1,2,3,4,6,7,8,9,10,11]).slice(0,4)]
 return r
}
function choose(r,library,preferred=''){
 const family=s=>s.artist+'|'+s.title.split(' (')[0].toLowerCase()
 const used=new Set(library.filter(s=>r.played.includes(s.id)).map(family))
 // Small libraries can finish ten shows. Recycle only when all songs have
 // played, oldest first, without erasing the tour history or saved choices.
 let eligible=library.filter(s=>!used.has(family(s)))
 if(!eligible.length&&library.length){
  const age=new Map(r.played.map((id,i)=>[id,i]))
  eligible=library.slice().sort((a,b)=>(age.get(a.id)??-1)-(age.get(b.id)??-1))
  if(eligible.length>1)eligible=eligible.filter(s=>s.id!==r.played.at(-1))
  eligible=eligible.slice(0,3)
 }
 const ids=new Map(eligible.map(s=>[s.id,s]))
 const picks=r.picks.filter(i=>ids.has(i))
 if(preferred&&ids.has(preferred)&&!picks.includes(preferred))picks[Math.min(picks.length,2)]=preferred
 if(picks.length<3){
  // Give each artist the same chance, including single tracks among box sets.
  const pool=deal(r,eligible.filter(s=>!picks.includes(s.id)))
  const artists=deal(r,[...new Set(pool.map(s=>s.artist))])
  for(const a of artists)if(picks.length<3&&!picks.some(i=>ids.get(i).artist===a))picks.push(pool.find(s=>s.artist===a).id)
  for(const s of pool)if(picks.length<3&&!picks.includes(s.id))picks.push(s.id)
 }
 if(!r.boons)r.boons=deal(r,['heal','rage','glory'])
 r.picks=picks
 return picks
}
const relics52=Object.keys(relics).filter(k=>k.endsWith('52'))
function remember(r){
 r.shown52=[...new Set([...(r.shown52||[]),...r.loot.filter(k=>relics52.includes(k))])]
 return r.loot
}
function loot(r){
 if(r.loot.length)return r.loot
 const free=k=>!has(r,k)
 const pedals=deal(r,['drive','echo','width'].filter(free))
 const defensive=deal(r,['fang52','string52','pogo52','time52','heart','shield','flex','armor','life','surge','rescue','cloak','vest','ice','vampire'].filter(free))
 const attack=deal(r,['core52','cursed52','sun52','vine52','critical','charge','finish','score','parry','ampoule','anvil','flame','riff','spark','cadence','impact','nuke','mic','infernal','talon','twin'].filter(free))
 // Guarantee a chance to try every new relic within eight offers even at
 // low HP. Keep the battery slot and never reroll an existing checkpoint.
 const fresh=deal(r,relics52.filter(k=>free(k)&&!r.shown52?.includes(k)))[0]
 const pool=[pedals.shift(),fresh||attack.shift(),r.hp<=40?'battery':defensive.shift(),...attack,...defensive,'battery'].filter(Boolean)
 r.loot=[...new Set(pool)].slice(0,3)
 return remember(r)
}
// Two redraws per run. Never replace a choice while the user is away.
function redraw(r){
 if(r.phase!=='loot'||!r.loot.length||(r.redraws||0)>=2)return false
 const excluded=new Set([...r.items,...r.loot])
 const pool=deal(r,Object.keys(relics).filter(k=>!excluded.has(k)&&!(k==='battery'&&r.hp>=maxHP(r))))
 if(pool.length<3)return false
 r.loot=pool.slice(0,3)
 if(r.hp<=40&&!excluded.has('battery')&&!r.loot.includes('battery'))r.loot[2]='battery'
 remember(r)
 r.redraws=(r.redraws||0)+1
 return true
}
function equip(r,key){
 if(r.phase!=='loot'||!r.loot.includes(key))return false
 if(key!=='battery'&&!has(r,key))r.items.push(key)
 r.hp=Math.min(maxHP(r),r.hp+(key==='heart'?25:key==='battery'?38:0))
 r.loot=[];r.picks=[];r.boons=null;r.phase='roads'
 return true
}
const effects=['','','','','','quake','echo','mirror','crystal','sun','matrix','silence']
const finishers=['Dernière charge','Antidote','Retour direct','Raz-de-marée','Couronne brisée','Faille sismique','Note de verre','Fils coupés','Éclat final','Éclipse totale','Plan effacé','Mur du son']
const recipes=[
 ['dawn52','Lever de soleil','sun52','fang52','Chaque tenue complète rend 3 PV.'],
 ['root52','Racines du temps','vine52','time52','Les attaques en distorsion temporelle infligent 25 % de dégâts en plus.'],
 ['resonance52','Résonance','string52','core52','Chaque note sauvée ajoute 20 charges.'],
 ['second52','Seconde chance','cursed52','pogo52','Pogo accorde aussi deux boucliers en te ranimant.'],
 ['eclipse','Éclipse polaire','ice','infernal','Gèle une riposte supplémentaire.'],
 ['ignition','Allumage','nuke','drive','Chaque accent inflige 8,5 dégâts de plus.'],
 ['crowdsurf','Ovation','vampire','mic','Chaque palier de 16 notes rend 2 PV.'],
 ['antiphase','Antiphase','cadence','echo','Chaque parade ajoute 11 charges.']
]
const tr={
 'Survie 2.0':'Survival 2.0','Reliques':'Relics','Combinaisons':'Combinations','Relique':'Relic','Épuisé':'Spent',
 'Dix duels, trois routes entre chaque scène. Forge tes objets, combine 22 cartes et détrône le Roi du silence.':'Ten duels, three paths between shows. Forge gear, combine 22 cards and dethrone the King of Silence.',
 'Aucun titre disponible. Importe un morceau pour jouer.':'No songs available. Import a track to play.',
 'Équipe les deux reliques pour activer le bonus.':'Equip both relics to activate the bonus.'
}
for(const [k,name,info] of [
 ['fang52','Vampire Pick','Six consecutive perfects restore 3 HP, up to 24 HP per show.'],
 ['string52','Ghost String','Protects your first missed note in each section.'],
 ['core52','Nuclear Reactor','Every 100-hit streak removes 12% of the boss’s maximum HP.'],
 ['cursed52','Cursed Tape','Deal and take double damage.'],
 ['sun52','Solar Battery','A completed hold grants 18 energy.'],
 ['vine52','Symbiotic Guitar','Evolves after each victory, adding 5% damage per stage.'],
 ['pogo52','Pogo’s Heart','Revive with 32 HP once per tour.'],
 ['time52','Time Paradox','Six consecutive perfects widen your timing window by 22 ms for 5 seconds.']
]){tr[relics[k][0]]=name;tr[relics[k][1]]=info}
for(const [id,name,info] of [
 ['dawn52','Sunrise','Each completed hold restores 3 HP.'],
 ['root52','Roots of Time','Deal 25% more damage during the time warp.'],
 ['resonance52','Resonance','Each protected note grants 20 energy.'],
 ['second52','Second Chance','Pogo also grants two shields on revival.']
]){const row=recipes.find(a=>a[0]===id);tr[row[1]]=name;tr[row[4]]=info}
function partner(r,k){
 const row=recipes.find(([id,,x,y])=>id.endsWith('52')&&(k===x||k===y))
 if(!row)return ''
 const other=row[2]===k?row[3]:row[2]
 return '<small style="color:'+relics[other][3]+'">'+(has(r,other)?'✓ ':'+ ')+ '<span>'+relics[other][0]+'</span></small>'
}
const discover=r=>recipes.filter(([key,title,x,y])=>has(r,x)&&has(r,y)).map(([key])=>key)
const forgePower=r=>Object.values(r.forge||{}).reduce((n,v)=>n+v*.04,0)+(r.links?.length||0)*.1
// A forge level raises strike power for every item. The new seven also
// improve their own effect. UI and combat derive values from the same lookup.
function refine(r){
 const level=k=>has(r,k)?r.forge?.[k]||0:0
 return {talon:2-.25*level('talon'),nuke:25-3*level('nuke'),mic:40+10*level('mic'),
  ice:+has(r,'ice')+level('ice'),infernal:5+2*level('infernal'),twin:15*level('twin'),
  vampire:20+10*level('vampire')}
}
function itemInfo(r,k){
 if(k==='pogo52'&&r.pogoSaved)return 'Épuisé'
 if(!r.forge?.[k])return relics[k][1]
 const a=refine(r)
 return ({
  talon:'Dégâts doublés. Chaque faute coûte ×'+String(a.talon).replace('.',',')+' PV.',
  nuke:'Explosion de 65 dégâts tous les '+a.nuke+' coups de série.',
  mic:'Le public augmente tes points de frappe jusqu’à '+a.mic+' %.',
  ice:'Gèle les '+a.ice+' premières ripostes non parées du concert.',
  infernal:'Après chaque accent, ajoute 3 dégâts de feu aux '+a.infernal+' coups suivants.',
  twin:'Débloque la deuxième ultime. Démarre chaque concert avec '+a.twin+' charges de décharge de plus.',
  vampire:'Chaque tenue complète rend 2 PV, jusqu’à '+a.vampire+' PV par concert.'
 })[k]||relics[k][1]
}
function silence(b,on){
 if(b.silent===on)return
 b.silent=on
 if(typeof Music!=='undefined')Music.silence?.(on)
}
// Driven exclusively by song time. No timers leaking from a paused or changed song.
function pulse(b,g){
 const w=b.waves[b.wave]
 if(!w||b.ko){
  silence(b,false)
  if(!b.ko||typeof Music!=='undefined'&&Music.time()-b.finishAt>1.7)b.effect=''
  return
 }
 const n=g.notes[g.idx]
 if(!n)return
 const time=typeof Music!=='undefined'?Music.time():n.t
 const warn=w.type===7||w.type===6||w.type===11?w.stop-w.focus:w.stop-Math.ceil((w.stop-w.start)*.35)
 w.armed=g.idx>=warn||time>=g.notes[Math.max(w.start,warn)].t-1.85
 b.effect=w.armed&&!w.disarmed&&w.value<w.need?effects[b.boss]:''
 if(b.boss===11)silence(b,!w.disarmed&&!!(n.quiet&&w.value<w.need&&time>=n.t-.45||b.silent&&w.value<w.need))
}

function waves(notes,boss,danger,diff=1){
 const list=[]
 // End phrases on a strong beat whenever the recording gives us one nearby.
 let start=0,targets=Math.max(1,Math.min(18,Math.floor(notes.length/9),Math.round((notes.at(-1).t-notes[0].t)/14)))
 for(let w=0;w<targets;w++){
  let stop=Math.round((w+1)*notes.length/targets)
  if(w!==targets-1)for(const d of [0,1,-1,2,-2])if(notes[stop+d]?.accent){stop+=d;break}
  let type=boss===4?(w+1)%4:boss===10?[1,2,3,0][w%4]:boss
  const phrase=notes.slice(start,stop),count=stop-start,accents=phrase.filter(n=>n.accent).length
  if(type===3&&!accents)type=0
  const fraction=danger?.76:.6
  let need=[Math.ceil(count*fraction),Math.min(danger?9:6,Math.ceil(.34*count)),Math.ceil(count*(danger?.49:.34)),Math.ceil(accents*(danger?.8:.65))][type]
  let focus=0
  // All lane edits happen before the first frame, never during a visible approach.
  const tail=Math.max(1,Math.min(Math.floor(count*.44),danger?8:6))
  if(type===5||type===8){
   for(let j=0;j<count;j++)if(type===5?(accents?phrase[j].accent:true):j%4===2||count<3){
    phrase[j][type===5?'pulse':'crystal']=true
    focus++
   }
   need=Math.ceil(focus*(type===8?fraction:.77))
  }else if(type===6){
   const length=Math.min(3,Math.floor(count/2))
   if(!length){type=0;need=1}
   else{
    focus=length
    for(let j=0;j<length;j++){
     const target=phrase[count-length+j],source=phrase[j]
     source.call=true;target.echo=true
     target.l=source.l
     if(source.lanes?.length&&target.lanes?.length&&!target.hold&&!target.tap)target.lanes=[...source.lanes]
     else delete target.lanes
    }
    need=Math.max(1,length-(danger?0:1))
   }
  }else if(type===7){
   const max=2+diff
   for(const n of phrase.slice(-tail)){
    n.l=max-n.l
    if(n.lanes?.length){n.lanes=n.lanes.map(l=>max-l).sort((a,b)=>a-b);n.l=n.lanes[n.lanes.length-1]}
    n.mirror=true
   }
   need=Math.ceil(tail*fraction);focus=tail
  }else if(type===9)need=Math.max(1,Math.min(danger?10:7,Math.ceil(.4*count)))
  else if(type===11){
   focus=Math.min(5,Math.ceil(count*.45))
   for(const n of phrase.slice(-focus))n.quiet=true
   need=Math.ceil(focus*fraction)
  }
  list.push({start,stop,type,need,value:0,streak:0,focus})
  start=stop
 }
 // Never turn a repeated fret or a held-note transition into an impossible hammer-on.
 if(boss===6||boss===7)for(let i=1;i<notes.length;i++){
  const prev=notes[i-1],n=notes[i]
  if(n.tap&&(n.l===prev.l||prev.hold||prev.lanes?.length>1)){n.tap=false;n.hopo=false}
 }
 return list
}
function begin(r,notes,boon='',opt={}){
 const boss=index(r),danger=hard(r)
 const diff=r.config?.diff??1
 const base=notes.map(n=>({...n}))
 const phrases=waves(notes,boss,danger,diff)
 Rivals.compose(notes,phrases,boss,diff,danger,opt)
 const weight=notes.reduce((s,n)=>s+(n.accent?2:1)+(n.hold?.35:0),0)
 const resistance=(r.kind==='saga'?.60+.035*r.at:r.kind==='rush'?.78+.048*r.at:r.kind==='day'?.84:.67+.035*Math.min(5,boss))
 const max=Math.max(1,weight*resistance*(1+(r.hand?.length||0)*.024)*(r.event==='elite'?1.08:1))
 const hp=Math.min(maxHP(r),r.hp+(boon==='heal'?12:0))
 const b={r,boss,danger,hp,maxHP:maxHP(r),max,enemy:max,boon,weight,charge:0,capacity:has(r,'charge')?65:100,
  scoreBoost:(has(r,'score')?1.3:1)*(boon==='glory'?1.35:1),miss:Math.min(9,(danger?264:218)/notes.length),
  wave:0,waves:phrases,base,counters:0,counterAt:-Infinity,blocks:0,bursts:0,shield:has(r,'shield')?3:0,encore:0,encoreBest:0,heals:0,revived:r.revived,ko:false,phase:1}
 b.refined=refine(r)
 b.tempoStreak=0;b.distortEnd=-1;b.savedSections=new Set();b.fangHP=0;b.pogoSaved=!!r.pogoSaved
 b.vamp=0;b.fire=0;b.burn=0;b.shards=0;b.ice=b.refined.ice;b.effect='';b.silent=false;b.finishName=finishers[boss]
 b.damageMultiplier=1+forgePower(r)
 b.secrets=discover(r)
 if(b.secrets.includes('eclipse'))b.ice++
 if(r.event==='festival')b.scoreBoost*=1.35
 if(r.event==='curse')b.scoreBoost*=1.8
 if(r.event==='elite')b.scoreBoost*=1.2
 b.baseScoreBoost=b.scoreBoost
 Deck.begin(b);b.perfectCount=0
 b.charge=Math.min(b.capacity,b.charge+b.refined.twin+(has(r,'spark')?30:0))
 return b
}
function hurt(b,amount,f){
 if(b.ko||b.hp<=0)return
 if(b.driveGuard>0){b.driveGuard--;f('block',.4,'Esquive');return}
 if(b.shield){b.shield--;f('block',.4,'Bouclier');return}
 if(has(b.r,'rescue')&&b.hp<35)amount*=.7
 if(Deck.has(b.r,6))amount*=.82
 amount*=(b.driveRisk??1)*(has(b.r,'cursed52')?2:1)
 b.hp=Math.max(0,b.hp-amount)
 if(!b.hp&&Deck.pair(b.r,6)&&!b.saved){b.saved=true;Deck.heal(b,9);f('block',1,'Minuit +9')}
 else if(!b.hp&&!b.revived&&has(b.r,'surge')){b.hp=25;b.revived=true;f('block',1,'Rappel +25')}
 else if(!b.hp&&!b.pogoSaved&&has(b.r,'pogo52')){
  b.hp=32;b.pogoSaved=true
  if(b.secrets.includes('second52'))b.shield+=2
  f('block',1,'Pogo +32')
 }
 else f('miss',Math.min(1,.4+amount*.045),'−'+Math.max(1,Math.round(amount)))
}
function dealDamage(b,power,kind,f,pierce=0){
 if(b.ko||b.hp<=0)return
 power*=(b.driveDamage??1)*(has(b.r,'cursed52')?2:1)*(has(b.r,'vine52')?1+.05*(b.r.at+1):1)
 power+=pierce
 b.enemy=Math.max(0,b.enemy-power)
 if(b.enemy<=.000001){b.ko=true;b.enemy=0;b.effect='finish';b.finishAt=typeof Music!=='undefined'?Music.time():0;silence(b,false);f('ko',1,'K.O.');return}
 const phase=b.enemy/b.max<=.29?3:b.enemy/b.max<=.63?2:1
 let title=phase!==b.phase?'Phase '+phase:kind==='burst'?'Décharge':'−'+Math.round(power*10)
 if(phase!==b.phase){
  if(has(b.r,'vest'))b.shield++
  if(Deck.pair(b.r,9))b.charge=b.capacity
  b.phaseNotes=0
 }
 b.phase=phase;f(kind,kind==='hit'?.38:kind==='crit'?.74:1,title)
}
function rescueNote(b,n){
 if(!n||b.ko||b.hp<=0||!has(b.r,'string52'))return false
 const which=b.cues52?.filter(t=>n.t>=t).length||0
 if(b.savedSections.has(which))return false
 b.savedSections.add(which);b.rescued=n
 if(b.secrets.includes('resonance52'))b.charge=Math.min(b.capacity,b.charge+20)
 return true
}
function judge(b,g,n,kind,perfect,f){
 const wave=b.waves[b.wave],r=b.r
 // Let the game's scorer apply the crowd multiplier once, to the actual
 // award (including chords and ultimates), even during the encore.
 if(kind==='hit'&&has(r,'mic'))b.scoreBoost=b.baseScoreBoost*(1+.01*b.refined.mic*Math.max(0,Math.min(1,g.crowd??.5)))
 if(b.ko){
  b.encore=kind==='hit'?b.encore+1:0
  b.encoreBest=Math.max(b.encore,b.encoreBest)
  if(b.encore===12&&!b.encoreAwarded){b.encoreAwarded=true;g.score+=5000;f('block',1,'+5 000')}
  return
 }
 if(!wave||b.hp<=0)return
 // A rescued miss keeps the streak but must not fire the previous
 // 100-hit milestone again. Resolve the phrase boundary as usual.
 const protectedNote=b.rescued===n&&!!n
 b.rescued=null
 const good=kind==='hit'&&!protectedNote
 b.tempoStreak=good&&perfect?b.tempoStreak+1:0
 if(b.tempoStreak&&b.tempoStreak%6===0){
  if(has(r,'fang52')){
   const heal=Math.min(b.maxHP-b.hp,24-b.fangHP,3)
   if(heal>0){b.fangHP+=heal;b.hp+=heal;f('block',.5,'+'+Math.ceil(heal)+' PV')}
  }
  if(has(r,'time52'))b.distortEnd=n.t+5
 }
 if(good){
  let power=(n.accent?2:1)*(perfect?(has(r,'critical')?1.298:1.10):1)
  if(b.secrets.includes('root52')&&n.t<b.distortEnd)power*=1.25
  const nuclear=has(r,'core52')&&g.combo>0&&g.combo%100===0
  if(has(r,'infernal')){
   if(b.fire>0){power+=.3;b.fire--}
   if(n.accent)b.fire=b.refined.infernal
  }
  if(has(r,'nuke')&&g.combo>0&&g.combo%b.refined.nuke===0)power+=6.5
  if(has(r,'talon'))power*=2
  if(b.secrets.includes('ignition')&&n.accent)power+=.85
  if(b.secrets.includes('crowdsurf')&&g.combo>0&&g.combo%16===0)b.hp=Math.min(b.maxHP,b.hp+2)
  if(n.crystal&&b.shards>0)b.shards--
  if(b.shards>0)power*=.8
  if(has(r,'ampoule')&&perfect&&++b.perfectCount%10===0)power+=1.5
  if(has(r,'flame')&&g.combo>=16)power*=1.12
  if(has(r,'riff')&&n.tap)power+=.35
  if(has(r,'impact')&&n.drop){power+=2;g.score+=900}
  if(has(r,'drive')&&n.accent)power*=1.35
  if(has(r,'echo')&&g.combo%8===0)power*=2
  if(b.boon==='rage')power*=1.1
  if(has(r,'finish')&&b.phase===3)power*=1.4
  if(has(r,'life')&&g.combo%8===0&&b.heals<12){b.heals++;b.hp=Math.min(b.maxHP,b.hp+1)}
  const cosmic=n.drop&&Deck.pair(r,4)
  const burst=cosmic||b.charge>=b.capacity&&(n.accent||g.combo%8===0||g.idx===g.notes.length)
  if(burst){if(!cosmic)b.charge=0;power+=Math.min(4,.05*b.max);b.bursts++}
  else b.charge=Math.min(b.capacity,b.charge+(perfect?(has(r,'width')?16:8):4)+(n.accent?5:0))
  power=Deck.onHit(b,g,n,perfect,power,burst)
  const nova=has(r,'nuke')&&g.combo>0&&g.combo%b.refined.nuke===0
  dealDamage(b,power*b.damageMultiplier,burst||nova||nuclear?'burst':perfect&&n.accent?'crit':'hit',f,nuclear?b.max*.12:0)
  b.impactAt=n.t
  Rivals.score(b,g,n,perfect,dealDamage,f)
  wave.streak++
  const t=wave.type
  wave.tally=(wave.tally||0)+Number(!!(t===0||t===2&&perfect||t===3&&n.accent||t===5&&n.pulse||t===6&&n.echo||t===7&&n.mirror||t===8&&n.crystal||t===11&&n.quiet))
  if(t===1||t===9)wave.tally=Math.max(wave.tally,wave.streak)
  if(perfect&&g.look?.persona===0)wave.shogun=1
  wave.value=wave.tally+(wave.shogun||0)
  if(t===9&&wave.streak%3===0)b.burn=Math.max(0,b.burn-1)
  if(t===11&&(wave.disarmed||wave.value>=wave.need))silence(b,false)
 }else if(!protectedNote){
  wave.streak=0;b.verse=0;if(!Deck.has(r,18))b.charge=Math.max(0,b.charge-7)
  if(wave.type===9)b.burn=Math.min(5,b.burn+1)
  if(n?.crystal)b.shards=Math.min(3,b.shards+1)
  hurt(b,b.miss*(has(r,'talon')?b.refined.talon:1)*(r.event==='curse'?1.5:1)*(1+.13*b.burn)*(kind==='extra'?.7:1)*(n?.accent?1.18:1),f)
 }
 if(kind!=='extra'&&g.idx>=wave.stop&&!b.ko&&b.hp>0){
  if(wave.disarmed||wave.value>=wave.need){
   b.blocks++
   if(b.parryHeal>0)b.hp=Math.min(b.maxHP,b.hp+b.parryHeal)
   if(wave.type===9)b.burn=0
   if(b.boss===10)dealDamage(b,.005*b.max,'crit',f)
   if(b.secrets.includes('antiphase'))b.charge=Math.min(b.capacity,b.charge+11)
   if(has(r,'cadence'))b.charge=Math.min(b.capacity,b.charge+16)
   if(Deck.pair(r,3))Deck.heal(b,3)
   if(has(r,'parry'))dealDamage(b,.02*b.max,'crit',f)
   if(!b.ko&&!wave.disarmed)f('block',1,'Parade')
  }else if(b.ice){b.ice--;f('block',1,'Gel')}
  else {
   const health=b.hp
   hurt(b,Math.min(16,(b.danger?70:50)/b.waves.length)*(has(r,'armor')?.5:1)*(b.boss===5?1.35:1),f)
   if(b.hp<health)b.retortAt=n.t
  }
  b.wave++
  silence(b,false)
 }
}
function hold(b,success,f){
 if(b.ko||b.hp<=0)return
 if(success){
  const extra=Deck.has(b.r,7)?1.5:0;b.cardDamage+=extra
  b.tides++
  if(has(b.r,'sun52'))b.charge=Math.min(b.capacity,b.charge+18)
  if(b.secrets.includes('dawn52'))b.hp=Math.min(b.maxHP,b.hp+3)
  if(has(b.r,'vampire')&&b.vamp<b.refined.vampire){b.hp=Math.min(b.maxHP,b.hp+2);b.vamp+=2}
  if(Deck.has(b.r,10)&&b.tides<=6)Deck.heal(b,2)
  if(Deck.has(b.r,11))b.charge=Math.min(b.capacity,b.charge+12)
  if(Deck.pair(b.r,5)&&b.tides%3===0)b.shield++
  dealDamage(b,.35+(has(b.r,'anvil')?.8:0)+extra,extra?'crit':'hit',f)
 }
 else if(!has(b.r,'cloak'))hurt(b,b.miss*.5,f)
}
return {tr,partner,relics52,rescueNote,itemInfo,refine,effects,finishers,silence,pulse,discover,recipes,forgePower,deal,relics,redraw,signatures,maxHP,index,hard,total,start,choose,loot,equip,begin,judge,hold}
})()
