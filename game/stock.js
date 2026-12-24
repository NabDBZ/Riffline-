// IDs for paid equipment are independent of the older actor and scene indices.
// The same entries drive product cards, try-ons and wardrobe access.
window.Stock=(()=>{
'use strict'
const parts={axe:'Guitare',hat:'Chapeau',jacket:'Veste',shoes:'Chaussures'}
const themes=['Royal','Street','Gala','Rodéo','Polaire','Métal','Détective','Ska','Céleste','Samouraï']
const colors=['#fdc638','#40f4d5','#eadbd1','#e29669','#95d2ff','#f04454','#d9d8d5','#fbfafa','#bca6ff','#f34452']
const descriptions=[
 'Or poli et écusson écarlate.','Néon menthe, coutures violettes.','Le noir et blanc des soirs de gala.',
 'Cuir patiné et reflets ambrés.','Bleu glacier et doublure blanche.','Acier brut et cuir cramoisi.',
 'Fines rayures, ombres de polar.','Damier noir et blanc taillé pour le ska.',
 'Cristaux lilas et éclats turquoise.','Plaques de laque et croissant doré.'
]
const accents=['Facettes aux reflets métalliques.','Contours appuyés et aplats pop.','Découpe inspirée des cases de manga.','Couleurs de générique et lignes vives.','La silhouette d’une cartouche d’arcade.','Conçue pour le grand rappel.','Encre noire, trame et papier blanc.','Éclats de verre et couleurs de pierre fine.','Accordée au phare de Port-Cassette.']
const axes=Axes.list.map(({name,kind,edge,core},i)=>({
 key:'g'+(i+1),part:'axe',n:i+1,name,kind,color:edge,ink:i>=36&&i<42,
 cost:i>=54?0:i<36?0:[250,300,360,410,490,550,320,390,440,520,610,710,380,445,490,550,640,725][i-36],
 info:i>=54?'Manche à frettes et boutons de console.':kind+' · '+accents[Math.floor(i/6)]
}))
const clothes=[]
for(let n=1;n<=themes.length;n++)for(const part of ['hat','jacket','shoes']){
 const k=['hat','jacket','shoes'].indexOf(part)
 clothes.push({key:part+'-'+n,part,n,name:Rack.names[part][n],kind:themes[n-1],color:colors[n-1],
  ink:n===7||n===8,cost:n<=6?0:[[110,190,100],[120,210,110],[220,340,200],[260,390,220]][n-7][k],
  info:parts[part]+' · '+descriptions[n-1]})
}
const more=['3D','Comics','Manga','Anime','Rétro','Cartoon','Pixel art','Or','Vitrail','Métal','Urbain','Fantasy','Synthwave','Marée']
const palettes=['Volumes sculptés.','Aplats et traits d’encre.','Trame noir et blanc.','Lignes de lumière.','Couleurs de salle d’arcade.','Silhouette de cartoon.','Contours en pixels.','Éclats dorés.','Fragments de verre.','Détails en acier.','Collection de rue.','Collection fantastique.','Lueurs de néon.','Équipement du port.']
for(let k=0;k<Costumes.editions.jacket.items.length;k++)for(const part of ['hat','jacket','shoes']){
 const v=Costumes.editions[part].items[k],n=11+k,a=Math.floor(k/2)
 const cost=([120,180,140,170,110,140,115,260,240,200,150,210,230,290][a]+(k%2)*35+({hat:15,jacket:90,shoes:0})[part])
 clothes.push({key:part+'-'+n,part,n,name:v.name,kind:more[a],color:v.trim,ink:a===2,cost,info:parts[part]+' · '+palettes[a]})
}
for(const n of [39,40,41]){
 const {name,trim}=Costumes.editions.hat.items[n-11]
 clothes.push({key:'hat-'+n,part:'hat',n,name,kind:'Cartouche 16',ink:false,color:trim,cost:0,info:'Accessoire de la collection Cartouche 16.'})
}
const all=axes.concat(clothes)
const newest=row=>row.filter(v=>v.cost).concat(row.filter(v=>!v.cost))
const instruments=axes.slice(54).concat(newest(axes.slice(0,54)))
const introductory=[39,40,41,7,8,9,10,11,13,15,17,19,21,23,25,27,29,31,33,35,12,14,16,18,20,22,24,26,28,30,32,34,36,37,38,1,2,3,4,5,6]
const outfits=introductory.flatMap(n=>clothes.filter(x=>x.n===n))
const fields=['axe','hat','jacket','shoes']
const find=(part,n)=>all.find(v=>v.part===part&&v.n===n)
function render(item,large=false){
 return '<canvas aria-hidden="true" class="item42 '+(large?'big42':'mini42')+'" width="'+(large?680:304)+'" height="'+(large?680:304)+'" data-stock42="'+item.key+'"></canvas>'
}
function paint(root){
 for(const canvas of root.querySelectorAll('canvas[data-stock42]')){
  if(canvas._painted)continue
  const item=all.find(x=>x.key===canvas.dataset.stock42)
  if(!item)continue
  canvas._painted=true
  const ctx=canvas.getContext('2d')
  const k=canvas.width/320
  ctx.scale(k,k);ctx.translate(160,160)
  if(item.part==='axe'){
   const fit=[8,9,42].includes(item.n)?117:128
   ctx.rotate(-.83);ctx.scale(fit,fit);ctx.translate(-.71,0)
   Axes.draw(ctx,item.n-1)
  }else{
   const size=item.part==='jacket'?2.14:item.part==='shoes'?2.43:2.14
   const y=item.part==='jacket'?-122:item.part==='shoes'?75:item.n===1||item.n===9?50:66
   ctx.translate(0,y);ctx.scale(size,size)
   Costumes.draw(ctx,item.part,item.n,item.ink?'manga':'comic')
  }
 }
}
return {parts,all,fields,find,instruments,outfits,render,paint,themes:[...new Set(["Cartouche 16",...more.slice(0,13),...themes])]}
})()
