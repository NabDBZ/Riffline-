window.Shop=(()=>{
'use strict'
const families=['3D','Or 3D','Anime','Cartoon','Comics','Pixel art','Manga N&B']
const tiers=['Inclus','Rare','Épique','Légendaire','Mythique']
const inks=['#73fbbc','#75dfff','#c7a1ff','#ffca54','#ff679a']
const models=[
 ['Anubis','Un gardien en obsidienne sous le soleil d’or.','#f2b42c',950],
 ['Tube cathodique','Un écran qui refuse de s’éteindre.','#f57a30',0],
 ['Bathysphère','Scaphandre de cuivre et blues des abysses.','#39bfb9',600],
 ['Rouge démon','Le batteur des enfers est passé à la guitare.','#eb4651',520],
 ['Lune de miel','Un essaim électrique dans deux petites ailes.','#ffb821',380],
 ['Lapin supersonique','À l’écoute des fréquences interdites.','#fb82c7',560],
 ['Midas','Une boule disco de métal précieux sur pattes.','#ffc94c',990],
 ['Mecha zéro','Le dernier concert de la brigade orbitale.','#598bed',680],
 ['Grand Arpège','Son chapeau cache une gamme inconnue.','#a578f6',650],
 ['Renard laqué','Neuf vies, six cordes et un masque en porcelaine.','#eb5452',710],
 ['Dragon de jade','Des ailes de vitrail sur un ampli de poche.','#63d773',800],
 ['Phénix impérial','Le feu des projecteurs réveille ses ailes dorées.','#ff922c',1100]
]
const drawn=[
 ['Vitesse lumière','Riff de départ sur le circuit de minuit.','#ff8740',0],
 ['Sabre écarlate','Une lame de scène forgée dans la soie.','#f44951',900],
 ['Méduse','Imperméable néon et guitare bioluminescente.','#5de7dc',740],
 ['Givre','Solo de cristal sur les toits de la ville.','#799fff',470],
 ['Velours acide','Le rouge à lèvres qui fait fondre les amplis.','#fc66b1',650],
 ['Archonte','Ses ailes de jais cachent un archet en or.','#db9f62',920],
 ['Radio Joe','La première radio qui choisit elle-même ses chansons.','#fd9638',390],
 ['Don Épine','Du swing, du soleil et quelques piquants.','#c2d953',430],
 ['Capitaine Huit','Six cordes et huit bras pour le grand large.','#4cafea',610],
 ['Bémol','Un fantôme qui hante les loges depuis 1932.','#ac84f6',0],
 ['Pièce bonus','Sa dernière vie dure le temps d’un solo.','#f3c548',620],
 ['Miss Morille','Deux manches pour un numéro de cabaret.','#ff6f4a',570],
 ['Requin punk','Le grand blanc du skatepark.','#46c4fc',420],
 ['Haute tension','Chaque accord allume un quartier entier.','#da6ef4',550],
 ['Racine','Acoustique sauvage et distorsion végétale.','#91c658',640],
 ['Vide sidéral','Les galaxies dansent dans sa visière.','#f777b7',780],
 ['La Mort rouge','Le dernier rappel de la cantina.','#ee5640',850],
 ['El Trueno','Champion du monde des prises électriques.','#f43a8b',520],
 ['Sire Croâ','Chevalier du lac et virtuose des marais.','#7cb1f2',0],
 ['Turbo Rose','Une guitare plus puissante que son réacteur.','#fc71d0',740],
 ['Croco flip','Grind sur la rampe du premier rang.','#4ad798',480],
 ['Minuit moins une','Un sortilège à trois accords.','#9870fc',390],
 ['Tigre blanc','La montagne répond à son shamisen.','#ff625b',790],
 ['Piège à riffs','Un trésor qui mord dès la première note.','#f8bd5b',620],
 ['Double Six','La reine du damier grille les feux de minuit.','#f8f7f2',0],
 ['Minuit pile','Un détective qui cherche le silence entre les notes.','#d7dbde',470],
 ['Avalanche','Chaque rugissement décroche une corniche.','#fdfbf7',760],
 ['Étoile filante','Ses manches dessinent des constellations en plein solo.','#ececee',590],
 ['Larsen','Un mur de son en cuir et en acier.','#e7e7e7',690],
 ['Kitsune blanc','Un masque de renard dans une tempête d’encre.','#faf9f5',850]
]
const actors=models.concat(drawn,[
 ['Pogo','Livreur express de Port-Cassette. La ponctualité attendra.','#ff797f',995],
 ['Vigie','Gardien du phare. Il garde aussi les secrets de la digue.','#64f6db',1200],
 ['Nacre','Son scaphandre est réglé sur la fréquence des vagues.','#20efdb',850],
 ['Bitume','La basse du récif, deux pinces et seize pixels de rage.','#ff7959',925]
]).map(([name,info,color,cost],i)=>({name,info,color,cost,i,key:'c'+i,three:i<12||i===42||i===43,ink:i>=36&&i<42,art:i>=42?[0,0,2,5][i-42]:i<12?+[0,6,11].includes(i):2+Math.floor((i-12)/6)}))
Encore.extend(actors)
Cart.extend(actors,Encore.table)
Cast52.extend(actors,Encore.table)
const sets=Worlds.sets.map(([name,kind,color,info,cost],i)=>({name,kind,color,info,cost,i,key:'s'+i,scene:true}))
const all=actors.concat(sets,Stock.all),byKey=Object.fromEntries(all.map(v=>[v.key,v]))
for(const v of all)v.season=v.scene?v.i>=10:v.part?(v.part==='axe'?v.n>48&&v.n<=54:v.n>36&&v.n<=38):v.i>=42&&v.i<=45
const storeOnly=v=>!v.season
const storage='riffline.boutique.v1',slot=()=>Career.data.active
const initial=()=>({picks:1500,owned:[],skins:{},wall:-1,fav:[],earned:0,paid:0,champions:[],metal:{},patterns:{},loadout:{},loadout42:{},looks:{}})
let data={...initial(),...read(storage,{})}
const owns=v=>!!v&&(v.pogoWins?Cast52.unlocked(v):!v.season&&!v.cost||data.owned.includes(v.key))
const access=(key,n)=>n===0||owns(Stock.find(key,n))
function rarity(v){
 if(v.pogoWins)return v.pogoWins>=8?4:v.pogoWins>=5?3:v.pogoWins>=3?2:1
 if(!v.cost)return 0
 const cuts=!v.part?[500,750,950]:v.part==='axe'?[360,490,610]:[170,230,320]
 return 1+cuts.filter(min=>v.cost>=min).length
}
const unlocked=v=>data.champions.includes(v.key)
const gilded=v=>v.three&&!v.scene&&unlocked(v)&&data.metal[slot()+'-'+v.key]
const skinFor=i=>{const v=byKey[data.skins[i]];return owns(v)&&!v.scene&&!v.part?v:null}
const skin=()=>skinFor(slot())
function design(v=skin()){
 const o={...Rack.base,...(data.loadout42[slot()]||data.loadout[slot()]),...Rack.standard,...data.patterns[slot()+'-'+v?.key]}
 for(const key of Stock.fields)if(!access(key,o[key]))o[key]=0
 return o
}
function style(v=skin(),back=draw){
 Rack.open(v,back,design(v),s=>v?sprite(v,true,s):Avatar.draw({...Career.data.look,rack41:s}),s=>transact(r=>{
  if(Stock.fields.some(k=>!access(k,s[k])))return false
  const {axe,hat,shoes,jacket,pose,tint,body,fx}=s
  r.loadout42[slot()]={axe,hat,shoes,jacket}
  if(v)r.patterns[slot()+'-'+v.key]={pose,tint,body,fx}
 }))
}
const token='<svg class="pick41" viewBox="0 0 42 42" aria-hidden="true"><path fill="#ba6710" d="M3 12C5 3 35 1 39 12Q39 30 22 41Q5 33 3 12Z"/><path fill="#ffd64d" stroke="#fff397" stroke-width="2" d="M3 10Q5 0 21 2Q37 1 39 10Q39 24 22 37Q5 25 3 10Z"/><path fill="#8b4317" d="M19 8h10l-7 8h5L14 30l4-11h-6z"/></svg>'
const balance=()=>token+'<b>'+num(data.picks)+'</b>'
function transact(fn){
 const next=JSON.parse(JSON.stringify(data))
 if(fn(next)===false)return false
 try{localStorage.setItem(storage,JSON.stringify(next))}
 catch{toast('Enregistrement indisponible. Aucune modification.');return false}
 data=next;return true
}
function earn(g,won){
 if(!g||g.paid41||['tutorial','practice'].includes(mode)||!g.hits||!g.notes.length)return
 g.paid41=true
 const done=g.idx>=g.notes.length,ratio=g.hits/g.notes.length
 if(!done||ratio<.25)return
 const quality=grade(g,true),span=Math.max(0,g.to-g.from)
 const pay=Math.round((45+1.35*quality+Math.min(50,g.best*.6)+(quality>=95?35:0)+(g.fight?.ko?65:0))*clamp(span/145,.2,1)*(won?1:0.6))
 const act=g.cart?.artist>=0?byKey["c"+g.cart.artist]:skin(),newGold=act&&act.three&&!unlocked(act)&&quality>=80&&won&&span>=60
 if(pay>0&&transact(r=>{r.earned+=pay;r.picks+=pay;if(newGold)r.champions.push(act.key)})){
  if(newGold){g.gold41=act.name;Alerts.send('Finition or débloquée',[act.name])}
  g.coins41=pay

 }
}
// Older saves have already received every crossed tier. Only future unlocks
// populate the inbox. Claiming changes the ledger and balance in one transaction.
const season={
 read:()=>JSON.parse(JSON.stringify(data.s1||{xp:0,stars:[],seen:false,tracks:[]})),
 pending:()=>Object.keys(data.passInbox||{}).map(Number).sort((a,b)=>a-b),
 write:(state,loot)=>transact(r=>{
  const previous=r.s1?.xp||0
  if(previous>state.xp||!Number.isFinite(state.xp)||state.xp>2400)return false
  const start=Math.floor(previous/100)
  if(Math.floor(state.xp/100)-start!==loot.length)return false
  r.passInbox??={}
  for(const [i,prize] of loot.entries()){
   if(!byKey[prize]?.season&&!(Number.isInteger(prize)&&prize>0))return false
   r.passInbox[start+i]=prize
  }
  r.s1=state
 }),
 claim:(ids,rewards)=>{
  if(!ids.length)return false
  return transact(r=>{
   for(const index of ids){
    const p=r.passInbox?.[index]
    if(p==null||p!==rewards[index]||index>=Math.floor((r.s1?.xp||0)/100))return false
    if(Number.isInteger(p)&&p>0){r.picks+=p;r.earned+=p}
    else if(byKey[p]?.season){if(!r.owned.includes(p))r.owned.push(p)}
    else return false
    delete r.passInbox[index]
   }
  })
 }
}

const payout=g=>g?.coins41?'<span class="pay41">'+token+'+'+g.coins41+(g.tideXP?' · +'+g.tideXP+' XP S1':'')+(g.gold41?' · Finition or débloquée':'')+'</span>':''
const rects=[
 [[4,0,392,609],[402,0,416,609],[821,0,433,609],[0,620,409,634],[421,619,396,635],[826,620,428,634]],
 [[0,0,411,601],[422,0,396,601],[819,0,435,601],[0,642,395,612],[394,645,409,609],[810,640,444,614]],
 [[0,0,404,619],[407,0,418,619],[826,0,428,619],[0,630,402,624],[404,630,418,624],[824,630,430,624]],
 [[0,0,417,600],[418,0,425,600],[841,0,413,600],[0,662,418,592],[412,662,418,592],[829,662,425,592]],
 [[0,0,384,620],[384,0,422,620],[806,0,448,620],[0,633,395,621],[395,633,419,621],[814,633,440,621]]
]
const sheet=['anime','toon','comic','pixel','manga']
function sprite(v,live=false,custom=null){
 if(!v)return ''
 if(v.part)return Stock.render(v,live)
 if(v.scene)return Worlds.markup(v.i,live)
 if(v.three){
  if(live)return Players.compose(v,custom||design(v),'<div class="model41" data-model41="'+v.i+'" data-gilt="'+(gilded(v)?1:0)+'"></div>')
  return '<img class="still41" draggable="false" data-mesh41="'+v.i+'" alt="">'
 }
 if(v.i>=44)return live?Players.compose(v,custom||design(v),'',[0,0,320,400]):'<canvas class="still41" width="260" height="325" data-duo="'+v.i+'"></canvas>'
 const idx=v.i-12,col=Math.floor(idx/6),[x,y,w,h]=rects[col][idx%6]
 const art='<svg class="cut41 atlas'+col+'" viewBox="'+[x,y,w,h].join(' ')+'" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><svg x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" overflow="hidden"><image href="atlas/'+sheet[col]+'.png" width="1254" height="1254" x="'+(-x)+'" y="'+(-y)+'"/></svg></svg>'
 return live?Players.compose(v,custom||design(v),art,[x,y,w,h]):art
}
const display=(look,inPlay=false)=>skin()?'<div class="wear41" style="--paint41:'+skin().color+'">'+sprite(skin(),true)+'</div>':(inPlay?Avatar.draw({...look,rack41:design(null)}):Avatar.draw({...look,rack41:design(null)}))
function mounted(){
 Foundry.stop()
 Stock.paint(ui)
 if(page==='market'||page==='marketShow'||page==='locker'||page.startsWith('season')){
  for(const el of ui.querySelectorAll('[data-duo]'))Duo.draw(el,+el.dataset.duo,{},{time:0,beat:.1,hit:0,swing:0,fret:2})
  for(const e of ui.querySelectorAll('[data-favorite]'))e.onclick=ev=>{ev.stopPropagation();star(e.dataset.favorite)}
  for(const e of ui.querySelectorAll('img[data-mesh41]'))e.src=Foundry.thumbnail(+e.dataset.mesh41,e.hasAttribute('data-outfit')?closet.saved(+e.dataset.outfit):null)
  for(const e of ui.querySelectorAll('.static421'))Players.still(e)
 }
 if(['home','market','marketShow','marketBuy','locker'].includes(page)||page.startsWith('season'))Worlds.refresh()
 if(page==='game'||!hud.hidden||ui.querySelector('[data-model41]'))Foundry.attach()
 Players.attach()
}
function wallpaper(){
 const w=sets[data.wall]
 return w&&owns(w)?'<div class="wall41">'+Worlds.markup(w.i,true)+'</div>':''
}
let tab=0,category=0,stock=0,order=0,at=0,start=0,current=null,previous=()=>home(9)
const labels41=['Skins','Décors','Collection','Guitares','Tenues','★ Favoris']
const sequence=[0,3,4,1,2,5]
const categoryList=(id=tab)=>id===0?['Tous les styles',...families,'Cartouche 16','Face B']:id===3?['Toutes les séries',...new Set(Stock.instruments.filter(storeOnly).map(v=>v.kind))]:id===4?['Tous les styles',...Stock.themes]:id===2||id===5?['Tous les articles','Skins','Guitares','Chapeaux','Vestes','Chaussures','Décors']:['Tous les décors']
const uniqueCount=items=>new Set(items.map(Encore.family)).size
const counts=()=>[uniqueCount(actors.filter(storeOnly)),sets.filter(storeOnly).length,uniqueCount(all.filter(owns)),Stock.instruments.filter(storeOnly).length,Stock.outfits.filter(storeOnly).length,uniqueCount(data.fav.map(k=>byKey[k]).filter(Boolean))]
const filter=['Tous','À acheter','Possédés','Favoris']
const featured=[217,218,219,220,221,222,223,224,225,226,...Cart.ids,46,47,48,94,95,96,97,118,119,120,49,50,51,52,53,121,124,127,130]
const plan=[...featured,...Array.from({length:actors.length-46},(_,i)=>i+46).filter(i=>!featured.includes(i)),36,37,38,39,40,41,13,0,30,18,27,5,35,14,1,20,24,31,17,6,22,10,2,26,34,12,15,7,25,23,9,16,28,32,19,11,29,21,3,33,4,8]
const pageSize=8
const types42=['Tout','Chapeaux','Vestes','Chaussures']
const orders42=['Sélection','Prix ↑','Prix ↓','A → Z']
let sub=0,restoreFilters=null,albumSlot=0
const identity=v=>byKey[Encore.family(v)]||v
const styleName=v=>v.cart?Cart.looks[Encore.table[v.i].look]:v===identity(v)?'Original':v.name.split(' · ').at(-1)
let shown=Encore.group([]),inspected=[],lastStyle=null
function listing(id,subtype,style,owned,sort){
 let row=id===0?plan.map(i=>actors[i]):id===1?sets.slice():id===2?all.filter(owns):id===3?Stock.instruments.slice():id===4?Stock.outfits.slice():data.fav.map(k=>byKey[k]).filter(Boolean)
 // A pass original joins its purchasable alternatives only once claimed.
 if(id===0){
  const featuredRoots=new Set(row.map(Encore.family))
  row.push(...actors.filter(v=>v.season&&owns(v)&&featuredRoots.has(v.key)))
 }
 if([1,3,4].includes(id))row=row.filter(storeOnly)
 if(id===4&&subtype)row=row.filter(v=>v.part===['','hat','jacket','shoes'][subtype])
 if(style){
  if(id===0)row=row.filter(v=>style===families.length+2?v.cast52:style===families.length+1?v.cart:v.art===style-1||style===1&&v.three)
  if(id===3||id===4)row=row.filter(v=>v.kind===categoryList(id)[style])
  if(id===2||id===5)row=row.filter(v=>style===1?!v.part&&!v.scene:style===6?v.scene:v.part===['','','axe','hat','jacket','shoes'][style])
 }
 if(owned===1&&id!==2)row=row.filter(v=>!owns(v)&&!v.pogoWins)
 if(owned===2)row=row.filter(owns)
 if(owned===3)row=row.filter(v=>data.fav.includes(v.key))
 if(sort===1||sort===2)row.sort((a,b)=>sort===1?a.cost-b.cost:b.cost-a.cost)
 const priced=sort===1||sort===2
 const grouped=Encore.group(row,priced?[]:[skin()?.key,lastStyle],priced||id===5)
 if(sort===3)grouped.row.sort((a,b)=>identity(a).name.localeCompare(identity(b).name,'fr'))
 return grouped
}
function choices(){return shown.row}
function section(n){sub=n;at=start=0;draw()}
function filters(){
 let type=sub,c=category,o=order,k=stock
 const dialog=(j=0)=>{
  clear('marketFilters',draw)
  const values=categoryList(tab)
  const kind=tab===4?choice('Pièces',types42[type],d=>{type=wrap(type+d,4);dialog(focus)}):''
  const cat=values.length>1?choice(tab===2||tab===5?'Rayon':'Style',values[c],d=>{c=wrap(c+d,values.length);dialog(focus)}):''
  const have=tab===2?[0,3]:tab===5?[0,1,2]:[0,1,2,3]
  const owned=choice('Disponibilité',filter[k],d=>{k=have[wrap(have.indexOf(k)+d,have.length)];dialog(focus)})
  const sort=choice('Trier par',orders42[o],d=>{o=wrap(o+d,orders42.length);dialog(focus)})
  const n=listing(tab,type,c,k,o).row.length
  const show=btn('Afficher · '+n+' article'+(n>1?'s':''),()=>{category=c;sub=type;stock=k;order=o;at=start=0;draw()},'cta')
  const reset=btn('Effacer les filtres',()=>{c=type=k=o=0;dialog(0)})
  shell('<div class="cash41 filterBox42 stack">'+title('Boutique  /  '+labels41[tab],'Filtres')+kind+cat+owned+sort+show+reset+'</div>',j,'<span class="hint">'+dot(2)+dot(3)+' Modifier</span>')
 }
 restoreFilters=()=>dialog(0);dialog()
}
function wardrobe(){Locker.open(draw,true)}
function shorts(){return tab===5?looks():wardrobe()}
function star(key){
 const v=byKey[key]
 if(page!=='market'||!v)return
 if(transact(r=>{r.fav=r.fav.includes(key)?r.fav.filter(k=>k!==key):[key,...r.fav]}))draw()
}
function looks(n=albumSlot,confirm=false,ix=0){
 albumSlot=n
 const key=slot()+'-'+n,stored=data.looks[key]
 const entry=stored&&!confirm?stored:{skin:skin()?.key,gear:design(),gilt:skin()?!!gilded(skin()):false}
 const who=byKey[entry.skin],outfit=entry.gear
 const art=who?sprite(who,true,outfit).replace(/data-gilt="[01]"/,'data-gilt="'+(+!!entry.gilt)+'"'):Avatar.draw({...Career.data.look,rack41:outfit})
 const label=who?.name||'Artiste de la loge'
 const reset=()=>looks(n)
 clear('marketLooks',confirm?reset:draw)
 function put(){
  if(wearLook(snapshot(),n)){looks(n);toast('Look '+(n+1)+' enregistré')}
 }
 function wear(){
  if(wearLook(entry)){looks(n);toast('Look '+(n+1)+' équipé')}
 }
 const selection=choice('Emplacement','0'+(n+1)+' / 04'+(stored?'':' · Libre'),d=>looks(wrap(n+d,4)))
 const rows=Stock.fields.map(k=>'<div><span>'+Stock.parts[k]+'</span><b>'+(Stock.find(k,outfit[k])?.name||'D’origine')+'</b></div>').join('')
 const controls=confirm?btn('Confirmer le remplacement',put,'cta')+btn('Annuler',reset):selection+
  (stored?btn('Équiper ce look',wear,'cta'):'')+btn(stored?'Remplacer par ma tenue':'Garder ma tenue ici',stored?()=>looks(n,true):put,stored?'btn':'cta')+btn(tab===5?'Retour aux favoris':'Retour à la boutique',draw)
 shell('<div class="inspect41 look42" style="--series:'+(who?.color||'#5bedd7')+';--rare:#ffdb77"><section><div class="vitrine41"><div class="badge41">'+label+'</div><div class="preview41">'+art+'</div></div></section><div class="buySide41 stack">'+title(safe(Career.musician().name)+'  /  '+(confirm?'Nouvelle tenue':stored?'Look mémorisé':'Tenue portée'),confirm?'Remplacer ?':'Mes looks')+'<div class="outfit42">'+rows+'</div>'+controls+'</div></div>',ix,'<span class="hint">'+dot(2)+dot(3)+' Emplacement</span>')
}
const tag=v=>v.cast52?'Face B · 3D':v.cart?'3D · '+Cart.looks[Encore.table[v.i].look]:v.edition?(v.art>1?'3D · '+families[v.art]:'Série 3D'):v.part?(v.part==='axe'?v.kind:Stock.parts[v.part]+' · '+v.kind):v.scene?v.kind:families[v.art]
const picked=v=>v.part?design()[v.part]===v.n:v.scene?(cfg.house===16+v.i||data.wall===v.i):v===skin()
const state=v=>picked(v)?(v.scene?(cfg.house===16+v.i&&data.wall===v.i?'Les deux':cfg.house===16+v.i?'En scène':'Fond actif'):'Équipé'):owns(v)?'Acquis':v.pogoWins?Cast52.label(v):balanceFor(v)
const balanceFor=v=>token+' '+num(v.cost)
const price=v=>'<span class="cost41">'+state(v)+'</span>'
const styleCount=list=>list.length+' styles'
const ownership=list=>list.filter(owns).length+' / '+list.length+' acquis'
function card(v){
 const fav=data.fav.includes(v.key),styles=shown.styles(v)
 const badge=styles.length>1?styleCount(styles):tag(v)
 const name=styles.length>1?identity(v).name:v.name
 const ticket=styles.length>1&&styles.some(owns)&&!picked(v)&&order!==1&&order!==2?'<span class="cost41">'+ownership(styles)+'</span>':price(v)
 return btn('<div class="sheet41">'+sprite(v)+'</div><small>'+badge+'</small><span class="star41 '+(fav?'faved42':'')+'" data-favorite="'+v.key+'" title="'+(fav?'Retirer des favoris':'Ajouter aux favoris')+' · F">'+(fav?'★':'☆')+'</span><div class="ticket41"><b>'+name+'</b>'+ticket+'</div>',()=>inspect(v),'slot41'+(v.part?' prop42':'')+(v.ink?' ink42':'')+(v.scene?' set41':'')+(picked(v)?' equipped41':''),'style="--series:'+v.color+';--rare:'+inks[rarity(v)]+'"')
}
function hint(i){
 if(page!=='market')return
 const row=choices(),v=row[start+i]
 if(!v)return
 if(at===i&&current===v&&$('focus41').firstElementChild)return
 at=i;current=v
 const view=$('focus41'),styles=shown.styles(v)
 view.classList.toggle('ink42',!!v.ink)
 view.style.setProperty('--series',v.color)
 view.style.setProperty('--rare',inks[rarity(v)])
 view.innerHTML=showpiece(v)+'<div class="handle41"><span>'+price(v)+'</span><button onclick="Shop.inspect()" class="cta">'+(styles.length>1?'Voir les '+styleCount(styles):v.scene?'Voir le décor':v.three?'Essayer en 3D':'Essayer')+icon('next')+'</button></div>'
 if(!mounting){Stock.paint(view);Worlds.refresh();Foundry.attach();Players.attach()}
}
function tryOn(v){
 const model=skin(),draft={...design(),[v.part]:v.n}
 return model?sprite(model,true,draft):Avatar.draw({...Career.data.look,rack41:draft})
}
function showpiece(v,wear=false){
 const gem=rarity(v)
 return '<div class="vitrine41 '+(v.scene?'set41':'')+'"><div class="badge41"><i></i>'+tiers[gem]+' <span> / </span> '+tag(v)+'</div><div class="preview41">'+(wear?tryOn(v):sprite(v,true))+'</div></div><div class="naming41"><h2 class="'+(v.name.length>19?'long50':'')+'">'+v.name+'</h2><p>'+v.info+'</p></div>'
}
function filterBtn(label,n){
 return '<button class="filter41" onclick="Shop.change('+n+')">'+label+icon('next')+'</button>'
}
let mounting=false
function draw(){
 mode='market';clear('market',previous)
 shown=listing(tab,sub,category,stock,order)
 const row=choices(),count=counts()
 if(start>=row.length)start=Math.max(0,Math.floor((row.length-1)/pageSize)*pageSize)
 const segment=row.slice(start,start+pageSize)
 at=clamp(at,0,Math.max(0,segment.length-1));current=segment[at]
 const pages=Math.max(1,Math.ceil(row.length/pageSize))
 let chips=sequence.map(i=>'<button class="'+(i===tab?'here41':'')+'" onclick="Shop.tab('+i+')">'+labels41[i]+' <span>'+count[i]+'</span></button>').join('')
 chips+='<button onclick="Shop.wardrobe()">La loge</button>'
 const title41='<div class="top41"><h2>Boutique</h2><div class="tabs41">'+chips+'</div><button class="money41" onclick="Shop.info()">'+balance()+'<span>?</span></button></div>'
 const pieces=types42.map((v,i)=>'<button class="'+(sub===i?'here42':'')+'" onclick="Shop.section('+i+')">'+v+(i?' <b>36</b>':'')+'</button>').join('')
 const other=(tab===5?'<button class="here42" onclick="Shop.looks()">Mes looks</button>':'')+(tab!==1?filterBtn(categoryList()[category],0):'')+filterBtn(stock===0&&tab===2?'Acquis':filter[stock],1)+filterBtn(orders42[order],2)
 const tools='<div class="sort41">'+(tab===4?pieces:other)+'<button class="tune42" onclick="Shop.filters()">'+icon('gear')+(tab===4&&category?categoryList()[category]:'Filtres')+'</button></div>'
 const slides='<div class="scroll41"><button onclick="Shop.shift(-1)">'+icon('prev')+'</button><div>'+Array.from({length:pages},(_,i)=>'<button class="'+(i===start/pageSize?'here41':'')+'" onclick="Shop.jump('+i+')"></button>').join('')+'</div><button onclick="Shop.shift(1)">'+icon('next')+'</button><small>'+(start/pageSize+1)+' / '+pages+'</small></div>'
 const empty='<div class="empty41"><h3>Aucun article ici</h3><p>'+(tab===5&&!data.fav.length?'Utilise ☆ ou la touche F pour ajouter un favori.':'Modifie tes filtres pour voir plus d’articles.')+'</p>'+btn(tab===5&&!data.fav.length?'Découvrir les skins':'Tout afficher',()=>switchTab(tab===5&&!data.fav.length?0:tab),'btn')+'</div>'
 const gallery='<div class="grid41">'+segment.map(card).join('')+'</div>'
 mounting=true
 shell('<div class="bazaar41">'+title41+'<div class="columns41"><section>'+tools+(segment.length?gallery:empty)+slides+'</section><aside id="focus41"></aside></div></div>',at,'<span class="hint">'+dot(2)+dot(3)+' Pages</span><span class="hint">'+dot(4)+' Rayon</span><span class="hint"><span class="key">Select</span> Filtres</span><span class="hint"><span class="key">Start</span> '+(tab===5?'Mes looks':'La loge')+'</span>')
 mounting=false
 if(!current)$('focus41').innerHTML='<div class="empty41">'+title('Collection','Ta sélection')+'<p>Choisis une autre catégorie dans la barre du haut.</p></div>'
}
function open(back=()=>home(9)){
 previous=back;lastStyle=null;switchTab(0)
}
function cartridge(back){
 previous=back;lastStyle=null;tab=0;category=families.length+1;sub=stock=order=start=at=0;draw()
}
function manga(){tab=0;category=families.length;sub=stock=order=start=at=0;draw()}
function change(n){
 if(n===0)category=wrap(category+1,categoryList().length)
 if(n===1){stock=wrap(stock+1,4);if(tab===2&&stock!==0)stock=3;if(tab===5&&stock===3)stock=0}
 if(n===2)order=wrap(order+1,4)
 at=start=0;draw()
}
function nextTab(){switchTab(sequence[wrap(sequence.indexOf(tab)+1,sequence.length)])}
function categoryReset(){category=stock=order=at=start=sub=0}
function switchTab(n){tab=wrap(n,sequence.length);categoryReset();draw()}
function jump(ix){start=wrap(ix,Math.max(1,Math.ceil(choices().length/pageSize)))*pageSize;at=0;draw()}
function shift(d){jump(start/pageSize+d)}
function move(d){
 const n=choices().length
 if(n<1)return
 const i=wrap(start+at+d,n),first=Math.floor(i/pageSize)*pageSize
 at=i-first
 if(first!==start){start=first;draw()}else highlight(at)
}
function fav(){
 if(!current)return
 const v=current
 if(transact(r=>{r.fav=r.fav.includes(v.key)?r.fav.filter(i=>i!==v.key):[v.key,...r.fav]})){
  if(page==='market')draw();else inspect(v)
 }
}
function buy(v){
 if(v.pogoWins)return toast('Réussis des concerts avec Pogo ou une de ses variantes.')
 if(v.season)return toast('Disponible dans le passe de saison')
 if(owns(v))return inspect(v)
 if(data.picks<v.cost)return toast('Il manque '+num(v.cost-data.picks)+' médiators. Termine un concert pour en gagner.')
 if(!transact(r=>{if(r.owned.includes(v.key)||r.picks<v.cost)return false;r.picks-=v.cost;r.paid+=v.cost;r.owned.push(v.key)}))return
 inspect(v);toast(v.name+' rejoint ta collection')
}
function equip(v,action){
 if(!owns(v))return
 if(v.part){
  if(!transact(r=>{r.loadout42[slot()]={...Rack.base,...(r.loadout42[slot()]||r.loadout[slot()]),[v.part]:action?0:v.n}}))return
  inspect(v);toast(action?'Pièce retirée':v.name+' · '+Career.musician().name);return
 }
 if(!v.scene){
  if(!transact(r=>{if(action===0)r.skins[slot()]=v.key;else delete r.skins[slot()]}))return
 }else{
  const n=v.i,here=cfg.house===n+16,wall=data.wall===n
  if(action===0||action===2){
   if(!transact(r=>{r.wall=action===2&&wall?-1:n}))return
  }
  if(action===0||action===1){cfg.house=action===1&&here?-1:n+16;window.Face52?.useHall();saveCfg()}
 }
 inspect(v);toast(v.scene?'Décor mis à jour':action?'Look de la loge rétabli':'Skin équipé · '+Career.musician().name)
}
// Both the shop and the locker preview one exact costume at a time.
// These buttons stay outside the vertical action list used by the strum bar.
function picker(list,v){
 const tiles=list.map(item=>{
  const title=styleName(item)+' · '+(owns(item)?'Acquis':item.pogoWins?Cast52.label(item):num(item.cost)+' médiators')
  const status=picked(item)?'Équipé':owns(item)?'✓':item.pogoWins?'✦ '+item.pogoWins:''
  return '<button data-variant="'+item.key+'" aria-pressed="'+(v===item)+'" title="'+safe(title)+'" aria-label="'+safe(title)+'" style="--hue:'+item.color+'">'+sprite(item)+
   (status?'<i>'+status+'</i>':'')+(data.fav.includes(item.key)?'<em>★</em>':'')+'</button>'
 }).join('')
 return '<div class="variants50"><div class="styleLine50"><b>'+styleName(v)+'</b><small>'+ownership(list)+'</small></div>'+
  '<div class="strip50'+(list.length>9?' multi52':'')+'">'+tiles+'</div></div>'
}
function bindPicker(list,select){
 for(const b of ui.querySelectorAll('[data-variant]')){
  const item=list.find(x=>x.key===b.dataset.variant)
  if(item)b.onclick=()=>select(item)
 }
}
const styleHints=()=>'<span class="hint">'+dot(2)+dot(3)+' <span class="key">← →</span> Style</span><span class="hint">'+dot(4)+' Favori</span>'
function cycleStyle(d){
 const v=inspected[wrap(inspected.indexOf(current)+d,inspected.length)]
 inspect(v)
}
function inspect(v=current,buying=false,focusRow=0,wear=true){
 if(!v)return
 if(v.season&&!owns(v))return toast('Disponible dans le passe de saison')
 if(v.pogoWins)buying=false
 if(page==='market'||!inspected.includes(v)){
  const group=shown.styles(v)
  inspected=group.includes(v)?group:[v]
 }
 if(inspected.length>1)lastStyle=v.key
 current=v
 clear(buying?'marketBuy':'marketShow',buying?()=>inspect(v):draw)
 const own=owns(v),ready=own||data.picks>=v.cost
 const styles=!buying&&inspected.length>1?inspected:null
 const show3=v.part?wear&&skin()?.three:!v.scene&&v.three
 let buttons=''
 const about=v.part?'Aperçu · '+safe(Career.musician().name)+' / '+(skin()?.name||'La loge')+'. '+(own?'Cette pièce est disponible pour tous tes artistes.':'Un achat la débloque pour tous tes artistes.'):v.scene?'Un seul achat débloque la scène en concert et le fond d’accueil. Choisis-les ensemble ou séparément.':'Pour '+safe(Career.musician().name)+' · Ce skin comprend son instrument. Tu gardes tes talents, ta pédale et la progression de ta guitare.'
 if(buying){
  buttons=btn('Confirmer · '+balanceFor(v),()=>buy(v),'cta')+btn('Annuler',()=>inspect(v))
 }else{
  if(!own&&v.pogoWins)buttons=btn(Cast52.label(v),()=>toast('Réussis des concerts avec Pogo ou une de ses variantes.'),'cta')
  else if(!own)buttons=btn(ready?'Acheter · '+balanceFor(v):'Gagner '+num(v.cost-data.picks)+' médiators',()=>ready?inspect(v,true):info(),'cta')
  else if(v.part)buttons=btn(picked(v)?'Retirer':'Équiper',()=>equip(v,+picked(v)),'cta')
  else if(v.scene){
   buttons=btn('Scène et fond d’accueil',()=>equip(v,0),'cta')+btn(cfg.house===16+v.i?'Scène automatique':'Utiliser en concert',()=>equip(v,1))+btn(data.wall===v.i?'Fond d’origine':'Utiliser à l’accueil',()=>equip(v,2))
  }else buttons=btn(skin()===v?'Retirer le skin':'Équiper',()=>equip(v,+(skin()===v)),'cta')
  if(v.scene)buttons+=btn(icon('play')+' Essai en direct',()=>Hall.open(()=>inspect(v),chosen(),v.i),'btn fit41')
  if(v.part)buttons+=btn(wear?'Voir la pièce seule':'Essayer sur mon artiste',()=>inspect(v,false,1,!wear),'btn fit41')
  if(show3&&!v.part){
   if(unlocked(v))buttons+=btn(gilded(v)?'Finition · Or massif  ›':'Finition · Originale  ›',()=>{if(transact(r=>{r.metal[slot()+'-'+v.key]=!gilded(v)}))inspect(v,false,1)})
   else buttons+=btn('☆ Aperçu or',()=>{const el=ui.querySelector('[data-model41]');el.dataset.gilt=el.dataset.gilt==='1'?'0':'1';toast('Or · Fais 80/100 avec ce skin sur au moins 60 s pour le débloquer.')})
  }
  if(!v.scene&&!v.part)buttons+=btn('Personnaliser',()=>style(v,()=>inspect(v)),'btn fit41')
  buttons+=btn(data.fav.includes(v.key)?'★ Retirer des favoris':'☆ Ajouter aux favoris',fav)+btn('Retour à la boutique',draw)
 }
 const turns=show3?'<div class="rotate41"><button onclick="Foundry.spin(-.6)">'+icon('prev')+'</button><small>Glisser pour tourner · 360°</small><button onclick="Foundry.spin(.6)">'+icon('next')+'</button></div>':''
 const wallet='<div class="money41">'+balance()+'</div>'
 const text=buying?'<strong>'+v.name+'</strong> · Il te restera <strong>'+num(data.picks-v.cost)+' médiators</strong>. L’achat est définitif et ne concerne que cette partie locale.':about
 shell('<div class="inspect41 '+(styles?'hasStyles50 ':'')+(v.ink?'ink42 ':'')+(v.part&&wear?'fitting42':'')+'" style="--series:'+v.color+';--rare:'+inks[rarity(v)]+'"><section>'+showpiece(v,v.part&&wear)+turns+'</section><div class="buySide41 stack"><div class="spread"><small>Riffline  /  '+(buying?'Confirmation':'Boutique')+'</small>'+wallet+'</div><h2>'+(buying?'Acheter ?':styles?identity(v).name:v.name)+'</h2>'+(styles?picker(styles,v):'<p>'+text+'</p>')+buttons+'</div></div>',focusRow,buying?'':styles?styleHints():(show3?'<span class="hint">'+dot(2)+dot(3)+' Tourner en 3D</span>':'')+'<span class="hint">'+dot(4)+' Favori</span>')
 if(styles)bindPicker(styles,item=>inspect(item))
}
let helpBack=draw
function info(reopening=false){
 if(!reopening)helpBack=page==='marketShow'?()=>inspect(current):draw
 const from=helpBack
 clear('marketHelp',from)
 shell('<div class="cash41">'+title('Boutique  /  Monnaie du jeu','Les médiators')+'<div class="money41">'+balance()+'</div><p>Tu reçois 1 500 médiators au départ. Termine une chanson avec au moins 25 % de notes réussies pour en gagner davantage. La précision, la série et les victoires contre les boss augmentent la récompense. Les extraits rapportent au prorata de leur durée.</p><p>Le Studio, le tutoriel et les morceaux abandonnés ne rapportent rien. Cette monnaie est fictive, sans paiement ni conversion. Les jetons de Survie restent dans ta campagne.</p><div class="spread"><b>Gagnés · '+num(data.earned)+'</b><b>Dépensés · '+num(data.paid)+'</b><b>Collection · '+all.filter(owns).length+' / '+all.length+'</b></div>'+btn('Retour',from,'cta')+'</div>')
}
function input(i){
 if(!page.startsWith('market'))return false
 if(page==='market'){
  if(i===4)nextTab()
  else if(i===2||i===3)shift(i===2?-1:1)
  else if(i>=5){move(i===5?-1:1);Music.sfx('click')}
  else return false
  return true
 }
 if(page==='marketStyle'&&i===4){Rack.tab();return true}
 if(page==='marketShow'){
  if(i===4){fav();return true}
  if(inspected.length>1&&(i===2||i===3)){cycleStyle(i===2?-1:1);return true}
  if((i===2||i===3)&&(current.part?!!ui.querySelector('[data-model41]'):current.three&&!current.scene)){Foundry.spin(i===2?-.52:.52);return true}
 }
 return false
}
function key(k){
 if(!page.startsWith('market'))return false
 if(page==='marketStyle'&&k==='TAB'){Rack.tab();return true}
 if(page==='market'&&k==='/'){filters();return true}
 if(page==='market'&&k==='L'){looks();return true}
 if(page==='market'&&k==='V'){wardrobe();return true}
 if(k==='F'&&(page==='marketShow'||page==='market')){fav();return true}
 if(page==='market'){
  if(k==='TAB'){nextTab();return true}
  if(k==='ARROWLEFT'||k==='ARROWRIGHT'){move(k==='ARROWLEFT'?-1:1);return true}
  if(k==='PAGEUP'||k==='PAGEDOWN'){shift(k==='PAGEUP'?-1:1);return true}
 }
 if(page==='marketShow'&&inspected.length>1&&['ARROWLEFT','ARROWRIGHT'].includes(k)){cycleStyle(k==='ARROWLEFT'?-1:1);return true}
 if(page==='marketShow'&&ui.querySelector('[data-model41]')&&['ARROWLEFT','ARROWRIGHT'].includes(k)){Foundry.spin(k==='ARROWLEFT'?-.49:.49);return true}
 return false
}
function restore(){
 if(fromSettings==='marketLooks')return looks()
 if(fromSettings==='marketFilters')return restoreFilters()
 if(fromSettings==='marketStyle')return Rack.restore()
 if(fromSettings==='marketHelp')return info(true)
 if(fromSettings==='marketShow'||fromSettings==='marketBuy')inspect(current)
 else draw()
}
// Only owned items enter the dressing room. The snapshot format is shared
// with the four looks per artist created in 4.2.
function snapshot(){
 const who=skin()
 return {skin:who?.key||null,gear:design(),gilt:!!who&&!!gilded(who)}
}
function validLook(s){
 if(!s||!s.gear||Stock.fields.some(k=>!access(k,s.gear[k])))return false
 const v=byKey[s.skin]
 return !s.skin||owns(v)&&!v.scene&&!v.part
}
function wearLook(s,saveAs){
 if(!validLook(s)){toast('Pièce indisponible');return false}
 return transact(r=>{
  const i=slot(),who=byKey[s.skin]
  const {axe,hat,jacket,shoes,pose,tint,body,fx}=s.gear
  if(Number.isInteger(saveAs)){
   if(saveAs<0||saveAs>3)return false
   r.looks[i+'-'+saveAs]={skin:who?.key,gear:{axe,hat,jacket,shoes,pose,tint,body,fx},gilt:!!s.gilt}
   return
  }
  r.loadout42[i]={axe,hat,jacket,shoes}
  if(who){
   r.skins[i]=who.key
   r.patterns[i+'-'+who.key]={pose,tint,body,fx}
   if(unlocked(who))r.metal[i+'-'+who.key]=!!s.gilt
  }else delete r.skins[i]
 })
}
const closet={
 snapshot,wearLook,tag,sprite,owns,unlocked,gilded,identity,styleName,styleCount,picker,bindPicker,styleHints,
 get:key=>byKey[key],items:()=>all.filter(owns),
 favorite:k=>data.fav.includes(k),
 toggle:k=>owns(byKey[k])&&transact(r=>{r.fav=r.fav.includes(k)?r.fav.filter(id=>id!==k):[k,...r.fav]}),
 saved:n=>{const s=data.looks[slot()+'-'+n];return validLook(s)?{skin:s.skin||null,gear:{...s.gear},gilt:!!s.gilt}:null},
 accent:v=>inks[rarity(v)],rank:v=>tiers[rarity(v)],
 wallpaper:()=>data.wall,
 scene:(v,concert,wall)=>{
  if(!v?.scene||!owns(v))return false
  if(wall&&!transact(r=>{r.wall=wall>0?v.i:-1}))return false
  if(concert){cfg.house=concert>0?16+v.i:-1;window.Face52?.useHall();saveCfg()}
  return true
 },
 shopping(back,category){
  previous=back
  const id=[0,3,4,4,4,1,0][category]
  tab=id;categoryReset()
  if(id===4)sub=category-1
  draw()
 },
 render(s){
  const v=byKey[s.skin]
  return v?sprite(v,true,s.gear).replace(/data-gilt="[01]"/,'data-gilt="'+(+!!s.gilt)+'"'):Avatar.draw({...Career.data.look,rack41:s.gear})
 }
}
function bonus52(group,stamp,amount){
 if(!['daily','week','chaos','world'].includes(group)||!Number.isSafeInteger(amount)||amount<=0)return false
 return transact(r=>{
  r.bounties52??={}
  if((r.bounties52[group]??-1)>=stamp)return false
  r.bounties52[group]=stamp;r.picks+=amount;r.earned+=amount
 })
}
return {bonus52,season,closet,wardrobe,open,cartridge,manga,hint,input,key,style,access,filters,section,looks,shortcuts:shorts,skinFor,design,change,tab:switchTab,jump,shift,inspect,info,mounted,display,skin,wallpaper,earn,payout,restore,available:i=>owns(sets[i]),wallet:()=>data.picks,balance}
})()
