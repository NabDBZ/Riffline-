// A fitting is private to the current visit. The console, collection and
// stage all use the same item IDs, artist slots and saved outfits.
window.Locker=(()=>{
'use strict'
const shop=Shop.closet
const tabs=['Skins','Guitares','Chapeaux','Vestes','Chaussures','Décors','Mes looks']
const fields=['skin','axe','hat','jacket','shoes']
const accents=['#48f4d1','#9aabff','#ffca68','#fda1f0','#91ddff','#cda7ff','#f9cd61']
const labels=['Mon artiste','Guitare d’origine','Sans chapeau','Veste d’origine','Paire d’origine']
const glyphs=[
 'M4 21v-2a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v2M16 7a4 4 0 1 0-8 0 4 4 0 1 0 8 0Z',
 'm11 11 8-8 2 2-8 8M9 8Q6 8 6 11q0 1-2 2c-4 3 4 11 7 7q1-2 2-2 4 0 3-4M6 15l3 3m9-14 2-2 2 2-2 2',
 'M4 15Q4 6 12 6t8 9H4Zm8-9V4M4 15l-2 3h20l-2-3M9 15q0-7 3-9',
 'm8 3-6 4 2 5 3-2v11h10V10l3 2 2-5-6-4-4 5-4-5Zm4 5v13M8 3l-1 5 5 4 5-4-1-5',
 'M3 6h5l5 6 7 3q2 1 2 4H2L3 6Zm-1 10h19M8 11l3-2m-1 4 3-2',
 'M2 20h20M4 17V4h16v13M4 7h16M9 7l-3 8m9-8 3 8M7 17h10',
 'M8 3h13v14H8zM4 7H3v14h13v-1M11 10h7m-3-3v6'
]
const mark=i=>'<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.8"><path d="'+glyphs[i]+'"/></svg>'
const pageSize=8
const t=(fr,en)=>Lang.english()?en:fr
const wins=n=>n+' '+(n===1?t('victoire','win'):t('victoires','wins'))
const levels52=[1,3,5,8,12]
const forms52=()=>Array.from({length:9},(_,i)=>shop.get('c'+(227+i)))
const roomTitle=()=>t('Loge 3D','Backstage')
const pogoTitle=()=>t('Styles de Pogo','Pogo styles')+' · '+Math.min(9,Legends52.mastery('c42'))+'/9'
let fromRoom=false
let parent,fromShop=false,tab=0,onlyStars=false,sorted=false,first=0,index=0,all=[],row=[],draft,initial,restorePanel,styleCache={}
const base=()=>({key:'default',blank:true,name:labels[tab],color:'#426477'})
const changed=(a,b)=>a.skin!==b.skin||a.gilt!==b.gilt||Object.keys({...Rack.base,...Rack.standard}).some(k=>a.gear[k]!==b.gear[k])
const dirty=()=>changed(initial,draft)
const artist=()=>safe(Career.musician().name)
const current=()=>row[index]
// One-shot launch preview. It does not grant a skin or change the active outfit.
let previewBase=false,reviewing=null,grouped=Encore.group([])
function pogo(){
 const v=shop.get('c42')
 if(!shop.owns(v)){
  mode='market';clear('lockerPanel',()=>open())
  shell('<div class="stack center">'+title('La Loge   /   Saison 1','Pogo')+
   '<div class="preview41" style="position:relative;width:44vh;height:51vh">'+shop.sprite(v,true,{...Rack.base,...Rack.standard})+'</div>'+
   '<p>À débloquer au premier palier du passe de saison</p>'+btn('Retour à la Loge',()=>open(),'cta')+'</div>')
  Shop.mounted()
  return
 }
 parent=()=>home(5);fromRoom=fromShop=onlyStars=sorted=false
 initial=shop.snapshot();draft=shop.snapshot();styleCache={}
 previewBase=true;section(0,'c42')
}
function open(back=()=>home(5),shopOrigin=false){
 fromRoom=page==='face52Home'&&!shopOrigin
 previewBase=false;parent=back;fromShop=shopOrigin
 onlyStars=sorted=false
 reset(0)
}
function reset(t){
 initial=shop.snapshot();draft=shop.snapshot();styleCache={}
 section(t)
}
function list(t){
 if(t===6)return Array.from({length:4},(_,n)=>({key:'look'+n,n,name:'Look 0'+(n+1),saved:shop.saved(n)}))
 return all.filter(v=>t===5?v.scene:t===0?!v.scene&&!v.part:v.part===fields[t])
}
const isWorn=(v,fit)=>tab===5?cfg.house===16+v.i||shop.wallpaper()===v.i:tab===6?v.saved&&!changed(fit,v.saved):tab===0?(v.blank?!fit.skin:fit.skin===v.key):fit.gear[fields[tab]]===(v.n||0)
function section(t,preferred){
 if(t!==0||preferred!=='c42')previewBase=false
 tab=wrap(t,7)
 all=shop.items()
 row=list(tab)
 if(tab!==6){
  if(onlyStars)row=row.filter(v=>shop.favorite(v.key))
  if(tab===0){
   grouped=Encore.group(row,[preferred,draft.skin])
   row=grouped.row
  }
  if(sorted)row.sort((a,b)=>shop.identity(a).name.localeCompare(shop.identity(b).name,'fr'))
  if(tab<5&&!onlyStars)row.unshift(base())
 }
 let i=preferred?row.findIndex(v=>v.key===preferred):-1
 if(i<0)i=row.findIndex(v=>isWorn(v,draft))
 index=Math.max(i,0);first=Math.floor(index/pageSize)*pageSize
 draw()
}
function fitting(v=current()){
 if(previewBase&&tab===0&&v?.key==='c42')return {skin:v.key,gear:{...draft.gear,...Rack.base,...Rack.standard},gilt:false}
 if(!v||tab===5)return draft
 if(tab===6)return v.saved||draft
 const gear={...draft.gear}
 if(tab>0)return {...draft,gear:{...gear,[fields[tab]]:v.n||0}}
 if(isWorn(v,draft))return draft
 const saved=styleCache[v.key],style=saved?.gear||Shop.design(v.blank?null:v)
 for(const k in Rack.standard)gear[k]=style[k]
 return {skin:v.blank?null:v.key,gilt:saved?.gilt??(!v.blank&&!!shop.gilded(v)),gear}
}
function stage(s){
 previewBase=false
 styleCache[draft.skin||'default']=draft
 draft={...s,gear:{...s.gear}}
}
function thumb(v,t){
 if(v&&!v.blank)return shop.sprite(v)
 if(t===0)return Avatar.draw(Career.data.look)
 return '<span class="emptyGlyph">'+mark(t)+'</span>'
}
function still(suit,piece,n){
 if(!piece)return shop.render(suit)
 if(piece.three)return shop.sprite(piece).replace('data-mesh41=', 'data-outfit="'+n+'" data-mesh41=')
 return shop.render(suit).replace('class="player41"','class="static421"')
}
function tile(v){
 const saved=tab===6
 const suit=saved?v.saved:null
 const piece=saved?shop.get(suit?.skin):v
 const chosen=isWorn(v,draft)
 const flag=chosen?(tab===5?'Actif':isWorn(v,initial)?'Équipé':'Essayé'):''
 const color=piece?.color||accents[tab]
 const deco=suit?still(suit,piece,v.n):saved?'<span class="blankLook">＋</span>':thumb(piece,saved?0:tab)
 const fav=!saved&&!v.blank?'<span class="lockStar '+(shop.favorite(v.key)?'marked':'')+'" data-pin="'+v.key+'" title="Favori · F">'+(shop.favorite(v.key)?'★':'☆')+'</span>':''
 const label=saved?(suit?piece?.name||artist():'Enregistrer ici'):v.blank?'Origine':v.part||v.scene?v.kind:shop.tag(v)
 const extras=suit?'<span class="lookExtras">'+Stock.fields.map(k=>Stock.find(k,suit.gear[k])).filter(Boolean).map(v=>'<i>'+shop.sprite(v)+'</i>').join('')+'</span>':''
 const styles=options(v)
 const small=saved?suit?'Look 0'+(v.n+1):'Libre · 0'+(v.n+1):styles.length>1?shop.styleCount(styles):label
 const name=saved?label:styles.length>1?shop.identity(v).name:v.name
 return btn('<div class="cellImage">'+deco+'</div>'+extras+fav+(flag?'<span class="wornLabel">✓ '+flag+'</span>':'')+'<div class="cellText"><small>'+small+'</small><b class="'+(name.length>15?'long421':'')+'">'+name+'</b></div>',choose,'lockerCell'+(piece?.ink?' blackInk':'')+(v.scene?' worldCell':'')+(v.blank||saved&&!suit?' fromBase':'')+(chosen?' pinned':''),'style="--tone:'+color+';--edge:'+(piece?shop.accent(piece):accents[tab])+'"')
}
function strip(s){
 const item=(t)=>t===0?shop.get(s.skin):Stock.find(fields[t],s.gear[fields[t]])
 return fields.map((k,i)=>{
  const v=item(i)
  return '<button class="'+(tab===i?'chosen':'')+'" title="'+tabs[i]+' · '+(v?.name||labels[i])+'" onclick="Locker.section('+i+')"><span>'+thumb(v,i)+'</span></button>'
 }).join('')
}
// Styles share their original artist's live concert count. A player-created
// artist keeps a separate score per slot, just like the concert recorder.
function mastery(actor){
 const id=Encore.family(actor)||'local-'+Career.data.active
 const n=Legends52.mastery(id),count=levels52.filter(goal=>n>=goal).length
 const stars=levels52.map(goal=>'<i class="'+(n>=goal?'lit':'')+'">★</i>').join('')
 const next=levels52[count]
 const reward=id==='c42'&&forms52().find(v=>v.pogoWins>n)
 const title=actor?shop.identity(actor).name:artist()
 const detail=reward?t('Prochain style','Next style')+' · '+shop.styleName(reward):
  next?t('Prochaine étoile','Next star')+' · '+wins(next):t('Maîtrise maximale','Max mastery')
 return '<div class="mastery52"><div><small>'+t('Maîtrise','Mastery')+' · '+title+'</small><strong aria-label="'+count+' / 5">'+stars+'</strong></div>'+
  '<div><b>'+wins(n)+'</b><span>'+detail+'</span></div></div>'
}
// All nine rewards may be inspected here. Locked costumes never enter the
// fitting draft. Unlocking a style does not grant the season pass original.
function evolutions(which){
 const list=forms52(),n=Legends52.mastery('c42')
 const index=which==null?Math.min(n,list.length-1):wrap(which,list.length),v=list[index]
 const owned=shop.owns(v),required=v.pogoWins
 const firstPogo=all.find(item=>item.key===draft.skin&&Encore.family(item)==='c42')||all.find(item=>Encore.family(item)==='c42')
 const status=owned?t('Style débloqué','Style unlocked'):t('Gagne avec Pogo','Win with Pogo')+' · '+n+' / '+required
 const close=draw
 const show=item=>evolutions(list.indexOf(item))
 const toWardrobe=item=>{
  onlyStars=false
  section(0,item.key)
 }
 mode='market';clear('lockerPanel',close)
 const action=owned?btn(t('Sélectionner ce style','Select this style'),()=>toWardrobe(v),'cta'):
  firstPogo?btn(t('Sélectionner Pogo','Select Pogo'),()=>toWardrobe(firstPogo),'cta'):
  btn(t('Voir la boutique','Visit shop'),market,'cta')
 restorePanel=()=>evolutions(index)
 const arrows=choice('Style',shop.styleName(v),d=>evolutions(index+d))
 const tip=t('Gagne un concert avec n’importe quel style de Pogo pour débloquer le suivant.','Win a concert with any Pogo style to unlock the next one.')
 const hint=n>=9?t('Les neuf styles sont à toi.','All nine styles are yours.'):firstPogo?tip:
  t('Obtiens Pogo avec le passe de saison ou choisis une de ses variantes en boutique.','Claim Pogo in the season pass or get a Pogo style in the shop.')
 shell('<div class="inspect41 hasStyles50 evolution52" style="--series:'+v.color+';--rare:'+shop.accent(v)+'">'+
  '<section><div class="vitrine41"><div class="badge41">'+status+'</div><div class="preview41">'+shop.sprite(v,true,Shop.design(v))+'</div></div>'+
  '<div class="naming41"><p>'+v.info+'</p></div>'+mastery(v)+'</section>'+
  '<div class="buySide41 stack"><small>'+t('Maîtrise','Mastery')+' / '+wins(n)+'</small><h2>Pogo</h2>'+shop.picker(list,v)+
  '<p>'+hint+'</p>'+arrows+action+btn(t('Retour à la Loge','Back to locker'),close)+'</div></div>')
 loadThumbs()
 shop.bindPicker(list,show)
}
function display(){
 const dest=$('lockerStage');if(!dest)return
 const v=current(),scene=tab===5&&v,fit=fitting(),skin=shop.get(fit.skin)
 const green=ui.querySelector('footer .hint:nth-child(2)')
 if(green&&row.length)green.lastChild.textContent=options(v).length>1?' Styles':tab===5?' Utiliser':tab===6?' Choisir':' Essayer'
 const tint=(scene?v:skin)?.color||Avatar.colors[Career.data.look.paint]
 const name=tab===6?(skin?.name||artist()):v?.name||skin?.name||artist()
 const desc=scene?v.kind:tab===6?v?.saved?v.name:'Emplacement libre':v&&!v.blank?shop.tag(v):tab===0?'Artiste de la loge':tabs[tab]
 const preview=changed(fit,draft)
 dest.style.setProperty('--tone',tint)
 dest.className='lockerStage'+(scene?' stageSet':skin?.ink?' stageInk':'')
 const status=scene?'Décor':preview?'Aperçu':dirty()?'En essayage':'Équipé'
 const multi=options(v).length>1
 const label=!v?'Afficher tout':multi?'Voir les styles':scene?'Utiliser le décor':tab===6&&!v?.saved?'Enregistrer ici':'Équiper'
 dest.innerHTML='<div class="lockScreen"><div class="lockPlate"></div><div class="preview41">'+(scene?shop.sprite(v,true):shop.render(fit))+'</div><span class="lockBadge">'+status+'</span>'+
  (skin?.three&&!scene?'<span class="lock360">↔ 360°</span>':'')+
  '<div class="lockName"><small>'+desc+'</small><h3>'+name+'</h3></div></div>'+
  (scene?'':mastery(skin))+'<div class="lockBar">'+strip(fit)+'<button class="lockApply" onclick="Locker.'+(multi?'choose':'apply')+'()">'+label+'</button></div>'
}
function hint(i){
 if(page!=='locker'||!row.length||!$('lockerStage'))return
 index=first+i
 if(current()?.key!=='c42')previewBase=false
 if($('lockerStage').firstChild){
  Foundry.stop();Players.stop();display()
  Stock.paint($('lockerStage'));loadThumbs();Worlds.refresh();Foundry.attach();Players.attach()
 }else display()
}
function loadThumbs(){
 for(const e of ui.querySelectorAll('img[data-mesh41]:not([src])'))e.src=Foundry.thumbnail(+e.dataset.mesh41)
}
function draw(){
 reviewing=null
 mode='market';clear('locker',()=>leave(parent))
 restorePanel=draw
 const pages=Math.max(1,Math.ceil(row.length/pageSize))
 const chips=tabs.map((name,i)=>'<button class="'+(tab===i?'onTab':'')+'" onclick="Locker.section('+i+')">'+mark(i)+name+'<span>'+(i===6?list(i).filter(v=>v.saved).length+'/4':i===0?Encore.group(list(i)).row.length:list(i).length)+'</span></button>').join('')
 const roomButton='<button class="roomLink52" onclick="Locker.room()" title="'+roomTitle()+' · B">'+icon('star')+roomTitle()+'</button>'
 const top='<div class="lockerTop"><h2>La loge</h2><button onclick="Locker.actors()" title="Créer ou modifier un artiste">'+mark(0)+'Artistes · '+artist()+icon('next')+'</button><div class="lockerTools">'+roomButton+'<button onclick="Locker.pieces()">Pièces de carrière</button><button onclick="Locker.style()">'+(tab===5?'Scène et accueil':'Personnaliser')+'</button><button onclick="Locker.shop()">Boutique '+icon('next')+'</button></div></div>'
 const browse=tab===6?'<button onclick="Locker.storeLook()">Enregistrer ma tenue ici</button>':'<button class="'+(onlyStars?'pinned':'')+'" onclick="Locker.stars()">★ Favoris</button><button onclick="Locker.sort()">'+(sorted?'A → Z':'Par série')+' '+icon('next')+'</button>'
 const tools='<div class="lockFilters"><b>'+(tab===6?'Looks de '+artist():(onlyStars?num(row.length)+' en favoris':num(all.length)+' articles acquis'))+'</b>'+(tab===0?'<button class="pogoLink52" onclick="Locker.evolutions()">'+pogoTitle()+'</button>':'')+browse+'</div>'
 const cards=row.length?'<div class="lockerGrid">'+row.slice(first,first+pageSize).map(tile).join('')+'</div>':'<div class="lockerEmpty"><h3>Aucun favori ici</h3><p>Utilise ☆ sur une pièce pour la retrouver ici.</p>'+btn('Voir ma collection',stars,'cta')+'</div>'
 const dots=Array.from({length:pages},(_,j)=>'<button aria-label="Page '+(j+1)+'" onclick="Locker.jump('+j+')" class="'+(j===first/pageSize?'here41':'')+'"></button>').join('')
 const changePage=pages<2?'':'<div class="scroll41"><button aria-label="Page précédente" onclick="Locker.shift(-1)">'+icon('prev')+'</button><div>'+dots+'</div><button aria-label="Page suivante" onclick="Locker.shift(1)">'+icon('next')+'</button><small>'+(first/pageSize+1)+' / '+pages+'</small></div>'
 const meta='<div class="lockerBottom">'+(dirty()?'<button onclick="Locker.undo()">↶ Annuler les essais</button>':tab===6?'<span>Quatre looks par artiste</span>':'<span>☆ Favori · F</span>')+changePage+'</div>'
 const help='<span class="hint">'+dot(2)+dot(3)+' Pages</span><span class="hint">'+dot(4)+' Catégorie</span><span class="hint"><span class="key">Select</span> Options</span><span class="hint"><span class="key">Start</span> '+(tab===5?'Décor':tab===6&&!current()?.saved?'Enregistrer':'Équiper')+'</span>'
 shell('<div class="locker">'+top+'<div class="lockerTabs">'+chips+'</div><div class="lockerMain"><section>'+tools+cards+meta+'</section><aside id="lockerStage"></aside></div></div>',index-first,help)
 if(!row.length){display();Shop.mounted()}
 for(const e of ui.querySelectorAll('[data-pin]'))e.onclick=ev=>{ev.stopPropagation();pin(e.dataset.pin)}
}
function jump(n){
 if(!row.length)return
 first=wrap(n,Math.ceil(row.length/pageSize))*pageSize;index=first;draw()
}
function shift(d){if(row.length>pageSize)jump(first/pageSize+d)}
function move(d){
 if(!row.length)return
 const i=wrap(index+d,row.length),start=Math.floor(i/pageSize)*pageSize
 if(start===first)highlight(i-first)
 else{index=i;first=start;draw()}
 Music.sfx('click')
}
function pin(key=current()?.key){
 if(!shop.toggle(key))return
 section(tab,key)
}
function stars(){onlyStars=!onlyStars;section(tab)}
function sort(){sorted=!sorted;section(tab,current()?.key)}
function undo(){reset(tab)}
function panel(head,note,actions,selected=0,cancel=draw){
 restorePanel=()=>panel(head,note,actions,selected,cancel)
 mode='market';clear('lockerPanel',cancel)
 const buttons=actions.map(([text,action,cta])=>btn(text,()=>action(),cta?'cta':'btn')).join('')
 shell('<div class="cash41 stack lockPanel">'+title('La loge  /  '+artist(),head)+(note?'<p>'+note+'</p>':'')+buttons+'</div>',selected)
}
function options(v=current()){
 return tab===0&&v&&!v.blank?grouped.styles(v):[]
}
// An alternate is only a preview until the player tries or equips it.
function review(v){
 const styles=options()
 if(!styles.includes(v))return
 reviewing=v
 const fit=fitting(v)
 const close=()=>section(0,current().key)
 restorePanel=()=>review(v)
 clear('locker',close)
 const buttons=btn('Essayer',()=>{stage(fit);section(0,v.key)},'cta')+
  btn('Équiper',apply)+btn(shop.favorite(v.key)?'★ Retirer des favoris':'☆ Ajouter aux favoris',reviewPin)+
  btn('Retour à la Loge',close)
 const turn='<div class="rotate41"><button onclick="Foundry.spin(-.6)">'+icon('prev')+'</button><small>Glisser pour tourner · 360°</small><button onclick="Foundry.spin(.6)">'+icon('next')+'</button></div>'
 shell('<div class="inspect41 hasStyles50" style="--series:'+v.color+';--rare:'+shop.accent(v)+'">'+
  '<section><div class="vitrine41"><div class="badge41">'+shop.tag(v)+'</div><div class="preview41">'+shop.render(fit)+'</div></div><div class="naming41"><p>'+v.info+'</p></div>'+mastery(v)+turn+'</section>'+
  '<div class="buySide41 stack"><small>La loge / '+artist()+'</small><h2>'+shop.identity(v).name+'</h2>'+shop.picker(styles,v)+buttons+'</div></div>',0,shop.styleHints()+'<span class="hint"><span class="key">Start</span> Équiper</span>')
 shop.bindPicker(styles,review)
}
function reviewPin(){
 const v=reviewing
 if(!shop.toggle(v.key))return
 if(onlyStars)section(0,v.key)
 else review(v)
}
function reviewStep(d){
 const styles=options()
 review(styles[wrap(styles.indexOf(reviewing)+d,styles.length)])
}
function choose(){
 if(!current())return stars()
 if(options().length>1)return review(current())
 if(tab===5)return scenery()
 if(tab===6&&!current().saved)return storeLook()
 stage(fitting());draw()
}
function apply(){
 if(!current())return stars()
 if(tab===5)return scenery()
 if(tab===6&&!current()?.saved)return storeLook()
 const s=fitting(reviewing||current())
 if(shop.wearLook(s)){
  initial=shop.snapshot();draft=shop.snapshot();styleCache={}
  if(tab===0)section(0,s.skin);else draw()
  toast('Tenue équipée · '+Career.musician().name)
 }
}
function storeLook(){
 const v=current();if(tab!==6||!v)return
 const put=()=>{if(shop.wearLook(draft,v.n)){section(6,v.key);toast(v.name+' enregistré')}}
 if(!v.saved)return put()
 panel('Remplacer le look ?','Ta tenue en essayage remplacera le look 0'+(v.n+1)+'.',[['Annuler',draw],['Remplacer',put,true]])
}
function leave(next){
 if(!dirty())return next()
 panel('Garder tes essais ?','La tenue essayée est prête. Tu peux l’équiper ou revenir à ta tenue précédente.',[
  ['Continuer l’essayage',draw],['Équiper et continuer',()=>{if(shop.wearLook(draft))next()},true],['Abandonner les essais',next]])
}
function actors(){leave(()=>Career.dressing(()=>reset(0)))}
function pieces(){leave(()=>Career.dressing(()=>reset(0),true))}
function room(){
 // Re-enter the actual room editor if this visit started there. This keeps
 // the unsaved room changes alive and prevents a room/locker back loop.
 if(fromRoom)return leave(parent)
 const back=parent,origin=fromShop,sectionId=tab,key=current()?.key,favs=onlyStars,sort=sorted
 leave(()=>Backstage52.open(()=>{
  parent=back;fromShop=origin;fromRoom=previewBase=false
  onlyStars=favs;sorted=sort
  initial=shop.snapshot();draft=shop.snapshot();styleCache={}
  section(sectionId,key)
 }))
}
function market(){
 if(fromShop)return leave(parent)
 // A shop visit can itself open a second fitting room. Preserve the
 // original caller so Back still reaches Home or the same survival show.
 const t=tab,returnTo=parent,starsBefore=onlyStars,sortBefore=sorted,roomBefore=fromRoom
 leave(()=>shop.shopping(()=>{
  parent=returnTo;fromShop=false;fromRoom=roomBefore;onlyStars=starsBefore;sorted=sortBefore;reset(t)
 },t))
}
function style(){
 if(!current())return stars()
 if(tab===5)return scenery()
 const s=fitting(),v=shop.get(s.skin)
 Rack.open(v||null,draw,s.gear,gear=>shop.render({...s,gear}),gear=>{
  stage({...s,gear})
  if(onlyStars)onlyStars=false
  tab=0
  return true
 },true,()=>section(0))
}
function scenery(){
 const v=current();if(!v)return
 const hall=cfg.house===16+v.i,wall=shop.wallpaper()===v.i
 const set=(concert,paper)=>{if(shop.scene(v,concert,paper))draw()}
 panel(v.name,v.info,[
  [hall?'Revenir à la scène automatique':'Utiliser en concert',()=>set(hall?-1:1,0)],
  [wall?'Retirer le fond d’accueil':'Utiliser à l’accueil',()=>set(0,wall?-1:1)],
  ['Scène et accueil',()=>set(1,1),true],['Retour',draw]])
}
function more(){
 if(reviewing)return reviewPin()
 const v=current(),s=fitting(),actor=shop.get(s.skin)
 const items=[[roomTitle(),room]]
 if(tab===0)items.push([pogoTitle(),evolutions])
 if(tab===6)items.push(['Enregistrer ma tenue ici',storeLook])
 else{
  if(v&&!v.blank)items.push([shop.favorite(v.key)?'Retirer des favoris':'★ Ajouter aux favoris',()=>pin(v.key)])
  items.push([onlyStars?'Tout afficher':'Voir mes favoris',stars],[sorted?'Trier par série':'Trier de A à Z',sort])
 }
 if(tab!==5)items.push(['Personnaliser la tenue',style])
 if(actor&&actor.three&&shop.unlocked(actor)&&tab!==5)items.push([s.gilt?'Retirer la finition or':'Essayer la finition or',()=>{stage({...s,gilt:!s.gilt});section(0)}])
 items.push(['Créer ou modifier un artiste',actors],['Pièces de carrière',pieces],['Boutique',market])
 if(dirty())items.push(['Annuler les essais',undo])
 panel('Options','',items)
}
function input(i){
 if(reviewing){
  if(i===4)reviewPin()
  else if(i===2||i===3)reviewStep(i===2?-1:1)
  else return false
  return true
 }
 if(i===4)section(tab+1)
 else if(i===2||i===3)shift(i===2?-1:1)
 else if(i>=5)move(i===5?-1:1)
 else return false
 return true
}
function key(k,repeat){
 if(reviewing){
  const fn=({ARROWLEFT:()=>reviewStep(-1),ARROWRIGHT:()=>reviewStep(1),F:reviewPin,E:apply})[k]
  if(!fn)return false
  if(!repeat)fn()
  return true
 }
 const action=({B:room,F:pin,L:()=>section(6),V:style,TAB:()=>section(tab+1),ARROWLEFT:()=>move(-1),ARROWRIGHT:()=>move(1),PAGEUP:()=>shift(-1),PAGEDOWN:()=>shift(1),M:more,E:apply})[k]
 if(!action)return false
 if(!repeat)action()
 return true
}
return {open,pogo,room,evolutions,hint,section,choose,apply,actors,pieces,more,style,shop:market,shift,jump,stars,sort,storeLook,undo,key,input,restore:()=>restorePanel()}
})()
