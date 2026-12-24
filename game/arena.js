window.Arena=(()=>{
'use strict'
const formats={
 saga:['Survie 2.0','10 concerts','Dix duels, trois routes entre chaque scène. Forge tes objets, combine 22 cartes et détrône le Roi du silence.'],
 rush:['Boss Rush','5 élites','Affronte cinq des douze boss en version élite. Aucun soin automatique entre deux concerts.'],
 duel:['Duel libre','1 combat','Choisis ton adversaire et ton morceau. Affronte le boss à volonté et gagne ses accessoires.'],
 day:['Défi du jour','1 défi','Un morceau, un rôle et un boss pour toute la journée. Vaincs le boss pour gagner un bonus unique de 65 XP.']
}
const bonus={heal:['Balance','+12 PV avant la scène','#95ffb3'],rage:['Distorsion','+10 % de dégâts','#ff7c4f'],glory:['Tête d’affiche','+35 % de points','#ffdb66']}
const zones=['La Fonderie','Le Vivarium','Le Satellite','Les Abysses','Le Panthéon','La Faille','Le Lagon','Le Castelet','La Crypte','Le Zénith','Le Labyrinthe','Le Néant']
const permanent=r=>r&&['saga','rush'].includes(r.kind)
const key='checkpoint3'
const pad=n=>String(n).padStart(2,'0')
const stamp=()=>{const d=new Date();return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate()}
function daily(){
 const day=stamp(),pool=window.archive3?.length?window.archive3:Music.catalog
 return {day,s:pool[(day*59+3)%pool.length],boss:(day*5+1)%Foes.list.length,role:day%3}
}
let saved=read(key,null),route3=null,choiceKind='saga',candidate=0,duelSong=0,lastPanel=null,config=null
function checkpoint(){
 if(!permanent(route3))return
 saved=JSON.parse(JSON.stringify(route3));save(key,saved)
}
function state(){return route3}
function screen(which,back,restore){
 mode='arena';clear(which,back);lastPanel=restore
}
function restore(){if(lastPanel)lastPanel();else hub()}
function showHub(idx){return ()=>hub(idx)}
let leaveHub=()=>home(2)
function hub(at=0,back){
 if(back||mode!=='arena')leaveHub=back||(()=>home(2))
 Music.stop();session=null;run=null;route3=null
 screen('arenaHub',leaveHub,showHub(at))
 const buttons=(saved?btn('<span>Reprendre</span><small>'+formats[saved.kind][0]+' · '+pad(saved.at+1)+' / '+Fight.total(saved.kind)+'</small>',resume,'door resume'):'')+
 Object.entries(formats).map(([k,v])=>btn('<span>'+(k==='saga'?'Campagne':v[0])+'</span><small>'+v[1]+'</small>',()=>setup(k),'door')).join('')
 shell('<div class="posterHub"><div class="gates">'+title('Riffline  /  Arène','Survie 2.0')+buttons+'<p id="doorTip"></p></div><div id="bill" class="enemyBill"></div></div>',at)
 hint(at)
}
function poster(i,tag='',name=''){
 const m=Foes.list[i]
 return '<div class="beast" style="--ink:'+m.color+'"><div class="disk"></div>'+Giants.figure(i)+'<div class="slab"><small>'+tag+'</small><strong>'+(name||m.name)+'</strong></div></div>'
}
function hint(i){
 if(page==='persona')return Career.studioTip(i)
 if(page==='arenaMap')return Road40.mapHint(i)
 if(page==='arenaHand')return Deck.hint(route3,i)
 if(page==='caches33')return Career.displayPrize(i)
 if(page==='bench')return Career.benchHint(i)
 if(page==='wardrobe')return Career.hint(i)
 if(page==='arenaHub'&&$('doorTip')){
  const k=Object.keys(formats)[i-Number(!!saved)]
  const boss=!k?Fight.index(saved):k==='day'?daily().boss:k==='rush'?9:k==='duel'?6:11
  const tag=!k?'Sauvegarde locale':k==='day'?safe(daily().s.title):k==='saga'?'Boss final   /   10':'Arène   /   '+pad(boss+1)
  $('bill').innerHTML=poster(boss,tag)
  RivalMotion.poster()
  $('doorTip').textContent=k?formats[k][2]:'Reprends ta partie au dernier choix sauvegardé. '+Math.ceil(saved.hp)+' PV · '+num(saved.total)+' points.'
 }
}
function setup(kind,at,reset=true,opponent=5){
 const today=daily()
 choiceKind=kind
 if(reset){
  config={diff:cfg.diff,role:kind==='day'?today.role:cfg.role,strum:cfg.strum}
  candidate=kind==='day'?today.boss:wrap(opponent,Foes.list.length)
  duelSong=selected
 }
 const f=formats[kind],i=Object.keys(formats).indexOf(kind)+Number(!!saved)
 const again=()=>setup(kind,focus,false)
 screen('arenaSetup',showHub(i),()=>setup(kind,at,false))
 const q=(k,label,values)=>choice(label,values[config[k]],d=>{config[k]=wrap(config[k]+d,values.length);again()})
 const single=kind==='duel',day=kind==='day'
 const selectedSong=day?today.s:songs()[duelSong]
 const opts=(single?choice('Boss',Foes.list[candidate].name,d=>{candidate=wrap(candidate+d,Foes.list.length);again()})+
 btn(icon('disc')+'<span class="clip">'+safe(selectedSong.title)+'</span>',()=>Shelf.open(i=>{duelSong=i;setup(kind,1,false)},()=>setup(kind,1,false)),'btn duelSong',Audition.tag(selectedSong)):'')+
 (!day?q('role','Rôle',roles):'<div class="dailyTitle"><h3>'+safe(today.s.title)+'</h3>'+roles[config.role]+' · '+today.s.bpm+' BPM · Record '+num(Career.data.records[dayKey(today.day,config)]||0)+'</div>')+
 q('diff','Niveau',levels)+choice('Jeu',config.strum?'Médiator':'Touches seules',()=>{config.strum=!config.strum;again()})
 const foe=Foes.list[candidate]
 const desc=single||day?Rivals.description(candidate,config):f[2]
 const more=btn('Règles du combat',()=>rules(()=>setup(kind,at,false)))+(!day?btn(icon('add')+' Importer',()=>file('setup')):'')
 const action=btn(icon('play')+(single||day?'Affronter '+foe.name:'Choisir un titre'),()=>{
  if((kind==='saga'||kind==='rush')&&saved)replace()
  else begin()
 },'cta')
 shell('<div class="posterHub"><div class="gates setup">'+title(f[1]+'   /   '+(day?new Date().toLocaleDateString('fr-CA'):'Arène'),f[0])+'<p>'+desc+'</p>'+opts+'<div class="pair">'+more+'</div>'+action+'</div><div class="enemyBill">'+poster(candidate,(single||day?'Attaque · '+Rivals.book[candidate][0]:'Premier adversaire'))+'</div></div>',at??actions.length-1)
}
function replace(){
 const cancel=()=>setup(choiceKind,undefined,false)
 screen('arenaReplace',cancel,cancel)
 dialog('Nouvelle partie ?','Ta progression actuelle de '+formats[saved.kind][0]+' au concert '+(saved.at+1)+' sera remplacée. Tes accessoires resteront dans la loge.',btn('Garder ma partie',cancel,'cta')+btn('Recommencer',begin))
}
function rules(back){
 screen('arenaRules',back,()=>rules(back))
 const row=(n,h,p)=>'<div class="rule"><strong>0'+n+'</strong><div><h3>'+h+'</h3><p>'+p+'</p></div></div>'
 shell(title('Survie    /    Mode d’emploi','Le combat')+'<div class="rules">'+row(1,'Frappe','Attaque à chaque note réussie. Gratte les chevrons dorés pour doubler les dégâts. Les anneaux se jouent sans gratter.')+row(2,'Pare','Vise les deux éclats blancs pour contrer et gagner 12 points d’énergie. Le cadenas ferme une couleur. Joue les autres touches.')+row(3,'Décharge','Les notes précises chargent ta jauge. Pleine, elle libère une attaque au prochain accent ou palier de 8 notes.')+row(4,'Achève le boss','Vide sa barre de vie avant la fin du morceau. Après le K.O., enchaîne 12 notes pour gagner 5 000 points sans risquer tes PV.')+row(5,'Équipe-toi','Tu as deux relances d’objets par partie. Active quatre cartes au maximum. Deux de la même famille déclenchent un duo.')+row(6,'Reviens','La partie est sauvegardée entre les concerts. Une défaite termine la série. Ton expérience et tes accessoires restent acquis.')+'</div><div class="actions">'+btn('Compris',back,'cta')+btn(icon('star')+' Reliques · 8',()=>relicGuide(()=>rules(back)))+'</div>')
}
function relicGuide(back){
 screen('arenaRules',back,()=>relicGuide(back))
 const equipped=route3?.items||[]
 const entry=k=>{
  const [label,info,shape,tone]=Fight.relics[k]
  return '<div style="display:flex;gap:.7em"><b style="color:'+tone+'">'+icon(shape)+'</b><div><b style="color:'+tone+'">'+(equipped.includes(k)?'✓ ':'')+'<span>'+label+'</span></b><p>'+info+'</p></div></div>'
 }
 const rows=Fight.recipes.filter(([id])=>id.endsWith('52')).map(([,name,x,y,info])=>
  '<div class="rule" style="display:grid;gap:.65em;font-size:.95em">'+entry(x)+entry(y)+'<div style="border-top:1px solid #fff3;padding-top:.65em"><b style="color:#ffdb66">'+name+'</b><p>'+info+'</p></div></div>'
 ).join('')
 shell(title('Survie 2.0   /   Combinaisons','Reliques')+'<div class="rules">'+rows+'</div><div class="spread">'+btn('Retour',back,'cta')+'<p>Équipe les deux reliques pour activer le bonus.</p></div>')
}
const dayKey=(day,c)=>['day',day,c.diff,+c.strum].join('.')
function begin(){
 const kind=choiceKind
 route3=Fight.start(kind,config,candidate)
 if(kind==='day'){
  route3.date=stamp()
  return play(daily().s)
 }
 if(kind==='duel')return play(songs()[duelSong])
 return roads()
}
function resume(){
 if(!saved)return hub()
 route3=JSON.parse(JSON.stringify(saved))
 choiceKind=route3.kind;config=route3.config
 Deck.init(route3)
 if(route3.phase==='draft')return draft()
 if(route3.phase==='loot')return reward()
 roads()
}
function routeTape(r){
 const row=Array.from({length:Fight.total(r.kind)},(_,i)=>'<div class="'+(i===r.at?'active':i<r.at?'done':'')+'" style="--rival:'+Foes.list[Fight.index({...r,at:i})].color+'">'+(i<r.at?'✓':pad(i+1))+'</div>').join('')
 return '<div class="strip">'+row+'</div>'
}
function roadAPI(){return {screen,checkpoint,roads,hub,inventory,poster,routeTape,rules}}
function inventory(r){
 return '<div class="belt"><b>'+Math.ceil(r.hp)+' / '+Fight.maxHP(r)+' PV</b><strong class="coin40">'+(r.coins||0)+' jetons</strong>'+r.items.slice(-4).map(k=>'<span style="--gem:'+Fight.relics[k][3]+'" title="'+Fight.relics[k][0]+'">'+icon(Fight.relics[k][2])+'</span>').join('')+'<small>'+num(r.total)+' PTS</small></div>'
}
function roads(preferred=''){
 const r=Deck.init(route3),config=r.config
 clearTimeout(toastTimer);$('toast').className=''
 session=null
 if(r.detour)return Road40.open(r,roadAPI())
 screen('arenaRoad',()=>hub(),()=>roads())
 const ix=Fight.index(r),m=Foes.list[ix],sig=Rivals.book[ix]
 const lib=songs().filter(Shelf.owned),ids=Fight.choose(r,lib,preferred)
 checkpoint()
 const tracks=ids.map((id,i)=>{
  const s=lib.find(x=>x.id===id),boost=bonus[r.boons[i]]
  const count=Shelf.trackInfo(s,roleIds[config.role],config.diff)
  return btn(cover(s)+'<div class="songtext"><b>'+safe(s.title)+'</b><small>'+safe(s.artist)+' · '+s.bpm+' BPM · '+Hall.halls[Hall.plan(s).house]+' · '+fmt(Math.round(s.duration))+(count?' · '+count+' notes':'')+'</small></div><div class="plus" style="--gem:'+boost[2]+'">'+boost[0]+'<small>'+boost[1]+'</small></div>',()=>play(s,r.boons[i]),'trackOffer',Audition.tag(s))
 }).join('')
 const actions=btn('Mes cartes · '+r.hand.length+'/4',()=>hand())+btn('Objets · '+r.items.length,()=>pack(roads))+btn('Importer',()=>file('road'))+btn('La loge',()=>Locker.open(()=>roads()))
 shell('<div class="roadWrap" style="--ink:'+m.color+'"><div class="spread">'+title(formats[r.kind][0]+'   /   '+roles[config.role]+'   ·   '+levels[config.diff], 'Concert '+pad(r.at+1)+' <i>/ '+Fight.total(r.kind)+'</i>')+inventory(r)+'</div>'+routeTape(r)+'<div class="roadBody"><div class="offerList"><p>'+(r.event?'<b style="color:'+Road40.events[r.event][2]+'">'+Road40.events[r.event][0]+' · </b>'+Road40.events[r.event][3] :ids.length?'Choisis un titre et son bonus pour ce combat.':'Aucun titre disponible. Importe un morceau pour jouer.')+'</p>'+tracks+'<div class="miniActions">'+actions+'</div><small id="deckStatus">'+(Deck.linked(r)?Deck.linked(r)+' duo(s) actif(s)   /   ':'')+'Partie sauvegardée   ·   Rouge pour revenir</small></div><div class="wanted">'+poster(ix,(Fight.hard(r)?'Élite · ':'')+zones[ix])+'<p><b>'+sig[0]+'  /  </b>'+Rivals.description(ix,config)+'</p></div></div></div>')
}
let fileTarget=''
function file(where){fileTarget=where;$('import').click()}
function fileDone(song){
 if(song)duelSong=selected
 if(fileTarget==='road')roads(song?.id||'')
 else setup(choiceKind,undefined,false)
 if(song)toast('Titre disponible pour cette session')
}
function play(s,boon=''){
 const r=route3
 mode='arena';run=null;r.active=boon
 lastPanel=()=>permanent(r)?roads():setup(choiceKind,undefined,false)
 return launch(s)
}
function leave(){
 Music.silence?.(false);Music.stop();session=null
 if(permanent(route3))return roads()
 return setup(choiceKind,undefined,false)
}
function pack(back){
 Road40.pack(route3,roadAPI(),back||roads)
}
function reward(){
 const r=route3
 screen('arenaLoot',()=>hub(),reward)
 const offers=Fight.loot(r).map((k,i)=>{
  const [h,desc,shape,c]=Fight.relics[k]
  return btn('<small>0'+(i+1)+'  /  '+(k==='battery'?'Soin immédiat':Career.pedals.includes(k)?'Pédale':Fight.relics52.includes(k)?'Relique':'Équipement')+'</small><div class="pedal"><i></i>'+icon(shape)+'<div></div></div><h3>'+h+'</h3><p>'+desc+'</p>'+Fight.partner(r,k),()=>{if(Fight.equip(r,k)){r.phase='draft';draft()}},'relic','style="--gem:'+c+'"')
 }).join('')
 checkpoint()
 const left=2-(r.redraws||0)
 const redraw=left?btn(icon('next')+' Relancer le tirage · '+left+'/2',()=>{if(Fight.redraw(r))reward()},'btn reroll33'):''
 shell('<div class="spread">'+title('Concert '+pad(r.at)+'   /   Récompense 1 sur 2','Choisis un objet')+inventory(r)+'</div><div class="relics">'+offers+'</div><div class="spread"><p>Objet pour la partie. La carte suivante débloque un look permanent.</p>'+redraw+'</div>')
}

function hand(at=0){
 const r=Deck.init(route3)
 screen('arenaHand',()=>roads(),()=>hand(at))
 checkpoint()
 Deck.rack(r,()=>roads(),hand,at)
}
function draft(){
 const r=Deck.init(route3)
 if(!Deck.draw(r).length){r.phase='roads';return roads()}
 screen('arenaDraft',()=>hub(),draft)
 checkpoint()
 Deck.draftUI(r,id=>{
  const result=Deck.take(r,id);if(!result)return
  checkpoint()
  if(result.fresh)Alerts.send('Ajouté à la Loge',[Deck.cards[id].name||Deck.sets[Math.floor(id/2)][0]])
  if(!result.active)hand(r.cards.length-1)
  else roads()
  const note=$('deckStatus')
  if(note)note.textContent=(result.fresh?'Ajouté à la loge · ':'')+'Pouvoir activé · '+r.hand.length+'/4 cartes'+(Deck.linked(r)?' · Duo actif':'')
  if(!result.active&&$('handNote'))$('handNote').textContent='En réserve. Retire un pouvoir actif avec le vert pour faire de la place.'
 })
}
// The same dressed artist stays mounted for the full performance. Only the
// stage camera moves, so no new GL context or costume load occurs on a hit.
const footlights=['ff6844','fa41c9','ff4d18','9ebdff','ed882b','ffdc8c','60fbff','ffa230','32eedd','ff97b0','f1b153','9ffbff','ff476b','f83f8d','ffdd69','ffedb6','ff82de','c0ee57','ff9948','ff9eb7','52b6ff','ffcb41','ff64c8','ffc77a','7cffd8','adacff','ff926a','61fff0','ffdb88','ffc68c','83ebff']
function concertView(look,house,demo=false){
 const id=Number.isInteger(house)&&footlights[house]?house:0
 const style=[16,17,24,25,27].includes(id)?' pixel47':([4,7,8,9,11,15,19,23,28].includes(id)?' soft47':'')
 const actor=Encore.table[Shop.skin()?.i]?.head
 const vine=mode==='arena'&&!demo&&route3?.items.includes('vine52')
 const stage52=vine?{...Shop.design(),axe:[1,6,12,18,24,30,32,33,35,36][route3.at]||1}:null
 const base=actor===0?-.046:actor===1?-.019:actor===2?.002:actor>=3?.028:-.018
 const fx=demo?'sample47':''
 return '<div class="concert47 '+fx+style+'" data-venue47="'+id+'" '+(demo?'':'id="concert47"')+' style="--spot47:#'+footlights[id]+';--rise47:'+base*100+'%">'+
  '<div class="rig47"><i></i><i></i><i></i></div><img alt="" class="plinth47" src="data:image/png;base64,'+(window.Podium47[id]||window.Podium47[0])+'">'+
  '<div class="camera47">'+(demo?'':Career.aura(look))+(mode==='retro'&&!demo?Retro.sprite(look):vine?(Shop.skin()?Shop.closet.sprite(Shop.skin(),true,stage52):Avatar.draw({...look,rack41:stage52})):Shop.display(look,true))+'</div>'+
  '<div class="lamps47"></div></div>'
}
function direct(g,t,view){
 const lens=g.lens47
 if(!lens)return
 const {node}=lens
 const span=60/(g.song.bpm||120),beat=t/span,rate=g.rate||1
 const motion=g.fx>0&&!lens.reduced.matches
 const live=t>=g.from&&!g.waiting&&motion
 if(beat<lens.last-.1){lens.start=-100;lens.next=beat;lens.hot=false}
 lens.last=beat
 // Hysteresis prevents a marginal crowd from rapidly retriggering the camera.
 const high=g.crowd>=.85||(g.crowd>=.735&&lens.hot)
 const accent=g.highlight>t-.55&&g.highlight<=t+.14
 const rush=g.boost>t,peak=high&&g.combo>=8
 const guard=!!view&&['warn','attack'].includes(view.step)
 if(live&&beat>=lens.next&&!guard&&(peak||accent&&g.crowd>=.69||rush&&g.combo>=5)){
  lens.start=beat
  lens.length=g.fight?4:rush||accent?7:5
  lens.next=beat+(g.fight?18:13)
  lens.sign*=-1
 }
 lens.hot=high
 const age=beat-lens.start
 const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
 const close=live&&!guard&&g.crowd>.51&&g.combo?ease(age/.88)*ease((lens.length-age)/1.47):0
 const dt=Math.min(.075,Math.max(0,(beat-lens.prev)*span/rate))
 lens.prev=beat
 lens.zoom=motion?lens.zoom+(close-lens.zoom)*(1-Math.exp(-dt*13)):0
 const zoom=lens.zoom<.003?0:lens.zoom
 if(!zoom)lens.zoom=0
 g.focus47=zoom
 g.pan47=zoom*lens.sign
 const strength=motion?Math.max(0,Math.min(1,(g.crowd-.32)*1.42)):0
 const power=Math.round((strength*.68+.32*zoom)*30)
 if(power!==lens.power){lens.power=power;node.style.setProperty('--hall47',(power/30).toFixed(3))}
 if(zoom!==lens.shown){
  lens.shown=zoom
  node.style.setProperty('--close47',zoom.toFixed(3))
  node.style.setProperty('--pan47',(g.pan47*1.55).toFixed(2)+'%')
 }
 if(lens.reveal!==(high&&motion)){lens.reveal=high&&motion;node.classList.toggle('roar47',lens.reveal)}
}


function bind(g){
 const r=route3,look=mode==='arena'?Deck.outfit(r):Career.data.look
 const overlay=$('battle')
 g.look=look;g.duos=mode==='arena'?Deck.linked(r):0
 overlay.className=''
 overlay.dataset.diamond52=String(!!g.diamond52)
 delete overlay.dataset.vine52
 if(mode==='arena'&&r.items.includes('vine52')){
  g.vine52=1+r.at
  overlay.dataset.vine52=r.at
  overlay.style.setProperty('--vine52',(.24+.12*r.at)+'vw')
 }
 overlay.innerHTML=''
 overlay.style.setProperty('--riff-beat',Math.round(60000/(g.song.bpm*g.rate))+'ms')
 if(mode!=='arena'){
  if(mode==='face52'||mode==='retro'||mode==='season'||mode==='overdrive'||mode==='arcade'||mode==='tour'||mode==='practice'||mode==='tutorial')overlay.innerHTML=concertView(look,mode==='tutorial'?30:mode==='practice'&&!(g.house>=16)?29:g.house)
  g.lens47={node:$('concert47'),reduced:matchMedia('(prefers-reduced-motion: reduce)'),next:-99,last:-99,prev:0,zoom:0,start:-99,length:0,sign:-1};Stage.place47(g.lens47.node);if(!g.lens47.node)g.lens47=null
  Music.pedals?.(mode==='tutorial'?[]:[Career.pedals[look.pedal]].filter(Boolean))
  return
 }
 Music.pedals?.(r.items.filter(k=>Career.pedals.includes(k)))
 const b=g.fight=Fight.begin(r,g.notes,r.active,{bpm:g.song.bpm,role:g.role,chords:cfg.chords40!==false})
 g.maxUnits=Rivals.units(g.notes)
 if(r.items.includes('flex'))g.window+=.02*g.rate
 b.cues52=g.sections.map(s=>s.t);b.baseWindow=g.window
 const m=Foes.list[b.boss],c=Avatar.colors[look.paint]
 overlay.style.setProperty('--boss',m.color)
 overlay.dataset.boss=b.boss
 function fighter(mine,ink,art,name){
  const id=mine?'me':'foe'
  return '<div class="fighter '+id+'" style="--ink:'+ink+'"><div class="badgeLife"><div class="spread"><strong>'+name+'</strong><b id="'+id+'HP"></b></div><div class="life"><i id="'+id+'Life"></i></div></div><div class="headShot" id="'+id+'Portrait">'+art+'</div>'+(mine?'':'<div id="rivalSpeech"></div>')+'<strong id="'+id+'Damage" class="number"></strong><div class="counter"><b id="'+id+'Alert"></b><span id="'+id+'Tip"></span><div class="life"><i id="'+id+'Wave"></i></div></div></div>'
 }
 overlay.innerHTML=concertView(look,g.house)+fighter(true,c,'',safe(Career.musician().name))+fighter(false,m.color,Giants.figure(b.boss),m.short||m.name)
 g.lens47={node:$('concert47'),reduced:matchMedia('(prefers-reduced-motion: reduce)'),next:-99,last:-99,prev:0,zoom:0,start:-99,length:0,sign:-1};Stage.place47(g.lens47.node);if(!g.lens47.node)g.lens47=null
 tick(g)
}
function animate(id,k,duration){
 const e=$(id)
 if(!e)return
 e.getAnimations().forEach(a=>a.cancel())
 e.animate(k,{duration,fill:'forwards',easing:'ease-out'})
}
function reaction(kind,strength,message){
 const friendly=kind==='miss'||kind==='block',target=friendly?'me':'foe'
 const id=target+'Damage',e=$(id)
 Stage.attack?.(kind==='reflect'?'burst':kind,strength)
 if(!e)return
 const isKO=kind==='ko',large=['burst','block','ko'].includes(kind)||message.startsWith('Phase')
 e.textContent=message;e.style.color=kind==='block'?'#a4ff94':kind==='miss'?'#ff6a61':kind==='hit'?'white':'#ffe282'
 animate(id,[{opacity:1,transform:'scale(.6)'},{opacity:1,transform:'translateY(-1vh) scale('+(large?1.26:1)+')',offset:.25},{opacity:isKO?1:0,transform:'translateY(-4vh) scale(1)'}],large?840:365)
 if(friendly||isKO)animate(target+'Portrait',[{filter:'brightness(2.4)',transform:'rotate('+(friendly?-5:6)+'deg) scale(1.08)'},{filter:isKO?'grayscale(1) brightness(.45)':'none',transform:isKO?'rotate(12deg) scale(.8)':'none'}],large?560:150)
 if(isKO){
  const b=session?.fight
  if(b)animate('foePortrait',Foes.finisher(b.boss),960)
  shout((b?.finishName||'K.O.')+'  /  K.O.')
 }else if(kind==='burst')shout('Décharge !')
}
function scene(g){
 const b=g.fight
 if(!b)return null
 const look=g.look
 return {boss:b.boss,hp:b.hp/b.maxHP,enemy:b.enemy/b.max,charge:b.charge/b.capacity,phase:b.phase,color:Foes.list[b.boss].color,trail:look.trail,power:Math.min(1,.12*b.r.items.length+Math.min(g.combo/32,.55))}
}
function tick(g,t=0,view=null){
 if(g.fight?.baseWindow)g.window=g.fight.baseWindow+(g.fight.distortEnd>t&&t>=0?.022*(g.rate||1):0)
 direct(g,t,view)
 const b=g.fight
 if(!b){delete $('mission').dataset.move;return}
 Fight.pulse(b,g)
 if(b.ko&&!b.restored)Rivals.retire(g,t)
 RivalMotion.tick(b,g,t,view)
 const mission=$('mission')
 if(view){
  if(mission.dataset.move!==view.step)mission.dataset.move=view.step
 }else if(mission.dataset.move)delete mission.dataset.move
 const w=b.waves[b.wave],r=b.r
 const el=$('foePortrait'),state=b.ko?'ko':b.effect||('phase'+b.phase)
 if(el.dataset.phase!==state)el.dataset.phase=state
 function meter(id,pct){$(id).style.transform='scaleX('+clamp(pct,0,1)+')'}
 textAt('meHP',Math.ceil(b.hp)+' PV');textAt('foeHP',Math.ceil(b.enemy*10)+' PV')
 meter('meLife',b.hp/b.maxHP);meter('foeLife',b.enemy/b.max)
 meter('meWave',b.charge/b.capacity)
 textAt('meAlert',b.ko?'Rappel':b.charge>=b.capacity?'Décharge prête':'Énergie   '+Math.floor(b.charge/b.capacity*100)+' %')
 textAt('meTip',b.ko?(b.encoreBest>=12?'Bonus +5 000':'Série '+b.encore+' / 12'):b.distortEnd>t&&t>=0?'+22 ms · '+Math.ceil(b.distortEnd-t)+' s':b.shield?'Bouclier ×'+b.shield:b.charge>=b.capacity?'Vise un accent':r.hand?.length?b.bursts+' déch. · '+r.hand.length+' cartes':b.bursts+' décharge'+(b.bursts>1?'s':''))
 textAt('foeAlert',b.ko?'K.O.':view?.step==='counter'?'Étourdi !':view&&w?'Contre  '+w.move.hits+' / '+w.move.need:w?Fight.signatures[w.type][1]+'  '+w.value+' / '+w.need:'Fin de phrase')
 const cue=b.burn?'Feu ×'+b.burn:b.shards?'Armure ×'+b.shards:b.silent?'Son coupé':b.effect?Rivals.book[b.boss][0]:'Riposte'
 textAt('foeTip',b.ko?'12 de suite · +5 000':view?.step==='counter'?'Riposte annulée':w?(w.disarmed||w.value>=w.need?'Parade prête':cue+' · '+(w.stop-g.idx)+' notes'):'')
 $('foeAlert').style.color=w&&(w.disarmed||w.value>=w.need)?'#a5ff77':''
 meter('foeWave',view?.step==='counter'?view.energy:b.ko||!w?0:view?w.move.hits/w.move.need:(g.idx-w.start)/(w.stop-w.start))
 hud.classList.toggle('danger',b.hp<=22&&!b.ko)
 textAt('mission',view?Rivals.hint(b,view):formats[r.kind][0]+'  /  '+pad(r.at+1)+' · '+(b.ko?'K.O.':b.effect?Rivals.book[b.boss][0]:(b.danger?'Élite · ':'')+'Phase '+b.phase))
}
function judge(g,n,kind,perfect){if(g.fight)Fight.judge(g.fight,g,n,kind,perfect,reaction)}
function tail(g,success){if(g.fight)Fight.hold(g.fight,success,reaction)}
function recapFight(g){
 const b=g.fight
 if(!b)return ''
 const w=b.waves[b.wave]
 return '<div class="pauseRule">'+Foes.list[b.boss].name+' · '+Math.ceil(b.enemy*10)+' PV restants<br>'+(b.ko?'K.O. · Profite du rappel !':w?Rivals.description(b.boss,b.r.config)+' · Vise les doubles éclats blancs pour contrer.':'')+'</div>'
}
function result(g){
 const r=route3,b=g.fight
 Music.silence?.(false)
 const won=b.ko&&b.hp>0,stage=r.at+1
 const end=stage===Fight.total(r.kind),long=permanent(r)
 const keyBest=r.kind==='day'?dayKey(r.date,r.config):['arena',r.kind,r.config.diff,r.config.role,+r.config.strum,...(long?[]:[b.boss,g.song.id])].join('.')
 const old=Career.data.records[keyBest]||0
 r.hp=Math.min(Fight.maxHP(r),b.hp+(won&&r.kind==='saga'?10:0))
 r.revived=b.revived;r.pogoSaved=b.pogoSaved;r.total+=g.score;r.played.push(g.song.id)
 r.log.push({title:g.song.title,rank:grade(g,true),score:g.score})
 const first=won&&r.kind==='day'&&Career.data.lastDaily!==r.date
 if(first)Career.data.lastDaily=r.date
 if(won)Career.data.records[keyBest]=Math.max(old,r.total)
 const award=Career.earn(g,won,{boss:b.boss,kind:r.kind,stage,first,crown:won&&end&&long})
 const gold=long&&won&&!end?Road40.payout(r,b,g):0
 if(long){
  if(!won||end){saved=null;save(key,null)}
  else{r.at++;r.phase='loot';Fight.loot(r);checkpoint()}
 }
 if(cfg.crowd)Music.crowd(won?'cheer':'boo',.54*cfg.crowd/100)
 const heading=!won?'Défaite':end&&long?'Légende !':'K.O. !'
 const detail=' · '+b.counters+' contre'+(b.counters>1?'s':'')+(r.hand?.length?' Cartes +'+Math.round(b.cardDamage*10)+' dégâts, +'+Math.round(b.cardHeals)+' PV':'')
 const reason=won?long&&!end?'+'+gold+' jetons · '+Math.ceil(r.hp)+' PV pour la suite.':long?'Tous les boss sont tombés.':first?'Défi réussi · Bonus du jour obtenu':'Combat gagné':b.hp<=0?'Tu as perdu tous tes PV.':'Il restait '+Math.ceil(b.enemy*10)+' PV au boss à la fin du titre.'
 const view=()=>{
  screen('arenaResult',()=>won&&long&&!end?reward():hub(),view)
  const go=won&&long&&!end?btn('Choisir un objet',reward,'cta'):btn(long?'Nouvelle partie':'Rejouer',()=>{if(long)return setup(r.kind);return begin()},'cta')
  const list=r.log.map((a,i)=>'<div title="'+safe(a.title)+'"><i style="height:'+Math.max(4,a.rank)+'%"></i><span>'+pad(i+1)+'</span></div>').join('')
  const right=won?'<div class="winner">'+Career.hero(g.look)+'</div>':'<div class="enemyBill">'+poster(b.boss,'Rival   /   '+zones[b.boss])+'</div>'
  const stats=[['Performance',grade(g,true)+'/100'],['Parades',b.blocks],['Décharges',b.bursts],['Série max.',g.best]]
  const headingUI=title(formats[r.kind][0]+'   /   '+pad(stage)+'   ·   '+safe(g.song.title),heading)
  shell('<div class="posterHub results3"><div class="gates">'+headingUI+'<p>'+reason+detail+Shop.payout(g)+'</p><div class="points3">'+num(r.total)+' <small>pts · '+(won&&r.total>old?'Record !':'Record '+num(old))+'</small></div><div class="stats">'+stats.map(([k,v])=>'<div class="stat"><small>'+k+'</small><strong>'+v+'</strong></div>').join('')+'</div>'+recap(g,true)+Career.ribbon(award)+(long&&end?'<div class="history">'+list+'</div>':'')+go+'<div class="pair">'+btn('La loge',()=>Locker.open(()=>view()))+btn('Arène',()=>hub())+'</div></div>'+right+'</div>')
 }
 view()
}
function arrive(){
 if(window.overdriveStart)return window.overdriveStart()
 home(2)
}
return {concertView,arrive,hand,draft,state,hub,setup,roads,restore,leave,result,bind,judge,tail,scene,tick,hint,recapFight,fileDone,reward,pack,play,resume}
})()
