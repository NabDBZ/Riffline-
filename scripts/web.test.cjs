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
  Face52:{t:a=>a},Platform:{web:true,video:true,link:x=>'https://example.org/#'+x},imports:[],roleIds:['lead','rhythm','bass'],save(){},document:{addEventListener(){}},location:{origin:'https://example.org',pathname:'/',hash:''},
  Music:{play(){},pause(){},stop(){},time:()=>0},storage
 }
 w.window=w;vm.createContext(w)
 for(const name of ['keys','take','tube','addsong'])vm.runInContext(fs.readFileSync('game/'+name+'.js','utf8'),w)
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
 const {Take}=world()
 for(const bpm of [84,100,128,150,174]){
  const taps=take(bpm,40,1.3,14),g=Take.tempo(taps.map(n=>n[0]/1000))
  assert.ok([.5,1,2].some(r=>Math.abs(g.bpm/bpm-r)<.0005),bpm+' → '+g.bpm)
 }
 assert.equal(Take.tempo([1,2,3]),null)
})
test('Filling in a short take loops its bars on the beat without touching the original notes',()=>{
 const {Take}=world(),first=[]
 for(let k=0;k<64;k++)first.push([1000+k*500+Math.round(Math.sin(k*7)*12),k%4,0])
 const more=plain(Take.extend(first,240))
 assert.deepEqual(more.take.slice(0,first.length),first)
 assert.ok(more.take.at(-1)[0]>235000&&more.take.at(-1)[0]<238500)
 for(const [ms] of more.take.slice(first.length)){const x=(ms-1000)/500;assert.ok(Math.abs(x-Math.round(x))*500<20,String(ms))}
 more.take.forEach((n,i,a)=>i&&assert.ok(n[0]-a[i-1][0]>60))
})
test('Easier YouTube levels are smaller, spaced and limited to their colours',()=>{
 const {Tube,Take}=world(),s=plain(Tube.clean({video:'abcDEF_-123',title:'x',duration:120,bpm:120,take:Array.from({length:400},(_,i)=>[1000+i*250,i%5,i%9?0:240])}))
 const sizes=[0,1,2].map(level=>{
  const notes=plain(Take.chart(s,level))
  notes.forEach((n,i)=>{assert.ok(n.l>=0&&n.l<3+level);if(i)assert.ok(n.t-notes[i-1].t>=[.46,.24,.09][level]-1e-9)})
  return notes.length
 })
 assert.ok(sizes[0]<sizes[1]&&sizes[1]<=sizes[2]&&sizes[2]===400,String(sizes))
})
// A repeatable stand-in for a recording's attacks.
const attacks=(seed,n)=>{let x=seed,at=400;return Array.from({length:n},()=>{x=(x*16807)%2147483647;at+=110+x%420;return at})}
test('Taps move to the attack they were aimed at, in order and never twice',()=>{
 const {Take}=world(),onsets=[1000,1500,1560,2000,3000]
 assert.deepEqual(plain(Take.tidy([[1030,0,0],[1490,1,400],[1540,2,0],[2100,3,0],[2960,4,0]],onsets)),[[1000,0,0],[1500,1,400],[1560,2,0],[2100,3,0],[3000,4,0]])
 // Wireless headphones: every tap 160 ms late, plus a human wobble.
 const song=attacks(23,200),late=plain(Take.tidy(song.filter((_,i)=>i%3===0).map((v,i)=>[v+160+Math.round(Math.sin(i*5)*18),i%5,0]),song))
 assert.ok(late.filter(([ms],i)=>ms===song[i*3]).length>late.length*.95)
})
test('Notes shared for a file survive the link and refuse damage',()=>{
 const {AddSong}=world(),marks=attacks(7,64).map((v,i)=>[v,i%5]),p={bpm:123.4,duration:201.3,title:'Été <i>sans</i> son',marks,take:take(120,150)}
 const code=AddSong.pack(p),back=plain(AddSong.unpack(code))
 assert.equal(back.title,p.title);assert.equal(back.bpm,p.bpm);assert.equal(back.take.length,p.take.length)
 back.marks.forEach((m,i)=>assert.ok(Math.abs(m[0]-marks[i][0])<=5&&m[1]===marks[i][1]))
 for(const bad of [code.slice(0,-20),'Ag','x'.repeat(70000),'',null])assert.equal(AddSong.unpack(bad),null)
})
test('Shared notes line up with another copy of the song, and only with that song',()=>{
 const {AddSong}=world(),tune=seed=>attacks(seed,600).map((v,i,a)=>[v,(a[i]*7+(i*i>>2))%5]),song=tune(11),marks=song.filter((_,i)=>i%9===4).slice(0,64)
 for(const shift of [0,-48,26,740]){
  // Another encoder: shifted, slightly uneven, one attack in twelve missing.
  const copy=song.filter((_,i)=>i%12).map(([v,l],i)=>[v+shift+Math.round(Math.sin(i*3)*8),i%15?l:(l+1)%5]),m=AddSong.match(marks,copy)
  assert.ok(m.same&&Math.abs(m.shift-shift)<=12,JSON.stringify([shift,m]))
 }
 for(const seed of [5,99,4242])assert.equal(AddSong.match(marks,tune(seed)).same,false)
 // The same drum machine under another melody.
 assert.equal(AddSong.match(marks,song.map(([v],i)=>[v,(i*3+(i>>2))%5])).same,false)
})
test('Instrument files are recognised by name and fill the right parts',()=>{
 const {AddSong}=world()
 const names={'Song - Lead Guitar.wav':'guitar','gtr.wav':'guitar','Rhythm Guitar.flac':'rhythm','Drums.wav':'drums','Batterie.wav':'drums','bass.mp3':'bass','Basse.wav':'bass','Vocals.wav':'other','Song (full mix).wav':'mix','Song_master.wav':'mix','piano.wav':'other'}
 for(const [name,kind] of Object.entries(names))assert.equal(AddSong.guess(name),kind,name)
 assert.deepEqual(plain(AddSong.roleFiles([{file:'d',kind:'drums'},{file:'g',kind:'guitar'},{file:'v',kind:'other'}])),{lead:'g',rhythm:'d'})
})
test('A part is found under its mix with its delay and level, and a stranger is refused',()=>{
 const {AddSong}=world(),rate=44100,n=rate*6
 const voice=(f,every,seed)=>{let x=seed;return Float32Array.from({length:n},(_,i)=>{x=(x*16807)%2147483647;const b=(i/rate)%every;return Math.exp(-6*b)*(Math.sin(6.2832*f*(1+.002*Math.floor(i/rate/every))*i/rate)*.5+(x/2147483647-.5)*.12)})}
 const guitar=voice(330,.5,3),drums=voice(90,.37,17),other=voice(523,.41,29)
 const mix=Float32Array.from({length:n},(_,i)=>.6*(guitar[i-500]||0)+.5*drums[i]),found=AddSong.align(mix,guitar,rate)
 assert.equal(found.lag,500);assert.ok(Math.abs(found.gain-.6)<.05&&found.match>.3,JSON.stringify(found))
 assert.ok(AddSong.align(mix,other,rate).match<.15)
 assert.equal(AddSong.align(mix,new Float32Array(n),rate).match,0)
})
