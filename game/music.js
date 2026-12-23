// Riffline — synth, chart analysis and sample-clock transport. No network requests.
;(() => {
'use strict'
const TAU=2*Math.PI, clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x))
const ctx=new AudioContext({latencyHint:'interactive'}), master=ctx.createGain()
master.gain.value=.8; master.connect(ctx.destination)
const yieldUI=()=>new Promise(resolve=>setTimeout(resolve,0))
let src=null, epoch=0, cursor=0, generation=0
function time(){return src?(ctx.currentTime-epoch)*src.rate:cursor}
function pause(){
  closePart()
  generation++
  cursor=time()
  if(src){
    const {node,g}=src
    src=null
    g.gain.cancelScheduledValues(ctx.currentTime)
    g.gain.setTargetAtTime(0,ctx.currentTime,.004)
    node.stop(ctx.currentTime+.025)
  }
  return cursor
}
function stop(){pause();cursor=0}
async function play(song,offset=0,rate=1){
  if(!song?.buffer)throw Error('Piste audio manquante.')
  stop()
  const ticket=generation
  await ctx.resume()
  if(ticket!==generation)return
  const node=ctx.createBufferSource(),g=ctx.createGain()
  node.buffer=song.buffer
  rate=clamp(rate,.5,1.5);node.playbackRate.value=rate
  routeAudio(node,g,song);mountPedals(node,g,song,rate);g.connect(master)
  const now=ctx.currentTime
  epoch=now-offset/rate
  const at=Math.max(now,epoch)
  g.gain.setValueAtTime(0,at)
  g.gain.linearRampToValueAtTime(.92,at+.005)
  src={node,g,rate}
  node.onended=()=>{node.disconnect();g.disconnect();node.onended=null}
  node.start(at,clamp(offset,0,song.duration))
  addPart(song,g,at,clamp(offset,0,song.duration),rate)
}
function volume(v){master.gain.setTargetAtTime(clamp(Number(v)||0),ctx.currentTime,.02)}
function sfx(name){
  if(name!=='count')return
  if(master.gain.value<.0001)return
  if(ctx.state!=='running')ctx.resume().catch(()=>{})
  const t=ctx.currentTime
  const tone=(freq,to,len,level,type='sine',offset=0)=>{
    const at=t+offset,o=ctx.createOscillator(),g=ctx.createGain()
    o.type=type;o.frequency.setValueAtTime(freq,at);o.frequency.exponentialRampToValueAtTime(to,at+len)
    g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(level,at+.003)
    g.gain.exponentialRampToValueAtTime(.00001,at+len)
    o.connect(g);g.connect(master);o.start(at);o.stop(at+len+.005)
  }
  tone(635,360,.052,.082,'triangle')
}
const catalog=[
 {id:'cinder',title:'Chrome en feu',artist:'Les Brasiers',style:'Hard rock',theme:'inferno',bpm:128},
 {id:'pulse',title:'Haute tension',artist:'Zone Franche',style:'Punk',theme:'volt',bpm:168},
 {id:'night',title:'Minuit laser',artist:'Nuit Chromée',style:'Synth rock',theme:'neon',bpm:112}
]
const scores=[
 // Sixteenth-note coordinates, then scale degrees per phrase.
 {root:40,scale:[0,3,5,7,10],parts:[0,1,1,2,3,4,2,3],
  chords:[[0,0,3,5],[0,3,5,0],[8,10,0,0],[0,8,3,10],[5,3,0,0]],
  rhythms:[[0,3,6,8,11,14],[0,2,4,6,8,11,12,14],[0,4,7,10,12],[0,3,6,8,12,14],[0,2,3,8,10,11]],
  melody:[[0,3,6,8,10,12,14],[0,4,6,9,12,14],[0,2,4,6,8,12,15],[0,3,4,7,8,11,12,14],[0,3,8,11,14]],
  riffs:[[0,0,2,0,4,3,2],[0,2,3,2,0,-1],[2,3,4,5,4,3,4],[5,4,3,4,5,7,6,5],[3,2,1,0,-1]],
  kicks:[0,3,6,8,10],base:[0,3,6,8,10,12,14]},
 {root:45,scale:[0,2,4,7,9],parts:[0,1,1,2,3,4,1,2,3,3],
  chords:[[0,7,5,0],[0,5,0,7],[9,5,0,7],[0,7,9,5],[5,7,0,0]],
  rhythms:[[0,2,4,6,8,10,12,14],[0,2,4,6,8,10,12,14],[0,4,6,10,12,14],[0,2,4,7,8,10,12,14],[0,4,8,12]],
  melody:[[0,2,4,6,8,12,14],[0,4,6,8,10,12],[0,2,6,8,10,12,14],[0,2,4,6,8,11,12,14],[0,4,8,10,14]],
  riffs:[[0,1,2,3,2,1,2],[2,1,0,1,0,-2],[0,2,3,3,4,5,6],[5,5,3,4,5,4,3,2],[3,2,1,0,1]],
  kicks:[0,2,6,8,10,14],base:[0,2,4,6,8,10,12,14]},
 {root:42,scale:[0,3,5,7,10],parts:[0,1,2,3,4,1,2,3],
  chords:[[0,8,3,10],[0,3,8,10],[5,8,3,10],[0,8,10,5],[8,5,0,10]],
  rhythms:[[0,3,6,10,14],[0,2,6,8,10,14],[0,4,7,10,12,14],[0,3,6,8,10,12,14],[0,6,8,14]],
  melody:[[0,2,4,6,8,10,12,14],[0,3,6,8,11,14],[0,2,4,6,8,10,12,14],[0,3,6,7,8,11,12,14],[0,6,8,10,14]],
  riffs:[[0,3,5,3,0,3,5,6],[3,1,0,1,3,2],[0,1,3,5,6,5,4,3],[5,4,3,4,3,2,0,1],[0,2,3,5,3]],
  kicks:[0,4,8,12],base:[0,2,3,6,8,10,11,14]}
]

// Five four-bar phrases per composition. The first character of each pair
// gives its sixteenth-note position in hex, the second its scale degree.
// Rests and ornaments live in the score; chart and synth share the same clock.
function songbook(id,title,artist,style,theme,bpm,root,scale,form,swing,chords,lead,rhythm,bass,kick){
  const rows=text=>text.split('|').map(line=>line.split(' ').map(p=>[parseInt(p[0],16),Number(p[1])]))
  const melody=rows(lead),comp=rows(rhythm),bottom=rows(bass)
  scores.push({root,scale,parts:[...form].map(Number),swing,chords,
    melody:melody.map(line=>line.map(p=>p[0])),riffs:melody.map(line=>line.map(p=>p[1])),
    rhythms:comp.map(line=>line.map(p=>p[0])),shapes:comp.map(line=>line.map(p=>p[1])),
    bottom,kicks:[...kick].map(k=>parseInt(k,16))})
  catalog.push({id,title,artist,style,theme,bpm})
}
songbook('dune','Sable et cuivre','Les Dromadaires','Blues du désert','inferno',104,40,[0,1,4,7,10],'0112343',.09,
 [[0,0,1,0],[0,5,1,0],[1,5,8,7],[0,1,5,0],[8,5,1,0]],
 '00 21 32 63 92 b1 c0|03 42 61 70 82 b3 c4 e3|01 22 43 54 75 a4 b3 d2|05 24 33 62 83 a4 b5 c7 e5|03 71 80 e1',
 '00 31 60 a1 d0|00 21 50 71 80 a2 c0 e1|00 30 51 62 82 b1 c0|00 31 60 72 80 a1 d0 f1|00 81 e0',
 '00 30 62 80 c3|00 33 50 72 80 a3 d2|00 22 43 70 80 b2 c3 e4|00 23 32 60 84 a2 b3 d0|00 82 c0','0368ad')
songbook('velours','Après la pluie','Studio Bleu','Soul électrique','neon',88,43,[0,2,3,7,10],'012343',.23,
 [[0,5,3,7],[0,3,8,7],[5,7,8,10],[3,8,5,7],[8,3,5,7]],
 '00 43 62 93 c1|02 34 45 74 93 b2 c0 e1|02 33 55 66 85 b4 d3 f4|05 27 36 45 74 83 b2 d3|00 62 83',
 '00 31 70 a2 c0|00 31 50 72 90 b1 e2|00 21 51 60 82 b1 d0|00 32 51 70 81 b2 c0 f1|00 71 a0',
 '00 32 60 84 c2|00 23 41 62 70 83 b0 e2|00 31 52 73 84 b3 e2|00 22 34 53 70 81 a2 c3 e1|00 72 c0','0378b')
songbook('orage','Foudre blanche','Périphérique','Drum & bass','volt',174,41,[0,3,5,7,10],'01123413233',0,
 [[0,0,8,7],[0,8,3,10],[5,8,7,10],[0,3,8,10],[8,7,5,3]],
 '00 42 63 84 c2 e3|03 20 42 63 94 b5 c3 e2|02 33 44 65 84 a5 c6 e7|05 23 44 65 87 a6 b5 c3 e4|04 82 c0',
 '00 51 80 a2 c0|00 21 40 61 80 b2 c1 e0|00 32 41 62 80 a1 c2 e0|00 21 40 62 81 a0 c1 e2|00 81 c0',
 '00 60 82 a4 e2|00 22 60 84 a0 c2 e1|00 21 42 63 80 a2 c3 e4|00 24 42 60 84 a3 c2 e3|00 82','036a')
songbook('marais','Le dernier bac','Quai des Saules','Blues électrique','inferno',96,45,[0,3,5,6,7],'012342',.36,
 [[0,0,0,0],[5,5,0,0],[7,5,0,7],[0,0,0,0],[5,5,0,0]],
 '00 22 33 44 82 a1 c0|02 34 55 64 93 a2 d0|04 25 36 54 73 82 a1 c0 e2|05 26 47 64 85 96 b5 c4 e2|02 64 81 c0',
 '00 21 40 62 80 a1 c0 e2|00 21 40 62 80 a1 c2 d1 e0|00 42 61 80 b2 c0 e1|00 21 40 62 80 a1 c2 e1|00 42 80 c1',
 '00 21 42 63 84 a3 c2 e1|00 22 43 64 83 a2 c1 e2|00 22 44 63 82 a1 c0 e2|00 21 42 63 84 a3 c2 e1|00 42 83 c2','068e')
songbook('boreal','Ligne polaire','Latitude 66','Post-rock','frost',98,38,[0,2,4,7,9],'01423143',0,
 [[0,7,9,5],[0,5,9,7],[5,9,7,7],[0,7,5,9],[9,5,0,7]],
 '03 85 c7|00 23 45 74 83 b1 c2|02 43 65 76 87 a6 c5 e4|05 26 47 85 94 b3 c5 e7|04 83',
 '00 81|00 41 62 81 a0 c2 e1|00 32 40 62 80 a1 c0 d1 e2|00 21 42 60 81 a2 c0 e1|00 82',
 '00 82|00 42 63 80 c4 e2|00 21 42 64 80 a1 c2 e4|00 24 43 62 80 a2 c4 e3|00 83','048ab')
songbook('braise','Quartier libre','Place Rouge','Ska punk','inferno',150,43,[0,2,4,7,9],'0112324133',.06,
 [[0,5,7,0],[0,7,5,7],[9,5,7,7],[0,5,9,7],[5,0,7,7]],
 '00 42 63 84 c3|02 23 44 65 83 b2 c1 e0|03 24 45 66 84 a3 c2 e3|05 23 42 60 83 a4 c5 e7|00 83 c2',
 '00 21 61 a1 e1|21 31 61 72 a1 b1 e1 f2|00 21 60 71 a0 c2 e0|00 21 40 61 82 a1 c0 e1|21 61 a1 e1',
 '00 42 83 c2|00 22 43 62 80 a1 c2 e3|00 21 42 63 84 a2 c0 e1|00 22 43 64 80 a3 c2 e4|00 43 82 c1','048ac')
songbook('disco','Boule à facettes','Club Mirador','Disco funk','neon',122,40,[0,2,3,7,10],'01123423',.1,
 [[0,0,5,7],[0,3,5,7],[8,7,5,10],[3,5,0,7],[8,3,5,7]],
 '03 44 65 93 c2|00 32 43 74 85 a4 b3 d2|02 33 45 66 87 b5 c4 e3|05 24 43 62 73 85 b4 d2 e3|03 81 c0',
 '00 31 60 72 b1 e0|00 21 31 52 60 81 b2 c0 e1|00 32 41 60 82 a1 c0 f2|00 21 32 50 71 80 a2 b1 d0 e2|00 62 80 e1',
 '00 24 40 64 80 a4 c0 e4|00 24 43 54 70 82 a4 c3 e4|00 32 44 63 84 a0 c2 e3|00 24 30 52 64 80 a3 b4 c0 e4|00 34 80 c2','048c')
songbook('acier','Mâchoires d’acier','Les Forges','Metal progressif','volt',142,38,[0,1,3,5,7],'012314233',0,
 [[0,0,1,3],[0,1,0,5],[3,5,8,7],[0,8,3,5],[5,3,1,0]],
 '00 31 60 82 b3 e2|00 10 21 40 63 74 80 b2 d1|02 43 64 85 96 b7 d6 f4|05 24 43 65 87 a6 c5 e4|00 81 c0',
 '00 31 60 82 b1 e0|00 10 20 41 60 70 80 b2 d0|00 21 40 61 80 91 a0 c1 e2|00 21 40 50 60 82 a0 d1 f0|00 81',
 '00 31 60 84 b3 e0|00 20 41 60 70 80 a2 c0 e1|00 22 43 62 80 a1 c2 e4|00 24 40 62 83 a0 c2 e1|00 82','0124678bd')
songbook('sillage','Dernière orbite','Cap Canaveral','Surf rock','frost',154,40,[0,2,3,7,8],'0123134233',0,
 [[0,5,0,7],[0,3,5,7],[8,5,7,7],[0,8,5,7],[5,0,8,7]],
 '00 23 42 61 80 c3|03 24 45 64 83 a2 c1 e0|02 43 64 85 a6 c7 e6|05 26 47 65 84 a3 c2 e0|04 83 c1',
 '00 21 42 80 a1 c0|00 21 40 62 80 a1 c0 e2|00 42 60 81 a0 c2 e0|00 21 40 62 80 a1 c2 e1|00 81',
 '00 22 43 62 80 c1|00 23 42 61 80 a3 c4 e3|00 21 42 63 84 a3 c2 e1|00 22 43 64 80 a1 c2 e3|00 84 c2','02468ac')

// Compile a light, sample-independent score so the library can display all
// partitions without retaining decoded stereo audio. All events are authored.
const R=32000,hz=m=>440*2**((m-69)/12)
function compose(song,ix){
  const s=scores[ix],step=15/song.bpm,barCount=4*s.parts.length,id=song.id
  const phrase=64*step
  Object.assign(song,{
    duration:s.parts.length*phrase+1.8,authored:true,
    challenge:[3,5,2,2,1,5,3,1,4,4,5,4][ix],
    parts:{lead:[],bass:[],rhythm:[]},
    cues:s.parts.map((_,i)=>i?(.45+i*phrase):0),
    sections:s.parts.map((n,i)=>i===s.parts.length-1?'Final':['Ouverture','Couplet','Montée','Refrain','Pont'][n]),
    drops:s.parts.flatMap((n,i)=>n===3&&s.parts[i-1]!==3?[.45+i*phrase]:[])
  })
  const note=(role,t,l,pitch,len,v,k,link,voicing=0)=>{
    song.parts[role].push({t,l:clamp(l,0,4),pitch,len,v,k,link,voicing,accent:v>=1.2})
  }
  for(let bar=0;bar<barCount;bar++){
    const j=bar%4,section=s.parts[bar>>2],root=s.root+s.chords[section][j]
    const begin=.45+bar*16*step,fill=j===3,quiet=section===4,strong=section===3
    const pos=k=>begin+(k+(s.swing||0)*(k%2))*step
    const last=bar===barCount-1
    const variant=bar>=4&&s.parts.slice(0,bar>>2).includes(section)
    const resolve=ticks=>last?[...ticks.filter(k=>k<8),8]:ticks
    const weight=(k,off=.60)=>k===0||last&&k===8||strong&&k===8?1.5:k%4===0?1:off
    const span=(ticks,i)=>pos(ticks[i+1]??16)-pos(ticks[i])
    // Bass line, monophonic. Octaves and walking tones are independent of the lead.
    const original=s.bottom?s.bottom[section]:null
    const bottom=resolve(original?original.map(p=>p[0]):quiet?[0,8,12]:s.base)
    bottom.forEach((k,i)=>{
      const end=last&&k===8
      let degree=original?original[i]?.[1]:k===14&&fill?2:k===10||k===11?4:k===6&&ix===2?3:k>=12?3:0
      if(end)degree=0
      else if(fill&&k>=14)degree=1
      else if(variant&&k===8&&j===2)degree=4
      const base=end?s.root:root
      const offset=[0,id==='marais'?4:3,5,7,12][degree]
      const pitch=base+offset-12
      note('bass',pos(k),Math.round((pitch-s.root+12)/4.7),pitch,span(bottom,i)*.97,weight(k,.69),k,!end&&degree!==0)
    })
    const rhythm=resolve(ix<3&&quiet?[0,8,11]:s.rhythms[section])
    rhythm.forEach((k,i)=>{
      const end=last&&k===8
      const voice=end?0:(s.shapes?.[section]?.[i]??(k%4===0?0:1))
      const chord=end?s.root:root+(fill&&k>=12&&ix<3?-2:0)
      const muted=(id==='braise'||id==='disco')&&!quiet&&!end&&!(strong&&k===0)
      const length=Math.min(muted?.162:1.4,span(rhythm,i)*.94)
      const inversion=voice===1?2:voice===2?5:0
      note('rhythm',pos(k),Math.round((chord+inversion-s.root)/(ix<3?2.8:ix===3||ix===6?3:3.5)),chord,length,weight(k,k===3||k===6?.84:.61),k,voice>0&&!muted,voice)
    })
    const melody=resolve(ix<3&&quiet?[0,8,12]:s.melody[section]),riff=s.riffs[section]
    melody.forEach((k,i)=>{
      const end=last&&k===8
      let degree=riff[i]
      // The response in bars 2 and 4, octave leaps and the coda use the same
      // scale as the written motif so a returning hook keeps its fingering.
      if(j===1&&i>=3)degree+=1
      if(j===2&&i<4)degree+=ix<3?2:1
      if(j===3&&i>=3)degree=riff[riff.length-1-i]
      if(variant&&i===1&&j===1)degree++
      if(end)degree=5
      const m=s.root+12+s.scale[(degree+50)%5]+12*Math.floor(degree/5)
      note('lead',pos(k),Math.round(degree/1.68),m,span(melody,i)*.987,weight(k,.72),k,!end&&k%4!==0)
    })
  }
}
catalog.forEach(compose)
function writtenChart(song,role,d){
  const list=song.parts[role]||song.parts.lead
  const beat=60/song.bpm,priority=list.slice().sort((a,b)=>b.v-a.v||a.t-b.t)
  const notes=[]
  const lane=(n,d)=>d?n.l:Math.floor((n.l+.5)*.6)
  for(let level=0;level<=d;level++){
    const threshold=[clamp(beat*.96,.365,.54),clamp(beat*.5,.202,.295),.124][level]
    for(const n of priority){
      // Leave space in medium charts for the syncopation added at expert level.
      if(level===1&&n.v<.9&&((n.k>>2)&1))continue
      let i=0,end=notes.length
      while(i<end){const m=(i+end)>>1;if(notes[m].t<n.t)i=m+1;else end=m}
      const clear=other=>{
        if(!other)return true
        const gap=Math.abs(other.t-n.t),jump=Math.abs(lane(other,level)-lane(n,level))
        // In fast scores a single linked eighth after the downbeat serves as a pickup.
        const pickup=level===1&&n.link&&n.k===2&&jump===1&&beat<.41&&Math.round((n.t-.45)/beat*2)%16===1
        return gap>=(pickup?.17:threshold)-1e-6&&(jump||gap>=[.47,.25,.17][level]-1e-6)&&(jump<3||gap>=[.36,.3,.21][level]-1e-6)
      }
      if(clear(notes[i-1])&&clear(notes[i]))notes.splice(i,0,n)
    }
  }
  let streak=0
  return notes.map((n,i)=>{
    const prev=notes[i-1],next=notes[i+1],space=(next?.t??song.duration)-n.t
    const gap=prev?n.t-prev.t:Infinity,jump=prev?Math.abs(lane(n,d)-lane(prev,d)):0
    const tail=Math.min(n.len-.065,space-.12,1.15)
    const hold=tail>=.335&&n.len>=beat*.88?Math.floor(tail*100)/100:0
    const tap=!!(d&&n.link&&!n.accent&&!hold&&jump&&jump<=2&&gap<=Math.min(.35,.79*beat)&&prev.len>=gap-.07&&streak<d+1)
    streak=tap?streak+1:0
    return {t:n.t,l:lane(n,d),hold,tap,accent:n.accent,pitch:n.pitch,clarity:1,harmony:role==='rhythm'?(n.voicing?.8:.58):0,event:role==='rhythm'?'guitar':role==='bass'?'bass':'tone'}
  })
}
// Two audio buffers (roughly 30 MB combined) suffice for a ten-stop tour.
const cache=new Map()
async function demo(id){
  if(typeof id==='object')id=id.id
  const ix=catalog.findIndex(a=>a.id===id)
  if(ix<0)throw Error('Morceau inconnu.')
  const pending=cache.get(id)||render(ix)
  cache.delete(id);cache.set(id,pending)
  while(cache.size>2)cache.delete(cache.keys().next().value)
  try{return await pending}catch(e){if(cache.get(id)===pending)cache.delete(id);throw e}
}
async function render(ix){
  const s=scores[ix],song={...catalog[ix]},step=15/song.bpm,barCount=4*s.parts.length
  const buf=ctx.createBuffer(2,Math.ceil(song.duration*R),R),L=buf.getChannelData(0),B=buf.getChannelData(1)
  // A separate family of oscillators and cabinets for each instrument.
  const id=song.id,metal=id==='acier',dub=id==='orage',soul=id==='velours',
    surf=id==='sillage',blues=id==='marais',ska=id==='braise',desert=id==='dune',
    space=id==='boreal',funk=id==='disco',synth=id==='night'
  const kitPitch=dub?1.34:soul?.8:metal?.84:blues?.95:funk?1.12:desert?1.2:1
  const kitTail=metal||dub?1.35:space||surf?.78:ska?1.25:1

  let seed=(ix+2)*11
  function noise(){seed=(1664525*seed+1013904223)>>>0;return seed/2147483648-1}
  function drum(kind,len){
    const a=new Float32Array(Math.round(len*R))
    let low=0,h=0,phase=0,band=0
    for(let i=0;i<a.length;i++){
      const x=i/R*kitTail,z=noise(),atk=Math.min(1,i/12)
      low+=.44*(z-low);h+=.7*(z-h);band+=.12*(low-band)
      if(kind===0){ // kick shell + beater
        phase+=TAU*kitPitch*(49+115*Math.exp(-x*47)+240*Math.exp(-x*240))/R
        a[i]=atk*(Math.sin(phase)*Math.exp(-10*x)+.5*(z-band)*Math.exp(-215*x))
      }else if(kind===1){
        a[i]=atk*((low-band)*2.4*Math.exp(-14*x)+.65*Math.sin(1095*kitPitch*x+4*(1-Math.exp(-65*x)))*Math.exp(-22*x)+.22*Math.sin(2060*kitPitch*x)*Math.exp(-27*x))
      }else if(kind===2||kind===3||kind===4){
        const alloy=(z-h)*2.4+.14*Math.sin(x*36000)*Math.sin(x*7051)
        a[i]=atk*alloy*(kind===2?Math.exp(-57*x):kind===3?Math.exp(-12*x):(.4*Math.exp(-2.3*x)+.6*Math.exp(-12*x)))
      }else{
        phase+=TAU*((kind===5?145:95)+50*Math.exp(-x*31))/R
        a[i]=atk*(Math.sin(phase)*Math.exp(-10*x)+low*Math.exp(-45*x))
      }
    }
    return a
  }
  const kit=[.48,.46,.12,.53,1.95,.48,.48].map((v,k)=>drum(k,v))
  const bank=new Map()
  // Wavetables model a plucked string and a brighter pulse oscillator. Remove
  // partials beyond the cabinet's passband before the overdrive stage.
  function table(f,shape){
    const key=shape+'-'+Math.min(32,Math.floor(6200/f))
    if(bank.has(key))return bank.get(key)
    const wave=new Float32Array(2048),pick=desert?.93:surf?.25:blues?.4:.59
    for(let h=1;h<=Math.min(32,6200/f);h++){
      const amount=shape==='saw'?1.2/h:shape==='square'?(h%2?1/h:0):2.8*Math.sin(h*pick)*Math.sin(h*.38)/h
      for(let j=0;j<wave.length;j++)wave[j]+=amount*Math.sin(TAU*j*h/wave.length)
    }
    bank.set(key,wave);return wave
  }
  function sample(role,midi,voice=0,mute=false){
    const key=role+'_'+midi+'_'+voice+'_'+mute
    if(bank.has(key))return bank.get(key)
    const f=hz(midi),bass=role==='bass',chord=role==='rhythm'
    const fifth=voice===2?4/3:1.49831,top=voice===1?2.244924:voice===2?2.67:2.0005
    const a=new Float32Array(Math.round((mute?.28:1.35)*R))
    let p=0,hp=0,lp=0,lp2=0,env=1,pick=1,tine=1,wah=1
    const string=table(f,'guitar'),saw=table(f,'saw'),pulse=table(f,'square')
    const brightness=metal?1.2:soul?.72:surf?1.3:desert?1.25:1
    const decay=mute?16:bass?2.15:space?1.35:desert?2.55:soul?1.46:ska?2.55:2
    const d=Math.exp(-decay/R),attack=Math.exp(-150/R),bell=Math.exp(-8/R),filter=Math.exp(-16/R)
    const clean=space||surf||funk||blues||desert||soul||ska
    const drive=bass?(metal?2.6:1.45):clean?1.5:metal?5.3:synth||dub?1.45:chord?3.8:2.45
    for(let i=0;i<a.length;i++){
      const x=i/R
      const bend=blues&&!chord&&!bass?.047*Math.min(1,x*6)*Math.max(0,1-x*2.7):0
      p+=TAU*f/R*(1+(desert?.027:.014)*pick+(chord||bass?0:.004*Math.sin(33*x)*Math.min(1,5*x))+bend)
      const main=Math.sin(p),detune=Math.sin(p*1.003),idx=p*2048/TAU
      let raw
      if(bass){
        if(dub)raw=.9*main+.17*Math.sin(2*p)+.12*saw[(idx*2)&2047]*Math.sin(38*x)
        else if(soul||blues||desert)raw=.91*main+.32*Math.sin(2*p)+.08*Math.sin(3*p)+.23*tine*string[idx&2047]
        else if(funk||ska)raw=.7*main+.45*string[idx&2047]+.21*Math.sin(4*p)*wah+.55*pick*noise()
        else raw=.74*main+.36*Math.sin(2*p)+.13*Math.sin(3*p)+.16*pick*noise()
      }else if(chord){
        const a1=Math.sin(p*fifth),a2=Math.sin(p*top)
        if(soul)raw=.56*main+.3*a1+.38*a2+.18*Math.sin(p*2.9966)+.16*Math.sin(3.56*p)+.26*tine*Math.sin(4*p)
        else if(dub||synth||space)raw=.4*saw[idx&2047]+.29*saw[(idx*fifth)&2047]+.36*a2+.17*Math.sin(p*1.005)
        else if(ska||funk)raw=.47*string[(idx*2)&2047]+.38*string[(idx*top*1.5)&2047]+.28*Math.sin(p*fifth*2)+.33*pick*noise()
        else raw=.48*string[idx&2047]+.43*string[(idx*fifth)&2047]+.25*main+.19*a1+.24*a2+.25*pick*noise()
      }else if(soul){
        raw=.72*Math.sin(p+1.4*tine*Math.sin(p*2.008))+.28*detune+.19*tine*Math.sin(p*5.99)
      }else if(ska){
        const leslie=Math.sin(36*x)
        raw=.62*main+.36*Math.sin(2*p+.22*leslie)+.29*Math.sin(p*2.997)+.16*Math.sin(4*p)+.14*Math.sin(p*.5)
      }else if(dub){
        raw=.58*saw[idx&2047]+.38*pulse[(idx*1.006)&2047]+.25*main
      }else if(synth){
        raw=.62*main+.4*detune+.26*Math.sin(p*2)+.17*Math.sin(p*3)+.12*Math.sin(p*4)
      }else if(space){
        raw=.65*main+.33*detune+.23*Math.sin(p*2.01)+.32*tine*Math.sin(p*4.003)
      }else if(funk){
        raw=.68*string[idx&2047]+.37*pulse[(idx*1.001)&2047]+.36*wah*Math.sin(3*p)
      }else{
        raw=.7*string[idx&2047]+.3*main+.18*detune+.19*pick*noise()
        if(desert)raw+=.27*string[(idx*2.004)&2047]+.22*tine*Math.sin(p*4.01)
      }
      const amp=Math.tanh(raw*drive*(.44+.56*env))
      const cut=bass?.14:funk?.18+.63*wah:dub?.18+.57*tine:brightness*.52
      hp+=(bass?.003:.021)*(amp-hp)
      lp+=cut*(amp-hp-lp)
      lp2+=(bass?.25:.46)*(lp-lp2)
      const trem=surf&&!bass?.78+.22*Math.cos(59*x):1
      a[i]=lp2*env*trem*Math.min(1,i/(bass?50:space?440:64))
      env*=d;pick*=attack;tine*=bell;wah*=filter
    }
    bank.set(key,a);return a
  }
  function mix(a,t,vol,pan=0,duration=5){
    const at=Math.round(t*R),n=Math.min(a.length,Math.floor(duration*R),L.length-at)
    const left=vol*(1-pan),right=vol*(1+pan)
    for(let i=0;i<n;i++){
      const v=a[i]*Math.min(1,(n-i)/250)
      L[at+i]+=v*left;B[at+i]+=v*right
    }
  }
  const beat=step*4
  // The phrase tempo drives both the echoes and each kit's ghost notes.
  for(let bar=0;bar<barCount;bar++){
    const section=s.parts[bar>>2],j=bar%4,strong=section===3,quiet=section===4
    const ending=bar===barCount-1,fill=j===3,start=.45+bar*16*step
    const intro=section===0&&bar<3
    const loud=strong?1.08:quiet?.56:intro&&space?.32:intro&&(soul||desert)?.68:1
    const swing=s.swing||0
    const kicks=quiet?[0,7,10]:s.kicks
    const half=metal&&section===1||space&&!strong||intro&&dub
    for(let k=0;k<16;k++){
      if(ending&&k>8)break
      if(intro&&space&&bar===0)continue
      const t=start+(k+(k%2)*swing)*step
      if(kicks.includes(k)||(ending&&k===8)||(fill&&k===15))mix(kit[0],t,(soul?.51:.64)*loud)
      if((half?k===8:k===4||k===12)||(fill&&k===14)){
        mix(kit[1],t,(soul?.36:desert?.33:.49)*loud,.04)
        if(funk||ska)mix(kit[1],t+.014,.16*loud,-.35,.13)
        if(desert)mix(kit[5],t,.31*loud,.22)
      }
      if((dub&&[3,7,9,15].includes(k))||(soul&&[7,10,15].includes(k)))mix(kit[1],t,.16*loud,-.19,.09)
      if((!quiet&&k%2===0)||(quiet&&k%4===0)||(!quiet&&fill&&k>10)||(funk&&k%4===3)){
        mix(kit[k===14||(strong||funk)&&k%4===2?3:2],t,(k%4===0?.17:.12)*loud,-.33)
      }
      if((desert||blues)&&[3,6,11,14].includes(k))mix(kit[k===11?6:5],t,.22*loud,k<8?.38:-.41)
      if(fill&&!ending&&k>=12)mix(kit[k<14?5:6],t,.36*loud,(k-13)*.21)
      if((!k&&(!j||strong))||(ending&&k===8)){
        const ring=intro&&(blues||desert||soul||funk||ska)?.05:strong||ending?.34:.21
        mix(kit[4],t,ring*loud,j?.39:-.35)
      }
      if(section===2&&fill&&k>=8&&k%2===1)mix(kit[1],t,.095+.029*(k-8),.14,.095)
    }
    if(fill&&!ending&&s.parts[(bar>>2)+1]===3){
      // Swell into the downbeat, never back over the opening.
      const swell=kit[4].slice(0,Math.floor(R*beat)).reverse()
      mix(swell,start+12*step,.28,.4)
    }
  }
  for(const role of ['bass','rhythm','lead']){
    for(const n of song.parts[role]){
      const section=s.parts[Math.floor((n.t-.45+.0001)/(step*64))]
      const strong=section===3,quiet=section===4,intro=section===0&&n.t<.45+8*beat
      const loud=strong?1.12:quiet?.68:intro&&space?.48:intro&&(soul||desert||blues)?.81:1
      if(role==='bass'){
        mix(sample(role,n.pitch),n.t,(dub?.455:.37)*loud,0,n.len)
      }else if(role==='rhythm'){
        const muted=n.len<.27&&n.v<.9&&!strong
        const a=sample(role,n.pitch,n.voicing,muted)
        const vol=(n.v>=1?.239:.198)*loud*(synth?.8:1)
        mix(a,n.t,vol,-.67,n.len)
        mix(a,n.t+.011,vol*.88,.67,n.len)
        if(space||surf)mix(a,n.t+.071,vol*.36,.45,n.len)
      }else{
        const a=sample(role,n.pitch),vol=(n.accent?.337:.303)*(quiet?.85:1)
        mix(a,n.t,vol,.05,n.len)
        mix(a,n.t+step*3,vol*(space?.39:surf?.31:.195),-.53,n.len)
        mix(a,n.t+step*6,vol*(space?.28:surf?.21:.096),.5,n.len)
        if(strong&&n.k%4===0)mix(sample(role,n.pitch-12),n.t,.11,.32,n.len)
        if(strong&&n.accent&&(space||surf||synth))mix(sample(role,n.pitch+12),n.t+.019,.062,-.44,n.len)
      }
    }
    await yieldUI()
  }
  const energyTrack=[]
  for(let i=0;i<L.length;i++){
    const v=.88*Math.min(1,(L.length-i)/R*1.25)
    L[i]=v*Math.tanh(1.25*(L[i]+.108*(B[i-1131]||0)))
    B[i]=v*Math.tanh(1.25*(B[i]+.108*(L[i-1421]||0)))
    const k=Math.floor(i/(R*.04))
    energyTrack[k]=(energyTrack[k]||0)+L[i]*L[i]+B[i]*B[i]
  }
  return {...song,buffer:buf,energyTrack:normalize(energyTrack),duration:buf.duration}
}
function quantile(sorted,p){return sorted[Math.floor((sorted.length-1)*p)]||0}
function normalize(a){
  const v=Array.from(a).sort((x,y)=>x-y),min=.72*quantile(v,.1),max=quantile(v,.985)
  return Float32Array.from(a,x=>Math.sqrt(clamp((x-min)/Math.max(.000001,max-min))))
}
function energy(song,t){
  const env=song?.energyTrack
  if(!env||t<0)return 0
  const x=t/.04,i=Math.floor(x),a=env[i]||0
  return a+(x-i)*((env[i+1]||0)-a)
}
// Derive a beat estimate from periodicities of positive spectral flux.
function estimate(flux,dt){
  const x=normalize(flux),mean=x.reduce((a,b)=>a+b,0)/x.length
  const score=[]
  for(let lag=1;lag<=Math.ceil(1.7/dt);lag++){
    let n=0
    for(let i=lag;i<x.length;i++)n+=(x[i]-mean)*(x[i-lag]-mean)
    score[lag]=n
  }
  let best=-Infinity,period=0
  const at=k=>score[Math.round(k)]||0
  for(let k=Math.ceil(60/192/dt);k<=60/76/dt;k++){
    const s=at(k)+.55*at(2*k)+.20*at(k/2)
    if(s>best){best=s;period=k}
  }
  const a=at(period-1),b=at(period),c=at(period+1)
  const offset=clamp(.5*(a-c)/((a-2*b+c)||1),-.5,.5)
  const rawBPM=60/((period+offset)*dt)
  // A repeating backbeat often has a very clear double subdivision.
  // Prefer the slower pulse only when consecutive pairs are also reinforced.
  const second=Math.max(at(2*period),at(2*period+1),at(2*period-1))
  return Math.round(rawBPM>160&&second>Math.max(.55*b,0)?rawBPM/2:rawBPM)
}
function peaks(flux,pitch,dt){
  const events=[],history=Float64Array.from(flux)
  let sum=0
  for(let i=0;i<flux.length;i++){sum+=flux[i];history[i]=sum}
  const floor=sum/flux.length*.13
  for(let k=0;k<flux.length;k++){
    const f=flux[k]
    if(f<floor||f<.0001||f<(flux[k-1]||0)||f<=(flux[k+1]||0))continue
    const a=Math.max(0,k-25),b=Math.min(flux.length-1,k+25)
    const local=(history[b]-(history[a-1]||0))/(b-a+1)
    if(f<local*1.26)continue
    // A rising magnitude precedes the center of a Hann window, compensate ~12 ms.
    const t=k*dt+.013
    events.push({t,f:pitch[k],v:f/(local*.6+floor+.0001)})
  }
  return events
}
// Match each attack to a partial still present 25–75 ms after the transient.
// An isolated drum click should not grow a tail simply because the chart is sparse.
function traceTones(events,mag,stride,dt,lo,hi){
  const frames=mag.length/stride
  const powers=Float32Array.from({length:256},(_,i)=>Math.expm1(i/32)**2)
  const band=new Float32Array(frames)
  for(let j=0;j<frames;j++){
    const row=j*stride
    for(let k=lo;k<=hi;k++)band[j]+=powers[mag[row+k]]
  }
  for(const n of events){
    const start=Math.round(n.t/dt)
    // A sudden release also causes spectral leakage. Discard it when the
    // band collapses within 36 ms relative to the preceding sustained tone.
    const pre=(band[start-3]||0)+(band[start-4]||0)
    const post=(band[start+3]||0)+(band[start+4]||0)
    if(pre>.05&&post<pre*.08){n.release=true;continue}
    let best=0,tone=n.f
    for(let k=lo;k<=hi;k++){
      let amp=0
      for(let j=start+1;j<Math.min(frames,start+7);j++)amp+=mag[j*stride+k]
      // Prefer a partial related to the onset over an unrelated backing drone.
      const score=amp*(1+.35*Math.max(0,1-Math.abs(k-n.f)/3))
      if(score>best){best=score;tone=k}
    }
    if(!best)continue
    let left=0,center=0,right=0
    for(let j=start+1;j<Math.min(frames,start+7);j++){
      const k=j*stride+tone
      left+=mag[k-1];center+=mag[k];right+=mag[k+1]
    }
    const delta=clamp(.5*(left-right)/((left-2*center+right)||1),-.5,.5)
    n.f=tone+delta
    // Check a second sustained spectral maximum, excluding unison, the
    // octave and peaks immediately adjacent to this Hann lobe.
    let partner=0
    for(let b=lo+1;b<hi;b++){
      if(Math.abs(b-tone)<3)continue
      const interval=Math.abs(12*Math.log2(b/n.f))
      if(interval>9.43||interval<2.57||Math.abs(interval-6)<.58)continue
      let power=0,base=0,hits=0
      for(let j=start+1;j<Math.min(frames,start+7);j++){
        const k=j*stride+b
        base+=powers[mag[j*stride+tone]]
        if(mag[k]>=mag[k-1]&&mag[k]>mag[k+1]){power+=powers[mag[k]];hits++}
      }
      if(hits>=4&&base>0)partner=Math.max(partner,Math.sqrt(power/base))
    }
    n.harmony=clamp(partner)
    let good=0,invalid=0,last=0,reference=0,clarity=0,initial=0
    for(let j=start+1;j<Math.min(frames,start+Math.floor(2.6/dt));j++){
      const k=j*stride+tone
      const power=powers[mag[k-1]]+powers[mag[k]]+powers[mag[k+1]]
      const share=Math.min(1,power/Math.max(.03,band[j]))
      if(j-start<=6){
        reference=Math.max(reference,power)
        clarity+=share;initial++
      }
      if(power>.04&&power>reference*.085&&share>.145){good++;last=j-start;invalid=0}
      else if(++invalid>=6)break
    }
    n.clarity=clarity/Math.max(1,initial)
    n.sustain=last>=5&&good>=last*.78&&n.clarity>.17?dt*last:0
  }
  // Cluster close pitches in semitones. Weighted medians prevent an FFT bin
  // boundary from turning a repeated riff into alternating button colors.
  let keep=0
  for(const n of events)if(!n.release)events[keep++]=n
  events.length=keep
  const ordered=events.filter(n=>n.f>0).sort((a,b)=>a.f-b.f),groups=[]
  for(const n of ordered){
    const pitch=12*Math.log2(n.f),weight=Math.min(n.v,6)
    let group=groups[groups.length-1]
    if(!group||pitch-group.start>1.1){group={start:pitch,sum:0,w:0,items:[]};groups.push(group)}
    group.items.push(n);group.sum+=weight*pitch;group.w+=weight
  }
  const total=groups.reduce((a,b)=>a+b.w,0)
  const q=p=>12*Math.log2(quantile(ordered.map(n=>n.f),p)||1)
  const bottom=q(.04),span=Math.max(5,q(.96)-bottom)
  let mass=0
  for(const group of groups){
    const pitch=group.sum/(group.w||1),range=clamp((pitch-bottom)/span)
    const rank=(mass+group.w/2)/total
    const lane=clamp(Math.floor((.63*rank+.37*range)*5),0,4)
    for(const n of group.items){n.l=lane;n.pitch=pitch}
    mass+=group.w
  }
}
// Verify the autocorrelation estimate against the actual onset times. A periodic
// track needs sub-BPM precision to keep a grid aligned after several minutes.
function pulseGrid(flux,dt,bpm){
  const times=[],weights=[]
  let total=0
  for(let k=1;k<flux.length-1;k++){
    if(flux[k]<flux[k-1]||flux[k]<flux[k+1]||!flux[k])continue
    const value=flux[k]**1.4
    times.push(k*dt+.013);weights.push(value);total+=value
  }
  function vector(tempo,h){
    let x=0,y=0
    const omega=TAU*tempo*h/60
    for(let i=0;i<times.length;i++){
      const a=times[i]*omega
      x+=weights[i]*Math.cos(a);y+=weights[i]*Math.sin(a)
    }
    return {phase:Math.atan2(y,x)/omega,power:Math.hypot(x,y)/(total||1)}
  }
  let tempo=bpm,best=0
  const test=t=>{
    const score=vector(t,2).power+.45*vector(t,1).power
    if(score>best){tempo=t;best=score}
  }
  for(let k=-40;k<=40;k++)test(bpm+k/20)
  const coarse=tempo
  for(let k=-5;k<=5;k++)test(coarse+k/100)
  if(Math.abs(tempo-Math.round(tempo))<.02)tempo=Math.round(tempo)
  const q=60/tempo,base=vector(tempo,1),half=vector(tempo,2)
  const phase=half.power>.14?half.phase+Math.round((base.phase-half.phase)*2/q)*q/2:base.phase
  const active=times.length>24&&flux.length*dt>=12&&Math.max(base.power,half.power)>.165
  return {active,tempo:active?tempo:bpm,phase:active?phase:0,confidence:Math.max(base.power,half.power)}
}
// A bar is a motif candidate only if at least three attacks recur at matching
// subdivisions and pitches. Preserve real differences outside that tolerance.
function motifs(events,grid){
  if(!grid.active)return
  const bars=new Map(),beat=60/grid.tempo
  for(const n of events){
    if(!n.rank||n.priority<2||!Number.isFinite(n.pitch))continue
    const pos=Math.round((n.t-grid.phase)/beat*4),bar=Math.floor(pos/16),slot=pos-bar*16
    if(!bars.has(bar))bars.set(bar,new Map())
    const cells=bars.get(bar)
    if(!cells.has(slot)||cells.get(slot).priority<n.priority)cells.set(slot,n)
  }
  const history=[]
  for(const cells of bars.values()){
    let strongest=0,aligned=[]
    for(let i=history.length-1;i>=Math.max(0,history.length-128);i--){
      const ref=history[i],pairs=[]
      if(cells.size<3||ref.size<3)continue
      for(const [slot,n] of cells){
        const r=ref.get(slot)
        if(r&&Math.abs(n.pitch-r.pitch)<1.55&&Math.abs(n.l-r.l)<=1)pairs.push([n,r])
      }
      const similarity=pairs.length/Math.max(cells.size,ref.size)
      if(pairs.length>=3&&similarity>=.57&&similarity>strongest){aligned=pairs;strongest=similarity}
    }
    for(const [n,r] of aligned){
      n.l=r.l
      n.repeat=r.repeat=true
    }
    history.push(cells)
  }
}
function shapeNotes(notes,d,beat,duration){
  let chain=0,heldUntil=-1
  return notes.map((n,i)=>{
    const prev=notes[i-1],next=notes[i+1]
    const space=(next?.t??duration)-n.t-.12
    const tail=Math.min(space,(n.sustain||0)-.055)
    const hold=n.t-heldUntil>beat*.92&&tail>=Math.max(.4,.95*beat)?Math.floor(tail*100)/100:0
    if(hold)heldUntil=n.t+hold
    const gap=prev?n.t-prev.t:Infinity
    const linked=prev&&prev.sustain>=gap-.105&&n.clarity>.23&&Math.abs(prev.pitch-n.pitch)<8
    const jump=prev?Math.abs(prev.l-n.l):0
    const tap=!!(d&&linked&&jump>0&&jump<=2&&!n.accent&&gap<=Math.min(.34,.79*beat)&&chain<d+1)
    chain=tap?chain+1:0
    return {t:n.t,l:d?n.l:Math.floor((n.l+.5)*.6),tap,hold,accent:!!n.accent,pitch:n.pitch+69+12*Math.log2(12000/1024/440),clarity:n.clarity||0,harmony:n.harmony||0,event:'tone'}
  })
}

function arrange(list,grid){
  const beat=60/grid.tempo
  const events=[]
  for(const original of list){
    const n={...original},p=(n.t-grid.phase)/beat
    const distance=step=>Math.abs(p-Math.round(p*step)/step)*beat
    // Score the nearest quarter, eighth and sixteenth. Never invent onsets:
    // a steady grid may attract the attack by a maximum of 30 ms.
    n.rank=!grid.active?0:distance(1)<.043?3:distance(2)<.035?2:distance(4)<.025?1:0
    if(n.rank>0){
      const factor=2**(3-n.rank),target=grid.phase+Math.round(p*factor)*beat/factor
      if(Math.abs(n.t-target)<=.03)n.t=Math.max(0,target)
    }
    n.priority=n.v*(1+.19*n.rank)
    events.push(n)
  }
  motifs(events,grid)
  for(const n of events)if(n.repeat)n.priority*=1.28
  const threshold=quantile(events.map(n=>n.priority).sort((a,b)=>a-b),.95)
  let last=-1
  for(const n of events){
    n.accent=n.priority>=threshold&&(n.rank>=2||!grid.active||n.v>6)&&n.t-last>beat*1.65
    if(n.accent)last=n.t
  }
  return events.sort((a,b)=>b.priority-a.priority||a.t-b.t)
}
function importedChart(song,list,d,role){
  const grid=song.grid,beat=60/grid.tempo,events=arrange(list,grid),notes=[]
  // Rank recorded attacks by the player's part, without moving their timing.
  const profile=window.Hall?.natural(song)??0
  for(const n of events){
    if(role==='lead'){
      if(profile===1||profile===3)n.priority*=1+Math.min(.38,(n.clarity||0)*.27+(n.repeat?.21:0))
      else if(n.sustain>beat*.7)n.priority*=1.19
    }else if(role==='bass'&&n.sustain>beat*.5)n.priority*=1.32
    else if(role==='rhythm'&&n.rank>=2)n.priority*=profile===2?1.46:1.23
  }
  for(const t of song.drops||[]){
    const attack=events.filter(n=>Math.abs(n.t-t)<.075).sort((a,b)=>Math.abs(t-a.t)-Math.abs(t-b.t))[0]
    if(attack){attack.accent=true;attack.priority+=40}
  }
  events.sort((a,b)=>b.priority-a.priority||a.t-b.t)
  // Keep the stronger half of each phrase on intermediate. Let expert fill
  // the spaces, while preserving audible tails and offbeat calls.
  const phrases=new Map()
  for(const n of events){
   const bar=Math.floor((n.t-(grid.phase||0))/(8*beat))
   n.order=phrases.get(bar)||0;phrases.set(bar,n.order+1)
  }
  for(let level=0;level<=d;level++){
    const gap=[clamp(beat*.97,.4,.58),clamp(beat*.48,.215,.285),clamp(beat*.35,.15,.19)][level]
    const lane=n=>level?n.l:Math.floor((n.l+.5)*.6)
    // Keep the easier attacks in every higher level. New runs leave time for
    // both fret changes and releasing/retriggering the same button.
    const density=new Map()
    const cell=n=>Math.floor((n.t-(grid.phase||0))/(beat*8))
    for(const n of notes)density.set(cell(n),1+(density.get(cell(n))||0))
    for(const n of events){
      if(n.t>=song.duration||n.t<.02)continue
      if(grid.active&&n.priority<[3.85,2.6,1.65][level]&&list.length>30)continue
      const limit=Math.max(6,Math.round(beat*8*[1.45,2.23,4.8][level]))
      if(level<2&&!n.accent&&list.length>30&&n.order>limit*3)continue
      if(list.length>30&&n.order>limit*1.52&&!n.accent&&!n.repeat&&n.sustain<beat*.86&&level<2)continue
      let i=0,end=notes.length
      while(i<end){const mid=(i+end)>>1;if(notes[mid].t<n.t)i=mid+1;else end=mid}
      const left=notes[i-1],right=notes[i]
      function allowed(other){
        if(!other)return true
        const delta=Math.abs(other.t-n.t),jump=Math.abs(lane(other)-lane(n))
        if(delta<gap-.000001)return false
        if(!jump&&delta<[.55,.31,.215][level])return false
        if(jump>=3&&delta<[.45,.32,.3][level])return false
        return true
      }
      if(!allowed(left)||!allowed(right))continue
      if(level<2&&!n.accent&&(density.get(cell(n))||0)>=limit)continue
      if(!n.accent&&left&&left.sustain>=Math.max(.51,.95*beat)&&n.t-left.t<Math.min(left.sustain-.08,beat*1.35)&&left.priority>n.priority*1.13)continue
      if(level===1&&!n.accent&&!n.repeat&&left&&right&&right.t-left.t<.67&&n.rank<2&&n.priority<Math.max(left.priority,right.priority))continue
      let run=1
      for(let j=i-1;j>=0&&lane(notes[j])===lane(n)&&n.t-notes[j].t<2.5;j--)run++
      for(let j=i;j<notes.length&&lane(notes[j])===lane(n)&&notes[j].t-n.t<2.5;j++)run++
      if(run>[3,4,5][level])continue
      density.set(cell(n),1+(density.get(cell(n))||0))
      notes.splice(i,0,n)
    }
  }
  if(notes.length<3&&list.length>=3)return shapeNotes(chart({...song,parts:{lead:list},grid:null},'lead',d),d>0?d:1,beat,song.duration)
  const shaped=shapeNotes(notes,d,beat,song.duration)
  for(let i=0;i<shaped.length;i++){
    const note=shaped[i],raw=notes[i],next=shaped[i+1]
    if(role==='rhythm'&&(profile===2||raw.rank===3))note.tap=false
    if(role==='bass'&&!note.hold&&raw.sustain>=Math.max(.43,.8*beat)){
      const tail=Math.min(raw.sustain-.08,(next?.t??song.duration)-note.t-.16)
      if(tail>.35)note.hold=Math.floor(tail*100)/100
    }
    if(i&&shaped[i-1].hold)note.tap=false
  }
  return shaped
}

// Compare neighboring phrases, weighting changes in both loudness and attack
// density. Restrict markers to distinct, musically useful practice starts.
function phraseCues(grid,env,flux,dt,duration){
  const phrase=16*60/grid.tempo
  const average=(arr,start,end,unit)=>{
    const lo=Math.max(0,Math.floor(start/unit)),hi=Math.min(arr.length,Math.floor(end/unit))
    let sum=0
    for(let j=lo;j<hi;j++)sum+=arr[j]
    return sum/Math.max(1,hi-lo)
  }
  const total=average(flux,0,duration,dt)||1
  const offset=grid.active?grid.phase:0,markers=[]
  for(let i=1;i*phrase<duration-phrase*.9;i++){
    const t=offset+i*phrase
    const motion=Math.abs(average(flux,t-phrase,t,dt)-average(flux,t,t+phrase,dt))/total
    const level=Math.abs(average(env,t-phrase,t,.04)-average(env,t,t+phrase,.04))
    const score=(motion+level*1.9)*(i%2?.9:1)
    if(score>.26)markers.push({t,score})
  }
  const cues=[0]
  for(const m of markers.sort((a,b)=>b.score-a.score)){
    if(cues.length>=8)break
    if(cues.every(t=>Math.abs(t-m.t)>1.85*phrase))cues.push(+m.t.toFixed(3))
  }
  return cues.sort((a,b)=>a-b)
}
// A drop needs both a preceding lull and a sustained increase in level. Pick
// the strongest nearby attack at the transition instead of a silent grid point.
function findDrops(grid,env,flux,dt,duration){
  const beat=60/grid.tempo,prefix=[0],candidates=[]
  for(const value of env)prefix.push(prefix[prefix.length-1]+value)
  function avg(a,b){
    const i=clamp(Math.round(a/.04),0,env.length),j=clamp(Math.round(b/.04),0,env.length)
    return (prefix[j]-prefix[i])/Math.max(1,j-i)
  }
  const high=quantile(Array.from(env).sort((a,b)=>a-b),.8)
  for(let i=1;i<flux.length-1;i++){
    const t=i*dt+.013
    if(t<beat*8||t>duration-6*beat||flux[i]<flux[i-1]||flux[i]<=flux[i+1])continue
    const before=avg(t-4*beat,t),previous=avg(t-8*beat,t-4*beat)
    const after=avg(t,t+4*beat),continued=avg(t+4*beat,t+6*beat)
    const rise=after-before
    if(previous>high*.76||before>high*.67||after<high*.63||continued<before+.055||rise<.13||after<before*1.38)continue
    const contrast=avg(t,t+.3)-avg(t-.35,t)
    if(contrast<.09)continue
    const buildup=Math.max(0,before-previous)
    const value=(rise+.22*contrast+.16*buildup+.23*(continued-before))*(1+.12*Math.log1p(flux[i]))
    candidates.push({t,value})
  }
  const selected=[]
  for(const n of candidates.sort((a,b)=>b.value-a.value)){
    if(selected.length>=Math.max(1,Math.ceil(duration/35)))break
    if(selected.every(t=>Math.abs(t-n.t)>Math.max(10,24*beat)))selected.push(+n.t.toFixed(3))
  }
  return selected.sort((a,b)=>a-b)
}

// Integrate stereo PCM over equal time windows. Using a fixed analysis rate
// keeps timing consistent between 44.1 kHz files and 48 kHz audio devices.
function downmix(buffer,target){
  const a=buffer.getChannelData(0),b=buffer.numberOfChannels>1?buffer.getChannelData(1):a
  const ratio=buffer.sampleRate/target
  const out=new Float32Array(Math.floor(a.length/ratio))
  for(let i=0;i<out.length;i++){
    const left=i*ratio,right=(i+1)*ratio
    let v=0
    for(let k=Math.floor(left);k<right&&k<a.length;k++){
      v+=(a[k]*.62+b[k]*.38)*(Math.min(k+1,right)-Math.max(k,left))
    }
    out[i]=v/ratio
  }
  return out
}

async function analyze(buffer,progress,ratio=1){
  const rate=12000,a=downmix(buffer,rate)
  // FFT at ~12 kHz sample rate, overlapping Hann windows.
  const N=1024,H=144,dt=H/rate,df=rate/N
  const re=new Float64Array(N),im=re.slice(),prev=re.slice(),rev=re.slice(),sn=re.slice(),cs=re.slice(),w=re.slice()
  for(let i=0;i<N;i++){
    rev[i]=parseInt(i.toString(2).padStart(10,'0').split('').reverse().join(''),2)
    cs[i]=Math.cos(TAU*i/N);sn[i]=-Math.sin(TAU*i/N);w[i]=.5-.5*cs[i]
  }
  const count=Math.ceil(a.length/H)
  const low=new Float32Array(count),mid=low.slice(),all=low.slice(),bass=low.slice(),lead=low.slice(),gtr=low.slice(),env=[]
  const stride=162,mag=new Uint8Array(count*stride)
  const tonal=new Float64Array(12)
  const recent=Array.from({length:5},()=>re.slice())
  let brightness=0,energySum=0,last=performance.now()
  for(let j=0;j<count;j++){
    if((j&63)===0&&performance.now()-last>24){
      progress(.1+.82*j/count);await yieldUI();last=performance.now()
    }
    const start=j*H-N/2
    im.fill(0)
    let loud=0
    for(let i=0;i<N;i++){
      const p=start+i,v=(p>=0&&p<a.length?a[p]:0)*w[i]
      re[rev[i]]=v;loud+=v*v
    }
    const index=Math.floor(j*dt/.04)
    env[index]=Math.max(loud,env[index]||0)
    for(let k=1;k<N;k*=2)for(let i=0;i<N;i+=2*k)for(let h=0;h<k;h++){
      const u=i+h,v=u+k,q=h*N/(2*k),x=cs[q]*re[v]-sn[q]*im[v],y=sn[q]*re[v]+cs[q]*im[v]
      re[v]=re[u]-x;im[v]=im[u]-y;re[u]+=x;im[u]+=y
    }
    let lp=0,mp=0,gp=0
    for(let i=3;i<N/2;i++){
      const f=i*df,power=re[i]*re[i]+im[i]*im[i]
      const v=Math.log1p(Math.sqrt(power)*.45),rise=Math.max(0,v-prev[i])
      const recentMax=Math.max(recent[0][i],recent[1][i],recent[2][i],recent[3][i],recent[4][i])
      const attack=.18*rise+.82*Math.max(0,v-recentMax)
      recent[j%5][i]=v
      if(i<stride)mag[j*stride+i]=Math.min(255,Math.round(v*32))
      prev[i]=v
      energySum+=power;brightness+=power*f
      if(f>68&&f<900)tonal[(Math.round(69+12*Math.log2(f/440))%12+12)%12]+=power
      if(f<205){
        low[j]+=attack
        const score=rise+.45*v
        if(score>lp){lp=score;bass[j]=i}
      }
      if(f>200&&f<1850){
        mid[j]+=attack*(f<1100?1.35:.86)
        const score=rise+.48*v
        if(score>mp){mp=score;lead[j]=i}
      }
      const weight=f<200?1.2:f<1700?1:.27
      all[j]+=weight*rise
      if(f>=85&&f<880&&rise+.2*v>gp){gp=rise+.2*v;gtr[j]=i}
    }
  }
  if(energySum<.0001)throw Error('Ce fichier semble silencieux.')
  const detected=estimate(all,dt),bpm=clamp(detected*ratio,38,320),bright=brightness/energySum
  const parts={lead:peaks(mid,lead,dt),bass:peaks(low,bass,dt),rhythm:peaks(all,gtr,dt)}
  traceTones(parts.lead,mag,stride,dt,18,157)
  traceTones(parts.bass,mag,stride,dt,3,17)
  traceTones(parts.rhythm,mag,stride,dt,8,75)
  const grid=pulseGrid(all,dt,bpm)
  // Reinforce vocal-band attacks which coincide with broader rhythmic transients.
  for(let n of parts.lead){
   const k=Math.round((n.t-.013)/dt)
   const t=Math.max(0,k-2),u=Math.min(all.length,k+3)
   let a=0,b=0;for(let j=t;j<u;j++){a+=all[j];b+=mid[j]}
   if(a>0)n.v*=1+Math.min(.42,b/a*.55)
  }
  const weights=Array.from(tonal,(_,i)=>tonal[i]+.52*tonal[(i+7)%12]+.3*Math.max(tonal[(i+3)%12],tonal[(i+4)%12]))
  const tonic=weights.indexOf(Math.max(...weights)),base=tonic<7?48+tonic:36+tonic
  const scale=[0,tonal[(tonic+3)%12]>tonal[(tonic+4)%12]?3:4,5,7,12].map(i=>base+i)
  const theme=bright<185&&bpm>=124&&bpm<=152?'frost':bpm>=153?'volt':bright<195||bpm<116?'neon':'inferno'
  const energyTrack=normalize(env),cues=phraseCues(grid,energyTrack,all,dt,buffer.duration)
  const drops=findDrops(grid,energyTrack,all,dt,buffer.duration)
  return {drops,scale,bpm:Math.round(grid.tempo),detected,ratio,grid,cues,theme,parts,style:theme==='frost'?'Basses profondes':theme==='volt'?'Rapide':theme==='neon'?'Groove':'Électrique',energyTrack}
}
async function importFile(file,progress=()=>{}){
  progress(.01)
  let buffer
  try{
    const bytes=await file.arrayBuffer()
    progress(.04)
    buffer=await ctx.decodeAudioData(bytes)
  }catch{throw Error('Format illisible. Essaie un FLAC, MP3, WAV ou M4A non protégé.')}
  const song=await importBuffer(buffer,file.name,progress)
  song.id='local-'+file.size+'-'+(file.lastModified||0)
  return song
}
async function importBuffer(buffer,filename,progress=()=>{},ratio=1){
  if(buffer.duration<2)throw Error('Choisis une piste de plus de deux secondes.')
  progress(.1)
  const meta=await analyze(buffer,progress,ratio)
  if(!Object.values(meta.parts).some(list=>list.length>=3))throw Error('Rythme indétectable sur cette piste.')
  const [title,...artist]=String(filename||'Import').normalize('NFC').replace(/\.[^.]+$/,'').replace(/^\s*\d{1,3}\s*[-–.]\s+(?=.+\s[-–]\s)/,'').split(/\s+[-–]\s+/).reverse()
  progress(1)
  return {...meta,id:'local-'+buffer.length+'-'+filename,title,artist:artist.reverse().join(' - ')||'Fichier local',buffer,duration:buffer.duration}
}
function chart(song,role='lead',difficulty=1){
  const source=song.parts[role]||song.parts.lead,d=clamp(Number(difficulty)||0,0,2)
  const list=source.length>=3?source:Object.values(song.parts).sort((a,b)=>b.length-a.length)[0]
  if(song.authored)return writtenChart(song,role,d)
  if(song.grid)return importedChart(song,list,d,role)
  // Retain prominent attacks before weaker ones so easier charts stay on the beat.
  const beat=60/song.bpm
  const gap=[clamp(.93*beat,.36,.54),clamp(.457*beat,.19,.275),.119][d]
  const chosen=new Map(),notes=[]
  for(const note of [...list].sort((a,b)=>b.v-a.v||a.t-b.t)){
    if(note.t>=song.duration)continue
    // Alternate syncopated notes in medium charts, retain all the authored accents.
    if(d===1&&note.v<.8&&Math.floor((note.t-.45)/beat+.01)%2===1)continue
    const k=Math.floor(note.t/gap)
    if(chosen.has(k)||note.t-(chosen.get(k-1)??-1)<gap||(chosen.get(k+1)??Infinity)-note.t<gap)continue
    chosen.set(k,note.t)
    notes.push({t:note.t,l:d===0?Math.floor((note.l+.5)*.6):note.l})
  }
  return notes.sort((a,b)=>a.t-b.t)
}
// The original stereo master never moves. A synchronous polarity-inverted stem
// controls only the selected part. No word/syllable restarts on a late strum.
// The role submix runs continuously, sample-locked to the master. Nothing is
// retriggered when the player presses a fret. An on-time hit restores the master.
let part=null,crowdVoice=null,audience={},audienceReady=null
async function loadAudience(){
 if(!audienceReady)audienceReady=Promise.all(['cheer','applause','boo','rock','rap','metal','pop','blues','alt','rave', 'kop', 'lantern', 'punk', 'disco', 'rodeo'].map(async key=>{
  const response=await fetch('riffline://bundle/'+key)
  if(!response.ok)throw Error('Foule indisponible')
  audience[key]=await ctx.decodeAudioData(await response.arrayBuffer())
 })).catch(()=>{audienceReady=null;return false})
 return audienceReady
}
function hush(){
 const prev=crowdVoice;if(!prev)return
 crowdVoice=null
 const t=ctx.currentTime
 prev.gain.gain.cancelScheduledValues(t);prev.gain.gain.setTargetAtTime(0,t,.049)
 try{prev.node.stop(t+.26)}catch{}
}
let genre32='rock',tempo32=120,ovations32=0
function setPublic(genre,bpm){genre32=genre;tempo32=bpm;ovations32=0}
function crowd(key,level){
 if(key==='cheer'&&audience[genre32]&&++ovations32%3!==0)key=genre32
 if(!audience[key]||level<=0)return
 hush()
 const t=ctx.currentTime,node=ctx.createBufferSource(),gain=ctx.createGain()
 node.buffer=audience[key]
  const pulse={pop:122,rap:145,blues:76,rock:120,metal:165,alt:92,rave:128,kop:120,lantern:69,punk:180,disco:122,rodeo:98}[key]
 node.playbackRate.value=pulse?clamp(tempo32/pulse,.94,1.06):.974+Math.random()*.052
 gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(level,t+.105)
 node.connect(gain);gain.connect(master);node.start(t)
 crowdVoice={node,gain}
 node.onended=()=>{node.disconnect();gain.disconnect();if(crowdVoice?.node===node)crowdVoice=null}
}

// Parallel, zero-latency send. Dry audio and its position never pass through
// a delay or waveshaper. The return rises only while a combo is maintained.
let pedalSet=new Set(),rack=null
function pedals(list=[]){
  pedalSet=new Set(Array.from(list||[]).filter(k=>k==='drive'||k==='echo'||k==='width'))
  if(!pedalSet.size)quietPedals()
}
function quietPedals(){
  if(!rack)return
  const t=ctx.currentTime
  for(const p of rack.gates){p.cancelScheduledValues(t);p.setTargetAtTime(0,t,.023)}
}
function endPedals(){
  const old=rack;if(!old)return
  quietPedals();rack=null
  // Disconnect only this instance, after the transport's fade. No feedback
  // loop or buffer source survives to echo into the next track.
  setTimeout(()=>{for(const node of old.nodes)node.disconnect()},100)
}
function mountPedals(node,g,song,rate){
  if(!pedalSet.size)return
  const nodes=[],keep=n=>{nodes.push(n);return n}
  const gain=value=>{const n=keep(ctx.createGain());n.gain.value=value;return n}
  const filter=(kind,f)=>{const n=keep(ctx.createBiquadFilter());n.type=kind;n.frequency.value=f;n.Q.value=.62;return n}
  const input=gain(0),wet=gain(0)
  node.connect(input);wet.connect(g)
  rack={nodes,gates:[input.gain,wet.gain]}
  if(pedalSet.has('drive')){
    const band=filter('highpass',song.role===2?84:250),air=filter('lowpass',5400)
    const drive=keep(ctx.createWaveShaper()),mix=gain(.051)
    const curve=new Float32Array(1025)
    for(let i=0;i<curve.length;i++)curve[i]=Math.tanh((i/512-1)*2.65)*.89
    drive.curve=curve;drive.oversample='none'
    input.connect(band);band.connect(drive);drive.connect(air);air.connect(mix);mix.connect(wet)
  }
  if(pedalSet.has('echo')){
    const low=filter('highpass',280),high=filter('lowpass',4100)
    input.connect(low);low.connect(high)
    const beat=60/((song.bpm||120)*rate)
    // Dotted eighth followed by a quieter answer across the stereo field.
    for(const [beats,pan,level] of [[.75,-.38,.098],[1.5,.42,.042]]){
      const dt=keep(ctx.createDelay(4)),mix=gain(level),p=keep(ctx.createStereoPanner())
      dt.delayTime.value=Math.min(3.95,beat*beats);p.pan.value=pan
      high.connect(dt);dt.connect(p);p.connect(mix);mix.connect(wet)
    }
  }
  if(pedalSet.has('width')){
    // Raise the side channel, excluding low end. A very small complementary
    // all-pass component keeps mono recordings spacious and mono-compatible.
    const high=filter('highpass',340),split=keep(ctx.createChannelSplitter(2)),combine=keep(ctx.createChannelMerger(2))
    const side=gain(1),left=gain(.10),right=gain(-.10),phase=filter('allpass',1800),air=gain(.029)
    high.channelCount=2;high.channelCountMode='explicit'
    input.connect(high);high.connect(split)
    split.connect(left,0,0);split.connect(right,1,0);left.connect(side);right.connect(side)
    high.connect(phase);phase.connect(air);air.connect(side)
    const inverse=gain(-1)
    side.connect(combine,0,0);side.connect(inverse);inverse.connect(combine,0,1)
    combine.connect(wet)
  }
}
function pedalHit(n,game,delta){
  if(!rack)return
  // The hit counter is incremented by the caller just after perform().
  if((game.combo||0)<3){quietPedals();return}
  const t=ctx.currentTime,rate=game.rate||1
  const decay=Math.max(.7,85/(game.song.bpm||120),(n.hold||0)-(delta||0))/rate
  for(const p of rack.gates){
    p.cancelScheduledValues(t)
    p.setTargetAtTime(Math.min(1,.8+(game.combo-3)*.012),t,.038)
    p.setTargetAtTime(0,t+decay,.12)
  }
}

// A short modulated parallel path follows the instrument. The master always
// stays on the original sample clock, even at maximum vibrato.
let vibrato=null,quiet=false
function armBend(input,output){
 vibrato={input,output}
}
function bend(amount){
 const v=vibrato
 if(!v||!ctx.createDelay)return
 if(!v.wet){
  if(!amount)return
  const delay=ctx.createDelay(.04),mod=ctx.createGain(),wave=ctx.createOscillator(),wet=ctx.createGain()
  delay.delayTime.value=.012;wave.frequency.value=5.3;mod.gain.value=.0018;wet.gain.value=0
  wave.connect(mod);mod.connect(delay.delayTime);v.input.connect(delay);delay.connect(wet);wet.connect(v.output);wave.start()
  Object.assign(v,{delay,mod,wave,wet})
 }
 v.amount=amount
 v.wet.gain.setTargetAtTime(quiet?0:clamp(amount)*.29,ctx.currentTime,.017)
}
function silence(on){
 quiet=!!on
 if(quiet)quietPedals()
 setLevel(.87,0,0)
 if(vibrato?.wet)bend(vibrato.amount||0)
}
function closePart(){
 if(vibrato?.wave){
  const v=vibrato
  v.wave.stop();v.wave.disconnect();v.mod.disconnect();v.delay.disconnect();v.wet.disconnect()
 }
 vibrato=null;quiet=false
 endPedals()
 hush()
 const prev=part;part=null
 if(prev?.node)try{prev.node.stop(ctx.currentTime+.025)}catch{}
}
function addPart(song,g,at,offset,rate){
 if(!song.stem||!song.dynamic)return
 const node=ctx.createBufferSource(),v=ctx.createGain()
 node.buffer=song.stem;node.playbackRate.value=rate
 armBend(node,g);v.gain.value=-.32;node.connect(v);v.connect(g)
 node.onended=()=>{node.disconnect();v.disconnect();node.onended=null}
 node.start(at,offset);part={node,param:v.gain,db:false}
}
function routeAudio(node,g,song){
 if(!song.dynamic||song.stem){node.connect(g);return}
 // Imports without stems use a gentle, phase-continuous change in their own spectrum.
 const eq=ctx.createBiquadFilter()
 eq.type=['peaking','highshelf','lowshelf'][song.role]
 eq.frequency.value=[1050,1850,205][song.role];eq.Q.value=.56;eq.gain.value=-1.4
 armBend(eq,g);node.connect(eq);eq.connect(g);part={param:eq.gain,db:true}
}
function setLevel(gain,duration,recovery){
 if(!part)return
 if(quiet){gain=.08;duration=0}
 const param=part.param,t=ctx.currentTime
 const convert=x=>part.db?Math.max(-10,20*Math.log10(Math.max(.1,x))):x-1
 param.cancelScheduledValues(t);param.setTargetAtTime(convert(gain),t,.011)
 if(duration>0)param.setTargetAtTime(convert(recovery),t+duration,.12)
}
function fault(){quietPedals();setLevel(.19,.35,.65)}
function perform(n,g,delta){
 if(!quiet)pedalHit(n,g,delta)
 if(!g.song.dynamic)return
 setLevel(n.accent?1.115:1,Math.max(.28,(n.hold||0)-delta)/g.rate,.82)
}
function releaseString(){setLevel(1,.24,.86)}
window.Music={silence,bend,setPublic,master,pedals,perform,releaseString,fault,loadAudience,crowd,hush,catalog,demo,importFile,importBuffer,chart,ctx,play,time,pause,stop,energy,sfx,volume}
})()

