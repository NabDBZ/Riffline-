// Backstage. Each fitting is inked for the character sheets, then built as
// a complete object on the head pivot for the real-time 3D performers.
window.Hats42=(()=>{
'use strict'
const items=[
 ['Signal orbital','#24365d','#58fff3'],['Amiral du son','#ecf2ff','#fdb835'],
 ['Coup de tonnerre','#ff3346','#ffe257'],['Requin turbo','#326ecb','#ffd887'],
 ['Gavroche','#282828','#eeeeee'],['Corbeau d’encre','#111111','#ffffff'],
 ['Fleurs de soie','#fc5497','#fff2bc'],['Ailes de comète','#5397f7','#fefbbb'],
 ['Face B','#ff873b','#30246a'],['Aéropostale','#82472e','#ffbc55'],
 ['Double cheddar','#ea8233','#ffd547'],['Toque en fête','#fffaf0','#ec4760'],
 ['Envahisseur','#57ed5c','#1b2246'],['Rubis 8 bits','#f83769','#fff374'],
 ['Némès royal','#ffc33b','#163690'],['Laurier olympien','#ffb624','#fffab8'],
 ['Rosace boréale','#333276','#35eec8'],['Papillon de verre','#8d43da','#ff9dcc'],
 ['Heaume riveté','#3d4867','#c4eeff'],['Chauve-souris','#282342','#f33360'],
 ['Bob graffiti','#26734e','#e9ff5c'],['Mix de minuit','#5a35bf','#fe985b'],
 ['Amanite des bois','#d22349','#ffe8cf'],['Mage des marées','#362369','#59fff2'],
 ['Horizon magenta','#bb23cb','#ffb350'],['Prisme laser','#21145b','#25fff4'],
 ['Casquette express','#ffcb34','#14dbc9'],['Feu de veille','#c98443','#74fff3']
,['Casque mixtape','#312074','#37fff0'],['Visière Vitesse','#f74565','#ffdf46'],['Casquette Cœur','#28256c','#ff4f92']
].map(([name,base,trim])=>({name,base,trim}))
const num=s=>parseInt(s.slice(1),16)
function draw(c,n,style){
 const it=items[n-11];if(!it)return
 const a=it.base,b=it.trim,bw=n===15||n===16,black=bw?'#0b0b0b':'#151429',white=bw?'#ffffff':'#fffbe5'
 if(n>=39){
  const r=(x,y,w,h,k)=>{c.fillStyle=k;c.fillRect(x,y,w,h)}
  if(n===39){
   r(-57,-55,114,13,a);r(-48,-52,96,4,b)
   for(let s of [-1,1]){r(s*57-7,-46,14,50,a);r(s*58-14,-14,28,38,black);r(s*58-10,-11,20,30,b);r(s*58-6,-7,12,22,a)}
  }else{
   r(-51,-35,102,37,a);r(-39,-46,78,14,a);r(-52,-12,106,8,b);r(-70,-4,120,11,black);r(-68,-4,117,7,b)
   if(n===41) ['11011','11111','01110','00100'].forEach((p,i)=>[...p].forEach((v,j)=>{if(v==='1')r(-14+j*5,-36+i*5,5,5,b)}))
   else for(let s of [-1,1]){r(s*24-20,-34,40,27,black);r(s*24-15,-31,30,18,'#30e9ff');r(s*24-10,-29,9,6,white)}
  }
  return
 }
 const width=style==='comic'?3.85:style==='toon'||style==='pixel'?3.25:2.42
 const gold='#ffc237',blue='#4bdbff',red='#ff2a72'
 c.save()
 c.lineJoin=style==='toon'?'round':'bevel';c.lineCap='round'
 function P(d,v=a,s=black,w=width){
  const p=new Path2D(d)
  if(v){c.fillStyle=v;c.fill(p)}
  if(s){c.lineWidth=w;c.strokeStyle=s;c.stroke(p)}
 }
 const F=(d,v)=>P(d,v,null),L=(d,v=black,w=2)=>P(d,null,v,w)
 function E(x,y,u,v,col,s=black,w=width){
  c.beginPath();c.ellipse(x,y,u,v,0,0,2*Math.PI);c.fillStyle=col;c.fill()
  if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke()}
 }
 const D=(x,y,r,col,s=black,w=width)=>E(x,y,r,r,col,s,w)
 const B=(x,y,u,v,col)=>{c.fillStyle=col;c.fillRect(x,y,u,v)}
 const loc=(x,y,r,fn)=>{c.save();c.translate(x,y);c.rotate(r);fn();c.restore()}
 const pair=fn=>{fn();c.save();c.scale(-1,1);fn();c.restore()}
 const loop=(m,fn)=>{for(let i=0;i<m;i++)fn(i)}
 const grad=(...cols)=>{
  if(style==='toon'||style==='pixel')return cols[1]
  const g=c.createLinearGradient(-39,-22,35,-9)
  cols.forEach((col,i)=>g.addColorStop(i/(cols.length-1),col));return g
 }
 const silk=grad(black,a,a,style==='3d'?white:a,a,black)
 const foil=grad('#a55714',gold,'#fff4a0','#f09918','#fff387')
 const glint=(x,y)=>loc(x,y,0,()=>F('M0 -8L2 -2L7 0L2 1L0 8L-2 2L-7 0L-2 -2Z',white))
 const rim=(v=a)=>{P('M-43 -13Q0 -20 43 -13V2Q0 -3 -43 2Z',v);L('M-38 -10Q0 -15 38 -10',white,1.5)}
 const lid=(v=silk)=>P('M-41 -5Q-40 -51 0 -51Q40 -50 41 -5Z',v)
 function daisy(x,y,r,col){
  loc(x,y,0,()=>{loop(5,i=>loc(0,0,i*Math.PI*.4,()=>E(0,-r*.57,r*.42,r*.59,col,black,1.32)));D(0,0,r*.31,gold,black,1.3)})
 }
 switch(n){
 case 11:
  pair(()=>{L('M21 -28L35 -61',black,5);L('M21 -28L35 -61',b,2);D(35,-61,6,b)})
  lid();E(0,-13,52,15,silk);E(0,-17,39,16,black);E(0,-17,33,11,b)
  pair(()=>{E(13,-17,5,8,a,null);B(32,-13,9,4,b)})
  L('M-17 -38Q0 -49 14 -36',white,3);break
 case 12:
  P('M-40 -7L-48 -40Q-2 -66 47 -41L39 -8Z',a)
  P('M-39 -12L-38 -25Q0 -30 38 -23L39 -12L31 2L-26 2Z','#193362')
  L('M-36 -11Q0 -14 35 -10',b,3);L('M-34 -39Q0 -54 35 -37','#8391ad')
  D(0,-27,15,black);L('M0 -35V-17M-8 -28H8M-9 -23Q0 -10 9 -23',b,2.8);D(0,-35,3,b,null)
  pair(()=>D(30,-18,3,b,null));break
 case 13:
  lid();pair(()=>{P('M19 -17L37 -53L52 -54L40 -37L52 -38L30 -12Z',b);L('M33 -23L45 -34',white)})
  rim();P('M-4 -60L15 -60L2 -39L14 -39L-12 -8L-4 -30L-19 -30Z',b)
  L('M-3 -55L-13 -34',white,3);break
 case 14:
  P('M-29 -22Q-22 -55 -39 -69Q-10 -69 7 -39L35 -23Z',a)
  F('M-30 -63L-20 -42L-10 -49Z',blue)
  P('M-48 -13Q-28 -57 31 -34L49 -16L37 -6L-42 1Z',silk)
  P('M-31 -14L44 -16L33 2L-38 2Z',black)
  loop(6,i=>loc(-24+i*11,-12,0,()=>F('M-5 0H5L0 10Z',white)))
  P('M9 -30L31 -21L15 -22Z',b,black,2);L('M-22 -28L-27 -20M-15 -29L-20 -21',b,3);break
 case 15:
  P('M-42 -14Q-54 -35 -25 -50Q12 -65 38 -41Q51 -30 37 -15L4 -4Z',a)
  F('M-36 -21Q-19 -55 19 -48Q8 -35 -9 -19Z','#a1a1a1')
  loop(8,i=>L('M'+(-33+i*5)+' -20l16 -22',black,1.45))
  L('M-38 -21Q-29 -45 2 -51Q22 -47 28 -25',b,2.5)
  P('M-39 -18L38 -24L42 -10L-38 1Z',b)
  P('M-33 -9Q13 -19 50 -9L28 4L-38 0Z',a);L('M-27 -6L28 -11',b,2);D(0,-52,5,b);break
 case 16:
  pair(()=>{
   P('M1 -12L15 -66L18 -39L40 -68L33 -37L51 -50L35 -11Z',a)
   L('M10 -16L32 -49M20 -14L41 -34',b,2.4)
   P('M3 -24L37 -17L15 -3Z',b);D(15,-14,4,black,null)
  })
  P('M-9 -20L0 -27L9 -20L0 7Z',a);F('M0 -23L7 -18L0 3Z',b);break
 case 17:
  pair(()=>{
   D(27,-39,20,silk)
   P('M22 -23L47 -15L42 -11L52 0L29 -4Z',b)
   L('M16 -44Q28 -59 39 -42',white,2.5)
  });rim(a)
  pair(()=>daisy(28,-27,16,white));daisy(0,-11,11,a);break
 case 18:
  pair(()=>{loop(3,i=>loc(8,-11,.24+i*.56,()=>{
   P('M-6 3Q-15 -19 4 -42Q13 -11 4 3Z',i===1?a:white,black,2.3)
   L('M-1 0L3 -26',i===1?white:a,2.4)
  }))});rim(foil);D(0,-20,16,a);glint(0,-20);break
 case 19:
  P('M-44 0V-47H44V0Z',a);P('M-38 -41H38V-12H-38Z',b)
  B(-19,-30,38,9,white)
  pair(()=>{D(23,-26,10,a);D(23,-26,5,white);D(39,-5,2,black,null)})
  P('M-27 1L-21 -10H21L27 1Z',b);L('M-12 -5H12',white,3);break
 case 20:
  lid();L('M-5 -45Q-9 -33 -7 -15M6 -45Q10 -30 8 -15',b)
  P('M-46 -26L44 -23L43 -9L-46 -7Z',black)
  pair(()=>{D(20,-18,19,b);D(20,-18,14,'#245a79');L('M11 -18L19 -27M16 -12L27 -23',white,3)})
  break
 case 21:
  E(0,-5,44,9,a);E(0,-17,46,11,'#633029')
  P('M-47 -31H47L42 -17L27 -21L16 -10L1 -20L-12 -14L-26 -23L-36 -17Z',b)
  L('M-46 -30Q-39 -24 -32 -29T-16 -29T0 -29T16 -29T32 -29T46 -29','#69cc47',7)
  P('M-45 -33Q-44 -58 0 -58Q41 -58 45 -33Q0 -28 -45 -33Z',a)
  loop(7,i=>E(-28+i*9,-43-6*(i%2),2.6,1.7,white,null));break
 case 22:
  P('M-30 -5L-39 -52H39L30 -5Z',a)
  loop(4,i=>L('M'+(-17+11*i)+' -13l-1 -26','#bdbadb',2.8))
  P('M-36 -31Q-55 -47 -41 -60Q-34 -67 -20 -61Q-6 -84 14 -68Q24 -59 35 -63Q55 -56 39 -32L19 -27L9 -37Q-11 -24 -20 -34Z',a)
  P('M-34 -16Q-4 -10 34 -16L32 1L-32 1Z',b)
  L('M-26 -9H-5',white,2.8);D(20,-7,4,white,black,1.5);break
 case 23:
  ;['..X.......X..','...X.....X...','..XXXXXXXXX..','.XXAAAAAAAXX.','XXXDDXXXDDXXX','X.XXXXXXXXX.X','X.X.......X.X','...XX...XX...'].forEach((row,i)=>{
   ;[...row].forEach((v,j)=>{if(v!=='.')B(-45.5+j*7,-68+7*i,7,7,v==='D'?b:v==='A'?white:a)})
  })
  B(-42,-13,84,14,b);B(-35,-10,70,5,a);break
 case 24:
  for(let i=0;i<7;i++){
   const w=[21,28,35,28,21,14,7][i]
   B(-w-4,-64+i*7,w*2+8,8,black);B(-w,-64+i*7,w*2,7,a)
   B(-w,-64+i*7,7,7,b);if(i===2)B(-32,-50,64,4,white)
  }
  B(-45,-15,90,16,black);B(-42,-12,84,9,b)
  pair(()=>{B(21,-22,9,18,b);B(34,-25,9,21,b)});break
 case 25:
  P('M-42 5L-36 -44L-20 -55H20L36 -44L42 5Z',foil)
  loop(5,i=>L('M'+(-36+i*1.5)+' '+(-4-i*8)+'h'+(72-i*3),b,4.2))
  P('M-40 -11H40V2H-40Z',a)
  P('M0 -5Q-21 -27 -11 -57L0 -70L11 -57Q23 -31 0 -5Z',foil)
  D(0,-47,7,b);glint(0,-47);L('M-2 -32V-16',b);break
 case 26:
  pair(()=>{
   L('M7 -1Q40 -10 39 -61',a,5)
   loop(4,i=>loc(11+8*i,-6-i*11,.87-i*.16,()=>{
    P('M0 0Q-13 -8 -7 -26Q2 -18 0 0Z',foil,black,1.7)
    P('M1 1Q3 -13 16 -14Q14 -3 1 1Z',b,black,1.7)
   }))
  });D(0,-7,9,a);glint(0,-7);break
 case 27:
  P('M-45 -3L-40 -38L-21 -21L0 -76L23 -21L42 -38L45 -3Z',a)
  D(0,-33,25,'#15344f');loop(8,i=>loc(0,-33,i*Math.PI/4,()=>E(0,-13,5.5,10,[b,blue,'#f8be56','#f191e4'][i%4],black,1.7)))
  D(0,-33,6,white);rim(foil);break
 case 28:
  pair(()=>{
   P('M0 -23Q11 -62 46 -67L43 -45L31 -30Q55 -24 30 -7L8 -8Z',silk)
   P('M8 -25L20 -50L39 -59L32 -39Z',b,black,2)
   P('M11 -19L32 -25L39 -19L22 -12Z',blue,black,2)
   D(26,-42,4,white,null)
  });rim();D(0,-15,8,b);break
 case 29:
  lid();L('M0 -69V-6',b,8)
  pair(()=>{P('M12 -12L43 -58L44 -34L51 -22L42 -7Z',silk);L('M22 -14L40 -36',b,3)})
  rim(b);loop(7,i=>D(-35+i*11.6,-7,2.9,a,null));break
 case 30:
  pair(()=>{
   P('M1 -13L21 -46L49 -58L45 -33Q31 -37 37 -18Q24 -27 23 -7Z',a)
   L('M11 -15L39 -48L29 -30L33 -26M21 -35L20 -17',b,2.8)
  })
  P('M-18 -7L-13 -41L0 -29L14 -41L18 -7L0 5Z',black)
  pair(()=>F('M2 -14L12 -23L10 -13Z',b));break
 case 31:
  P('M-51 1L-35 -19L-29 -48L29 -48L35 -19L51 1Z',silk)
  L('M-37 -16Q0 -27 37 -16M-43 -7Q0 -17 43 -7',black,2.5)
  P('M-17 -27L-8 -45L12 -42L3 -35L20 -39L10 -22L-11 -17L-4 -29Z',b)
  pair(()=>D(23,-30,2.6,b,null));break
 case 32:
  lid();rim();P('M-48 -11C-54 -84 54 -84 48 -11L40 -16C39 -67 -39 -67 -40 -16Z',black)
  pair(()=>{E(39,-11,13,21,b);E(40,-10,7,12,black,null);B(38,-19,3,15,white)})
  L('M-18 -21H-11L-6 -33L0 -16L7 -38L13 -21H18',b,3.5);break
 case 33:
  E(0,-8,45,14,b)
  loop(9,i=>L('M'+(-37+i*9)+' -14l'+(13-i*3)+' 15','#cf885a',2))
  P('M-51 -11Q-42 -60 -6 -62Q32 -64 51 -11Q1 -22 -51 -11Z',silk)
  E(-19,-37,10,12,b);D(6,-49,7,b);E(24,-30,10,7,b);D(-36,-24,4,b,null);break
 case 34:
  P('M-35 -6L-23 -47L-1 -76L37 -55L11 -55L30 -8Z',silk)
  P('M-27 -23L25 -31L29 -13L-33 -12Z',b)
  E(0,-5,51,8,a);D(0,-20,11,black);glint(0,-20)
  L('M35 -54L37 -35',gold);D(37,-32,5,gold);break
 case 35:
  D(0,-36,35,b);c.save();c.beginPath();c.arc(0,-36,34,0,2*Math.PI);c.clip();loop(6,i=>B(-36,-40+i*5,72,1.4+i*.54,a));c.restore()
  P('M-49 2L-33 -32L-20 -18L-10 -29L5 -10L29 -33L48 2Z',silk)
  L('M-45 -3L-32 -25L-17 -10M12 -11L29 -27L40 -10',blue,2);break
 case 36:
  lid();P('M-51 -26L-22 -19L0 -31L22 -19L51 -26L39 -4H-39Z',black)
  L('M-44 -20L-24 -13L0 -23L22 -13L44 -20',b,3)
  P('M-29 -54H29L0 3Z',red,black,2);P('M-19 -47H19L0 -12Z',a,b,2.4);glint(0,-35);break
 case 37:
  P('M-40 -4Q-46 -38 -17 -47Q15 -60 36 -34L41 -11Z',a)
  F('M-37 -13Q-39 -36 -18 -43Q-30 -32 -20 -10Z','#f88a29')
  F('M-12 -45Q13 -51 28 -34L12 -38Z','#fff5ad')
  L('M-8 -48Q-27 -36 -18 -11M-7 -48Q15 -40 22 -16',black,1.8)
  E(-8,-49,6,4,b)
  P('M-39 -12Q9 -27 42 -13L41 -6L-38 -4Z',b,black,2)
  P('M-40 -7Q8 -17 40 -9Q71 -1 37 5L14 3L-13 -3L-39 2Z',a)
  L('M-15 -7Q25 -11 44 -3',white,2.8)
  P('M-6 -37L17 -40L19 -24L-5 -22Z',white,black,2.3)
  L('M-6 -36L6 -30L17 -39M-18 -34L-12 -35M-21 -28L-12 -29',black,2)
  D(6,-30,2.7,red,black,1);break
 case 38:
  E(0,-7,44,11,'#16374a');P('M-35 -9L-27 -26H27L35 -9Z',a)
  P('M-25 -26L-21 -57H21L25 -26Z',gradientLamp())
  L('M-11 -55V-27M11 -55V-27M-25 -39H24','#12404f',2.4)
  P('M-34 -55L0 -74L34 -55Z',foil)
  D(0,-75,4,a);E(0,-25,34,5,black,black,2)
  L('M-31 -25H31M-36 -5H37',a,3)
  pair(()=>{L('M31 -29v-16h-8',a,3);D(28,-13,2.8,b,null)})
  D(0,-40,7,white,b,2);break
 }
 function gradientLamp(){return grad('#167783',b,white,b,'#167783')}
 c.restore()
}
// Matching solid meshes, in head-local Y-up coordinates. Keep the widest
// brims below one world unit and the top under .63 for the turntable.
function model(p,n,id){
 const item=items[n-11];if(!item)return
 const {group,box,rod,tube,disc,poly,ball,star,ink,white,chrome,gold,rubber}=p
 const a=num(item.base),b=num(item.trim),light=0xfffbf2,red=0xff2470,sky=0x65efff
 const {sin,cos,PI}=Math
 const pair=cb=>{cb(-1);cb(1)},loop=(m,cb)=>{for(let i=0;i<m;i++)cb(i)}
 const H=(x,y,z,w,h,d,c,k=.31)=>box(x,y,z,w,h,d,c,k)
 const B=(x,y,z,w,h,d,c,k=.25,N=10)=>ball(x,y,z,w,h,d,c,N,k)
 const O=(x,y,z,r,c,k=.44)=>disc(x,y,z,r,.04,c,12,k)
 const R=(q,r,x,y,c,k=.48,m=7)=>rod(q,r,x,y,c,m,k)
 if(n>=39){
  if(n===39){
   H(0,.38,0,1.18,.11,.21,a);H(0,.43,0,.86,.035,.18,b)
   for(let s of [-1,1]){
    H(s*.61,.23,0,.14,.33,.2,a);H(s*.68,-.125,0,.115,.46,.16,ink)
    H(s*.67,-.19,.01,.234,.37,.426,ink);H(s*.68,-.18,.02,.245,.29,.384,b)
    H(s*.7,-.16,.02,.24,.23,.32,a)
   }
  }else{
   H(0,.075,0,1.32,.171,1.19,a);H(0,.204,0,1.18,.184,1.07,a)
   H(0,.31,0,.88,.053,.82,b);H(0,.023,.19,1.37,.062,1.22,b);H(0,-.034,.69,1.25,.075,.45,ink)
   if(n===41)['11011','11111','01110','00100'].forEach((p,i)=>[...p].forEach((v,j)=>{if(v==='1')H((j-2)*.066,.263-i*.062,.61,.067,.063,.064,b)}))
   else for(let s of [-1,1]){H(s*.275,.194,.6,.48,.26,.14,ink);H(s*.275,.197,.68,.39,.173,.07,sky);H(s*.275-.065,.228,.72,.11,.055,.023,white)}
  }
  return
 }
 const crown=(cloth=a,band=b)=>{
  R([0,.005,0],[0,.235,0],.679,.53,cloth,.36,18)
  B(0,.212,0,.543,.17,.538,cloth,.36,14)
  tube(0,.043,0,.69,.097,band,20)
 }
 const band=(cloth=a,trim=b)=>{
  tube(0,.055,0,.666,.158,cloth,18)
  tube(0,.006,0,.682,.044,trim,20)
 }
 const fin=(list,z,c,d=.075,k=.4)=>poly(0,0,z,list,d,c,k)
 const mount=(x,y,z,angle,cb)=>group(x,y,z,[0,0,angle],cb)
 switch(n){
 case 11:
  crown()
  B(0,.06,0,.914,.116,.736,a,.79,18);B(0,.122,.545,.52,.149,.216,ink)
  B(0,.128,.628,.436,.102,.142,b,2)
  pair(s=>{
   O(.191*s,.147,.753,.052,a)
   R([s*.33,.227,0],[s*.583,.497,0],.036,.021,chrome)
   B(s*.583,.497,0,.077,.077,.077,b,2,8)
  });break
 case 12:
  R([0,.05,0],[0,.32,0],.603,.777,a,.17,18)
  B(0,.323,0,.782,.126,.732,a,.17,18)
  tube(0,.096,0,.689,.16,0x142b4a,20)
  B(0,-.017,.55,.603,.067,.355,ink)
  O(0,.223,.715,.165,0x142b4a)
  R([0,.123,.749],[0,.321,.749],.02,.02,b)
  pair(s=>{
   R([0,.136,.749],[s*.089,.205,.749],.024,.014,b)
   O(s*.4,.068,.566,.054,b)
  })
  O(0,.317,.75,.039,b);break
 case 13:
  crown()
  pair(s=>{
   fin([[s*.46,.07],[s*.60,.44],[s*.939,.478],[s*.77,.29]],0,b)
   fin([[s*.46,.07],[s*.67,.29],[s*.954,.31],[s*.628,.062]],0,b)
  })
  fin([[-.024,.486],[.187,.486],[.029,.269],[-.202,.269]],.689,b)
  fin([[-.157,.227],[.13,.313],[-.137,.009]],.701,b)
  break
 case 14:
  B(0,.104,0,.762,.259,.663,a,.41,17)
  fin([[-.23,.334],[-.553,.577],[-.24,.551],[.141,.285]],.01,a,.19)
  B(0,.061,.439,.631,.123,.309,rubber)
  pair(s=>{O(.461*s,.218,.478,.09,b);O(.461*s,.218,.508,.056,rubber)})
  loop(7,i=>{const x=(i-3)*.139,z=.742-.42*x*x;R([x,.127,z],[x,-.004,z],.063,.004,white,.19,5)})
  break
 case 15:
  tube(0,.043,0,.629,.12,b,18)
  mount(-.05,.219,0,.076,()=>{
   B(0,0,0,.757,.232,.675,a,.14,16)
   loop(8,i=>group(0,0,0,[0,i*PI/4,0],()=>R([0,.231,0],[0,.119,.585],.017,.023,0x888888)))
   B(0,.224,0,.084,.042,.084,b)
  })
  B(0,.002,.545,.695,.049,.406,a)
  R([-.366,.07,.837],[.355,.084,.858],.019,.017,b);break
 case 16:
  band()
  pair(s=>{
   for(let j=0;j<3;j++){
    const h=.611-j*.096,x=.25+j*.145
    R([s*x,.1,.422-j*.18],[s*(x+.07+j*.122),h,.34-j*.22],.15,.005,a,.16,5)
    R([s*x,.11,.556-j*.18],[s*(x+.07+j*.122),h-.041,.385-j*.22],.03,.005,b)
   }
   fin([[s*.056,.23],[s*.464,.175],[s*.184,.009]],.641,b)
   O(s*.193,.124,.71,.062,ink)
  })
  R([0,.197,.646],[0,-.081,.893],.151,.014,a,.36,5);break
 case 17:
  band(a,b)
  pair(s=>{
   B(.512*s,.268,0,.318,.286,.334,a,.34,13)
   R([s*.56,.3,.152],[s*.895,-.054,-.052],.096,.031,b)
   loop(5,i=>B(s*.472+.12*sin(i*PI*.4),.219+.124*cos(i*PI*.4),.491,.086,.086,.057,white,.24,7))
   O(s*.472,.219,.566,.073,gold)
  })
  O(0,.13,.688,.148,a);star(0,.135,.728,.123,b)
  break
 case 18:
  band(gold,a)
  pair(s=>loop(3,i=>{
   const x=.443+i*.206,h=.577-i*.129
   R([s*.25,.059,.3-i*.118],[s*x,h,.197-i*.11],.139,.016,i%2?a:b,.6,6)
   R([s*.25,.064,.419-i*.118],[s*x,h-.042,.234-i*.11],.026,.013,gold,.8)
  }))
  O(0,.166,.683,.196,a);star(0,.169,.723,.161,b,4)
  break
 case 19:
  H(0,.187,0,1.417,.439,1.135,a)
  for(let d of [-1,1]){
   H(0,.237,d*.571,1.248,.247,.047,b);H(0,.23,d*.608,.736,.057,.056,white)
   pair(s=>{O(s*.338,.238,d*.645,.119,a);O(s*.338,.238,d*.673,.064,white)})
   H(0,.038,d*.587,.89,.124,.06,b)
  }
  loop(8,i=>H((i-4)*.113,.415,0,.047,.027,.66,b))
  break
 case 20:
  crown(a,0x4a2417)
  pair(s=>{
   O(s*.317,.125,.594,.289,b)
   O(s*.317,.125,.627,.223,0x3b6799,.89)
   R([s*.393,.074,.671],[s*.243,.18,.671],.021,.022,sky,2)
   H(s*.6,.097,.245,.199,.125,.412,0x4a2417)
  })
  H(0,.117,.581,.31,.119,.103,b)
  break
 case 21:
  B(0,.019,0,.717,.087,.705,a,.2,16)
  tube(0,.127,0,.756,.136,0x643022)
  group(0,.205,0,[0,.26,0],()=>H(0,0,0,1.269,.057,1.273,b))
  loop(15,i=>B(.649*sin(i*PI/7.5),.232,.646*cos(i*PI/7.5),.171,.066,.158,0x75c238,.07,7))
  B(0,.278,0,.753,.207,.751,a,.22,18)
  loop(10,i=>B(.46*sin(i*PI/5),.443,.46*cos(i*PI/5),.052,.021,.035,white,.12,6));break
 case 22:
  R([0,.024,0],[0,.349,0],.595,.636,a,.2,16)
  tube(0,.047,0,.637,.112,b)
  loop(8,i=>B(.548*sin(i*PI/4),.371,.548*cos(i*PI/4),.245,.169,.259,a,.19,10))
  B(0,.423,0,.46,.178,.441,a,.1)
  pair(s=>O(s*.215,.05,.597,.051,white));break
 case 23:
  H(0,.113,0,1.267,.216,1.112,b)
  H(0,.292,0,1.455,.211,.857,a)
  H(0,.427,0,1.014,.126,.677,a)
  pair(s=>{
   H(s*.308,.326,.448,.168,.096,.046,b)
   H(s*.776,.215,0,.09,.172,.251,a);H(s*.461,.524,0,.103,.11,.108,a)
   H(s*.579,.594,0,.144,.067,.11,a)
  })
  H(0,.056,.565,1.149,.061,.033,a);break
 case 24:
  band(b,a)
  loop(5,i=>{
   const r=.289+.135*(2-Math.abs(i-2))
   H(0,.151+.088*i,0,2*r,.091,r*1.43,a)
   H(-r+.068,.156+.088*i,.727*r,.111,.08,.039,b)
  })
  H(0,.335,.418,.977,.027,.052,white)
  pair(s=>H(s*.614,.111,.111,.118,.284,.368,b))
  break
 case 25:
  R([0,.067,0],[0,.462,0],.723,.397,a,.95,14)
  loop(5,i=>tube(0,.066+i*.079,0,.742-i*.063,.041,b,16))
  pair(s=>loop(5,i=>H(s*.634,-.013-i*.082,-.156,.228,.083,.564,i%2?a:b)))
  B(0,.377,.632,.166,.192,.075,a,.97)
  R([0,.064,.724],[0,.37,.671],.048,.099,a,.88)
  O(0,.414,.72,.093,b)
  break
 case 26:
  band(a,b)
  loop(18,i=>group(0,.097,0,[0,PI*i/9,0],()=>mount(0,.078,.625,i>8?-.71:.71,()=>{
   B(0,0,0,.106,.259,.09,i%2?a:b,.92,8)
  })))
  pair(s=>R([.25*s,.169,.6],[s*.419,.551,.39],.125,.009,a,.91))
  O(0,.118,.668,.131,a);star(0,.122,.717,.106,b,6)
  break
 case 27:
  band()
  pair(s=>R([.479*s,.099,.216],[.7*s,.382,.028],.146,.009,b,.66,6))
  O(0,.311,.62,.327,a)
  loop(8,i=>mount(0,.311,.672,i*PI*.25,()=>{
   B(0,.165,0,.062,.13,.042,[b,sky,0xffbe44,0xec71ff][i%4],.57,8)
  }))
  O(0,.311,.722,.078,gold);tube(0,.064,0,.691,.046,gold)
  break
 case 28:
  band()
  pair(s=>{
   mount(s*.457,.31,.283,-s*.857,()=>{
    B(0,0,0,.228,.391,.103,a,.66)
    B(0,.031,.063,.139,.273,.069,b,.54,9);O(0,.131,.127,.06,light)
   })
   B(s*.497,.121,.421,.249,.117,.051,sky,.77)
  })
  O(0,.097,.684,.108,b)
  break
 case 29:
  crown()
  pair(s=>{
   R([s*.547,.108,0],[s*.735,.511,-.133],.23,.014,a,.86,6)
   R([s*.603,.07,.2],[s*.746,.457,-.054],.037,.022,b,.93)
  })
  loop(6,i=>H(0,.316+.189*sin(i*PI/5),.478*cos(i*PI/5),.105,.166,.137,chrome,.96))
  loop(9,i=>O(.632*sin(i*.315-1.26),.054,.69*cos(i*.315-1.26),.036,ink))
  break
 case 30:
  band()
  pair(s=>{
   fin([[s*.129,.124],[s*.31,.37],[s*.879,.488],[s*.71,.279]],.076,a,.138)
   fin([[s*.201,.128],[s*.629,.318],[s*.651,.067]],.074,a,.139)
   R([s*.187,.163,.16],[s*.858,.463,.16],.029,.011,b)
   R([s*.127,.089,.569],[s*.211,.355,.585],.121,.009,ink)
   O(.111*s,.111,.687,.047,b,2)
  })
  break
 case 31:
  R([0,.119,0],[0,.422,0],.611,.528,a,.17,15)
  R([0,-.038,0],[0,.146,0],.883,.617,a,.19,22)
  tube(0,-.023,0,.881,.035,ink,21);tube(0,.066,0,.759,.037,ink,21)
  star(0,.265,.615,.184,b)
  pair(s=>O(s*.328,.327,.481,.033,b))
  break
 case 32:
  crown(a,ink)
  loop(10,i=>{
   const u=i*PI/10,v=(i+1)*PI/10
   R([.693*cos(u),.019+.505*sin(u),0],[.693*cos(v),.019+.505*sin(v),0],.069,.071,ink)
  })
  pair(s=>{
   B(s*.688,.001,.061,.164,.264,.331,b)
   B(s*.751,.002,.148,.105,.192,.256,rubber);O(s*.69,.011,.384,.068,white)
  })
  loop(7,i=>H((i-3)*.071,.166,.616,.043,.058+i%3*.051,.029,b,2))
  break
 case 33:
  B(0,.078,0,.801,.14,.792,b,.22,16)
  R([0,.126,0],[0,.468,0],.866,.331,a,.31,20)
  B(0,.44,0,.356,.106,.356,a)
  loop(9,i=>B(.609*sin(i*PI/4.5),.276,.609*cos(i*PI/4.5),.119,.095,.115,b,.12,9))
  B(-.072,.52,.132,.112,.044,.086,b)
  break
 case 34:
  B(0,.027,0,.931,.063,.845,a,.16,19)
  R([0,.028,0],[-.062,.537,0],.538,.147,a,.3,14)
  R([-.062,.537,0],[.54,.376,.068],.156,.018,a)
  R([.543,.363,.075],[.543,.246,.075],.015,.015,gold)
  B(.543,.221,.082,.058,.066,.058,gold,.88,8)
  tube(0,.122,0,.518,.086,b)
  O(0,.133,.569,.123,ink);star(0,.137,.601,.102,b,4);break
 case 35:
  band()
  O(0,.307,.355,.316,b)
  loop(5,i=>H(0,.117+.058*i,.398,.488+.031*i,.044-.005*i,.03,a))
  loop(6,i=>{
   const x=(i-2.5)*.24
   R([x,.028,.532],[x,.201+i%3*.034,.54],.186,.006,i%2?a:0x501889,.47,4)
  })
  tube(0,.037,0,.731,.052,sky);break
 case 36:
  crown(a,ink)
  pair(s=>{
   R([s*.024,.187,.688],[s*.841,.254,.306],.063,.019,b,2)
   R([s*.081,.081,.635],[s*.694,.109,.443],.039,.014,red,2)
  })
  fin([[-.345,.434],[.345,.434],[0,.004]],.695,red)
  fin([[-.246,.388],[.246,.388],[0,.097]],.768,b,.017,2)
  fin([[-.178,.355],[.178,.355],[0,.153]],.783,a,.012)
  star(0,.314,.816,.066,white,4)
  break
 case 37:
  group(0,.005,0,[0,.255,-.034],()=>{
   crown(a,b)
   B(0,.031,.616,.592,.051,.394,a,.21,16)
   B(0,.012,.639,.592,.032,.39,0xe2771c,.21,16)
   B(0,.394,0,.066,.042,.065,b,.3,10)
   for(let j=0;j<4;j++)group(0,0,0,[0,PI*.25+PI*.5*j,0],()=>{
    R([0,.105,.621],[0,.258,.512],.013,.011,0xe7811f)
    R([0,.258,.512],[0,.394,.026],.011,.005,0xe7811f)
   })
   group(0,.215,.591,[-.348,0,0],()=>{
    H(0,0,0,.385,.197,.049,ink)
    H(0,0,.027,.352,.171,.028,white)
    pair(s=>R([s*.167,.077,.048],[0,-.019,.048],.012,.012,ink))
    O(0,-.014,.05,.034,red)
    for(let j=0;j<2;j++)H(-.264,.036-j*.079,-.009,.103+.039*j,.027,.026,ink)
   })
  });break
 case 38:
  tube(0,.031,0,.71,.082,0x16374a,20)
  tube(0,.076,0,.69,.038,a,18)
  R([0,.084,0],[0,.214,0],.612,.392,a,.87,16)
  tube(0,.217,0,.505,.043,ink)
  tube(0,.358,0,.303,.262,b,12)
  tube(0,.358,0,.324,.022,ink)
  for(let i=0;i<8;i++)group(0,0,0,[0,i*PI/4+.3927,0],()=>{
   H(0,.354,.301,.039,.265,.034,a,.74)
   H(0,.29,.473,.023,.124,.024,a)
   R([0,.347,.472],[.334,.347,.334],.014,.014,ink)
  })
  R([0,.478,0],[0,.578,0],.421,.068,a,.88,12)
  B(0,.59,0,.045,.055,.045,b,2)
  O(0,.354,.329,.069,white,2)
  break
 }
}
// Crown construction and the small mechanism or insignia on each headpiece.
function detail(c,n,t){
 if(n>=39)return
 const {trim,bw,ink,paper,shade,shine,grid,mirror,place,grad,metal,gold,fill,line,dot,loop,box,seam,welt,rivet,glint,plate,cloth}=t
 const {sin,cos,PI}=Math
 const trimLight=bw?'#e2e2e2':'#fff1ba'
 const leather=grad(-43,-17,45,-4,'#0a0722','#4d3a41','#251e32','#0d122a')
 const brass=grad(-19,-47,24,-29,'#832d0e','#e59326','#fff5a4','#f9b624','#71321a')
 function arc(x,y,r,a,b,col,w){
  c.beginPath();c.arc(x,y,r,a,b);c.lineWidth=w;c.strokeStyle=col;c.stroke()
 }
 const lens=(x,y,r)=>{
  const l=c.createRadialGradient(x-r*.45,y-r*.5,0,x,y,r)
  l.addColorStop(0,'#e5ffff');l.addColorStop(.32,'#67f9ff');l.addColorStop(.68,'#1461ab');l.addColorStop(1,'#120f35')
  dot(x,y,r,l);loop(x,y,r,ink,1.3)
  arc(x,y,r*.8,3.3,4.7,'#f0fffb',1.25)
  arc(x,y,r*.66,.03,1.6,'#72ffc5',1.3)
 }
 if(n!==23&&n!==24){
  // The cast underside follows the brim instead of a straight drop shadow.
  fill('M-60 -10Q-25 -3 0 -6T60 -11V18H-60Z','#130d313f')
  if([2,3,4,5,7,8,10,12,13,17,18,25,27,28,29,31,32,34,37].includes(n))
   seam('M-45 -4Q0 -8 45 -4','#fff3caaf',.9)
 }
 switch(n){
 case 1:
  mirror(()=>{
   line('M3 -24L20 -10L39 -37M22 -11L16 -27',brass,2)
   fill('M30 -21L42 -37L36 -20Z','#fff9ae')
   rivet(25,-18,2,gold);rivet(16,-10,1.2)
   line('M7 -29L0 -55',paper,1.6)
  })
  glint(-3,-17,4);glint(-41,-42);break
 case 2:
  seam('M-39 -15Q-20 -17 0 -16T42 -15','#071836',1.1)
  seam('M-24 -18Q-24 -40 -1 -53','#c0fff2')
  mirror(()=>{dot(27,-32,2.5,ink);loop(27,-32,2.2,trimLight,.8)})
  fill('M-39 -12Q9 -20 43 -10L18 -3L-17 -6Z','#11e5ff36')
  line('M-34 -8Q5 -11 39 -7',shine,1.2);break
 case 3:
  fill('M-30 -62L-24 -21L-16 -22L-19 -57Z','#e4cfff21')
  line('M-25 -58Q4 -53 27 -59M-24 -32L-13 -31',shine,1.1)
  seam('M-28 -22Q-3 -19 28 -20','#54405a')
  for(let j=0;j<5;j++)line('M'+(19+3*j)+' '+(-22-3*j)+'l6 -1','#ffb97d',1)
  rivet(19,-19,3.2,gold);glint(18,-20);break
 case 4:
  cloth('M-26 -33L-18 -51L-9 -55Q-1 -46 8 -57L22 -40L27 -30Z','#9f512350')
  line('M-22 -34L-15 -46L-11 -44M5 -48L17 -42L23 -30','#ffe9bb87',2)
  fill('M-10 -44L-6 -37L14 -43L9 -46Z',shade)
  seam('M-29 -32Q4 -27 29 -31');welt('M-28 -20Q0 -14 29 -19',leather,2)
  rivet(0,-18,4,gold);dot(0,-18,1.5,'#31b298');break
 case 5:
  for(let j=-5;j<=5;j++){
   const x=j*6
   for(let i=0;i<5;i++){
    const y=-27-i*5
    if(Math.abs(x)<(5-i)*6+6)line('M'+x+' '+y+'l2 2 2 -2','#cceeffce',1.3)
   }
  }
  seam('M-39 -24Q0 -28 39 -24','#284576')
  line('M-8 -63Q-5 -55 2 -59T10 -62','#6683b5',1.5);break
 case 6:
  mirror(()=>{
   fill('M25 -16Q49 -35 41 -62Q39 -41 31 -42L17 -27Z','#5306226b')
   line('M31 -26Q45 -47 40 -61M25 -31L33 -28M29 -36L37 -34','#ff7377',1.5)
   seam('M9 -11L34 -9','#dd635c');rivet(36,-7,2)
  })
  glint(0,-16);break
 case 7:
  line('M-29 -42Q-14 -33 0 -40Q23 -49 31 -40',paper,1.2)
  seam('M-31 -22Q1 -17 32 -27',paper)
  seam('M-33 -14Q3 -11 33 -21',ink)
  for(let i=0;i<5;i++)line('M'+(-19-i*2)+' -22l-5 -10',shine,1)
  rivet(-22,-15,2.2);break
 case 8:
  mirror(()=>{
   for(let j=0;j<3;j++)fill('M'+(5+j*13)+' -16l-2 -24 6 22Z','#0605129f')
   line('M3 -20L6 -32M14 -22L17 -42M24 -19L34 -37',paper,1)
   rivet(31,-7,1.6)
  })
  line('M-35 -13Q0 -18 35 -13',shine,1.35);break
 case 9:
  mirror(()=>{
   line('M0 -43L12 -32L9 -21L0 -12M20 -25L25 -35L35 -38','#eafffe',1.2)
   loop(31,-13,2.6,'#c4feff',1.1);dot(24,-13,1.2,paper)
  })
  glint(-7,-39,4);glint(36,-39);break
 case 10:
  mirror(()=>{
   for(let j=0;j<3;j++)line('M'+(11+4*j)+' -33l5 -7',shade,1.4)
   seam('M12 -17L35 -24','#ff9f66')
   rivet(23,-10,1.7,gold);line('M7 -30Q23 -36 40 -63',paper,1)
  })
  loop(0,-17,8.4,paper,.9);break
 case 11:
  mirror(()=>{
   lens(35,-61,4.8);lens(14,-17,4)
   line('M21 -32L30 -44M9 -45L14 -38L26 -34',metal,1.4)
   for(let j=0;j<4;j++)rivet(26+j*6,-10+j*.3,1.5,j%2?metal:trim)
  })
  line('M-18 -37Q-8 -45 9 -41','#90ffff',1.1)
  line('M-34 -11Q0 0 34 -11','#8fffff',1.1);break
 case 12:
  mirror(()=>{
   seam('M14 -45Q26 -43 43 -39L40 -26','#657c9c')
   fill('M24 -31L38 -36L40 -32L23 -29Z',shade)
   for(let j=0;j<3;j++)line('M'+(16+j*4)+' -21l5 -4',brass,1.5)
   rivet(30,-18,2.5,brass)
  })
  loop(0,-27,13,brass,1.5)
  welt('M-36 -11Q0 -14 36 -11',gold,2.35);glint(-6,-29,2.6);break
 case 13:
  mirror(()=>{
   fill('M17 -18L29 -35L46 -36L28 -15Z','#da573f78')
   line('M23 -20L34 -33L30 -33L42 -49',paper,1.7)
   for(let j=0;j<3;j++)line('M'+(20+j*6)+' -6l4 -5','#ffc451',1.8)
  })
  fill('M0 -55L11 -58L-3 -35L8 -37L-7 -17L-4 -29L-10 -32Z','#ffac306d')
  glint(-2,-55,4);break
 case 14:
  line('M-32 -63L-17 -57L-6 -45M-37 -19Q-19 -36 4 -33','#8ccfff',1.35)
  for(let j=0;j<3;j++)line('M'+(-27+j*5)+' -26l-4 7','#173972',1.8)
  fill('M11 -31L30 -25L25 -22Z','#e5224a')
  glint(21,-26,2.3)
  for(let j=0;j<5;j++)fill('M'+(-31+j*13)+' -13l5 10 1 -9Z','#55749873')
  break
 case 15:
  seam('M-40 -29Q-25 -49 0 -53Q27 -52 42 -34',paper)
  line('M0 -54Q-8 -36 -27 -18M0 -54Q10 -39 30 -22',paper,1.2)
  fill('M12 -49L33 -40L40 -24L27 -23Z','#fcfcff30')
  seam('M-28 -13Q1 -21 32 -16L39 -9',paper);rivet(0,-51,2.6);break
 case 16:
  mirror(()=>{
   fill('M4 -26L12 -48L14 -23L35 -45L18 -19Z','#525261')
   line('M9 -18L28 -28L33 -26M10 -24L14 -36L15 -30',paper,1.3)
   dot(15,-15,3.2,ink);dot(14,-16,1,paper)
  })
  line('M0 -24V-4',shine,1.6);break
 case 17:
  mirror(()=>{
   for(let j=0;j<5;j++)place(28,-27,2*PI*j/5,()=>{
    fill('M-1 -4L-4 -14L1 -9L5 -12L3 -5Z','#f5a4b9')
    line('M0 -4V-11','#d35a78',1)
   })
   rivet(28,-27,4.1,brass);glint(26,-29,2.6)
   seam('M11 -10L35 -8',paper)
  });rivet(0,-10,2.8,gold);break
 case 18:
  mirror(()=>{
   line('M11 -28L22 -42M18 -20L33 -34M22 -18L42 -25','#5cd4ff',1.4)
   line('M16 -18L23 -25L36 -29',paper,1.1)
   rivet(28,-7,2.2)
  })
  arc(0,-20,13,.2,3.7,'#21337a',2.2);arc(0,-20,13,3.9,6.15,'#bcffef',1.5)
  glint(2,-23,6);break
 case 19:
  mirror(()=>{
   rivet(39,-5,2.3,metal);rivet(39,-43,1.9,metal)
   for(let j=0;j<6;j++)place(23,-26,j*PI/3,()=>box(-.8,-7,1.6,3,ink))
   line('M9 -39H34M13 -36H31',shine,1)
   loop(23,-26,7.8,'#ffd599',1)
   line('M6 -30L2 -24L11 -24','#675d84',1.1)
  })
  box(-11,-28,16,5,'#64544d');box(-9,-27,7,3,'#1c1023')
  for(let j=0;j<8;j++)box(-16+4*j,-17,1.4,2,'#ffc047')
  break
 case 20:
  mirror(()=>{
   seam('M14 -43L18 -37M8 -21L6 -34','#ffe4ae')
   lens(20,-18,13.5);line('M12 -21L17 -26M15 -17L24 -26',paper,1.9)
   loop(20,-18,16.5,brass,2)
   for(let j=0;j<6;j++)rivet(20+16*cos(j*PI/3),-18+16*sin(j*PI/3),1.15,gold)
  });line('M-4 -17Q0 -23 4 -17',metal,2);break
 case 21:
  fill('M-42 -36Q-40 -50 -21 -52Q-6 -56 9 -55Q-26 -53 -42 -36Z','#fff7b8')
  fill('M-44 -34Q9 -29 23 -49Q36 -48 41 -35Z','#c3591666')
  line('M-39 -32Q1 -28 39 -32','#cb5415',2)
  for(let j=0;j<10;j++)dot(-32+j*7,-14+2*sin(j*2),1.05,'#ffb760')
  seam('M-37 -6Q0 3 37 -6','#fce7c1');break
 case 22:
  fill('M-43 -47Q-30 -32 -18 -47Q-5 -32 8 -49Q26 -34 43 -52L41 -34L20 -29L11 -40Q0 -29 -19 -34L-36 -32Z','#8381aa59')
  line('M-26 -56Q-33 -48 -24 -39M10 -59Q20 -51 14 -42M28 -52L32 -46','#b9b7d5',1.5)
  seam('M-29 -4Q0 -1 29 -4',paper);rivet(20,-7,3.5,gold);break
 case 23:
  mirror(()=>{
   box(4,-46,12,3,'#e2ff87');box(18,-44,7,5,'#96ff4a')
   box(12,-28,24,3,'#147955');box(32,-37,5,8,'#aaff84')
   box(18,-17,11,4,'#087563');box(26,-10,9,5,'#e6fff0')
   box(14,-10,7,5,'#149d7c')
  });box(-3,-42,6,10,'#c5ff88');break
 case 24:
  mirror(()=>{
   fill('M4 -61H12V-56H15V-45H8V-35H0V-53H4Z','#ff8af9')
   box(0,-27,11,6,'#a51564');box(10,-34,8,7,'#bf144a');box(17,-41,9,7,'#d52237')
   box(24,-17,4,10,'#f49424');box(32,-18,5,7,paper)
  })
  box(-21,-56,11,7,paper);box(-5,-12,10,9,trim);box(-3,-10,6,5,'#ff3266');break
 case 25:
  mirror(()=>{
   line('M5 -58L11 -53L10 -31L4 -19','#ffef97',1.85)
   line('M19 -40L29 -34M16 -29L32 -24M19 -16L35 -12',shine,1.2)
   for(let j=0;j<3;j++)rivet(16+j*8,-5,1.7,brass)
  })
  loop(0,-47,10,ink,1.1);glint(-3,-49,4.2);break
 case 26:
  mirror(()=>{
   for(let i=0;i<4;i++)place(11+8*i,-6-i*11,.87-i*.16,()=>{
    line('M0 -1L-6 -21M3 -1L13 -11','#c1741d',1.15)
    line('M-2 -6L-7 -13M4 -3L11 -4',paper,.88)
    dot(1,-1,1.7,gold)
   })
  })
  glint(3,-8);break
 case 27:
  for(let j=0;j<8;j++)place(0,-33,j*PI/4,()=>{
   fill('M0 -23L5 -16L0 -7Z',shade);line('M-2 -10L-3 -16L0 -21',paper,.9)
   rivet(0,-25,1.35,brass)
  })
  mirror(()=>line('M31 -17L39 -31L41 -15Z',trim,1.25))
  glint(-2,-32,3.2);break
 case 28:
  mirror(()=>{
   fill('M8 -28L39 -59L36 -46L28 -39Z','#ffeead5f')
   line('M12 -29L34 -46M19 -47L30 -39M19 -34L22 -40L35 -46M15 -18L31 -20',ink,1.25)
   line('M24 -53L36 -57M34 -24L30 -18',paper,1.8)
   seam('M12 -10L40 -8','#e8c8ff')
  })
  dot(0,-15,5,'#fff0ff');glint(-1,-15,5);break
 case 29:
  mirror(()=>{
   fill('M6 -47L19 -39L9 -15L4 -16Z','#7ecaf58a')
   welt('M16 -17L39 -48L34 -34L23 -17',metal,2)
   for(let i=0;i<4;i++)line('M'+(22+i*4)+' -17l6 -8',metal,1.5)
   for(let i=0;i<3;i++)rivet(12+i*11.6,-7,2.2,metal)
  })
  line('M-1 -66V-15',paper,1.55);rivet(0,-7,2.75);break
 case 30:
  mirror(()=>{
   fill('M8 -16L20 -29L29 -39L45 -53L43 -38L37 -44L25 -31Z','#db195456')
   line('M19 -20L22 -36L33 -43M29 -31L36 -41L41 -42','#8e6dd2',1.25)
   line('M5 -13L11 -18','#ff8871',1.5)
   line('M4 -21L12 -31L12 -26','#866596',1.55)
  })
  fill('M0 -15L4 -10L0 -2L-3 -10Z',metal);break
 case 31:
  seam('M-26 -42H28M-30 -23L-25 -34M30 -23L25 -34','#d0ec7b')
  line('M-37 -9L-25 -14L-20 -9L-10 -16M37 -9L22 -15L18 -8',trim,1.3)
  line('M-14 -30L-8 -40L5 -39L-1 -34',paper,1.75)
  mirror(()=>{rivet(23,-30,2.1,metal);dot(23,-30,1.1,ink)})
  break
 case 32:
  mirror(()=>{
   line('M3 -56Q36 -54 43 -32','#8b77de',2)
   for(let i=0;i<4;i++)line('M'+(11+i*5)+' '+(-55+i*2)+'l-3 7','#372855',2)
   line('M31 -13Q31 -31 42 -29L46 -24',paper,1.8)
   for(let i=0;i<4;i++)box(37,-17+i*4,6,.97,trim)
  })
  line('M-15 -20H-9L-5 -30L-2 -23',paper,1.1);break
 case 33:
  fill('M-47 -14Q-8 -26 7 -23Q41 -21 47 -14L24 -9L-37 -9Z',shade)
  for(const [x,y,r] of [[-19,-37,8],[6,-49,5],[24,-30,6],[-36,-24,3]]){
   arc(x,y,r,.4,2.6,'#db8563',1.7);arc(x,y,r,3.3,4.7,paper,1.35)
  }
  line('M-32 -44Q-23 -58 -7 -59',shine,2.3)
  for(let i=0;i<5;i++)dot(-8+i*6,-23-i%2*2,.92,'#ffdb95')
  break
 case 34:
  fill('M-22 -48L1 -70L18 -61L-3 -60L-15 -44L7 -48L-11 -38L14 -39L-21 -30Z','#9782ff56')
  line('M-18 -49L-5 -54L-9 -49M2 -67L15 -61','#b5a2fa',1.4)
  seam('M-43 -5Q-17 3 38 -4','#79c4ff')
  mirror(()=>{rivet(17,-19,1.6);rivet(24,-17,1.5)})
  loop(0,-20,9,metal,.95);glint(37,-33,2.8);glint(-8,-38);break
 case 35:
  fill('M-34 -42Q0 -46 34 -41L30 -21L-36 -21Z','#ed326370')
  line('M-20 -55Q-6 -66 14 -59','#ffe186',1.7)
  fill('M-31 -25L-28 -4L-18 -10L-11 -23L-5 -2H-40ZM30 -26L34 -4H12Z','#411f596a')
  line('M-35 -3L-30 -14L-21 -4L-9 -22L4 -6L14 -12L19 -10L28 -16L34 -3',trimLight,1.1)
  glint(6,-56,3.4);break
 case 36:
  line('M-35 -14L-21 -9L-11 -12M35 -14L21 -9L11 -12','#9658fd',1.7)
  mirror(()=>{line('M3 -22L14 -44H6',trim,1.45);rivet(34,-11,1.8)})
  glint(0,-32,4.5);break
 case 37:
  seam('M-32 -18Q-32 -39 -16 -43M-13 -47L-18 -19M25 -39L32 -19','#804328')
  seam('M-36 -8Q8 -15 37 -7','#8a5319')
  for(let j=0;j<3;j++)line('M-34 '+(-24-j*4)+'l12 -2','#bb560d',1.15)
  line('M-7 -23L-1 -30M15 -30L24 -24','#e89260',1.35)
  rivet(9,-29,2.2,'#fa475b');glint(-3,-48);break
 case 38:
  mirror(()=>{
   fill('M3 -71L31 -55L10 -54Z',brass)
   line('M8 -65L19 -55M14 -36V-48M24 -42V-32',shine,1.5)
   for(let j=0;j<3;j++)rivet(11+j*8,-13,1.7,j===2?trim:metal)
   seam('M6 -6H32','#d89b68')
  })
  lens(0,-39,7);glint(-2,-41,4);break
 }
}
return {items,draw,model,detail}
})()

