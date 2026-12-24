// Chromium Gamepad → the same atomic mask as the Mac receiver.
window.PCControls=(()=>{
 const bits=[4096,8192,16384,32768,256,512,2048,64,32,16,128,1024,1,2,4,8]
 const mask=p=>bits.reduce((m,bit,i)=>p.buttons[i]?.pressed?m|bit:m,0)
 function start(){
  let live=null,last=0,axes='',second=0,partnerIndex=null
  function tick(){
   requestAnimationFrame(tick)
   const pads=Array.from(navigator.getGamepads?.()||[]).filter(p=>p?.connected)
   const pad=pads.find(p=>/guitar|kramer|1430/i.test(p.id))||pads.find(p=>p.index===live)||pads[0]
   const partner=pads.find(p=>p!==pad)
   if(partnerIndex!==null&&partnerIndex!==partner?.index&&document.hasFocus()){
    if(page==='game'&&session?.p2)pauseGame()
    second=0
   }
   partnerIndex=partner?.index??null
   const extra=partner&&document.hasFocus()?mask(partner):0
   if(extra!==second){second=extra;window.kramerSecond?.(extra,partner?.timestamp?Math.max(0,performance.now()-partner.timestamp):0)}
   if(!pad||!document.hasFocus()){
    if(live!==null){syncKramer(0);live=null;last=0;axes='';if(!pad)device('')}
    return
   }
   const now=mask(pad)
   if(live!==pad.index){
    live=pad.index;last=now;device(/guitar|kramer|1430/i.test(pad.id)?'Guitare · USB actif':'Manette PC · USB actif')
    syncKramer(now)
   }else if(now!==last){
    last=now;kramer(now,pad.timestamp?Math.max(0,performance.now()-pad.timestamp):0)
   }
   const a=[...pad.axes.map(x=>Math.round((x+1)*32767.5)),...pad.buttons.slice(6,8).map(b=>Math.round(b.value*65535))]
   if(String(a)!==axes){axes=String(a);window.kramerAxes?.(a)}
  }
  requestAnimationFrame(tick)
 }
 return {start,mask}
})()
