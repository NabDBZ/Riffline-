'use strict'
const test=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs'),vm=require('node:vm')
let depth=0,ops=[]
const ctx=new Proxy({},{get(obj,k){
 if(k in obj)return obj[k]
 return (...args)=>{
  for(const n of args)if(typeof n==='number')assert.ok(Number.isFinite(n),k)
  if(k==='save')depth++
  if(k==='restore')assert.ok(--depth>=0)
  if(k==='arc'||k==='ellipse')assert.ok(args[2]>=0)
  if(k==='ellipse')assert.ok(args[3]>=0)
  if(k.startsWith('create'))return {addColorStop(){}}
  if(ops)ops.push([k,...args.filter(a=>typeof a==='number')])
 }
}})
function canvas(){return {width:800,height:400,getContext:()=>ctx}}
const reduced={matches:false}
const w={Image:class{},document:{createElement:canvas},Path2D:class{},matchMedia:()=>reduced}
w.window=w
vm.createContext(w)
const source=name=>fs.readFileSync('game/'+name+'.js','utf8')
for(const name of ['auditorium','fingerboards','show52'])vm.runInContext(source(name),w)
const {venues,frame,preview,celebrations,pets}=w.Show52
// Instrument the timing logic privately so these checks do not need WebGL.
vm.runInContext(source('scene').replace('window.Stage={init,',
 `window.Stage={act52,
  scene(s){cv={width:1140};return concertFrame52(s)},
  cue(combo,time=1,effects=1){
   const s={combo,time,duration:60,fx:effects}
   ignite(s,.1);cues52(s,.1)
   ptr=0;novaRim52(flow52)
   return {...flow52,tier,vertices:ptr/10}
  },init,`),w)
test('Short sets have their own three acts and the count-in stays at the opening',()=>{
 const excerpt={from52:84,to52:126,duration:260}
 for(const [time,value] of [[82,0],[84,0],[105,.5],[126,1],[128,1]]){
  assert.equal(w.Stage.act52({...excerpt,time}),value)
 }
 assert.equal(w.Stage.act52({duration:260,time:130}),.5)
})
test('Each world has a unique stage, crowd assignment and correctly paired fretboard',()=>{
 assert.equal(venues.length,12)
 assert.equal(new Set(venues.map(v=>v.name)).size,12)
 assert.equal(pets.length,4)
 assert.equal(celebrations.length,4)
 for(const v of [...venues,...pets,...celebrations])assert.ok(v.fr&&v.en)
 ops=null
 const rails=new Set()
 for(const v of venues){
  const board=w.Fingerboards.make(v.id+34)
  rails.add(board.rail)
  assert.equal(board.name,v.name)
  assert.deepEqual([board.sheet.width,board.sheet.height],[1536,2048])
  const r=frame(v.id,1.6,13,.25,.8,true,1280)
  assert.ok(r.redraw)
  assert.equal(r.hall.key,v.color)
  assert.ok(r.hall.guests.length)
  assert.equal(depth,0)
 }
 assert.equal(rails.size,12)
})
test('Every preview evolves and renders deterministically at the same song position',()=>{
 const target=canvas()
 w.Auditorium.atlas();w.Auditorium.dots() // populate the two lazy crowd caches
 for(const v of venues){
  ops=[];preview(target,v.id,.13)
  const start=ops
  assert.ok(start.length>50)
  ops=[];preview(target,v.id,.89)
  assert.notDeepEqual(ops,start,v.name)
  ops=[];preview(target,v.id,.13)
  assert.deepEqual(ops,start,v.name)
  assert.equal(depth,0)
 }
 ops=null
})
test('Cached stage repaints on scene, viewport or cue changes and honours reduced motion',()=>{
 assert.equal(frame(-1),null)
 const a=frame(1,1.6,12,.4,.7,true,1140)
 assert.ok(a.redraw)
 assert.equal(frame(1,1.6,12,.4,.7,true,1140).redraw,false)
 assert.ok(frame(1,1.7,12,.4,.7,true,1140).redraw)
 assert.ok(frame(1,1.7,12,.4,.7,false,1140).redraw)
 assert.equal(frame(1,1.7,17,.4,.9,false,1140).redraw,false)
 assert.ok(frame(1,1.7,17,.81,.9,false,1140).redraw)
 const b=frame(2,1.7,17,.81,.9,false,1140)
 assert.ok(b.redraw)
 assert.equal(a.surface,b.surface)
})
test('Flow thresholds, release, finale, reset and motion preference',()=>{
 const {cue,reset}=w.Stage
 reset()
 for(const [i,n] of [10,25,50,100,150,200,300].entries()){
  assert.equal(cue(n-1).chain,i)
  const step=cue(n)
  assert.equal(step.chain,i+1)
  assert.equal(step.walk>0,n>=50)
  assert.equal(step.zoom>0,n>=150)
  assert.equal(step.skin>0,n>=200)
  assert.equal(step.nova>0,n>=300)
 }
 const high=cue(301),miss=cue(0)
 assert.ok(miss.walk>0&&miss.walk<high.walk)
 assert.equal(miss.chain,0)
 assert.ok(cue(1,59).finale)
 reset()
 assert.equal(cue(0).walk,0)
 reduced.matches=true
 const still=cue(301)
 assert.ok(!still.move&&!still.zoom&&!still.walk&&!still.skin&&!still.nova)
 assert.equal(still.celebrate,1)
 reduced.matches=false
})
test('World Tour uses the venue renderer only on valid route stops',()=>{
 const render=w.Stage.scene
 w.Tour52={frame:(...args)=>args}
 for(let i=0;i<8;i++){
  const args=render({world52:i,show52:3,time:45,duration:90})
  assert.equal(args[0],i);assert.equal(args[3],.5);assert.equal(args[6],1140)
 }
 assert.equal(render({world52:9,show52:3}).hall.key,venues[3].color)
 assert.equal(render({cart:{},world52:1}),null)
 assert.equal(render({}),null)
 delete w.Tour52
})
test('Seventh HUD band and Nova rim agree across classic stages and FX levels',()=>{
 const nodes={battle:{dataset:{},classList:{toggle(){}}},heat32:{dataset:{}}}
 const world={mode:'arcade',$:id=>nodes[id],respond(){}}
 world.window=world
 vm.runInNewContext(source('hall'),world)
 const hall=w.Hall=world.Hall
 const game={combo:299,fx:1}
 assert.equal(hall.live(game,false),6)
 assert.match(nodes.heat32.innerHTML,/Eclipse → 300/)
 game.combo=300
 assert.equal(hall.live(game,false),7)
 assert.equal(nodes.heat32.innerHTML.match(/class="on"/g).length,7)
 assert.match(nodes.heat32.innerHTML,/Nova · 300/)
 game.fx=0;hall.live(game,false)
 assert.doesNotMatch(nodes.heat32.innerHTML,/undefined|--heat32/)
 const {cue,reset}=w.Stage
 reset();assert.equal(cue(299).vertices,0)
 const stages=[0,1,2].map(level=>{reset();return cue(300,40,level)})
 for(const s of stages){assert.equal(s.tier,7);assert.equal(s.chain,7)}
 assert.equal(stages[0].vertices,0)
 assert.ok(stages[2].vertices>stages[1].vertices&&stages[1].vertices>0)
 assert.ok(stages[2].density>stages[1].density)
 reduced.matches=true
 assert.equal(cue(300,40,2).vertices,0)
 reduced.matches=false
})

test('The main desk previews and applies all 12 shows, with a safe return to classic halls',()=>{
 const buttons=new Map()
 let frame,saved
 const song={id:'test',theme:'inferno',title:'Intro',style:'rock'}
 const press=(key,d=1)=>buttons.get(key)(d)
 const empty=()=>''
 const desk={
  mode:'control',page:'control',cfg:{house:5,audience:-1,fx:1,trackStyle:0,theme:0},run:null,
  read:()=>({}),save:(_,s)=>{saved={...s}},saveCfg:empty,Stage:{reset:empty,hit:empty,draw:s=>{frame=s},place47:empty},
  themeIds:['inferno'],themes:['Auto'],chosen:()=>song,Shop:{available:()=>true},
  stageReady:true,Partner52:{arrange:empty},Show52:w.Show52,Shelf:{group:empty},Arena:{concertView:empty},
  Career:{data:{look:{}}},performance:{now:()=>0},focus:0,wrap:(n,m)=>(n+m)%m,
  document:{body:{},querySelector:empty},clear:()=>buttons.clear(),shell:empty,title:empty,
  requestAnimationFrame:empty,cancelAnimationFrame:empty,$:()=>({}),dot:empty,
  choice:(label,_,fn)=>{buttons.set(label,fn);return ''},btn:(label,fn)=>{buttons.set(label,fn);return ''}
 }
 desk.window=desk
 vm.createContext(desk)
 for(const n of ['face52','hall'])vm.runInContext(source(n),desk)
 desk.Hall.open(empty)
 for(const v of venues){
  press('Showtime')
  assert.equal(frame.show52,v.id)
  assert.equal(frame.house,v.house)
  assert.equal(saved,undefined)
 }
 press('Appliquer')
 assert.ok(saved.global)
 assert.equal(saved.show,11)
 assert.equal(desk.cfg.house,5)
 desk.mode='arcade'
 const g={}
 desk.Face52.prep(g)
 assert.equal(g.show52,11)
 desk.Hall.open(empty)
 press('Salle')
 assert.equal(frame.show52,undefined)
 assert.equal(frame.house,5)
 assert.ok(saved.global) // preview until Apply
 press('Appliquer')
 assert.equal(saved.global,false)
 desk.Face52.prep(g)
 assert.equal(g.show52,-1)
 desk.Hall.open(empty)
 press('Showtime',-1)
 press('Tout en auto')
 press('Appliquer')
 assert.equal(saved.global,false)
 assert.equal(desk.cfg.house,-1)
 desk.mode='practice'
 desk.Hall.open(empty)
 assert.ok(!buttons.has('Showtime'))
 desk.mode='market'
 desk.Hall.open(empty,song,0)
 assert.ok(!buttons.has('Showtime'))
 assert.equal(frame.house,16)
})
