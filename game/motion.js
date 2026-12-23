// Vector rig: pivots are coordinates in the artist's 256-unit space. The mirrored
// parts inherit their own left/right frame, so the two sides articulate in opposition.
window.RivalMotion=(()=>{
const sin=Math.sin,cos=Math.cos,max=Math.max,min=Math.min,TAU=2*Math.PI
const rigs=new WeakMap()
const quiet=window.matchMedia?.('(prefers-reduced-motion: reduce)')
function pose(root,id,sec,tempo,view,phase,impact,fx){
 if(!root)return
 let rig=rigs.get(root)
 if(!rig){
  rig={}
  for(const el of root.querySelectorAll('[data-joint]')){
   const [x,y]=el.dataset.pivot.split(' ').map(Number)
   ;(rig[el.dataset.joint]??=[]).push({el,x,y})
  }
  rigs.set(root,rig)
 }
 const k=quiet?.matches||fx===0?.23:1
 const set=(part,r=0,x=0,y=0,sx=1,sy=sx)=>{
  for(const item of rig[part]||[]){
   const {el,x:cx,y:cy}=item
   el.setAttribute('transform','translate('+(cx+x*k)+' '+(cy+y*k)+') rotate('+(r*k)+') scale('+(1+(sx-1)*k)+' '+(1+(sy-1)*k)+') translate('+(-cx)+' '+(-cy)+')')
  }
 }
 const beat=sec*Math.min(185,tempo||120)/60,thump=Math.pow(.5+.5*cos(TAU*beat),4)
 const t=sec*2.3+id*.71,sway=sin(t),breathe=sin(.52*t),blink=Math.pow(max(0,cos(sec*1.91+id)),76)
 const attack=view?.step==='attack'?1:0,charge=view?.step==='warn'?view.energy:0
 const dizzy=view?.step==='counter'?view.energy:0,anger=(phase-1)*.35,body=thump*(1+anger),flinch=impact+dizzy
 const lunge=attack*(.5+.5*thump)
 let turn=2*sway,dx=0,dy=3*breathe-3*body,scale=1+.018*body
 const pounding=attack*body, hit=Math.min(1,flinch)
 const lift=[18,38,29,42,56,47,34,32,56,35,25,47][id],swing=[28,21,24,32,49,38,12,27,56,25,21,34][id]
 const move=charge*lift+attack*(swing*(1-thump)-9)-flinch*13
 set('floor',0,0,0,.88+.17*thump+.12*charge,1+body+.7*charge)
 set('lights',sway*11-16*charge+12*attack,0,0,.84+thump+.76*attack,1)
 set('chest',2.6*sway+6*charge-7*lunge+9*hit,3*sway-6*lunge,5*body-8*charge+5*pounding,1+.025*thump,1-.027*body)
 set('cast',move+7*sin(t),-7*lunge,0)
 set('guard',9*cos(t)+([4,5,7].includes(id)?move:12*attack-9*charge),0,5*body)
 set('strike',-move*.57+7*sin(t*2)+13*lunge)
 set('grip',8*cos(t*1.7)+15*charge-9*lunge)
 set('mantle',4*breathe-7*charge+9*body,0,0,1+.086*charge,1)
 set('stomp',-3*sway,-2*sway,-Math.max(0,sway)*7-9*charge)
 set('step',-3*sway,2*sway,Math.min(0,sway)*6)
 set('tail',sin(t+.4)*9-12*charge+4*lunge,0,5*sway)
 set('robe',3*sway,0,0,1+.07*sin(t),1-.038*body)
 set('blocks',12*sway,0,-6+8*sin(t)-14*charge)
 set('coil',4*sway,6*sin(t),0,1+.05*cos(t),1-.04*body)
 set('eyes',0,0,0,1,1-.9*blink+attack*.38)
 switch(id){
 case 0:
  dx=-17*lunge+8*charge;dy+=8*lunge;turn+=-12*lunge+6*charge
  set('horn',-8*charge+9*lunge-3*sway);set('ring',sin(t*2)*11+20*lunge)
  set('blaze',6*sway,0,-body*3,1,1+.16*body+.2*charge);set('jaw',0,0,body*3+lunge*9);break
 case 1:
  dx=sin(t*1.4)*(9+attack*6);turn=6*cos(t*1.4)-7*lunge;dy+=-8*charge+7*lunge
  set('hood',5*breathe+8*charge,0,0,1+.06*sway+.08*charge,1)
  set('tongue',18*sin(t*3),0,0,1,.33+.57*max(0,sin(2*t))+.28*attack)
  set('fang',-6*lunge,0,2*body,1,1+.22*lunge);break
 case 2:
  set('ear',6*sway+11*body-9*charge);set('iris',0,9*sin(1.6*t),3*cos(t),.86+.29*body,1-.92*blink)
  set('howl',0,0,1,1+.08*lunge,.86+.14*body+.13*attack);set('tongue',12*sin(t*1.5),0,0,1,.7+.17*body+.19*attack)
  scale+=.065*lunge;break
 case 3:
  dx=8*cos(t*.64);dy+=10*sin(t*.64);turn=5*sin(t*.64)
  set('fin',13*sin(1.8*t)+9*charge);set('lure',12*sin(t)-20*charge+11*attack)
  set('jaw',0,0,5*body+11*lunge,1,1+.08*lunge);break
 case 4:
  set('wing',sin(t*1.7)*9-12*charge+8*lunge,0,0,.91+.14*body,1)
  set('crown',0,0,-6-6*breathe-9*charge);set('iris',0,0,0,1,.9-.82*blink+.32*charge)
  turn=6*sway-12*lunge;break
 case 5:
  dy=body*(6+12*attack)-14*charge;turn=sin(t*.5)*2
  set('slab',-7*charge+5*body,-6*charge,-9*charge+4*body)
  set('helmet',0,0,-12*charge+body*6);set('core',0,0,0,1,1+.2*sway+.19*attack);break
 case 6:
  set('hair',9*breathe+5*charge);set('vinyl',-beat*90,0,0,1+.11*body)
  set('sing',0,0,1,1+.15*charge,.38+.75*body+.35*attack);set('wave',-5*sway,0,-body*4)
  turn=7*sin(Math.PI*beat*.5);dy+=6*sin(t*.71);break
 case 7:{
  const tug=Math.tanh(3*sin(Math.PI*beat*.5))
  set('string',-7*tug,0,0,1,1-.042*tug);set('crossbar',-13*tug,0,-7*charge)
  set('jaw',7*tug,0,2+8*body+5*attack);turn=8*tug;dy+=7*tug;break
 }
 case 8:
  set('lamp',4*sin(t*1.4),0,-6*body-7*charge);set('geode',8*sway,0,0,1+.19*charge+.09*body)
  set('shards',4*sin(t*1.3)-4*lunge,-8*charge,-5*body);dx=4*sway;turn=-5*cos(t);break
 case 9:
  set('sun',sec*28+sin(t)*8);set('wing',8*sway-12*charge+8*body)
  set('jaw',0,0,8*lunge+4*body);set('whisker',17*sin(t*2));scale+=.08*charge;break
 case 10:{
  const a=Math.floor(beat/2),f=beat*.5-a,q=a+.5-.5*cos(Math.PI*f)
  set('orbit',q*45);set('cube',-q*60,0,0,1-.11*thump)
  set('circuit',0,-8*charge-4*body,3*sway);turn=0;dx=6*Math.tanh(2*sway);break
 }
 case 11:
  set('crown',-2*sway,0,-9-6*breathe-12*charge);set('blade',6*sway+10*charge)
  set('bars',0,0,0,1,.71+.3*sway+.26*body);set('lock',-18*sway+80*charge)
  set('seal',0,0,0,1+.12*sway,.82+body*.4);turn=3*breathe;dy+=-6*charge;break
 }
 set('face',turn+flinch*8+sin(sec*21)*dizzy*7,dx+flinch*7,dy-6*flinch,scale-.046*flinch)
}
const taunts=['Plein fer !','Ça pique ?','Saturé !','À la flotte !','Touché !','Ça tremble !','Fausse note !','À ma merci !','Blindé !','Ça chauffe !','Case départ.','Silence !']
function tick(b,g,t,view){
 const el=document.getElementById('foePortrait')
 if(b.ko||!el)return
 const delay=1/((quiet?.matches||g.fx===0)?16:40)
 if(Math.abs(t-(b.poseAt??-100))<delay&&b.poseView===view?.step)return
 b.poseAt=t;b.poseView=view?.step
 const retort=!view&&t>=(b.retortAt??Infinity)-.1&&t<b.retortAt+1.15
 const recoil=max(0,1-Math.abs(t-(b.impactAt??-100))*6)
 pose(el,b.boss,t,g.song.bpm,retort?{step:'attack'}:view,b.phase,recoil,g.fx)
 const step=view?.step||'idle'
 if(el.dataset.move!==step)el.dataset.move=step
 const text=retort?taunts[b.boss]:step==='idle'?'':step==='counter'?Rivals.book[b.boss][3]:step==='warn'?Rivals.book[b.boss][2]:''
 const speech=document.getElementById('rivalSpeech')
 if(speech&&speech.textContent!==text)speech.textContent=text
}
let frame=0
function poster(){
 cancelAnimationFrame(frame)
 const root=document.querySelector('#ui .beast > svg[data-foe]')
 if(!root||quiet?.matches)return
 let then=0
 function advance(now){
  if(!root.isConnected)return
  if(now-then>=40){pose(root,Number(root.dataset.foe),now*.001,97,null,1,0,1);then=now}
  frame=requestAnimationFrame(advance)
 }
 frame=requestAnimationFrame(advance)
}
return {tick,poster}
})()
