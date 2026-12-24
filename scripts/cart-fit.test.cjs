const fs=require("fs"),vm=require('vm'),assert=require('assert/strict')
const world={atob,setTimeout,console}
world.window=world;vm.createContext(world)
for(const name of ['instruments','hats','shoes','jackets','pogo','crew','cart-models','cart','encore','foundry']){
 let s=fs.readFileSync('game/'+name+'.js','utf8')
 if(name==='foundry')s=s.replace('return {onStage47,','return {solePoints,supportShift,rig,onStage47,')
 vm.runInContext(s,world,{filename:name})
}
const {Foundry:F,Cart:C,Encore:E}=world
const actors=Array.from({length:46},(_,i)=>({name:'original'+i}));E.extend(actors);C.extend(actors,E.table)
require('node:test')('All cartridge outfits keep a foot planted, coat hems clear and head in frame',()=>{
let hits=0
for(let id of C.ids)for(let gear=0;gear<4;gear++){
 const shoes=gear?[0,5,13+id%18,1+id%38][gear]:0
 let state={guest:3,cart:E.table[id].cart,edition:0,body:0,hat:[0,39+id%3,1+id%38,0][gear],jacket:[0,18,25,1+id%38][gear],shoes,lane:1,pose:1,still:false,sweep:0,sustain:0,solo:1,tap:0}
 const geom=F.sculpt(id,0,state),soles=F.solePoints(geom)
 assert(new Set(soles.map(x=>x[0])).size===2,'shoes '+id)
 let top=0
 for(let i=1;i<geom.data.length;i+=10)top=Math.max(top,geom.data[i])
 const fit=state.guest>=3?Math.min(1.083,2.389/top):state.guest>=0?Math.min(1.083,2.292/top):1
 for(let t=0;t<16;t++){
  state.q=t*1.13;state.pose=t%4;state.lane=t%5-2;state.sweep=Math.sin(t);state.sustain=t%2;state.tap=t%3===0?1:0
  const joints=F.rig(E.model(id),t*.1,Math.sin(t)*.44,t%2,state)
  const z=fit*(id<157?.38:.402),shift=F.supportShift(soles,joints,z)
  let y=100
  for(let [b,xyz] of soles){
   const m=joints[b]
   for(let j=0;j<xyz.length;j+=3){
    const u=xyz[j],v=xyz[j+1],w=xyz[j+2]
    y=Math.min(y,(m[1]*u+m[5]*v+m[9]*w+m[13]-.105)*z/(1-.084*(m[2]*u+m[6]*v+m[10]*w+m[14]))+shift)
   }
  }
  assert(Math.abs(.5-y*.5-.86)<1e-4,'ground '+id);hits++

  let h=-Infinity,hem=Infinity
  for(let i=0;i<geom.joints.length;i++){
   const m=joints[geom.joints[i]];assert(m&&m.every(Number.isFinite),[id,geom.joints[i]])
   for(let k=(geom.end[i-1]||0)*10;k<geom.end[i]*10;k+=10){
    const u=geom.data[k],v=geom.data[k+1],w=geom.data[k+2]
    if(geom.joints[i]==="coat47")hem=Math.min(hem,(m[1]*u+m[5]*v+m[9]*w+m[13]-.105)*z/(1-.084*(m[2]*u+m[6]*v+m[10]*w+m[14]))+shift)
    h=Math.max(h,(m[1]*u+m[5]*v+m[9]*w+m[13]-.105)*z/(1-.084*(m[2]*u+m[6]*v+m[10]*w+m[14]))+shift)
   }
  }
  assert(hem>=-.72,"coat "+[id,gear,t])
  assert(h<=.99,'head '+[id,gear,t])
 }
}
assert.equal(hits,3840)
})
