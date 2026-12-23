// Original Riffline fingering pass. No quantisation here. Every state in a
// column represents a different fingering of the same audible attack.
window.Phrasing=(()=>{
 const drum={kick:0,snare:.53,hat:1}
 const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v))
 const percussion=n=>Object.hasOwn(drum,n.event)
 function frets(notes,song,role,d){
  if(!notes.length)return notes
  const last=2+d,span=last+1,beat=60/(song.bpm||120)
  const pitched=notes.filter(n=>!percussion(n)&&Number.isFinite(n.pitch)&&n.clarity>=.14)
  const sorted=pitched.map(n=>n.pitch).sort((a,b)=>a-b)
  const lo=sorted[Math.floor(sorted.length*.06)]||0,hi=sorted[Math.floor(sorted.length*.94)]||0
  const rank=new Map()
  for(let i=0;i<sorted.length;){
   let j=i+1
   while(j<sorted.length&&sorted[j]-sorted[i]<.8)j++
   const center=(i+j)/(2*sorted.length)
   for(;i<j;i++)rank.set(sorted[i],center)
  }
  const memo=new Map(),back=new Uint8Array(notes.length*span)
  let costs=new Float64Array(span),next=costs.slice(),prevAim=0,prevTrust=0
  for(let i=0;i<notes.length;i++){
   const n=notes[i],prev=notes[i-1],gap=prev?n.t-prev.t:Infinity
   const hit=percussion(n),known=!hit&&Number.isFinite(n.clarity)&&rank.has(n.pitch)
   const trust=known?clamp((n.clarity-.075)*3.5,.13,1):0
   const old=clamp(n.l/(d?4:2))
   const target=known?.48*rank.get(n.pitch)+.52*clamp((n.pitch-lo)/Math.max(5,hi-lo)):old
   const aim=last*(hit?drum[n.event]:old*(1-trust)+target*trust)
   const linked=gap<Math.max(.57,1.5*beat)
   const tonal=linked&&Math.min(trust,prevTrust)>.35&&prev.event===n.event
   const delta=tonal?n.pitch-prev.pitch:aim-prevAim
   const direction=Math.abs(delta)<(tonal?1.12:.46)?0:Math.sign(delta)
   const repeat=linked&&!hit&&prev.event===n.event&&!direction
   // Cache motifs by register, attack type, rhythm and contour. Reset cost
   // across rests, but keep this vocabulary for the next chorus.
   const key=trust>.38&&!hit?[n.event,Math.round(n.pitch/1.6),Math.round(clamp(gap/beat,0,2)*4),direction,Math.sign(Math.round((notes[i+1]?.pitch-n.pitch)/2))||0].join('/'):null
   if(key&&!memo.has(key))memo.set(key,aim)
   const anchor=key?memo.get(key):aim
   for(let j=0;j<span;j++){
    const base=(j-aim)**2*(hit?28:.85)+(j-anchor)**2*(key?.68:.05)
    let best=Infinity
    for(let k=0;k<span;k++){
     const step=j-k,jump=Math.abs(step)
     let penalty=0
     if(linked){
      const reach=gap<[.55,.33,.215][d]?1:gap<.39?2:3
      penalty=.055*jump+Math.max(0,jump-reach)**2*(hit?.22:gap<.23?2.9:1.17)
      if(gap<.24&&jump>2)penalty+=10000
      if(!hit&&!percussion(prev)){
       if(repeat&&jump)penalty+=tonal?8:2
       if(direction&&direction!==Math.sign(step))penalty+=(tonal?3.4:1.55)*(jump?2.6:1)
      }
     }
     const cost=costs[k]+penalty
     if(cost<best){best=cost;back[i*span+j]=k}
    }
    next[j]=best+base
   }
   const tmp=costs;costs=next;next=tmp;prevAim=aim;prevTrust=trust
  }
  let state=costs.indexOf(Math.min(...costs))
  for(let i=notes.length-1;i>=0;i--){
   if(!notes[i].lanes)notes[i].l=state;state=back[i*span+state]
  }
  recall(notes,beat)
  return notes
 }
 // A chorus returning in another section should feel familiar. Remember
 // exact four-onset cells. Only replay if compatible with both neighbours.
 function recall(notes,beat){
  const motifs=new Map()
  const token=notes.map(n=>n.lanes?'':percussion(n)?n.event:n.clarity>=.23?n.event+Math.round(n.pitch):'')
  const fits=(a,b,x,y)=>{
   if(!a||!b||b.t-a.t>Math.max(.57,1.5*beat))return true
   if(b.t-a.t<.24&&Math.abs(x-y)>2)return false
   if(percussion(a)||percussion(b)||a.event!==b.event||a.clarity<.23||b.clarity<.23)return true
   const delta=b.pitch-a.pitch
   return Math.abs(delta)<1.12?x===y:Math.sign(delta)===Math.sign(y-x)
  }
  for(let j=0;j<notes.length-3;j++){
   const first=notes[j]
   if(notes[j+3].t-first.t>2.5||!token[j]||!token[j+1]||!token[j+2]||!token[j+3])continue
   let key=token[j]
   for(let k=1;k<4;k++)key+='|'+token[j+k]+'@'+Math.round((notes[j+k].t-first.t)*12)
   let old=motifs.get(key)
   if(old==null){motifs.set(key,j);continue}
   if(first.t-notes[old+3].t<1)continue
   let same=true
   const value=k=>k<0||k>3?notes[j+k]?.l:notes[old+k].l
   for(let k=0;k<5;k++)if(!fits(notes[j+k-1],notes[j+k],value(k-1),value(k))){same=false;break}
   if(same)for(let k=0;k<4;k++)notes[j+k].l=notes[old+k].l
  }
 }
 function gestures(ns,song,role,d,chords){
  const beat=60/Math.max(55,song.bpm||120)
  const voiceMix=role===0&&/rap|hip.hop|trap|drill/i.test(song.style||'')

  let run=0,last=-Infinity
  for(let i=0;i<ns.length;i++){
   const n=ns[i],prev=ns[i-1],next=ns[i+1],gap=prev?n.t-prev.t:Infinity
   const before=gap-(prev?.hold||0),after=(next?.t??song.duration)-n.t
   if(n.lanes){last=n.t;run=0;continue}
   const jump=prev?Math.abs(n.l-prev.l):0
   const sung=n.event==='vocals'&&prev?.event==='vocals'
   const soft=sung||n.clarity>.24&&prev?.event===n.event
   const ornaments=n.event==='tone'&&n.clarity>.145&&prev?.clarity>.14&&role===0&&gap<beat*.64&&after<beat*.82
   const legato=d>0&&(soft||ornaments)&&gap<=Math.min(d===1?.334:.337,beat*.73)&&(prev.tap||after<beat*.9||sung)&&!(n.event==='tone'&&role===1&&gap>beat*.53)
   const permitted=prev&&!prev.lanes&&!prev.hold&&!n.hold&&!n.accent&&!percussion(n)&&!percussion(prev)&&jump&&jump<=2
   n.tap=!!(permitted&&(n.tap||legato)&&gap<=Math.min(.365,beat*.85)&&run<d+2)
   n.hopo=!!(n.tap&&d&&!sung)
   run=n.tap?run+1:0
   if(!d||!chords||role===2||voiceMix&&n.event==='tone'||percussion(n)||n.event==='vocals'||n.event==='bass'||n.hold||n.tap||!n.accent||!next||!prev||next.tap||prev.lanes||n.t-last<(d===1?3.6:1.45))continue
   if(before<(d===1?.31:.205)||after<(d===1?.33:.22))continue
   // A beat or drop by itself is insufficient evidence of a chord.
   if(!(n.harmony>=(role===1?.38:.53)&&n.clarity>=.17))continue
   const triple=d===2&&role===1&&n.harmony>=.73&&n.clarity>.27&&before>.36&&after>.395&&n.t-last>5
   const width=triple||d===2&&role===1&&n.harmony>.58?2:1
   const low=clamp(n.l-Math.round(width*n.l/(2+d)),0,2+d-width)
   if(before<.25&&Math.max(Math.abs(prev.l-low),Math.abs(prev.l-low-width))>2||after<.25&&Math.max(Math.abs(next.l-low),Math.abs(next.l-low-width))>2)continue
   n.lanes=triple?[low,low+1,low+2]:[low,low+width]
   n.l=n.lanes.at(-1);last=n.t
  }
 }
 return {frets,gestures}
})()
