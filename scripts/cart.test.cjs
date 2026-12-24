'use strict'
const test=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const vm=require('node:vm')
const world={setTimeout,atob}
world.window=world
vm.createContext(world)
for(const name of ['cart-models','cart','cart-worlds','cart-audio','encore'])vm.runInContext(fs.readFileSync('game/'+name+'.js','utf8'),world)
const {Cart,CartAudio,CartWorlds,Encore}=world
test('Ten performers, six costumes each, keeping every earlier key intact',()=>{
 const actors=Array.from({length:46},(_,i)=>({key:'c'+i,name:'original '+i}))
 Encore.extend(actors)
 const old=actors.slice()
 Cart.extend(actors,Encore.table)
 assert.equal(old.length,157)
 assert.deepEqual(actors.slice(0,old.length),old)
 const dresses=actors.slice(old.length)
 assert.equal(dresses.filter(a=>a.cost===0).length,20)
 assert.equal(new Set(dresses.map(a=>a.name)).size,60)
 for(const id of Cart.ids){
  const v=Encore.table[id]
  assert.equal(actors[id].key,'c'+id)
  assert.equal(v.cart,(id-157)%10)
  assert.equal(v.look,Math.floor((id-157)/10))
  assert.ok(v.axe>=55&&v.axe<=60)
  const parts=Cart.bake(v)
  assert.ok(parts.find(p=>p.bone==='head'))
  for(const p of parts){
   assert.ok(p.data.length&&p.data.length%30===0)
   assert.ok(p.data.every(Number.isFinite))
  }
 }
})
test('Layered scenery and audience render on all five stages in motion and reduced motion',()=>{
 let n=0
 const ctx={fillRect(){n++},drawImage(){n++},clearRect(){}}
 world.document={createElement:()=>({getContext:()=>ctx})}
 assert.equal(CartWorlds.worlds.length,5)
 const scenes=new Set()
 for(let id=0;id<5;id++)for(const low of [true,false]){
  n=0
  const [art,fans]=CartWorlds.frame(id,384,19.2,.91,72,low,.019)
  assert.equal(art.height,216)
  assert.equal(fans.width,384)
  assert.notEqual(art,fans)
  assert.ok(n>500)
  scenes.add(art)
 }
 assert.equal(scenes.size,5)
})
const ctx={createBuffer(numberOfChannels,length,sampleRate){
 const a=Array.from({length:numberOfChannels},()=>new Float32Array(length))
 return {length,numberOfChannels,sampleRate,duration:length/sampleRate,getChannelData:i=>a[i]}
}}
test('Cartridge audio preserves source, duration and pitch timing, even across sample rates',async()=>{
 for(const rate of [22050,44100,48000]){
  const buf=ctx.createBuffer(2,Math.round(rate*.74),rate)
  const left=buf.getChannelData(0)
  for(let i=0;i<left.length;i++)left[i]=.7*Math.sin(2*Math.PI*220*i/rate)
  const original=left.slice()
  assert.equal(await CartAudio.render(ctx,buf,3),buf)
  for(const index of [0,1,2]){
   const base=await CartAudio.render(ctx,buf,index)
   const voiced=await CartAudio.render(ctx,buf,index,[{pitch:57,t:.275,hold:.13,clarity:.88}])
   const clip=await CartAudio.render(ctx,buf,index,[],.1,.25)
   assert.equal(clip.length,Math.round(.25*clip.sampleRate))
   assert.equal(voiced.numberOfChannels,index===2?1:2)
   assert.equal(voiced.sampleRate,CartAudio.banks[index].hz)
   assert.equal(voiced.length,Math.round(buf.duration*voiced.sampleRate))
   const first=voiced.getChannelData(0).findIndex((v,i)=>v!==base.getChannelData(0)[i])
   assert.ok(Math.abs(first/voiced.sampleRate-.275)<.002)
   for(let c=0;c<voiced.numberOfChannels;c++)assert.ok(voiced.getChannelData(c).every(v=>Number.isFinite(v)&&Math.abs(v)<=1))
   assert.deepEqual(left,original)
  }
 }
})
test('Silence remains silent, superseded previews can be cancelled',async()=>{
 const silence=ctx.createBuffer(1,240000,22050)
 for(let index=0;index<3;index++){
  const out=await CartAudio.render(ctx,silence,index,[{t:.1,pitch:67,clarity:.94}])
  assert.ok(out.getChannelData(0).every(v=>v===0))
 }
 assert.equal(await CartAudio.render(ctx,silence,0,[],0,12,()=>false),null)
})
test('Retro render keeps the audience below the performer and honours reduced motion',()=>{
 const layers=[]
 world.document={createElement:()=>{
  const log=[]
  const ctx={
   fillRect(x,y,w,h){log.push([x,y,w,h])},
   clearRect(){log.length=0},
   drawImage(image,x,y,w,h){log.push([x,y,w,h])}
  }
  const canvas={log,getContext:()=>ctx}
  layers.push(canvas)
  return canvas
 }}
 for(let id=0;id<5;id++){
  const [bg,fans]=CartWorlds.frame(id,304,4.5,.85,50,false,.02,.97)
  const movement=JSON.stringify(fans.log)
  assert.ok(bg.log.length>0)
  assert.ok(fans.log.length>40)
  CartWorlds.frame(id,304,5,.92,60,false,-.02,0)
  assert.notEqual(JSON.stringify(fans.log),movement)
  CartWorlds.frame(id,304,5,.92,60,true,.02,1)
  const rest=JSON.stringify(fans.log)
  CartWorlds.frame(id,304,50,.4,21,true,-.02,0)
  assert.equal(JSON.stringify(fans.log),rest)
  assert.ok(CartWorlds.floorY<CartWorlds.previewHeight*.6)
  assert.ok(fans.log.every(([x,y])=>y>CartWorlds.floorY-1))
 }
})
