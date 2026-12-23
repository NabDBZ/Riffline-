'use strict'
const test=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const vm=require('node:vm')
function load(){
 const world={Music:{time:()=>0,silence(){}}}
 world.window=world
 vm.createContext(world)
 for(const f of ['rivals','deck','fight','enemies','giants','encore'])vm.runInContext(fs.readFileSync('game/'+f+'.js','utf8'),world)
 return world
}
const {Rivals,Fight,Giants,Encore}=load()
function fixture(id,diff,count=180,role=0,chords=true,elite=false){
 const config={diff,role,strum:true}
 const r=Fight.start('duel',config,id,123)
 if(elite)r.event='elite'
 const notes=Array.from({length:count},(_,i)=>({t:.5+i*.5,l:i%(3+diff),hold:0,tap:i%7===2,accent:i%4===0}))
 const fight=Fight.begin(r,notes,'',{bpm:120,role,chords})
 return {notes,fight,idx:0,score:0,combo:0,diff,travel:2,song:{bpm:120}}
}
test('Every boss has a full body, a tell and a playable counter on every difficulty',()=>{
 for(let id=0;id<12;id++){
  const svg=Giants.figure(id)
  for(const bone of ['chest','cast','guard','face','lights'])assert.ok(svg.includes('data-joint="'+bone+'"'))
  for(const diff of [0,1,2])for(const elite of [false,true]){
   const g=fixture(id,diff,180,0,true,elite),b=g.fight
   let original=0
   for(const w of b.waves){
    const a=w.move
    assert.ok(a.warn<a.first)
    assert.ok(a.need>0&&a.need<=a.marks)
    assert.equal(g.notes.slice(w.start,w.stop).filter(n=>n.rune).length,a.marks)
   }
   for(const [i,n] of g.notes.entries()){
    if(!n.fragment)assert.equal(n.t,.5+.5*original++)
    const keys=n.lanes||[n.l]
    assert.ok(keys.every(k=>k>=0&&k<diff+3&&k!==n.seal))
    if(n.tap)assert.ok(i&&!n.lanes&&!n.hold&&!g.notes[i-1].hold&&g.notes[i-1].l!==n.l)
    if(i)assert.ok(n.t>g.notes[i-1].t+g.notes[i-1].hold)
    if(b.ko)continue
    assert.ok(!keys.includes(Rivals.muted(g)))
    g.idx++;g.combo++
    Fight.judge(b,g,n,'hit',true,()=>{})
    if(n.hold)Fight.hold(b,true,()=>{})
   }
   assert.equal(original,180)
   assert.ok(b.ko&&b.counters>=1&&b.hp===100)
   Rivals.retire(g,40)
   assert.ok(g.notes.slice(g.idx).every(n=>!n.rune&&!n.fragment))
  }
 }
})
test('Attack release eases out, including early counters. Audio speed stays untouched',()=>{
 const g=fixture(9,2),b=g.fight,a=b.waves[0].move
 g.rate=1
 let last=g.travel
 for(let t=a.warn;t<a.last+2;t+=1/60){
  const v=Rivals.state(b,g,t)
  if(t>a.first+.15)a.won=true
  const travel=Rivals.speed(g,t,v)
  assert.ok(Math.abs(last-travel)<.009)
  last=travel
 }
 assert.equal(g.rate,1)
 assert.equal(last,g.travel)
})
test('Tap-only and bass arrangements respect disabled chords, short charts still work',()=>{
 for(let boss=0;boss<12;boss++)for(const size of [1,2,200])for(let role=0;role<3;role++){
  const g=fixture(boss,2,size,role,false)
  assert.ok(g.notes.every(n=>!n.lanes))
  if(role===2)assert.ok(fixture(boss,2,size,role,true).notes.every(n=>!n.lanes))
 }
})
test('New catalogue keys leave pre-season and season IDs intact',()=>{
 const set=Array.from({length:46},(_,i)=>({i,name:'Artist '+i}))
 Encore.extend(set)
 assert.equal(set.length,157)
 assert.equal(set[42].name,'Artist 42')
 assert.equal(new Set(set.slice(46).map(v=>v.key)).size,111)
 for(let n=0;n<4;n++){
  assert.equal(Encore.table[94+n].head,3+n)
  for(let k=0;k<5;k++){
   const entry=Encore.table[98+5*n+k]
   assert.equal(entry.head,n+3)
   assert.equal(entry.style,k+1)
  }
 }
 for(let i=118;i<157;i++)assert.equal(Encore.table[i].style,6+(i-118)%3)
 for(let i=49;i<94;i++)assert.ok(Encore.table[i].style>=1&&Encore.table[i].style<=5)
})
test('All 29 venues ship a separate local stage and seven cast members have complete hands and outfits',()=>{
 const scenes=new Set()
 const w={window:{}}
 vm.runInNewContext(fs.readFileSync('game/crew.js','utf8'),w)
 assert.equal(w.window.Podium47.length,29)
 for(let i=0;i<29;i++){
  const buf=Buffer.from(w.window.Podium47[i],'base64')
  assert.equal(buf.toString('ascii',1,4),'PNG')
  assert.ok(buf.readUInt32BE(16)>=100)
  scenes.add(buf.toString('base64'))
 }
 assert.equal(scenes.size,29)
 for(let i=0;i<7;i++){
  const rig=w.window.RiffModels['crew'+i]
  for(const slot of ['hat','jacket','shoes'])assert.ok(rig.some(([,key])=>key===slot))
  for(const part of ['head','body','upper','lower','hand','foot','blink']){
   for(const suffix of ['head','body'].includes(part)?['']:['-1','1'])assert.ok(rig.some(([key])=>key===part+suffix))
  }
  for(const [key,,vertices,indices] of rig) {
   const verts=Buffer.from(vertices,'base64'),idx=Buffer.from(indices,'base64')
   assert.equal(verts.length%13,0,key)
   assert.equal(idx.length%6,0,key)
   for(let j=0;j<idx.length;j+=2)assert.ok(idx.readUInt16LE(j)<verts.length/13)
  }
 }
})
