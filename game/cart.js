// Cartouche • Blender contour meshes and indexed palettes. The six costumes share body sockets.
window.Cart=(()=>{
'use strict'
const names=['Moka','Lila FM','Ronce','Voltine','Sprint','Onda','Kumo','Pico','Myrtille','Biscotte']
const looks=['16 bits','Pixel 8','LCD','Tropic','Nocturne','Céleste']
const stories=[
 "Coursier à roulettes, Moka livre les démos de Port-Cassette avant le dernier refrain.",
 "Lila anime une radio pirate depuis le toit de son immeuble. Son casque capte les rêves.",
 "En suivant la nervure de sa feuille, Ronce trouve des passages secrets sous la scène.",
 "Un éclair tombé dans un ampli a donné vie à Voltine. Son toupet crépite à chaque solo.",
 "Sprint slalome entre les bornes de la jetée. Il freine rarement avant le rappel.",
 "Onda hisse les voiles de son bateau-studio à la première note de basse.",
 "Une console de poche sortie de sa boîte. Kumo garde les meilleurs solos en mémoire.",
 "Pico a troqué ses jetons d’arcade contre une guitare. Le clin d’œil annonce son prochain combo.",
 "Myrtille garde la clé du niveau secret sous son chapeau. Elle y collectionne les étoiles.",
 "Biscotte pétrit son pain en rythme et emporte une baguette de secours à chaque concert.",
 "Courrier express · Six encres et un emblème personnel.",
 "Cœur FM · Six encres et un emblème personnel.",
 "Fougère · Six encres et un emblème personnel.",
 "Étincelle · Six encres et un emblème personnel.",
 "Double turbo · Six encres et un emblème personnel.",
 "Ancre marine · Six encres et un emblème personnel.",
 "Croix directionnelle · Six encres et un emblème personnel.",
 "Score étoilé · Six encres et un emblème personnel.",
 "Croissant de lune · Six encres et un emblème personnel.",
 "Brioche dorée · Six encres et un emblème personnel.",
 "Signal postal · Affichage vert de console portable.",
 "Onde courte · Affichage vert de console portable.",
 "Temple de poche · Affichage vert de console portable.",
 "Batterie pleine · Affichage vert de console portable.",
 "Mur du son · Affichage vert de console portable.",
 "Sonar vert · Affichage vert de console portable.",
 "Double cartouche · Affichage vert de console portable.",
 "Combo max · Affichage vert de console portable.",
 "Anneau satellite · Affichage vert de console portable.",
 "Four de poche · Affichage vert de console portable.",
 "Livraison lagon · Tournée d’été dans les îles.",
 "Radio hibiscus · Tournée d’été dans les îles.",
 "Palmes jumelles · Tournée d’été dans les îles.",
 "Plongée éclair · Tournée d’été dans les îles.",
 "Surf à réaction · Tournée d’été dans les îles.",
 "Amirale du lagon · Tournée d’été dans les îles.",
 "Mode tuba · Tournée d’été dans les îles.",
 "Tournoi des îles · Tournée d’été dans les îles.",
 "Fée des récifs · Tournée d’été dans les îles.",
 "Fruits confits · Tournée d’été dans les îles.",
 "Dernier métro · Accents néon pour le concert de minuit.",
 "Oreilles radar · Accents néon pour le concert de minuit.",
 "Lanterne des bois · Accents néon pour le concert de minuit.",
 "Orage violet · Accents néon pour le concert de minuit.",
 "Sprint laser · Accents néon pour le concert de minuit.",
 "Quart de minuit · Accents néon pour le concert de minuit.",
 "Circuit furtif · Accents néon pour le concert de minuit.",
 "Cornes rubis · Accents néon pour le concert de minuit.",
 "Éclipse · Accents néon pour le concert de minuit.",
 "Pétrin de nuit · Accents néon pour le concert de minuit.",
 "Courrier des anges · Ornements dorés et ailes de nacre.",
 "Diva orbitale · Ornements dorés et ailes de nacre.",
 "Cerf solaire · Ornements dorés et ailes de nacre.",
 "Étoile filante · Ornements dorés et ailes de nacre.",
 "Prince du vent · Ornements dorés et ailes de nacre.",
 "Capitaine des nuages · Ornements dorés et ailes de nacre.",
 "Garde du ciel · Ornements dorés et ailes de nacre.",
 "Couronne du ring · Ornements dorés et ailes de nacre.",
 "Orbite boréale · Ornements dorés et ailes de nacre.",
 "Roi des brioches · Ornements dorés et ailes de nacre."
]
const storiesEN=[
 "Roller courier Moka delivers demos across Cassette Harbour before the final chorus.",
 "Lila runs a pirate station from her rooftop. Her headphones tune into dreams.",
 "Ronce follows the veins of a leaf to find secret passages under the stage.",
 "Lightning struck an amp and brought Voltine to life. That fiery quiff crackles during solos.",
 "Sprint weaves between the arcade cabinets on the pier and never brakes before the encore.",
 "Onda raises the sails on the floating studio at the very first bass note.",
 "A handheld console sprung to life. Kumo saves the best solos in memory.",
 "Pico traded arcade tokens for a guitar. A wink means another combo is coming.",
 "Myrtille keeps the bonus level key under a hat and collects stars there.",
 "Biscotte kneads bread to the beat and brings a spare baguette to every gig.",
 "Express Mail · Six inks and a personal emblem.",
 "Heart FM · Six inks and a personal emblem.",
 "Fern · Six inks and a personal emblem.",
 "Spark · Six inks and a personal emblem.",
 "Twin Turbo · Six inks and a personal emblem.",
 "Ship Anchor · Six inks and a personal emblem.",
 "D-Pad · Six inks and a personal emblem.",
 "Star Score · Six inks and a personal emblem.",
 "Crescent · Six inks and a personal emblem.",
 "Golden Bun · Six inks and a personal emblem.",
 "Post Signal · Portable display with a green palette.",
 "Shortwave · Portable display with a green palette.",
 "Pocket Temple · Portable display with a green palette.",
 "Full Charge · Portable display with a green palette.",
 "Sound Barrier · Portable display with a green palette.",
 "Green Sonar · Portable display with a green palette.",
 "Twin Cartridge · Portable display with a green palette.",
 "Max Combo · Portable display with a green palette.",
 "Satellite Ring · Portable display with a green palette.",
 "Pocket Oven · Portable display with a green palette.",
 "Lagoon Delivery · Summer tour of the islands.",
 "Radio Hibiscus · Summer tour of the islands.",
 "Twin Palms · Summer tour of the islands.",
 "Flash Dive · Summer tour of the islands.",
 "Jet Surf · Summer tour of the islands.",
 "Lagoon Admiral · Summer tour of the islands.",
 "Snorkel Mode · Summer tour of the islands.",
 "Island Tournament · Summer tour of the islands.",
 "Reef Spirit · Summer tour of the islands.",
 "Candied Fruit · Summer tour of the islands.",
 "Last Metro · Neon gear for a midnight set.",
 "Night Radar · Neon gear for a midnight set.",
 "Forest Lantern · Neon gear for a midnight set.",
 "Violet Storm · Neon gear for a midnight set.",
 "Laser Dash · Neon gear for a midnight set.",
 "Midnight Watch · Neon gear for a midnight set.",
 "Stealth Circuit · Neon gear for a midnight set.",
 "Ruby Horns · Neon gear for a midnight set.",
 "Eclipse · Neon gear for a midnight set.",
 "Night Baker · Neon gear for a midnight set.",
 "Angel Post · Gold filigree and feathered wings.",
 "Orbital Diva · Gold filigree and feathered wings.",
 "Solar Stag · Gold filigree and feathered wings.",
 "Shooting Star · Gold filigree and feathered wings.",
 "Wind Prince · Gold filigree and feathered wings.",
 "Cloud Captain · Gold filigree and feathered wings.",
 "Sky Guard · Gold filigree and feathered wings.",
 "Ring Crown · Gold filigree and feathered wings.",
 "Northern Orbit · Gold filigree and feathered wings.",
 "Brioche King · Gold filigree and feathered wings."
]
const start=157,ids=Array.from({length:60},(_,i)=>i+start)
const tones=[0,2,4,3,5,1,0,1,3,4]
function extend(actors,table){
 if(actors.length!==start)throw Error('Cartouche • catalogue')
 ids.forEach((id,k)=>{
  const i=k%10,j=Math.floor(k/10),name=names[i]+(j?' · '+looks[j]:'')
  const info=stories[k]
  table[id]={model:[5,7,0,4,10,3,1,7,11,5][i],style:0,head:3,base:start+i,cart:i,look:j,axe:55+tones[i]}
  actors.push({name,info,cart:true,color:'#'+CartModels.pal[i][j][i===0?10:6],cost:[0,0,190,280,410,550][j],art:5,three:true,i:id,key:'c'+id,ink:false,edition:true})
 })
}
const memo=new Map()
function bake({cart,look}){
 const key=10*look+cart
 if(memo.has(key))return memo.get(key)
 const palette=CartModels.pal[cart][look].map(h=>[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)/255))
 const parts=[]
 for(const [bone,slot,style,b64] of CartModels.models[cart]){
  if(style!==0&&style!==(look||-1))continue
  const bytes=Uint8Array.from(atob(b64),x=>x.charCodeAt(0)),src=new DataView(bytes.buffer)
  const n=src.getUint16(0,true),base=2+n*9,data=new Float32Array((bytes.length-base)/7*30)
  for(let p=base,cursor=0;p<bytes.length;p+=7){
   const color=palette[bytes[p+6]]
   for(let u=0;u<3;u++){
    const idx=2+9*src.getUint16(p+u*2,true)
    for(let j=0;j<3;j++)data[cursor++]=src.getInt16(idx+j*2,true)/8000
    for(let j=0;j<3;j++)data[cursor++]=src.getInt8(idx+j+6)/127
    data[cursor++]=color[0];data[cursor++]=color[1];data[cursor++]=color[2];data[cursor++]=.04
   }
  }
  parts.push({bone,slot,data})
 }
 if(memo.size>=4)memo.delete(memo.keys().next().value)
 memo.set(key,parts);return parts
}
// Pixel badges keep the same motifs as the wearable crests.
const badges=[
 ['1111111','1100011','1011101','1101011','1111111'],
 ['0110110','1111111','1111111','0111110','0011100','0001000'],
 ['000011','001111','011101','111010','110100','111000','100000'],
 ['00011','00110','01111','00110','01100','01000'],
 ['110110','011011','001101','011011','110110'],
 ['0011100','0001000','0111110','0001000','1001001','0111110'],
 ['001100','001100','111111','111111','001100','001100'],
 ['0001000','0011100','1111111','0111110','0110110','0100010'],
 ['001110','011000','110001','110000','111001','011110'],
 ['0011100','1111111','1111111','0111110','0111110']]
function fx(c,id,state){
 const {cart,look}=Encore.table[id],pal=CartModels.pal[cart][look]
 const t=state.time||0,beat=(state.beat||0)*Math.PI
 const icon=badges[cart]
 const hit=state.hit||0
 for(let i=0;i<6;i++){
  const u=t*(.36+.06*(cart%4))+i*1.0472
  const depth=Math.sin(u)
  if((state.side==='back')!==(depth<0))continue
  const x=Math.round(160+Math.cos(u)*(133+hit*8))
  const y=Math.round(179+Math.sin(u*2+cart)*117+Math.sin(beat+i)*5)
  if(Math.abs(x-160)<86)continue
  const r=look===1?3:2
  c.fillStyle='#'+pal[(look+i)%2?7:10]
  icon.forEach((row,k)=>{for(let l=0;l<row.length;l++)if(row[l]==='1')c.fillRect(x+l*r,y+k*r,r,r)})
 }
}
function translations(){
 return Object.fromEntries(stories.map((s,i)=>[s,storiesEN[i]]))
}
return {extend,bake,fx,ids,looks,names,translations}
})()
