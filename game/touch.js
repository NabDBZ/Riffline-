// SPDX-License-Identifier: MIT
// Touch input. A finger on a lane plays it at once, without a strum. Two
// layouts share the same handler: zones on the neck, or wide pads for thumbs.
window.Touch=(()=>{
'use strict'
const active=()=>Platform.touch&&!unit.includes('USB actif')
const wide=()=>cfg.touchNeck!==true||page==='tubeRec'||!!session?.song.tube
const fingers=new Map()
let root=null,lanes=5,timer=0
if(Platform.touch){
 if(cfg.touch52===undefined){cfg.touch52=true;cfg.strum=false;saveCfg()}
 const turn=document.createElement('div')
 turn.id='rotate52'
 turn.innerHTML='<div><svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="4" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><rect x="8" y="24" width="48" height="28" rx="5"/><path d="M20 14a22 22 0 0 1 26-3m0-7v8h-8"/></svg><b translate="no"></b></div>'
 document.body.append(turn)
 const word=()=>{turn.querySelector('b').textContent=Face52.t('Tourne ton téléphone','Turn your phone sideways');if(page==='game'&&innerHeight>innerWidth)pauseGame()}
 matchMedia('(orientation:portrait)').addEventListener('change',word);setTimeout(word)
 root=document.createElement('div');root.id='touch52';root.hidden=true
 document.body.append(root)
 root.addEventListener('pointerdown',begin);root.addEventListener('pointermove',slide)
 for(const kind of ['pointerup','pointercancel'])root.addEventListener(kind,end)
 root.addEventListener('contextmenu',e=>e.preventDefault())
 // Lessons and latency tests expect a fret or a strum.
 document.addEventListener('pointerdown',e=>{
  const fret=e.target.closest?.('.frets>div')
  if(page==='lesson'&&fret){const i=+fret.id.slice(4);press(i,true);setTimeout(()=>press(i,false),120)}
  else if(cal&&!e.target.closest('button')){press(5,true,age(e));press(5,false)}
  else if(page==='game'&&e.target.closest?.('#boost40'))Drive.fire(0)
 })
}
const age=e=>clamp(performance.now()-e.timeStamp,0,80)
function laneAt(x){
 const r=root.getBoundingClientRect(),u=(x-r.left)/r.width
 return clamp(Math.floor(wide()?u*lanes:(u-.225)/.11),0,lanes-1)
}
const shared=(lane,id)=>[...fingers].some(([k,l])=>k!==id&&l===lane)
function hold(id,lane,lag){
 // A second finger on a lane that is still down plays the note again.
 if(shared(lane,id)&&session?.sustain?.l!==lane)press(lane,false)
 fingers.set(id,lane);press(lane,true,lag);paint()
}
function drop(id,lag=0){
 const lane=fingers.get(id)
 if(lane===undefined)return
 fingers.delete(id)
 if(!shared(lane,id))press(lane,false,lag)
 paint()
}
function begin(e){
 e.preventDefault()
 if(e.target.closest('.tPower')){Drive.fire(0);return}
 hold(e.pointerId,laneAt(e.clientX),age(e))
}
function slide(e){
 if(!fingers.has(e.pointerId))return
 const lane=laneAt(e.clientX),old=fingers.get(e.pointerId)
 if(lane===old)return
 const r=root.getBoundingClientRect(),margin=r.width*(wide()?1/lanes:.11)*.14
 if(laneAt(e.clientX+(lane>old?-margin:margin))===old)return
 drop(e.pointerId);hold(e.pointerId,lane,age(e))
}
function end(e){drop(e.pointerId,age(e))}
function paint(){root.querySelectorAll('.tLane').forEach((el,i)=>el.classList.toggle('lit',[...fingers.values()].includes(i)))}
function view(p){
 if(!root)return
 const on=active()&&(p==='game'||p==='tubeRec')
 document.documentElement.classList.toggle('wide52',active()&&wide()&&['game','pause','tubeRec'].includes(p))
 clearInterval(timer)
 if(!on){fingers.clear();root.hidden=true;return}
 lanes=p==='game'?3+(session?.diff??2):5
 root.className=wide()?'spread':'neck'
 root.innerHTML='<button class="tPower" hidden>'+icon('bolt')+'</button>'+Array.from({length:lanes},(_,i)=>'<div class="tLane" style="--color:'+colors[i]+(wide()?'':';left:'+(i?22.5+11*i:0)+'%;right:'+(i<lanes-1?77.5-11*(i+1):0)+'%')+'"><i></i></div>').join('')
 root.hidden=false
 timer=setInterval(()=>{root.querySelector('.tPower').hidden=!(page==='game'&&session?.drive?.meter>=100)},200)
}
function option(){
 return choice(Face52.t('Boutons tactiles','Touch buttons'),cfg.touchNeck===true?Face52.t('Sur le manche','On the neck'):Face52.t('Larges','Wide'),()=>{cfg.touchNeck=cfg.touchNeck!==true;saveCfg();settings(focus)})
}
return {active,view,option}
})()
