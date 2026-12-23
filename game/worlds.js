// Art-directed concert sets. The stage and wallpaper share a cached painting.
// Instruments, crowd, beat effects and notes are independent render passes.
window.Worlds=(()=>{
'use strict'
const sets=[
 ['Port Néon','16 bits','#ff82de','Train de nuit, enseignes et bateaux pixelisés.',0],
 ['Poche verte','4 tons','#c0ee57','Le phare veille sur une cartouche de poche.',0],
 ['Swing Palace','Dessin animé','#ff9948','Trompettes souriantes et projecteurs à manivelle.',500],
 ['Hanami','Anime','#ff9eb7','Le vent du lac soulève une pluie de pétales.',600],
 ['Planche 99','Comics','#52b6ff','Un ballet de météores entre les gratte-ciel.',450],
 ['Or solaire','Or massif','#ffcb41','Un concert royal sous une éclipse de poussière d’or.',850],
 ['Circuit laser','Synthwave','#ff64c8','Une route de lumière file vers le soleil rayé.',400],
 ['Monts de papier','Origami','#ffc77a','Des grues pliées survolent les pics de papier.',500],
 ['Spore FM','Forêt 16 bits','#7cffd8','Champignons géants, rosée et lucioles.',550],
 ['Cosmodrome','Arcade 8 bits','#adacff','Des chasseurs filent entre les astéroïdes.',450],
 ['Quai pirate','Sérigraphie','#ff926a','Les grues du port relaient le signal d’une radio clandestine.',850],
 ['Récif cathodique','Pixel art','#61fff0','Les raies survolent un jardin de téléviseurs phosphorescents.',950],
 ['Phare inversé','Abysse','#ffdb88','La ville engloutie perd sa voix à chaque rotation du faisceau.',1150]
]
const plate=new Image(),thumbs=new Map()
let rev=0
plate.onload=()=>{rev++;thumbs.clear();refresh()}
plate.src=window.backPlate41;window.backPlate41=null
function paint(g,w,h,id,plateOnly=false){
 if(!sets[id])return
 if(id>=10){tideFrame(g,w,h,id,plateOnly?null:0);return}
 let seed=id*321+85
 const rnd=()=>((seed=seed*16807%2147483647)/2147483647)
 const retro=[0,1,8,9].includes(id),W=retro?320:1600,H=W*.625
 const p=document.createElement('canvas');p.width=W;p.height=H
 const a=p.getContext('2d')
 const fill=(c,x=0,y=0,u=W,v=H)=>{a.fillStyle=c;a.fillRect(Math.round(x),Math.round(y),Math.ceil(u),Math.ceil(v))}
 const sky=(...cs)=>{const l=a.createLinearGradient(0,0,0,H);cs.forEach((c,i)=>l.addColorStop(i/(cs.length-1),c));fill(l)}
 function oval(c,x,y,r,z=r){
  if(retro){
   for(let j=-Math.round(z);j<=z;j++){const n=Math.round(Math.sqrt(Math.max(0,1-j*j/z/z))*r);if(n)fill(c,x-n,y+j,n*2,1)}
  }else{a.fillStyle=c;a.beginPath();a.ellipse(x,y,r,z,0,0,Math.PI*2);a.fill()}
 }
 function poly(c,...list){
  a.fillStyle=c;a.beginPath();for(let i=0;i<list.length;i+=2)a.lineTo(list[i],list[i+1]);a.closePath();a.fill()
 }
 function stars(n,c){
  for(let j=0;j<n;j++){
   const x=rnd()*W,y=rnd()*H*.71,r=retro?1:1+rnd()*3
   fill(c,x,y,r,r)
   if(j%13===0){fill(c,x-2*r,y,5*r,r);fill(c,x,y-2*r,r,5*r)}
  }
 }
 function range(y,col,ht){
  for(let j=0;j<W;j+=2){const off=ht*(.32*Math.sin(j/12+y)+.42*Math.cos(j/29)+.19*Math.sin(j/7+y))+rnd()*3;fill(col,j,Math.floor(y-off),2,H)}
 }
 if(id===0){
  sky('#15164b','#67297b','#fa587f','#ffb384','#06306b');stars(185,'#ffcdca')
  oval('#ffd678',222,71,35)
  for(let j=0;j<7;j++)fill('#fa657f',179,68+5*j,86,1+Math.floor(j/3))
  for(let j=0;j<30;j++)fill('#ffa5a63b',rnd()*W,20+rnd()*60,10+rnd()*50,1+rnd()*2)
  range(101,'#842969',14)
  for(let j=0;j<3;j++)for(let x=0;x<W;){
   const w=4+Math.ceil(rnd()*16),side=Math.abs(160-x)/160,t=125-(rnd()*.6+.4)*(35+65*side)+j*10
   const dark=['#5b306b','#22225b','#151639'][j],light=['#dc6986','#754483','#2a3367'][j]
   fill(dark,x,t,w,145-t);fill(light,x,t,w*.32,140-t)
   if(rnd()>.6)fill(dark,x+1,t-5,1,6)
   for(let y=t+3;y<133;y+=4)for(let u=1;u<w-1;u+=4)if(rnd()>.52)fill(rnd()>.5?'#fa82ae':'#6ce8f7',x+u,y,2,1)
   if(w>=11&&j===2){fill('#ff4079',x,t,w,2);fill('#18afc9',x+2,t+4,2,10)}
   x+=w
  }
  fill('#151939',0,127,W,6);fill('#63f2fc',0,127,W,1);fill('#1e2352',0,133,W,67)
  for(let i=0;i<470;i++)fill(['#804898','#f688a7','#374585','#37ceef'][i%4],rnd()*W,134+rnd()*66,1+rnd()*9,1)
  for(let x=0;x<W;x+=56){fill('#191537',x,128,5,38);fill('#372269',x,128,1,33)}
  for(let x of [4,283]){
   fill('#130e2e',x,33,32,133);fill('#37216a',x+2,35,28,105);fill('#ff4586',x+7,39,20,62);fill('#130e2e',x+9,41,16,58)
   for(let i=0;i<4;i++){const y=46+i*13;fill('#ffcf70',x+13,y,9,2);fill('#ff5277',x+13,y+3,6,4);fill('#ffb65d',x+16,y+8,6,2)}
  }
 }else if(id===1){
  const [D,L,M,B]=['#0d3519','#8bac0f','#376634','#c4db5f']
  fill(L);oval(B,235,48,30)
  for(let i=0;i<24;i++){
   let x=rnd()*W,y=22+rnd()*61
   for(let k=0;k<3;k++)oval(B,x+k*8,y,12,k===1?8:4)
   fill(L,x-13,y+2,46,8)
  }
  range(100,M,35);range(120,D,30)
  fill(L,0,119,W,81)
  for(let i=0;i<180;i++)fill(i%8?M:B,rnd()*W,119+rnd()*70,2+rnd()*13,1)
  for(const [x,y] of [[42,106],[278,116],[17,128]]){
   oval(D,x,y+12,27,10);fill(D,x-8,y-43,16,55)
   fill(B,x-6,y-38,12,46);fill(M,x-6,y-40,4,51)
   fill(D,x-10,y-45,20,7);fill(B,x-6,y-53,12,8)
   fill(D,x-8,y-57,16,4);fill(D,x-5,y-60,10,3);fill(D,x,y-66,1,6)
   for(let i=0;i<3;i++)fill(D,x+1,y-31+i*12,2,6)
  }
  for(let i=0;i<24;i++){let x=rnd()*W;oval(D,x,171+rnd()*13,31,15)}
  for(let y=0;y<H;y+=2)fill('#18411920',0,y,W,1)
 }else if(id>=2&&id<=5){
  const slot=[1,0,2,3][id-2]
  sky('#171421',sets[id][2],'#16101c')
  if(plate.naturalWidth){
   const x=slot%2*plate.width/2,y=(slot>>1)*plate.height/2
   a.drawImage(plate,x+4,y+5,plate.width/2-8,plate.height/2-10,0,0,W,H)
  }
 }else if(id===6){
  sky('#170c35','#402174','#ff4685','#361057');stars(244,'#bae4fe')
  const sun=a.createLinearGradient(0,76,0,644);sun.addColorStop(0,'#ffef87');sun.addColorStop(.6,'#ff5974');sun.addColorStop(1,'#ff0e79')
  oval(sun,800,378,310)
  for(let i=0;i<10;i++)fill('#55205c',486,360+30*i,630,4+1.72*i)
  for(let j=0;j<2;j++)for(let x=-120;x<1700;x+=80){
   const y=595-85*rnd()-Math.abs(x-800)*.35+j*66
   poly(j?'#100f36':'#2e206b',x-195,640,x+59,y,x+173,640)
   poly(j?'#472988':'#5c3194',x-195,640,x+59,y,x-101,640)
   poly('#6ae5ff',x-195,640,x+59,y,x-183,640)
  }
  fill('#141033',0,624,W,400)
  for(let i=0;i<27;i++){
   const y=623+Math.pow(i/27,2.4)*397
   fill('#e948e3',0,y,W,3)
   poly('#22b8e4',570+i*18,623,-2250+i*236,H,-2245+i*236,H)
  }
 }else if(id===7){
  sky('#3b425d','#aff0df','#fff2b4','#f7924f');oval('#fdf7cb',1086,303,169)
  for(let i=0;i<18;i++)fill('#ffffff60',rnd()*W,rnd()*508,60+rnd()*212,5+rnd()*14)
  for(let j=0;j<4;j++)for(let i=-2;i<10;i++){
   let x=i*200+rnd()*85,y=145+146*j+rnd()*190
   const col=['#95b6af','#357689','#18526a','#13384b'][j]
   poly(col,x-378,1040,x,y,x+402,1040)
   poly(['#bfe0ce','#5f9992','#366879','#224e5b'][j],x,y,x-378,1040,x-47,1040)
   poly('#ffebc0',x,y,x-60,y+(1040-y)*.156,x+16,y+(1040-y)*.091,x+58,y+(1040-y)*.148)
  }
 }else if(id===8){
  sky('#0c142d','#19435c','#22c694','#092735')
  for(let z=0;z<2;z++)for(let i=0;i<14;i++){
   let x=rnd()*W
   fill(z?'#144150':'#235975',x,0,2+rnd()*12,190)
   for(let n=0;n<7;n++)oval(z?'#0d3248':'#1b3c58',x+15-rnd()*30,rnd()*26,10+rnd()*16,8+rnd()*9)
  }
  range(132,'#106566',14);range(163,'#092635',7)
  for(const [x,y,r] of [[251,93,29],[47,80,39],[21,111,16],[91,118,17],[298,58,25],[273,124,17]]){
   fill('#91e5ae',x-r*.17,y,r*.34,75);fill('#328782',x-r*.16,y,r*.12,74)
   oval('#ffe5a6',x,y,r,7);oval('#793465',x,y-5,r,.42*r)
   oval('#ff4771',x,y-10,r*.94,.44*r)
   fill('#ffac74',x-r*.77,y-9,r*1.56,2)
   for(let i=0;i<6;i++)oval('#ffdd8c',x+r*(i*.27-.7),y-14-rnd()*2,2+rnd()*2,2)
  }
  range(171,'#062435',14);stars(90,'#92f7bf')
 }else{
  sky('#100f36','#292766','#801fa4','#1a1934');stars(256,'#b7faff')
  for(const [x,y,r] of [[60,61,34],[251,108,16]]){
   oval('#89a2fb',x,y,r);oval('#5844be',x-4,y+3,r-3);oval('#302678',x-9,y+5,r-9)
   for(let i=-60;i<61;i++)if(Math.abs(i)>r*.62||i<0)fill('#fec152',x+i,y-i*.22,2,4)
   for(let i=-56;i<60;i++)fill('#ff6a6b',x+i,y-i*.22+5,1,2)
  }
  for(let i=0;i<26;i++){
   const x=rnd()*W,y=154+rnd()*54
   fill('#0a1231',x,y,25,50);fill('#42fdf1',x,y,25,1);fill('#f81e9c',x+2,y+3,2,3)
  }
 }
 g.save();g.imageSmoothingEnabled=!retro;g.drawImage(p,0,0,w,h);g.restore()
}
// La marée muette. Static scenery is rendered only once. The three plates
// use the same 320 × 200 coordinates as the moving scenery, at 5× for print
// and the lighthouse and at exactly one source pixel for the phosphor reef.
const tidePlates=new Map(),tau43=Math.PI*2
function tidePlate(id){
 if(tidePlates.has(id))return tidePlates.get(id)
 const cv=document.createElement('canvas'),scale=id===11?1:5
 cv.width=320*scale;cv.height=200*scale
 const g=cv.getContext('2d')
 g.scale(scale,scale)
 let seed=id*687
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 const {sin,cos,floor,round,abs}=Math
 function box(c,x,y,w,h){g.fillStyle=c;g.fillRect(x,y,w,h)}
 function oval(c,x,y,w,h=w){
  g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,0,0,tau43);g.fill()
 }
 function shape(c,...a){
  g.fillStyle=c;g.beginPath();g.moveTo(a[0],a[1])
  for(let i=2;i<a.length;i+=2)g.lineTo(a[i],a[i+1])
  g.closePath();g.fill()
 }
 function line(c,w,...a){
  g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(a[0],a[1])
  for(let j=2;j<a.length;j+=2)g.lineTo(a[j],a[j+1])
  g.stroke()
 }
 function ring(c,x,y,r,w=.5,z=r,start=0,end=tau43){
  g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.ellipse(x,y,r,z,0,start,end);g.stroke()
 }
 function field(colors,y1=0,y2=200){
  const grad=g.createLinearGradient(0,y1,0,y2)
  colors.forEach((c,i)=>grad.addColorStop(i/(colors.length-1),c))
  box(grad,0,y1,320,y2-y1)
 }
 function bloom(c,x,y,r){
  const gr=g.createRadialGradient(x,y,0,x,y,r)
  gr.addColorStop(0,c);gr.addColorStop(1,c.slice(0,7)+'00')
  box(gr,x-r,y-r,2*r,2*r)
 }
 if(id===10){
  // Two-colour overprint, counterweights and suspended amplifier stacks.
  const ink='#0a1228',blue='#132749',sea='#118e95',mint='#45e6ca',red='#ff584d',sun='#ffe080'
  field([ink,'#18576b','#33b6ab','#ff8061','#fb4e41'],0,130)
  for(let i=0;i<180;i++)box('#ffe69f',rand()*320,rand()*82,.25+rand()*.38,.32+rand()*.33)
  for(let i=0;i<16;i++){
   const x=rand()*320,y=rand()*64+15,w=12+rand()*42
   shape('#126480',x-w,y,x+w,y,x+w*.45,y-1,x+4,y-2,x-12,y-.9)
  }
  oval(red,220,59,42);oval(sun,218,58,41)
  for(let j=0;j<11;j++)box('#ff8a51',173,62+3.4*j,89,.3+j*.18)
  for(let j=0;j<13;j++){
   const x=rand()*340,y=46+rand()*46,w=12+rand()*84
   shape(j%2?'#ff9b62':red,x-w,y,x-18,y-1,x-10,y-3,x-6,y-2,x+3,y-6,x+11,y-1.5,x+31,y)
  }
  // The harbour sits behind the two gantries; each skyline has its own ink.
  for(let i=0;i<3;i++)for(let x=-2;x<320;){
   const c=['#cf3d56','#50325a',blue][i],w=3+rand()*12,h=rand()*25+(2-i)*10+abs(x-160)*.08
   box(c,x,126-h,w,h+2)
   if(rand()>.5)box(c,x+1,119-h,1,12)
   for(let y=129-h;y<124;y+=3)for(let u=x+1;u<x+w-2;u+=3)if(rand()<.46)box(rand()<.5?sun:mint,u,y,1.6,.6)
   x+=w
  }
  field(['#1c7079',blue,ink],126)
  for(let i=0;i<1250;i++){
   const x=rand()*320,y=126+rand()*74
   box(abs(x-219)<9+rand()*29?i%3?red:sun:[sea,ink,'#ff735d',blue][i%4],x,y,rand()*11,.16+rand()*.39)
  }
  function crane(x,y,s){
   g.save();g.translate(x,y);g.scale(s,Math.abs(s))
   const truss=(x,y,w,a)=>{
    g.save();g.translate(x,y);g.rotate(a)
    box(ink,0,-3,w,1);box(ink,0,2,w,1)
    for(let t=0;t+5<w;t+=5)line(ink,.67,t,-2,t+2.5,2,t+5,-2)
    g.restore()
   }
   truss(0,0,74,-Math.PI/2);truss(-20,-64,78,-.18)
   line(ink,1,-18,-62,0,-85,55,-74);line(ink,.65,0,-85,26,-70,55,-74)
   box(ink,-5,-70,13,10);box(red,-3,-69,10,7);box(ink,1,-69,5,4)
   box(ink,-19,-64,7,8);box(ink,-6,-60,12,6)
   line(ink,.55,47,-71,47,-39,50,-39,50,-71)
   box(ink,44,-41,9,5);line(ink,1,48,-39,48,-33,51,-33,52,-35)
   g.restore()
  }
  crane(52,120,1);crane(275,122,-.71)
  // Two fishing boats, with a mast, rigging and stripe on each hull.
  for(const [x,y,s] of [[79,137,.84],[190,133,-.52],[246,148,-1]]){
   g.save();g.translate(x,y);g.scale(s,abs(s))
   shape(ink,-23,-10,22,-7,18,0,-15,0);line(red,2,-20,-7,20,-5)
   box(ink,-8,-18,17,12);box(ink,-9,-19,20,2)
   for(let j=0;j<3;j++)box(sun,-6+j*5,-16,4,3)
   box(ink,-1,-32,1,18);line(ink,.45,-21,-9,0,-30,18,-6)
   shape(red,0,-32,8,-30,0,-28)
   g.restore()
  }
  function stack(x,y,d,high){
   g.save();g.translate(x,y);g.scale(d,1)
   for(let j=0;j<2;j++){
    const u=2+j*17
    box(ink,u,-32,1.7,145)
    for(let k=0;k<8;k++)line(ink,1,u,-28+16*k,u+17,-12+16*k)
   }
   for(let j=0;j<high;j++){
    const v=j*24
    box(ink,-2,v,42,26);box(blue,0,v+1,37,22)
    box(sea,-1,v-1,40,1);box(red,0,v+22,37,1)
    for(let k=0;k<2;k++){
     const x=9.5+18*k
     oval(ink,x,v+11,8.6);ring(sea,x,v+11,7,.6);ring(k?red:mint,x,v+11,5.5,.7,5.5,0,4.6)
     oval(blue,x,v+11,3);oval(k?sun:mint,x,v+11,1.5)
    }
   }
   box(ink,2,-10,28,10);box(red,3,-9,25,1.5)
   for(let k=0;k<7;k++)box(sun,4+k*3,-6,1,1)
   line(ink,1.6,19,-7,19,-53);line(ink,.8,6,-12,19,-47,34,-11)
   for(let k=0;k<4;k++)box(ink,12-k,-44+5*k,14+k*2,1.1)
   oval(red,19,-53,1.7)
   g.restore()
  }
  stack(1,77,1,5);stack(319,89,-1,5)
  for(let side of [0,1]){
   const start=side?300:20,end=side?156:143
   let xx=start,yy=side?43:34
   for(let j=1;j<=17;j++){
    const t=j/17,x=start+(end-start)*t,y=(side?43:34)*(1-t)+t*115+19*sin(t*Math.PI)
    line(ink,.56,xx,yy,x,y)
    if(j%2)shape(j%3?red:sun,x,y,xx,yy,x,y+7)
    xx=x;yy=y
   }
  }
  for(let j=0;j<4;j++){
   const x=[5,67,255,298][j]
   box(ink,x,151,8,49);box(sea,x+5,151,1,49)
  }
  for(let d=0;d<2;d++)box(ink,d?242:0,154,78,6)
  // Pogo is the hand-printed pirate station emblem.
  g.save();g.translate(30,77);g.rotate(-.17);g.scale(.8,.8)
  oval(ink,0,0,22);ring(sun,0,0,20,1)
  for(let d of [-1,1])for(let j=-1;j<=1;j++){
   g.save();g.scale(d,1);g.rotate(j*.43)
   shape('#ff5a72',8,-2,16,-4,14,-1,20,-2,13,3,13,1,7,2)
   g.restore()
  }
  oval('#ff738a',0,0,12.4,9.8);oval('#ffcab0',0,4,10,5)
  for(let d of [-1,1]){oval(ink,d*6,-.5,1.35,2);oval('#fffbcd',d*6-.3,-1,.42)}
  line(ink,.7,-2,2,0,3,2,2)
  oval(sun,-1,-9,9,5);box(sun,-8,-9,18,4);box(ink,-6,-6,20,2);box(sun,-7,-7,20,1)
  box(ink,-9,6,18,11);box(mint,-8,7,16,9);box(ink,-6,9,12,4)
  oval(sun,-3.5,11,1);oval(sun,3.5,11,1);g.restore()
  // Dithered shadow and flecks imitate the paper grain of a gig poster.
  for(let y=0;y<200;y+=2)for(let x=(y%4)/2;x<320;x+=2){
   if((x>101&&x<198&&y<98)||y>149||x<36||x>284)oval('#07091f4f',x,y,.27+rand()*.28)
  }
  for(let i=0;i<1500;i++)box(i%3?'#ffd9784a':'#011a3085',rand()*320,rand()*200,rand()*.74,.28)
 }else if(id===11){
  const ink='#090e31',navy='#111e53',sea='#11648d',aqua='#59ffe1',sky='#40bacb',pink='#ff5285',gold='#fed568',iris='#8752ff'
  const dot=(c,x,y,w=1,h=1)=>box(c,round(x),round(y),w,h)
  function disc(c,x,y,r){
   for(let k=-r;k<=r;k++){const a=round(Math.sqrt(r*r-k*k));dot(c,x-a,y+k,2*a+1)}
  }
  field(['#005887','#092e67','#151450','#130f3f',ink])
  // Angular bands of light from the surface; cyan foam breaks the horizon.
  for(let x of [32,81,183,217,286])for(let y=0;y<105;y+=2)dot('#33fff40c',x-.42*y,y,round(14+y*.15),2)
  for(let i=0;i<260;i++)dot(i%4?'#108d9c':'#33ccc5',rand()*320,rand()**3*25,2+floor(rand()*18))
  for(let j=0;j<3;j++){
   let c=[sea,'#164075',navy][j]
   for(let i=0;i<320;i++){
    const y=round(94+24*j+11*sin(i*.04+j)+8*cos(i*.066+j*2)+rand()*6)
    box(c,i,y,1,200-y)
    if(i%8===0)box(c,i,y-rand()*15,3,20)
   }
  }
  for(let i=0;i<310;i++){
   const x=rand()*320,y=rand()*136
   dot(i%2?sky:'#1c729c',x,y)
   if(!(i%13)){dot(aqua,x-1,y,3);dot(aqua,x,y-1,1,3)}
  }
  // Fans branch at a fixed number of steps. All leaves stay pixel-aligned.
  function coral(x,y,n,col,tip,dir=0){
   let dx=0
   for(let j=0;j<n;j++){
    dx+=dir
    const u=x+round(dx*.45),v=y-j
    dot(ink,u-1,v,4,3);dot(col,u,v,2,2)
    if(j===floor(n*.25)||j===floor(n*.55)){
     const d=j<n*.5?1:-1
     if(n>=11)coral(u+d,v,floor(n*.57),col,tip,d)
    }
   }
   disc(tip,x+round(dx*.45),y-n,n>18?2:1)
  }
  for(let i=0;i<38;i++){
   const x=rand()*320,y=138+rand()*46
   coral(x,y,13+floor(rand()*49),i%2?sea:'#423a8e',i%2?sky:iris)
  }
  for(let k=0;k<2;k++){
   for(let x=0;x<320;x++){
    const y=round((k?160:135)+9*sin(x*.067+k)+7*cos(x*.029+2*k)+rand()*3)
    dot(k?ink:navy,x,y,1,200-y);dot(k?'#242058':sea,x,y)
   }
  }
  // Monumental waterlogged tube sets, one still tuned to Pogo's broadcast.
  function screen(x,y,w,h,pogo){
   const X=x+floor(w/2)
   for(let d of [-1,1]){
    for(let i=0;i<13;i++)dot(aqua,X+d*i,y-i)
    disc(pink,X+d*13,y-13,2)
    dot(ink,X+d*11-2,y+h,6,4)
   }
   dot(ink,x-2,y+1,w+5,h-2);dot(ink,x,y-1,w+1,h+2)
   dot(iris,x,y,w,h-3);dot('#4e438f',x+1,y+1,w-2,h-1)
   dot('#c195ff',x+1,y,w-2);dot('#b598ff',x,y+1,1,h-4)
   dot(ink,x+3,y+3,w-12,h-6);dot(ink,x+2,y+5,w-10,h-10)
   dot(sea,x+5,y+4,w-16,h-8);dot(sea,x+4,y+6,w-14,h-12)
   dot(aqua,x+6,y+4,w-18);dot(sky,x+4,y+6,1,h-12)
   for(let j=0;j<2;j++){disc(ink,x+w-5,y+6+6*j,2);dot(j?gold:aqua,x+w-5,y+5+6*j,1,2)}
   for(let j=0;j<4;j++)dot(ink,x+w-7,y+h-11+j*2,5)
   if(pogo){
    const u=X-3,v=y+floor(h/2)
    for(let d of [-1,1])for(let j=-1;j<=1;j++){
     dot(pink,u+10*d-2,v+j*3,5,2);dot(pink,u+13*d-1,v+j*5,3,2)
    }
    dot('#ffa4a8',u-8,v-4,17,10);dot('#ffa4a8',u-10,v-2,21,6)
    dot(ink,u-6,v-1,2,3);dot(ink,u+5,v-1,2,3);dot(ink,u-1,v+2,3)
    dot(gold,u-7,v-8,14,4);dot(gold,u-5,v-9,9);dot(gold,u-7,v-5,17,2)
    dot(ink,u-6,v+4,13,7);dot(aqua,u-5,v+5,11,5);dot(ink,u-4,v+6,9,2)
    dot(gold,u-3,v+6,2,2);dot(gold,u+2,v+6,2,2)
   }else{
    for(let j=0;j<6;j++)dot([iris,pink,gold,aqua,sky,'#145b84'][j],x+5+4*j,y+5,4,h-12)
    dot(ink,x+5,y+h-10,w-16,2)
   }
   for(let j=6;j<h-4;j+=3)dot('#18105257',x+4,y+j,w-14)
  }
  screen(235,104,40,31,false);screen(267,78,40,30,false);screen(20,83,50,33,true)
  for(const [x,y,n] of [[5,147,55],[17,146,30],[77,148,43],[92,137,28],[252,151,25],[289,150,51],[311,154,78]]){
   coral(x,y,n,'#b52774',pink);coral(x+4,y,n-11,'#158a9e',aqua)
  }
  for(let j=0;j<68;j++){
   const x=rand()*320,y=150+rand()*47
   disc(ink,x,y,4+floor(rand()*8));dot(j%2?iris:sky,x,y-4,3)
  }
  // Small anemones and glowing pipe sponges on the foreground ledges.
  for(const [x,y] of [[40,138],[98,155],[225,149],[298,155]])for(let i=0;i<5;i++){
   const u=x+6*i,v=y-round(rand()*16)
   dot('#8357e0',u,v,5,y+6-v);dot('#df71e8',u,v,2,y+4-v)
   dot('#ff97b6',u-1,v,7,3);dot(ink,u,v+1,5)
  }
 }else{
  // An inverted tower hangs on the right, out of the player's note path.
  const ink='#050921',indigo='#122858',azure='#398deb',fog='#78cdff',gold='#ffcf75',white='#fff6d9'
  field(['#06102e','#12265f','#193c8a','#0e1b4d','#04061b'])
  bloom('#2367eda0',73,87,115);bloom('#348efbc0',247,86,104)
  for(let i=0;i<48;i++){
   const x=rand()*320,y=rand()*38,d=rand()*46
   shape('#71caf617',x,y,x+d,y+3,x-18,y+92,x-29,y+104)
  }
  for(let k=0;k<320;k++){
   const x=rand()*320,y=rand()*160,r=rand()*.41
   oval(iColor(k),x,y,r)
   function iColor(j){return j%5?'#a2cdff98':gold}
  }
  // The ruins lean into the acoustic vortex. Tiny lit windows emphasize scale.
  for(let j=0;j<3;j++){
   const c=['#163570','#0b1f4b',ink][j],side=['#24519c','#122e67','#0b1734'][j]
   for(let x=-12;x<333;){
    const w=4+rand()*15,h=rand()*44+60-j*21+abs(182-x)*.28
    g.save();g.translate(x,200);g.rotate((232-x)*.0012)
    box(c,0,-h,w,h+3);box(side,w*.67,-h,w*.33,h+3)
    box(azure,0,-h,w,.45)
    if(rand()>.5){
     box(c,1,-h-5,w*.55,6);box(c,3,-h-15,.65,15)
     oval(gold,3,-h-15,.52)
    }
    for(let y=-h+3;y<0;y+=3.8)for(let u=1;u<w-1;u+=2.7)if(rand()>.58)box(rand()>.81?gold:azure,u,y,.6,1.4)
    g.restore();x+=w-.7
   }
  }
  // A broken vinyl record floats over the submerged city.
  g.save();g.translate(57,69);g.rotate(-.39);g.scale(.84,1)
  oval(ink,0,0,34);ring(gold,0,0,34,.8)
  for(let j=0;j<17;j++){
   ring(j%5?'#374481':fog,0,0,12+j*1.23,.24)
   ring(j%3?azure:white,0,0,12+j*1.23,.71,12+j*1.23,4.23,4.73)
  }
  oval(gold,0,0,11);oval(ink,0,0,2.6)
  ring('#f25b52',0,0,8,1,8,.02,4.4)
  shape('#143778',1,0,36,-18,39,1,27,3,16,2)
  shape(ink,15,-6,29,-15,25,-7);shape(ink,32,-10,47,-18,37,-6)
  line(gold,.6,15,-6,29,-15);line(gold,.6,32,-10,47,-18)
  g.restore()
  for(let i=0;i<3;i++){
   const r=45+8*i
   ring('#79bdff9f',57,69,r,.35,r,i*1.42,i*1.42+3.1)
   ring('#ffcd7c9f',240,89,r+19,.49,r+19,i*2.6,i*2.6+2.2)
  }
  for(let j=0;j<88;j++){
   const a=tau43*j/88,r=39,h=j%4?.9:3.5
   line(j%4?fog:gold,.56,57+r*cos(a),69+r*sin(a),57+(r+h)*cos(a),69+(r+h)*sin(a))
  }
  // Submerged sky bridge and the hanging lighthouse's masonry.
  for(let d of [-1,1]){
   const u=240+d*23
   for(let k=0;k<3;k++)line(ink,1.6,u,18+k*3,u+d*66,1+k*7)
   for(let j=0;j<9;j++)line(ink,.6,u+d*j*8,16-j*1.9,u+d*j*8,23-j*.95)
  }
  for(let x=0;x<320;x+=6){
   const h=rand()*9+3+16*Math.exp(-((x-240)**2)/2100)
   box(ink,x,0,7,h);box(indigo,x,h-2,5,2)
  }
  for(const [w,y,h,col] of [[78,13,8,ink],[69,20,4,indigo],[61,24,3,ink],[57,26,1,gold]]){
   box(col,240-w/2,y,w,h);oval(col,240,y+h,w/2,3)
  }
  shape(ink,214,27,266,27,254,77,226,77)
  shape('#7687c6',218,28,247,28,246,77,228,77)
  shape('#17336b',245,28,261,28,253,76,244,76)
  shape(white,220,28,227,28,234,75,229,75)
  for(let k=0;k<2;k++){
   const y=34+k*21,l=218+4.5*k
   shape('#912740',l,y,259-k*5,y+3,257-k*5,y+13,l+2,y+10)
   line('#ff7254',1.7,l+2,y+1,l+9,y+1.5)
   box(ink,236,y+3,4,7);box(gold,237,y+4,1.5,4.4)
  }
  for(let j=0;j<11;j++)line(ink,.61,221+j*3.8,71,221+j*3.8,80)
  line(ink,1,220,71,260,71);line(gold,.45,220,70,260,70)
  box(ink,219,76,42,5);box(gold,221,78,38,1.1)
  box(ink,225,81,30,17);box(gold,227,82,26,12)
  oval(white,240,88,10,5.8)
  for(let j=0;j<4;j++)box(ink,226+j*8.7,80,1.4,16)
  shape(ink,219,95,261,95,243,108,240,121,237,108)
  shape('#609de4',221,96,234,96,239,108)
  line(gold,.86,220,96,238,108,240,118)
  oval(gold,240,119,1.3)
  bloom('#ffbd5a73',240,88,38)
  for(let j=0;j<10;j++)ring(j%2?'#8cd1ff98':'#f4b5779f',240,128+j*6,18+j*10,.53,2+j*1.4,j*.7,j*.7+4.3)
  field(['#01071700','#03071d8f','#020518'],154)
 }
 tidePlates.set(id,cv);return cv
}
// One choreography drives the Canvas previews and the WebGL concert.
// The latter sends these shapes straight into the existing vertex batch.
function tideFrame(g,w,h,id,t){
 g.save();g.imageSmoothingEnabled=id!==11;g.drawImage(tidePlate(id),0,0,w,h)
 if(t!==null){
  g.scale(w/320,h/200)
  getCurrent(id,{
   box(x,y,w,h,c,a=1){g.globalAlpha=a;g.fillStyle=c;g.fillRect(x,y,w,h)},
   line(x,y,u,v,k,c,a=1){g.globalAlpha=a;g.lineWidth=k;g.strokeStyle=c;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()},
   quad(x,y,u,v,w,z,p,q,c,a=1){
    g.globalAlpha=a;g.fillStyle=c;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.lineTo(w,z);g.lineTo(p,q);g.closePath();g.fill()
   },
   glow(x,y,r,c,a=1){
    const grad=g.createRadialGradient(x,y,0,x,y,r)
    grad.addColorStop(0,c);grad.addColorStop(1,c+'00')
    g.globalAlpha=a;g.fillStyle=grad;g.fillRect(x-r,y-r,r*2,r*2)
   }
  },t,.5+.5*Math.cos(t*4.2),.35,0,.78)
 }
 g.restore()
}
function getCurrent(id,{line,box,quad,glow},t,beat,energy,drop,quality){
 const {cos,sin,round,abs,floor}=Math,pi=Math.PI
 const warm='#ffda74',ice='#61fff0',red='#ff586a',cream='#fff9cf',ink='#090c28'
 if(id===10){
  // Clandestine transmitters, signal flags, gulls and the morning catch.
  for(let i=0;i<2;i++){
   const x=i?300:20,y=i?36:24,d=i?-1:1,v=i?89:77
   glow(x,y,7+beat*8,red,.42+beat*.55)
   box(x-.8,y-.8,1.6,1.6,cream)
   for(let n=0;n<3;n++){
    const phase=(t*.46+n/3)%1,r=3+23*phase
    for(let j=0;j<9;j++){
     const a=(j-4.5)*.19,b=a+.19
     line(x+d*r*cos(a),y+r*sin(a),x+d*r*cos(b),y+r*sin(b),.83,n%2?warm:ice,(1-phase)*(.55+.35*beat))
    }
   }
   for(let j=0;j<3;j++)for(let k=0;k<2;k++){
    const u=x+d*(k*18-9.5),z=v+11+j*24
    glow(u,z,6+5*beat,k?warm:ice,.21+.44*beat+.3*drop)
   }
   for(let j=0;j<10;j++){
    const u=(i?281:38)+d*1.5,z=85+4*j+8*i
    box(u,z,1.8,3,j<2?red:warm,j>(1-beat)*6-2*energy?.95:.32)
   }
   // Hoisted red sails surge up the gantries on a heavy downbeat.
   const h=1+drop*8+beat*1.8
   for(let j=0;j<6;j++){
    const x1=x+d*j*3.2,x2=x1+d*3.2
    const y1=y+4+2*sin(j*.65-t*3),y2=y+4+2*sin((j+1)*.65-t*3)
    quad(x1,y1,x2,y2,x2,y2+6+h-j*.52,x1,y1+6+h-j*.52,red)
    line(x1,y1,x2,y2,.55,warm)
   }
  }
  for(let j=0;j<8;j++){
   const x=320-((88+j*11+t*5.1)%320),y=43+sin(t*.34+j*8)*8+(.5+j%3)*3
   for(let d of [-1,1])line(x,y,x+2.7*d,y-1.06-1.5*sin(t*4+j),.67,ink,.9)
  }
  for(let j=0;j<44*quality;j++){
   const x=42+(j*31+t*7)%233,y=128+(j*7.18)%25
   box(x,y,1.4+2*beat+j%4,.4,j%3?ice:warm,.32+.16*sin(t*2+j))
  }
  for(let j=0;j<12*quality;j++){
   const x=j%2?258:66,u=(t*.57+j*.47)%1
   line(x,x===258?133:138,x+(j%2?-11:10)*u,137-25*u-12*drop,.8,cream,.6*(1-u))
  }
 }else if(id===11){
  // Rays glide on discrete silhouettes. The paired pectoral fins follow
  // the same wingbeat with a short delay at their tips.
  for(let j=0;j<3;j++){
   const d=j===1?-1:1,phase=(t*.036+j*.49)%1
   const x=round(j===0?62+27*sin(t*.45):j===1?254-31*cos(t*.34):14+phase*294)
   const y=round((j===0?44:j===1?49:24)+sin(t*.85+j*1.6)*7)
   const r=j===2?6:11
   const flap=t*2.6+j*1.9
   for(let i=0;i<11;i++)box(x-d*(r+i*2),y+round(2*sin(flap-i*.29)),2,1,i%3?'#6382cd':ice)
   const span=r+round(3*sin(flap))
   for(let i=-span;i<=span;i++){
    const a=i/span,tip=1-abs(a),w=round((.07+.93*tip)*r)
    const u=x-w-d*round(abs(a)**2*(r+4*cos(flap)))
    box(u,y+i,w*2,1,'#17164a')
    box(u,y+i,2,1,d>0?'#8146ef':ice)
    box(u+w*2-2,y+i,2,1,d>0?ice:'#8146ef')
    if(i%3===0)box(u+w+round(sin(i)*w/2),y+i,1,1,ice)
   }
   box(x+5*d,y-2,3,2,warm)
  }
  // Schools split around the fretboard as the chorus approaches.
  for(let i=0;i<19*quality;i++){
   const d=i%2?1:-1,u=round(6+(i*21+t*(6+i%3))%92),x=d===1?u:320-u
   const y=round((i%3?65:41)+sin(.93*t+i)*7+(i%4)*3-5*drop)
   const c=i%3?ice:warm
   box(x,y,4,2,c);box(x+1,y-1,2,1,c);box(x+1-d*3,y,1,1,c)
   box(x+(d>0?3:0),y,1,1,ink)
  }
  for(const [x,y,w,h] of [[25,88,34,23],[240,109,24,21],[272,83,24,20]]){
   box(x,y+floor((t*11+x)%h),w,1,cream,.57)
   box(x,y,w,h,ice,.07+.09*beat)
   if(drop>.04)for(let i=0;i<4;i++)box(x,y+floor((t*28+i*7)%h),w,1,i%2?ice:red,drop*.58)
  }
  for(let i=0;i<34*quality;i++){
   const u=1-(t*(.038+.012*(i%3))+i*.61)%1
   const x=round(i%2?21+66*abs(sin(8*i))+3*sin(t+i):237+65*abs(cos(4*i))+2*cos(t+i))
   const y=round(22+126*u),s=(i%3?1:2)+(drop>.48?1:0)
   box(x,y,s,1,ice,.79);box(x-1,y+1,1,s,ice,.63);box(x+s,y+1,1,s,'#8688ff',.62)
   if(s>1)box(x,y+s+1,s,1,ice,.37)
  }
 }else{
  // The inverted lantern sweeps its cone over the sea. Keep the hotspot
  // fixed to the glass; a second beam passes behind the hanging gallery.
  const x=240,y=88,ray=t*.79+.25
  for(const d of [-1,1]){
   const dx=d*201*cos(ray),dy=39+d*47*sin(ray)
   const alpha=.4+.45*d*sin(ray)
   for(let j=1;j<=5;j++){
    const w=j*(8+6*energy),z=201*.16
    quad(x,y-3,x+dx+z,y+dy-w,x+dx-z,y+dy+w,x,y+3,warm,(.068+.028*beat)*(.45+alpha))
   }
   line(x,y,x+dx,y+dy,.42,cream,.34)
  }
  glow(x,y,25+beat*13,warm,.6);glow(x,y,10+beat*5,cream,.85)
  // Concentric vinyl grooves and fragments of notes spiral up to the lens.
  for(let i=0;i<4;i++){
   const q=1-(i*.25+t*.19)%1,r=9+67*q
   for(let j=0;j<24;j++){
    const a=t+i+j*tau43/24,b=a+.27
    const Y=y+36+55*q
    line(x+r*cos(a),Y+r*.13*sin(a),x+r*cos(b),Y+r*.13*sin(b),.72,i%2?warm:'#78caff',.15+.36*(1-q)+.14*beat)
   }
  }
  for(let i=0;i<34*quality;i++){
   const q=1-(t*(.088+.007*(i%5))+i*.67)%1
   const u=x+q*(i%2?-1:1)*(42+32*cos(t*1.16+i+q*7)),v=y+q*(58+25*sin(i*2.8))
   const col=i%3?'#76acff':cream
   line(u,v,u+q*3*sin(i+t*3),v+1.8+5*q,.65,col,.91)
   if(i%4===1)glow(u,v,3,warm,.47)
  }
  for(let i=0;i<39;i++){
   const a=i*tau43/39,r=41+beat*1.5,b=r+2+(.3+.7*abs(sin(t*2+i*2.8)))*(5+beat*6+drop*13)
   line(57+r*cos(a),69+r*sin(a),57+b*cos(a),69+b*sin(a),i%4?.81:1.49,i%3?warm:cream,.66+.22*beat)
  }
  for(let j=0;j<3;j++){
   const a=t*.72+j*2.1
   glow(57+30*cos(a),69+31*sin(a),4.5,warm,.81)
  }
 }
}
function tile(id){
 if(!thumbs.has(id)){
  const v=document.createElement('canvas');v.width=640;v.height=400
  paint(v.getContext('2d'),640,400,id);thumbs.set(id,v.toDataURL())
 }
 return thumbs.get(id)
}
function markup(id,live=false){
 return '<canvas class="viewSet41" data-world41="'+id+'" '+(live&&id>=10?'data-tide43="1" ':'')+'width="'+(live?1440:640)+'" height="'+(live?900:400)+'"></canvas>'
}
let tideRAF=0,liveTides=[],lastFrame=-100
function drift(now){
 tideRAF=0
 if(document.hidden)return
 liveTides=liveTides.filter(cv=>cv.isConnected)
 if(!liveTides.length)return
 if(now-lastFrame>=1000/24){
  lastFrame=now
  for(const cv of liveTides)tideFrame(cv.getContext('2d'),cv.width,cv.height,+cv.dataset.world41,now*.001)
 }
 tideRAF=requestAnimationFrame(drift)
}
function refresh(){
 liveTides=[]
 document.querySelectorAll('canvas[data-world41]').forEach(cv=>{
  const i=+cv.dataset.world41
  if(sets[i]&&(cv._rev41!==rev||cv._id43!==i)){paint(cv.getContext('2d'),cv.width,cv.height,i);cv._rev41=rev;cv._id43=i}
  if(cv.dataset.tide43&&i>=10)liveTides.push(cv)
 })
 if(liveTides.length&&!tideRAF&&!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)tideRAF=requestAnimationFrame(drift)
}
window.document?.addEventListener?.('visibilitychange',()=>{if(!document.hidden&&liveTides.length)refresh()})
return {paint,sets,markup,tile,refresh,current:getCurrent,get revision(){return rev}}
})()
