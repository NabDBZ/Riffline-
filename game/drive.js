// Overdrive powers use song time. Menu time, pause, clock drift and render load never spend a charge.
window.Drive=(()=>{
'use strict'
const powers=[
 ['Dragon rouge','fire','#ff754f','Les accents et les accords triplent les points et les dégâts.'],
 ['Supernova','star','#e58bff','Toutes les frappes rapportent le double. Une erreur protégée.'],
 ['Foudre','bolt','#66dfff','Chaque troisième frappe déclenche une attaque quadruple.'],
 ['Distorsion','time','#78ffd1','Le décor ralentit. Tolérance accrue de 35 ms et points ×1,5. Le son garde son tempo.'],
 ['Berserker','shield','#ff558f','Points et dégâts ×3. Une erreur coûte le double en combat et coupe le pouvoir.']
]
let leaving=null,selectedRow=0,learnKey=0,probe=null,analog=[],depth=0
const allowed=g=>!!g?.drive
const state=(g,t=songNow(g))=>!allowed(g)||t>=g.drive.end?-1:g.drive.active
const factor=(g,t)=>state(g,t)===3?.035*g.rate:0
const slots=[32,4]
const keyNames={32:'Select',4:'Croix ←',8:'Croix →',512:'Bouton droit',1024:'Guide'}
const binding=i=>cfg.driveKeys?.[i]??slots[i]
const label=i=>keyNames[binding(i)]||'Bouton '+binding(i)
const secondary=()=>cfg.second40??3
const primary=()=>cfg.power40??0
const choiceText=i=>powers[i][0]
function start(g){
 g.drive=null;depth=0
 const el=$('boost40')
 if(el)el.hidden=true
 if(mode==='tutorial')return
 const twin=!!g.fight?.r.items.includes('twin')
 g.drive={meter:0,active:-1,end:-Infinity,casts:0,attacks:0,guard:0,ghost:true,precise:0,crit:0,chords:0,primary:primary(),alt:twin?secondary():-1,pending:null,extra:0,bends:0}
 g.baseWindow=g.window
 if(el){
  el.hidden=false
  el.innerHTML='<div id="ult40"><b></b><span></span></div><div class="fill40"><i></i></div><small id="ultHint40"></small>'
  el.style.setProperty('--power',powers[primary()][2])
 }
}
function reset(g){if(g.drive){g.window=g.baseWindow;start(g)}}
function clock(g,t){
 if(!g.drive)return
 const d=g.drive,k=state(g,t)
 g.window=g.baseWindow+factor(g,t)
 if(d.active!==-1&&k===-1){d.active=-1;d.guard=0}
 if(g.fight){
  const b=g.fight
  b.driveRisk=k===4?2:1
  b.driveDamage=g.look?.persona===3&&b.hp<40?1.25:1
  if(k!==1)b.driveGuard=0
 }
}
function fire(i=0){
 const g=session
 if(page!=='game'||!allowed(g)||g.finished||g.waiting||g.cut)return
 const d=g.drive,t=songNow(g)
 if(t<g.from||state(g,t)!==-1)return
 if(d.meter<100){flash('Charge '+Math.floor(d.meter)+' %','');return}
 const k=i&&d.alt>=0?d.alt:d.primary
 d.active=k;d.meter=0;d.casts++;d.attacks=0;d.end=t+8*g.rate;d.guard=+(k===1)
 if(g.fight)g.fight.driveGuard=d.guard
 clock(g,t)
 shout(powers[k][0]);respond(g,'cheer',.54,1.6)
 if(g.fx)Career.flare(true)
}
function button(mask){
 if(learnKey){
  if(mask===0)return
  const key=mask&-mask,ix=learnKey-1
  if(cfg.binding.includes(key)||key===16||key===binding(1-ix)){toast('Déjà utilisé. Choisis un autre bouton.');return}
  const binds=[binding(0),binding(1)];binds[ix]=key;cfg.driveKeys=binds;saveCfg();learnKey=0;panel(5+ix);return
 }
 if(page!=='game')return
 for(let i=0;i<2;i++)if((mask&binding(i))&&!(cfg.binding.includes(binding(i)))&&(!i||session?.drive?.alt>=0)){fire(i);return}
}
function charge(g,n){
 const d=g.drive
 if(!d||d.active!==-1)return
 const prev=d.meter
 d.meter=Math.min(100,d.meter+n*(g.look?.persona===1?1.25:1))
 if(prev<100&&d.meter===100){if(g.fx)Career.flare(false);respond(g,'cheer',.32,5)}
}
function onHit(g,n,perfect,delta,now){
 if(!g.drive)return 1
 clock(g,now)
 const d=g.drive
 if(n.lanes)d.chords++
 const critical=perfect&&(n.accent||n.drop)&&Math.abs(delta)<=.035*g.rate+1e-8
 if(critical)d.crit++
 if(perfect)charge(g,(n.drop?15:n.accent?9:5)+(n.lanes?2:0))
 else if(n.accent)charge(g,2)
 const k=state(g,now)
 d.attacks++
 const bonus=k===0&&(n.accent||n.lanes)?3:k===1?2:k===2&&d.attacks%3===0?4:k===3?1.5:k===4?3:1
 if(g.fight)g.fight.driveDamage*=bonus
 return bonus*(critical?1.25:1)*(n.lanes?.85*n.lanes.length:1)*(g.look?.persona===2&&g.combo>=25?1.15:g.look?.persona===5&&n.tap?1.25:1)
}
function forgive(g){
 const d=g.drive
 if(!d)return false
 if(state(g)===4){d.end=-Infinity;clock(g,songNow(g))}
 if(state(g)===1&&d.guard){d.guard=0;if(g.fight)g.fight.driveGuard=0;flash('Bouclier','perfect');return true}
 if(g.look?.persona===4&&d.ghost&&g.combo>=10){d.ghost=false;flash('Fantôme','perfect');return true}
 return false
}
function holdEnd(g,hold,end,at,released){
 if(!g.drive)return
 g.drive.pending={end,l:hold.l,factor:hold.factor}
 if(g.look?.persona===5)g.score+=Math.round(12.5*hold.factor)
 if(released)release(g,hold.l,at)
}
function release(g,l,t){
 const h=g?.drive?.pending
 if(!h||l!==h.l)return
 g.drive.pending=null
 if(Math.abs(t-h.end)<=.065*g.rate+1e-8){
  const p=100*h.factor
  g.score+=p;g.drive.precise++;charge(g,6)
  flash('Relâché +'+p,'perfect');Stage.hit(l,1,g.combo)
 }
}
function update(g,t){
 const d=g.drive
 if(!d)return {}
 clock(g,t)
 const k=d.active,id=k===-1?d.primary:k,el=$('boost40'),left=k<0?0:clamp((d.end-t)/8/g.rate,0,1)
 const level=k<0?d.meter:100*left
 if(el&&el.firstElementChild){
  const mark=[id,Math.ceil(level),k,unit,cfg.binding.join()].join('/')
  if(mark!==d.last){
   d.last=mark;el.style.setProperty('--power',powers[id][2])
   el.classList.toggle('charged',d.meter>=100);el.classList.toggle('firing',k>=0)
   const line=$('ult40');line.firstElementChild.textContent=powers[id][0]
   line.lastElementChild.textContent=k<0?Math.floor(level)+' %':(left*8).toFixed(1)+' s'
   el.querySelector('.fill40 i').style.transform='scaleX('+level*.01+')'
   const usb=unit.includes('USB actif')
   textAt('ultHint40',k>=0?'ULTIME':(d.meter>=100?'PRÊT · ':'')+(usb&&!cfg.binding.includes(binding(0))?label(0)+' / '+Keys.short(7):Touch.active()?Face52.t('TOUCHE ICI','TAP HERE'):Keys.short(7))+(d.alt>=0?' · '+(usb?label(1)+'/':'')+Keys.short(8):''))
  }
 }
 const bend=g.sustain?Math.max(depth,cfg.bend40?barValue:0):0
 if(Math.abs((d.bend||0)-bend)>.012||bend===0&&d.bend){
  if(bend>.18&&!(d.bend>.18))d.bends++
  d.bend=bend;Music.bend(bend)
 }
 return {ultimate:k,ultLeft:left}
}
function summary(g){
 const d=g.drive
 return d?' · Critiques '+d.crit+' · Accords '+d.chords+' · Relâchés parfaits '+d.precise+' · Ultimes '+d.casts:''
}
// Chords accent a marked attack and keep its time and its main position.
// No additional frets on a sustain, in a dense turnaround or in Beginner.
function arrange(ns,song,role,diff){
 if(mode!=='tutorial')Phrasing.gestures(ns,song,role,diff,cfg.chords40!==false)
}
let barValue=0
function readAxes(a){
 analog=a
 if(probe){
  if(!probe.first){probe.first=a;probe.peak=a.slice()}
  for(let i=0;i<a.length;i++)if(Math.abs(a[i]-probe.first[i])>Math.abs(probe.peak[i]-probe.first[i]))probe.peak[i]=a[i]
  const peak=Math.max(...a.map((_,i)=>Math.abs(probe.peak[i]-probe.first[i])))
  if($('axis40'))$('axis40').textContent='Course mesurée · '+Math.round(peak/655.35)+' %'
 }
 const c=cfg.bend40
 if(c&&Number.isFinite(a[c.i]))barValue=clamp(((a[c.i]-c.start)/(c.end-c.start)-.045)/.955,0,1)
 if($('bar40'))$('bar40').style.transform='scaleX('+barValue+')'
}
function calibrate(){
 const a=analog.slice()
 probe={first:a.length?a:null,peak:a}
 clear('barProbe',()=>{probe=null;panel(4)})
 shell('<div class="stack tune40">'+title('Kramer   /   Contrôleur','Vibrato')+'<p>Garde la guitare immobile. Enfonce uniquement la barre de vibrato à fond, puis relâche-la. Une course d’au moins 15 % est nécessaire.</p><h3 id="axis40">'+(a.length?'Barre au repos':'En attente de la Kramer…')+'</h3>'+btn('Enregistrer',()=>{
  if(!probe?.first)return toast('Aucun signal analogique. Utilise V au clavier.')
  const dif=probe.peak.map((x,i)=>Math.abs(x-probe.first[i])),i=dif.indexOf(Math.max(...dif))
  if(dif[i]<9830)return toast('Mouvement insuffisant. Essaie la barre ou utilise V.')
  if(Math.abs(analog[i]-probe.first[i])>dif[i]*.22)return toast('Relâche la barre avant de valider.')
  cfg.bend40={i,start:probe.first[i],end:probe.peak[i]};saveCfg();probe=null;panel(4);toast('Barre de vibrato calibrée')
 },'cta')+btn('Annuler',back)+'</div>')
}
function open(backTo=()=>home(8),at=0){leaving=backTo;panel(at)}
function panel(at=0){
 selectedRow=at;probe=null;learnKey=0
 clear('powers',leaving)
 const p=powers[primary()]
 const rotate=(k,defaultId,other,ix)=>d=>{
  let id=cfg[k]??defaultId
  do{id=wrap(id+d,5)}while(id===other())
  cfg[k]=id;saveCfg();panel(ix)
 }
 const tune=choice('Ultime',p[0],d=>{let id=wrap(primary()+d,5);if(id===secondary())cfg.second40=primary();cfg.power40=id;saveCfg();panel(0)})+
 choice('Deuxième',choiceText(secondary()),rotate('second40',3,primary,1))+
 choice('Accords',cfg.chords40===false?'Désactivés':'Inter. et difficile',()=>{cfg.chords40=cfg.chords40===false;saveCfg();panel(2)})+
 choice('Vibrato',cfg.bend40?'Barre et '+Keys.short(9):'Clavier · '+Keys.short(9),()=>{if(cfg.bend40){cfg.bend40=null;saveCfg();panel(3)}else calibrate()})+
 btn('Calibrer la barre',calibrate)+[0,1].map(i=>btn('Associer '+(i?'II':'I')+' · '+label(i)+' / '+safe(Keys.short(i?8:7)),()=>{
  learnKey=i+1;$('mapDrive').textContent='Appuie sur un bouton libre de la Kramer. Échap pour annuler.'
 })).join('')+btn(icon('sound')+' Tester les touches',()=>test(()=>panel(7)),'btn modifyDrive')+btn('Terminé',leaving,'cta')
 shell('<div class="powerPanel" style="--hot:'+p[2]+'"><article><div class="driveEmblem">'+icon(p[1])+'</div>'+title('Ultime 0'+(primary()+1)+' / 05',p[0])+'<p>'+p[3]+'</p><p id="mapDrive">Charge avec tes parfaites. Active huit secondes avec '+label(0)+' ou U. Le deuxième pouvoir demande l’objet Double personnalité.</p><div class="fill40"><i id="bar40" style="transform:scaleX('+barValue+')"></i></div></article><div class="stack">'+title('Overdrive   /   Commandes','Pouvoirs')+tune+'</div></div>',at,'<span class="hint">'+dot(2)+dot(3)+' Changer</span>')
}

// A controller test is isolated from menu commands and from the live score.
// No input samples are persisted. Transport age is not audio latency.
let testReturn=null,counts=[],seen=0,overlap=0,totalPicks=0,ages=[]
function test(leave=()=>home(8)){
 testReturn=leave
 counts=Array(7).fill(0);seen=0;overlap=0;totalPicks=0;ages=[]
 clear('testKramer',leave);Keys.reset()
 const pads=labels.map((name,i)=>'<div class="wirePad" style="--wire:'+(colors[i]||'#96eaff')+'" id="wire'+i+'"><span>'+safe(Keys.short(i))+'</span><b>'+name+'</b><small>—</small></div>').join('')
 shell('<div class="wire40">'+title('Kramer   /   Test sans musique','Vérifie ta guitare')+'<p>Presse les cinq couleurs, puis gratte dans les deux sens. Essaie ensuite deux couleurs ensemble.</p><div class="wireRack">'+pads+'</div><div class="wireStats"><div><small>Touches reçues</small><h3 id="wireOK">0 / 7</h3></div><div><small>Accord le plus large</small><h3 id="wireChord">—</h3></div><div><small>Coups de médiator</small><h3 id="wirePicks">0</h3></div></div><p id="wireTime">Les touches du clavier sont ignorées pendant le test. Start ou Échap pour terminer.</p>'+btn('Terminé',leave,'cta')+'</div>',0,'<span class="hint"><span class="key">Start</span> Terminer</span>')
 const foot=ui.querySelector('footer .line')
 if(foot)foot.innerHTML='<span class="hint">Test USB · Toutes les couleurs sont libres</span>'
 testStroke(prev,0,0)
}
function testStroke(mask,down,ms){
 let chord=0
 for(let i=0;i<7;i++){
  const b=cfg.binding[i],p=$('wire'+i)
  if(i<5&&(mask&b))chord++
  if(down&b){if(!counts[i])seen++;counts[i]++;if(i>=5)totalPicks++;p.lastElementChild.textContent='× '+counts[i];p.classList.add('tested')}
  p.classList.toggle('wired',!!(mask&b))
 }
 if(down&&ms!==null){ages.push(ms);if(ages.length>40)ages.shift()}
 overlap=Math.max(overlap,chord)
 textAt('wireOK',seen+' / 7'+(seen===7?' ✓':''))
 textAt('wireChord',overlap>=2?overlap+' couleurs':'—')
 textAt('wirePicks',totalPicks)
 if(ages.length)textAt('wireTime','Récepteur → jeu · '+Math.round(median(ages))+' ms en médiane sur '+ages.length+' appuis. Cette mesure exclut le trajet sans fil, le son et l’écran.')
 if((down&16)&&!cfg.binding.includes(16))testReturn()
}
function restore(){panel(selectedRow)}
function exitLearn(){if(!learnKey)return false;learnKey=0;panel(selectedRow);return true}
function disconnect(){analog=[];depth=0;barValue=0}
return {test,testStroke,resumeTest:()=>test(testReturn),arrange,summary,start,reset,fire,forgive,onHit,holdEnd,release,update,clock,charge,state,powers,button,open,restore,readAxes,disconnect,exitLearn,learning:()=>learnKey>0,vibrato:v=>{depth=v?1:0}}
})()
window.kramerAxes=a=>Drive.readAxes(a)
