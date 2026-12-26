// SPDX-License-Identifier: MIT
'use strict'
// Online, every file is revalidated so a visitor never mixes two versions.
// Offline, the last complete copy is served. Only this site is ever cached:
// video players and other origins go straight to the network.
const store='riffline-web'
self.addEventListener('install',()=>self.skipWaiting())
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()))
const own=url=>new URL(url).origin===self.location.origin
self.addEventListener('message',e=>{
 const list=Array.isArray(e.data?.keep)?e.data.keep.filter(u=>typeof u==='string'&&own(u)):[]
 e.waitUntil((async()=>{
  const cache=await caches.open(store)
  for(const url of list){
   if(await cache.match(url,{ignoreSearch:true}))continue
   try{const r=await fetch(url);if(r.ok)await cache.put(url,r)}catch{}
  }
 })())
})
self.addEventListener('fetch',e=>{
 const {request}=e
 if(request.method!=='GET'||!own(request.url)||request.headers.has('range'))return
 e.respondWith((async()=>{
  const cache=await caches.open(store)
  try{
   const r=await fetch(request.mode==='navigate'?request:new Request(request,{cache:'no-cache'}))
   if(r.ok)e.waitUntil(cache.put(request,r.clone()))
   return r
  }catch(error){
   const saved=await cache.match(request,{ignoreSearch:true})
   if(saved)return saved
   throw error
  }
 })())
})
