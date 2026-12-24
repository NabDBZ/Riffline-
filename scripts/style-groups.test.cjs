'use strict'
const test=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const vm=require('node:vm')
const world={Worlds:{sets:[]},Stock:{all:[]},read:(_,fallback)=>fallback}
world.window=world
vm.createContext(world)
for(const name of ['cart-models','cart','encore','cast52','shop']){
 vm.runInContext(fs.readFileSync('game/'+name+'.js','utf8'),world)
}
const {Encore,Cart,Shop}=world
const get=id=>Shop.closet.get('c'+id)
const actors=Array.from({length:217},(_,i)=>get(i))
const store=actors.filter(v=>!v.season)
const keys=items=>Array.from(items,v=>v.key)

test('Store groups every costume exactly once without grouping artists who share a rig',()=>{
 const catalogue=Encore.group(store)
 assert.equal(store.length,213)
 assert.equal(catalogue.row.length,61)
 assert.equal(Encore.group(actors).row.length,63)
 assert.deepEqual(Array.from(catalogue.row).flatMap(v=>keys(catalogue.styles(v))).sort(),keys(store).sort())
 assert.equal(Encore.model(94),Encore.model(5))
 assert.notEqual(Encore.family(get(94)),Encore.family(get(5)))
 assert.deepEqual(keys(catalogue.styles(get(46))),['c46','c79','c80','c81','c82','c83','c133','c134','c135'])
 assert.equal(catalogue.styles(get(42)).length,8)
 assert(!catalogue.styles(get(42)).includes(get(42)))
 assert.equal(Encore.group(actors).styles(get(42)).length,9)
})
test('Six styles per cartridge artist, retaining the exact equipped, owned or wishlisted keys',()=>{
 const items=Array.from(Cart.ids,get)
 const full=Encore.group(items,['c207'])
 assert.equal(full.row.length,10)
 assert.equal(full.row[0].key,'c207')
 assert.deepEqual(keys(full.styles(get(207))),['c157','c167','c177','c187','c197','c207'])
 const owned=Encore.group(items.filter(Shop.closet.owns))
 const missing=Encore.group(items.filter(v=>!Shop.closet.owns(v)))
 assert.equal(owned.row.length,10)
 for(const v of owned.row){
  assert.equal(owned.styles(v).length,2)
  assert.equal(missing.styles(v).length,4)
  assert.equal(full.styles(v).length,6)
 }
 const favorites=Encore.group([get(187),get(167),get(168)],['c177'],true)
 assert.deepEqual(keys(favorites.row),['c187','c168'])
 assert.deepEqual(keys(favorites.styles(get(157))),['c167','c187'])
 assert.equal(Shop.closet.identity(get(167)),get(157))
 assert.equal(Shop.closet.styleName(get(167)),'Pixel 8')
})
test('Sorted prices, non-skins and style names remain independent of shared models',()=>{
 const guitar={part:'axe',key:'g1',i:1},scene={scene:true,key:'s1',i:1}
 const items=[get(207),get(177),get(157),guitar,scene]
 assert.deepEqual(keys(Encore.group(items,[],true).row),['c207','g1','s1'])
 assert.deepEqual(keys(Encore.group(items).row),['c157','g1','s1'])
 assert.equal(Shop.closet.styleName(get(49)),'Os phosphore')
 assert.equal(Shop.closet.styleName(get(1)),'Original')
 assert.deepEqual(keys(items),['c207','c177','c157','g1','s1'])
})


test('Face B appends ten performers and nine Pogo mastery forms without selling season cosmetics',()=>{
 const appended=Array.from({length:19},(_,i)=>get(217+i))
 assert.equal(new Set(keys(appended)).size,19)
 assert.equal(get(236),undefined)
 assert.equal(Encore.group([...store,...appended]).row.length,71)
 assert.equal(Encore.group([...actors,...appended]).styles(get(42)).length,18)
 let count=0
 world.Legends52={mastery(k){assert.equal(k,'c42');return count}}
 try{
  for(const v of appended.slice(0,10)){
   assert.equal(Encore.family(v),v.key)
   assert.equal(Shop.closet.owns(v),v.cost===0)
  }
  for(count=0;count<=9;count++){
   for(const v of appended.slice(10)){
    assert.equal(Encore.family(v),'c42')
    assert.equal(Shop.closet.owns(v),count>=v.pogoWins)
   }
   assert.equal(Shop.closet.owns(get(42)),false)
  }
 }finally{delete world.Legends52}
})
