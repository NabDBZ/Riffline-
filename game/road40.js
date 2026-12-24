// The detour is part of the same checkpoint as the concert. Only chart may
// advance the route RNG. Opening a menu again cannot restock a vendor or chest.
window.Road40=(()=>{
'use strict'
const events={
 shop:['Marché de nuit','gear','#ffe374','Dépense tes jetons pour te soigner, acheter un objet ou le renforcer.','Atelier ouvert'],
 chest:['Coffre pirate','star','#87fdaa','Un objet supplémentaire gratuit. Tu le gardes jusqu’à la fin de la série.','Butin garanti'],
 festival:['Festival','sound','#56ecfc','Le public te soutient. Le prochain concert rapporte 35 % de points en plus.','Score +35 %'],
 unknown:['Zone inconnue','disc','#ca99ff','Un contrat surprise à révéler. Un gain est garanti.','Événement secret'],
 elite:['Fosse élite','bolt','#ff8049','Parades élite et boss renforcé de 8 %. Gagne 20 % de points et 75 jetons de plus.','Prime de 75 jetons'],
 curse:['Pacte maudit','fire','#ff548b','Parades élite. Tes erreurs coûtent 50 % de plus. Gagne 80 % de points et 45 jetons de plus.','Score +80 %']
}
const whispers=[
 'Un choc de cornes et ton ampli cède.','Mes crocs connaissent tes fausses notes.','Monte le son. Encore.','Tu vas couler avec le dernier accord.','Chaque mesure a son prix.',
 'J’entends le sol craquer sous tes pieds.','Répète après moi, si tu peux.','Au dernier refrain, c’est moi qui tire les fils.','Chaque éclat oublié renforce mon armure.','Une erreur. Une étincelle. Un brasier.','J’ai déjà calculé ton prochain faux pas.','J’ai fait taire des stades entiers.'
]
const name=k=>Fight.relics[k][0]
const iconFor=k=>'<i class="gem40" style="--tone:'+Fight.relics[k][3]+'">'+icon(Fight.relics[k][2])+'</i>'
const free=r=>r.items.filter(k=>!r.links.some(pair=>pair.includes(k)))
const level=(r,k)=>(r.forge[k]||0)+1
const rank=(r,k)=>['','I','II','III'][level(r,k)]
const price=(r,k)=>level(r,k)===1?35:55
const secrets=r=>Fight.recipes.filter(([key])=>Fight.discover(r).includes(key))
function init(r){
 r.coins??=0;r.links??=[];r.forge??={};r.path??=[]
 return r
}
function payout(r,b,g){
 init(r)
 const earned=55+Math.min(30,5*b.blocks)+Math.min(15,Math.floor(g.best/8)*3)+(r.event==='elite'?75:r.event==='curse'?45:0)
 r.coins+=earned;r.event='';r.stop='';r.detour=true
 r.nodes=null
 return earned
}
function chart(r){
 if(r.nodes)return
 const pool=Fight.deal(r,Object.keys(Fight.relics).filter(k=>k!=='battery'&&!r.items.includes(k)))
 // One shop slot favours an incomplete recipe, and every chest has a fixed seed.
 const partner=pool.find(k=>Fight.recipes.some(([, ,x,y])=>x===k&&r.items.includes(y)||y===k&&r.items.includes(x)))
 if(partner)pool.unshift(...pool.splice(pool.indexOf(partner),1))
 const last=r.path.at(-1),mid=Fight.deal(r,['chest','festival','unknown'].filter(k=>k!==last))
 const route=last==='elite'?'curse':last==='curse'?'elite':Fight.deal(r,['elite','curse'])[0]
 r.nodes=['shop',mid[0],route];r.heldLoot=pool.at(-1)||'battery'
 r.surprise=Fight.deal(r,['heal','cache','tokens'])[0]
 r.stock=pool.slice(0,3).map((key,i)=>({key,price:[65,55,80][i]}))
}
function grant(r,k){
 if(k!=='battery'&&!r.items.includes(k))r.items.push(k)
 r.hp=Math.min(Fight.maxHP(r),r.hp+(k==='heart'?25:k==='battery'?38:0))
}
function purchase(r,i){
 const a=r.stock?.[i]
 if(!r.detour||r.stop!=='shop'||!a||a.sold||r.coins<a.price||r.items.includes(a.key))return false
 r.coins-=a.price;a.sold=true;grant(r,a.key);return true
}
function improve(r,k){
 if(!r.items.includes(k)||level(r,k)>=3||r.coins<price(r,k))return false
 r.coins-=price(r,k);r.forge[k]=level(r,k);return true
}
function fuse(r,k,j){
 if(!free(r).includes(k)||!free(r).includes(j)||k===j||r.coins<70)return false
 r.coins-=70;r.links.push([k,j]);return true
}
function commit(r,k){
 if(!r.detour||r.stop||!r.nodes?.includes(k))return false
 r.stop=k;r.path.push(k)
 if(['elite','curse','festival'].includes(k))r.event=k
 if(k==='chest'||k==='unknown'&&r.surprise==='cache')grant(r,r.heldLoot)
 else if(k==='unknown'){
  if(r.surprise==='heal'&&r.hp<Fight.maxHP(r))r.hp=Math.min(Fight.maxHP(r),r.hp+35)
  else{r.surprise='tokens';r.coins+=85}
 }
 return true
}
function marker(k){
 const [label,shape,tone]=events[k]
 return '<i class="node40" style="--tone:'+tone+'" title="'+label+'">'+icon(shape)+'</i>'
}
function mapHint(i){
 const graph=$('branch40')
 if(graph)graph.dataset.sel=i
}
function open(r,api){
 const {screen,checkpoint,roads,hub,inventory,poster,routeTape}=api
 init(r)
 if(!r.nodes){chart(r);checkpoint()}
 const exit=()=>{r.detour=false;checkpoint();roads()}
 const next=Fight.index(r),boss=Foes.list[next]
 const rival=()=>'<div class="wanted">'+poster(next,'Prochain duel · '+Fight.signatures[next][0])+'<p>« '+whispers[next]+' »</p></div>'
 if(r.stop==='shop')return shop(r,api,exit)
 if(r.stop){
  const k=r.stop,a=events[k],gift=k==='chest'||k==='unknown'&&r.surprise==='cache'
  const desc=gift?Fight.relics[r.heldLoot][1]:k==='unknown'?(r.surprise==='tokens'?'Ton premier disque se vend à merveille. Tu gagnes 85 jetons.':'Les coulisses regorgent de provisions. Tu récupères jusqu’à 35 PV.'):a[3]
  screen('arenaStop',exit,()=>open(r,api))
  shell('<div class="spread">'+title('Itinéraire   /   '+a[0],gift?'Objet reçu':a[4])+inventory(r)+'</div><div class="arrival40" style="--tone:'+a[2]+'"><div class="large40">'+(gift?iconFor(r.heldLoot):marker(k))+'</div><div><small>'+a[0]+'   /   Concert '+(r.at+1)+'</small><h3>'+(gift?name(r.heldLoot):k==='unknown'?'Disque surprise':boss.name)+'</h3><p>'+desc+'</p>'+synergy(r)+'</div></div>'+btn('Choisir le prochain titre '+icon('next'),exit,'cta'))
  return
 }
 screen('arenaMap',()=>hub(),()=>open(r,api))
 const wire='<svg id="branch40" viewBox="0 0 100 100" preserveAspectRatio="none" fill="none" aria-hidden="true">'+[16,50,84].map(y=>'<path d="M7 50 L17 '+y+' H84 L100 50" vector-effect="non-scaling-stroke"/>').join('')+'</svg>'
 const choices=r.nodes.map((k,i)=>{
  const [label,mark,tone,desc,bonus]=events[k]
  return btn(marker(k)+'<div><div class="spread"><h3>'+label+'</h3><small>'+bonus+'</small></div><p>'+desc+'</p></div>',()=>{
   if(commit(r,k)){checkpoint();open(r,api)}
  },'path40','style="--tone:'+tone+'"')
 }).join('')
 const log=r.path.map(marker).join('')||'Premier embranchement'
 shell('<div class="roadWrap"><div class="spread">'+title('Concert '+(r.at+1)+'   /   '+Fight.total(r.kind)+'   ·   Un seul détour','La route')+inventory(r)+'</div>'+routeTape(r)+'<div class="roadBody branch40"><div class="paths40">'+wire+'<div class="pin40">'+Foes.art(Fight.index({...r,at:r.at-1}))+'</div>'+choices+'</div>'+rival()+'</div><div class="history40"><small>Étapes</small>'+log+'<b>Un choix définitif par concert</b></div></div>')
 mapHint(focus)
}
function synergy(r){
 const active=secrets(r)
 return '<div class="synergy40">'+(active.length?active.map(([,label,x,y,desc])=>'<span><b>'+label+'</b> · '+desc+'</span>').join(''):'<span>0 / '+Fight.recipes.length+' synergies secrètes · Certains objets se combinent automatiquement.</span>')+'</div>'
}
function shop(r,api,exit,at=0){
 const {screen,checkpoint,inventory}=api
 const refresh=(i=focus)=>{checkpoint();shop(r,api,exit,i)}
 screen('arenaShop',exit,()=>refresh(at))
 const cards=r.stock.map(({key:k,price,sold})=>btn('<small>'+(sold?'Acquis':price+' jetons')+'</small>'+iconFor(k)+'<h3>'+name(k)+'</h3><p>'+Fight.relics[k][1]+'</p>'+Fight.partner(r,k),()=>{
  if(!purchase(r,r.stock.findIndex(a=>a.key===k)))return toast(sold?'Déjà dans ton sac':'Jetons insuffisants')
  refresh()
 },'stock40'+(sold?' sold':''),'style="--tone:'+Fight.relics[k][3]+'"')).join('')
 const heal=btn(icon('heart')+' +30 PV · 30 jetons',()=>{
  if(r.hp>=Fight.maxHP(r))return toast('Ta vie est au maximum')
  if(r.coins<30)return toast('Jetons insuffisants')
  r.coins-=30;r.hp=Math.min(Fight.maxHP(r),r.hp+30);refresh()
 })
 shell('<div class="spread">'+title('Détour  /  Concert '+(r.at+1),'Marché de nuit')+inventory(r)+'</div><div class="store40">'+cards+'</div>'+synergy(r)+'<div class="trio40">'+heal+btn('Forge et fusions',()=>pack(r,api,()=>refresh(r.stock.length+1)))+btn('Vers les titres '+icon('next'),exit,'cta')+'</div>',at)
}
function pack(r,api,back,slot=0,pick=0,at=0){
 const {screen,checkpoint,inventory,rules}=api
 init(r)
 const refresh=(i=focus)=>{checkpoint();pack(r,api,back,slot,pick,i)}
 screen('arenaPack',back,()=>refresh(at))
 const k=r.items[slot],a=Fight.relics[k],count=r.items.length
 const bonus=Math.round(Fight.forgePower(r)*100)
 let body='<p>Après une victoire, choisis un objet et une carte, puis emprunte une nouvelle route.</p>'
 if(k){
  const left=free(r).filter(t=>t!==k),linked=r.links.find(pair=>pair.includes(k))
  const j=left[pick],can=!linked&&left.length>0
  const one=choice('Objet '+(slot+1)+' / '+count,name(k)+'  '+rank(r,k),d=>{slot=wrap(slot+d,count);pick=0;refresh(0)})
  const next={talon:'Risque réduit',nuke:'Série −3',mic:'Public +10 %',ice:'Gel +1',infernal:'Feu +2',twin:'Charge +15',vampire:'Soin max. +10'}[k]||'Renforcer'
  const upgrade=btn(icon('up')+' '+(level(r,k)===3?'Rang III · Maximum':next+' · +4 % de dégâts / '+price(r,k)+' jetons'),()=>{
   if(!improve(r,k))return toast(level(r,k)===3?'Rang maximal':'Jetons insuffisants')
   refresh(1)
  })
  const partner=linked?'<p>Fusion avec '+name(linked.find(t=>t!==k))+' · +10 % de dégâts</p>':can?choice('Fusion avec',name(j),d=>{pick=wrap(pick+d,left.length);refresh(2)}):'<p>Deux objets libres sont nécessaires pour une fusion.</p>'
  const combine=can?btn(icon('bolt')+' Fusionner · +10 % de dégâts / 70 jetons',()=>{
   if(!fuse(r,k,j))return toast('Jetons insuffisants')
   pick=0;refresh(0)
  }):''
  const tiles=r.items.map((t,i)=>btn(iconFor(t),()=>{slot=i;pick=0;refresh(0)},'item40'+(i===slot?' here':''),'title="'+name(t)+'"')).join('')
  body='<div class="forge40"><div class="stock40" style="--tone:'+a[3]+'">'+iconFor(k)+'<h3>'+a[0]+' · '+rank(r,k)+'</h3><p>'+Fight.itemInfo(r,k)+'</p>'+Fight.partner(r,k)+'</div><div class="stack">'+one+upgrade+partner+combine+'<p>La fusion conserve les deux pouvoirs. Chaque objet se combine une seule fois.</p></div></div><div class="tiles40">'+tiles+'</div>'+synergy(r)
 }
 shell('<div class="spread">'+title('Objets  /  Dégâts de frappe +'+bonus+' %','La forge')+inventory(r)+'</div>'+body+'<div class="pair">'+btn('Retour',back,'cta')+btn('Règles',()=>rules(()=>refresh(at)))+'</div>',at)
}
return {init,payout,chart,open,pack,events,mapHint,whispers,purchase,improve,fuse,commit}
})()
