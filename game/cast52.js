// Face B • Blender performer catalogue and mastery costumes. All keys append to 4.7.4.
window.Cast52=(()=>{
'use strict'
const actors=[
 ['Telly','ff673b',0,1,43,'Le présentateur des ondes pirates. Ses antennes vibrent à chaque coup de médiator.','A pirate TV host whose antennas twitch with every stroke.'],
 ['Mochi','ffa4ce',340,5,41,'Petit fantôme de riz. Rebondit sur la mesure sans perdre sa brochette.','A little rice ghost who bounces to the beat without losing a dumpling.'],
 ['Zip','3adccf',480,7,29,'Des ailes dans le dos et six roues pour livrer le solo à temps.','Wings and six wheels to deliver that solo on time.'],
 ['Boba','ff9956',0,4,27,'Thé au lait mangue et perles de tapioca. Secouer avant le refrain.','Mango milk tea with dancing tapioca pearls. Shake before the chorus.'],
 ['Patch','d0785a',470,3,23,'Deux boutons dépareillés et un fil d’or pour recoudre les notes.','Two mismatched buttons and a golden thread to stitch the notes back together.'],
 ['Cosmo Kid','7f98ef',680,7,55,'Les notes tenues libèrent les étoiles de son casque.','Sustained notes release the stars trapped in the visor.'],
 ['Roxanne','f93585',610,3,18,'Une crête rose, des bottes cirées et la scène du garage pour tremplin.','Hot pink hair, polished boots and a garage stage for a launchpad.'],
 ['Floppy','7063ce',280,1,59,'Sa mémoire de poche contient une borne d’arcade miniature.','A tiny arcade cabinet lives in the memory of this pocket computer.'],
 ['Sunny','ffbf29',530,4,9,'Ses rayons grandissent avec la série, même en plein concert de minuit.','Sunbeams grow with the streak, even at a midnight show.'],
 ['Noodle','ff734b',490,10,33,'La brigade du ramen électrique. Les nouilles ondulent au rythme du manche.','An electric ramen chef whose noodles follow the neck of the guitar.']
]
const forms=[
 ['Plongeur','67fcea','Son tuba laisse un sillage de bulles au-dessus du récif.','A trail of bubbles rises above the reef.'],
 ['Livreur de nuit','ffae4e','Casquette réfléchissante et derniers plis pour Port-Cassette.','Reflective cap and the last letters for Port-Cassette.'],
 ['Cyber','51ffdf','Une visée rétinienne pour les solos au néon.','A retinal sight for neon solos.'],
 ['Aquarelle','e4a9ff','Une touche de lavande, des pigments et son pinceau de voyage.','Lavender pigments and a travelling paintbrush.'],
 ['Cristal','aadaff','Un diadème de quartz qui réfracte les projecteurs.','A quartz tiara refracts the spotlights.'],
 ['Squelette fluo','90ffcf','Rayons X au large de la digue. Les arêtes brillent dans le noir.','X-rays at the breakwater. These bones glow in the dark.'],
 ['Peluche','efbe92','Un bonnet en tricot et des joues rapiécées à la main.','Knitted hat and cheeks patched by hand.'],
 ['Kaiju','87de81','Une nouvelle crête et des griffes de poche pour terroriser les sardines.','A new crest and tiny claws to terrify the sardines.'],
 ['Cosmique','cd87ff','Saturne tourne au-dessus de sa tête. Le courrier quitte la galaxie.','Saturn spins above the courier as the mail leaves the galaxy.']
]
const tr=Object.fromEntries([...actors,...forms].map(row=>row.slice(-2)))
Object.assign(tr,{'Maîtrise Pogo':'Pogo mastery','Plongeur':'Diver','Livreur de nuit':'Night courier','Aquarelle':'Watercolour','Cristal':'Crystal','Squelette fluo':'Glow skeleton','Peluche':'Plush','Cosmique':'Cosmic','Réussis des concerts avec Pogo ou une de ses variantes.':'Win concerts with Pogo or any of his styles.'})
function extend(catalogue,table){
 if(catalogue.length!==217)throw Error('Face B • catalogue')
 for(const [cast,[name,color,cost,model,axe,info]] of actors.entries()){
  const i=catalogue.length
  table[i]={model,head:3,style:0,base:i,cast,axe}
  catalogue.push({name,info,color:'#'+color,cost,art:0,three:true,i,key:'c'+i,ink:false,edition:true,cast52:true})
 }
 for(const [j,[label,color,info]] of forms.entries()){
  const i=catalogue.length
  table[i]={model:42,head:-1,style:0,base:42,cast:10+j}
  catalogue.push({name:'Pogo · '+label,info,color:'#'+color,cost:0,art:0,three:true,i,key:'c'+i,ink:false,edition:true,cast52:true,pogoWins:j+1})
 }
}
const progress=()=>window.Legends52?.mastery('c42')||0
const unlocked=v=>progress()>=v.pogoWins
const label=v=>'Maîtrise Pogo · '+Math.min(progress(),v.pogoWins)+' / '+v.pogoWins
// Face, hat, stride, stance width, ankle lift, shoulder width.
const fit=[
 [24,18,33.8,1.34,8.4,0,.98],[20,15.4,31,1.26,6.1,2,.99],
 [21.47,15.49,32,1.14,9,-3,.89],[21,17.67,30,1.24,7.6,1,.98],
 [22,14.71,32,1.18,8.4,1,1.03],[22.23,16.4,35.3,1.31,8.6,0,.98],
 [21.47,14.55,33.3,1.09,8.2,-3,.87],[23,16.51,35,1.16,8.6,1,1.02],
 [22,14.61,34,1.21,8.55,0,1.12],[20.46,16.14,31.3,1.14,7.6,0,.93]
]
function fx(ctx,index,s){
 const {hit,beat,time,level,side,hold}=s
 const colour='#'+(index<10?actors[index]:forms[index-10])[1]
 const t=time,front=side==='front',pi=Math.PI
 const circle=(x,y,r,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,2*pi);ctx.fill()}
 const star=(x,y,r,c)=>{ctx.fillStyle=c;ctx.beginPath();for(let k=0;k<8;k++){const v=k*pi/4,l=r*(k%2?.28:1);ctx.lineTo(x+l*Math.cos(v),y+l*Math.sin(v))}ctx.fill()}
 ctx.globalAlpha=(level>1?.96:.74)*(front?hit:.91)
 if(front&&hit<.04)return
 for(const side of [-1,1]){
  const x=160+side*(118+Math.cos(beat*1.57)*5)
  const y=129+side*21*Math.sin(beat*1.57)
  if(front){
   for(let j=0;j<3;j++)star(x+side*j*9,286-j*22-(1-hit)*30,(6+j*3)*hit,colour)
  }else if(index===0||index===7){
   for(let j=0;j<5;j++){
    const h=12+16*Math.cos(j+beat*2)**2+hit*11
    ctx.fillStyle=j%2?colour:'#88ffd7';ctx.fillRect(x+j*6-16,y+42-h,4,h)
   }
  }else if(index===3||index===10){
   for(let k=0;k<5;k++){
    const p=(t*.37+.217*k)%1,xx=x+11*Math.sin(p*11+k),yy=255-202*p
    ctx.beginPath();ctx.arc(xx,yy,4+6*p,0,2*pi);ctx.strokeStyle=colour;ctx.lineWidth=1.8;ctx.stroke()
    circle(xx-2,yy-2,2,'#fffff1')
   }
  }else if(index===2||index===6||index===12){
   for(let k=0;k<3;k++){
    ctx.beginPath();ctx.moveTo(x+side*k*7,244-44*hit);ctx.lineTo(x-side*14+side*k*7,284-29*hit);ctx.lineTo(x+side*10+side*k*7,278-39*hit)
    ctx.strokeStyle=k%2?colour:'#fff1c5';ctx.lineWidth=3;ctx.stroke()
   }
  }else if(index===9){
   for(let k=0;k<2;k++){
    const u=y-(t*42+k*34)%66
    ctx.beginPath();ctx.moveTo(x,u);ctx.bezierCurveTo(x+28,u-23,x-16,u-38,x,u-60);ctx.lineWidth=3;ctx.strokeStyle='#fff1c4bb';ctx.stroke()
   }
  }else{
   const phase=t*(index===5&&hold?1.42:.66)+side*2
   for(let k=0;k<4;k++){
    const a=phase+k*1.57
    star(x+Math.cos(a)*19,y+Math.sin(a)*55,(k%2?5:9)+hit*5,k%2?colour:'#fff1bb')
   }
  }
 }
}
// Derive the choreography once per performance, not from real-world timers.
// Shared by the 2D portrait and 3D sockets, so a pause cannot consume a gesture.
const shows=new WeakMap()
const clamp=u=>Math.max(0,Math.min(1,u))
const ease=u=>{u=clamp(u);return u*u*(3-2*u)}
function moment(game,time,quiet=false){
 if(!game||quiet||game.fx===0||!Number.isFinite(time))return null
 let stage=shows.get(game)
 const combo=game.combo||0,misses=game.mistakes||0,fight=game.fight
 if(!stage||stage.last>time+.15){
  stage={last:time,combo,misses,toss:-99,miss:-99,ko:!!fight?.ko,enemy:fight?.enemy,duel:-99,reply:-99}
  shows.set(game,stage)
 }
 const rate=game.rate||1,beat=game.countBeat||60/(game.song?.bpm||120)
 if(misses>stage.misses&&time-stage.miss>.42*rate)stage.miss=time
 if(combo>=25&&Math.floor(combo/25)>Math.floor(stage.combo/25)&&time-stage.toss>2.1*rate)stage.toss=time
 if(fight){
  if(!stage.ko&&fight.ko){stage.toss=time;stage.duel=time}
  else if(fight.enemy<stage.enemy&&time-stage.reply>.7*rate)stage.reply=time
  stage.ko=!!fight.ko;stage.enemy=fight.enemy
 }
 stage.misses=misses;stage.combo=combo;stage.last=time
 const error=(time-stage.miss)/rate
 const miss=ease(error/.083)*(1-ease((error-.14)/.33))
 const throwAge=(time-stage.toss)/rate
 const cast=ease(throwAge/.19)*(1-ease((throwAge-.21)/.34))
 const release=(throwAge-.18)/.82
 const shout=(time-stage.reply)/rate
 const answer=ease(shout/.12)*(1-ease((shout-.19)/.37))
 const entry=clamp(((game.from||0)-time)/(4*beat))
 const finish=Math.max(
  game.hits>0?ease((1.43-((game.to??Infinity)-time)/rate)/1.02):0,
  stage.ko?ease((time-stage.duel)/(.42*rate))*(1-ease(((time-stage.duel)/rate-1.1)/.92)):0)
 return {entry:ease(entry),salute:Math.sin(entry*Math.PI)**2,miss,shake:miss*Math.sin(27*error),cast,
  pick:release>=0&&release<1?release:-1,answer,finish,kind:game.celebration52||0}
}
function throwPick(g,event){
 if(!event||event.pick<0)return
 const t=event.pick
 g.save();g.translate(104-84*t,182-123*(4*t*(1-t))+119*t)
 g.rotate(t*13);const scale=(.62+1.26*t)*(1-ease((t-.72)/.28));g.scale(scale,scale)
 g.beginPath();g.moveTo(0,14);g.quadraticCurveTo(-26,-12,-1,-11);g.quadraticCurveTo(25,-12,0,14)
 g.fillStyle='#ffd835';g.fill();g.strokeStyle='#ffffdd';g.lineWidth=2;g.stroke()
 g.fillStyle='#b44135';g.fillRect(-2,-6,4,9);g.restore()
}
return {extend,fit,tr,fx,label,unlocked,moment,throwPick}
})()
