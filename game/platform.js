// SPDX-License-Identifier: MIT
// Where the game is running. The Windows and Mac hosts serve riffline:// and
// own the file picker. In a browser the same folder is a plain static site.
window.Platform=(()=>{
'use strict'
const native=!!(window.RifflinePC||window.webkit?.messageHandlers?.crates)
const web=!native&&/^https?:$/.test(window.location?.protocol||'')
const touch=web&&navigator.maxTouchPoints>0&&matchMedia('(pointer:coarse)').matches
const asset=key=>web?key+'.wav':'riffline://bundle/'+key
function installed(){return matchMedia('(display-mode:standalone),(display-mode:fullscreen)').matches||navigator.standalone===true}
function fullscreen(){
 const root=document.documentElement
 if(document.fullscreenElement)return document.exitFullscreen()
 if(!root.requestFullscreen){toast(Face52.t('Ajoute Riffline à l’écran d’accueil pour jouer en plein écran.','Add Riffline to your home screen to play full screen.'));return}
 root.requestFullscreen({navigationUI:'hide'}).then(()=>window.screen.orientation?.lock?.('landscape')).catch(()=>{})
}
if(web){
 const head=(tag,attrs)=>document.head.append(Object.assign(document.createElement(tag),attrs))
 head('link',{rel:'manifest',href:'manifest.webmanifest'})
 head('link',{rel:'apple-touch-icon',href:'icon-180.png'})
 head('link',{rel:'icon',href:'icon-192.png'})
 document.documentElement.classList.add('web')
 if(touch)document.documentElement.classList.add('touch')
 // Phones keep the audio clock suspended until a gesture, and iOS suspends it
 // again after a call or a trip to another app.
 try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch{}
 const wake=()=>{const ctx=window.Music?.ctx;if(ctx&&ctx.state!=='running')ctx.resume().catch(()=>{})}
 for(const kind of ['pointerup','touchend','keydown'])addEventListener(kind,wake,{capture:true,passive:true})
 document.addEventListener('visibilitychange',()=>{if(document.hidden){Audition.sleep(true);window.suspendGame()}else Audition.sleep(false)})
 addEventListener('load',async()=>{
  if(!navigator.serviceWorker||!window.isSecureContext)return
  try{
   await navigator.serviceWorker.register('sw.js')
   const worker=(await navigator.serviceWorker.ready).active
   const files=performance.getEntriesByType('resource').map(r=>r.name).filter(u=>u.startsWith(location.origin))
   // Crowd sounds load with the first song, so ask for them by name.
   const crowd=['cheer','applause','boo','rock','rap','metal','pop','blues','alt','rave','kop','lantern','punk','disco','rodeo'].map(k=>new URL(asset(k),location.href).href)
   worker?.postMessage({keep:[location.origin+location.pathname,...new Set([...files,...crowd])]})
  }catch{}
 })
}
return {native,web,touch,asset,fullscreen,installed}
})()
