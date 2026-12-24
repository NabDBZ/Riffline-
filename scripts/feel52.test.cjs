'use strict'
const test=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const vm=require('node:vm')
const noop=()=>{}
function load(){
 const cfg={audio:0,visual:0,binding:[4096,8192,32768,16384,256,1,2]}
 const w={cfg,held:new Set(),prev:0,performance,mode:'arcade',page:'game',run:null,
  clamp:(v,a,b)=>Math.max(a,Math.min(b,v)),labels:[],has:()=>false,flash:noop,measure:noop,shout:noop,respond:noop,
  Stage:{hit:noop},Hall:{},Arena:{judge:noop},Partner52:{hit:noop},Legends52:{hit:noop},
  Rivals:{muted:()=>-1},Drive:{button:noop,clock:noop,onHit:()=>1,forgive:()=>false,state:()=>-1},
  Music:{time:()=>w.time,perform:noop,fault:noop}}
 w.window=w
 vm.createContext(w)
 for(const name of ['phrasing','feel52'])vm.runInContext(fs.readFileSync('game/'+name+'.js','utf8'),w)
 // Run the real atomic receiver path without a native device, audio or DOM.
 const app=fs.readFileSync('game/app.js','utf8')
 const block=(a,b)=>app.slice(app.indexOf(a),app.indexOf(b,app.indexOf(a)))
 vm.runInContext(block('function multi(g)','function textAt(')+block('function kramer(','function button('),w)
 return w
}
const event=(t,l,opts={})=>({t,l,hold:0,tap:false,event:'tone',...opts})
const fixture=(notes,extra={})=>({notes,idx:0,diff:2,from:0,to:24,rate:1,role:0,loop:1,
 song:{bpm:120,style:'Hard rock',duration:24},strum:true,score:0,hits:0,perfect:0,taps:[],times:[],tapped:0,combo:0,best:0,window:.105,
 lastTap:-Infinity,boost:-Infinity,lives:5,mistakes:0,...extra})
test('Frontman and Groove Machine use source onsets, nested levels and reachable frets',()=>{
 const {Feel52:F}=load()
 const rows=Array.from({length:105},(_,i)=>[i*167,i%5,0,0,i%3?'vocals':'tone',+(i%7===0)])
 const kit=rows.map((n,i)=>[...n.slice(0,4),['kick','snare','hat'][i%3],+(i%2===0)])
 const song={bpm:134,style:'Electropop',duration:24,charts:{lead:[[],[],rows],rhythm:[[],[],kit],bass:[[],[],[]]}}
 const before=JSON.stringify(song)
 for(const id of ['frontman','groove']){
  let last=[]
  for(const diff of [0,1,2]){
   const g=fixture([event(.44,0)],{song,diff,role:+(id==='groove')})
   F.arrange(g,'face52',id)
   const times=new Set(g.notes.map(n=>n.t))
   assert.ok(last.every(t=>times.has(t)))
   assert.ok(g.notes.length>last.length)
   last=Array.from(times)
   for(const [i,n] of g.notes.entries()){
    const p=g.notes[i-1]
    assert.ok(rows.some(r=>r[0]/1000===n.t))
    assert.ok(Number.isInteger(n.l)&&n.l>=0&&n.l<=diff+2)
    assert.ok(!p||p.t+p.hold<n.t)
    if(p&&n.t-p.t<.24)assert.ok(Math.abs(n.l-p.l)<=2)
    if(id==='groove'){
     assert.equal(n.l,n.pad52)
     assert.ok(['kick','snare','hat'].includes(n.event))
     assert.equal(n.hold,0)
    }else assert.equal(n.event,'vocals')
   }
  }
 }
 assert.equal(JSON.stringify(song),before)
})
test('Ten techniques are derived from attacks without moving playable targets',()=>{
 const {Feel52:F}=load(),seen=new Set()
 const samples=[
  [event(0,0),event(.32,1,{tap:true}),event(1,0)],
  [event(0,0),event(.16,1),event(.32,0),event(.48,1)],
  [event(0,2),event(.18,2),event(.36,2)],
  [event(0,0),event(.5,1,{event:'kick'}),event(1,1)],
  [event(0,0),event(.5,1,{hold:.64}),event(1.4,1)],
  [event(0,0),event(.5,2,{accent:true}),event(1,2)],
  [event(0,0),event(.5,1,{harmony:.6}),event(.85,2)],
  [event(0,0),event(.5,2),event(.74,2)],
  [event(0,0),event(.5,1),event(.8,2),event(1.09,3),event(2.5,1)]
 ]
 for(const notes of samples){
  const g=fixture(notes),before=notes.map(n=>[n.t,n.l])
  F.arrange(g,'arcade')
  assert.deepEqual(g.notes.map(n=>[n.t,n.l]),before)
  for(const n of g.notes)if(n.tech52){
   seen.add(n.tech52)
   assert.ok(F.hint(g,n,.36))
   if(n.tech52==='solo'){
    assert.ok(F.fretted(n,n.l)&&F.fretted(n,n.alt52))
    assert.ok(!F.fretted(n,-1))
   }
  }
 }
 assert.deepEqual([...seen].sort(),['anchor','bend','cross','finish','mute','open','risk','slide','solo','tremolo','trill'])
})
test('Kramer reports distinguish open strums, branch choices, taps, and an anchored chord',()=>{
 const w=load(),F=w.Feel52
 const g=w.session=fixture([event(.5,0),event(1,0,{event:'kick'}),event(1.5,2),event(4,1),event(4.3,2),event(4.55,3),event(6,0)])
 F.arrange(g,'arcade')
 const mask=(...buttons)=>buttons.reduce((m,b)=>m|w.cfg.binding[b],0)
 const press=(t,...buttons)=>{w.time=t;w.kramer(mask(...buttons))}
 assert.equal(g.notes[1].tech52,'open')
 press(.5,0,5);press(.55);press(1,6);press(1.1);press(1.5,2,5);press(1.56)
 assert.equal(g.hits,3)
 assert.equal(g.notes[3].tech52,'solo')
 for(let i=3;i<6;i++){
  const n=g.notes[i]
  press(n.t,n.alt52,5);press(n.t+.06)
 }
 assert.equal(g.hits,6)
 assert.equal(g.mistakes,0)
 const h=w.session=fixture([event(.5,0),event(.83,1,{tap:true}),event(3,1,{harmony:.66}),event(3.34,2)])
 F.arrange(h,'arcade')
 press(.5,0,5);press(.55,0);press(.83,1);press(.94)
 assert.equal(h.tapped,1)
 assert.equal(h.notes[2].tech52,'anchor')
 press(3,1,5);press(3.1,1);F.tick(h,3.1);press(3.34,1,2,6)
 assert.equal(h.hits,4)
 assert.equal(h.mistakes,0)
 assert.equal(h.feel52.points,35+95)
})
test('Bend, palm mute and risk bonuses require the gesture and cannot be paid twice',()=>{
 const {Feel52:F}=load()
 const g=fixture([event(0,0),event(.5,1,{hold:.68}),event(1.5,1)])
 F.arrange(g,'arcade')
 const fingers=new Set([1]),n=g.notes[1]
 g.idx=2;g.sustain=n;g.drive={bend:0}
 F.hit(g,n,true,fingers);F.tick(g,.7,fingers)
 assert.equal(g.score,0)
 g.drive.bend=.9;F.tick(g,.8,fingers);F.tick(g,.9,fingers)
 assert.equal(g.score,75)
 F.hit(g,{tech52:'mute',t:1.4,l:1},true,fingers);F.tick(g,1.46,fingers)
 assert.equal(g.score,75)
 fingers.clear();F.tick(g,1.5,fingers);F.tick(g,1.52,fingers)
 assert.equal(g.score,110)
 const risk={tech52:'risk',t:1.8,l:2,risk52:1}
 F.hit(g,risk,true,fingers);fingers.add(1);F.hit(g,risk,false,fingers)
 assert.equal(g.score,110)
 F.hit(g,risk,true,fingers)
 assert.equal(g.score,210)
 g.loop++;F.tick(g,0)
 assert.equal(g.feel52.points,0)
})
test('Tutorial, boss rules, accessibility options and deterministic rivals remain isolated',()=>{
 const w=load(),F=w.Feel52
 const list=()=>[event(0,0),event(.5,1,{event:'kick'}),event(1,1),event(2,1,{accent:true}),event(3,2)]
 for(const mode of ['tutorial','arena','overdrive','coop','ghost','replay','memory']){
  const g=fixture(list())
  F.arrange(g,['tutorial','arena','overdrive'].includes(mode)?mode:'face52',mode)
  assert.deepEqual(g.notes,list())
 }
 for(const strum of [true,false]){
  const g=fixture(list(),{strum})
  w.cfg.open52=false;w.cfg.chords40=false
  F.arrange(g,'arcade')
  assert.ok(g.notes.every(n=>!['risk','open','anchor','cross'].includes(n.tech52)))
 }
 w.cfg.feel52=false
 const g=fixture(list());F.arrange(g,'arcade')
 assert.deepEqual(g.notes,list())
})
