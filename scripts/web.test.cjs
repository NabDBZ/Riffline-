// SPDX-License-Identifier: MIT
'use strict'
const fs=require('node:fs')
const vm=require('node:vm')
const test=require('node:test')
const assert=require('node:assert/strict')
function world(prefs={}){
 const storage=new Map(),el={classList:{toggle(){},add(){}},style:{}}
 const w={
  URL,TextEncoder,TextDecoder,atob,btoa,performance,setTimeout,clearTimeout,console,
  cfg:{binding:[4096,8192,32768,16384,256,1,2],audio:0,...prefs},page:'home',cal:null,tutorialStep:0,session:null,
  read:(k,f)=>JSON.parse(storage.get(k)||'null')??f,localStorage:{setItem:(k,v)=>storage.set(k,v)},
  saveCfg(){},toast(){},home(){},addEventListener(){},navigator:{},
  clamp:(x,a,b)=>Math.max(a,Math.min(b,x)),wrap:(n,m)=>(n%m+m)%m,$:()=>el,
  Face52:{t:a=>a},Platform:{web:true},location:{origin:'https://example.org',pathname:'/',hash:''},
  Music:{play(){},pause(){},stop(){},time:()=>0},storage
 }
 w.window=w;vm.createContext(w)
 for(const name of ['keys','tube'])vm.runInContext(fs.readFileSync('game/'+name+'.js','utf8'),w)
 return w
}
const plain=x=>JSON.parse(JSON.stringify(x))
const take=(bpm,seconds,from=1,jitter=0)=>{
 const out=[],beat=60000/bpm;let k=0
 for(let t=from*1000;t<(from+seconds)*1000;t+=k%4===3?beat/2:beat,k++)out.push([Math.round(t+Math.sin(k*12.9898)*jitter),k%5,0])
 return out
}
test('Every keyboard layout is complete, unique and free of reserved keys',()=>{
 const {Keys}=world()
 for(const [,map] of Keys.presets)assert.ok(Keys.valid(map))
 for(const bad of [null,[],[['Escape']],Keys.presets[0][1].map(()=>['KeyA'])])assert.equal(Keys.valid(bad),false)
})
test('The default layout matches the desktop keys and a broken save falls back to it',()=>{
 for(const w of [world(),world({keys:[['KeyA']]})]){
  assert.deepEqual(['KeyA','KeyS','KeyD','KeyF','KeyG','Space','ArrowUp','ArrowDown','KeyU','KeyI','KeyV','KeyH','Semicolon','KeyZ'].map(w.Keys.slot),[0,1,2,3,4,5,5,6,7,8,9,10,14,-1])
 }
})
test('Rebinding a used key swaps the two actions and never leaves one empty',()=>{
 const w=world(),{Keys}=w
 assert.ok(Keys.assign(0,'KeyS'))
 assert.equal(Keys.slot('KeyS'),0);assert.equal(Keys.slot('KeyA'),1)
 assert.ok(Keys.assign(6,'Space'))
 assert.equal(Keys.slot('Space'),6);assert.equal(Keys.slot('ArrowUp'),5)
 assert.equal(Keys.assign(2,'Escape'),false)
 assert.ok(Keys.valid(plain(w.cfg.keys)));assert.ok(Keys.valid(plain(Keys.map())))
})
test('YouTube links are recognised and look-alike addresses are refused',()=>{
 const {Tube}=world(),id='abcDEF_-123'
 for(const s of [id,'https://www.youtube.com/watch?v='+id+'&t=4','youtu.be/'+id+'?si=x','https://m.youtube.com/shorts/'+id,'https://music.youtube.com/watch?v='+id,'https://www.youtube.com/embed/'+id])assert.equal(Tube.parse(s),id)
 for(const s of ['','hello','https://youtube.com.evil.test/watch?v='+id,'https://evil.test/?v='+id,'https://youtu.be/short','javascript:alert(1)'])assert.equal(Tube.parse(s),null)
})
test('A shared chart survives the round trip and damaged links are rejected',()=>{
 const {Tube}=world(),s={video:'abcDEF_-123',title:'Été <b>à</b> deux',duration:200,bpm:128,take:take(128,150)}
 s.take[3][2]=900
 const code=Tube.pack(plain(Tube.clean(s))),back=plain(Tube.unpack(code))
 assert.equal(back.title,s.title);assert.equal(back.take.length,s.take.length);assert.equal(back.take[3][2],900)
 back.take.forEach((n,i)=>{assert.ok(Math.abs(n[0]-s.take[i][0])<=5);assert.equal(n[1],s.take[i][1])})
 assert.ok(code.length<2500,String(code.length))
 for(const bad of [code.slice(0,-9),'AQ','%%%','x'.repeat(70000),null])assert.equal(Tube.unpack(bad),null)
})
test('Tempo comes from uneven taps and stays aligned to the end of a long video',()=>{
 const {Tube}=world()
 for(const bpm of [84,100,128,150,174]){
  const taps=take(bpm,40,1.3,14),g=Tube.tempo(taps.map(n=>n[0]/1000))
  assert.ok([.5,1,2].some(r=>Math.abs(g.bpm/bpm-r)<.0005),bpm+' → '+g.bpm)
 }
 assert.equal(Tube.tempo([1,2,3]),null)
})
test('Filling in a short take loops its bars on the beat without touching the original notes',()=>{
 const {Tube}=world(),first=[]
 for(let k=0;k<64;k++)first.push([1000+k*500+Math.round(Math.sin(k*7)*12),k%4,0])
 const more=plain(Tube.extend(first,240))
 assert.deepEqual(more.take.slice(0,first.length),first)
 assert.ok(more.take.at(-1)[0]>235000&&more.take.at(-1)[0]<238500)
 for(const [ms] of more.take.slice(first.length)){const x=(ms-1000)/500;assert.ok(Math.abs(x-Math.round(x))*500<20,String(ms))}
 more.take.forEach((n,i,a)=>i&&assert.ok(n[0]-a[i-1][0]>60))
})
test('Easier YouTube levels are smaller, spaced and limited to their colours',()=>{
 const {Tube}=world(),s=plain(Tube.clean({video:'abcDEF_-123',title:'x',duration:120,bpm:120,take:Array.from({length:400},(_,i)=>[1000+i*250,i%5,i%9?0:240])}))
 const sizes=[0,1,2].map(level=>{
  const notes=plain(Tube.chart(s,level))
  notes.forEach((n,i)=>{assert.ok(n.l>=0&&n.l<3+level);if(i)assert.ok(n.t-notes[i-1].t>=[.46,.24,.09][level]-1e-9)})
  return notes.length
 })
 assert.ok(sizes[0]<sizes[1]&&sizes[1]<=sizes[2]&&sizes[2]===400,String(sizes))
})
