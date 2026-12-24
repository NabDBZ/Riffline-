'use strict'
const fs=require('node:fs')
const vm=require('node:vm')
const test=require('node:test')
const assert=require('node:assert/strict')
const notes=(count=120)=>Array.from({length:count},(_,i)=>({t:i*.45+.5,l:i%3,accent:i%5===0}))
function setup(){
 const storage=new Map(),awards=[]
 const w={
  read:(k,f)=>JSON.parse(storage.get(k)||'null')??f,
  localStorage:{setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},
  Lang:{english:()=>false},cfg:{audio:0,binding:[4096,8192,32768,16384,256,1,2]},
  Shop:{bonus52:(...a)=>{awards.push(a);return true},closet:{get:key=>({name:key})}},
  mode:'face52',page:'game',grade:g=>g.q,chartOf:()=>notes(),
  clamp:(x,a,b)=>Math.max(a,Math.min(b,x)),songNow:g=>g.time,respond(){},shout(){},
  Alerts:{send(){}},storage,awards
 }
 w.window=w;vm.createContext(w)
 for(const name of ['face52','partner52','legends52'])vm.runInContext(fs.readFileSync('game/'+name+'.js','utf8'),w)
 return w
}
function session(kind52,diff=0){
 return {kind52,song:{id:'fixture',bpm:128,duration:60,title:'Fixture'},notes:notes(),
  diff,window:.14,from:0,to:60,role:0,score:0,idx:0,hits:0,crowdTarget:.5,strum:true}
}
test('Battle uses a strict majority, real chart events and a reachable win target on short and long tracks',()=>{
 const w=setup()
 for(const m of [3,13,22,34,68,131,401])for(const d of [0,1,2]){
  const g=session('battle',d)
  g.notes=notes(m)
  w.Partner52.arrange(g)
  const {picks,events}=g.duel
  assert.equal(picks.length%2,1)
  assert.equal(picks.at(-1).to,m)
  assert.ok(events.every(({t},i)=>g.notes.some(n=>n.t===t)&&(!i||t>events[i-1].t)))
  for(const p of picks){
   assert.equal(events.filter(e=>e.phrase===p).length,p.need-1)
   assert.ok(p.need<=p.to-p.from)
   for(let n=p.from;n<p.to;n++){g.idx++;w.Partner52.hit(g,g.notes[n],g.notes[n].t)}
  }
  assert.equal(w.Partner52.win(g),true)
  assert.equal(g.duel.mine,picks.length)
  assert.equal(g.duel.crowd,100)
 }
})
test('Coop keeps controllers separate, accepts split strums and counts sync only once',()=>{
 const w=setup(),g=w.session=session('coop')
 const b=w.cfg.binding
 w.Partner52.arrange(g)
 g.time=.5
 w.Partner52.hit(g,g.notes[0],.5)
 w.kramerSecond(1)
 g.time+=.035
 w.kramerSecond(1|b[0])
 const p=g.p2
 assert.deepEqual([g.hits,p.hits,p.sync,p.last],[0,1,1,.5])
 w.kramerSecond(0);w.kramerSecond(b[0]);w.kramerSecond(0)
 assert.equal(p.hits,1)
 g.strum=false;g.time=.95;w.kramerSecond(b[1])
 assert.equal(p.hits,2)
 w.Partner52.clearKeys()
 assert.equal(p.keys.size,0)
 assert.equal(w.Partner52.win(g),false)
 p.hits=60;g.hits=60
 assert.equal(w.Partner52.win(g),true)
})
test('Memory answers preserve each motif and leave time to read every colour',()=>{
 const w=setup()
 for(let d=0;d<3;d++){
  const g=session('memory',d)
  w.Partner52.arrange(g)
  assert.ok(g.memory52.length>4)
  for(const a of g.memory52){
   const segment=g.notes.slice(a.at,a.at+3+d)
   assert.deepEqual([...segment.map(n=>n.l)],[...a.seq])
   assert.ok(segment[0].t>a.t+a.step*(3+d))
   assert.ok(segment.at(-1).t<g.to)
  }
  assert.ok(g.notes.every((n,i)=>!i||n.t>g.notes[i-1].t))
 }
})
test('World Tour requires both grade and objective, with playable fallbacks for charts without holds or accents',()=>{
 const w=setup()
 for(let i=0;i<8;i++){
  const g=session('world')
  g.notes=notes(12).map(({l,t})=>({l,t}));g.world52=i
  w.Face52.goal(g)
  assert.ok(g.target52.need>0&&g.target52.need<=g.notes.length)
  g[g.target52.key]=g.target52.need
  g.q=47+5*i
  assert.equal(w.Face52.win(g,true),false)
  g.q++
  assert.equal(w.Face52.win(g,true),true)
  g[g.target52.key]--
  assert.equal(w.Face52.win(g,true),false)
 }
})
test('Pogo progression, album medals and ghost cache stay separate and idempotent',()=>{
 const w=setup(),L=w.Legends52
 function end(n,q,kind='ghost'){
  const g=session(kind)
  if(kind==='radio')g.from=14
  Object.assign(g,{q,idx:n,hits:n,best:n,score:n*100,perfect:n})
  g.take52={version:JSON.stringify(['fixture',0,0,1,600]),id:g.song.id,from:g.from,to:g.to,who:'c42',ghost:kind==='ghost',total:120,mode:kind}
  L.complete(g,true);L.complete(g,true)
  return g
 }
 end(55,52)
 assert.equal(L.data.played,0)
 end(120,99,'radio')
 assert.equal(L.data.tracks.fixture,undefined)
 const g=end(120,96)
 assert.equal(L.data.played,2)
 assert.equal(L.data.tracks.fixture.plays,1)
 assert.equal(L.best(g).score,g.score)
 assert.equal(L.best({...g,diff:1}),undefined)
 assert.equal(L.mastery('c42'),2)
 assert.equal(L.tier(96),4)
 assert.equal(L.tier(97),5)
 assert.ok(!w.storage.get('riffline.mastery52').includes('photo'))
 L.advance(8,g);L.advance(8,g);L.advance(4,g)
 assert.equal(L.data.world,8)
 assert.equal(w.awards.filter(a=>a[0]==='world').length,1)
})
test('Weekly reset follows the local Monday across a change of month',()=>{
 const L=setup().Legends52
 const [sun,w1]=L.calendar(new Date(2025,7,31,23,59))
 const [mon,w2]=L.calendar(new Date(2025,8,1,0,1))
 assert.equal(mon-sun,1);assert.equal(mon,w2);assert.equal(w2-w1,7)
})
