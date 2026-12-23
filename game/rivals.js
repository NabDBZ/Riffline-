// Each adversary conducts a short, readable response at the end of each phrase.
// The published chart, calibration, song transport and detection windows stay intact.
window.Rivals=(()=>{
'use strict'
const book=[
 ['Cornes en avant','Une couleur se ferme. Suis les notes déviées et frappe les cibles.','Baisse la tête !','Mes cornes !',.09],
 ['Double venin','Mes crochets alternent deux couleurs. Lie les anneaux sans gratter.','Suis mes crochets…','À sec…',.07],
 ['Mur de son','Des contretemps se glissent entre les temps forts. Garde la pulsation.','Encore plus fort !','Tu me coupes !',.17],
 ['Ressac','La piste reflue. Tiens les longues notes jusqu’au bout de la vague.','Plonge avec moi !','À la dérive…',-.17],
 ['Lames jumelles','Mes ailes séparent les couleurs. Vise les deux notes reliées ensemble.','Deux lames. Un coup.','Mon masque !',.08],
 ['Fracture','Je brise une piste. Cogne sur les accents des autres couleurs.','La scène est à moi !','Je me fissure !',-.11],
 ['Chant miroir','Écoute mon appel. Rejoue les couleurs marquées dans le même ordre.','À toi de chanter !','Quelle voix !',.04],
 ['Fils croisés','Les dernières notes changent de côté. Les anneaux se jouent sans gratter.','Danse, petit pantin !','Mes fils !',.1],
 ['Géode','Les cristaux se fissurent en rythme. Brise les fragments pour percer mon armure.','Sous la pierre…','En poussière !',.09],
 ['Souffle solaire','Une couleur prend feu et le riff accélère. Suis les flèches.','Que tout brûle !','Mes braises…',.19],
 ['Escalier infini','Les notes montent ou descendent par marches. Change de doigt à chaque palier.','Tout est calculé.','Erreur de calcul !',.12],
 ['Sceau du silence','Une couleur se ferme et ton instrument se tait. Touche les cibles pour le réveiller.','Pas un bruit.','Le son revient !',-.09]
]
const limit=(x,a=0,b=1)=>Math.max(a,Math.min(b,x))
const colors=['Vert','Rouge','Jaune','Bleu','Orange']
const keys=n=>n.lanes||[n.l]
function chooseLock(group,width,round){
 const weight=Array(width).fill(0)
 for(const n of group)for(const k of keys(n))weight[k]++
 let target=round%width
 for(let j=1;j<=width;j++){
  const k=(round+j)%width
  if(weight[k]>weight[target])target=k
 }
 return target
}
function redirect(n,blocked,width,prev){
 const old=keys(n)
 if(!old.includes(blocked))return
 const free=Array.from({length:width},(_,i)=>i).filter(i=>i!==blocked&&!old.includes(i))
 const cost=i=>Math.abs(i-blocked)+(i===prev?.l?1.3:0)+Math.abs(i-(prev?.l??blocked))*.18
 const move=free.sort((a,b)=>cost(a)-cost(b))[0]
 const out=old.filter(i=>i!==blocked)
 if(move!=null)out.push(move)
 out.sort((a,b)=>a-b)
 n.l=out.at(-1)
 if(out.length>1)n.lanes=out
 else delete n.lanes
}
function pick(n){n.tap=false;n.hopo=false}
function link(n,prev){
 if(!n.hold&&!n.lanes&&!n.accent&&prev&&!prev.hold&&!prev.lanes&&n.l!==prev.l&&Math.abs(n.l-prev.l)<=2){
  n.tap=true;n.hopo=false
 }
}
function compose(notes,waves,boss,diff,danger,opt){
 const width=3+diff,beat=60/limit(opt.bpm||120,50,240)
 const span=[4,6,8][diff]+Number(danger)
 const source=notes.slice()
 notes.length=0
 let lastChord=-Infinity
 for(let wi=0;wi<waves.length;wi++){
  const w=waves[wi],group=source.slice(w.start,w.stop)
  w.start=notes.length
  const edge=group.at(-1).t
  let off=Math.max(0,group.length-(boss===6||boss===7||boss===11?Math.max(1,w.focus):span))
  while(off<group.length-1&&edge-group[off].t>Math.max(4.5,9*beat)&&boss!==6&&boss!==7&&boss!==11)off++
  const tail=group.slice(off),sealed=[0,5,9,11].includes(boss)
  const lock=sealed?chooseLock(tail,width,wi):-1
  const a=w.move={wi,lock,first:tail[0].t,last:edge,marks:0,hits:0,won:false,colors:[],extra:0}
  a.warn=a.first-Math.max(2.25,4*beat)
  for(let i=0;i<off;i++)notes.push(group[i])
  const block=[]
  for(let k=0;k<tail.length;k++){
   const n=tail[k],after=tail[k+1],before=block.at(-1)||notes.at(-1)
   const gap=after?after.t-n.t:0
   if(lock!==-1){
    redirect(n,lock,width,before)
    n.seal=lock
   }
   if(boss===0||boss===5){
    if(k%2===0||n.pulse){pick(n);n.accent=true}
   }else if(boss===1&&!n.lanes){
    n.l=wi%(width-1)+k%2
    if(k%2)link(n,before);else pick(n)
   }else if(boss===2){
    if(k%2===0)pick(n)
   }else if(boss===3&&!n.lanes&&!n.hold&&gap>.49&&gap<2.7&&!after.tap){
    pick(n);n.hold=Math.min(beat*1.5,gap-.18)
   }else if(boss===4&&!n.lanes&&!n.hold){
    if(diff&&opt.chords!==false&&opt.role!==2&&gap>.29&&before&&!before.lanes&&n.t-before.t-(before.hold||0)>.29&&n.t-lastChord>1.3){
     const low=limit(n.l-1,0,width-2)
     n.lanes=[low,low+1];n.l=low+1;pick(n);lastChord=n.t
    }else if(!diff||opt.chords===false||opt.role===2){n.l=k%2?width-1:0;pick(n)}
   }else if(boss===7&&k%2)link(n,before)
   else if(boss===10&&!n.lanes){
    const step=k%(2*(width-1)),pos=Math.min(step,2*(width-1)-step)
    n.l=wi%2?width-1-pos:pos
    if(k%(width-1))link(n,before);else pick(n)
   }
   block.push(n)
   // Use an exact beat subdivision only between sufficiently separated, unheld attacks.
   if([2,8,9].includes(boss)&&after&&!n.hold&&!n.lanes&&!after.lanes&&!after.tap&&a.extra<(diff+1)&&
      (boss!==8||n.crystal)&&gap<=beat*2.2&&Math.abs(gap/beat*2-Math.round(gap/beat*2))<.29){
    const minGap=[.355,.235,.16][diff],dt=gap>=beat*1.83?beat:beat*.5
    if(dt>=minGap&&gap-dt>=minGap){
     const l=[n.l+1,n.l-1,...Array.from({length:width},(_,i)=>i)].find(l=>l>=0&&l<width&&l!==lock&&l!==n.l&&l!==after.l)??n.l
     const x={l,t:n.t+dt,hold:0,tap:false,hopo:false,accent:false,event:n.event,fragment:true,crystal:boss===8}
     if(lock>=0)x.seal=lock
     if(boss!==2)link(x,n)
     block.push(x);a.extra++
    }
   }
  }
  for(let j=0;j<block.length;j++){
   const n=block[j]
   if(j===0||j===block.length-1||n.fragment||n.echo||n.crystal||n.pulse||n.quiet||n.lanes||j%2===0){
    n.rune=wi+1;a.marks++
   }
   if(boss===6)a.colors.push(n.l)
   notes.push(n)
  }
  a.need=Math.max(1,Math.ceil(a.marks*(danger?.78:diff===0?.6:.68)))
  w.stop=notes.length
 }
 // A changed lane, chord or sustain must never leave an impossible pull-off behind.
 for(let j=0;j<notes.length;j++){
  const n=notes[j],prev=notes[j-1]
  if(n.tap&&(!prev||prev.l===n.l||n.lanes||n.hold||n.accent||prev.hold||prev.lanes))pick(n)
 }
}
function score(b,g,n,perfect,damage,f){
 const w=b.waves[b.wave],a=w?.move
 if(!a||a.won||!n.rune||b.ko||b.hp<=0)return
 a.hits++
 if(a.hits<a.need)return
 a.won=true
 const power=b.max/b.waves.length*(perfect?.14:.105)
 b.counters++
 b.charge=Math.min(b.capacity,b.charge+12)
 b.counterAt=n.t
 b.counterLane=n.l
 b.counterWave=b.wave
 b.burn=0;b.shards=0
 // Disarm the riposte. Perks that reward a real parry still trigger at the bar line.
 w.disarmed=true
 damage(b,power,'crit',f)
 if(!b.ko)f('reflect',1,'Contre !')
}
function state(b,g,t){
 if(b.ko)return null
 const w=b.waves[b.wave],a=w?.move
 const dt=t-b.counterAt
 if(dt>=-.5&&dt<=1.4&&(!a||a.won||t<a.warn||b.counterWave===b.wave))return {step:'counter',energy:limit(1-dt/1.4),phase:limit(dt/1.4),lane:b.counterLane,lock:-1,move:a,rate:1}
 if(!a||a.won||t<a.warn||t>a.last+.26)return null
 const beat=60/(g.song.bpm||120),left=a.first-t,span=a.last-a.first
 const wind=limit((t-a.warn)/(a.first-a.warn))
 const active=left<=.04,phase=limit((t-a.first)/Math.max(span,.3))
 const energy=active?1:wind
 const ease=v=>v*v*(3-2*v)
 const ramp=ease(wind)*ease(limit((a.last-t)/Math.max(1.6,g.travel*.8)))
 const scale=[.6,.84,1][g.diff]
 const rate=1+book[b.boss][4]*ramp*scale
 return {step:active?'attack':'warn',phase:active?phase:wind,energy,lock:a.lock,move:a,rate,
   count:Math.max(1,Math.ceil(left/beat)),lane:g.notes[g.idx]?.l??2}
}
// Limit the change of approach speed even for an early parry, a pause or a KO.
// During the longest travel time even the most distant gem keeps moving forward.
function speed(g,t,view){
 const b=g.fight
 if(!b)return g.travel
 const dt=limit(t-(b.rateAt??t),0,.1)
 const maxChange=.15*dt
 b.rateAt=t
 const r=b.rate??1
 b.rate=r+limit((view?.rate??1)-r,-maxChange,maxChange)
 return g.travel/b.rate
}
function hint(b,view){
 if(!view)return ''
 const a=view.move
 if(view.step==='counter')return 'Contre !  +12 ⚡'
 const lock=a.lock>=0?colors[a.lock]+' bloqué':book[b.boss][0]
 if(view.step==='warn')return (a.lock>=0?'Fermeture '+colors[a.lock].toLowerCase():lock)+' dans '+view.count+' temps'
 return lock+' · '+a.hits+'/'+a.need
}
function description(id,config={}){
 if(id===4&&(!config.diff||config.role===2||typeof cfg!=='undefined'&&cfg.chords40===false))return 'Mes lames alternent les deux couleurs extérieures. Passe de l’une à l’autre.'
 if(id===7&&config.strum===false)return 'Les fils inversent les couleurs de la dernière phrase. Suis la piste.'
 if(id===1&&config.strum===false)return 'Mes crochets passent d’une couleur à l’autre. Alterne deux doigts.'
 return book[id][1]
}
function muted(g){
 const b=g?.fight
 if(!b||b.ko)return -1
 const n=g.notes[g.idx],a=b.waves[b.wave]?.move
 if(n?.seal==null||!a||a.won||g.sustain?.l===n.seal)return -1
 return n.seal
}
const units=notes=>notes.reduce((sum,n)=>sum+(n.accent?2:1)+(n.hold?.5:0),0)
function retire(g,t){
 const b=g.fight
 b.restored=true
 // Preserve the entire visible runway. Restore authored music beyond it at the
 // first original attack, including removal of future subdivisions.
 const safe=t+g.travel*1.32+.6,tail=b.base.filter(n=>n.t>safe)
 const keep=g.notes.filter((n,i)=>i<g.idx||n.t<=safe)
 const join=keep.at(-1)
 if(tail[0]?.tap&&(join?.hold||join?.lanes||join?.l===tail[0].l))pick(tail[0])
 g.notes=keep.concat(tail)
 g.maxUnits=units(g.notes)
 b.base=null
}
return {book,compose,score,state,speed,hint,muted,retire,units,description}
})()
