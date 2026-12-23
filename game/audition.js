// Auditions use a separate gain and clock source. They never modify the transport.
window.Audition=(()=>{
'use strict'
const ctx=Music.ctx,cache=new Map(),pages=['shelf','shelfAlbum','arenaRoad','arenaSetup','rushSetup','seasonSetup','lobby']
let ticket=0,timer=0,request=null,current=null,voice=null,asleep=false,error=false
const tag=s=>'data-listen="'+safe(s.id)+'"'
function bar(){
 if(!pages.includes(page))return ''
 return '<button id="listen" onclick="Audition.toggle()" title="Activer ou couper les extraits · touche M, ou orange hors liste des titres" aria-label="Extraits musicaux"><i><b></b><b></b><b></b><b></b><b></b></i><span id="tune"></span><small>M</small></button>'
}
function info(){
 const e=$('listen');if(!e)return
 e.classList.toggle('playing',!!voice)
 e.classList.toggle('silent',!cfg.excerpts)
 e.setAttribute('aria-pressed',String(cfg.excerpts))
 $('tune').textContent=!cfg.excerpts?'Extraits coupés':error?'Extrait indisponible':current?current.title:'Extraits'
}
function stop(){
 ticket++;clearTimeout(timer);request?.abort();request=null
 current=null;error=false
 if(voice){
  const {source,bus}=voice,t=ctx.currentTime
  bus.gain.setTargetAtTime(0,t,.021)
  try{source.stop(t+.13)}catch{}
  voice=null
 }
 info()
}
function enter(p){if(!pages.includes(p))stop()}
function sync(){
 if(asleep||!pages.includes(page)||!cfg.excerpts){if(current)stop();info();return}
 const id=active[focus]?.dataset.listen||((page==='seasonSetup'||page==='lobby'||page==='rushSetup')?chosen().id:page==='arenaSetup'?ui.querySelector('[data-listen]')?.dataset.listen:null)
 const s=id&&songs().find(x=>x.id===id)
 if(s&&current?.id===s.id&&!error){info();return}
 stop()
 if(!s)return
 current=s;info()
 const k=ticket
 timer=setTimeout(()=>load(s,k),290)
}
async function load(s,k){
 try{
  await ctx.resume()
  if(k!==ticket)return
  let buffer=cache.get(s.id),offset=0
  const from=clamp(s.sampleAt??s.drops?.[0]??s.duration*.32,0,Math.max(0,s.duration-17))
  if(s.local44){
   request=new AbortController()
   buffer=await Crates.audio(s,request.signal)
  }else buffer=s.buffer||(await Music.demo(s.id)).buffer
  offset=from
  if(k!==ticket)return
  request=null
  play(buffer,offset,k)
 }catch(e){if(k===ticket){error=true;info()}}
}
function loudness(buffer,offset){
 const step=117,start=Math.floor(buffer.sampleRate*offset)
 const end=Math.min(buffer.length,start+17*buffer.sampleRate)
 let sum=0,count=0
 for(let c=0;c<buffer.numberOfChannels;c++){
  const samples=buffer.getChannelData(c)
  for(let j=start;j<end;j+=step){sum+=samples[j]*samples[j];count++}
 }
 return clamp(.138/Math.max(.02,Math.sqrt(sum/Math.max(1,count))),.23,.8)
}
function play(buffer,offset,k){
 if(k!==ticket)return
 const source=ctx.createBufferSource(),env=ctx.createGain(),bus=ctx.createGain()
 const t=ctx.currentTime,end=t+Math.min(17,buffer.duration-offset),gain=env.gain
 const level=loudness(buffer,offset)
 source.buffer=buffer;source.connect(env);env.connect(bus);bus.connect(Music.master)
 gain.setValueAtTime(0,t)
 gain.linearRampToValueAtTime(level,t+Math.min(.36,(end-t)/4))
 gain.setValueAtTime(level,end-Math.min(.8,(end-t)/4))
 gain.linearRampToValueAtTime(0,end)
 source.onended=()=>{
  source.disconnect();env.disconnect();bus.disconnect()
  if(k===ticket){voice=null;info();timer=setTimeout(()=>play(buffer,offset,k),320)}
 }
 source.start(t,offset,end-t)
 voice={source,bus};info()
}
function toggle(){cfg.excerpts=!cfg.excerpts;saveCfg();sync()}
function sleep(v){asleep=v;if(v)stop();else sync()}
return {sync,stop,enter,sleep,toggle,tag,bar}
})()
