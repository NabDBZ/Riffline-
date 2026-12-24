'use strict'
const test=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const vm=require('node:vm')

// Drive the same menu callbacks, checkpoint and battle events as the app.
// No profile, browser, network, music or controller is needed.
function game(){
 const noop=()=>'',names=Array.from({length:20},(_,i)=>'Item '+i)
 const tracks=[0,1,2].map(i=>({id:'id'+i,title:'Track '+i,artist:'Artist '+i,bpm:120,duration:120}))
 const w={window:null,session:null,run:null,mode:'arena',page:'',focus:0,actions:[],cfg:{diff:1,role:0,strum:true},selected:0,toastTimer:0,clearTimeout:noop,
  roleIds:['lead'],roles:['Lead'],levels:['Easy','Medium','Hard'],Shelf:{owned:()=>true,trackInfo:noop},Hall:{halls:['Test'],plan:()=>({house:0})},Audition:{tag:noop},RivalMotion:{poster:noop},
  Music:{catalog:tracks,time:()=>0,silence:noop,stop:noop},Career:{data:{collection:[],look:{paint:0},records:{}},store:noop,hero:noop,ribbon:noop,earn:noop,pedals:['drive','echo','width']},
  Alerts:{send:noop},Shop:{payout:noop},Avatar:{colors:['#fff'],options:{gear:names,axe:names},draw:noop,instrument:noop},
  launch:s=>w.song=s,songs:()=>tracks,cover:noop,fmt:noop,safe:String,num:String,grade:()=>100,recap:noop,title:(a,b)=>a+' '+b,wrap:(i,n)=>(i+n)%n,icon:noop,
  $:()=>({dataset:{}}),read:()=>null,save:(k,value)=>w.saved=structuredClone(value),
  clear:(p,back)=>{w.page=p;w.back=back;w.actions=[]},shell:(s,at=0)=>{w.html=s;w.focus=at},
  btn:(s,f)=>{w.actions.push(f);return s},choice:noop}
 w.window=w
 vm.createContext(w)
 for(const f of ['rivals','deck','fight','enemies','giants','road40','arena'])vm.runInContext(fs.readFileSync('game/'+f+'.js','utf8'),w)
 return w
}
function fixture(w,r){
 const notes=Array.from({length:320},(_,i)=>({t:.5+i*.5,l:i%3,hold:0,tap:false,accent:i%4===0}))
 const fight=w.Fight.begin(r,notes,r.active,{bpm:120,role:0,chords:true})
 return {notes,fight,idx:0,score:0,combo:0,best:0,diff:1,travel:2,song:w.song||w.songs()[0]}
}
function hit(w,g,perfect=true){
 const n=g.notes[g.idx++]
 g.combo++;g.best=g.combo
 w.Fight.judge(g.fight,g,n,'hit',perfect,()=>{})
 if(n.hold)w.Fight.hold(g.fight,true,()=>{})
}
test('The hub has one campaign and a bilingual guide with all eight paired relics',()=>{
 const w=game()
 w.Arena.hub()
 assert.equal(w.actions.length,4)
 assert.doesNotMatch(w.html,/Mort subite|Ancienne survie/)
 for(const k of ['Survie 2.0','Duel libre','Boss Rush','Défi du jour'])assert.ok(w.html.includes(k))
 w.actions[0]()
 w.actions[0]()
 w.actions[1]()
 for(const k of w.Fight.relics52){
  const [name,info]=w.Fight.relics[k]
  assert.ok(w.html.includes(name)&&w.html.includes(info)&&w.Fight.tr[name]&&w.Fight.tr[info])
 }
 w.back()
 assert.ok(w.html.includes('Le combat'))
})
for(const [kind,total] of [['saga',10],['rush',5]])test(kind+' completes with three local tracks, rerolls and restored checkpoints',()=>{
 const w=game(),{Arena,Fight}=w
 Arena.setup(kind)
 w.actions.at(-1)()
 const offered=new Set()
 for(let i=0;i<total;i++){
  assert.equal(w.page,'arenaRoad')
  const r=Arena.state()
  assert.equal(r.at,i)
  r.items.forEach(k=>offered.add(k)) // chest and mystery cache may grant one directly
  assert.ok(r.picks.length>0)
  if(i)assert.notEqual(r.picks[0],r.played.at(-1))
  w.actions[0]()
  const g=fixture(w,r)
  while(g.idx<g.notes.length)hit(w,g)
  assert.ok(g.fight.ko&&g.fight.hp>0)
  Arena.result(g)
  assert.equal(w.page,'arenaResult')
  if(i===total-1){assert.equal(w.saved,null);assert.equal(r.played.length,total);break}
  const initial=Array.from(w.saved.loot)
  Arena.hub()
  w.actions[0]()
  assert.equal(w.page,'arenaLoot')
  assert.deepEqual(Array.from(Arena.state().loot),initial)
  initial.forEach(k=>offered.add(k))
  if(i<2){
   w.actions.at(-1)()
   assert.equal(Arena.state().redraws,i+1)
   assert.ok(Arena.state().loot.every(k=>!initial.includes(k)))
   Arena.state().loot.forEach(k=>offered.add(k))
  }
  w.actions[1]()
  assert.equal(w.page,'arenaDraft')
  Arena.hub();Arena.resume()
  assert.equal(w.page,'arenaDraft')
  w.actions[0]()
  if(w.page==='arenaHand')w.back()
  assert.equal(w.page,'arenaMap')
  const nodes=Array.from(w.saved.nodes)
  Arena.hub();Arena.resume()
  assert.deepEqual(Array.from(Arena.state().nodes),nodes)
  w.actions[i%3]()
  if(w.page==='arenaShop')w.actions.at(-1)()
  else w.actions[0]()
 }
 if(kind==='saga')assert.ok(Fight.relics52.every(k=>offered.has(k)))
})
test('Relics heal and charge on their actual triggers, and time distortion expires',()=>{
 const w=game(),{Fight}=w,r=Fight.start('duel',{diff:1},0,1)
 r.hp=20;r.items=['fang52','sun52','time52','vine52']
 const g=fixture(w,r),b=g.fight
 for(let i=0;i<5;i++)hit(w,g)
 assert.equal(b.hp,20);assert.equal(b.distortEnd,-1)
 hit(w,g)
 assert.equal(b.hp,23);assert.equal(b.distortEnd,g.notes[5].t+5)
 b.charge=0;Fight.hold(b,true,()=>{})
 assert.equal(b.hp,26);assert.equal(b.charge,18)
 assert.equal(b.secrets.length,2)
 const before=b.enemy;hit(w,g,false)
 assert.ok(Math.abs(before-b.enemy-1.25*1.05)<1e-6)
 for(let j=0;j<10;j++)hit(w,g,false)
 assert.ok(g.notes[g.idx].t>b.distortEnd)
 const after=b.enemy;hit(w,g,false)
 assert.ok(Math.abs(after-b.enemy-1.05)<1e-6)
})
test('A ghost save is once per section, gains charge, and cannot repeat a nuclear strike',()=>{
 const w=game(),{Fight}=w,r=Fight.start('duel',{diff:1},0,1)
 r.items=['string52','core52','cursed52']
 const g=fixture(w,r),b=g.fight
 b.cues52=[0,1.5];g.combo=99
 hit(w,g,false)
 assert.ok(Math.abs(b.max-b.enemy-4-.12*b.max)<1e-6)
 const hp=b.enemy,charge=b.charge,n=g.notes[g.idx++]
 assert.ok(Fight.rescueNote(b,n))
 Fight.judge(b,g,n,'hit',false,()=>{})
 assert.equal(b.enemy,hp);assert.equal(b.charge,charge+20)
 assert.equal(Fight.rescueNote(b,n),false)
 assert.ok(Fight.rescueNote(b,g.notes[g.idx]))
})
test('Pogo revival is spent once per committed tour, with two shields from Cursed Tape',()=>{
 const w=game(),{Fight}=w,r=Fight.start('saga',{diff:1},0,2)
 r.items=['pogo52','cursed52'];r.hp=.5
 const g=fixture(w,r),b=g.fight
 const fail=()=>Fight.judge(b,g,null,'extra',false,()=>{})
 fail()
 assert.equal(b.hp,32);assert.ok(b.pogoSaved);assert.equal(b.shield,2)
 assert.ok(!fixture(w,r).fight.pogoSaved)
 fail();fail();fail()
 assert.ok(Math.abs(32-b.hp-b.miss*.7*2)<1e-6)
 r.pogoSaved=b.pogoSaved
 assert.ok(fixture(w,r).fight.pogoSaved)
 assert.equal(Fight.itemInfo(r,'pogo52'),'Épuisé')
})
