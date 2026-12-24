// A single paint pass when the venue changes. No reads from the GPU in play.
// Units in the board area: 160 per string, y=0 at the vanishing end.
// Each twin bank on the right holds ten faces with a clear sampling gutter.
window.Fingerboards=(()=>{
'use strict'
const catalog=[
 // Name, face, edge carving, playing surface, rail base, light, pinstripe.
 ['Gradins','stud','marquee','10172a','33394c','ffac42','fff3c2'],
 ['Minuit','visor','skyline','0c1228','302064','ac74ff','59edf7'],
 ['Fonderie','bolts','hazard','19161b','492619','ff6637','ffc241'],
 ['Facettes','gem','prism','191332','40396b','f683f6','89faff'],
 ['Ocre','cut','sand','201825','5f3041','ffab4c','92eed7'],
 ['Première','deco','deco','211328','55152e','e9aa55','ffe8ac'],
 ['Arrimage','visor','bus','0d1427','25345e','5de4ff','f9fcff'],
 ['Torii','leaf','wood','131725','652221','f34930','ffd288'],
 ['Nautile','pearl','bubbles','061e29','09505c','4de9d9','a3caff'],
 ['Face B','tape','tape','18152c','393471','ff9177','66f9e8'],
 ['Bassin','bolts','chain','10202a','163b48','ff9a53','97effc'],
 ['Banquise','ice','ice','0e1e32','215680','adf4ff','90b5ff'],
 ['Rosace','gem','window','1c1329','48355f','f4ae55','e86375'],
 ['Sillon','disc','vinyl','191523','4d2847','f87556','ffbf6a'],
 ['Alvéoles','hex','honey','1b1720','4c331e','ffac21','ffdf5c'],
 ['Alizé','pearl','cloud','1a1a33','604469','ffd286','89ddff'],
 ['Électroport','arcade','city','111338','28256e','ff68cc','46f6f2'],
 ['Cartouche','pocket','brick','152c24','364b24','a4c840','e1f68a'],
 ['Charleston','toon','piano','281e24','672e22','f6d187','fff6d7'],
 ['Sakura','leaf','petal','221731','613354','ff8db8','ffdfcd'],
 ['Impact','comic','dots','1b1631','512775','ffda3b','fd556d'],
 ['Lingots','deco','sun','211a18','7a451c','ffbd3c','fff097'],
 ['Horizon','visor','neon','161334','562986','fc4cbd','3deeff'],
 ['Grue','cut','fold','182334','375478','ef8861','ffe3b6'],
 ['Mycélium','forest','vine','0c2529','264555','50f6a9','e9a5ff'],
 ['Astéroïde','space','space','100e2a','353868','ff7557','57e4ff'],
 ['Pontons','tape','buoy','102333','0a515f','ff754f','94fbea'],
 ['Télétexte','reef','fish','101339','35287e','3cf5ef','fb68ac'],
 ['Bathymètre','disc','depth','0b1930','203262','79c6ff','ffdc71'],
 ['Val Pop','forest','vine','113139','206548','79ea73','ffef72'],
 ['Minuit FM','arcade','city','130e35','472282','ff5985','60ffef'],
 ['Récif disco','reef','fish','101e49','1c7591','4ce6f8','ffe087'],
 ['Cimes miel','pocket','brick','2d122e','963454','ffaa3c','ffec9d'],
 ['Ruines astrales','space','space','14112d','46327b','4ff4cf','eca2ff'],
 ['Midnight Express','visor','switch','0d142c','25214d','70f0f5','ff5da8'],
 ['Sugar Riot','pearl','mint','231428','81335d','ff73a2','7cfff0'],
 ['Cassette Kingdom','forest','castle','10222c','6c3889','fddd3a','72fff6'],
 ['Blackwater Bay','bolts','anchor','082327','245165','5be0cc','ffc880'],
 ['Neon Drift','visor','check','150e31','502055','fc4bad','6cffff'],
 ['Paper Panic','cut','fold','172331','4f667d','ff9668','f3e6bd'],
 ['Ink District','comic','stroke','15131c','373036','fff9e9','fb4861'],
 ['Moon Breaker','ice','orbit','10102d','343170','b491ee','87eeff'],
 ['Plastic Paradise','stud','bricks','14193a','264696','f9c137','ff5557'],
 ['The Last Arcade','arcade','invader','14162e','52217e','74ffd9','f25bdd'],
 ['Velvet Casino','deco','suits','20111c','631333','ffc33a','fff1c8'],
 ['Garden of Giants','leaf','petal','0f2928','286761','91f887','f7afad']
]
const cols=['#22eb79','#ff354f','#ffe12e','#309bff','#ff821f']
const ink='#080716',ivory='#fff8df',tau=Math.PI*2
const tint=(a,b,t)=>{
 let p=parseInt(a.slice(1),16),q=parseInt(b.slice(1),16)
 return '#'+[16,8,0].map(k=>Math.round(((p>>k)&255)*(1-t)+((q>>k)&255)*t).toString(16).padStart(2,'0')).join('')
}
const dim=(c,t)=>tint(c,ink,t),lit=(c,t)=>tint(c,'#ffffff',t)
let sheet,held
function make(id){
 if(held?.id===id)return held
 const [name,form,rail,ground,base,rim,pin]=catalog[id]
 const paper='#'+ground,metal='#'+base,edge='#'+rim,shine='#'+pin
 const retro=['arcade','pocket','forest','space','reef'].includes(form),toon=form==='toon'||form==='comic'
 if(!sheet){sheet=document.createElement('canvas');sheet.width=1536;sheet.height=2048}
 let c=sheet.getContext('2d')
 c.clearRect(0,0,1536,2048)
 let seed=353+id*741
 const rand=()=>((seed=seed*48271%2147483647)/2147483647)
 const place=(x,y,angle,fn,sx=1,sy=1)=>{c.save();c.translate(x,y);c.rotate(angle);c.scale(sx,sy);fn();c.restore()}
 function paint(k,s,w){
  if(k){c.fillStyle=k;c.fill()}
  if(s){c.lineWidth=w;c.strokeStyle=s;c.stroke()}
 }
 function circle(x,y,r,k,s,w=1,ry=r){c.beginPath();c.ellipse(x,y,r,ry,0,0,tau);paint(k,s,w)}
 function box(x,y,w,h,k){c.fillStyle=k;c.fillRect(x,y,w,h)}
 function poly(k,s,w,...p){
  c.beginPath();c.moveTo(p[0],p[1]);for(let j=2;j<p.length;j+=2)c.lineTo(p[j],p[j+1]);if(k)c.closePath();paint(k,s,w)
 }
 const line=(col,width,...p)=>poly(null,col,width,...p)
 function grad(x,y,u,v,...a){
  const g=c.createLinearGradient(x,y,u,v)
  a.forEach((val,i)=>g.addColorStop(i/(a.length-1),val));return g
 }
 const shape=(d,k,s,w=1)=>{const p=new Path2D(d);if(k){c.fillStyle=k;c.fill(p)}if(s){c.lineWidth=w;c.strokeStyle=s;c.stroke(p)}}
 const star=(x,y,r,k)=>poly(k,null,0,x,y-r,x+r*.23,y-r*.22,x+r*.84,y,x+r*.23,y+r*.22,x,y+r,x-r*.23,y+r*.22,x-r*.84,y,x-r*.23,y-r*.22)
 function screw(x,y,r,a=0){
  circle(x,y,r+1,ink);circle(x,y,r,grad(0,y-r,0,y+r,ivory,metal,ink,shine))
  place(x,y,a,()=>line(ink,r*.4,-r*.7,0,r*.7,0))
 }
 function stamp(x,y,p,cell,colors){
  p.forEach((row,j)=>{for(let i=0;i<row.length;i++){const k=colors[row[i]];if(k)box(x+i*cell,y+j*cell,cell,cell,k)}})
 }
 const flower=(x,y,r)=>place(x,y,.22,()=>{
  for(let j=0;j<5;j++)place(0,0,tau*j/5,()=>shape('M0 0Q-9 -6 -4 -14L0 -11L4 -14Q9 -6 0 0',j%2?shine:lit(edge,.35),edge,.8))
  circle(0,0,2.5,'#ffd057')
 },r,r)
 // Negative space in each lane is intentional. Etching and ornaments live
 // outside the play area, which has a fixed minimum contrast for the note heads.
 c.save();c.beginPath();c.rect(0,0,928,2048);c.clip()
 box(0,0,928,2048,ink)
 box(64,0,800,2048,grad(0,0,0,2048,dim(paper,.38),paper,lit(paper,.04),paper))
 for(let l=0;l<5;l++){
  const x=64+160*l,body=l%2?'#ffffff05':'#00000017'
  box(x+2,0,156,2048,body)
  box(x+2,0,156,2048,grad(x,0,x+160,0,'#00000050','#00000000','#00000000','#00000048'))
  if(retro){
   for(let y=0;y<2048;y+=16)box(x,y,160,3,'#00000029')
   for(let y=0;y<2048;y+=36)for(let i=0;i<4;i++)box(x+16+32*i,y,3,3,shine+'1b')
  }else if(rail==='dots'){
   for(let y=0;y<2048;y+=16)for(let i=0;i<9;i++)circle(x+10+16*i+(y%32?7:0),y,2.5,shine+'12')
  }else if(['wood','piano','buoy'].includes(rail)){
   for(let i=0;i<23;i++){let u=x+rand()*153;line(shine+'0b',1+rand()*2,u,0,u+5,600,u-2,820,u+3,2048)}
  }else if(['prism','fold','ice','window'].includes(rail)){
   for(let y=-150;y<2048;y+=275)poly(shine+'0c',null,0,x,y,x+160,y+110,x+160,y+244)
  }else if(['bus','neon','skyline'].includes(rail)){
   for(let y=l*56-330;y<2048;y+=330){
    line(edge+'32',2,x+12,y,x+12,y+155,x+33,y+176,x+33,y+270)
    circle(x+33,y+270,4,shine+'37')
   }
  }else if(rail==='vinyl'||rail==='depth'){
   for(let y=0;y<2048;y+=53)box(x+3,y,154,2,shine+'13')
  }
  for(let d of [-1,1]){
   const xx=x+80+77*d
   box(xx-3,0,6,2048,'#04091394');box(xx,0,retro?3:1.6,2048,edge+'63')
   if(retro)for(let y=0;y<2048;y+=64)box(xx-1,y,4,18,shine+'4a')
  }
  box(x+78,0,4,2048,retro?edge+'5b':cols[l]+'38')
  box(x+79,0,retro?2:1.2,2048,shine+'4a')
 }
 // Central inlays, dimmed like an engraved fretboard.
 for(let i=0;i<7;i++)place(464,230+237*i,0,()=>{
  c.globalAlpha=.095
  if(retro){for(let j=-3;j<=3;j++)box(-4*(4-Math.abs(j)),j*8,8*(4-Math.abs(j)),8,shine)}
  else if(rail==='petal')flower(0,0,2.6)
  else if(rail==='honey')shape('M-30 0L-15 -26H15L30 0L15 26H-15Z',null,edge,5)
  else if(rail==='vinyl'||rail==='depth'){for(let j=10;j<=36;j+=8)circle(0,0,j,null,edge,3)}
  else if(rail==='deco'||rail==='sun'||rail==='window')star(0,0,38,shine)
  else if(rail==='buoy')shape('M0 -18V24M-24 2Q-17 24 0 24Q17 24 24 2M-13 -10H13',null,shine,5)
  else if(rail==='bubbles')circle(0,0,20,null,shine,5)
  else poly(null,shine,4,0,-33,24,0,0,33,-24,0,0,-33)
 })
 for(let side=0;side<2;side++)place(side?928:0,0,0,()=>{
  // Paint the outside profile, then engrave its central channel.
  c.beginPath();c.rect(0,0,64,2048);c.clip()
  box(1,0,61,2048,retro?metal:grad(0,0,64,0,ink,dim(metal,.16),metal,lit(metal,.22),metal,dim(metal,.63),ink))
  box(5,0,4,2048,edge);box(9,0,3,2048,dim(edge,.32));box(12,0,2,2048,ink)
  box(53,0,7,2048,ink);box(54,0,3,2048,shine)
  for(let j=0;j<16;j++)place(0,128*j,0,()=>{
   const dark=dim(metal,.47),light=lit(edge,.21)
   if(rail==='brick'){
    // Tiny green LCD blocks, cartridge contacts and the occasional four-point spark.
    box(0,0,7,128,'#101e16');box(9,0,5,128,'#6a8f38')
    for(let y=0;y<128;y+=32){
     box(15,y,36,32,'#121f15');box(19,y,28,26,'#6b8c33')
     box(19,y,28,5,'#afce4b');box(19,y,4,21,'#8db044')
     box(25,y+7,17,12,'#486729')
    }
    if(j%2===0){
     box(10,38,44,49,'#112119');box(14,42,36,41,'#849d36')
     stamp(18,46,['1111111','1112111','1123211','1233321','1123211','1112111','1111111'],4,[null,'#29431b','#b6ce45','#f4ffc2'])
    }
   }else if(rail==='arcade'||rail==='city'){
    for(let k=0;k<3;k++){
     let h=24+Math.floor(rand()*11)*8
     box(14+12*k,120-h,12,h,ink)
     for(let y=124-h;y<117;y+=10)box(16+12*k,y,6,5,rand()>.58?edge:shine)
    }
    box(4,119,57,6,edge)
   }else if(rail==='space'||rail==='fish'||rail==='vine'){
    const grid=rail==='space'?['...w...','..www..','..waw..','.bwwwb.','bwwawwb','..bbb..','..a.a..']:rail==='fish'?['..bbb..','.bwwwb.','bwbwwbb','bwwwwbb','.bwwwb.','..bbb..']:['...aba.','..bbba.','.bbbaa.','..aa...','...abb.','..aabb.','...aa..']
    box(13,0,39,128,dim(metal,.42))
    if(rail==='vine')for(let i=0;i<16;i++)box(28+Math.round(Math.sin(i*Math.PI/8)*1.8)*4,i*8,8,9,edge)
    stamp(15,50,grid,5,{b:edge,a:shine,w:ivory})
    box(21,8,6,6,shine);box(43,103,4,5,edge)
   }else if(rail==='piano'){
    for(let j=0;j<4;j++){
     box(13,32*j,41,29,j%2?'#f5d599':'#ffe8b7')
     if(j!==2)box(13,32*j-9,26,17,ink)
    }
    box(3,0,5,128,'#991f1b')
   }else if(rail==='petal'){
    shape('M21 0Q60 33 29 73Q12 94 21 128',null,shine,2.6)
    if(j%2===0)flower(33,58,1.46)
    else {circle(36,47,6,shine);place(26,88,.4,()=>circle(0,0,5,edge,null,0,12))}
   }else if(rail==='dots'){
    box(14,0,39,128,shine)
    for(let i=0;i<3;i++)for(let k=0;k<11;k++)circle(20+i*12,k*12+(i%2?6:0),3,ink)
    place(33,66,.2,()=>shape('M-6 -59L20 -43L6 -2L17 -3L-10 47L-4 9L-20 19Z',edge,ink,5))
   }else if(rail==='hazard'||rail==='buoy'){
    box(14,0,38,128,dark)
    for(let y=10;y<118;y+=39)poly(j%2&&rail==='buoy'?shine:edge,null,0,15,y+2,51,y-13,51,y+7,15,y+24)
    box(8,118,49,12,ink);screw(31,124,6,.65)
   }else if(rail==='marquee'||rail==='vinyl'){
    if(rail==='marquee'){
     for(let i=0;i<4;i++){circle(33,17+i*32,11,ink);circle(33,17+i*32,8,i%2?edge:shine);circle(31,15+i*32,4,ivory)}
    }else{
     for(let y=0;y<128;y+=8)box(15,y,37,1,edge)
     circle(33,64,21,ink,shine,2);circle(33,64,14,null,metal,3);circle(33,64,7,edge);circle(33,64,2,ink)
    }
   }else if(rail==='chain'){
    for(let y=0;y<128;y+=64){
     circle(33,32+y,13,null,ink,11,27);circle(33,32+y,13,null,edge,5,27)
     line(shine,7,32,y-12,32,y+12)
    }
   }else if(rail==='sun'||rail==='deco'){
    for(let x=0;x<3;x++)line(x%2?shine:edge,3,16+x*6,0,16+x*6,72,33,99,50-x*6,72,50-x*6,0)
    if(rail==='sun')star(33,60,20,ivory)
    else circle(33,108,5,edge)
   }else if(rail==='bubbles'||rail==='depth'){
    if(rail==='bubbles')for(let i=0;i<3;i++){let u=26+rand()*14,y=20+i*41,r=5+rand()*8;circle(u,y,r,dim(edge,.72),edge,2);circle(u-3,y-3,2,ivory)}
    else{
     for(let i=0;i<8;i++)box(i===0?17:i%2?39:29,i*16,34-(i===0?0:i%2?22:12),3,i===0?shine:edge)
     if(j%2)poly(shine,null,0,15,47,31,64,15,81)
    }
   }else if(rail==='fold'||rail==='prism'||rail==='ice'){
    const t=rail==='fold'?16:j%2?27:39
    poly(edge,null,0,14,0,t,58,52,0);poly(dim(edge,.56),null,0,14,0,t,58,14,128)
    poly(j%2?shine:light,null,0,14,128,t,58,52,128)
    poly(dim(shine,.18),null,0,52,0,t,58,52,128)
    line(ink,2,14,0,t,58,52,0)
   }else if(rail==='tape'||rail==='bus'){
    box(14,0,37,128,ink)
    for(let i=0;i<5;i++)box(18,i*12+8,29,7,i===4?edge:shine)
    if(rail==='tape'){circle(32,91,17,metal,shine,3);for(let k=0;k<5;k++)circle(32+10*Math.cos(k*tau/5),91+10*Math.sin(k*tau/5),3,ivory)}
    else for(let i=0;i<3;i++)box(18+11*i,76,7,40,i===1?edge:metal)
   }else if(rail==='window'){
    shape('M32 2Q-4 63 32 124Q68 63 32 2Z',j%2?edge:shine,ink,4)
    shape('M32 30L42 63L32 98L22 63Z',metal,ivory,2)
   }else if(rail==='honey'){
    for(let i=0;i<2;i++)place(32,32+i*64,0,()=>shape('M-18 -12V12L0 25L18 12V-12L0 -25Z',i?dim(edge,.51):dark,edge,4))
   }else if(rail==='sand'||rail==='wood'){
    for(let i=0;i<2;i++)place(32,32+i*64,0,()=>{
     shape('M-18 0L0 30L18 0L0 -30Z',i?dark:edge,ink,3)
     if(rail==='sand')shape('M-10 0L0 15L10 0L0 -15Z',i?edge:shine)
     else circle(0,0,5,shine)
    })
   }else if(rail==='cloud'){
    shape('M21 0C0 64 63 23 42 63C29 83 12 49 35 47C52 47 6 100 21 128',null,edge,4)
    star(39,98,10,shine)
   }else if(rail==='switch'){
    box(14,0,37,128,ink)
    for(let i=0;i<4;i++)line(i%2?edge:shine,4,22,i*32,22,i*32+18,42,i*32+32)
    line(shine,4,43,0,43,128)
   }else if(rail==='mint'){
    box(15,0,36,128,ivory)
    for(let i=0;i<4;i++)poly(i%2?edge:shine,null,0,15,i*32,51,i*32+12,51,i*32+28,15,i*32+16)
   }else if(rail==='castle'||rail==='invader'){
    box(12,0,42,128,ink)
    const grid=rail==='castle'?['a..b..a','a.aba.a','aaabaaa','aab.baa','aaa.aaa']:['.a...a.','..aaa..','.a.a.a.','aaaaaaa','a.....a']
    for(let i=0;i<2;i++)stamp(15,13+64*i,grid,5,{a:i?edge:shine,b:ivory})
   }else if(rail==='anchor'){
    circle(32,39,7,ink,shine,3)
    line(shine,4,32,46,32,92);line(edge,4,17,61,47,61)
    line(shine,4,16,78,32,92,48,78)
   }else if(rail==='check'){
    for(let row=0;row<8;row++)for(let k=0;k<2;k++)box(16+k*16,row*16,16,16,(row+k)%2?edge:ink)
    box(10,0,4,128,shine)
   }else if(rail==='stroke'){
    box(12,0,40,128,edge)
    for(let i=0;i<6;i++)poly(i%4?ink:shine,null,0,15,i*22,15,i*22+17,51,i*22-21)
   }else if(rail==='orbit'){
    circle(32,67,14,metal,edge,3)
    line(shine,4,13,80,52,55);star(21,24,7,shine)
   }else if(rail==='bricks'){
    for(let i=0;i<2;i++){
     box(14,64*i,37,62,i%2?edge:shine)
     for(let j=0;j<2;j++)circle(32,64*i+16+30*j,11,i%2?edge:shine,ink,2)
    }
   }else if(rail==='suits'){
    poly(edge,ink,2,32,4,47,33,32,60,17,33)
    for(let i=0;i<2;i++)circle(i?40:24,87,10,shine)
    poly(shine,null,0,14,87,50,87,32,115)
   }else if(rail==='skyline'||rail==='neon'){
    box(13,0,39,128,dark)
    for(let y=5;y<128;y+=30)line((y-5)%60===0?shine:edge,6,17,y,33,y+14,49,y)
    if(rail==='skyline')for(let i=0;i<2;i++)box(16+i*28,0,4,82,shine)
   }
  })
 },side?-1:1)
 c.restore()
 // Four faces per colour: pick, tap, idle and pressed target.
 function blockKey(p,tap,goal,hot){
  const pocket=form==='pocket',space=form==='space',reef=form==='reef',leaf=form==='forest'
  const base=pocket?'#08160f':ink,border=pocket?'#cee277':reef?'#66dcff':ivory
  c.save();c.scale(8,8)
  function shell(x,y,w,h,steps,fill){
   for(let i=0;i<h;i++){
    const d=steps[Math.min(i,h-1-i)]||0
    box(x+d,y+i,w-2*d,1,fill)
   }
  }
  const steps=pocket?[2,1]:space?[6,4,3,2]:leaf?[6,3,1,1]:reef?[2,2]:[4,2,1]
  shell(-15,-7,30,15,steps,base)
  shell(-14,-6,28,13,steps,goal?border:dim(p,.47))
  shell(-14,-6,28,11,steps,goal?dim(p,.68):p)
  shell(-13,-5,26,10,steps,goal&&!hot?base:lit(p,.56))
  shell(-12,-4,24,10,steps,goal?dim(p,.49):dim(p,.4))
  shell(-12,-4,24,8,steps,goal&&!hot?dim(p,.73):p)
  if(goal){
   shell(-12,-5,24,10,steps,p)
   shell(-10,-4,20,8,steps,hot?lit(p,.3):base)
   shell(-9,-3,18,6,steps,hot?p:dim(p,.79))
   box(-5,0,10,1,hot?ivory:p)
   if(hot){box(-4,-2,8,1,'#ffffff');box(-3,-1,6,1,'#ffffff')}
  }else{
   box(-9,-4,16,1,lit(p,.52))
   box(-9,3,18,1,dim(p,.2))
   for(let d of [-1,1]){box(d===1?9:-11,-2,2,2,ivory);box(d===1?10:-11,0,1,2,dim(p,.29))}
   if(tap){
    shell(-8,-5,16,11,[3,2,1],base)
    shell(-7,-4,14,9,[3,2,1],ivory)
    shell(-4,-2,8,5,[1],base)
   }else{
    for(let j=0;j<4;j++){
     const u=2*j
     box(-7+u,j-2,4,4,base);box(3-u,j-2,4,4,base)
    }
    for(let j=0;j<4;j++){box(-7+2*j,j-3,3,3,'#fffefb');box(4-2*j,j-3,3,3,'#fffefb')}
   }
  }
  if(space||reef){box(-16,-2,3,4,base);box(13,-2,3,4,base);box(-15,-1,2,2,p);box(13,-1,2,2,p)}
  if(leaf){box(-12,-5,2,2,border);box(-10,-6,3,2,border)}
  c.restore()
 }
 const silhouettes={
  toon:'M-108 7Q-114 -52 -35 -53L35 -53Q109 -52 108 5Q103 52 39 52H-39Q-103 52 -108 7Z',
  comic:'M-111 11L-75 -42L97 -50L111 -20L85 44L-96 50Z',
  visor:'M-117 14L-86 -34L-33 -49H33L86 -34L117 14L66 44H-66Z',
  stud:'M-96 -46Q-111 -44 -112 -26V24Q-110 48 -88 48H88Q110 48 112 24V-26Q111 -44 96 -46Z',
  bolts:'M-114 -12L-80 -47H80L114 -12V20L80 48H-80L-114 20Z',
  gem:'M-117 0L-72 -45L0 -58L72 -45L117 0L63 43L0 58L-63 43Z',
  ice:'M-110 -4L-76 -30L-29 -52L33 -49L109 -22L99 20L60 52L-49 45L-103 18Z',
  cut:'M-116 -22L-75 -52L-10 -44L65 -51L114 -21L70 40L-24 53L-94 27Z',
  hex:'M-114 0L-68 -50H68L114 0L68 50H-68Z',
  disco:'M-116 0C-116 -73 116 -73 116 0C116 73 -116 73 -116 0Z',
  leaf:'M-115 -25Q-12 -83 98 -25L117 -35Q101 37 27 47Q-86 60 -115 -25Z',
  deco:'M-112 18V-16H-93V-31H-71V-48H-27L0 -55L27 -48H71V-31H93V-16H112V18H93V33H71V48H27L0 55L-27 48H-71V33H-93V18Z',
  tape:'M-97 -47H97Q111 -47 111 -30V30Q111 47 97 47H-97Q-111 47 -111 30V-30Q-111 -47 -97 -47Z'
 }
 function smoothKey(p,tap,goal,hot){
  const kind=form==='disc'||form==='pearl'?'disco':form
  const d=silhouettes[kind],outer=dim(p,.62),facet=['gem','ice','hex','cut'].includes(form)
  const bright=hot?ivory:lit(p,.67),trim=form==='deco'||form==='disc'?shine:bright
  c.lineJoin=toon?'round':'bevel'
  function cast(dx,dy,a,b,k,s,w){place(dx,dy,0,()=>shape(d,k,s,w),a,b)}
  // Shadow, key travel, chamfer, inlaid colour. Highlights stay inside the profile.
  cast(0,8,1,1,outer,ink,11)
  cast(0,5,.99,.99,grad(-104,0,104,0,dim(p,.33),outer,p,outer,dim(p,.29)))
  cast(0,-3,1,1,goal?p:grad(0,-50,0,50,bright,p,dim(p,.32)),toon?ink:hot?ivory:outer,toon?10:5)
  const inside=goal&&!hot?grad(0,-48,0,48,dim(p,.78),dim(p,.92),dim(p,.76)):grad(0,-52,0,54,lit(p,.63),lit(p,.19),p,dim(p,.22))
  cast(0,-4,goal?.81:.9,goal?.68:.82,inside,goal?dim(p,.57):trim,goal?5:3)
  c.save();c.translate(0,-4);c.scale(goal?.8:.88,goal?.67:.81);c.clip(new Path2D(d))
  if(facet&&!goal){
   const v=[[-117,0],[-65,-42],[0,-56],[70,-44],[115,2],[71,45],[0,51],[-69,41],[-117,0]]
   for(let i=0;i<8;i++)poly([outer+'42','#ffffff60','#ffffff25',outer+'28'][i%4],null,0,4,-2,...v[i],...v[i+1])
   line(bright,3,-100,-6,-51,-25,52,-25,105,-8)
  }else if(form==='comic'){
   for(let y=-20;y<60;y+=11)for(let x=-100;x<=104;x+=12)circle(x+(y%2?6:0),y,3.1,'#06041663')
  }else if(form==='leaf'){
   for(let i=-3;i<5;i++)line(shine+'7a',2,24*i,1,28*i-20,-42)
   line(shine,3,-100,-16,0,4,107,-25)
  }else if(!goal||hot){
   shape('M-121 -63H123L88 -4Q-30 -30 -112 -6Z','#ffffff35')
   shape('M-80 -30Q-56 -39 -35 -36',null,ivory,6)
  }
  c.restore()
  if(form==='stud'||form==='bolts'||form==='tape'){
   for(let v of [-1,1]){
    if(form==='tape'){circle(74*v,-2,15,outer,trim,3);circle(74*v,-2,6,trim)}
    else screw(v*86,-2,9,v*.74)
   }
  }else if(form==='pearl'||form==='toon'){
   circle(-76,-19,10,ivory,null,1,5);circle(-91,-10,3.7,ivory)
   circle(76,15,5,bright)
  }else if(form==='leaf'){flower(65,-3,1.04)}
  else if(form==='deco'||form==='visor')for(let v of [-1,1])for(let j=0;j<3;j++)line(trim,4,v*(57+j*8),-23+j*4,v*(66+j*8),-2,v*(57+j*8),17-j*4)
  else if(form==='disc')for(let v of [-1,1]){circle(v*76,-3,14,ink,edge,2);circle(v*76,-3,6,shine)}
  if(goal){
   line(hot?ivory:p,6,-29,-2,29,-2)
   if(hot){line(ivory,3,-19,-10,19,-10);star(0,-1,14,ivory)}
  }else if(tap){
   circle(0,-1,54,ink,ink,3,36)
   circle(0,-3,47,ivory,null,0,30)
   circle(0,-3,27,ink,null,0,15)
  }else{
   shape('M-51 -29L0 -6L51 -29V-1L0 32L-51 -1Z',ink,ink,4)
   shape('M-47 -26L0 -5L47 -26V-6L0 21L-47 -6Z','#fffefd')
  }
 }
 for(let i=0;i<20;i++){
  const k=Math.floor(i/5),l=i%5,x=1024+(i%2)*256,y=Math.floor(i/2)*160
  c.save();c.beginPath();c.rect(x,y,256,160);c.clip();c.translate(x+128,y+80)
  const fn=retro?blockKey:smoothKey
  fn(cols[l],k===1,k>=2,k===3)
  c.restore()
 }
 held={sheet,id,retro,form,edge,shine,rail,name}
 return held
}
return {make,names:catalog.map(r=>r[0])}
})()
