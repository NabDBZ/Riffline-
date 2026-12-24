// Auditions use a separate gain and clock source. They never modify the transport.
window.Audition=(()=>{
'use strict'
const ctx=Music.ctx,cache=new Map(),pages=['shelf','shelfAlbum','arenaRoad','arenaSetup','rushSetup','seasonSetup','lobby','face52Setup']
let ticket=0,timer=0,request=null,current=null,voice=null,asleep=false,error=false
const stations=['home','market','marketShow','locker','arenaHub','rushHub','seasonHub','face52Home']
const radioPage=p=>stations.includes(p)
let mix=[],broadcast=false,spin=0
const failed=new Set()
function nextTrack(){
 const pool=songs().filter(s=>!failed.has(s.id)&&s.duration>1)
 if(!pool.length)return null
 if(!mix.length){
  mix=pool.map(s=>s.id)
  for(let i=mix.length-1;i;i--){
   const j=Math.floor(Math.random()*(i+1))
   ;[mix[i],mix[j]]=[mix[j],mix[i]]
  }
 }
 const omit=[current?.id,chosen()?.id]
 let i=mix.findIndex(x=>!omit.includes(x))
 if(i<0)i=mix.findIndex(x=>x!==current?.id)
 const id=mix.splice(Math.max(0,i),1)[0]
 return pool.find(s=>s.id===id)||pool[0]
}
function skip(){
 if(!broadcast||!cfg.excerpts||asleep)return
 spin++;sync(true)
}
function radio(){
 return '<div class="radio47"><button id="listen" onclick="Audition.toggle()" title="Extraits · M"><span>♫</span> <b id="tune"></b></button><button title="Extrait suivant · N" onclick="Audition.skip()">▸▸</button></div>'
}

const tag=s=>'data-listen="'+safe(s.id)+'"'
function bar(){
 if(radioPage(page))return radio()
 if(!pages.includes(page))return ''
 return '<button id="listen" onclick="Audition.toggle()" title="Activer ou couper les extraits · touche M, ou orange hors liste des titres" aria-label="Extraits musicaux"><i><b></b><b></b><b></b><b></b><b></b></i><span id="tune"></span><small>M</small></button>'
}
function info(){
 const e=$('listen');if(!e)return
 e.classList.toggle('playing',!!voice)
 e.classList.toggle('silent',!cfg.excerpts)
 e.setAttribute('aria-pressed',String(cfg.excerpts))
 $('tune').textContent=current&&cfg.excerpts&&!error?current.title:Lang.text(!cfg.excerpts?'Extraits coupés':error?'Extrait indisponible':'Extraits')
}
function stop(){
 ticket++;clearTimeout(timer);request?.abort();request=null
 current=null;error=false;broadcast=false
 if(voice){
  const {source,bus}=voice,t=ctx.currentTime
  bus.gain.setTargetAtTime(0,t,.021)
  try{source.stop(t+.13)}catch{}
  voice=null
 }
 info()
}
function enter(p){if(!pages.includes(p)&&!radioPage(p))stop()}
function sync(force=false){
 if(asleep||!pages.includes(page)&&!radioPage(page)||!cfg.excerpts){if(current)stop();info();return}
 const id=active[focus]?.dataset.listen||((page==='seasonSetup'||page==='lobby'||page==='rushSetup')?chosen().id:page==='arenaSetup'?ui.querySelector('[data-listen]')?.dataset.listen:null)
 const mixPage=radioPage(page)||mode!=='retro'&&(!active[focus]?.dataset.listen&&['lobby','arenaSetup','seasonSetup','rushSetup'].includes(page))
 if(mixPage&&broadcast&&current&&!force&&!error){info();return}
 const s=mixPage?nextTrack():id&&songs().find(x=>x.id===id)
 if(!force&&mixPage===broadcast&&s&&current?.id===s.id&&!error){info();return}
 stop()
 if(!s)return
 current=s;broadcast=mixPage;info()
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
  if(mode==='retro'&&page==='lobby'&&Retro.bank()<3){
   const fx=await CartAudio.render(ctx,buffer,Retro.bank(),[],offset,17,()=>k===ticket)
   if(k!==ticket||!fx)return
   buffer=fx;offset=0
  }
  play(buffer,offset,k)
 }catch(e){if(k===ticket){error=true;info();if(broadcast){failed.add(s.id);timer=setTimeout(skip,660)}}}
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
 const level=loudness(buffer,offset)*(broadcast?.45:1)
 source.buffer=buffer;source.connect(env);env.connect(bus);bus.connect(Music.master)
 gain.setValueAtTime(0,t)
 gain.linearRampToValueAtTime(level,t+Math.min(.36,(end-t)/4))
 gain.setValueAtTime(level,end-Math.min(.8,(end-t)/4))
 gain.linearRampToValueAtTime(0,end)
 source.onended=()=>{
  source.disconnect();env.disconnect();bus.disconnect()
  if(k===ticket){voice=null;info();timer=setTimeout(broadcast?skip:()=>play(buffer,offset,k),320)}
 }
 source.start(t,offset,end-t)
 voice={source,bus};info()
}
function toggle(){cfg.excerpts=!cfg.excerpts;saveCfg();sync()}
function sleep(v){asleep=v;if(v)stop();else sync()}
return {sync,stop,enter,sleep,toggle,tag,bar,skip,radio}
})()
