// Every family has a wearable and an instrument. Cosmetics are permanent,
// the four active card slots and every combat modifier live in the current run.
window.Deck=(()=>{
'use strict'
const colors=['#dccfbc','#58d6ff','#d997ff','#ffcb55','#ff7a9d']
const grades=['Commune','Rare','Épique','Légendaire','Mythique']
const sets=[
 ['Orage de scène','bolt','Chaque décharge ajoute 30 dégâts.','Les frappes parfaites donnent 3 charges de plus.','La première décharge de chaque phase rend 5 PV.'],
 ['Western solaire','star','Deux protections au départ de chaque duel.','Les accents infligent 30 % de dégâts en plus.','Tous les 12 accents, récupère une protection.'],
 ['Ronin écarlate','fire','Gagne 12 % de points dès 8 notes de suite.','Les liaisons réussies font double dégât.','Les frappes parfaites au-delà de 12 notes font +20 % de dégâts.'],
 ['Cinéma noir','disc','Les erreurs coûtent 18 % de PV en moins.','Les tenues complètes ajoutent 15 dégâts.','Chaque parade réussie rend 3 PV.'],
 ['Opéra cosmique','sound','Gagne 5 PV par impact réussi, jusqu’à 20.','Les impacts ajoutent 40 dégâts.','Les impacts déclenchent aussi une décharge gratuite.'],
 ['Marées','sound','Une tenue réussie rend 2 PV, jusqu’à 12.','Les tenues réussies donnent 12 charges.','Chaque troisième tenue réussie donne un bouclier.'],
 ['Noctambules','heart','Récupère 2 PV toutes les 15 parfaites.','Sous 40 PV, tes frappes font 25 % de dégâts en plus.','Survis à un coup fatal avec 9 PV une fois par concert.'],
 ['Ligne rouge','bolt','Débute chaque concert à mi-charge.','Gagne 400 points à chaque palier de 10 notes de suite.','À chaque série de 20, inflige 30 dégâts en bonus.'],
 ['Métamorphose','star','Gagne 8 charges à chaque liaison réussie.','Joue toutes les couleurs du niveau pour ajouter 20 dégâts.','Chaque palette complète rend aussi 3 PV.'],
 ['Heure bleue','time','Les erreurs ne vident plus ta charge.','+25 % de dégâts sur les 8 premiers coups réussis de chaque phase.','Les changements de phase donnent une charge complète.'],
 ['Dynastie','fire','Trois parfaites consécutives donnent 5 charges.','Chaque décharge ajoute 600 points.','Chaque quatrième décharge ajoute 60 dégâts.']
]
const cards=Array.from({length:sets.length*2},(_,id)=>{
 const set=Math.floor(id/2),slot=id%2?'axe':'gear',ix=5+set
 return {id,set,slot,ix,tier:[1,2,1,2,2,3,2,3,3,4,1,2,3,4,1,2,2,3,3,3,3,4][id],text:sets[set][2+id%2],family:sets[set][0],mark:sets[set][1],pair:sets[set][4]}
})
const name=c=>Avatar.options[c.slot][c.ix],part=c=>c.slot==='axe'?'Guitare':'Accessoire'
const cardFor=(k,i)=>cards.find(c=>k===c.slot&&c.ix===i)
function rarity(k,i){
 const card=cardFor(k,i)
 if(card)return card.tier
 const custom={axe:[3,1,1,3,2,4],gear:[1,1,3,4],fit:[0,2,3,0],head:[0,2,2,0],paint:[0,2,3,0]}
 const row=custom[k]
 if(row&&i>=Avatar.options[k].length-row.length)return row[i-Avatar.options[k].length+row.length]
 if(k==='lacquer')return [0,0,0,0,0,1,1,1,2,2,3,4][i]
 if(['finish','markers'].includes(k))return [0,0,1,1,2,2,3,4][i]
 if(k==='skin'||k==='face')return 0
 return i>=7?4:i>=5?3:i>=4?3:i===3?2:i===2?1:0
}
const known=(k,i)=>!!Career.data.collection?.includes(cardFor(k,i)?.id)
function init(r){
 r.cards??=[];r.hand??=[];r.offers??=[]
 return r
}
function draw(r){
 init(r)
 if(r.offers.length)return r.offers
 // One opportunity to finish a set, a new family and a free draw.
 const remaining=cards.map(c=>c.id).filter(i=>!r.cards.includes(i))
 const pick=pool=>{
  if(!pool.length)return
  r.seed=(Math.imul(1664525,r.seed)+1013904223)>>>0
  let id=pool[Math.floor(r.seed/4294967296*pool.length)]
  r.offers.push(id);remaining.splice(remaining.indexOf(id),1)
 }
 const mate=remaining.filter(i=>r.cards.includes(i^1))
 pick(mate)
 pick(remaining.filter(i=>!r.cards.includes(i^1)&&!Career.data.collection?.includes(i)))
 while(r.offers.length<3&&remaining.length)pick(remaining)
 return r.offers
}
function take(r,id){
 if(r.phase!=='draft'||!r.offers.includes(id)||r.cards.includes(id))return false
 r.cards.push(id)
 const collection=Career.data.collection??=[]
 const fresh=!collection.includes(id)
 if(fresh){collection.push(id);Career.store()}
 const active=r.hand.length<4
 if(active)r.hand.push(id)
 r.offers=[];r.phase='roads'
 return {fresh,active}
}
function toggle(r,id){
 if(!r.cards.includes(id))return false
 const ix=r.hand.indexOf(id)
 if(ix!==-1)r.hand.splice(ix,1)
 else if(r.hand.length<4)r.hand.push(id)
 else return false
 return true
}
const has=(r,id)=>!!r?.hand?.includes(id)
const pair=(r,k)=>has(r,k*2)&&has(r,k*2+1)
const linked=r=>sets.reduce((n,_,k)=>n+Number(pair(r,k)),0)
function outfit(r){
 let look={...Career.data.look}
 if(r?.wear!==false)for(const id of r?.hand||[]){const c=cards[id];look[c.slot]=c.ix}
 return look
}
function begin(b){
 const r=init(b.r)
 b.shield+=has(r,2)?2:0
 b.tides=0;b.night=0;b.saved=false;b.pigments=0;b.verse=0;b.phaseNotes=0
 if(has(r,14))b.charge=b.capacity*.5
 b.thunder=[];b.starHits=0;b.impactHP=0;b.cardDamage=0;b.cardHeals=0
}
function heal(b,value){
 const was=b.hp;b.hp=Math.min(b.maxHP,b.hp+value);b.cardHeals+=b.hp-was
}
function onHit(b,g,n,perfect,power,burst){
 const r=b.r
 if(!r.hand?.length)return power
 const initial=power
 if(has(r,12)&&perfect&&++b.night%15===0)heal(b,2)
 if(has(r,13)&&b.hp<40)power*=1.25
 if(has(r,15)&&g.combo%10===0)g.score+=400
 if(pair(r,7)&&g.combo%20===0)power+=3
 if(has(r,16)&&n.tap)b.charge=Math.min(b.capacity,b.charge+8)
 if(has(r,17)){
  if(n.lanes?.length){for(const l of n.lanes)b.pigments|=1<<l}
  else b.pigments|=1<<n.l
  const palette=(1<<(3+g.diff))-1
  if((b.pigments&palette)===palette){b.pigments=0;power+=2;if(pair(r,8))heal(b,3)}
 }
 if(has(r,19)&&++b.phaseNotes<=8)power*=1.25
 b.verse=perfect?b.verse+1:0
 if(has(r,20)&&b.verse>0&&b.verse%3===0)b.charge=Math.min(b.capacity,b.charge+5)
 if(has(r,21)&&burst)g.score+=600
 if(pair(r,10)&&burst&&b.bursts%4===0)power+=6
 if(burst&&has(r,0))power+=3
 if(!burst&&perfect&&has(r,1))b.charge=Math.min(b.capacity,b.charge+3)
 if(burst&&pair(r,0)&&!b.thunder.includes(b.phase)){b.thunder.push(b.phase);heal(b,5)}
 if(n.accent){
  if(has(r,3))power*=1.3
  if(pair(r,1)&&++b.starHits%12===0)b.shield++
 }
 if(n.tap&&has(r,5))power*=2
 if(perfect&&g.combo>12&&pair(r,2))power*=1.2
 if(n.drop){
  if(has(r,8)&&b.impactHP<20){b.impactHP+=5;heal(b,5)}
  if(has(r,9))power+=4
 }
 b.cardDamage+=power-initial
 return power
}
function gradeTag(tier){return '<small class="quality32" style="--rare:'+colors[tier]+'">'+grades[tier]+'</small>'}
function summary(r){
 const count=linked(r)
 return '<span class="deckCount">'+icon('bolt')+(r.hand?.length||0)+'/4'+(count?' · '+count+' duo'+(count>1?'s':''):'')+'</span>'
}
function line(id,active){
 const c=cards[id]
 return '<span class="medal32" style="--rare:'+colors[c.tier]+'">'+icon(c.mark)+'</span><div><b>'+name(c)+'</b><small>'+part(c)+' · '+grades[c.tier]+'</small></div><strong>'+(active?'✓':'+')+'</strong>'
}
function cardArt(id,base=Career.data.look){
 const c=cards[id],look={...base,[c.slot]:c.ix}
 if(c.slot==='axe')return '<div class="lootAxe33">'+Avatar.instrument({...look,finish:0,lacquer:0,markers:0})+'</div>'
 return '<div class="showpiece32 '+c.slot+'">'+Avatar.draw(look,c.slot==='gear')+'</div>'
}
function draftUI(r,pick){
 const list=draw(r)
 const offers=list.map(id=>{
  const c=cards[id],duo=r.cards.includes(id^1),newCard=!known(c.slot,c.ix)
  return btn('<div class="label32">'+gradeTag(c.tier)+'<small>'+part(c)+'</small></div><div class="frame32">'+cardArt(id,outfit(r))+'<div class="foil32">'+icon(c.mark)+'</div></div><div class="info32"><small>'+c.family+'</small><h3>'+name(c)+'</h3><p>'+c.text+'</p><div class="duo32'+(duo?' ready':'')+'">'+(duo?'Paire disponible':'Avec '+name(cards[id^1]))+' · '+c.pair+'</div></div><div class="join32">'+(newCard?'Nouveau dans la loge':'Déjà en loge')+icon('next')+'</div>',()=>pick(id),'collect32','style="--rare:'+colors[c.tier]+'"')
 }).join('')
 shell('<div class="draft32"><div class="spread">'+title('Concert '+String(r.at).padStart(2,'0')+'   /   Récompense 2 sur 2','Choisis ta carte')+summary(r)+'</div><div class="rack32">'+offers+'</div><p>Le look reste dans ta loge. '+(r.hand.length<4?'Le pouvoir rejoint ta main pour cette partie.':'Ta main est pleine. Choisis ensuite les quatre pouvoirs à garder actifs.')+'</p></div>')
}
function rack(r,back,refresh,at=0){
 const items=r.cards.map(id=>{
  const c=cards[id]
  return btn(line(id,has(r,id)),()=>{
   if(!toggle(r,id))return toast('Retire une carte active avant de remplacer son pouvoir.')
   refresh(focus)
  },'slot32'+(has(r,id)?' active':''),'style="--rare:'+colors[c.tier]+'"')
 }).join('')
 const wear=choice('Sur scène',r.wear===false?'Ma loge':'Cartes actives',()=>{r.wear=r.wear===false;refresh(r.cards.length)})
 const go=btn(r.detour?'Voir la carte':'Retour aux titres',back,'cta')
 const equipped=outfit(r)
 const preview='<div class="lineup32" style="--ink:'+Avatar.colors[equipped.paint]+'"><div class="disk"></div><div class="heroFig">'+Avatar.draw(equipped)+'</div></div>'
 shell('<div class="hand32">'+preview+'<div class="stack"><div class="spread">'+title('Survie   /   Cartes de concert','Ma main')+summary(r)+'</div><div class="slotGrid32">'+(items||'<p>Après ta première victoire, choisis un objet et une carte. Deux cartes assorties débloquent un pouvoir de duo.</p>')+'</div><div id="handNote"></div>'+wear+go+'</div></div>',Math.min(at,r.cards.length+1))
 hint(r,focus)
}
function hint(r,i){
 if(page!=='arenaHand'||!$('handNote'))return
 const c=cards[r.cards[i]],note=$('handNote')
 if(!c){note.textContent='Le dernier accessoire et la dernière guitare activés peuvent habiller ton artiste. Les pouvoirs restent actifs quel que soit le look.';return}
 const duo=pair(r,c.set)
 note.innerHTML='<b style="color:'+colors[c.tier]+'">'+c.family+'</b> · '+c.text+'<br><span class="'+(duo?'lit32':'')+'">'+(duo?'Duo actif':'Avec '+name(cards[c.id^1]))+' · '+c.pair+'</span>'
}
return {cards,sets,init,draw,take,has,pair,toggle,summary,begin,onHit,heal,linked,outfit,known,rarity,grades,colors,gradeTag,cardFor,draftUI,rack,hint}
})()
