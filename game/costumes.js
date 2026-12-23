// Hand-drawn wardrobe pieces in the local coordinates of each bone.
// Cached independently of the animated poses and of the player's canvas size.
window.Costumes=(()=>{
'use strict'
const swatches=[
 null,
 ['#ffc233','#a91541','#8a3d13','#fff6af','#640b37'],
 ['#19dfca','#6326d0','#064766','#dcfffa','#29185f'],
 ['#242338','#faf3df','#0e1022','#85839d','#948784'],
 ['#b45a2b','#ffcb74','#522822','#ffd59c','#915426'],
 ['#72b6ff','#e8fcff','#263d98','#fffaff','#92afdb'],
 ['#b51c39','#c2d8f3','#420e26','#fa7584','#4b5576'],
 ['#52525c','#f4f3ed','#181821','#bcbcc4','#84848d'],
 ['#15151a','#fffef9','#06060d','#5e5e64','#9f9fa9'],
 ['#704de0','#7dfaff','#291e76','#e3eeff','#2b92ec'],
 ['#bc1c26','#171522','#510c1a','#ff7460','#ffc950']
]
const bounds={hat:[-58,-87,116,101],shoes:[-58,-84,116,92],jacket:[-66,-18,132,151]}
const cache=new Map()
const editions={hat:Hats42,shoes:Shoes42,jacket:Jackets42}
function render(c,kind,n,style){
 const pixel=style==='pixel',comic=style==='comic',toon=style==='toon',anime=style==='anime',metal=style==='3d'
 const [base,trim,dark,light,edge]=swatches[n],white='#fff9df'
 const ink=style==='manga'?'#090909':anime?'#291832':comic?'#0f0a20':toon?'#25131c':'#141126'
 const w=toon?4.3:comic?3.9:pixel?4.6:metal?2.15:2.45
 c.lineJoin=toon?'round':'bevel';c.lineCap='round'
 function grad(x1,y1,x2,y2,...colors){
  if(pixel||toon)return colors[Math.floor(colors.length*.5)]
  const q=c.createLinearGradient(x1,y1,x2,y2)
  colors.forEach((color,i)=>q.addColorStop(i/(colors.length-1),color))
  return q
 }
 const cloth=grad(-45,-11,41,6,dark,base,metal?light:base,base,dark)
 const silver=grad(-20,-30,23,2,'#56668d','#cedff4','#ffffff','#657393','#d4f1ff')
 const gold=grad(-36,-61,35,-6,'#9f4712','#ffc233','#ffffac','#ffbe30','#b25111','#ffdd5a')
 const leather=grad(-45,0,39,-20,'#1d152b','#423144','#292034','#52404f','#1a1422')
 function p(d,color,stroke=ink,size=w){
  const shape=new Path2D(d)
  if(color){c.fillStyle=color;c.fill(shape)}
  if(stroke&&size){c.lineWidth=size;c.strokeStyle=stroke;c.stroke(shape)}
 }
 const paint=(d,color)=>p(d,color,null)
 const line=(d,color=ink,size=1.8)=>p(d,null,color,size)
 function circle(x,y,r,fill,stroke=ink,size=1.5){
  c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=fill;c.fill()
  if(stroke){c.strokeStyle=stroke;c.lineWidth=size;c.stroke()}
 }
 function pair(cb){
  cb();c.save();c.scale(-1,1);cb();c.restore()
 }
 function at(x,y,scale,cb){
  c.save();c.translate(x,y);c.scale(scale,scale);cb();c.restore()
 }
 function stud(x,y,s=1){
  at(x,y,s,()=>{
   p('M-4 0L0 -4L4 0L0 5Z',silver,ink,1.25)
   paint('M0 -3V3L-3 0Z',white)
  })
 }
 function gem(x,y,s=1){
  at(x,y,s,()=>{
   p('M0 -12L9 0L0 12L-9 0Z',trim,ink,1.75)
   paint('M-7 0L0 -9V9Z',edge)
   paint('M0 -9L-7 0L0 -3L6 0Z','#fff2b8')
   circle(2,-2,1.55,white,null)
  })
 }
 function star(x,y,s=1,col=trim){
  at(x,y,s,()=>p('M0 -10L3 -3L10 -3L5 1L7 8L0 4L-7 8L-5 1L-10 -3L-3 -3Z',col,ink,1.6))
 }
 function puff(x,y,s=1){
  at(x,y,s,()=>{
   p('M-11 1Q-17 -6 -8 -8Q-6 -16 1 -11Q9 -15 10 -6Q17 -3 12 4Q13 11 4 10Q-1 16 -6 11Q-15 11 -11 1Z',trim,ink,2.9)
   paint('M-10 1Q0 9 11 2Q11 9 3 8Q-3 13 -9 7Z',edge)
   circle(-3,-5,3,'#fff',null)
  })
 }
 // Retain ink, half-tone and cel highlights when switching outfits.
 function texture(d){
  if(toon||pixel)return
  c.save();c.clip(new Path2D(d))
  if(comic){
   c.fillStyle='#1d102960'
   for(let i=-16;i<32;i++)for(let j=-10;j<10;j++){
    let x=j*6+(i%2)*3
    if(x<10&&x>-36)continue
    c.beginPath();c.arc(x,5*i,1.27,0,Math.PI*2);c.fill()
   }
   for(let i=-10;i<30;i++)line('M-58 '+(5*i+8)+'l28 -13','#130a2299',1.25)
  }else{
   paint('M-76 95L-26 -82L-17 -82L-65 95ZM-58 95L-14 -82L-9 -82L-52 95Z',anime?'#fff8fa5c':'#ffffffe0')
   if(metal)paint('M7 110L33 -75L40 -75L15 110Z','#ffffff63')
  }
  c.restore()
 }
 // Detective suiting. Pinstripes follow the cut of the cloth.
 function pinstripe(d,x,y,width,height,slant){
  c.save();c.clip(new Path2D(d))
  for(let j=-1;j<width/6+2;j++)line('M'+(x+j*6)+' '+y+'l'+slant+' '+height,'#ffffff70',pixel?1.8:1.1)
  c.restore()
 }
 // Clip the checkerboard to the actual sewn panel, including its seam.
 function checks(d,x,y,cols,rows,s){
  c.save();c.clip(new Path2D(d));c.fillStyle=trim;c.fillRect(x,y,cols*s,rows*s)
  c.fillStyle=dark
  for(let i=0;i<rows;i++)for(let j=i%2;j<cols;j+=2)c.fillRect(x+j*s,y+i*s,s,s)
  c.restore();line(d,ink,2)
 }
 function crystal(x,y,scale,tilt=0){
  at(x,y,scale,()=>{
   c.rotate(tilt)
   p('M0 -17L9 -4L6 6L0 14L-7 6L-9 -5Z',edge,ink,2)
   paint('M0 -16L2 -3L-8 -5Z',light)
   paint('M2 -3L8 -4L0 -16Z',base)
   paint('M2 -3L8 -4L0 12Z',trim)
   paint('M-8 -5L2 -3L0 12L-6 6Z','#508bff')
   line('M0 -13L2 -3L0 10M-7 -5L2 -3L7 -4','#fcfeff',1.35)
  })
 }
 function nova(x,y,s=1){
  at(x,y,s,()=>p('M0 -11L2 -2L8 0L2 2L0 11L-2 2L-8 0L-2 -2Z',white,trim,1.6))
 }
 function seal(x,y,s=1){
  at(x,y,s,()=>{
   circle(0,0,9,edge,ink,1.7);circle(0,0,7,trim,null)
   for(let i=0;i<3;i++){
    c.save();c.rotate(i*Math.PI*2/3)
    paint('M0 -6Q5 -4 2 -1L0 1L-2 -1Q-5 -4 0 -6Z',edge)
    c.restore()
   }
   circle(0,0,2,base,null)
  })
 }
 function hat(){
  switch(n){
  case 1:{
   const main='M-36 1L-47 -42L-24 -23L-21 -50L-8 -27L0 -61L10 -26L23 -48L24 -23L47 -42L36 1Q0 -8 -36 1Z'
   p('M-36 -13Q-35 -47 0 -43Q35 -47 36 -13Z',trim)
   p(main,gold)
   pair(()=>{
    paint('M40 -32L34 -10L21 -12Z',dark)
    circle(46,-42,4,base);circle(22,-49,3,light)
   })
   circle(0,-61,5,light);texture(main)
   p('M-40 -9Q0 -20 40 -9V4Q0 -4 -40 4Z',base)
   line('M-37 -7Q0 -16 37 -7',white,2)
   pair(()=>{gem(22,-7,.55);circle(33,-4,2,trim,null)})
   gem(0,-14,1.18)
   break
  }
  case 2:{
   const main='M-39 -4Q-42 -43 -15 -49Q24 -58 36 -19L40 -7L3 0Z'
   circle(-8,-51,5,trim);p(main,cloth)
   paint('M-37 -6Q-41 -41 -14 -48Q-30 -36 -25 -7Z',trim)
   line('M-9 -48Q-28 -38 -22 -8M-7 -48Q13 -40 20 -14',ink,1.5)
   texture(main)
   p('M-39 -12Q17 -24 48 -4Q52 6 33 6L-40 1Z',trim)
   paint('M-35 -9Q9 -20 43 -5L36 -5Q11 -13 -35 -6Z',light)
   p('M-1 -43L-12 -27L-4 -29L-9 -16L11 -35L3 -33L10 -43Z',white,ink,1.7)
   break
  }
  case 3:{
   const main='M-27 -8L-34 -65Q-8 -74 34 -65L27 -8Z'
   p(main,cloth)
   p('M-34 -65Q0 -77 34 -65Q2 -58 -34 -65Z','#47465f',ink,2.5)
   line('M-27 -57L-22 -32',light,3)
   texture(main)
   p('M-30 -25Q0 -20 30 -25L29 -7L-29 -7Z',trim,ink,2)
   p('M-48 -9Q-1 -18 47 -9Q54 2 36 3Q0 0 -36 3Q-51 3 -48 -9Z',cloth)
   line('M-42 -6Q-24 -11 1 -9',light,2.8)
   p('M17 -18Q20 -39 44 -45Q48 -30 17 -18Z','#de3f59',ink,2)
   line('M16 -14L38 -39',gold,1.9);circle(18,-17,4,gold)
   break
  }
  case 4:{
   const main='M-30 -7Q-18 -46 -11 -54Q0 -62 12 -52Q24 -31 30 -7Z'
   p(main,cloth);texture(main)
   p('M-24 -27Q7 -23 24 -27L29 -12L-29 -12Z',trim,ink,2)
   line('M-21 -22L-15 -16L-8 -22L-1 -16L5 -22L12 -16L19 -22',dark,2)
   p('M-49 -22Q-29 -9 0 -13Q25 -8 49 -22Q48 -3 34 1Q0 7 -30 2Q-50 0 -49 -22Z',cloth)
   line('M-44 -14Q0 2 44 -14',trim,3)
   for(let j=-3;j<=3;j++)circle(j*12,-2-j*j*.73,2,trim,null)
   break
  }
  case 5:{
   const main='M-39 -15Q-34 -54 -10 -58L5 -64Q40 -53 40 -12Z'
   p(main,cloth)
   for(let j=-2;j<=2;j++)line('M'+(3+j*4)+' -54Q'+(j*14)+' -43 '+(j*13)+' -16',j%2?trim:dark,2)
   texture(main);puff(3,-65,1.12)
   p('M-42 -22Q0 -29 42 -22L42 2Q0 -3 -42 2Z',trim)
   for(let j=-3;j<=3;j++)line('M'+j*11+' -19l-1 15',edge,2.55)
   p('M-10 -21H10V-2H-10Z',dark,ink,1.55)
   line('M0 -18V-5M-5 -15L5 -8M-5 -8L5 -15',trim,2.1)
   break
  }
  case 6:{
   const main='M-38 0Q-27 -37 0 -32Q27 -37 38 0Q0 -8 -38 0Z'
   p(main,leather);texture(main)
   pair(()=>{
    p('M14 -17Q20 -36 36 -42Q45 -50 42 -66Q61 -41 35 -12Z',cloth)
    paint('M25 -20Q44 -35 46 -50Q54 -37 33 -16Z',dark)
    line('M28 -26L39 -20M34 -35L45 -30',ink,1.7)
    p('M11 -25L39 -16L35 -4L9 -13Z',silver,ink,2.3)
   })
   p('M-39 -12L-9 -18L0 -11L10 -18L39 -12L42 3L0 -3L-42 3Z',cloth)
   pair(()=>{stud(19,-9,.93);stud(32,-6,.78)})
   gem(0,-10,.94)
   break
  }
  case 7:{ // Feutre de minuit
   const crown='M-33 -8L-32 -38Q-30 -55 -18 -51L-4 -46L14 -52Q26 -56 30 -39L36 -14Z'
   p(crown,cloth);pinstripe(crown,-35,-52,73,47,5)
   paint('M-29 -37Q-25 -53 -16 -47L-6 -43Q-24 -30 -17 -13L-27 -13Z',dark)
   line('M-20 -47L-6 -42Q8 -42 16 -48Q24 -49 26 -37',light,2.8)
   p('M-33 -22Q-7 -19 32 -30L35 -15L-33 -5Z',trim,ink,2.3)
   line('M-26 -16Q-5 -14 29 -24',edge,1.45)
   p('M-51 -10Q-10 -6 22 -16Q43 -23 51 -16Q36 -2 9 1L-27 5Q-46 4 -51 -10Z',cloth)
   paint('M-46 -6Q-27 0 3 -6L42 -17Q25 -3 -29 3Z',dark)
   line('M-44 -8Q-3 -4 26 -15',trim,2.4)
   p('M-25 -19L-28 -22L-22 -27L-15 -25L-14 -20L-19 -17L-23 -17L-14 -10L-16 -8Z',trim,ink,1.65)
   circle(-21,-22,3.25,dark,null)
   break
  }
  case 8:{ // Crête ska
   const crest='M-40 -11L-49 -44L-29 -28L-36 -61L-15 -39L-16 -76L-2 -44L9 -80L14 -41L35 -69L29 -32L49 -49L37 -8Z'
   p(crest,trim)
   paint('M-40 -14L-43 -31L-28 -17L-31 -41L-14 -24L-12 -49L-4 -23L8 -55L12 -22L29 -49L23 -20L40 -35L35 -12Z',edge)
   paint('M-38 -15L-24 -11L-29 -31L-13 -15L-14 -33L-1 -13L7 -40L12 -13L28 -34L23 -12L36 -25L36 -8Z',base)
   line('M-26 -21L-31 -49M-2 -21L8 -68M21 -24L31 -55',dark,1.2)
   const band='M-42 -14Q1 -25 42 -14L44 4Q1 -5 -44 4Z'
   checks(band,-45,-19,10,3,9)
   line('M-42 -14Q1 -25 42 -14',ink,3)
   pair(()=>stud(33,-7,1.23))
   break
  }
  case 9:{ // Diadème astral
   pair(()=>{
    p('M4 -9L20 -47L23 -25L49 -44L37 -13L43 -2Z',cloth)
    paint('M17 -15L21 -38L20 -14L45 -38L33 -14Z',trim)
    crystal(29,-24,.84,.5);crystal(15,-34,1.08,.21)
   })
   p('M-44 -15L-26 -10L0 -23L26 -10L44 -15L39 3L20 -1L0 7L-19 -1L-39 3Z',dark)
   line('M-40 -10L-25 -6L0 -16L25 -6L40 -10',trim,3)
   crystal(0,-26,1.89)
   nova(0,-58,.8);pair(()=>nova(30,-4,.58))
   break
  }
  case 10:{ // Kabuto carmin
   p('M-39 -4Q-38 -43 -1 -49Q34 -46 39 -4Z',trim)
   pair(()=>{
    p('M4 -46Q27 -34 29 -5L9 -4Z',cloth,ink,2.3)
    p('M24 -14L48 -29L44 -7L51 5L32 3Z',base)
    line('M31 -9L44 -18M36 -3L44 -6',edge,1.9)
   })
   p('M-43 -8Q-12 -21 0 -16Q21 -18 43 -8L38 4Q0 -6 -38 4Z',trim)
   line('M-38 -2Q0 -12 38 -2',edge,2.45)
   p('M-43 -70Q0 7 43 -70Q39 -19 0 -15Q-38 -21 -43 -70Z',gold,ink,2.6)
   // The bright inner arc is separate from the black outer rim.
   line('M-37 -55Q0 -1 37 -55',white,1.45)
   seal(0,-17,1.39)
   break
  }
  }
 }
 function shoes(){
  switch(n){
  case 1:{
   const main='M-39 -9L-40 -66L1 -65L8 -33L27 -25L44 -23L48 -12L44 -8Z'
   p(main,trim);texture(main)
   p('M-42 -70L-26 -61L-10 -73L6 -62L11 -45L-12 -40L-41 -50Z',gold)
   paint('M-37 -61L-16 -54L8 -56L5 -48L-14 -44L-38 -51Z',dark)
   gem(-15,-55,.9)
   p('M-38 -35L-2 -41L7 -27L-17 -21L-39 -24Z',gold,ink,2)
   p('M-2 -11L12 -32L24 -28L47 -33Q40 -25 49 -13L45 -7Z',gold)
   line('M9 -18Q21 -25 38 -24',light,3)
   p('M-43 -14H48L47 -4L6 -3L-19 -9L-20 -3H-43Z',leather)
   line('M-39 -11H45',light,1.8)
   break
  }
  case 2:{
   const main='M-44 -14L-39 -56L-20 -49L0 -61L8 -40L26 -27Q49 -24 46 -9L-42 -7Z'
   p(main,cloth);texture(main)
   p('M-44 -14L-37 -55L-24 -48L-31 -31L-15 -22L-12 -14Z',trim)
   p('M-13 -51L-2 -62L11 -39L30 -25L9 -21Z',edge,ink,2)
   for(let j=0;j<3;j++)line('M'+(-7+j*6)+' '+(-39+j*6)+'l14 -7',white,3.8)
   p('M-34 -37L-15 -33L-23 -27L-5 -31L-30 -16L-24 -25L-36 -26Z',white,ink,1.4)
   p('M16 -13Q24 -32 43 -21L47 -12Z',light,ink,2)
   p('M-46 -16L0 -12L47 -16L46 -7Q34 -1 -18 -3L-45 -3Z',white)
   line('M-42 -8L-7 -6',base,3);boxStud(-35,-11)
   break
  }
  case 3:{
   const main='M-44 -13Q-46 -32 -40 -44Q-29 -37 -19 -39L-7 -48Q3 -32 24 -29Q50 -28 47 -10Q29 -1 -8 -12L-44 -12Z'
   p(main,leather);texture(main)
   p('M-28 -38L-9 -42L19 -29Q4 -24 7 -11L-27 -16Q-15 -26 -28 -38Z',trim,ink,2.1)
   for(let j=0;j<3;j++)line('M'+(-14+5*j)+' '+(-29+2*j)+'l8 -9',ink,2.5)
   line('M22 -28Q12 -21 18 -10',light,1.7)
   line('M25 -23Q36 -24 40 -19',trim,3)
   for(let j=0;j<5;j++)circle(-21+j*5,-19+1.7*Math.sin(j*.7),1.2,ink,null)
   p('M-46 -16L-16 -13Q24 -7 47 -13V-7Q33 1 4 -4L-17 -9V-3H-46Z',ink,ink,2)
   break
  }
  case 4:{
   const main='M-40 -9L-39 -69L-20 -59L3 -68L-2 -30Q15 -13 48 -22L44 -7L22 -5L-17 -14L-21 -7Z'
   p(main,cloth);texture(main)
   line('M-35 -61Q-20 -46 -2 -61',trim,3.5)
   paint('M-29 -50L-18 -42L-5 -51L-19 -28Z',trim);star(-19,-42,.77,base)
   p('M-41 -34L-2 -29L0 -20L-41 -25Z',dark,ink,1.8)
   circle(-20,-27,5.5,gold)
   line('M9 -19Q24 -10 42 -17',trim,3.2)
   p('M-43 -18L-18 -18L21 -10L47 -16V-8Q28 -1 15 -4L-17 -11L-22 -3H-42Z',leather)
   line('M-39 -9H-23',edge,1.9)
   star(-43,-20,.63,gold)
   break
  }
  case 5:{
   const main='M-42 -16L-41 -54L0 -57L8 -36Q48 -34 45 -10H-43Z'
   p(main,cloth);texture(main)
   p('M-43 -35L-1 -39L7 -29L-43 -24Z',dark,ink,2)
   line('M-39 -29L-3 -34',edge,3.2)
   p('M-40 -27L2 -29L18 -14H-42Z',base,ink,2.25)
   p('M12 -12L15 -32Q43 -35 47 -15Z',dark)
   line('M21 -27L31 -26',trim,3)
   p('M-46 -19Q0 -11 46 -19V-4H-46Z',trim)
   for(let j=-4;j<=4;j++)line('M'+j*10+' -8v5',ink,3)
   p('M-44 -64Q-40 -73 -32 -68Q-22 -77 -15 -70Q1 -75 7 -64L5 -49Q-3 -43 -14 -48Q-26 -41 -33 -47Q-44 -42 -44 -52Z',trim)
   paint('M-40 -54Q-20 -47 3 -54L3 -49L-34 -47Z',edge)
   line('M-24 -39L-12 -19M-12 -39L-24 -19',white,3.2)
   break
  }
  case 6:{
   const main='M-41 -12L-38 -66L1 -62L9 -34L31 -28L46 -20L47 -9Z'
   p(main,leather);texture(main)
   p('M-39 -64L-2 -64L4 -51L-41 -53Z',base,ink,2)
   p('M-42 -45L1 -43L6 -33L-41 -34Z',base,ink,2)
   for(let j=0;j<3;j++){stud(-32+j*12,-58,.9);stud(-32+j*12,-39,.81)}
   p('M4 -12L16 -33L40 -26L48 -16L47 -11Z',cloth)
   pairSpikes()
   p('M-46 -17L48 -16V-4H-46Z',leather)
   line('M-42 -13L45 -12',base,2.8)
   for(let j=0;j<6;j++)line('M'+(-37+j*15)+' -8v4',silver,2.1)
   break
  }
  case 7:{ // Bottines de minuit
   const leatherBoot='M-42 -17L-35 -60L-8 -64L6 -36L19 -26Q54 -25 47 -12L38 -7L-8 -10Z'
   p(leatherBoot,cloth);pinstripe(leatherBoot,-35,-62,34,42,-5)
   p('M-40 -15L-37 -28Q-21 -25 -21 -37L-19 -60L-10 -64L4 -38L26 -25L13 -12Z',trim,ink,2)
   paint('M-35 -19L-18 -28L6 -18L-14 -21Z',edge)
   p('M10 -11L14 -24Q22 -22 25 -26Q41 -25 48 -16L47 -10Z',dark,ink,1.8)
   line('M-32 -55L-10 -59M24 -22Q36 -22 39 -19',trim,2.35)
   for(let j=0;j<4;j++)circle(-13+j*j*.7,-53+j*7,2.15,ink,null)
   p('M-44 -19Q8 -11 47 -15L46 -7Q25 -2 1 -7L-16 -10L-19 -3H-44Z',dark)
   line('M-40 -15Q16 -8 43 -12',trim,1.7)
   break
  }
  case 8:{ // Rangers ska
   p('M-39 -12L-42 -66L-5 -71L2 -43L13 -27Q50 -33 48 -9Z',cloth)
   checks('M-43 -68L-4 -71L-1 -53L-43 -48Z',-44,-72,6,4,8)
   p('M-37 -44L-21 -47L-15 -23L-37 -16Z',base,edge,1.7)
   line('M-32 -42L-27 -22',trim,1.85)
   for(let j=0;j<3;j++){
    const px=-18+3*j,py=-46+7*j
    line('M'+px+' '+py+'l17 4M'+px+' '+(py+5)+'l15 -8',trim,2.4)
   }
   p('M8 -13L15 -26Q38 -35 48 -18L46 -13Z',trim,ink,2)
   paint('M13 -15L31 -21L45 -18L45 -14Z',edge)
   p('M-45 -20L-5 -16L46 -20L48 -6L36 -3H-44Z',ink)
   line('M-41 -17L-4 -12L44 -15',trim,3)
   for(let j=0;j<7;j++)line('M'+(-37+j*13)+' -8v4',edge,3.6)
   break
  }
  case 9:{ // Bottes astrales
   const boot='M-40 -12L-39 -65L-26 -72L-3 -62L1 -33L17 -27L43 -24L50 -10L38 -6L-4 -6L-23 -12L-26 -5L-43 -4Z'
   p(boot,cloth);texture(boot)
   p('M-44 -72L-25 -62L-2 -74L6 -53L-11 -45L-36 -48Z',dark)
   paint('M-41 -67L-24 -60L-3 -69L-9 -55L-27 -49Z',trim)
   p('M-36 -28L-52 -54L-36 -45L-27 -25Z',base,ink,2)
   crystal(-22,-52,1.17);crystal(-5,-37,.79,.27)
   p('M-3 -15L15 -31L42 -27L48 -17L39 -10L17 -16Z',edge,ink,2)
   paint('M22 -23L39 -25L46 -19L37 -15Z',light)
   line('M-38 -40L-27 -32L-20 -37M-39 -17L-19 -20L5 -9L43 -12',trim,2.8)
   nova(-14,-24,.8)
   break
  }
  case 10:{ // Grèves carmin
   p('M-37 -12L-37 -68L0 -70L2 -32L19 -27L43 -25Q50 -16 45 -8L25 -4L-37 -5Z',trim)
   p('M-23 -61L-10 -68L4 -65L-1 -30L-16 -27Z',cloth,ink,2.3)
   for(let j=0;j<3;j++)at(-16,-63+j*12,1,()=>{
    p('M-26 -7L1 -4L19 -8L21 0L-1 5L-26 1Z',cloth,ink,2.4)
    line('M-24 -4L1 -1L16 -5',light,1.5)
    circle(-14,-1,2.1,edge,ink,1)
   })
   line('M-10 -35L12 -22M-15 -29L1 -21',edge,2.5)
   p('M-2 -13L9 -32L26 -28L42 -29L48 -17L32 -14Z',cloth)
   paint('M13 -27L28 -22L42 -25L31 -19L7 -20Z',light)
   line('M-36 -16L-4 -13L11 -11L45 -15',edge,2.2)
   seal(-26,-26,.92)
   break
  }
  }
 }
 function pairSpikes(){
  p('M9 -30L7 -47L19 -30ZM22 -29L27 -47L32 -28ZM34 -24L47 -35L42 -20Z',silver,ink,2.4)
  p('M-40 -28L-51 -36L-42 -18Z',silver,ink,2.2)
 }
 function boxStud(x,y){
  c.fillStyle=trim;c.fillRect(x,y,14,4)
 }
 function jacket(){
  // Deliberately separate left and right panels. The chest, playing arm,
  // guitar strap and neck can move freely in the opening between them.
  pair(()=>{
   switch(n){
   case 1:{
    const flap='M15 1L44 15L38 54L46 115L25 105L12 42Z'
    p(flap,trim);texture(flap)
    p('M17 -6L35 6L22 30L17 59L9 27Z',gold)
    paint('M18 4L28 10L17 34Z',light)
    p('M25 12L41 6L56 19L50 34L34 28Z',gold)
    line('M32 14L42 11L51 19',white,2)
    gem(40,21,.63);gem(20,37,.51)
    p('M22 57L37 51L39 63L25 69ZM25 74L40 68L41 78L27 85Z',gold,ink,2)
    line('M20 58L28 101L43 110',base,3);star(34,94,.67,gold)
    break
   }
   case 2:{
    const flap='M15 2L42 11L51 23L39 35L41 92L36 105L15 104L18 59Z'
    p(flap,cloth);texture(flap)
    p('M14 -6L29 -2L23 22L15 30L10 8Z',trim,ink,2.5)
    p('M28 6L49 14L56 29L41 36Z',trim)
    line('M34 10L48 31M40 12L52 29',white,2.4)
    p('M17 56L39 39L40 54L17 70Z',trim,ink,1.8)
    line('M23 74L36 66',ink,3);line('M22 73L35 65',white,1.4)
    p('M15 94H41V106H14Z',trim,ink,2.3)
    line('M17 100H38',light,2)
    line('M14 21L20 90',white,2.2)
    break
   }
   case 3:{
    const flap='M12 0L43 10L48 23L35 45L41 118L20 93L17 67L11 48Z'
    p(flap,cloth);texture(flap)
    p('M17 -3L33 10L24 12L33 19L10 55L15 12Z',trim)
    paint('M26 21L11 49L21 14Z',edge)
    p('M33 7L49 12L53 25L39 31Z',cloth,ink,2.1)
    line('M28 43L37 40M23 74L34 70',trim,2.2)
    for(let i=0;i<3;i++)circle(22+i,50+i*8,2.1,trim,ink,1)
    line('M29 90L36 106',light,1.5)
    break
   }
   case 4:{
    const flap='M20 2L40 11L48 21L37 43L40 93L20 101L14 72L11 36Z'
    p(flap,cloth);texture(flap)
    p('M15 -3L35 7L19 32L9 23Z',trim)
    p('M23 9L47 12L53 26L39 28L29 20Z',base,ink,2.3)
    line('M30 15L44 17L47 23',trim,2.1)
    p('M17 43L26 48L37 34V47L26 58L17 52Z',trim,ink,1.8)
    star(27,68,.78,gold)
    line('M19 89L35 84',trim,3)
    for(let j=0;j<5;j++)p('M'+(20+j*4)+' '+(95-j)+'l3 -2l'+(j*1.6-1)+' '+(21-j%3*4)+'Z',trim,ink,1.6)
    break
   }
   case 5:{
    const flap='M11 2L43 12L53 31L42 36L42 98Q40 108 18 106L13 78Z'
    p(flap,dark);texture(flap)
    for(let i=0;i<4;i++)at(0,20+i*20,1,()=>{
     p('M16 0Q25 -5 43 0Q51 9 43 18L18 19Q13 14 16 0Z',cloth,ink,2.35)
     line('M19 4Q25 1 37 3',trim,2.25)
    })
    p('M31 5Q56 0 55 27L45 32L33 20Z',base,ink,2.7)
    line('M32 10L49 14',trim,2.3)
    puff(31,5,1);puff(17,10,.8)
    line('M16 23V96',trim,3)
    for(let i=0;i<6;i++)line('M14 '+(29+i*12)+'h4',ink,1.4)
    break
   }
   case 6:{
    const flap='M13 5L45 10L48 26L37 36L43 95L20 102L15 78Z'
    p(flap,leather);texture(flap)
    p('M14 -5L35 6L24 13L36 22L11 59L17 20L10 11Z',cloth)
    line('M14 51L30 25L22 16',trim,2)
    p('M30 10L47 8L53 26L38 25Z',leather,ink,2.3)
    p('M33 8L34 -2L41 8L46 -4L49 12L58 6L53 22Z',silver,ink,1.9)
    stud(20,6,.72);stud(25,27,.76);stud(41,17,.81)
    line('M21 64L35 53M24 79L38 68',silver,3)
    p('M17 88L43 83L45 97L19 103Z',base,ink,2.4)
    stud(25,95,.9);stud(37,92,.9)
    break
   }
   case 7:{ // Trench de minuit
    const flap='M11 1L38 8L46 21L34 42L37 73L51 119L21 111L13 78L16 47Z'
    p(flap,cloth);pinstripe(flap,10,-1,39,124,11)
    paint('M34 40L36 72L46 112L36 104L28 73Z',dark)
    p('M11 -10L38 0L29 10L37 17L12 67L20 23Z',trim)
    paint('M16 -5L33 1L25 8L30 14L21 14Z',edge)
    line('M15 54L31 20L25 11',base,1.6)
    p('M31 7L48 9L55 24L42 30L35 21Z',cloth,ink,2.5)
    line('M37 12L47 14',trim,2.2)
    circle(39,14,2.35,light)
    p('M16 62L38 58L40 69L15 74Z',dark,ink,2)
    p('M19 64L28 63V70L19 71Z',null,trim,1.7)
    for(let j=0;j<3;j++)circle(24+j*2,80+j*9,2.1,trim)
    line('M33 80L41 104',edge,2.4)
    break
   }
   case 8:{ // Blouson ska
    const panel='M11 4L41 8L51 24L39 38L44 92L34 104L15 98Z'
    p(panel,cloth)
    checks('M15 16L38 11L43 29L38 51L17 43Z',12,10,5,6,8)
    p('M32 6L50 9L56 28L43 33Z',base,ink,2.7)
    line('M37 9L47 29M44 11L52 26',trim,2.6)
    p('M14 -5L28 -1L20 14L11 24L8 9Z',trim)
    line('M16 -1L17 12',base,3.5)
    line('M16 44L19 93M24 72L38 66',trim,2.7)
    line('M23 76L37 70',edge,1.5)
    circle(29,57,6,trim,ink,2.2)
    line('M26 56H32M29 54V60',ink,2.1)
    checks('M16 84L44 82L42 99L18 101Z',13,81,5,4,7)
    break
   }
   case 9:{ // Manteau astral
    const flap='M12 0L41 9L38 48L52 111L40 102L36 123L21 102L18 65Z'
    p(flap,cloth);texture(flap)
    paint('M24 47L45 102L37 94L35 112L23 94Z',dark)
    p('M14 -7L30 3L19 43L9 29Z',edge,ink,2)
    line('M15 -1L14 24L19 35L27 5',trim,2.4)
    crystal(17,12,.78);crystal(41,15,1.26,.78);crystal(31,21,1.06,.28)
    line('M22 40L32 63L26 79L38 105',trim,1.8)
    circle(32,63,2.8,light,null);circle(26,79,2.4,trim,null)
    nova(23,46,.63);nova(35,90,.88)
    break
   }
   case 10:{ // Armure carmin
    p('M12 -3L34 2L44 22L34 51L42 102L19 106L14 66Z',trim)
    p('M12 -6L27 2L18 34L11 42L8 11Z',cloth)
    line('M12 -1L14 22L21 3',edge,2.1)
    for(let i=0;i<3;i++)at(0,5+i*9,1,()=>{
     p('M26 -2L49 -1L56 12L31 9Z',cloth,ink,2.7)
     line('M30 1L47 2',light,1.65)
     for(let j=0;j<3;j++)circle(34+j*7,5,1.65,edge,null)
    })
    for(let i=0;i<4;i++)at(0,57+i*12,1,()=>{
     p('M17 -5L36 -8L43 3L18 8Z',cloth,ink,2.7)
     line('M20 3L37 0',edge,1.7)
     line('M23 -6L25 1M31 -7L33 0',trim,3)
    })
    seal(25,41,.86)
    break
   }
   }
  })
  if(n===3){
   p('M0 8L-12 1Q-17 9 -13 16L0 10L14 16Q17 8 13 1Z','#2a1f3c',ink,2)
   circle(0,9,4,gold)
  }
 }
 if(kind==='hat')hat()
 else if(kind==='shoes')shoes()
 else jacket()
}
// The second pass is baked into the same per-piece cache as the cut.
// Every mark is in garment coordinates, so thread, rivets and facets
// travel with the actual cloth rather than the animated screen rectangle.
function workbench(c,kind,n,style){
 const base=n<11?swatches[n][0]:editions[kind].items[n-11].base
 const trim=n<11?swatches[n][1]:editions[kind].items[n-11].trim
 const bw=n===7||n===8||n===15||n===16||style==='manga'
 const ink=bw?'#0c0b11':'#101328',paper=bw?'#ffffff':'#fffbde',shade='#05072282',shine='#fdf8e88f'
 const grid=style==='pixel'||n===23||n===24,toon=style==='toon',comic=style==='comic'
 const mirror=fn=>{for(let d of [1,-1]){c.save();c.scale(d,1);fn(d);c.restore()}}
 const place=(x,y,angle,fn)=>{c.save();c.translate(x,y);c.rotate(angle);fn();c.restore()}
 const grad=(x,y,u,v,...inks)=>{
  if(grid)return inks[inks.length>>1]
  const g=c.createLinearGradient(x,y,u,v)
  inks.forEach((color,i)=>g.addColorStop(i/(inks.length-1),color));return g
 }
 const metal=grad(-49,-48,40,-13,'#384260','#a6c9de','#ffffff','#6984a3','#d0e5f1','#4d6587','#aacbe1')
 const gold=grad(-38,-39,34,0,'#83351b','#f59216','#fffcb0','#f4b232','#a54805','#ffed78')
 function fill(d,color){c.fillStyle=color;c.fill(new Path2D(d))}
 function box(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
 function line(d,color=ink,w=1.3){
  c.lineWidth=grid?Math.max(1.85,w):toon?Math.max(1.48,w):w
  c.strokeStyle=color;c.stroke(new Path2D(d))
 }
 function dot(x,y,r,color){
  c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fillStyle=color;c.fill()
 }
 function loop(x,y,r,color,w=1){
  c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.strokeStyle=color;c.lineWidth=w;c.stroke()
 }
 function seam(d,color=paper,w=1){
  line(d,shade,w+1.35)
  if(!grid&&!toon)c.setLineDash([1.4,2.2])
  line(d,color,w)
  if(!grid&&!toon)c.setLineDash([])
 }
 function welt(d,t=trim,w=2){
  line(d,ink,w+2);line(d,t,w)
  if(!grid){
   c.save();c.translate(-.24,-.55);line(d,'#ffffffad',w*.32);c.restore()
  }
 }
 function rivet(x,y,r=1.8,t=metal){
  dot(x,y+.3,r+.8,ink);dot(x,y,r,t);dot(x-.26*r,y-.38*r,.41*r,paper)
  if(r>2.5)dot(x+.16*r,y+.25*r,r*.32,shade)
 }
 function glint(x,y,r=3){
  place(x,y,.27,()=>{c.scale(r,r);fill('M-1 0L-.15 -.12L0 -1.42L.13 -.11L1 0L.15 .1L0 1.5L-.12 .12Z',paper)})
 }
 function plate(d,color){
  fill(d,color);line(d,ink,1.7)
 }
 function cloth(d,color=base){
  fill(d,color)
  c.save();c.clip(new Path2D(d))
  if(!grid&&!toon){
   // Weft follows the direction of the panel instead of a screen pattern.
   c.strokeStyle=bw?'#ffffff59':'#ffffff2d';c.lineWidth=comic?.64:.45;c.beginPath()
   for(let j=-152;j<146;j+=bw?3.1:2.5){c.moveTo(-60,j);c.lineTo(60,j+53)}
   c.stroke()
  }
  c.restore()
 }
 c.lineJoin=grid?'miter':'round';c.lineCap=grid?'square':'round'
 return {base,trim,bw,ink,paper,shade,shine,grid,toon,comic,mirror,place,grad,metal,gold,
  fill,line,dot,loop,box,seam,welt,rivet,glint,plate,cloth}
}
function draw(ctx,kind,number,style='anime'){
 const n=+number
 if(!Object.hasOwn(bounds,kind)||!Number.isInteger(n)||n<1||n>editions[kind].items.length+10)return
 const [x,y,w,h]=bounds[kind],key=kind+n+style,pixel=style==='pixel'
 let canvas=cache.get(key)
 if(!canvas){
  const scale=pixel?.5:3
  canvas=document.createElement('canvas')
  canvas.width=Math.ceil(w*scale);canvas.height=Math.ceil(h*scale)
  const c=canvas.getContext('2d')
  c.scale(canvas.width/w,canvas.height/h);c.translate(-x,-y)
  const detail=workbench(c,kind,n,style)
  if(kind==='jacket')editions.jacket.lining(c,n,detail)
  if(n<=10)render(c,kind,n,style)
  else editions[kind].draw(c,n,style)
  c.save()
  c.globalCompositeOperation='source-atop'
  editions[kind].detail(c,n,detail)
  c.restore()
  // Manga is printed with an ordered screen. The two monochrome editions
  // retain their grayscale finishes on other characters as well.
  if(style==='manga'||n===7||n===8||pixel){
   const data=c.getImageData(0,0,canvas.width,canvas.height)
   const rgba=data.data
   if(style==='manga'||n===7||n===8){
    for(let y=0;y<canvas.height;y++)for(let x=0;x<canvas.width;x++){
     const i=4*(y*canvas.width+x)
     if(!rgba[i+3])continue
     let v=.25*rgba[i]+.65*rgba[i+1]+.1*rgba[i+2]
     if(style==='manga'){
      const a=(x+y+10)%10-5,b=(x-y+canvas.height*10)%10-5
      const density=Math.min(1,Math.max(0,(v-16)/220))
      v=a*a+b*b<density*(density>.85?55:36)?251:12
     }
     rgba[i]=rgba[i+1]=rgba[i+2]=v
    }
   }
   // Quantize pixel silhouettes once in local space, never per frame.
   if(pixel)for(let i=3;i<rgba.length;i+=4)rgba[i]=rgba[i]>=112?255:0
   c.putImageData(data,0,0)
  }
  if(cache.size>=80)cache.delete(cache.keys().next().value)
  cache.set(key,canvas)
 }
 ctx.save();ctx.imageSmoothingEnabled=!pixel;ctx.drawImage(canvas,x,y,w,h);ctx.restore()
}
function thread(n){
 if(n<1||!Number.isInteger(n))return null
 return n<=10?{base:swatches[n][0],trim:swatches[n][1]}:editions.jacket.items[n-11]
}
return {draw,editions,thread}
})()
