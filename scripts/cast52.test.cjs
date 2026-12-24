'use strict'
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const test=require('node:test')
const w={atob,setTimeout}
w.window=w;vm.createContext(w)
for(const name of ['instruments','hats','shoes','jackets','pogo','cart-models','cart','encore','cast52-models','cast52','foundry']){
 let code=fs.readFileSync('game/'+name+'.js','utf8')
 if(name==='foundry')code=code.replace('return {onStage47,','return {solePoints,supportShift,rig,onStage47,')
 vm.runInContext(code,w,{filename:name})
}
test('Blender performers and Pogo mastery outfits all attach to moving stage sockets',()=>{
 const {Foundry:F,Encore:E}=w
 const actors=Array.from({length:46},(_,i)=>({name:'original'+i}))
 E.extend(actors);w.Cart.extend(actors,E.table);w.Cast52.extend(actors,E.table)
 let checks=0
 for(let id=217;id<=235;id++)for(let outfit=0;outfit<3;outfit++){
  const {head:guest,cast:cast52}=E.table[id]
  const state={guest,cast52,edition:0,body:0,hat:outfit?[0,1,id%38+1][outfit]:0,shoes:outfit?[0,3,id%38+1][outfit]:0,jacket:outfit?[0,18,25][outfit]:0,lane:0,pose:0,sweep:.82,sustain:0,solo:1,tap:0}
  const geom=F.sculpt(id,0,state),soles=F.solePoints(geom)
  assert.equal(new Set(soles.map(x=>x[0])).size,2,'shoe '+id)
  for(const s of [1,-1])for(const key of ['upper','lower','hand'])assert(geom.joints.includes(key+s),'arm '+id)
  const prev={}
  for(let t=0;t<12;t++){
   state.q=t*1.13;state.pose=t%4;state.lane=t%5-2;state.sweep=Math.sin(t);state.sustain=t%2;state.tap=t%3===0?1:0
   const joints=F.rig(E.model(id),t*.1,Math.sin(t)*.44,t%2,state)
   for(const name of geom.joints){
    assert(joints[name]?.every(Number.isFinite),[id,name])
    if(!t)prev[name]=joints[name]
   }
   assert(Number.isFinite(F.supportShift(soles,joints,.38)))
   if(t===11)assert.notDeepEqual(joints.head,prev.head)
   checks++
  }
 }
 assert.equal(checks,684)
})

test('Entry, recovery and pick throw track song time and respect reduced motion and seeking',()=>{
 const g={fx:2,combo:0,fight:{enemy:40},from:30,to:90,rate:1,countBeat:.5,hits:0}
 const pose=t=>w.Cast52.moment(g,t)
 assert.equal(pose(28).entry,1)
 assert.equal(pose(29).salute,1)
 assert.equal(pose(30).entry,0)
 g.mistakes=1;pose(31);assert.equal(pose(31.11).miss,1)
 assert.equal(pose(31.65).miss,0)
 g.combo=25;g.hits=25;pose(32)
 assert(pose(32.2).cast>.99)
 assert(pose(32.5).pick>.38&&pose(32.5).pick<.4)
 assert.equal(pose(33).pick,-1)
 g.fight.enemy-=4;pose(34);assert.equal(pose(34.13).answer,1)
 g.fight.ko=true;pose(35);assert.equal(pose(35.6).finish,1)
 assert.equal(pose(40).finish,0)
 assert.equal(pose(89.87).finish,1)
 assert.equal(pose(30).pick,-1)
 assert.equal(w.Cast52.moment(g,30,true),null)
 g.fx=0;assert.equal(pose(30),null)
})
test('Articulated throw moves the picking wrist while the other hand remains on the neck',()=>{
 const {Foundry:F}=w
 const state={guest:3,cast52:2,pose:0,lane:0,solo:0,tap:0,sustain:0,q:0,sweep:0}
 const g={fx:2,hits:10,to:120,combo:24}
 w.Cast52.moment(g,30);g.combo=25;w.Cast52.moment(g,31)
 const a=F.rig(7,31.2,0,0,state),b=F.rig(7,31.2,0,0,{...state,event52:w.Cast52.moment(g,31.2)})
 assert(b['hand-1'][13]>a['hand-1'][13]+.47)
 for(const k of Object.keys(b))assert(b[k].every(Number.isFinite),k)
 function distance(r){
  const u=r['hand1'],v=r.guitar
  return Math.hypot(u[12]-v[12],u[13]-v[13],u[14]-v[14])
 }
 assert(Math.abs(distance(a)-distance(b))<1e-5)
})
