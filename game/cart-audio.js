// Offline cartridge mix. The source, event times and Web Audio transport are immutable.
window.CartAudio=(()=>{
'use strict'
const banks=[
 {name:'Studio 16',hz:22050,steps:640,echo:.103,feedback:.135,edge:.27},
 {name:'Turbo FM',hz:16000,steps:255,echo:.071,feedback:.105,edge:.49},
 {name:'Pocket 8',hz:11025,steps:43,echo:0,feedback:0,edge:.69}
]
const yieldMain=()=>new Promise(resolve=>setTimeout(resolve,0))
async function render(ctx,buffer,index,notes=[],offset=0,seconds=Infinity,valid=()=>true){
 const bank=banks[index]
 if(!bank)return buffer
 const src=buffer.sampleRate,rate=Math.min(src,bank.hz),stride=src/rate
 const from=Math.round(Math.max(0,offset)*src),duration=Math.min(seconds,(buffer.length-from)/src)
 const count=Math.max(1,Math.round(duration*rate))
 const stereo=index!==2&&buffer.numberOfChannels>1
 const dest=ctx.createBuffer(stereo?2:1,count,rate)
 const left=buffer.getChannelData(0),right=buffer.numberOfChannels>1?buffer.getChannelData(1):left
 for(let c=0;c<dest.numberOfChannels;c++){
  const pcm=dest.getChannelData(c),delay=Math.floor((bank.echo+.019*c)*rate)
  let prev=0,smooth=0,low=0,phase=0,err=0
  const a=c?right:left,b=c?left:right
  let p=from
  // Integrate each sample cell for anti-aliasing. A slow envelope controls
  // the high voice, so a silent input cannot create an unrelated drone.
  for(let j=0;j<count;j++){
   if(j&&!(j%196608)){await yieldMain();if(!valid())return null}
   const end=Math.min(left.length,from+Math.round((j+1)*stride)),total=end-p
   let mono=0
   for(;p<end;p++)mono+=stereo?.85*a[p]+.15*b[p]:(a[p]+b[p])*.5
   const s=mono/Math.max(1,total)
   low+=(s-low)*.114
   const treble=s-low
   smooth+=.09*(Math.abs(treble)-smooth)
   phase+=.24+Math.min(.6,8*smooth)
   const grit=index===1?treble*(.22*Math.cos(phase+treble*6)) : index===2?Math.sign(treble)*Math.min(.22,smooth)*.66:0
   const x=s+.33*bank.edge*(s-prev)+grit+err*.28
   prev=s
   const q=Math.round(x*bank.steps)/bank.steps
   err=x-q
   const sum=q*(index===2?.83:.918)+(delay&&j>=delay?bank.feedback*pcm[j-delay]:0)
   pcm[j]=sum/(1+.22*Math.abs(sum))
  }
 }
 // Tune the console lead to the performed part. Skip unreliable pitches.
 for(const note of notes){
  if(!Number.isFinite(note.pitch)||note.pitch<27||note.pitch>97||note.clarity<.38)continue
  const start=Math.round((note.t-offset)*rate)
  if(start<0||start>=count)continue
  const hz=440*2**((Math.round(note.pitch)-69)/12)
  const phase=2*Math.PI*hz/rate
  const n=Math.min(count-start,Math.floor(rate*(.135+Math.min(1.75,note.hold||0))))
  let peak=0
  const data=dest.getChannelData(0)
  for(let k=0;k<Math.min(n,rate*.04);k+=7)peak=Math.max(peak,Math.abs(data[start+k]))
  const amp=Math.min(.086,peak*(note.accent?.27:.17))
  const channels=Array.from({length:dest.numberOfChannels},(_,i)=>dest.getChannelData(i))
  for(let k=0;k<n;k++){
   const t=k/rate,p=k*phase,env=amp*Math.min(1,t*260,(n-k)/(rate*.042))*(.5+.5*Math.exp(-t*12))
   const pulse=index===1?Math.sin(p+Math.sin(p*2)*1.82*Math.exp(-t*7)):
    index===2?(Math.sin(p)>.35?1:-.64):.76*Math.sin(p)+.24*Math.sin(3*p)
   const value=env*Math.round(pulse*15)/15
   for(const pcm of channels)pcm[start+k]=Math.max(-1,Math.min(1,pcm[start+k]+value))
  }
 }
 return dest
}
return {render,banks}
})()
