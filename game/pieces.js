// The career wardrobe uses the artist's own vector rig. It keeps the same
// unlock conditions (including boss loot and survival cards) as the editor.
window.Pieces=(()=>{
'use strict'
const groups=['Identité','Costume','Scène']
const fields=['body','head','face','skin','paint','persona','fit','gear','mask','tattoo','wings','familiar','axe','lacquer','finish','markers','trail','pedal']
const names=['Silhouette','Coiffure','Visage','Teint','Couleurs','Talent','Tenue','Accessoire','Masque','Tatouage','Ailes','Compagnon','Guitare','Laque','Motif','Repères','Traînée','Pédale']
const favoritesKey='riffline.pieces.favorites'
let back,accept,original,draft,tab,rows,start,at,only,restore,fav
function open(look,save,exit){
 original={...look};draft={...look};back=exit;accept=save
 fav=read(favoritesKey,[]);only=false;section(0)
}
function choices(t){
 const k=fields[t],all=Career.options()[k].map((name,n)=>({name,n,id:k+'-'+n}))
 if(k==='persona')all.unshift({name:'Libre',n:-1,id:'persona-none'})
 return all.filter(v=>Career.allowed(k,v.n))
}
function section(t,n=null){
 tab=wrap(t,fields.length)
 rows=choices(tab).filter(v=>!only||fav.includes(v.id))
 at=Math.max(0,rows.findIndex(v=>v.n===(n??draft[fields[tab]])))
 start=Math.floor(at/8)*8;draw()
}
function flipFav(v=rows[at]){
 if(!v)return
 fav=fav.includes(v.id)?fav.filter(id=>id!==v.id):[v.id,...fav]
 save(favoritesKey,fav);section(tab,v.n)
}
const dirty=()=>fields.some(k=>original[k]!==draft[k])
const trial=v=>v?{...draft,[fields[tab]]:v.n}:draft
const color=l=>Avatar.colors[l.paint]
function image(l){
 const key=fields[tab]
 if(['axe','finish','lacquer','markers'].includes(key))return '<div class="pieceInstrument">'+Avatar.instrument(l)+'</div>'
 if(key==='familiar'&&l.familiar)return Avatar.draw(l).replace('0 0 800 1000','551 -10 216 232')
 if(key==='pedal')return '<div class="effectPedal" style="--paint:'+['#52e9c1','#ff633b','#a98dff','#ffe269'][l.pedal]+'"><b>'+['CLEAN','FUZZ','ECHO','WIDE'][l.pedal]+'</b><i></i></div>'
 if(key==='trail')return '<div class="effectTrail" style="--paint:'+['#ffb637','#8ae7ff','#ff4524','#aefff3','#eb74ff'][l.trail]+'">'+icon('bolt')+'</div>'
 if(key==='tattoo'&&l.tattoo)return Avatar.draw(l).replace('0 0 800 1000','45 253 280 316')
 return Avatar.draw(l,['face','mask','head','skin'].includes(key))
}
function cell(v){
 const k=fields[tab],l=trial(v),rank=Deck.rarity(k,v.n)
 const active=draft[k]===v.n
 const badge=active?'<span class="wornLabel">✓ '+(original[k]===v.n?'Actif':'Essayé')+'</span>':''
 const pin='<span title="Favori · F" class="lockStar '+(fav.includes(v.id)?'marked':'')+'" data-prize="'+v.n+'">'+(fav.includes(v.id)?'★':'☆')+'</span>'
 return btn('<div class="cellImage">'+image(l)+'</div>'+pin+badge+'<div class="cellText"><small>'+Deck.grades[rank]+'</small><b>'+v.name+'</b></div>',()=>{draft=l;draw()},'lockerCell'+(active?' pinned':''),'style="--tone:'+color(l)+';--edge:'+Deck.colors[rank]+'"')
}
function hint(i){
 const dest=$('prizeStage');if(!dest)return
 at=start+i
 const v=rows[at],l=trial(v)
 dest.style.setProperty('--tone',color(l))
 dest.innerHTML='<div class="lockScreen"><div class="lockPlate"></div><div class="preview41">'+Avatar.draw(l)+'</div><span class="lockBadge">Artiste de base</span><div class="lockName"><small>'+names[tab]+'</small><h3>'+(v?.name||'Aucune sélection')+'</h3></div></div><div class="lockBar"><p>Pour '+safe(Career.musician().name)+' sans skin. Les pièces de la boutique restent équipées.</p><button class="lockApply" onclick="Pieces.apply()">Enregistrer</button></div>'
}
function draw(){
 restore=draw;mode='market';clear('pieces',quit)
 const group=Math.floor(tab/6)
 const switchers=groups.map((name,i)=>'<button class="'+(i===group?'marked':'')+'" onclick="Pieces.section('+i*6+')">'+name+'</button>').join('')
 const tabs=Array.from({length:6},(_,i)=>{
  const j=group*6+i
  return '<button class="'+(j===tab?'onTab':'')+'" onclick="Pieces.section('+j+')">'+names[j]+' <span>'+choices(j).length+'</span></button>'
 }).join('')
 const count=Math.max(1,Math.ceil(rows.length/8))
 const buttons=count<2?'':'<div class="scroll41"><button onclick="Pieces.shift(-1)">'+icon('prev')+'</button><small>'+(start/8+1)+' / '+count+'</small><button onclick="Pieces.shift(1)">'+icon('next')+'</button></div>'
 const filters='<div class="lockFilters"><b>'+Career.unlocked().length+' pièces de carrière</b><button class="'+(only?'pinned':'')+'" onclick="Pieces.stars()">★ Favoris</button></div>'
 const body=rows.length?'<div class="lockerGrid">'+rows.slice(start,start+8).map(cell).join('')+'</div>':'<div class="lockerEmpty"><h3>Aucun favori ici</h3>'+btn('Voir mes pièces',stars,'cta')+'</div>'
 const footer='<div class="lockerBottom">'+(dirty()?'<button onclick="Pieces.reset()">↶ Annuler les essais</button>':'<span>☆ Favori · F</span>')+buttons+'</div>'
 shell('<div class="locker pieces"><div class="lockerTop"><h2>Carrière</h2><button onclick="back()">'+icon('prev')+' La loge</button><div class="lockerTools">'+switchers+'</div></div><div class="lockerTabs">'+tabs+'</div><div class="lockerMain"><section>'+filters+body+footer+'</section><aside class="lockerStage" id="prizeStage"></aside></div></div>',at-start,'<span class="hint">'+dot(2)+dot(3)+' Pages</span><span class="hint">'+dot(4)+' Catégorie</span><span class="hint"><span class="key">Select</span> Groupe</span><span class="hint"><span class="key">Start</span> Enregistrer</span>')
 for(const e of ui.querySelectorAll('[data-prize]'))e.onclick=ev=>{ev.stopPropagation();flipFav(rows.find(v=>v.n===+e.dataset.prize))}
 const green=ui.querySelector('footer .hint:nth-child(2)')
 if(green&&rows.length)green.lastChild.textContent=' Essayer'
}
function reset(){draft={...original};section(tab)}
function stars(){only=!only;section(tab)}
function nextGroup(){section((Math.floor(tab/6)+1)*6)}
function move(d){
 if(!rows.length)return
 const i=wrap(at+d,rows.length)
 if(i>=start&&i<start+8)highlight(i-start)
 else{at=i;start=Math.floor(i/8)*8;draw()}
}
function shift(d){
 if(rows.length<9)return
 start=8*wrap(start/8+d,Math.ceil(rows.length/8));at=start;draw()
}
function input(i){
 if(i===4)section(tab+1)
 else if(i>=5)move(i===5?-1:1)
 else if(i===2||i===3)shift(i===2?-1:1)
 else return false
 return true
}
function key(k,repeat){
 const action=({F:flipFav,TAB:()=>section(tab+1),M:nextGroup,E:apply,ARROWLEFT:()=>move(-1),ARROWRIGHT:()=>move(1),PAGEUP:()=>shift(-1),PAGEDOWN:()=>shift(1)})[k]
 if(!action)return false
 if(!repeat)action()
 return true
}
function apply(){accept(trial(rows[at]))}
function quit(){
 if(!dirty())return back()
 restore=quit;clear('piecesExit',draw)
 shell('<div class="cash41 stack lockPanel">'+title('Carrière','Garder tes essais ?')+btn('Continuer l’essayage',draw)+btn('Enregistrer sur mon artiste',()=>accept(draft),'cta')+btn('Abandonner les essais',()=>back())+'</div>')
}
return {open,hint,section,apply,key,input,shift,stars,reset,nextGroup,restore:()=>restore()}
})()
