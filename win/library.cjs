'use strict'
// Only paths returned by the native picker are held by the main process.
// Renderer calls use opaque ids. Moving a file requires picking it again.
const fs=require('node:fs/promises')
const path=require('node:path')
const {randomUUID}=require('node:crypto')
const extensions=['flac','wav','mp3','m4a','ogg','opus','aac']
const idOK=id=>typeof id==='string'&&/^local-[a-f0-9-]{36}$/.test(id)
const label=x=>typeof x==='string'?x.trim().slice(0,250):''
const allowed=p=>extensions.includes(path.extname(p).slice(1).toLowerCase())
function stamp(st){return [st.size,st.mtimeMs,st.dev,st.ino].join('/')}
async function present(r){
 try{const st=await fs.lstat(r.file);return st.isFile()&&stamp(st)===r.stamp}catch{return false}
}
async function atomic(dest,data){
 const tmp=dest+'.'+randomUUID()+'.tmp'
 await fs.writeFile(tmp,JSON.stringify(data),{flag:'wx'})
 await fs.rename(tmp,dest)
}
async function openLibrary(root){
 await fs.mkdir(root,{recursive:true})
 const index=path.join(root,'library.json')
 const rows=new Map(),pending=new Map()
 try{
  for(const row of JSON.parse(await fs.readFile(index,'utf8'))){
   if(idOK(row.id)&&allowed(row.file))rows.set(row.id,row)
  }
 }catch(e){if(e.code!=='ENOENT')throw e}
 const chartPath=id=>path.join(root,id+'.json')
 async function list(){
  const result=[]
  for(const row of rows.values())result.push({...row.meta,id:row.id,local44:true,missing:!(await present(row))})
  return result
 }
 async function pick(selection){
  const out=[],seen=new Set()
  const {parseFile}=await import('music-metadata')
  const byPath=new Map([...rows.values()].map(r=>[r.file,r]))
  pending.clear()
  async function visit(file){
   if(seen.has(file))return
   seen.add(file)
   try{
    const st=await fs.lstat(file)
    if(st.isSymbolicLink())return
    if(st.isDirectory()){
     for(const entry of (await fs.readdir(file)).sort())await visit(path.join(file,entry))
     return
    }
    if(!st.isFile()||!allowed(file))return
    const filename=path.basename(file)
    if(!st.size||st.size>512*1024*1024){out.push({invalid:true,filename});return}
    const old=byPath.get(file),id=old?.id||'local-'+randomUUID()
    const current=stamp(st)
    pending.set(id,{id,file,stamp:current})
    let common={}
    try{common=(await parseFile(file,{skipCovers:true,duration:false})).common}catch{}
    out.push({id,filename,title:label(common.title)||path.parse(filename).name,
     artist:label(common.artist),album:label(common.album),genre:label(common.genre?.[0]),
     cached:old?.stamp===current})
   }catch{out.push({invalid:true,filename:path.basename(file)})}
  }
  for(const p of selection)await visit(p)
  return out
 }
 async function audio(id){
  if(!idOK(id))throw Error('Identifiant invalide')
  const row=pending.get(id)||rows.get(id)
  if(!row||!await present(row))throw Error('Sélectionne à nouveau le morceau')
  const f=await fs.open(row.file,'r')
  try{
   if(stamp(await f.stat())!==row.stamp)throw Error('Fichier modifié')
   return await f.readFile()
  }finally{await f.close()}
 }
 async function command({op,id,song}){
  if(op==='list')return list()
  if(!idOK(id))throw Error('Identifiant invalide')
  if(op==='forget'){
   const next=[...rows.values()].filter(r=>r.id!==id)
   await atomic(index,next);rows.delete(id);pending.delete(id)
   await fs.unlink(chartPath(id)).catch(()=>{})
   return true
  }
  if(op==='chart'&&rows.has(id))return JSON.parse(await fs.readFile(chartPath(id),'utf8'))
  if(op==='save'){
   const row=pending.get(id)||rows.get(id)
   if(!row||!await present(row)||song?.id!==id||!song.charts||!Number.isFinite(song.duration))throw Error('Analyse invalide')
   const {charts,energyTrack,...meta}=song
   const entry={...row,meta}
   await atomic(chartPath(id),{charts,energyTrack})
   await atomic(index,[...[...rows.values()].filter(r=>r.id!==id),entry])
   rows.set(id,entry);pending.delete(id)
   return true
  }
  throw Error('Opération inconnue')
 }
 return {command,pick,audio}
}
module.exports={openLibrary,extensions}
