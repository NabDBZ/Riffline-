window.Career=(()=>{
'use strict'
const base={xp:0,songs:0,kos:0,chapter:0,best:0,perfect:0,wins:0,daily:0,stage:0,defeated:[],records:{},look:{persona:-1,familiar:0,mask:0,tattoo:0,wings:0,body:0,head:0,fit:0,axe:0,paint:0,trail:0,pedal:0}}
const data={...base,...read('career3',{})}
const options=()=>({...Avatar.options,trail:['Étincelles','Foudre','Feu','Glace','Spectre'],pedal:['Son d’origine','Fuzz solaire','Écho fantôme','Double ampli']})
const keys=['head','fit','axe','paint','trail','pedal','skin','face','gear','body','lacquer','finish','markers','persona','familiar','mask','tattoo','wings']
const labels=['Coiffure','Tenue','Guitare','Couleurs','Traînée','Pédale','Teint','Visage','Accessoire','Silhouette','Laque','Motif','Repères','Talent','Compagnon','Masque','Tatouage','Ailes']
const pedals=['','drive','echo','width']
const gates={body:[0,0,0,'chapter3','chapter7'],skin:[0,0,0,0,0],face:[0,0,0,0,0],gear:[0,0,0,'streak','trio'],head:[0,0,4,7,'boss2',0,'chapter2',12],fit:[0,0,5,9,'boss3',0,4,'chapter5'],axe:[0,0,7,10,'boss4'],paint:[0,0,1,3,'win',0,'chapter4','chapter9'],trail:[0,'boss0','boss1',6,12],pedal:[0,2,5,8]}
Object.assign(gates,{
 persona:[0,0,0,0,0,0],familiar:[0,0,0,1,'streak',3,'chapter2'],
 mask:[0,0,0,0,1,2,'streak'],tattoo:[0,0,0,1,'streak','chapter2',4],
 wings:[0,0,0,2,'chapter2',4,'trio'],
 head:[...gates.head,0,'case','case',0],fit:[...gates.fit,0,'case','case',0],
 paint:[...gates.paint,0,'case','case',0],
 gear:[...gates.gear,...Array(11).fill('card'),0,0,'case','case'],
 axe:[...gates.axe,...Array(11).fill('card'),'case',0,0,'case','case','case'],
 lacquer:[0,0,0,0,0,0,0,0,'case','case','case','case'],
 finish:[0,0,0,0,'case','case','case','case'],markers:[0,0,0,0,'case','case','case','case']
})
function level(){return Math.floor(data.xp/120)+1}
function allowed(k,i){
 if(k==='persona'&&i===-1)return true
 if(!Number.isInteger(i)||gates[k]?.[i]==null)return false
 if(Deck.cardFor(k,i))return Deck.known(k,i)
 const req=gates[k][i]
 if(req==='case')return !!data.crates?.includes(k+'_'+i)
 if(String(req).startsWith('chapter'))return data.chapter>=Number(req.slice(7))
 if(req==='streak')return data.best>=30
 if(req==='trio')return data.defeated.length>=3
 return typeof req==='number'?level()>req:req==='win'?data.wins>0:data.defeated.includes(+req.slice(-1))
}
function need(k,i){
 const card=Deck.cardFor(k,i)
 if(card)return 'Survie · choisis la carte de la série '+card.family
 if(gates[k][i]==='case')return 'Coffre · bats un boss ou termine un concert à 60/100.'
 const req=gates[k][i]
 if(String(req).startsWith('chapter'))return 'Gagne le concert '+req.slice(7)+' en Survie'
 if(req==='streak')return 'Série de 30 notes · '+data.best+'/30'
 if(req==='trio')return 'Bats 3 boss différents · '+data.defeated.length+'/3'
 return typeof req==='number'?'Atteins le niveau '+(req+1):req==='win'?'Termine les dix concerts de Survie':'Bats '+Foes.list[+req.slice(-1)].name
}
// Equipment slots may share names. Compare stable slot keys when awarding loot.
function unlocked(withIds=false){
 const opts=options(),list=[]
 keys.forEach(k=>opts[k].forEach((v,i)=>{if(allowed(k,i))list.push(withIds?{code:k+'_'+i,name:v}:v)}))
 return list
}
function store(){save('career3',data)}
function earn(g,win,info=null){
 const before=new Set(unlocked(true).map(item=>item.code))
 const points=grade(g,true)
 const xp=!g.hits?0:Math.round((win?55:15)+.55*points+(info&&win?35:0)+(info?.first?65:0)+(win&&info?.crown?170:0))
 data.xp+=xp;data.songs+=Number(g.idx>=g.notes.length);data.best=Math.max(data.best,g.best)
 const artist=musician(),previous=titleOf(artist);artist.best=Math.max(artist.best,g.best);artist.gigs+=Number(g.idx>=g.notes.length)
 data.perfect+=g.perfect
 let evolved=''
 const model=g.look?.axe
 if(g.perfect>0&&Number.isInteger(model)&&Avatar.options.axe[model]&&g.idx>=g.notes.length){
  const prior=mastery(model)
  data.guitarPerfect??={}
  data.guitarPerfect[model]=countPerfect(model)+g.perfect
  if(mastery(model)!==prior)evolved=Avatar.options.axe[model]+' · '+ranks[mastery(model)]
 }
 if(win&&info){
  data.kos++
  if(!data.defeated.includes(info.boss))data.defeated.push(info.boss)
  if(info.kind==='saga')data.chapter=Math.max(data.chapter,info.stage)
  if(info.kind==='saga'&&info.crown)data.wins++
  if(info.kind==='day'&&info.first)data.daily++
 }
 const crates=awardCase(g,win,points,info)
 store()
 for(const item of crates)before.add(item.code)
 const newItems=unlocked(true).filter(item=>!before.has(item.code)).map(item=>item.name)
 Alerts.send('Collection agrandie',[...crates.map(c=>options()[c.k]?.[c.i]),...newItems,evolved])
 return {xp,crates,evolved,promotion:previous!==titleOf(artist)?artist.name+' · '+titleOf(artist):'',newItems}
}
function badge(){
 return '<div class="fame"><small>Niv. '+level()+'</small><span><i style="width:'+data.xp%120/1.2+'%"></i></span><small>'+data.xp%120+' / 120 XP</small></div>'
}
function ribbon(award){
 const gained=award.newItems.slice(0,3).join(' / ')+(award.newItems.length>3?' +'+(award.newItems.length-3):'')
 return '<div class="xpLine"><b>+'+award.xp+' XP</b> '+badge()+(award.evolved?'<b>★ '+award.evolved+'</b>':'')+(award.promotion?'<b>'+safe(award.promotion)+'</b>':'')+(award.newItems.length?'<span>Débloqué · '+gained+'</span>':'')+'</div>'+crateRibbon(award.crates)
}
function hero(look=data.look){
 const color=Avatar.colors[look.paint]
 return '<div class="heroArt" style="--ink:'+color+'"><div class="disk"></div><div class="heroFig">'+Shop.display(look)+'</div><div class="heroTicket">'+badge()+'<strong>'+safe(musician().name)+(Shop.skin()?'<small class="skinLabel41">'+Shop.skin().name+'</small>':'')+'</strong></div></div>'
}
// The workbench edits a temporary instrument, leaving a second undo level in the dressing room.
let bench=null,filterStock=false
const workKeys=['axe','lacquer','finish','markers']
function atelier(){
 bench={...draft.look};filterStock=false;workshop()
}
function benchHint(i){
 const el=$('benchHint')
 if(!el)return
 const k=workKeys[i],locked=workKeys.find(x=>!allowed(x,bench[x]))
 const f=locked&&(!k||allowed(k,bench[k]))?locked:k
 if(f&&!allowed(f,bench[f])){el.textContent='◆ '+options()[f][bench[f]]+' · '+need(f,bench[f]);return}
 el.textContent=['Cumule des frappes parfaites sur ce modèle en terminant des morceaux pour le faire évoluer.','La teinte est indépendante du costume. « Assortie » reprend sa couleur.','« Signature » révèle le dessin d’origine de chaque instrument.','Les repères se placent entre les frettes.','Filtre les pièces déjà gagnées pour composer une guitare que tu peux équiper.','Retrouve cet assemblage sur ton artiste. Enregistre ensuite dans la loge.','Mélange les pièces débloquées, sans changer le costume.','Recharge l’instrument que tu portais en entrant dans cet atelier.'][i]||''
}
function mixAxe(){
 const next={...bench}
 for(const k of workKeys){
  let unlocked=options()[k].map((_,i)=>i).filter(i=>allowed(k,i)&&i!==next[k])
  if(unlocked.length)next[k]=unlocked[Math.floor(Math.random()*unlocked.length)]
 }
 bench=next;workshop(6)
}
function workshop(at=0){
 mode='loge';clear('bench',()=>room(11))
 const l=bench,opts=options(),x=l.axe,grade=Deck.rarity('axe',x),ink=Deck.colors[grade],item=opts.axe[x]
 const rows=workKeys.map((k,i)=>{
  let ix=l[k],label=['Modèle','Laque','Motif','Repères'][i]
  return choice(label+' '+Deck.gradeTag(Deck.rarity(k,ix)),opts[k][ix]+(allowed(k,ix)?'':' ◆'),dir=>{
   do{l[k]=wrap(l[k]+dir,opts[k].length)}while(filterStock&&!allowed(k,l[k]))
   workshop(i)
  })
 }).join('')
 const filter=choice('Catalogue',filterStock?'En stock':'Tout voir',()=>{
  filterStock=!filterStock
  if(filterStock)for(const k of workKeys)if(!allowed(k,l[k]))l[k]=opts[k].findIndex((_,i)=>allowed(k,i))
  workshop(4)
 })
 const accept=btn(icon('bolt')+' Monter sur mon artiste',()=>{
  const ix=workKeys.findIndex(k=>!allowed(k,l[k]))
  if(ix>=0)return workshop(ix)
  for(const k of workKeys)draft.look[k]=l[k]
  tab=2;room(7);show()
 },'cta')
 const more=btn('Montage surprise',mixAxe)+btn('Réinitialiser',atelier)
 const digits=n=>String(n).padStart(2,'0')
 const count=opts.axe.filter((_,i)=>allowed('axe',i)).length
 const choices=opts.axe.map((k,i)=>'<button class="notch '+(i===x?'pick33':allowed('axe',i)?'own33':'')+'" data-model="'+i+'" title="'+k+'" aria-label="'+k+'"></button>').join('')
 const art='<div class="drawing33"><div class="sequence33"><small>RL  /  '+digits(x+1)+' &nbsp; · &nbsp; '+digits(opts.axe.length)+' MODÈLES</small>'+Deck.gradeTag(grade)+'</div><div class="model33">'+item+'</div><div class="zoom33">'+Avatar.instrument(l)+'</div><div class="spec33">'+instrumentXP(x)+'<span>'+opts.lacquer[l.lacquer]+' &nbsp; / &nbsp; '+opts.finish[l.finish]+' &nbsp; / &nbsp; '+opts.markers[l.markers]+'</span><div>'+choices+'</div></div></div>'
 shell('<div class="bench33" style="--metal:'+ink+'">'+art+'<div class="benchControls stack">'+title(safe(draft.name)+'    /    '+count+' guitares en stock','L’atelier')+rows+filter+'<p id="benchHint"></p>'+accept+'<div class="pair">'+more+'</div></div></div>',at,'<span class="hint">'+dot(2)+dot(3)+' Changer</span><span class="hint">'+dot(4)+' Montage surprise</span>')
 ui.querySelectorAll('[data-model]').forEach(b=>{b.disabled=filterStock&&!allowed('axe',+b.dataset.model);b.onclick=()=>{l.axe=+b.dataset.model;workshop(0)}})
 benchHint(at)
}
// A permanent, non-repeating crate pool, separate from the temporary survival deck.
function pool(){
 const items=[]
 Object.entries(gates).forEach(([k,req])=>req.forEach((x,i)=>{if(x==='case')items.push({k,i,code:k+'_'+i,tier:Deck.rarity(k,i)})}))
 return items
}
function awardCase(g,win,points,info){
 if(!win||!g.hits||g.idx<g.notes.length||(!info&&points<60)||mode==='practice'||mode==='tutorial')return []
 const shelf=data.crates??=[],fresh=pool().filter(c=>!shelf.includes(c.code)),results=[]
 const bonus=info?.crown||info?.kind==='saga'&&info.stage===5
 for(let n=0;n<(bonus?2:1)&&fresh.length;n++){
  const rare=fresh.filter(c=>c.tier>=3)
  const instruments=fresh.filter(c=>c.k==='axe')
  const list=n===1&&rare.length?rare:!shelf.length&&instruments.length?instruments:fresh
  const item=list[Math.floor(Math.random()*list.length)]
  results.push(item);shelf.push(item.code);fresh.splice(fresh.indexOf(item),1)
 }
 return results
}
function crateRibbon(items){
 if(!items?.length)return ''
 return '<div class="drop33">'+items.map(c=>'<span style="--rare:'+Deck.colors[c.tier]+'">'+icon('star')+' Coffre · '+options()[c.k][c.i]+' '+Deck.gradeTag(c.tier)+'</span>').join('')+'</div>'
}

const aliases=['Riot','Nova','Silex','Echo','Minuit','Zéphyr','Vénus','Flash','Vortex','Velours','Karma','Oslo','Furie','Quartz','Cobalt','Fantom']
const cleanName=v=>String(v||'').replace(/[\x00-\x1f<>]/g,'').trim().slice(0,16)
const kit=()=>({...base.look,skin:0,face:0,gear:0,lacquer:0,finish:0,markers:0})
const newArtist=i=>({name:aliases[i],look:{...kit(),body:[0,1,2,0][i],skin:[0,3,1,4][i],face:[0,3,2,1][i],gear:[0,1,2,1][i],fit:[0,1,0,1][i],head:[0,1,1,0][i],axe:[0,1,1,0][i],paint:i%2},best:0,gigs:0})
// Migrate the original musician and keep both the wardrobe and campaign keys.
if(!Array.isArray(data.artists)){
 data.artists=[{name:aliases[0],look:{...kit(),...data.look},best:data.best,gigs:data.songs},null,null,null]
 data.active=0
}
if(!data.artists[data.active])data.active=0
const musician=()=>data.artists[data.active]
data.look={...kit(),...musician().look}
const tabs=[['Identité','skin','face','head'],['Costume','fit','paint','gear'],['Scène','axe','trail','pedal']]
const palette=['#ffb637','#8ae7ff','#ff4524','#aefff3','#eb74ff']
const titleOf=a=>a.best>=100?'Légende':a.best>=50?'Virtuose':a.best>=20?'Soliste':a.gigs?'Révélation':'Première scène'
let draft,slot=0,tab=0,returnTo=()=>home(5),pending=[]
function dressing(back=()=>home(5),items=false){
 returnTo=back;slot=data.active;tab=0
 pending=Array.from({length:4},(_,i)=>{const a=data.artists[i]||newArtist(i);return {...a,look:{...kit(),...a.look}}})
 if(items){
  draft=pending[slot]
  return Pieces.open(draft.look,look=>{draft.look={...look};equip()},returnTo)
 }
 room(0)
}
function surprise(){
 const before={...draft.look}
 for(const k of keys){
  if(k==='skin'||k==='pedal'||k==='persona')continue
  const available=options()[k].map((v,i)=>i).filter(i=>allowed(k,i))
  draft.look[k]=available[Math.floor(Math.random()*available.length)]
 }
 if(['head','fit','axe','gear'].every(k=>draft.look[k]===before[k]))draft.look.head=before.head?0:1
 room(8);show()
}
function unlockHint(k){return '◆ '+options()[k][draft.look[k]]+' · '+need(k,draft.look[k])}
function equip(){
 const locked=keys.find(k=>!allowed(k,draft.look[k]))
 if(locked&&studioKeys.includes(locked))return studio(studioKeys.indexOf(locked))
 if(locked){if(workKeys.includes(locked)&&locked!=='axe'){atelier();return workshop(workKeys.indexOf(locked))}if(locked==='body')room(2);else{tab=tabs.findIndex(t=>t.includes(locked));room(tabs[tab].indexOf(locked)+3)}return}
 draft.name=cleanName(draft.name)||aliases[slot]
 data.active=slot;data.artists[slot]={...draft,look:{...draft.look}};data.look={...draft.look};store()
 clearTimeout(toastTimer);$('toast').className='';returnTo()
}
function orange(){if(tab===2&&focus===4)return atelier();show()}
function show(){
 const e=$('artistShow');if(!e)return
 e.classList.remove('roar','encore32');void e.offsetWidth;e.classList.add('roar','encore32')
}
function room(at=0){
 mode='loge';clear('wardrobe',returnTo)
 draft=pending[slot]
 const look=draft.look,opts=options(),total=Object.values(opts).flat().length,ink=Avatar.colors[look.paint]
 const pages=pending.map((a,i)=>{
  const active=i===slot,stored=data.artists[i]
  return '<button class="pass'+(active?' current':'')+'" data-slot="'+i+'" style="--color:'+Avatar.colors[a.look.paint]+'">'+
  (stored||active?Avatar.draw(a.look,true):'<strong>+</strong>')+'<div><small>'+('0'+(i+1))+(i===data.active?' •':'')+'</small><b class="clip">'+(stored||active?safe(a.name):'Créer')+'</b></div></button>'
 }).join('')
 const chooseSlot=choice('Artiste 0'+(slot+1)+' / 04',data.artists[slot]?(slot===data.active?'En scène':'Remplaçant'):'Créer un artiste',dir=>{slot=wrap(slot+dir,4);room(0)})
 const chooseName=choice('Nom de scène',draft.name||aliases[slot],dir=>{const i=aliases.indexOf(draft.name);draft.name=aliases[wrap(i+dir,aliases.length)];room(1)})
 const nameRow='<div class="nameBar">'+chooseName+'<button id="typeName" title="Saisir un nom au clavier">Écrire</button></div>'
 const build=choice('Silhouette',opts.body[look.body]+(allowed('body',look.body)?'':' ◆'),dir=>{look.body=wrap(look.body+dir,opts.body.length);room(2)})
 const group=btn(icon('prev')+tabs.map(([name],j)=>'<span data-tab="'+j+'" class="'+(tab===j?'chosen':'')+'">'+name+'</span>').join('')+icon('next'),dir=>{tab=wrap(tab+dir,3);room(3)},'choice sections31')
 const rows=tabs[tab].slice(1).map((k,i)=>{
  const ix=look[k],txt=opts[k][ix]
  return choice(labels[keys.indexOf(k)]+' '+Deck.gradeTag(Deck.rarity(k,ix)),txt+(allowed(k,ix)?'':' ◆'),d=>{look[k]=wrap(ix+d,opts[k].length);room(i+4);if(k==='trail')show()})
 }).join('')
 const apply=btn(icon('bolt')+(data.artists[slot]?'Enregistrer et équiper':'Créer et équiper'),equip,'cta')
 const bottom=btn('Look surprise',surprise)+btn('Réinitialiser',()=>{const a=data.artists[slot]||newArtist(slot);pending[slot]={...a,look:{...kit(),...a.look}};room(9)})+btn('Palmarès',album)+btn('Atelier',atelier,'btn entry33')+btn('Talents',()=>studio(),'btn entry40')
 const beams=Array.from({length:18},(_,i)=>'<i style="--r:'+(i*20)+'deg;--d:'+(i%3)*.046+'s"></i>').join('')
 const mirror='<div class="mirror style'+look.trail+'" id="artistShow" style="--tail:'+palette[look.trail]+'"><div class="disk"></div><div class="fanfare">'+beams+'</div><div class="heroFig">'+Avatar.draw(look)+'</div><div class="glowLine"></div><div class="sampleName"><small>'+(look.persona>=0?roleName(look.persona):titleOf(draft))+' · Série '+draft.best+'</small><span class="clip">'+safe(draft.name)+'</span></div><div class="passes">'+pages+'</div></div>'
 shell('<div class="dresser couture" style="--ink:'+ink+'">'+mirror+'<div class="closet"><div class="spread">'+title((Shop.skinFor(slot)?'Look sous le skin · '+Shop.skinFor(slot).name+'  /  ':'Création   /   ')+unlocked().length+' sur '+total+' débloqués','Artistes')+badge()+'</div>'+chooseSlot+'<div class="types32">'+nameRow+build+'</div>'+group+rows+'<p id="locked"></p>'+apply+'<div class="closetEnd">'+bottom+'</div></div></div>',at,'<span class="hint">'+dot(2)+dot(3)+' Changer</span><span class="hint">'+dot(4)+' Effet ou atelier sur Guitare</span>')
 ui.querySelectorAll('[data-slot]').forEach(b=>b.onclick=()=>{slot=+b.dataset.slot;room(0)})
 ui.querySelectorAll('[data-tab]').forEach(b=>b.onclick=e=>{e.stopPropagation();tab=+b.dataset.tab;room(3)})
 $('typeName').onclick=rename
 hint(at)
}
function rename(){
 if(page!=='wardrobe'||$('artistName'))return
 const bar=ui.querySelector('.nameBar')
 bar.innerHTML='<input type="text" maxlength="16" id="artistName" aria-label="Nom de scène" autocomplete="off" spellcheck="false"><button id="acceptName">OK</button>'
 const e=$('artistName');e.value=draft.name;e.focus();e.select()
 $('acceptName').onclick=()=>commitName(true)
}
function commitName(keep){
 const e=$('artistName');if(!e)return
 if(keep)draft.name=cleanName(e.value)||draft.name
 room(1)
}
function hint(i){
 if(page!=='wardrobe'||!$('locked'))return
 const k=i===2?'body':tabs[tab][i-3],look=draft.look,bad=keys.find(a=>!allowed(a,look[a]))
 const desc=['Jaune ou bleu pour choisir un artiste. Le point indique qui joue.', 'Jaune ou bleu pour les noms proposés. Touche N pour écrire le tien.', 'Identité, costume ou scène · change de rubrique avec jaune ou bleu.']
 let msg=desc[i]||'Les essais restent dans la loge jusqu’à l’enregistrement.'
 if(i===2)msg=allowed('body',look.body)?'Posture, silhouette et attitude de scène.':unlockHint('body')
 if(i===3)msg=desc[2]
 if(i>=4&&i<=6){
  const v=look[k]
  msg=({skin:'Choisis la carnation de ton artiste.',face:'Change son expression et son maquillage.',head:'Un nouveau profil pour ton portrait de scène.',gear:'Les accessoires animent aussi ton artiste en concert.',fit:'Ta tenue prend les couleurs de ta palette.',paint:'Change les couleurs de ta tenue et de ton instrument.',axe:'Orange ouvre l’atelier des guitares.',trail:'Appuie sur orange pour essayer la traînée.',pedal:v?Fight.relics[pedals[v]]?.[1]?.split('.')[0]+' hors combat.':'Son du morceau sans pédale supplémentaire.'})[k]
  if(Deck.cardFor(k,v))msg=Deck.cardFor(k,v).family+' · '+Deck.cardFor(k,v).text
  if(!allowed(k,v))msg=unlockHint(k)
 }else if(i===8)msg='Mélange les éléments débloqués en gardant ton teint et ta pédale.'
 else if(i===9)msg='Annule les essais de cet artiste et recharge sa dernière version.'
 else if(i===12)msg='Choisis ton pouvoir, ton compagnon, ton masque, tes tatouages et tes ailes.'
 else if(i===11)msg='Modifie la guitare, sa laque, son motif et les repères du manche.'
 else if(i===10)msg='Parcours tes coffres et retrouve les trophées de tes artistes.'
 if(bad&&(![2,4,5,6].includes(i)||allowed(k,look[k])))msg=unlockHint(bad)
 $('locked').textContent=msg
}

// Stage identities are independent of garments, guitar cosmetics and survival cards.
// -1 keeps the saved classic stance and leaves scoring unchanged.
const passives=[
 'Première parfaite de chaque phrase de boss · +1 en parade.',
 '+25 % de charge pour ton ultime.',
 '+15 % de points dès 25 notes de suite.',
 'Sous 40 PV, tes attaques font 25 % de dégâts en plus.',
 'Une fois par morceau, conserve ta série si elle atteint 10.',
 '+25 % de points sur les liaisons et les fins de tenue.'
]
const powers=['Parade éclair','Ovation','Accélérateur','Rage','Seconde chance','Legato']
const roleName=i=>Avatar.options.persona[i]||'Libre'
const roles=['Soleil d’acier','Supernova rose','Hyperfréquence','Éruption','Lune spectrale','Or symphonique']
const stamps=[
 'M4 5L11 9L19 5L12 13L13 20L8 19L9 13ZM9 3H13L11 7Z',
 'M2 7L8 11L11 3L15 11L21 7L18 17H5ZM5 19H18V21H5Z',
 'M3 7L7 3H16L21 8V15L16 20H7L3 16ZM7 9V14H17V9Z',
 'M2 2L7 9L11 7L15 9L21 2L19 13L14 19L11 21L8 19L3 13ZM6 12L10 15L9 12ZM13 15L17 12H14Z',
 'M19 17A9 9 0 1 1 12 2A8 8 0 0 0 19 17ZM17 3L18 6L21 7L18 8L17 11L16 8L13 7L16 6Z',
 'M7 6L20 2V14C20 19 12 19 13 15Q14 12 18 13V7L9 10V18C9 22 1 22 2 18Q3 15 7 16Z'
]
const studioKeys=['persona','familiar','mask','tattoo','wings']
let auditionLook,finale=false,studioFocus=0
function studio(at=0){
 auditionLook={...draft.look}
 finale=false
 renderStudio(at)
}
function studioTip(i){
 const slot=$('talentTip')
 if(!slot||!auditionLook)return
 studioFocus=i
 const l=auditionLook,k=studioKeys[i]
 const blocked=f=>f&&!allowed(f,l[f])
 const lock=blocked(k)?k:studioKeys.find(blocked)
 slot.classList.toggle('limit40',!!lock)
 if(lock&&i===6){slot.textContent='Retire les pièces à débloquer pour garder ce talent avec les accessoires disponibles.';return}
 if(lock){slot.textContent='◆ '+Avatar.options[lock][l[lock]]+' · '+need(lock,l[lock]);return}
 slot.textContent=[
  'Change de talent avec jaune et bleu. « Libre » conserve le style classique.',
  'Ton compagnon s’anime au rythme du morceau et accélère dès 25 notes.',
  'Le masque se superpose au visage. Retire-le pour retrouver ton maquillage.',
  'Les encres du bras scintillent sur le tempo du morceau.',
  'À 150 notes de suite, les ailes se déploient dans ta forme mythique.',
  'Retourne à la loge, puis enregistre pour jouer avec ce talent.',
  'Essaie les quatre accessoires assortis. Certains restent à débloquer.',
  'Orange bascule entre la scène et ta transformation à 150 notes.'
 ][i]||''
}
function showFinale(){
 if(page!=='persona')return
 finale=!finale
 const panel=$('personaView')
 panel.classList.toggle('awaken40',finale)
 panel.classList.toggle('encore32',finale)
 $('mythLabel').textContent=finale?'Forme mythique':'Série de 150'
 $('mythToggle').textContent=finale?'Scène normale':'Voir l’éveil'
}
function resumeStudio(){renderStudio(studioFocus)}
function renderStudio(at=0){
 mode='loge';clear('persona',()=>room(12))
 const l=auditionLook,p=l.persona,opts=Avatar.options,tint=Avatar.accents[p]||Avatar.colors[l.paint]
 const rows=studioKeys.map((k,i)=>{
  const v=l[k],txt=i===0?roleName(v):opts[k][v],shift=i===0?1:0
  return choice(labels[keys.indexOf(k)],txt+(allowed(k,v)?'':' ◆'),dir=>{
   l[k]=wrap(v+dir+shift,opts[k].length+shift)-shift
   renderStudio(i)
  })
 }).join('')
 const accept=btn(icon('bolt')+' Appliquer à '+safe(draft.name),()=>{
  const bad=studioKeys.findIndex(k=>!allowed(k,l[k]))
  if(bad>=0)return renderStudio(bad)
  for(const key of studioKeys)draft.look[key]=l[key]
  room(7);show()
 },'cta')
 const blocked=studioKeys.some(k=>!allowed(k,l[k]))
 const more=btn(blocked?'Garder les pièces libres':p===-1?'Retirer les effets':'Look signature',()=>{
  for(const key of studioKeys.slice(1)){
   if(!blocked)l[key]=p+1
   else if(!allowed(key,l[key]))l[key]=0
  }
  renderStudio(6)
 })+btn('<span id="mythToggle">'+(finale?'Scène normale':'Voir l’éveil')+'</span>',showFinale)
 const seals=stamps.map((d,i)=>'<button data-role40="'+i+'" style="--tone:'+Avatar.accents[i]+'" aria-label="'+roleName(i)+'" title="'+roleName(i)+'" aria-pressed="'+(p===i)+'"><svg viewBox="0 0 23 23"><path fill-rule="evenodd" fill="currentColor" d="'+d+'"/></svg><span>'+roleName(i)+'</span></button>').join('')
 const myth='<div class="myth40"><small id="mythLabel">'+(finale?'Forme mythique':'Série de 150')+'</small><b>'+(roles[p]||'Rappel')+'</b></div>'
 const card='<div class="card40'+(finale?' awaken40 encore32':'')+'" id="personaView"><div class="burst40"></div><div class="heroFig">'+Avatar.draw(l)+'</div>'+myth+'<div class="seals40">'+seals+'</div></div>'
 const power='<div class="power40"><small>'+(powers[p]||'Style libre')+'</small><p>'+(passives[p]||'Ta posture d’origine, sans bonus. Choisis un talent pour activer son pouvoir.')+'</p></div>'
 const controls=title(safe(draft.name)+'   /   Talents',roleName(p))+power+rows+'<p id="talentTip"></p>'+accept+'<div class="pair">'+more+'</div>'
 shell('<div class="talent40" style="--tint:'+tint+'">'+card+'<div class="studio40 stack">'+controls+'</div></div>',at,'<span class="hint">'+dot(2)+dot(3)+' Changer</span><span class="hint">'+dot(4)+' Forme mythique</span>')
 ui.querySelectorAll('[data-role40]').forEach(b=>b.onclick=()=>{l.persona=Number(b.dataset.role40);renderStudio(0)})
 studioTip(at)
}
function live(g){
 const tier=g.combo>=150?2:g.combo>=25?1:0
 if(g.artistTier===tier)return
 const scene=$('battle')
 if(!scene)return
 g.artistTier=tier
 scene.classList.toggle('pulse40',tier>0)
 scene.classList.toggle('awaken40',tier===2)
}
function victory(look=data.look){
 const p=look.persona
 return '<div class="artistWin40" style="--ink:'+(Avatar.accents[p]||Avatar.colors[look.paint])+'"><div class="disk"></div><div class="heroFig">'+Shop.display(look)+'</div><strong>'+(Shop.skin()?.name||roleName(p))+'</strong></div>'
}
// Shared across artists, earned per model. A new tier changes the hardware in every view.
const thresholds=[100,400,1200],ranks=['Brute','Argent','Or','Prisme']
const countPerfect=i=>Number(data.guitarPerfect?.[i])||0
function mastery(i){return thresholds.filter(n=>countPerfect(i)>=n).length}
function instrumentXP(i){
 const tier=mastery(i),count=countPerfect(i),goal=thresholds[tier]
 return '<b class="rank40 rank40-'+tier+'">'+ranks[tier]+' &nbsp; · &nbsp; '+count+(goal?' / '+goal:'')+' parfaites'+(goal?' &nbsp; → &nbsp; '+ranks[tier+1]:' &nbsp; ★')+'</b>'
}

function flare(big){
 const node=$('stageGlow')
 if(!node||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return
 const kind=(session?.look||data.look).gear%5,volume=big?1:.76
 const configs=[
  [{transform:'rotate(-26deg) scale(.5)'},{transform:'rotate(9deg) scale(1.17)'},{transform:'rotate(36deg) scale(1.33)'}],
  [{transform:'scaleX(.45) scaleY(.18)'},{transform:'scaleX(1.2) scaleY(1.1)'},{transform:'scaleX(1.4) scaleY(.1)'}],
  [{transform:'rotate(-35deg) scale(.54)'},{transform:'rotate(20deg) scale(1.15)'},{transform:'rotate(85deg) scale(1.3)'}],
  [{transform:'scale(.48,.94)'},{transform:'scale(1.25,1)'},{transform:'translateY(-11%) scale(1.37,.85)'}],
  [{transform:'scale(1,.3)'},{transform:'translateY(-7%) scale(1.05,1.27)'},{transform:'translateY(-24%) scale(.77,1.4)'}]
 ]
 node.getAnimations().forEach(a=>a.cancel())
 node.animate(configs[kind].map((f,i)=>({...f,opacity:i===1?volume:0,offset:[0,.26,1][i]})),{duration:big?820:535,easing:'ease-out'})
}
function aura(look=data.look){
 return '<i id="stageGlow" class="aura'+look.gear+'" style="--tint:'+Avatar.colors[look.paint]+'"></i>'
}
// All 24 permanent drops can be previewed including locked pieces.
// Keep only indices in the save file. Reuse the same renderer as the show.
let shelfPage=0,chosenShelf=0
function trophies(){
 const codes=data.crates||[],list=pool()
 const pos=c=>codes.indexOf(c.code)
 return list.sort((a,b)=>pos(b)-pos(a))
}
function prizeLook(c){
 let l={...draft.look,[c.k]:c.i}
 if(c.k==='axe')l.finish=0
 return l
}
function displayPrize(i){
 if(page!=='caches33'||!$('prizeView'))return
 if(i>5){$('prizeHint').textContent=i===6?'Change de page avec le jaune et le bleu. Les gains les plus récents viennent en premier.':'Retourne dans la loge pour enregistrer les changements.';return}
 const c=trophies()[shelfPage*6+i],l=prizeLook(c),owned=allowed(c.k,c.i)
 const closeup=workKeys.includes(c.k),name=options()[c.k][c.i]
 chosenShelf=i
 const label=labels[keys.indexOf(c.k)]
 $('prizeView').style.setProperty('--metal',Deck.colors[c.tier])
 $('prizeView').innerHTML='<div class="sequence33"><small>'+label+' &nbsp; / &nbsp; '+(owned?'En stock':'À gagner')+'</small>'+Deck.gradeTag(c.tier)+'</div><div class="model33">'+name+'</div><div class="'+(closeup?'zoom33':'trophy33')+'">'+(closeup?Avatar.instrument(l):Avatar.draw(l))+'</div>'
 $('prizeHint').textContent=owned?'Vert pour essayer sur '+draft.name+'. Enregistre ensuite dans la loge.':'Bats un boss ou termine un concert à 60/100 pour gagner une pièce inédite.'
}
function vault(p=0,i=0){
 shelfPage=wrap(p,4);chosenShelf=Math.min(i,5)
 mode='loge';clear('caches33',album)
 const first=shelfPage*6,list=trophies().slice(first,first+6)
 const rows=list.map((c,j)=>{
  const unlocked=allowed(c.k,c.i)
  return btn('<span class="medal32">'+icon(workKeys.includes(c.k)?'bolt':'star')+'</span><div><b>'+options()[c.k][c.i]+'</b><small>'+labels[keys.indexOf(c.k)]+' · '+Deck.grades[c.tier]+'</small></div><strong>'+(unlocked?'✓':'◆')+'</strong>',()=>{
   if(!unlocked){toast('Cette pièce se trouve dans un coffre.');return}
   draft.look=prizeLook(c)
   if(c.k==='head')tab=0
   else tab=workKeys.includes(c.k)?2:1
   room(7);show()
  },'slot32 choice'+(unlocked?' active':''),'style="--rare:'+Deck.colors[c.tier]+'"')
 }).join('')
 const pages=choice('Collection','Page '+(shelfPage+1)+' sur 4',d=>vault(shelfPage+d,0))
 shell('<div class="bench33 vault33"><div class="drawing33" id="prizeView"></div><div class="benchControls stack">'+title('Butin permanent    /    '+(data.crates?.length||0)+' sur 24','Les coffres')+'<div class="slotGrid32">'+rows+'</div>'+pages+'<p id="prizeHint"></p>'+btn('Retour à la loge',()=>room(10),'cta')+'</div></div>',i,'<span class="hint">'+dot(2)+dot(3)+' Page</span><span class="hint">'+dot(4)+' Page suivante</span>')
 displayPrize(chosenShelf)
}
function flip(dir){vault(shelfPage+dir,chosenShelf)}
function resumeVault(){vault(shelfPage,chosenShelf)}

function album(){
 clear('album',()=>room(10))
 const medals=Foes.list.map((m,i)=>'<div class="medal '+(data.defeated.includes(i)?'got':'')+'" style="--ink:'+m.color+'">'+Foes.art(i)+'<b>'+m.name+'</b><small>'+(data.defeated.includes(i)?'Vaincu':'À défier')+'</small></div>').join('')
 let rows=[['Concerts',data.songs],['K.O.',data.kos],['Série max.',data.best],['Parfaites',data.perfect],['Survie',data.chapter+'/10'],['Défis du jour',data.daily]]
 shell('<div class="spread">'+title('La loge  /  Carrière','Palmarès')+badge()+'</div><div class="trophies">'+medals+'</div><div class="stats">'+rows.map(([label,v])=>'<div class="stat"><small>'+label+'</small><strong>'+v+'</strong></div>').join('')+'</div><p>Cartes de Survie · '+(data.collection?.length||0)+'/22 &nbsp; · &nbsp; Coffres '+(data.crates?.length||0)+'/'+pool().length+' &nbsp; · &nbsp; Bats un boss ou atteins 60/100 en concert.</p><div class="actions">'+btn('Retour à la loge',()=>room(10),'cta')+btn('Voir les coffres',()=>vault(0,0))+btn('Replays',()=>Legends52.open(()=>{mode='loge';album()},2))+btn('Accueil',()=>home())+'</div>')
}
return {data,roleName,mastery,passives,live,victory,studio,studioTip,showFinale,resumeStudio,displayPrize,flip,resumeVault,vault,allowed,options,unlocked,pool,atelier,workshop,benchHint,mixAxe,orange,flare,aura,musician,show,rename,commitName,earn,store,ribbon,badge,hero,dressing,hint,room,album,pedals,level}
})()
