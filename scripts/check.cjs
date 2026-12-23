'use strict'
const assert=require('node:assert/strict')
const fs=require('node:fs')
const vm=require('node:vm')
const path=require('node:path')
const {version}=require('../package.json')
assert.equal(version,fs.readFileSync('VERSION','utf8').trim())
assert(fs.readFileSync('mac/Info.plist','utf8').includes('<string>'+version+'</string>'))
const base=fs.readdirSync('game')
const html=fs.readFileSync('game/index.html','utf8')
for(const [,name] of html.matchAll(/(?:href|src)="([^"]+)"/g)){
 assert(!name.includes('://')&&fs.existsSync(path.join('game',name)),name)
}
for(const name of base){
 assert(!/^(?:Library|benchmark|focus-|freeze\.js|library\.js)|\.(?:mp3|flac|m4a)$/i.test(name),name)
 if(name.endsWith('.js'))new vm.Script(fs.readFileSync('game/'+name,'utf8'),{filename:name})
}
for(const name of ['anime','comic','manga','toon','pixel','worlds','tide'])assert(fs.existsSync('game/atlas/'+name+'.png'))
for(const name of ['Riffline.ico','Riffline.icns'])assert(fs.existsSync('assets/'+name))
const world={AudioContext:class{createGain(){return {gain:{},connect(){}}}},window:{},setTimeout}
vm.runInNewContext(fs.readFileSync('game/music.js','utf8'),world)
const {catalog,chart}=world.window.Music
assert.equal(catalog.length,12)
assert.equal(new Set(catalog.map(s=>s.id)).size,12)
for(const song of catalog){
 for(const role of ['lead','rhythm','bass'])for(const level of [0,1,2]){
  const part=chart(song,role,level)
  assert(part.length>10)
  assert(part.every(n=>n.t>=0&&n.t<song.duration&&n.l>=0&&n.l<5))
 }
}
console.log('12 titres, 108 partitions, fichiers, icônes et version vérifiés.')
