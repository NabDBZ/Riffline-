'use strict'
const test=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs'),vm=require('node:vm')
const calls=[]
const ctx=new Proxy({}, {get(o,k){
 if(k in o)return o[k]
 return (...args)=>{
  assert.ok(args.every(a=>typeof a!=='number'||Number.isFinite(a)),String(k))
  if(k==='drawImage')calls.push(args)
  if(k.startsWith('create'))return {addColorStop(){}}
 }
}})
class Image{
 set src(url){
  assert.match(url.slice(0,22),/^data:image\/png;base64,/)
  const buf=Buffer.from(url.slice(22),'base64')
  this.naturalWidth=buf.readUInt32BE(16)
  this.naturalHeight=buf.readUInt32BE(20)
  assert.deepEqual([this.naturalWidth,this.naturalHeight],[1344,896])
  this.complete=true
 }
}
const w={Image,document:{createElement(){return {getContext:()=>ctx}}}}
w.window=w
vm.createContext(w)
for(const name of ['audience48','auditorium'])vm.runInContext(fs.readFileSync('game/'+name+'.js','utf8'),w)
const {stage,halls,genres,atlas,dots}=w.Auditorium
test('Every hall and both training stages have a scenic material and valid casting',()=>{
 assert.equal(halls.length,31)
 assert.equal(new Set(halls.map(h=>h.material)).size,31)
 assert.equal(Object.keys(genres).length,12)
 for(const cast of [...Object.values(genres),...halls.map(h=>h.guests)]){
  assert.ok(cast.every(i=>Number.isInteger(i)&&i>=0&&i<24))
 }
 assert.deepEqual(Array.from(halls.filter(h=>h.pixel),h=>h.id),[16,17,24,25,27])
})
test('Offline Blender and pixel sheets share the gesture grid and are reused',()=>{
 assert.notEqual(atlas(),dots())
 for(const get of [atlas,dots]){
  assert.equal(get(),get())
  assert.equal(get().width,1344);assert.equal(get().height,1344)
 }
})
test('The apron follows aspect, mode and tour progress. Late props refresh the projection once',()=>{
 const img={complete:false,naturalWidth:0,naturalHeight:0}
 const unloaded=stage(halls[0],img,1.65,'tour',0)
 Object.assign(img,{complete:true,naturalWidth:512,naturalHeight:512})
 const first=stage(halls[0],img,1.65,'tour',0)
 assert.notEqual(first,unloaded)
 assert.equal(first,stage(halls[0],img,1.65,'tour',0))
 assert.notEqual(first,stage(halls[0],img,1.65,'tour',1))
 assert.notEqual(first,stage(halls[0],img,1.65,'arena',0))
 for(const h of halls)for(const ratio of [1.12,1.6,2.36]){
  const before=calls.length
  const set=stage(h,img,ratio,'arcade',0)
  assert.equal(calls.length>before,h.id<29)
  assert.ok(set.W>=ratio*1000&&set.L>300&&set.c.width<=2048)
 }
})
