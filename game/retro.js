window.Retro=(()=>{
'use strict'
const tr=Object.fromEntries(CartWorlds.worlds.map(([fr,en])=>[fr,en]))
Object.assign(tr,{'Rétro 16':'Retro 16','Jouer en 16 bits':'Play in 16-bit','Mon artiste':'My artist','Cartouches':'Cartridges','Mes artistes':'My artists','Arène':'Arena','Son console':'Console audio','Artiste invité':'Guest artist','Son original':'Original audio','Nouvelle piste':'New track','Choisir un titre':'Pick a track','Piocher':'Shuffle','Artistes et styles':'Artists & styles','Mix de la cartouche':'Mixing cartridge audio','Médiator':'Strum','Touches seules':'Tap only','Guitare solo':'Lead guitar','Casque mixtape':'Mixtape headset','Visière Vitesse':'Turbo visor','Casquette Cœur':'Heart cap','Accessoire de la collection Cartouche 16.':'Cartridge 16 accessory.','Manche à frettes et boutons de console.':'Fretted neck with console buttons.'})
const key='riffline.cartouche.v1',settings=read(key,{})||{}
const valid=(v,k)=>Number.isInteger(v)&&v>=0&&v<k
let venue=valid(settings.venue,5)?settings.venue:0
let bank=valid(settings.bank,4)?settings.bank:0
let artist=Cart.ids.includes(settings.artist)||settings.artist===-1?settings.artist:157
// Keep the exact saved guest ID, while navigating artists separately.
const recent=new Map()
const artists=()=>Encore.group(Cart.ids.map(n=>Shop.closet.get('c'+n)).filter(Shop.closet.owns))
const saveCart=()=>save(key,{venue,bank,artist})
function current(){
 if(artist!==-1&&!Shop.closet.owns(Shop.closet.get('c'+artist)))artist=157
 return artist===-1?null:Shop.closet.get('c'+artist)
}
function sprite(look){
 const guest=current()
 return guest?'<div class="wear41" style="--paint41:'+guest.color+'">'+Shop.closet.sprite(guest,true,Shop.design(guest))+'</div>':Shop.display(look,true)
}
function drawCover(canvas,idx,front=false){
 const g=canvas.getContext('2d'),low=matchMedia('(prefers-reduced-motion: reduce)').matches||cfg.fx===0
 const h=front?138:CartWorlds.previewHeight
 const future=front?null:document.getElementById('cvFans')
 const layer=future?.getContext('2d')
 let prev=-1000,lastW=0,rect
 function paint(now){
  if(!front&&!canvas.isConnected)return
  if(!front)requestAnimationFrame(paint)
  if(!front&&now-prev<(low?280:55))return
  const box=front?null:canvas.parentElement
  if(box&&(!rect||box.offsetWidth!==rect.w||box.offsetHeight!==rect.h)){
   rect={w:box.offsetWidth,h:box.offsetHeight}
  }
  const width=front?192:Math.max(224,Math.min(520,Math.round(h*rect.w/Math.max(1,rect.h)/2)*2))
  if(width===lastW&&low)return
  prev=now
  if(lastW!==width){
   for(const ctx of [g,layer])if(ctx){
    ctx.canvas.width=width;ctx.canvas.height=h;ctx.imageSmoothingEnabled=false
   }
   lastW=width
  }
  const beat=front?1.35:now*.001*(songTempo/60)
  const [bg,fans]=CartWorlds.frame(idx,width,beat,.54,0,low)
  const dx=(width-bg.width)/2
  g.drawImage(bg,dx,0)
  if(layer){layer.clearRect(0,0,width,h);layer.drawImage(fans,dx,0)}
  else g.drawImage(fans,dx,0)
 }
 const songTempo=front?120:chosen()?.bpm||120
 paint(performance.now())
}
function card(){
 const c=document.createElement('canvas');c.width=192;c.height=138;drawCover(c,0,true)
 return c
}
let cardImage
function menu(){
 const e=document.querySelector('.fs-cart')
 if(!e)return
 if(!cardImage)cardImage=card().toDataURL()
 e.style.backgroundImage='url('+cardImage+')'
 const actor=document.createElement('img');actor.src=Foundry.thumbnail(160,null,178);actor.alt='';e.appendChild(actor)
}
function bind(g){
 g.cart={venue,bank,artist}
 g.house=16

}
function setup(at){
 const song=chosen(),who=current(),w=CartWorlds.worlds[venue]
 const redo=()=>{mode='retro';lobby(focus)}
 const group=artists(),list=[null,...group.row],root=who?Shop.closet.identity(who):null
 const setGuest=v=>{
  artist=v?.i??-1
  if(v)recent.set(Encore.family(v),v)
  saveCart();redo()
 }
 if(who)recent.set(root.key,who)
 const hero=choice('Artiste invité',root?.name||'Mon artiste',d=>{
  const v=list[wrap(list.indexOf(root)+d,list.length)]
  setGuest(recent.get(v?.key)||v)
 })
 const choices=who?group.styles(who):[]
 const style=choices.length>1?choice('Style',Shop.closet.styleName(who),d=>setGuest(choices[wrap(choices.indexOf(who)+d,choices.length)])):''
 const select=style?'<div class="cvStyles50">'+hero+style+'</div>':hero
 const scene=choice('Arène',w[0],d=>{venue=wrap(venue+d,5);saveCart();redo()})
 const sound=choice('Son console',CartAudio.banks[bank]?.name||'Son original',d=>{bank=wrap(bank+d,4);saveCart();Audition.stop();redo()})
 const shopRow=actions.length
 const shop=btn('✦  <span>Artistes et styles</span>',()=>{
  const saved=JSON.stringify([Shop.skin()?.key,Shop.design()])
  Shop.cartridge(()=>{
   if(saved!==JSON.stringify([Shop.skin()?.key,Shop.design()])){artist=-1;saveCart()}
   mode='retro';lobby(artist===-1?3:shopRow)
  })
 },'btn cvShop')
 const songRow=actions.length
 const choose=btn(cover(song)+'<span><b>'+safe(song.title)+'</b><small>'+safe(song.artist)+' · '+song.bpm+' BPM</small></span>'+icon('next'),()=>Shelf.open(i=>{selected=i;section=0;mode='retro';lobby(songRow)},()=>{mode='retro';lobby(songRow)}),'pick selected cvSong',Audition.tag(song))
 const pick=btn(icon('disc')+'<span>Bibliothèque</span>',()=>{highlight(songRow);activate()})+btn(icon('add')+'<span>Importer</span>',()=>Crates.open(()=>{mode='retro';lobby(songRow)},()=>{mode='retro';lobby(songRow)}))
 const opts=cycle('Rôle','role',roles)+cycle('Niveau','diff',levels)+choice('Jeu',cfg.strum?'Médiator':'Touches seules',()=>{cfg.strum=!cfg.strum;saveCfg();redo()})
 const play=btn(icon('play')+'<span>Jouer en 16 bits</span><b>START</b>',()=>launch(song),'cta cvPlay')
 const art=who?Shop.closet.sprite(who,true,Shop.design(who)):Shop.display(Career.data.look)
 const panel='<div class="cvBooth"><canvas id="cvArt"></canvas><div class="cvDoll" style="--feet:'+(100*CartWorlds.floorY/CartWorlds.previewHeight)+'%">'+art+'</div><canvas id="cvFans"></canvas><b class="cvBadge">0'+(venue+1)+' / 05</b></div>'
 shell('<section id="cvShell" style="--lamp:'+w[6]+'"><div class="cvLeft"><h2>Cartouche <i>16</i></h2>'+panel+select+scene+sound+shop+'</div><div class="cvRight"><div class="cvTop"><b>♫ &nbsp;<span>Choisir un titre</span></b><small>★ '+num(records[recordKey(song)]||0)+'</small></div>'+choose+'<div class="cvTools">'+pick+'</div>'+opts+play+'</div></section>',at??actions.length-1,'<span class="hint">'+dot(2)+dot(3)+' Régler</span><span class="hint"><span class="key">Start</span> Jouer</span>')
 drawCover($('cvArt'),venue)
}
async function process(song,notes){
 if(bank===3)return song
 waiting(Lang.english()?tr['Mix de la cartouche']:'Mix de la cartouche')
 const buffer=await CartAudio.render(Music.ctx,song.buffer,bank,notes)
 const stem=song.stem?await CartAudio.render(Music.ctx,song.stem,bank):null
 return {...song,buffer,stem,cartOrigin:song}
}
return {tr,setup,bind,sprite,menu,process,bank:()=>bank}
})()
