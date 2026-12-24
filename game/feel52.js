// Feel the Music. Every target is an existing onset. This module only reads
// analysis and the in-memory track; it does not create, seek or resample audio.
window.Feel52=(()=>{
'use strict'
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
const drumming=e=>e==='kick'||e==='snare'||e==='hat'
const en=()=>typeof Lang!=='undefined'&&Lang.english()
const tr=(fr,english)=>en()?english:fr
const names=[['vert','green'],['rouge','red'],['jaune','yellow'],['bleu','blue'],['orange','orange']]
const lane=i=>tr(...names[i]).toUpperCase()
const config=()=>typeof cfg==='undefined'?{}:cfg
const keys=()=>typeof held==='undefined'?new Set():held
const noteBeat=s=>60/clamp(s.bpm||120,50,250)
function genre(s){
 const style=[s.style,s.genre].join(' ').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
 return /metal|hard rock|punk|thrash|core/.test(style)?'heavy':
  /rap|hip.?hop|drill|trap/.test(style)?'rap':/funk|soul|disco|groove/.test(style)?'funk':
  /blues|jazz|ballade|acousti/.test(style)?'blues':/electro|synth|dance|edm|techno/.test(style)?'electro':
  /pop|r&b/.test(style)?'pop':'rock'
}
function attacks(song,part,fallback){
 const rows=song.charts?.[part]?.[2]
 if(rows?.length)return rows.map(([t,l,h,a,event,accent,p,q,b])=>({t:t/1000,l,hold:h/1000,tap:!!a,event,accent:!!accent,pitch:p?p/10:null,clarity:(q||0)/100,harmony:(b||0)/100}))
 if(song.parts?.[part]?.length&&typeof Music!=='undefined'){
  const ns=Music.chart(song,part,2)
  if(ns?.length)return ns
 }
 return fallback
}
// Imported tracks can have no explicit stem tags. Compare the transient's
// sub, middle and noise bands at the original sample rate. Read a single
// channel for a few milliseconds, once at load, never inside the input loop.
function probe(buffer){
 if(!buffer?.numberOfChannels||!buffer.sampleRate||!buffer.getChannelData)return null
 const pcm=buffer.getChannelData(0),sr=buffer.sampleRate
 const bass=1-Math.exp(-2*Math.PI*155/sr),air=1-Math.exp(-2*Math.PI*3200/sr)
 return t=>{
  const from=Math.max(0,Math.floor((t-.003)*sr)),end=Math.min(pcm.length,Math.ceil((t+.035)*sr))
  let low=0,mid=0,l=0,m=0,h=0
  for(let i=from;i<end;i++){
   const x=pcm[i]
   low+=bass*(x-low);mid+=air*(x-mid)
   l+=low*low;m+=(mid-low)**2;h+=(x-mid)**2
  }
  if(l+m+h<1e-7)return null
  return h>.21*m&&h>.12*l?'hat':l>1.38*m?'kick':'snare'
 }
}
function classify(n,read){
 if(drumming(n.event))return n.event
 if(n.event==='bass')return 'kick'
 const band=read?.(n.t)
 if(band)return band
 // If the host has no PCM, retain rhythmic position and spectral register.
 return n.l<=1?'kick':n.l>=3?'hat':'snare'
}
// Greedy spacing in nested passes: higher levels add articulation, never
// erasing the accents the player learned at a lower difficulty.
function simplify(events,d,beat){
 const spacing=[clamp(.93*beat,.39,.59),clamp(.51*beat,.22,.31),clamp(.29*beat,.126,.164)]
 const sorted=events.sort((a,b)=>b.priority52-a.priority52||a.t-b.t)
 const chosen=[],seen=new Set()
 for(let level=0;level<=d;level++){
  const step=spacing[level],taken=new Map(chosen.map(n=>[Math.floor(n.t/step),n.t]))
  for(const n of sorted){
   if(seen.has(n))continue
   const i=Math.floor(n.t/step)
   if(taken.has(i)||n.t-(taken.get(i-1)??-Infinity)<step||(taken.get(i+1)??Infinity)-n.t<step)continue
   seen.add(n);taken.set(i,n.t);chosen.push(n)
  }
 }
 return chosen.sort((a,b)=>a.t-b.t)
}
function instrument(g,id){
 const {song,diff:d,from,to}=g,beat=noteBeat(song)
 const groove=id==='groove',pool=[]
 const read=groove?probe(song.buffer):null
 const parts=groove?['rhythm','bass','lead']:['lead','rhythm','bass']
 for(const [i,part] of parts.entries()){
  const ns=attacks(song,part,i?[]:g.notes)
  for(const v of ns){
   if(!Number.isFinite(v.t)||v.t<from||v.t>=to)continue
   const vocal=v.event==='vocals',drum=drumming(v.event)
   if(i!==0&&(groove?!drum&&v.event!=='bass':!vocal))continue
   if(!groove&&drum)continue
   const n={...v,hold:groove?0:v.hold||0,tap:false,hopo:false}
   delete n.lanes
   const drop=(song.drops||[]).some(t=>Math.abs(t-v.t)<.075)
   n.drop=drop;n.accent=!!v.accent||drop
   if(groove){
    n.event=classify(v,read)
    n.priority52=(drum?11:v.event==='bass'?6:4)+(n.event==='kick'?2:n.event==='snare'?1:0)-i*.2
   }else{
    n.priority52=(vocal?14:5)+Math.min(1.5,2*(n.clarity||0))+(n.hold?1:0)-i*.2
   }
   n.priority52+=drop?7:n.accent?3:0
   pool.push(n)
  }
 }
 // No identified voice: let the lead instrument carry the phrasing. A
 // completely percussive track still keeps its existing playable attacks.
 if(!pool.length)return g.notes
 // In a sung passage leave the space around each syllable intact. The
 // melody takes over in instrumental interludes and on untagged imports.
 let candidates=pool
 if(!groove){
  const phrase=pool.filter(n=>n.event==='vocals').sort((a,b)=>a.t-b.t)
  if(phrase.length){
   const room=clamp(.72*beat,.24,.41)
   let j=0
   candidates=pool.sort((a,b)=>a.t-b.t).filter(n=>{
    if(n.event==='vocals'||n.drop)return true
    while(j<phrase.length&&phrase[j].t<n.t-room)j++
    return j===phrase.length||phrase[j].t>n.t+room
   })
  }
 }
 const list=simplify(candidates,d,beat)
 if(groove){
  // Drum colours never move between sections. Extra frets are rim and crash.
  for(const n of list)n.l=n.event==='kick'?0:n.event==='snare'?1:2
  for(let i=0;i<list.length;i++){
   const n=list[i],prev=list[i-1],next=list[i+1]
   const accent=n.event==='snare'&&d?3:n.event==='hat'&&d===2?4:n.l
   const reachable=a=>!a||Math.abs(a.t-n.t)>=.24||Math.abs(a.l-accent)<=2
   if(n.accent&&reachable(prev)&&reachable(next))n.l=accent
   n.pad52=n.l
  }
 }else{
  for(const n of list)n.l=clamp(Math.round(n.l*(d?1:.5))||0,0,d?4:2)
  Phrasing.frets(list,song,0,d)
  for(let i=0;i<list.length;i++){
   const n=list[i],prev=list[i-1]
   n.hold=Math.max(0,Math.min(n.hold,(list[i+1]?.t??to)-n.t-.115))
   if(n.hold<.28)n.hold=0
   n.tap=!!(d&&prev&&!prev.hold&&!n.hold&&!n.accent&&n.l!==prev.l&&Math.abs(n.l-prev.l)<=2&&n.t-prev.t<Math.min(.35,.82*beat))
  }
  Phrasing.gestures(list,song,0,d,false)
  for(const n of list)if(n.tap)n.hopo=false
 }
 for(const n of list)delete n.priority52
 return list
}
const noExtra=new Set(['tutorial','overdrive','arena'])
const special=new Set(['coop','ghost','memory','replay'])
const empty=()=>({count:0,points:0,streak:0,previous:-2,choice:-1,pending:null})
function arrange(g,mode,id=''){
 if(mode!=='face52')id=''
 if(!g?.notes?.length||noExtra.has(mode)||special.has(id)||g.song.mixNotes)return
 const front=id==='frontman',groove=id==='groove'
 if(front||groove){
  const ns=instrument(g,id)
  if(ns!==g.notes&&ns.length){
   g.notes.length=0
   for(const n of ns)g.notes.push(n)
  }
 }
 const active=config().feel52!==false
 if(!active&&!front&&!groove)return
 const s=g.feel52={...empty(),id,active,style:genre(g.song),loop:g.loop}
 if(!active)return
 decorate(g,s)
}
function decorate(g,s){
 const ns=g.notes,d=g.diff,beat=noteBeat(g.song),groove=s.id==='groove'
 const heavy=s.style==='heavy',rock=s.style==='rock',funk=s.style==='funk'
 const melodic=s.id==='frontman'||s.style==='blues'||s.style==='pop'
 const allowChords=config().chords40!==false
 const soloMin=Math.max(8,beat*22)
 let lastFeature=-Infinity,lastSolo=-Infinity
 const plain=n=>n&&!n.lanes&&!n.hold&&!n.tech52
 const linked=(a,b)=>b.t-a.t<=Math.min(.32,.79*beat)&&b.t-a.t>=.105
 // Reward a strong last attack rather than extending the song to insert one.
 if(ns.length>=5)ns.at(-1).tech52='finish'
 if(!d)return
 // Recognizable ABAB trills and rapid repeated strokes use actual attacks.
 for(let i=0;i<ns.length-2;i++){
  const a=ns[i],b=ns[i+1],c=ns[i+2],e=ns[i+3]
  if(!plain(a)||!plain(b)||!plain(c)||a.l!==c.l||!linked(a,b)||!linked(b,c))continue
  const trilling=a.l!==b.l
  if(trilling&&(groove||!plain(e)||e.l!==b.l||Math.abs(a.l-b.l)>2||!linked(c,e)||[a,b,c,e].some(n=>drumming(n.event)||n.accent)))continue
  if(!trilling&&(!g.strum&&!groove||c.t-a.t>(heavy||groove?.57:.48)))continue
  let end=i
  while(end<ns.length&&plain(ns[end])&&(!trilling||!ns[end].accent)&&ns[end].l===((end-i)%2?b.l:a.l)&&(end===i||linked(ns[end-1],ns[end])))end++
  for(let j=i;j<end;j++){
   const n=ns[j]
   n.tech52=trilling?'trill':'tremolo';n.chain52=j-i
   n.tap=trilling&&j>i;n.hopo=false
  }
  i=end-1
 }
 for(let i=0;i<ns.length;i++){
  const n=ns[i],prev=ns[i-1],next=ns[i+1],after=ns[i+2]
  if(n.tech52||n.lanes||!prev||!next)continue
  const gap=n.t-prev.t,space=next.t-n.t
  if(n.hold){
   if(!groove&&n.hold>=.48&&!drumming(n.event)&&n.t-lastFeature>beat*2){
    n.tech52='bend';lastFeature=n.t
   }
   continue
  }
  if(groove)continue
  const connected=prev.t+(prev.hold||0),room=n.t-connected
  const tonal=!drumming(n.event)&&!drumming(prev.event)
  if(n.tap&&plain(prev)&&tonal&&Math.abs(n.l-prev.l)===1&&gap<=Math.min(.36,.82*beat)&&!n.accent){
   n.tech52='slide';n.from52=prev.l;n.at52=prev.t;n.hopo=false
   continue
  }
  if(n.t-lastFeature<beat*(d===1?3.8:1.8)||n.tap)continue
  // Two equally valid lines through a short melodic phrase. Timestamps are
  // shared and both paths follow the same rising/falling intervals.
  if(d===2&&tonal&&g.role!==2&&n.t-lastSolo>soloMin&&room>.19&&space<beat*1.2&&
     (melodic||rock||heavy)&&after&&ns[i+3]&&!ns[i+3].tap&&
     [n,next,after].every(v=>plain(v)&&!v.drop&&v.event!=='vocals'&&!drumming(v.event))&&
     Math.abs(n.l-next.l)+Math.abs(next.l-after.l)>=2&&after.t-next.t<=beat*1.35){
   const low=Math.min(n.l,next.l,after.l),high=Math.max(n.l,next.l,after.l)
   const shift=high<2+d?1:low>0?-1:0
   if(shift){
    for(const m of [n,next,after]){
     m.tech52='solo';m.alt52=m.l+shift;m.tap=false;m.hopo=false
    }
    lastSolo=lastFeature=after.t;i+=2;continue
   }
  }
  if(!g.strum||n.drop||next.tap||next.lanes||room<.18)continue
  if(config().open52!==false&&d===2&&space>.245&&room>.24&&
    (n.event==='kick'||g.role===2&&n.l===0||heavy&&n.l===0&&n.accent)){
   n.tech52='open'
  }else if(allowChords&&d===2&&plain(next)&&space>.235&&space<.68&&tonal&&
    next.l>n.l&&next.l-n.l<=2&&!next.tap&&!next.drop&&!drumming(next.event)&&
    !n.accent&&((n.harmony||0)>.16||g.role===2||melodic)){
   n.tech52='anchor';n.until52=next.t
   next.tech52='cross';next.anchor52=n.l
  }else if(allowChords&&n.l>=1&&n.accent&&space>.23&&room>.24&&
    !drumming(n.event)&&n.event!=='vocals'&&g.role!==2){
   n.tech52='risk';n.risk52=n.l-1
  }else if((heavy||rock||funk||g.role===1)&&space>.18&&space<Math.min(.48,beat*1.15)&&
    (prev.l===n.l||next.l===n.l||n.event==='guitar')&&!n.accent){
   n.tech52='mute'
  }
  if(n.tech52)lastFeature=n.t
 }
}

function label(g){
 if(g?.feel52?.id==='groove')return 'Groove Machine'
 if(g?.feel52?.id==='frontman')return g.notes.some(n=>n.event==='vocals')?'Frontman':tr('Frontman · Mélodie','Frontman · Melody')
 return ''
}
function fretted(n,l){
 return n.tech52==='open'?l<0:l===n.l||l===n.alt52
}
function played(g,n,l,input){
 const s=g.feel52
 if(!s)return
 s.byFret=input<5
 if(n.tech52==='solo')s.choice=l
}
const pads=[['GROSSE CAISSE','KICK'],['CAISSE CLAIRE','SNARE'],['CHARLESTON','HI-HAT'],['CERCLAGE','RIMSHOT'],['CYMBALE','CRASH']]
const titles={
 slide:['Glissé','Slide'],trill:['Trille','Trill'],tremolo:['Trémolo','Tremolo'],
 open:['À vide','Open'],bend:['Vibrato','Bend'],mute:['Étouffé','Muted'],
 anchor:['Ancre','Anchor'],cross:['Double tenue','Double sustain'],
 solo:['Solo libre','Free solo'],risk:['Pari','Risk'],finish:['Final','Finisher']
}
function hint(g,n,dt){
 const s=g.feel52
 if(!s)return ''
 if(g.sustain)return g.sustain.tech52==='bend'?tr('TIENS + VIBRATO','HOLD + BEND'):''
 if(!n||dt>.86)return ''
 const pick=g.strum?'↓  ':''
 if(s.id==='groove'&&n.pad52!=null){
  return pick+tr(...pads[n.pad52])+(n.tech52==='tremolo'?' ×'+(n.chain52+1):'')
 }
 if(s.id==='frontman'&&!n.tech52&&!n.hold){
  const voice=n.event==='vocals'?tr('VOIX','VOCALS'):tr('MÉLODIE','MELODY')
  return (g.strum&&n.tap?'◎  ':pick)+voice
 }
 switch(n.tech52){
  case 'open':return tr('↓  À VIDE','↓  OPEN STRUM')
  case 'slide':return tr('GLISSE → ','SLIDE → ')+lane(n.l)
  case 'anchor':return pick+tr('GARDE ','HOLD ')+lane(n.l)
  case 'cross':return pick+lane(n.anchor52)+' + '+lane(n.l)
  case 'trill':return !n.chain52?pick+tr('TRILLE','TRILL'):tr('◎  ALTERNE','◎  ALTERNATE')
  case 'tremolo':return pick+tr('TRÉMOLO','TREMOLO')
  case 'bend':return pick+tr('TIENS + VIBRATO','HOLD + BEND')
  case 'mute':return pick+tr('RELÂCHE VITE','QUICK RELEASE')
  case 'risk':return pick+'★ + '+lane(n.risk52)
  case 'solo':return pick+lane(n.l)+tr(' OU ',' OR ')+lane(n.alt52)
  case 'finish':return (g.strum&&!n.tap?pick:'')+tr('FINAL','FINISHER')+(n.hold?tr(' · TIENS',' · HOLD'):'')
 }
 return ''
}
function reward(g,n,points){
 const s=g.feel52
 s.points+=points;s.count++;g.score+=points
 return tr(...titles[n.tech52])+' +'+points
}
function tick(g,t,fingers=keys()){
 const s=g.feel52
 if(!s?.active)return
 if(g.loop!==s.loop){Object.assign(s,empty(),{loop:g.loop});return}
 const p=s.pending
 if(!p)return
 const n=p.note
 if(t>p.until||p.errors!==g.mistakes){s.pending=null;return}
 if(n.tech52==='anchor'){
  if(!fingers.has(n.l))s.pending=null
  return
 }
 const good=n.tech52==='mute'?!fingers.has(n.l):g.sustain?.t===n.t&&g.drive?.bend>.18
 if(good){
  const text=reward(g,n,n.tech52==='bend'?75:35)
  s.pending=null
  if(typeof flash==='function')flash(text,'perfect')
 }
}
function hit(g,n,perfect,fingers=keys()){
 const s=g.feel52
 if(!s?.active)return ''
 if(g.loop!==s.loop)Object.assign(s,empty(),{loop:g.loop})
 const p=s.pending
 s.pending=null
 const consecutive=s.previous===g.idx-2&&s.errors===g.mistakes
 s.previous=g.idx-1;s.errors=g.mistakes
 const tech=n.tech52
 if(!tech)return ''
 switch(tech){
  case 'anchor':
  case 'bend':
  case 'mute':{
   const time=n.t+(g.times?.at(-1)||0)*.001*g.rate
   s.pending={note:n,errors:g.mistakes,until:tech==='anchor'?n.until52+g.window+.16:tech==='mute'?time+.15*g.rate:n.t+n.hold}
   return tech==='anchor'?tr('Garde ','Hold ')+lane(n.l):tech==='bend'?tr('Vibrato !','Bend!'):tr('Relâche !','Release!')
  }
  case 'cross':
   if(consecutive&&p?.note.tech52==='anchor'&&fingers.has(n.anchor52))return reward(g,n,95)
   break
  case 'slide':
   if(consecutive&&(!g.strum||s.byFret))return reward(g,n,35)
   break
  case 'trill':
  case 'tremolo':
   if(!n.chain52)s.streak=1
   else s.streak=consecutive?s.streak+1:1
   if(s.streak>=3)return reward(g,n,Math.min(85,15*s.streak))
   return tr(...titles[tech])+' ×'+s.streak
  case 'open':return reward(g,n,perfect?50:20)
  case 'solo':return reward(g,n,s.choice===n.alt52&&perfect?65:35)
  case 'risk':if(perfect&&fingers.has(n.risk52))return reward(g,n,100);break
  case 'finish':return reward(g,n,perfect?175:75)
 }
 return ''
}
function summary(g){
 const s=g.feel52
 return s?.count?tr(' · Gestes ',' · Techniques ')+s.count+' (+'+s.points+')':''
}


// The stage owns projection and buffers. Use its drawing primitives so
// low-FX, fallback canvas and WebGL share timing and fret positioning.
const plum=[.65,.25,1],lilac=[.94,.82,1],charcoal=[.07,.035,.13]
function draw(s,first,last,kit){
 const ns=s.notes
 if(!ns||!last||!(s.speed>0))return
 const {strip,line,quad,pixel,xyz,colors,white,black,houseGold:gold,iceBlue:ice,aspect,railPitch,sy}=kit
 const beam=(x,z,x1,z1,r,c,a)=>{
  if(z1<0||z>1)return
  const p=Math.max(0,z),q=Math.min(1,z1)
  if(q<=p)return
  const step=(x1-x)/(z1-z)
  const l=x+step*(p-z),h=x1+step*(q-z1)
  quad(xyz(l-r,.016,p),xyz(l+r,.016,p),xyz(h+r,.016,q),xyz(h-r,.016,q),c,a)
 }
 const pill=(x,y,w,h,c)=>quad(pixel(x-w,y-h),pixel(x+w,y-h),pixel(x+w,y+h),pixel(x-w,y+h),c)
 const diamond=(x,y,r,c)=>{
  const half=r/aspect
  quad(pixel(x-half,y),pixel(x,y-r),pixel(x+half,y),pixel(x,y+r),c)
 }
 const star=(x,y,w)=>{
  for(let j=0;j<5;j++){
   const a=j*Math.PI*.4-Math.PI/2,b=a+Math.PI*.2
   const point=(t,r)=>pixel(x+Math.cos(t)*r/aspect/w,y+Math.sin(t)*r/w)
   quad(pixel(x,y),point(b-Math.PI*.4,.014),point(a,.034),point(b,.014),gold)
  }
  diamond(x,y,.008/w,white)
 }
 for(let i=last-1;i>=Math.max(0,first-1);i--){
  const n=ns[i],tech=n.tech52
  if(!tech)continue
  const z=(n.t-s.time)/s.speed
  if(tech==='anchor'){
   const end=(n.until52-s.time)/s.speed,col=colors[n.l],center=n.l-2
   if(i<first&&!s.held?.has(n.l))continue
   beam(center,z,center,end,.168,black,.98)
   beam(center,z,center,end,.128,col,.98)
   beam(center,z,center,end,.031,white,1)
   if(end>=0&&end<=1)strip(center-.21,center+.21,end-.004,end+.004,.05,col,1)
  }
  if(i<first||z<-.086||z>1)continue
  const w=1+2.2*z,x=.5+.11*(n.l-2)/w,y=.82-(z*railPitch+.075*sy)/w
  if(tech==='open'){
   const width=.11*((s.lanes||5)-.14)/2/w,m=.5+.11*((s.lanes||5)-5)/2/w
   pill(m,y,width,.029/w,black)
   pill(m,y,width-.003/w,.024/w,lilac)
   pill(m,y,width-.006/w,.019/w,plum)
   for(const sign of [-1,1]){
    line(m+sign*.026/w,y-.01/w,m,y+.009/w,.004/w,white,1)
    line(m+sign*.039/w,y,m+sign*(width-.02/w),y,.0028/w,lilac,.92)
   }
  }else if(tech==='solo'){
   const x2=.5+.11*(n.alt52-2)/w
   for(const [u,col] of [[x,colors[n.l]],[x2,colors[n.alt52]]]){
    diamond(u,y,.051/w,black);diamond(u,y,.044/w,white);diamond(u,y,.04/w,col)
    diamond(u,y,.021/w,charcoal);diamond(u,y,.013/w,col)
   }
   const middle=(x+x2)*.5
   line(middle-.006/w,y+.019/w,middle+.006/w,y-.019/w,.006/w,black,.98)
   line(middle-.006/w,y+.019/w,middle+.006/w,y-.019/w,.003/w,white,1)
  }else if(tech==='slide'){
   let a=(n.at52-s.time)/s.speed,b=n.from52-2
   beam(b,a,n.l-2,z,.148,charcoal,.94)
   beam(b,a,n.l-2,z,.112,colors[n.l],.9)
   beam(b,a,n.l-2,z,.029,white,.94)
  }else if(tech==='risk'){
   const x2=.5+.11*(n.risk52-2)/w
   diamond(x2,y,.047/w,black)
   diamond(x2,y,.041/w,colors[n.risk52])
   diamond(x2,y,.033/w,charcoal)
   star(x2,y,w)
   for(let k=0;k<3;k++)pill(x2+(.03+.012*k)/w,y,.003/w,.0027/w,gold)
  }else if(tech==='finish'){
   for(const side of [-1,1]){
    const u=x+side*.076/w
    diamond(u,y,.04/w,black);star(u,y,w)
    line(x+side*.042/w,y,x+side*.054/w,y,.0028/w,gold,.95)
   }
  }else if(tech==='bend'){
   const limit=Math.min(.145,n.hold/s.speed)
   for(let j=0;j<8;j++){
    const u=n.l-2+(j%2?.3:.15),v=u+(j%2?-.15:.15)
    beam(u,z+limit*j/8,v,z+limit*(j+1)/8,.04,ice,.98)
   }
  }else if(tech==='mute'){
   for(let k=0;k<2;k++)pill(x+(.043+.012*k)/w,y,.003/w,.016/w,white)
  }else if(tech==='trill'||tech==='tremolo'){
   const k=tech==='trill'?1:2
   for(let j=0;j<k;j++){
    const u=x+(.04+.012*j)/w
    line(u-.003/w,y+.017/w,u+.003/w,y-.017/w,.004/w,black,1)
    line(u-.003/w,y+.017/w,u+.003/w,y-.017/w,.0026/w,k===1?ice:lilac,1)
   }
  }
 }
}


// A playable reference sheet with the same five colours and markings as
// the live highway. The diagrams are visual instructions only.
const guideData=[
 ['slide','Glissé','Slide','Gratte la première note. Suis le ruban vers la couleur voisine sans gratter à nouveau.','Strum the first note. Follow the ribbon to the next fret without strumming again.',1],
 ['trill','Trille','Trill','Gratte au départ puis alterne les deux couleurs au rythme des anneaux.','Strum once, then alternate the two frets as each ring arrives.',1],
 ['tremolo','Trémolo','Tremolo','Garde la couleur enfoncée et gratte chaque note, en alternant haut et bas.','Hold the fret and alternate upstrokes and downstrokes, one per note.',1],
 ['mute','Palm mute','Palm mute','Les deux traits blancs indiquent une note courte. Relâche la couleur dans les 150 ms pour le bonus.','White bars mark a short attack. Release the fret within 150 ms for a bonus.',1],
 ['open','À vide','Open strum','Sur la barre violette, relâche toutes les couleurs et donne un coup de médiator.','When the purple bar reaches you, lift all fingers and strum once.',2],
 ['bend','Vibrato','Bend','Tiens la note ondulée. Utilise la barre de vibrato calibrée ou V au clavier pour gagner le bonus.','Hold the wavy sustain. Use the calibrated whammy bar or press V on the keyboard to score the bonus.',1],
 ['anchor','Double tenue','Double sustain','Garde la première couleur enfoncée jusqu’à la seconde. Gratte la seconde note sans lâcher la première.','Keep the first fret held until the second note. Strum the second with both frets down.',2],
 ['solo','Solo libre','Free solo','Sur chaque paire de losanges, joue une seule des deux couleurs. Tu peux changer de chemin à chaque frappe.','Play one colour from each pair of diamonds. You can change paths with every hit.',2],
 ['risk','Note bonus','Risk note','Vise la note pleine. Pour le bonus, ajoute la couleur étoilée au même instant et réussis une frappe parfaite.','Hit the solid note. For a bonus, add the starred fret at the same time with perfect timing.',1],
 ['finish','Final','Finisher','Les deux étoiles annoncent la dernière note. Frappe avec précision et tiens la traînée éventuelle.','Two stars frame the final note. Aim for perfect timing and hold the tail if there is one.',0]
]
const swatches=['#44ef80','#ff364d','#ffdc27','#319aff','#ff7919']
function example(key){
 const pos=i=>48+76*i
 const stroke=(d,ink,width)=>'<path d="'+d+'" fill="none" stroke="'+ink+'" stroke-linecap="round" stroke-linejoin="round" stroke-width="'+width+'"/>'
 const at=(l,y,content)=>'<g transform="translate('+pos(l)+' '+y+')" fill="'+swatches[l]+'">'+content+'</g>'
 const gem=(l,y,tap=false)=>at(l,y,'<path d="M-24 0 -15 -12H15L24 0 15 12H-15Z" stroke="#fffce9" stroke-width="2"/>'+(tap?'<circle r="7" stroke="white" stroke-width="3" fill="#0e0c20"/>':stroke('M-9 -4 0 3 9 -4','#110f21',4)))
 const star=(l,y)=>at(l,y,'<path d="M0 -18 6 -6 19 -5 10 5 12 18 0 11 -12 18 -10 5 -19 -5 -6 -6Z" fill="#ffcf45" stroke="#fffaca" stroke-width="2"/>')
 let art=''
 switch(key){
  case 'slide':art=stroke('M124 159 200 57','#ffd724',16)+stroke('M124 159 200 57','#fffcf4',3)+gem(1,159)+gem(2,57,true);break
  case 'trill':for(let i=0;i<4;i++)art+=gem(1+i%2,177-47*i,i>0);break
  case 'tremolo':for(let i=0;i<4;i++){const y=177-i*47;art+=gem(2,y)+at(2,y,stroke('M30 10 35 -10 M38 10 43 -10','#dec8ff',3))}break
  case 'mute':art=gem(1,137)+at(1,137,stroke('M31 8V-8 M39 8V-8','#fff',4));break
  case 'open':art='<rect x="12" y="110" width="376" height="28" rx="5" stroke="#f6d6ff" stroke-width="4" fill="#9c40ea"/>'+stroke('M34 124H155 M245 124H366 M178 118 200 130 222 118','#fff',4);break
  case 'bend':art=stroke('M276 48V163','#319aff',17)+stroke('M287 48l13 14 -13 14 13 14 -13 14 13 14 -13 14','#8effff',5)+gem(3,163);break
  case 'anchor':art=stroke('M124 68V164','#ff364d',16)+stroke('M124 68V164','#fff',3)+gem(1,164)+gem(3,68);break
  case 'solo':for(const [l,y] of [[1,166],[2,108],[1,50]])art+=at(l,y,stroke('M33 12 43 -12','#fff',4))+[l,l+1].map(a=>at(a,y,'<path d="M0 -20 20 0 0 20 -20 0Z" stroke="white" stroke-width="2"/><circle r="7" fill="#111021"/>')).join('');break
  case 'risk':art=gem(3,128)+at(2,128,'<path d="M0 -25 25 0 0 25 -25 0Z" fill="#0e0d1d" stroke="#ffda38" stroke-width="4"/>')+star(2,128);break
  case 'finish':art=star(1,126)+star(3,126)+gem(2,126);break
 }
 const neck=swatches.map((c,i)=>stroke('M'+pos(i)+' 0V218',c+'40',2)+at(i,202,'<rect x="-28" y="-10" width="56" height="20" rx="7" stroke="'+c+'" stroke-width="3" fill="#0e0b18"/>')).join('')
 return '<svg class="f52Example" viewBox="0 0 400 225" aria-hidden="true">'+neck+'<g class="f52Move">'+art+'</g></svg>'
}
let backTo,selected52=0,selectedRow=0
function guide(back){backTo=back;show(0)}
function show(at=0){
 clear('feel52',backTo);selectedRow=at
 const [key,fr,english,desc,descEN,min]=guideData[selected52]
 const name=tr(fr,english)
 const chips=guideData.map(([tech,a,b],i)=>'<button class="'+(tech===key?'f52Current':'')+'" onclick="Feel52.choose('+i+')"><i>'+('0'+(i+1)).slice(-2)+'</i>'+tr(a,b)+'</button>').join('')
 const controls=choice(tr('Geste','Technique'),name,d=>choose(wrap(selected52+d,guideData.length)))+
  toggle('feel52',tr('Gestes avancés','Advanced techniques'),1)+toggle('open52',tr('Grattes à vide','Open strums'),2)+
  btn(tr('Retour','Back'),backTo,'cta')
 const lvl=tr(['Tous niveaux','Dès Intermédiaire','Difficile'][min],['All levels','Intermediate and up','Hard'][min])
 const modeName=['anchor','risk','open','mute','tremolo'].includes(key)?' · '+tr('Médiator','Strum'):''
 const panel='<div class="f52Demo"><small>'+lvl+modeName+'</small><h2>'+name+'</h2>'+example(key)+'<p>'+tr(desc,descEN)+'</p></div>'
 shell('<div class="f52Guide">'+panel+'<div><div class="f52Choices">'+chips+'</div><div class="stack">'+controls+'</div></div></div>',at,'<span class="hint">'+dot(2)+dot(3)+' '+tr('Modifier','Change')+'</span>')
}
function choose(i){if(guideData[i]){selected52=i;show(0)}}
function toggle(key,caption,index){
 const on=cfg[key]!==false
 return choice(caption,on?tr('Oui','On'):tr('Non','Off'),()=>{cfg[key]=!on;saveCfg();show(index)})
}
return {arrange,hit,tick,played,hint,fretted,label,draw,summary,guide,choose,restore:()=>show(selectedRow)}
})()
