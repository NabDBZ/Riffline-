// Footwear 11–36. Coordinates are local to the sole in the painted rig,
// and local to one planted ankle on the sculpted figure.
window.Shoes42=(()=>{
'use strict'
const tau=Math.PI*2
const specs=[
 ['Patins orbitaux','5843dc','5effea','251864','ffe460'],
 ['Bottes des fonds','11617e','e49a4a','052638','8df7ec'],
 ['Coup de foudre','df1a38','ffda30','670b24','fffce0'],
 ['Mâche-béton','207ad8','fff9d9','0d244d','ff544d'],
 ['Pas du corbeau','161616','f5f5f5','050505','898989'],
 ['Geta de brume','eeeeee','313131','0b0b0b','a2a2a2'],
 ['Élan sakura','e63879','ffd2e8','8d2256','fff4a5'],
 ['Réacteurs','146de7','8efaff','152364','ff7131'],
 ['Derby vinyle','e75c31','9dffde','681939','fff8da'],
 ['Juke-box','1e9988','ffbc4e','152443','ff7572'],
 ['Pattes de tigre','ff9834','ffe3a9','411e28','ffecd1'],
 ['Bouts à grelots','69ba3c','ffdb3b','154444','ff3e59'],
 ['Blocs turbo','2760dd','7afc54','102061','ffdf39'],
 ['Cœurs de poche','af3cc5','ff678b','451a63','fffaec'],
 ['Serres du soleil','ffbd28','fffab7','963706','ff5a28'],
 ['Coffres du roi','d39121','fff18a','6c3018','c41939'],
 ['Rosace du soir','612193','ff90bf','270f53','f9ce70'],
 ['Ailes de verre','166b72','77ffd8','143562','ffd470'],
 ['Chaînes de scène','282939','d6dfee','10101d','bb0f3c'],
 ['Furie chromée','bd1735','d6dfef','341122','ff7117'],
 ['Asphalte','3566c8','ffedd0','1d2b4b','ef7721'],
 ['Skate pastèque','119c7f','fc6074','114039','f8ffbe'],
 ['Pas de morille','a52039','ffdeb4','451635','ffe2a9'],
 ['Serres du dragon','207f61','fbac27','152e48','ccfc64'],
 ['Circuit UV','531587','45feff','1b123e','ff2eaa'],
 ['Soleil rayé','302071','ff5298','130d36','ffe166'],
 ['Baskets flottantes','34dac8','ffcb34','143950','ff7080'],
 ['Bottes de ballast','17304a','c98443','121e30','74fff3']
]
const items=specs.map(([name,base,trim])=>({name,base:'#'+base,trim:'#'+trim}))
function draw(c,n,style){
 const row=specs[n-11]
 if(!row)return
 c.save()
 const [a,b,d,h]=row.slice(1).map(x=>'#'+x)
 const mono=n===15||n===16,manga=style==='manga',pixel=style==='pixel'||n===23||n===24
 const comic=style==='comic'||n===13||n===14,cartoon=style==='toon'||n===21||n===22
 const ink=mono||manga?'#070707':comic?'#120e22':'#1b1428',snow='#ffffff'
 const outline=cartoon||pixel?4:comic?3.5:2.65
 c.lineJoin=pixel?'miter':cartoon?'round':'bevel';c.lineCap='round'
 function gradient(...colors){
  if(pixel||cartoon)return colors[Math.floor(colors.length/2)]
  const g=c.createLinearGradient(-40,-46,30,-10)
  colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g
 }
 const fabric=gradient(d,a,a,a,d)
 const brass=gradient('#793219','#f6b228','#fffaae','#e99916','#ffc23e','#833b08','#ffed76')
 const chrome=gradient('#3c456b','#abbbed','#ffffff','#8f97ae','#42506a','#f4fafc')
 function shape(path,fill,stroke=ink,w=outline){
  const p=new Path2D(path)
  if(fill){c.fillStyle=fill;c.fill(p)}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke(p)}
 }
 const flat=(s,col)=>shape(s,col,null)
 const line=(s,col=ink,w=2)=>shape(s,null,col,w)
 const rect=(x,y,w,t,col)=>{c.fillStyle=col;c.fillRect(x,y,w,t)}
 function circle(x,y,r,col,stroke=ink,w=1.7){
  c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=col;c.fill()
  if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}
 }
 function at(x,y,q,fn){c.save();c.translate(x,y);c.scale(q,q);fn();c.restore()}
 function body(path,col=fabric){
  shape(path,col)
  c.save();c.clip(new Path2D(path))
  if(!pixel&&!cartoon){
   flat('M-56 -16L-48 -78H-26L-34 -26L9 -10L-49 -12Z','#00000033')
   if(comic||manga||mono){
    for(let j=0;j<20;j++)line('M-52 '+(-75+4*j)+'l26 -13',mono?'#00000091':'#1a0c2e72',1.2)
    if(comic)for(let x=20;x<49;x+=5)for(let y=-42;y<-8;y+=5)circle(x,y,1.1,'#0d082868',null)
   }else{
    flat('M-26 -74L-39 3L-27 2L-15 -73ZM-10 -77L-23 2L-19 2L-4 -75Z','#ffffff23')
   }
  }
  c.restore()
 }
 function sole(col=d,strip=b,tread=false){
  shape('M-45 -16Q-5 -11 48 -17L49 -10Q46 -2 34 -2H-40Q-46 -3 -45 -16Z',col)
  line('M-41 -12Q3 -8 45 -13',strip,2.7)
  if(tread)for(let j=0;j<7;j++)line('M'+(-36+j*12)+' -7v4',ink,3)
 }
 function heel(){
  shape('M-44 -17L-13 -17Q17 -8 47 -16L48 -9Q32 -2 8 -4L-15 -10V-3H-43Z',d)
  line('M-40 -14L-14 -14Q13 -6 44 -13',b,1.9)
 }
 function laces(x,y,count,dx,dy,col){
  for(let i=0;i<count;i++){
   const px=x+i*dx,py=y+i*dy
   circle(px,py,2.9,ink,null)
   line('M'+px+' '+py+'l12 -4',col,3.4)
  }
 }
 function inset(x,y,r,col=b){
  at(x,y,r,()=>{
   shape('M0 -11L9 0L0 11L-9 0Z',col,ink,1.9)
   flat('M0 -10L-7 0L0 9Z',d);flat('M-7 0L0 -10L6 0L-1 -3Z',snow)
  })
 }
 function star(x,y,r,col){
  at(x,y,r,()=>shape('M0 -11L3 -3L11 -3L5 2L7 10L0 5L-7 10L-5 2L-11 -3L-3 -3Z',col,ink,1.7))
 }
 switch(n){
 case 11:
  body('M-42 -27L-37 -65L-20 -58L2 -69L7 -45L20 -39Q46 -40 46 -23H-41Z')
  shape('M-38 -60L-17 -50L-26 -32L-42 -31Z',b)
  line('M-26 -33L2 -41L19 -32L37 -36',h,3)
  laces(-12,-52,3,5,6,snow)
  shape('M-44 -28H48V-21L21 -16H-34Z',d)
  for(let x of [-30,0,30]){
   circle(x,-12,11,ink);circle(x,-12,8,b);circle(x,-12,3,a)
   circle(x-4,-16,1.8,snow,null)
  }
  break
 case 12:
  body('M-45 -14L-43 -62H0L3 -38Q44 -34 46 -15Z')
  shape('M-44 -68L5 -68L5 -54H-46Z',brass)
  shape('M0 -14L13 -35Q43 -39 49 -18L44 -10Z',brass)
  circle(-18,-39,18,brass);circle(-18,-39,13,d)
  circle(-18,-39,10,gradient(a,h,a));circle(-21,-42,4,snow,null)
  for(let j=0;j<8;j++)circle(-18+15*Math.cos(j*tau/8),-39+15*Math.sin(j*tau/8),1.3,ink,null)
  line('M21 -27L37 -24',snow,3);sole(d,b,true);break
 case 13:
  body('M-42 -15L-42 -63L-22 -55L-3 -67L9 -37L36 -28L48 -14Z')
  flat('M-40 -55L-18 -47L-30 -24L-41 -18Z',d)
  shape('M-53 -71L-12 -47L-26 -43L6 -21L-43 -36L-32 -43Z',b,ink,2.6)
  shape('M9 -13L20 -33L44 -29L28 -24L47 -16Z',b)
  laces(-12,-48,3,5,7,h);sole(b,a);break
 case 14:
  body('M-44 -14L-38 -51L-22 -48L-15 -72L-1 -41L26 -38L49 -15Z')
  shape('M-40 -24Q-19 -39 8 -29L40 -25L45 -10L-41 -11Z',h)
  for(let j=0;j<5;j++){
   const x=-34+14*j,y=-25-(j<3?4:0)
   shape('M'+x+' '+y+'l6 12l7 -11Z',b,ink,1.7)
  }
  circle(-12,-40,6,snow);circle(-10,-39,3,ink,null)
  line('M-24 -48L-3 -44',ink,3.2);sole(d,h);break
 case 15:
  body('M-40 -14L-34 -70L0 -59L7 -34Q32 -20 49 -26L44 -9Z')
  shape('M-7 -30Q-48 -38 -54 -76L-28 -53L-33 -72L-7 -51Z',a,b,2.3)
  for(let j=0;j<4;j++)line('M'+(-48+6*j)+' '+(-60+3*j)+'L-11 -35',b,1.4)
  circle(-14,-35,8,b);circle(-11,-38,7,ink,null)
  flat('M2 -17L47 -26L21 -16Z',b);heel();break
 case 16:
  body('M-42 -22L-33 -65L-3 -66L-2 -40L14 -34Q47 -32 45 -19Z')
  for(let j=0;j<4;j++)line('M-41 '+(-61+j*7)+'Q-26 '+(-50+j*7)+' 0 '+(-60+j*7),ink,2.5)
  shape('M-43 -36L5 -28L17 -37L25 -33L13 -20L-43 -30Z',b)
  shape('M-46 -24H48V-15H-46Z',d);rect(-34,-17,13,15,ink);rect(19,-17,13,15,ink)
  line('M-41 -20H44',h,1.5);break
 case 17:
  body('M-42 -12L-38 -66L-18 -58L4 -70L-1 -33Q35 -28 46 -13Z')
  line('M-38 -55L-2 -42L-41 -32L-3 -55M-40 -61L-4 -48',b,4)
  flat('M-20 -27L-50 -21L-40 -32L-47 -46Z',b)
  for(let j=0;j<5;j++)circle(-20+9*Math.cos(j*tau/5),-37+9*Math.sin(j*tau/5),7,b,d,1.8)
  circle(-20,-37,4.8,h);line('M5 -20L21 -25L40 -19',h,3);heel();break
 case 18:
  body('M-42 -11L-40 -61L2 -65L5 -33L41 -30L49 -13Z')
  shape('M-38 -40L-53 -77L-31 -67L-19 -44L-28 -23Z',d)
  line('M-45 -67L-34 -41',b,5)
  shape('M-34 -59L-10 -74L7 -62L1 -41L-25 -35Z',a)
  shape('M-16 -32L5 -37L27 -28L47 -29L42 -12L19 -13Z',chrome)
  inset(-13,-54,1.23,h);sole(d,b,true);break
 case 19:
  body('M-41 -24L-42 -56Q-18 -45 -2 -58L4 -38Q49 -34 45 -20Z')
  shape('M-44 -26Q-2 -20 46 -24L49 -5H-44Z',b)
  line('M-42 -16H47M-41 -9H46',d,3)
  circle(-24,-42,18,ink,b,2.8);circle(-24,-42,13,ink,'#7f7488',1.9);circle(-24,-42,7,h);circle(-24,-42,2,ink)
  line('M-33 -47L-28 -54M-22 -53L-35 -40',snow,1.7)
  star(24,-32,.72,b);break
 case 20:
  body('M-42 -15L-40 -51Q-20 -80 2 -53L7 -35L32 -32L49 -21V-12Z')
  shape('M-36 -23L-36 -50Q-20 -71 -4 -50V-23Z',d,b,3)
  line('M-31 -24V-49Q-21 -62 -10 -49V-24',h,3.6)
  for(let i=0;i<4;i++)line('M'+(-28+i*5)+' -41v16',b,2)
  for(let i=0;i<3;i++)line('M12 '+(-29+i*5)+'l27 1',i===1?b:h,3)
  sole(d,b);break
 case 21:
  body('M-44 -12Q-54 -34 -34 -52Q-32 -63 -10 -55L0 -41Q36 -44 47 -16L39 -6H-34Z')
  flat('M-39 -46L-6 -40L-32 -36ZM-43 -31L-15 -26L-44 -20ZM-17 -55L-12 -44L-30 -53Z',d)
  for(let j=0;j<3;j++){
   const x=-4+18*j
   circle(x,-19,14,j===1?h:b,ink,2.6)
   shape('M'+(x+2)+' -15l5 13l6 -10Z',snow,ink,2)
  }
  break
 case 22:
  body('M-42 -10L-39 -62H-1L0 -34Q31 -10 46 -46Q58 -9 29 -5L-18 -8L-39 -3Z')
  shape('M-44 -69L-7 -62L4 -70L6 -42L-7 -49L-19 -33L-31 -48L-48 -42Z',h)
  for(let [x,y] of [[-19,-35],[-45,-42],[46,-49]]){
   circle(x,y,7,b);line('M'+(x-4)+' '+(y+1)+'h8',d,2);circle(x-2,y-3,1.8,snow,null)
  }
  line('M-38 -15Q14 -5 42 -20',b,4);break
 case 23:
  rect(-44,-66,48,62,ink);rect(-4,-37,33,33,ink);rect(29,-28,18,24,ink)
  rect(-40,-62,40,52,a);rect(0,-33,25,23,a);rect(21,-24,22,14,h)
  for(let j=0;j<4;j++){rect(-39+7*j,-27-j*7,13,8,b);rect(-39+7*j,-29-j*7,13,2,snow)}
  rect(-44,-13,91,7,b);rect(-44,-69,48,8,h);break
 case 24:
  rect(-45,-56,51,53,ink);rect(6,-34,23,31,ink);rect(27,-25,19,22,ink)
  rect(-41,-52,42,39,fabric);rect(0,-30,25,19,a);rect(24,-21,18,11,b)
  for(let y=0;y<5;y++)for(let x=0;x<7;x++)if(['0110110','1111111','0111110','0011100','0001000'][y][x]==='1')rect(-38+5*x,-47+5*y,5,5,b)
  rect(-33,-42,5,5,h);rect(-42,-13,85,6,h);rect(4,-28,17,5,h);break
 case 25:
  body('M-40 -16L-32 -69L1 -64L8 -32L38 -28L48 -11Z',brass)
  for(let j=0;j<3;j++){
   const y=-72+11*j
   shape('M-51 '+y+'l42 16l-3 12l-29 -9Z',brass,ink,2)
   line('M-44 '+(y+5)+'l31 13',b,2)
  }
  inset(-8,-41,1,h)
  for(let j=0;j<3;j++){
   const x=-5+15*j
   shape('M'+x+' -30q21 1 26 25l-18 -9Z',brass,ink,2.2)
  }
  rect(-41,-15,36,12,d);break
 case 26:
  body('M-43 -10L-41 -56Q-26 -77 -4 -61L4 -36Q30 -37 44 -25L48 -10Z',brass)
  shape('M-42 -58H-6L2 -31H-42Z',h)
  rect(-40,-54,35,19,d)
  for(let j=0;j<4;j++)circle(-36+j*9,-50,2.2,b)
  circle(-22,-40,10,brass);circle(-22,-42,3.4,ink,null)
  flat('M-22 -43L-26 -34H-18Z',ink)
  for(let j=0;j<3;j++)line('M'+(8+j*11)+' -31l4 15',b,4)
  sole(d,b,true);break
 case 27:
  body('M-41 -15L-39 -68L-1 -71L-1 -34Q44 -32 47 -13Z')
  for(let j=0;j<8;j++){
   c.save();c.translate(-20,-48);c.rotate(j*tau/8)
   shape('M0 -3L-7 -14L0 -22L7 -14Z',j%2?b:'#a688fa',h,1.7)
   flat('M0 -6V-19L5 -14Z',d);c.restore()
  }
  circle(-20,-48,5,snow,h,2.6)
  for(let x of [4,16,28])inset(x,-21,.8,b)
  heel();break
 case 28:
  body('M-41 -12L-37 -63L-3 -59L3 -34Q37 -34 47 -13Z')
  for(let j=0;j<3;j++){
   c.save();c.translate(-9,-25);c.rotate(-.23*j)
   shape('M0 0L-27 -32L-22 -52L-8 -45Z',j===1?b:'#589ad6',ink,2.5)
   line('M-22 -48L-2 -3M-25 -31L-9 -42',h,2.5);c.restore()
  }
  inset(-11,-32,.78,h)
  shape('M2 -12L12 -30L26 -35L42 -28L46 -14Z',b)
  line('M7 -17L26 -33L36 -15',h,3);sole(d,h);break
 case 29:
  body('M-40 -12L-43 -66L1 -69L3 -31L39 -29L46 -15Z')
  rect(-43,-63,42,9,h);laces(-16,-51,4,3,7,b)
  shape('M14 -14L17 -31Q44 -34 48 -15Z',chrome)
  for(let j=0;j<6;j++){
   const px=-41+8*j,py=-39+13*Math.sin(j*.54)
   line('M'+px+' '+py+'l8 2',ink,6);line('M'+px+' '+py+'l8 2',b,3)
   circle(px,py,4,ink,b,2)
  }
  sole(d,b,true);break
 case 30:
  body('M-41 -12L-44 -59L-8 -72L7 -30L44 -22L45 -10Z')
  shape('M-40 -60L-50 -78L-20 -64L-10 -52L0 -47L1 -32L-31 -40Z',chrome)
  flat('M-43 -70L-15 -53L-9 -42L-29 -48Z',d)
  line('M-38 -48L-9 -41',h,3.8)
  for(let x of [-15,0,15])shape('M'+x+' -19l27 -24l-9 27Z',chrome,ink,2)
  sole(a,d,true);break
 case 31:
  body('M-44 -13L-39 -48Q-23 -35 -11 -51L-6 -57L6 -38Q19 -32 34 -28L47 -19L45 -11Z',b)
  shape('M-43 -14L-39 -46L-27 -41L-34 -30L-20 -22L-20 -13Z',a)
  flat('M-34 -32L-22 -38L-18 -30L-5 -35L-13 -24L4 -30L-14 -17L-24 -24Z',h)
  shape('M0 -14Q13 -35 29 -29L44 -22L46 -13Z',a,ink,2)
  laces(-13,-43,4,5,4,d);sole(b,a);break
 case 32:
  body('M-42 -11L-44 -46L-24 -40L-10 -55L12 -36L36 -32L49 -18L42 -12Z')
  shape('M-39 -36L33 -26Q-7 -7 -39 -36Z',b,h,3)
  for(let j=0;j<5;j++)line('M'+(-20+j*8)+' '+(-29+j)+'l1 2',d,2)
  laces(-15,-42,3,6,3,h);sole(h,b,true);break
 case 33:
  body('M-39 -14L-32 -62H-2L0 -34Q47 -37 44 -12Z',b)
  shape('M-51 -45Q-44 -73 -23 -75Q2 -80 10 -46Q-13 -35 -51 -45Z',a)
  for(let [x,y,r] of [[-37,-54,5],[-15,-65,6],[-3,-51,4],[-24,-51,3]])circle(x,y,r,h,null)
  for(let x of [-28,-20,-12])line('M'+x+' -40v15',d,1.5)
  shape('M-3 -14Q9 -47 32 -32L47 -18L40 -11Z',a)
  circle(22,-26,5,b,null);circle(10,-21,3,b,null);sole(d,b);break
 case 34:
  body('M-43 -10L-40 -58L-12 -68L1 -58L0 -34L34 -30L50 -11Z')
  for(let j=0;j<3;j++){
   const y=-62+j*13
   shape('M-34 '+y+'l-19 -13l7 22l23 3Z',b,ink,2)
   shape('M-35 '+y+'l33 -5l-12 18Z',fabric,ink,2)
  }
  shape('M-2 -13L-10 -45L6 -34L30 -30L45 -19L47 -10Z',a)
  shape('M4 -29L21 -23L8 -19Z',h,ink,2)
  circle(11,-24,2,ink,null)
  for(let x of [12,23,34])shape('M'+x+' -15l6 12l5 -12Z',b,ink,2)
  heel();break
 case 35:
  body('M-45 -13L-42 -61L-4 -56L6 -31L45 -25L49 -11Z')
  shape('M-44 -58L-32 -71L-12 -67L0 -49L-26 -39L-41 -43Z',d,b,2.8)
  for(let i=0;i<3;i++)line('M'+(-38+i*7)+' -48l14 -10',h,3)
  line('M-40 -32L-24 -21L-4 -29L15 -19L37 -21',b,3.6)
  circle(-12,-27,7,h);circle(-12,-27,3,snow,null)
  sole(b,d);rect(-39,-6,78,4,h);break
 case 36:
  body('M-40 -12L-43 -63L-11 -71L1 -43L26 -31L41 -30L47 -13Z')
  circle(-21,-46,17,gradient(b,h,b),d,2)
  for(let j=0;j<4;j++)rect(-39,-46+j*5,37,j*.55+1,d)
  flat('M-41 -18L-25 -33L-16 -26L1 -39L15 -23L39 -28L46 -12H-41Z',d)
  line('M-39 -20L-25 -32L-16 -25L0 -37L16 -22L37 -27',b,2)
  for(let j=-2;j<=2;j++)line('M'+j*3+' -24L'+j*17+' -13',h,1.3)
  sole(a,b);break
 case 37:
  body('M-39 -16L-40 -50L-30 -59L-12 -49L3 -56L17 -31L43 -26Q53 -19 43 -11Z')
  shape('M-38 -47L-9 -43L2 -53L10 -39L-32 -29Z',b)
  flat('M-34 -26L-2 -37L-14 -23L9 -25L-28 -14L-13 -28Z',snow)
  line('M-1 -42L12 -47M5 -36L17 -39',snow,3)
  shape('M-46 -15Q-46 -24 -30 -20Q20 -11 43 -20Q54 -19 46 -8Q31 -1 -36 -5Z',h)
  for(let j=0;j<6;j++)line('M'+(-34+j*14)+' -15l1 7',snow,3)
  break
 case 38:
  body('M-38 -7L-41 -69L-3 -65L4 -36L37 -31L46 -15L41 -7Z')
  shape('M-42 -72L-4 -71L6 -60L-41 -55Z',b)
  shape('M4 -11L8 -33L33 -33Q53 -25 43 -10Z',b)
  circle(-18,-44,12,b);circle(-18,-44,8,d);circle(-18,-44,4,h)
  for(let j=0;j<4;j++)circle(17+j*7,-21,1.6,snow,null)
  sole(d,b);for(let j=0;j<5;j++)rect(-35+j*16,-9,9,7,b);break
 }
 c.restore()
}
// The leg enters from +Y. Toes point along +Z. The lateral details are
// mirrored with i, leaving the inner seams clear as the player's knees bend.
function model(p,n,id,i){
 const row=specs[n-11]
 if(!row)return
 const {box,ball,poly,rod,disc,tube,star,group,rubber,chrome,gold}=p
 const [a,b,d,h]=row.slice(1).map(v=>parseInt(v,16))
 const ink=n===15||n===16?0x060606:p.ink,white=0xffffff
 const spike=(x,y,z,X,Y,Z,r,col,shine=.62)=>rod([x,y,z],[X,Y,Z],r,.004,col,6,shine)
 function upper(col=a,r=.24,high=.209,long=.362,shine=.15){
  ball(0,.006,.082,r,high,long,col,12,shine)
 }
 function sole(col=d,trim=b,y=-.159,w=.489,len=.725){
  box(0,y,.08,w,.098,len,col,.18)
  box(0,y+.066,.081,w+.009,.046,len+.008,trim,.4)
 }
 function heel(col=d){
  box(0,-.145,-.14,.42,.133,.251,col)
  box(0,-.109,.106,.45,.056,.661,col)
  box(0,-.084,.116,.458,.022,.666,b,.5)
 }
 function cuff(col=a,trim=b,y=.211,r=.214){
  tube(0,y*.5,0,r,y+.024,col,12)
  tube(0,y,0,r+.012,.055,trim,12)
 }
 function laces(col=b,k=3){
  for(let j=0;j<k;j++){
   const y=.045+j*.049,z=.385-j*.055
   rod([-.101,y,z],[.101,y+.018,z],.012,.012,col,6)
  }
 }
 function jewel(x,y,z,r,col=b){
  poly(x,y,z,[[0,r*1.29],[r,0],[0,-r*1.29],[-r,0]],.038,col,.64)
  poly(x,y,z+.021,[[-r*.72,0],[0,r],[0,0]],.009,white,1.6)
 }
 function pipe(x,y,z,r,col,gloss=.6){
  rod([x,y,z],[x+i*.042,y,z],r,r,col,12,gloss)
 }
 switch(n){
 case 11:
  box(0,-.075,.065,.47,.084,.752,d)
  upper(a,.234,.167,.368,.5);cuff(a,b,.21,.23);laces(h)
  for(const z of [-.182,.077,.336])for(let side of [-1,1]){
   rod([.156*side,-.123,z],[.227*side,-.123,z],.092,.092,b,12,2)
   rod([.227*side,-.123,z],[.238*side,-.123,z],.057,.057,d,10)
  }
  box(0,-.042,.443,.358,.034,.027,h,2);break
 case 12:
  sole(d,b);upper(a,.252,.22,.372,.57);cuff(a,b,.272,.24)
  ball(0,-.003,.333,.225,.126,.139,b,11,.88)
  disc(0,.156,.257,.139,.098,b,14,.8);disc(0,.156,.31,.101,.054,d,12)
  ball(0,.156,.329,.087,.087,.04,h,10,.7);disc(-.028,.178,.37,.019,.009,white,7,2)
  for(let j=0;j<6;j++)disc(.12*cosine(j),.156+.12*sine(j),.307,.013,.022,chrome,6)
  break
 case 13:
  sole(b,a);upper();cuff(a,b,.25,.226);laces(h)
  group(i*.209,.133,.008,[0,i*Math.PI/2,0],()=>{
   poly(0,0,0,[[-.23,.214],[.112,.053],[-.019,.04],[.153,-.181],[-.14,-.006]],.063,b,1)
  })
  star(0,.018,.438,.112,b,6);break
 case 14:
  sole(d,h);upper(a,.249,.209,.387)
  spike(0,.14,-.05,0,.397,-.137,.106,a,.3)
  ball(0,-.034,.331,.224,.091,.14,h,11,.26)
  for(let j=-2;j<=2;j++)spike(j*.082,.019,.465-.017*j*j,j*.082,-.054,.472-.017*j*j,.04,b,.14)
  for(let u of [-1,1]){
   ball(u*.134,.132,.296,.053,.059,.069,white,8)
   disc(u*.134,.131,.36,.027,.021,ink,7)
  }
  break
 case 15:
  heel();upper(a,.222,.171,.386,.36);cuff(a,b,.258)
  for(let j=0;j<3;j++){
   const x=i*(.245+.045*j)
   spike(i*.174,.064,.04,x,.43-j*.076,-.164-j*.035,.075,a,.15)
   rod([i*.19,.08,.115],[x,.40-j*.076,-.121-j*.035],.011,.004,b,4,.25)
  }
  disc(0,.186,.227,.076,.04,b);disc(.022,.201,.253,.059,.014,ink)
  break
 case 16:
  for(let z of [-.119,.298])box(0,-.158,z,.423,.113,.082,d)
  box(0,-.075,.08,.469,.064,.72,b)
  upper(a,.21,.161,.346)
  for(let side of [-1,1])rod([side*.174,.049,.063],[0,.139,.351],.035,.023,b,7)
  for(let j=0;j<3;j++)tube(0,.206+.06*j,0,.222,.032,b,12)
  break
 case 17:
  heel();upper(b,.238,.179,.357,.26);cuff(a,b,.264)
  for(let u of [-1,1]){
   rod([u*.13,.154,.195],[-u*.13,.298,.179],.021,.023,b,6)
   poly(u*.12,.163,.245,[[0,.012],[u*.115,.061],[u*.08,-.099]],.074,b,.36)
  }
  for(let j=0;j<5;j++)ball(.075*Math.sin(j*tau/5),.126+.073*Math.cos(j*tau/5),.301,.063,.063,.037,b,7)
  disc(0,.126,.347,.036,.021,h,8,.91);break
 case 18:
  sole(d,b);upper(a,.231,.218,.39,.51);cuff(a,d,.24)
  box(0,.008,.362,.391,.165,.19,chrome,.86)
  box(0,.046,.459,.322,.037,.014,h,2)
  for(let u of [-1,1])rod([.15*u,.035,-.075],[.237*u,.41,-.263],.106,.065,d,5,.68)
  rod([i*.227,.148,-.083],[i*.263,.38,-.197],.023,.021,b,6,2)
  jewel(0,.219,.236,.102,h);break
 case 19:
  box(0,-.115,.084,.475,.198,.741,d)
  for(let j=0;j<2;j++)box(0,-.157+.087*j,.085,.479,.037,.751,b)
  upper(a,.232,.215,.349);cuff(a,b)
  pipe(i*.19,.118,0,.146,ink);pipe(i*.231,.118,0,.083,h);pipe(i*.269,.118,0,.041,ink)
  star(0,.061,.425,.094,b);break
 case 20:
  sole(d,b);upper();cuff(a,b,.275,.23)
  disc(0,.173,.248,.128,.053,b,12,.71)
  disc(0,.173,.277,.103,.028,d,12)
  for(let j=-2;j<=2;j++)box(.036*j,.157,.296,.018,.146-.015*j*j,.019,h,1.35)
  for(let j=0;j<2;j++)box(0,.038*j,.435,.222,.019,.023,b,.87)
  break
 case 21:
  upper(a,.262,.209,.32);cuff(a,d,.256,.238)
  for(let j=-1;j<=1;j++){
   ball(j*.152,-.064,.321,.125,.141,.161,b,10,.07)
   spike(.152*j,-.081,.441,.152*j,-.153,.515,.053,white,.34)
   spike(j*.227,.16,.103,.113*j,.038,.323,.052,d,.03)
  }
  break
 case 22:
  heel();upper(a,.247,.187,.374);cuff(h,a,.247,.237)
  rod([0,.004,.27],[0,.042,.495],.155,.087,a,10)
  rod([0,.042,.495],[0,.179,.543],.089,.026,a,9)
  ball(0,.187,.543,.068,.074,.068,b,10,.86)
  for(let j=-1;j<=1;j++){
   spike(.151*j,.243,.193-.063*j*j,.185*j,.117,.268-.066*j*j,.105,h,.15)
   ball(j*.185,.114,.268-.066*j*j,.048,.048,.048,b,8,.9)
  }
  break
 case 23:
  sole(b,a)
  box(0,.089,.008,.432,.421,.439,a)
  box(0,.019,.264,.45,.242,.219,a)
  box(0,-.019,.406,.436,.149,.123,h)
  for(let j=0;j<4;j++)box(i*.227,.024+.058*j,.18-.083*j,.032,.069,.095,b)
  box(0,.293,.018,.463,.082,.456,h)
  break
 case 24:
  sole(h,d)
  box(0,.046,.02,.453,.351,.424,a)
  box(0,-.02,.302,.446,.184,.267,b)
  for(let j=0;j<4;j++)box(0,.083+j*.041,.238,.049+.081*j,.043,.033,b)
  for(let u of [-1,1])box(u*.083,.243,.238,.115,.047,.033,b)
  box(-.084,.218,.26,.042,.043,.021,h)
  box(0,.047,.438,.37,.031,.018,h)
  break
 case 25:
  heel();upper(a,.241,.201,.349,.79);cuff(a,b,.241)
  for(let j=-1;j<=1;j++)spike(.135*j,.002,.299,.157*j,-.124,.571-.037*j*j,.105,b,1)
  for(let j=0;j<3;j++)spike(i*.17,.094+j*.064,-.024,i*.363,.182+j*.081,-.192,.092,a,1)
  jewel(0,.168,.247,.104,h);break
 case 26:
  sole(d,b);upper(a,.251,.219,.375,.83)
  box(0,.121,0,.468,.31,.41,a,.78)
  box(0,.188,.213,.453,.141,.07,h,.44)
  disc(0,.18,.264,.087,.045,b,10,.92)
  disc(0,.197,.294,.029,.021,d,9);box(0,.161,.296,.029,.068,.019,d)
  for(let j=-1;j<=1;j++)rod([j*.125,.136,.281],[j*.125,-.067,.445],.025,.025,b,6,1)
  break
 case 27:
  heel();upper(a,.234,.199,.359,.65);cuff(a,h,.265)
  disc(0,.166,.244,.152,.077,h,14,.89)
  disc(0,.166,.285,.136,.015,d,14)
  for(let j=0;j<8;j++)group(0,.166,.303,[0,0,j*tau/8],()=>jewel(0,.079,0,.036,j%2?b:0xaf9df8))
  disc(0,.166,.324,.034,.028,white,8,2);break
 case 28:
  sole(d,h);upper(a,.238,.187,.355,.48);cuff(a,h,.174)
  for(let j=0;j<3;j++)group(i*.17,.105,.05,[0,0,-i*(.51+j*.38)],()=>{
   jewel(0,.135,0,.117,h);jewel(0,.136,.026,.091,j%2?b:0x5aaeee)
  })
  jewel(0,.03,.426,.098,b);break
 case 29:
  sole(d,b);upper(a,.253,.204,.379,.37);cuff(a,h,.261,.232);laces(b)
  for(let j=-3;j<=3;j++){
   const x=j*.067,y=.108+.009*j*j,z=.364-.019*j*j
   disc(x,y,z,.049,.036,chrome,8,.82)
   disc(x,y,z+.023,.028,.013,d,8)
  }
  for(let j=-2;j<=2;j++)box(j*.098,-.198,.088,.066,.034,.729,ink)
  break
 case 30:
  sole(a,d);upper(a,.236,.214,.369,.68);cuff(a,b,.228)
  for(let u of [-1,1]){
   spike(.163*u,.189,-.04,.304*u,.427,-.138,.103,b,1)
   spike(.141*u,.064,.353,.222*u,.193,.476,.071,b,.93)
  }
  spike(0,.101,.338,0,.233,.525,.084,b,1)
  box(0,.16,.223,.323,.035,.069,h,2)
  break
 case 31:
  sole(b,a);upper(b,.222,.168,.37,.035);cuff(a,b,.174);laces(d)
  ball(0,-.011,.326,.219,.104,.156,a,10,.27)
  for(let j=-1;j<=1;j++)rod([.202*i,.029,.043+j*.086],[.219*i,.124,.105+j*.086],.029,.026,h,6)
  break
 case 32:
  sole(h,b);upper(a,.24,.187,.37,.14)
  ball(0,.015,.304,.229,.127,.159,b,12,.25)
  for(let j=-2;j<=2;j++)disc(.073*j,.041,.451-.012*j*j,.014,.028,d,7)
  laces(h);break
 case 33:
  sole(d,b);upper(b,.244,.19,.35,.21)
  ball(0,.245,.001,.287,.141,.287,a,12,.28)
  tube(0,.19,0,.275,.041,b)
  for(let j=-2;j<=2;j++)disc(j*.109,.258+.033*cosine(j),.271-.027*j*j,.03+(j%2===0?.016:0),.048,h,8)
  ball(0,-.018,.31,.219,.119,.156,a,10)
  disc(.083,.035,.448,.037,.024,b,7)
  break
 case 34:
  heel();upper(a,.237,.223,.38,.57);cuff(a,d,.242)
  for(let j=0;j<3;j++){
   spike(.178*i,.107+j*.078,.007,.331*i,.18+j*.101,-.009,.079,b,.7)
   spike((j-1)*.12,-.022,.36,(j-1)*.16,-.113,.534,.072,h,.62)
  }
  for(let u of [-1,1])group(.102*u,.112,.36,[0,0,.37*u],()=>{
   ball(0,0,0,.069,.035,.053,h,8,2)
   box(0,0,.054,.017,.049,.008,d)
  });break
 case 35:
  sole(d,b);upper();cuff(a,b,.277,.226)
  box(0,-.153,.076,.51,.034,.765,h,2)
  for(let j=-1;j<=1;j++)rod([-.137,.123+j*.057,.305-j*.042],[.135,.071+j*.057,.346-j*.042],.015,.014,b,6,2)
  pipe(.223*i,.152,0,.101,h,2);pipe(.265*i,.152,0,.054,d)
  break
 case 36:
  sole(d,b);upper(a,.235,.217,.375);cuff(a,b,.251)
  disc(0,.171,.243,.13,.088,h,14,1.5)
  for(let j=-2;j<2;j++)box(0,.147+j*.042,.293,.216,.027,.022,j%2?d:b)
  for(let j=-2;j<=2;j++)rod([j*.026,.084,.358],[j*.087,-.084,.458-.032*j*j],.01,.012,b,4,2)
  break
 case 37:
  upper(a,.245,.217,.375);cuff(a,b,.183,.218);laces(white)
  ball(0,-.126,.091,.281,.099,.412,h,15)
  ball(0,-.164,.09,.254,.055,.397,b,13)
  for(let j=-2;j<=2;j++)box(.239*i,-.114,.066+j*.109,.036,.073,.04,white)
  pipe(.207*i,.084,.043,.095,d);pipe(.249*i,.084,.043,.056,b)
  ball(0,.011,.357,.197,.093,.135,b,11);break
 case 38:
  sole(d,b,-.143,.538,.791);upper(a,.258,.231,.364,.26);cuff(a,b,.299,.236)
  for(let j=-2;j<=2;j++)box(0,-.194,.052+j*.164,.532,.069,.093,b,.84)
  ball(0,.016,.302,.244,.154,.187,b,12,.85)
  for(let j=-1;j<=1;j++)disc(.095*j,.002,.48-.014*j*j,.023,.043,chrome)
  disc(0,.219,.219,.112,.072,b,13,.83);disc(0,.219,.257,.078,.047,d)
  disc(0,.219,.283,.046,.023,h,12,2);break
 }
}
const cosine=j=>Math.cos(j*tau/6),sine=j=>Math.sin(j*tau/6)
// Separate the leather upper, welt, toe box and outsole. The pieces that
// do not touch the ground (fins, skates, wings) get their own hardware.
function detail(c,n,t){
 const {base,trim,ink,paper,shade,shine,grid,grad,metal,gold,fill,line,dot,loop,box,seam,welt,rivet,glint,plate,place}=t
 const {sin,cos,PI}=Math
 const arch=[1,3,4,7,9,15,17,27,34].includes(n)
 const running=[2,5,8,12,13,14,18,20,26,28,29,30,31,32,33,35,36,38].includes(n)
 const leather=grad(-40,-20,25,-8,'#44263e','#1b1d39','#70475b','#23243e')
 function toe(x,y,w,color=metal){
  const d='M'+x+' '+y+'q'+w*.48+' -14 '+w+' -1'
  line(d,shade,2.35);line(d,color,1.25)
  for(let i=0;i<4;i++)dot(x+5+i*4,y-1-2*sin(PI*i/4),.91,ink)
 }
 function laces(x,y,dx,dy,count,color=paper){
  for(let j=0;j<count;j++){
   const u=x+j*dx,v=y+j*dy
   rivet(u,v,2.35,metal)
   const d='M'+u+' '+v+'l11 -3'
   line(d,ink,3.3);line(d,color,1.9)
  }
 }
 if(arch){
  line('M-41 -9L-23 -9M-41 -6H-25M-12 -11L9 -7Q25 -3 43 -10','#ad807c',1.18)
  seam('M-41 -16L-17 -17L7 -13Q28 -9 43 -15',paper,.82)
 }
 if(running){
  fill('M-46 -7Q-1 -3 50 -9V-3L-20 2L-45 -1Z',shade)
  seam('M-38 -11Q9 -7 42 -13','#fff1b7ce',.8)
  for(let j=0;j<8;j++){
   const x=j*10-36
   line('M'+x+' -3l2 -4',ink,1.65)
   if(!grid)line('M'+(x+2)+' -4l1 -2',shine,.75)
  }
 }
 if(!grid&&![21,22].includes(n)){
  // Directional edge lighting leaves the upper material untouched.
  fill('M-49 -56L-37 -43L-39 -24L-30 -18L-47 -13Z','#0d0b204e')
  line('M-40 -20L-37 -31M28 -16L42 -18','#fff4c05b',1.05)
 }
 switch(n){
 case 1:
  welt('M-39 -59L-21 -48L-10 -57',gold,1.8)
  line('M-34 -40L-19 -34L4 -38M12 -25L24 -19L42 -25',paper,1.3)
  rivet(-33,-43,2,gold);rivet(-2,-42,2,gold);glint(-17,-54,4)
  seam('M-35 -24L0 -29','#905211');break
 case 2:
  seam('M-40 -23L-34 -43L-18 -49M-28 -15L-19 -21M14 -15L2 -32')
  laces(-8,-45,4,6,3);toe(23,-17,18,paper)
  line('M-32 -30L-19 -31M-19 -24L-10 -27','#d0ffff',1.35)
  break
 case 3:
  seam('M-26 -36Q-11 -29 -23 -18M6 -14Q7 -25 18 -26','#9d8d94')
  for(let j=0;j<7;j++)dot(15+j*4,-18-3*sin(j*.53),.85,paper)
  line('M-37 -32L-33 -21L-28 -19M27 -24Q37 -24 41 -18',shine,1.3)
  laces(-14,-34,5,2,3,ink);break
 case 4:
  seam('M-37 -54L-21 -47L-4 -54M-33 -37L-18 -32L-7 -39','#ffd48a')
  line('M-28 -49L-20 -53L-12 -49M-28 -37L-22 -42L-16 -38',shade,1.3)
  rivet(-22,-26,4,gold);glint(-24,-27)
  line('M3 -18Q12 -24 23 -17L35 -17',gold,1.6);break
 case 5:
  fill('M-43 -53Q-38 -62 -30 -56Q-26 -60 -14 -54Q-4 -58 3 -54L6 -46L-40 -44Z','#6592ce5f')
  for(let j=0;j<7;j++)line('M'+(-40+j*6)+' -52l3 -5 2 1','#d5f6ff',1.7)
  welt('M-40 -31L-4 -35',metal,1.55)
  rivet(-30,-29,2.8);rivet(-8,-34,2.8)
  line('M17 -18L19 -29L29 -29M24 -18L26 -25','#beedff',1.35);break
 case 6:
  seam('M-36 -61L-5 -60M-37 -39L-5 -37','#f89391')
  for(let j=0;j<3;j++){
   const x=9+14*j
   line('M'+x+' -29l4 -7 -1 7',paper,1.02)
   rivet(x,-21,1.5)
  }
  line('M-36 -30L-13 -28M-33 -25L-18 -23',shine,1.1);break
 case 7:
  seam('M-35 -22Q-14 -21 -14 -51M10 -17L16 -23',ink)
  for(let i=0;i<4;i++)loop(-12+i*3,-53+i*6,2,ink,1.1)
  line('M-31 -54L-29 -40M29 -22L40 -19',shine,1.6)
  toe(18,-16,19,paper);break
 case 8:
  seam('M-36 -20L-33 -39L-22 -43L-20 -22')
  for(let i=0;i<3;i++){
   rivet(-15+i*3,-40+i*7,1.8)
   rivet(-1+i*3,-43+i*7,1.75)
  }
  line('M21 -23L36 -25M15 -19L40 -20','#aaa7aa',1.15)
  break
 case 9:
  line('M-38 -40L-23 -25L-7 -37M-47 -47L-38 -33M12 -23L21 -23L34 -15',paper,1.44)
  fill('M17 -28L27 -23L40 -25L33 -19Z','#d6f3ffa8')
  glint(-26,-58,4);glint(-8,-48);glint(37,-21,2);break
 case 10:
  for(let i=0;i<3;i++){
   seam('M-34 '+(-64+i*10)+'l19 3 14 -3','#f6c85d')
   rivet(-27,-61+i*10,1.7,gold)
  }
  line('M9 -28L21 -17L32 -19L39 -25','#ffb483',1.3)
  glint(-22,-28);break
 case 11:
  for(let x of [-30,0,30]){
   loop(x,-12,6,'#1e366a',.91)
   for(let j=0;j<5;j++)place(x,-12,j*PI*.4,()=>line('M0 3L-2 6','#295787',.95))
   rivet(x,-12,2.1)
  }
  line('M-39 -24H40',metal,1.7);seam('M-34 -53L-22 -50L-30 -36')
  for(let j=0;j<4;j++)box(21+j*5,-30,2,3,trim);break
 case 12:
  for(let i=0;i<5;i++)rivet(-39+9*i,-62,1.55,gold)
  loop(-18,-39,11.5,'#74eafd',1.2)
  line('M-24 -40Q-21 -47 -14 -44M-17 -33L-12 -36',paper,1.7)
  line('M13 -19L18 -32M20 -19L26 -32M28 -19L35 -29','#562312a6',1.72)
  glint(-24,-46,3.3);break
 case 13:
  fill('M-47 -65L-17 -47L-29 -44L-4 -26L-35 -39L-26 -43Z','#ffc728')
  line('M-37 -54L-25 -48M19 -29L35 -28',paper,1.7)
  laces(-12,-48,5,7,3);glint(17,-24,3.2);break
 case 14:
  line('M-20 -50L-16 -65L-11 -51M7 -35L23 -34','#8fe5ff',1.65)
  for(let j=0;j<3;j++)line('M'+(-31+j*4)+' -44l-3 8',ink,1.25)
  for(let j=0;j<5;j++)fill('M'+(-31+14*j)+' '+(-25-(j<3?4:0))+'l8 1 -4 9Z','#80a6e35b')
  dot(-10,-41,1.55,paper);break
 case 15:
  for(let i=0;i<3;i++)line('M'+(-44+i*6)+' '+(-58+i*4)+'l8 8 -3 -7',paper,1)
  seam('M-30 -28L-33 -21L-13 -18M-7 -55L0 -38L10 -30')
  loop(-14,-35,8.4,paper,1.2);glint(-19,-30);break
 case 16:
  for(let j=0;j<4;j++)line('M-32 '+(-60+j*7)+'q9 5 27 1',paper,1.1)
  seam('M-34 -32L4 -25M10 -25L17 -32',ink)
  for(let j of [-32,21]){
   line('M'+j+' -14v10h7',shine,1.23)
   line('M'+j+' -12l7 3 -8 2',ink,.8)
  }
  line('M-45 -21H42',paper,1.2);break
 case 17:
  for(let j=0;j<5;j++)place(-20,-37,j*PI*.4,()=>{
   fill('M4 0L11 -4L10 0L14 1L5 2Z','#d83b67')
   line('M5 0L9 0',paper,1.2)
  })
  rivet(-20,-37,3.2,gold)
  seam('M-33 -21L-9 -24M6 -17Q20 -24 34 -17','#ffe3e3')
  glint(19,-23,2.8);break
 case 18:
  welt('M-37 -57L-14 -70L3 -60',metal,1.55)
  for(let i=0;i<3;i++)line('M'+(4+7*i)+' -30l8 9',ink,1.7)
  glint(-17,-60,3.1);line('M-38 -38L-33 -32L-29 -41',trim,1.9)
  break
 case 19:
  for(let r of [8,10,12,15])loop(-24,-42,r,'#fafaff8a',.7)
  line('M-38 -34L-29 -42M-23 -37L-17 -43',shine,1.3)
  for(let j=0;j<7;j++)box(-38+j*11,-13,8,2,j%2?'#ffe194':'#534580')
  line('M-2 -43L14 -36L4 -30',paper,1.44);glint(25,-35);break
 case 20:
  for(let j=0;j<4;j++)line('M'+(-28+5*j)+' -30v-6',paper,1.3)
  line('M-35 -42Q-29 -67 -9 -55M8 -31L8 -18',shine,1.32)
  rivet(-20,-45,3,metal)
  for(let j=0;j<4;j++)dot(15+j*6,-18,1.4,gold);break
 case 21:
  fill('M-43 -26Q-35 -13 -19 -10Q1 -6 37 -12L42 -2H-43Z','#ca59255e')
  line('M-39 -38Q-36 -52 -25 -53M-13 -33L-19 -38','#fff09d',1.65)
  for(let i=0;i<3;i++){
   const x=-4+i*18
   line('M'+(x-9)+' -21q3 -8 10 -8',paper,1.75)
   fill('M'+x+' -13l7 8 -1 -8Z','#c87558')
  }break
 case 22:
  seam('M-38 -61L-18 -56L-8 -60L0 -63','#ffd689')
  line('M-12 -28Q11 -11 34 -28','#b5ec60',2.2)
  fill('M-38 -48L-23 -40L-1 -46L5 -29L-22 -32Z','#661a493a')
  for(let [x,y] of [[-19,-35],[-45,-42],[46,-49]]){
   line('M'+(x-3)+' '+(y+2)+'l4 2 2 -2',shade,1.3);glint(x-2,y-3,1.9)
  }break
 case 23:case 24:
  if(n===23){
   box(-40,-60,6,26,'#7dbdff');box(-8,-50,8,27,'#292482')
   box(-1,-31,13,4,paper);box(18,-24,7,8,'#ff8c2b')
  }else{
   box(-41,-23,22,5,'#722782');box(-19,-30,6,6,'#ff86b8')
   box(-36,-42,6,6,paper);box(10,-21,7,4,'#652da6')
  }
  for(let i=0;i<5;i++)box(-31+i*16,-8,8,4,shade)
  box(-39,-12,14,3,paper);break
 case 25:
  for(let j=0;j<3;j++){
   line('M-44 '+(-66+j*11)+'l22 8M'+(3+j*15)+' -28l10 13',paper,1.35)
   line('M'+(5+j*15)+' -20l11 8',shade,1.4)
   rivet(-34+j*9,-10,1.65,gold)
  }
  glint(-15,-47,3.55);break
 case 26:
  line('M-38 -56L-35 -60M10 -33L12 -18M20 -33L23 -18M31 -31L35 -19',shade,1.5)
  for(let j=0;j<3;j++)rivet(10+11*j,-26,1.75,gold)
  loop(-22,-40,8,'#fff1a8',1.05)
  seam('M-39 -26Q-22 -21 -6 -27','#642510')
  glint(-28,-43,3.5);break
 case 27:
  for(let j=0;j<8;j++)place(-20,-48,j*PI*.25,()=>{
   fill('M-1 -6L-1 -19L-4 -14Z','#fffbcb')
  })
  for(let j=0;j<3;j++)line('M'+(2+j*12)+' -23l3 5',shine,1.22)
  seam('M-37 -26L-20 -21L-8 -24',trim);glint(-22,-50,4);break
 case 28:
  fill('M-25 -43L-34 -62L-26 -60L-16 -37ZM4 -15L14 -26L22 -14Z','#ffffff82')
  line('M6 -16L8 -22L24 -29L34 -21',paper,1.24)
  seam('M-34 -27L-28 -20L-4 -17',trim)
  glint(-12,-34);glint(26,-30,3.2);break
 case 29:
  for(let j=0;j<6;j++){
   const x=-41+8*j,y=-39+13*sin(j*.54)
   line('M'+(x-2)+' '+(y-3)+'l2 -1 2 1',paper,1.35)
  }
  seam('M-35 -59L-7 -61',paper);toe(20,-18,20)
  rivet(-29,-48,2.3,metal);break
 case 30:
  for(let j=0;j<3;j++){
   const x=-14+j*15
   fill('M'+x+' -19l24 -20 -11 19Z','#1a194570')
   line('M'+(x+10)+' -26l12 -11',paper,1.1);rivet(x,-19,1.9)
  }
  line('M-42 -64L-23 -53L-7 -48',shine,1.4)
  glint(-31,-52);break
 case 31:
  seam('M-40 -25L-30 -19L-18 -19M-36 -43L-33 -32',paper)
  laces(-13,-43,5,4,4,ink)
  toe(15,-18,22,paper)
  for(let i=0;i<4;i++)dot(-21+i*3,-30,.8,ink);break
 case 32:
  seam('M-36 -39L-23 -34M11 -31L30 -28')
  laces(-15,-42,6,3,3)
  line('M-34 -33L-6 -28','#ffc7bf',1.7)
  toe(24,-19,16,'#b5ec9d');break
 case 33:
  fill('M-38 -45L5 -47L-2 -40L-27 -37Z','#681e456b')
  line('M-40 -62Q-29 -76 -14 -71M3 -21Q13 -35 23 -33','#ffb497',1.85)
  for(let j=0;j<4;j++)line('M'+(-30+j*7)+' -39l2 12','#c58a8c',1.13)
  glint(-17,-67,2.8);break
 case 34:
  for(let j=0;j<3;j++){
   const y=-61+j*13
   fill('M-33 '+y+'l24 -2 -6 8Z','#91dab57a')
   line('M-46 '+(y-5)+'l8 10',paper,1.2)
  }
  dot(10,-25,1,paper);line('M21 -26L34 -23L39 -19',shine,1.8);break
 case 35:
  fill('M-40 -58L-31 -69L-21 -67L-38 -46Z','#6ab7fd48')
  line('M-34 -62L-29 -67L-19 -64M12 -24L32 -26',paper,1.4)
  for(let j=0;j<4;j++)box(13+j*6,-18,3,.96,'#ff68fa')
  loop(-12,-27,6,trim,1);glint(-13,-28,3.7);break
 case 36:
  line('M-33 -52Q-27 -61 -18 -58M-34 -21L-25 -29L-18 -23L0 -34',paper,1.3)
  for(let j=0;j<3;j++)line('M-25 '+(-19+j*2)+'l50 0','#ef59c1',.85)
  glint(-8,-47,2.8);break
 case 37:
  seam('M-31 -40L-15 -37L4 -45','#763b2b')
  toe(20,-21,19,paper)
  for(let j=0;j<6;j++)box(-32+14*j,-10,6,2,'#b2124d')
  line('M-32 -48L-28 -50L-17 -46',paper,1.3);glint(-13,-32)
  break
 case 38:
  for(let j=0;j<8;j++)rivet(-18+10*cos(j*PI/4),-44+10*sin(j*PI/4),1.35,gold)
  loop(-18,-44,6,'#227ba7',1.2)
  line('M-36 -68L-9 -67M10 -29L32 -28L39 -24','#ffe39e',1.7)
  for(let j=0;j<4;j++)rivet(17+j*7,-21,1.4)
  welt('M-35 -26L-10 -21L0 -26',metal,1.45);glint(-20,-46);break
 }
}
return {items,draw,model,detail}
})()
