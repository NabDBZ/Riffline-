// SPDX-License-Identifier: MIT
// Browser counterpart of win/library.cjs. A browser cannot reopen a file by its
// path, so the chosen file is copied to this device's private storage.
// Nothing is uploaded: there is no server side to this module.
window.WebCrates=(()=>{
'use strict'
if(!window.Platform?.web||!window.indexedDB)return null
const extensions=['flac','wav','mp3','m4a','ogg','opus','aac','aif','aiff'],limit=200*1024*1024
const pending=new Map()
let opening=null,dropped=null
const idOK=id=>typeof id==='string'&&/^local-[a-f0-9-]{36}$/.test(id)
const done=req=>new Promise((ok,no)=>{req.onsuccess=()=>ok(req.result);req.onerror=()=>no(req.error)})
function db(){
 return opening??=new Promise((ok,no)=>{
  const req=indexedDB.open('riffline-crates',1)
  req.onupgradeneeded=()=>{req.result.createObjectStore('songs',{keyPath:'id'});req.result.createObjectStore('files')}
  req.onsuccess=()=>ok(req.result)
  req.onerror=()=>{opening=null;no(req.error)}
 })
}
async function read(name,key){const s=(await db()).transaction(name).objectStore(name);return done(key===undefined?s.getAll():s.get(key))}
async function write(names,fn){
 const tx=(await db()).transaction(names,'readwrite')
 fn(tx)
 return new Promise((ok,no)=>{tx.oncomplete=()=>ok(true);tx.onabort=tx.onerror=()=>no(tx.error)})
}
function uuid(){
 if(crypto.randomUUID)return crypto.randomUUID()
 const h=Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,'0')).join('')
 return [h.slice(0,8),h.slice(8,12),h.slice(12,16),h.slice(16,20),h.slice(20)].join('-')
}
const stamp=f=>[f.name,f.size,f.lastModified].join('/')
function choose(){
 if(dropped){const files=dropped;dropped=null;return Promise.resolve(files)}
 return new Promise(ok=>{
  const input=document.createElement('input')
  input.type='file';input.multiple=true;input.accept='audio/*,'+extensions.map(x=>'.'+x).join(',')
  input.onchange=()=>ok([...input.files]);input.oncancel=()=>ok([])
  input.click()
 })
}
async function pick(){
 const files=await choose(),rows=await read('songs')
 pending.clear()
 return files.map(file=>{
  const filename=file.name
  if(!extensions.includes(filename.split('.').pop().toLowerCase())||!file.size||file.size>limit)return {invalid:true,filename}
  const old=rows.find(r=>r.stamp===stamp(file)),id=old?.id||'local-'+uuid()
  pending.set(id,file)
  return {id,filename,title:'',artist:'',album:'',genre:'',cached:!!old,...(old?.meta.stems?{stems:old.meta.stems}:{})}
 })
}
async function audio(id){
 const file=idOK(id)&&(pending.get(id)||await read('files',id))
 if(!file)throw Error('Sélectionne à nouveau le morceau')
 return file.arrayBuffer()
}
async function command({op,id,song}){
 if(op==='pick')return pick()
 if(op==='list')return (await read('songs')).map(r=>({...r.meta,id:r.id,local44:true,missing:false}))
 if(!idOK(id))throw Error('Identifiant invalide')
 if(op==='chart')return (await read('songs',id))?.data
 if(op==='forget'){pending.delete(id);return write(['songs','files'],tx=>{tx.objectStore('songs').delete(id);for(const key of [id,...roleIds.map(r=>id+'/'+r)])tx.objectStore('files').delete(key)})}
 if(op==='save'){
  const file=pending.get(id),old=await read('songs',id)
  if(!file&&!old||song?.id!==id||!song.charts||!Number.isFinite(song.duration))throw Error('Analyse invalide')
  const {charts,energyTrack,...meta}=song
  try{
   await write(['songs','files'],tx=>{
    tx.objectStore('songs').put({id,stamp:file?stamp(file):old.stamp,meta,data:{charts,energyTrack}})
    if(file)tx.objectStore('files').put(file,id)
   })
  }catch(e){throw Error(e?.name==='QuotaExceededError'?'Espace insuffisant sur cet appareil.':'Enregistrement impossible dans ce navigateur.')}
  pending.delete(id)
  navigator.storage?.persist?.().catch(()=>{})
  return true
 }
 throw Error('Opération inconnue')
}
// Separate instruments of a song, stored beside it.
async function keep(id,files){
 if(!idOK(id))throw Error('Identifiant invalide')
 try{await write(['files'],tx=>{for(const role of roleIds)if(files[role])tx.objectStore('files').put(files[role],id+'/'+role)})}
 catch(e){throw Error(e?.name==='QuotaExceededError'?'Espace insuffisant sur cet appareil.':'Enregistrement impossible dans ce navigateur.')}
}
async function stem(id,role){
 const file=idOK(id)&&roleIds.includes(role)&&await read('files',id+'/'+role)
 if(!file)throw Error('Partie absente')
 return file.arrayBuffer()
}
// Dropping audio files on the page opens the same import as the button.
addEventListener('dragover',e=>{if(e.dataTransfer?.types.includes('Files'))e.preventDefault()})
addEventListener('drop',e=>{
 const files=[...(e.dataTransfer?.files||[])]
 if(!files.length)return
 e.preventDefault()
 if(['game','load','crateBatch','tubeRec'].includes(page))return
 dropped=files
 if(!page.startsWith('add'))AddSong.open(()=>home('add52'))
 Crates.run()
})
return {postMessage:command,audio,choose,offer:files=>{dropped=files},keep,stem}
})()
