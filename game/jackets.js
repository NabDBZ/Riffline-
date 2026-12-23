// Backstage • each pair shares a visual vocabulary, not a skin template.
// The inner opening keeps the left hand and the instrument above the garment.
window.Jackets42=(()=>{
'use strict'
const items=[
 ['Scaphandre','#154567','#4effe3'],['Réacteur','#ff7522','#fdff94'],
 ['Krak !','#224bef','#ffe83e'],['Toile acide','#8b22ac','#aaff27'],
 ['Aile de corbeau','#202020','#e3e3e3'],['Marée de Chine','#ededed','#272727'],
 ['Sakura','#dd4b81','#fff2cc'],['Carpe céleste','#17608d','#ff7f3a'],
 ['Twist vinyle','#dd253b','#ffe2ae'],['Club bowling','#32c6ca','#ff6e98'],
 ['Sorbet citron','#f5b91c','#ff518c'],['Chapiteau','#cd1a47','#ffd355'],
 ['Cœur bonus','#252763','#ff436e'],['Pilote 8 bits','#4b249b','#24f3b6'],
 ['Soleil du Nil','#dc8a14','#78ffdf'],['Lauriers d’or','#f9b825','#862334'],
 ['Papillon de nuit','#462085','#73fff6'],['Nef de lumière','#163993','#fac464'],
 ['Ossuaire','#25232c','#f9ece1'],['Chaîne de feu','#831b33','#f7ae4f'],
 ['Cinq majeur','#7422bb','#ffba2b'],['Cargo kaki','#3f6a52','#f2fc63'],
 ['Bois ancien','#125440','#c4fc76'],['Écailles de lave','#871745','#ff7c26'],
 ['Sunset hôtel','#db368c','#ffcf37'],['Circuit infini','#142753','#26ffff'],
 ['Veste courrier','#1dcebe','#ffcb34'],['Cuirasse marine','#17304a','#c98443']
].map(([name,base,trim])=>({name,base,trim}))
const cuts=[
 'M12 0L41 7L49 30L40 47L43 91L34 104H14L11 67Z',
 'M10 3L44 8L50 23L38 58L51 107L27 99L17 107L11 59Z',
 'M11 2L41 7L53 33L38 43L46 88L57 116L34 111L27 127L15 92L9 53Z',
 'M13 -2L47 8L57 37L48 48L38 39L48 112L29 122L17 114L11 68Z',
 'M12 1Q43 1 48 18L39 49Q38 69 45 87L38 103L13 102L10 55Z',
 'M11 1Q51 3 47 35L37 47Q37 75 50 96L38 105L12 92Z',
 'M11 2H36V8H46V18H51V35H42V74H47V96H39V104H12Z',
 'M11 -1L42 9L46 26L37 58L52 110L32 119L14 92Z',
 'M12 1L41 7L49 31L36 53L49 109L32 122L14 108Z',
 'M10 5L41 8L46 26L37 43L44 82L39 103L14 99Z',
 'M10 2L44 7L49 23L40 56L44 90L37 106H11Z',
 'M11 1L43 10L48 38L40 58L57 117L34 105L23 124L16 92Z',
 'M12 0L42 4L49 27L39 56L47 98L31 111L11 98Z',
 'M12 1L42 5L52 21L41 53L46 97L30 105L15 101Z'
]
function draw(c,n,style){
 const item=items[n-11]
 if(!item)return
 const {base:a,trim:b}=item
 const mono=n===15||n===16,block=style==='pixel'||n===23||n===24
 const ink=mono?'#090909':'#101022',ivory=mono?'#ffffff':'#fff9e5'
 const w=block?3.8:style==='comic'||style==='toon'?3.35:2.55
 c.save();c.lineJoin=block?'miter':'round';c.lineCap=block?'square':'round'
 const grad=(...colors)=>{
  if(block||style==='toon')return colors[colors.length>>1]
  const g=c.createLinearGradient(6,10,50,17)
  colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col))
  return g
 }
 const body=grad(ink,a,a,a,ink),metal=grad('#5f6280','#fffddd','#969db3','#edf9ff','#797d9d')
 const gilt=grad('#773d21','#ffc231','#ffed86','#fa9b11','#fff9bc','#bf590a')
 function p(path,fill,stroke=ink,width=w){
  const shape=new Path2D(path)
  if(fill){c.fillStyle=fill;c.fill(shape)}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(shape)}
 }
 const line=(path,col=b,width=2)=>p(path,null,col,width)
 function circ(x,y,r,fill,stroke=ink,width=1.6){
  c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=fill;c.fill()
  if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke()}
 }
 function at(x,y,rot,scale,fn){c.save();c.translate(x,y);c.rotate(rot);c.scale(scale,scale);fn();c.restore()}
 function mark(x,y,r,col=b,points=5){
  let d=''
  for(let i=0;i<points*2;i++){
   const angle=i*Math.PI/points,q=i%2?r*.45:r
   d+=(i?'L':'M')+(x+q*Math.sin(angle))+' '+(y-q*Math.cos(angle))
  }
  p(d+'Z',col,ink,1.3)
 }
 function feather(x,y,angle,size,col){
  at(x,y,angle,size,()=>{
   p('M0 0Q-12 8 -3 20L-3 16L2 25L6 13L4 15Q9 4 0 0Z',col,ink,1.8)
   line('M0 3L1 20',ivory,1.2)
  })
 }
 const did=(x,y,s,col)=>at(x,y,0,s,()=>{
  p('M0 -12L8 0L0 12L-8 0Z',col,ink,1.8)
  p('M0 -10V8L6 0Z','#06051c70',null);p('M0 -10L-6 0L0 -4Z',ivory,null)
 })
 const panel=cuts[(n-11)>>1]
 function side(sign){
  c.save();c.scale(sign,1)
  const offset=n%2?0:.81
  p(panel,body)
  c.save();c.clip(new Path2D(panel))
  p('M0 28L43 58L29 57L42 68L29 65L58 130H0Z','#0706104c',null)
  if(!block&&style!=='toon')line('M12 8L18 99L37 119','#ffffff90',2.9)
  if(n===13||n===14||style==='comic'){
   for(let i=0;i<21;i++)for(let j=0;j<5;j++)circ(23+5*j+(i%2)*2,i*5+6,.65+j*.24,'#100e2458',null)
  }
  if(n===16||n===15)for(let i=0;i<20;i++)line('M22 '+(75+i*3)+'l36 -28',b,1.3)
  if(n===27||n===28)for(let i=0;i<6;i++)at(23,12+i*19,0,1,()=>{
   p('M-7 0L2 -10L14 1L3 10Z',['#0dcbdd','#de3489','#572ba4'][i%3],b,1.3)
   p('M3 10L14 1L25 11L13 20Z',['#1a997a','#2d49c1','#de4161'][i%3],ink,1.3)
  })
  c.restore()
  // Sewn lapel. The two halves never cover the fretboard.
  if(!block)line('M12 23L16 54L18 91',b,1.9+offset)
  switch(n){
  case 11:
   p('M9 1Q29 -13 49 7L55 34L32 42L19 26Z',metal)
   circ(37,17,17,a,ink,3);circ(37,17,12,b);circ(37,17,9,'#02609b',ink,1)
   line('M30 16Q34 8 41 12',ivory,3)
   for(let j=0;j<6;j++)circ(37+14*Math.sin(j*1.047),17+14*Math.cos(j*1.047),1.2,ivory,null)
   line('M23 24Q10 62 36 82',ink,9);line('M23 24Q10 62 36 82',b,4)
   for(let i=0;i<4;i++)line('M30 '+(47+i*5)+'l6 -3',metal,2)
   p('M14 84L40 78L42 94L15 98Z',metal);circ(29,89,5,b)
   break
  case 12:
   p('M12 -8L52 4L60 26L30 38L9 24Z',body)
   circ(37,16,18,ink,b,3)
   for(let i=0;i<6;i++)at(37,16,i*1.047,1,()=>p('M0 -4L-7 -13L3 -15L5 -9Z',metal,null))
   circ(37,16,7,b);circ(37,16,3,ivory,null)
   p('M15 42L39 34L41 45L15 53ZM14 57L38 50L39 59L16 68Z',metal)
   p('M18 75L44 68L42 97L15 107Z',ink);line('M23 78V96M30 76V92M37 74V89',b,3)
   break
  case 13:
   p('M16 5L26 -9L33 3L52 -7L49 5L61 13L47 21L58 34L37 30L30 40L19 26L9 23Z','#fa3540')
   mark(35,14,20,b,8);mark(35,14,9,ivory,4)
   p('M25 42L42 35L27 61L42 54L21 92L25 70L16 72Z',b)
   line('M22 99L44 91M27 105L45 98',ivory,2.8);break
  case 14:
   p('M8 -4L26 4L43 -7L57 27L42 31L33 43L17 30Z',ink)
   for(let i=0;i<5;i++)line('M22 12L'+(13+10*i)+' '+(i%2?1:32),b,1.7)
   line('M15 23Q23 17 26 23Q33 17 37 24Q38 14 49 17M24 12L55 8',b,2)
   circ(27,56,7,b);circ(27,68,9,b)
   for(let i=0;i<3;i++)line('M23 '+(56+i*4)+'l-7 -5 -3 8M33 '+(56+i*4)+'l6 -6 5 9',ink,2.4)
   line('M16 82L46 105M17 92L39 101',b,2);break
  case 15:
   p('M7 -9L39 4L60 -3L47 31L26 39Z',ink)
   for(let i=0;i<5;i++)feather(21+i*7,4+i%2*5,-.15-i*.052,1.47-i*.14,i%2?'#505050':a)
   for(let i=0;i<4;i++)feather(19+6*i,58+i*5,-.25,1.8,a)
   line('M11 0L19 52L41 113',b,2.1);circ(17,31,3,ivory);break
  case 16:
   p('M10 -8L31 5L56 13L51 29L28 22L13 48Z',b)
   p('M11 2L19 9L17 41L9 49Z',ivory)
   for(let i=0;i<3;i++)at(17+i*5,20+30*i,-.14,1,()=>{
    p('M0 20Q8 -8 24 2Q36 13 23 15Q27 6 17 8L20 15L15 12L10 22Z',b,ink,1.5)
    line('M4 16Q11 0 21 3',ivory,1.55);circ(25,-3,2,b,null)
   });break
  case 17:
   p('M10 -4L50 8L61 43L50 59L30 43L11 17Z',body)
   line('M13 0L26 24L17 51M32 43L56 55',b,3)
   line('M24 11Q32 59 23 94L31 114M27 73L40 68',ink,2)
   for(const [x,y,s] of [[32,14,1.15],[44,32,.78],[23,66,.66],[34,91,1],[23,102,.68]]){
    for(let i=0;i<5;i++)at(x,y,i*1.257,s,()=>p('M0 0Q-10 -9 -2 -12L0 -9L2 -12Q10 -9 0 0Z','#ffcee4',ink,1))
    circ(x,y,2.8,b)
   }break
  case 18:
   p('M12 0L47 5L58 25L39 42L17 15Z',a)
   p('M22 18Q36 0 50 13Q55 29 33 39L25 53L22 40L13 33L27 34Z',b)
   circ(42,15,4,ivory);circ(43,15,2,ink,null)
   line('M31 12L40 30M22 21L30 32',ivory,4)
   for(let i=0;i<3;i++)line('M19 '+(67+14*i)+'q12 -21 20 0q-9 -6 -19 8',ivory,2.8)
   line('M22 111L43 103',b,5);break
  case 19:
   p('M11 1L36 3L54 28L39 35L33 18L15 37Z',b)
   circ(35,26,17,ink);circ(35,26,12,ink,'#8885a0',.8);circ(35,26,6,a);circ(35,26,2,ivory,null)
   line('M21 25Q22 16 31 13M39 40L47 34',ivory,2.7)
   line('M22 42Q32 52 23 69L39 78',b,4);circ(23,71,5,ink)
   p('M12 88L43 87L40 99L14 102Z',b);line('M18 94H37',a,2);break
  case 20:
   p('M14 3L39 8L46 90L23 96Z',ivory)
   p('M9 -6L38 3L25 24L17 15Z',b)
   for(let j=0;j<3;j++)at(24+j*6,42-j%2*12,.15,.78,()=>{
    p('M-4 0Q-8 -6 0 -8Q8 -6 4 0Q9 20 5 22H-5Q-9 20 -4 0Z',ivory,ink,2)
    line('M-4 2H4M-4 6H4',a,2)
   })
   circ(31,72,10,ink);for(let i=0;i<3;i++)circ([28,33,30][i],[69,69,73][i],1.3,b,null)
   line('M17 86L37 91',b,3);break
  case 21:
   p('M11 0Q44 -13 56 19Q60 41 46 34Q37 30 39 50Q30 61 28 43Q24 25 19 34Q5 29 11 0Z',b)
   for(let j=0;j<5;j++)line('M'+(18+7*j)+' '+(9+j*j%4*5)+'l4 -5',j%2?ivory:ink,2.6)
   line('M17 51L42 80M18 65L43 94M37 52L17 84M41 65L25 90',ink,1.5)
   circ(43,7,8,'#fe493c');line('M44 0Q44 -9 54 -9',ink,2.2);break
  case 22:
   p('M11 -4L38 4L57 23L47 37L17 24Z',b)
   for(let i=0;i<4;i++)line('M'+(25+7*i)+' 19v17',gilt,4.8)
   for(let j=0;j<3;j++)at(29,12+j*20,.17,1,()=>{
    line('M-10 2Q0 11 11 1',ink,5);line('M-10 2Q0 11 11 1',b,2.6);circ(-10,2,3,gilt)
   })
   p('M14 58L41 60L39 83L28 78L12 89Z',body);mark(25,69,8)
   p('M17 87L34 79L50 114L32 107L21 125Z',a);line('M39 105L27 87',ivory,2.3);break
  case 23:case 24:{
   const heart=['0110110','1111111','1111111','0111110','0011100','0001000']
   const ship=['0010100','0111110','1011101','1111111','0101010','1000001']
   const sprite=n===23?heart:ship
   p('M14 -4H44V5H53V31H46V38H14Z',ink)
   c.fillStyle=b
   sprite.forEach((row,y)=>[...row].forEach((v,x)=>{if(v==='1')c.fillRect(16+5*x,3+5*y,5,5)}))
   c.fillStyle=ivory;c.fillRect(21,9,5,5)
   if(n===23){
    p('M17 46H37V63H31V69H22V63H17Z',b)
    line('M22 54H32M27 49V59',ivory,3)
    for(let j=0;j<3;j++)line('M19 '+(78+j*7)+'h18',j%2?b:ivory,4)
   }else{
    p('M13 46H22V55H34V66H24V76H14ZM27 80H46V97H27Z',b)
    c.fillStyle='#ff9a3f';c.fillRect(24,44,12,8);c.fillRect(19,81,6,14)
    c.fillStyle=ivory;c.fillRect(31,84,9,5)
   }break
  }
  case 25:
   p('M8 -8L41 1L59 22L42 43L23 28Z',gilt)
   for(let j=0;j<4;j++)line('M'+(13+j*7)+' '+(2+j)+'l14 21',j%2?ink:b,3.3)
   p('M14 29L40 42L36 65L17 53Z',gilt)
   line('M17 40L36 52M18 48L34 58',ink,2)
   p('M18 58L34 68L47 104L28 111Z',gilt);did(29,84,1.1,b)
   circ(34,21,9,gilt);p('M26 21Q33 13 42 21Q34 28 26 21Z',ivory,ink,1.5);circ(34,21,3,ink,null)
   break
  case 26:
   p('M12 -8L43 7L48 34L22 43Z',b)
   p('M13 54L39 49L54 106L40 118L17 86Z',b)
   for(let j=0;j<5;j++){
    feather(19+j*5,20+j*2,-2.8+j*.17,.76,gilt)
    feather(19+j*4,56+j*9,-.88,.8,gilt)
   }
   line('M15 35Q48 48 48 13M18 61L45 108',gilt,4)
   mark(36,45,10,gilt);break
  case 27:
   p('M14 2Q57 -16 62 11Q62 33 33 28Q56 39 41 53Q22 45 14 2Z','#d331ab')
   p('M19 6Q54 -10 54 10Q55 22 27 22Z',b)
   line('M20 8L52 5M19 9L42 20M23 26L40 44',ink,2.7)
   circ(42,12,6,a);circ(34,35,4,b)
   for(let j=0;j<4;j++)did(27+j*2,60+j*14,.57,j%2?b:'#ff6eba');break
  case 28:
   p('M12 14L28 -10L41 8L52 1L60 28L40 47L15 35Z',gilt)
   p('M20 12L28 -1L38 13L29 29ZM41 19L50 9L54 25L44 34Z',a,ink,2)
   for(let j=0;j<7;j++)at(30,74,j*Math.PI*2/7,.78,()=>{
    p('M0 0Q-11 -17 0 -22Q11 -17 0 0Z',j%2?b:'#ff446a',ink,1.5)
   })
   circ(30,74,6,b);did(32,104,.86,b);break
  case 29:
   p('M12 1L40 1L54 20L41 45L23 34Z',ink)
   p('M19 22Q14 3 34 4Q55 4 46 23L40 26L39 33H25L25 25Z',b)
   circ(27,18,4,ink);circ(39,18,4,ink);line('M31 23L33 20L35 23M30 29V34M35 29V34',ink,2)
   for(let j=0;j<5;j++)line('M17 '+(45+j*10)+'q8 7 21 -3',b,4.7)
   line('M18 44V92',metal,2.9);break
  case 30:
   p('M12 16L23 -10L29 8L43 -5L43 14L60 1L48 42L26 44Z',b)
   p('M21 33L26 8L32 25L48 14L42 33Z','#ff3525')
   for(let j=0;j<6;j++)at(24+j*2,33+j*11,j%2?-.45:.44,1,()=>{
    line('M0 -7C-7 -7 -7 8 0 8C7 8 7 -7 0 -7Z',ink,7)
    line('M0 -7C-7 -7 -7 8 0 8C7 8 7 -7 0 -7Z',metal,3.5)
   })
   p('M14 82H43V98H16Z',ink);for(let i=0;i<3;i++)circ(21+i*8,90,3,b);break
  case 31:
   p('M10 1L31 3Q30 31 47 40L41 52Q20 36 18 11L10 10Z',b)
   line('M14 5Q19 33 42 46',ivory,2.9)
   circ(36,21,10,'#ff8b2e');line('M28 17L44 25M40 12L32 30M32 13Q38 20 26 21M46 21Q36 19 40 30',ink,1.35)
   at(27,63,0,1,()=>{
    c.scale(sign,1);p('M10 -15H-9V2H3V8H-9V16H10V-5H-2V-9H10Z',ivory,ink,1.7)
   })
   line('M16 88L42 93M16 95L39 100',b,4);break
  case 32:
   p('M12 -6L28 -5L23 38L11 60Z',ink)
   p('M25 4L49 9L52 31L25 36Z','#263f38')
   line('M31 7L44 31M39 9L48 26',b,3.5)
   for(let j=0;j<2;j++)at(28,48+j*32,-.18,1,()=>{
    p('M-11 -10H12V11L5 15H-11Z',a)
    p('M-12 -10H13V-2L1 3L-12 -2Z','#253d31',ink,1.8)
    line('M-4 -6H6',b,3.3)
   });break
  case 33:
   for(let j=0;j<5;j++)feather(16+j*7,-5+j*2,-.26,1.27+j*.1,j%2?b:'#379657')
   line('M14 43Q44 53 26 72T29 110',b,3)
   for(let j=0;j<4;j++)feather(26+j*2,54+j*12,j%2?.4:-.87,.83,j%2?b:'#3a9335')
   circ(25,26,8,gilt);did(25,26,.54,b);break
  case 34:
   p('M11 10L30 -10L43 9L57 -5L54 31L39 53L15 29Z',ink)
   for(let j=0;j<3;j++)p('M'+(14+11*j)+' 7l11 28 12 -17 -6 -19Z',j%2?b:a)
   for(let j=0;j<5;j++)at(25+j*2,45+j*12,.12,1,()=>{
    p('M-11 -8L0 -3L10 -8L12 0L2 13L-8 4Z',body,ink,2.4)
    line('M-6 2L2 9L9 1',b,2)
   })
   did(29,26,.86,b);break
  case 35:
   p('M9 3L46 4L52 37L36 48L13 35Z',ink)
   circ(34,23,17,b,null)
   for(let j=0;j<4;j++)line('M15 '+(26+j*4)+'h38',a,1.3+j*.73)
   line('M41 43Q38 32 29 19',ink,4)
   for(let j=0;j<5;j++)at(29,19,j*1.25,1,()=>p('M0 0Q-6 -9 0 -15L3 -10L3 -4Z',ink,null))
   line('M17 54L39 64L22 72L40 87L21 98','#49fff1',4);break
  case 36:
   p('M11 6L44 -4L57 21L50 36L28 36L14 18Z',body)
   for(let j=0;j<3;j++)line('M'+(21+j*7)+' 6l8 12 -2 8 9 5',j%2?'#fc4fff':b,2.9)
   for(let j=0;j<4;j++)line('M16 '+(51+j*11)+'l24 5',b,1.6)
   for(let j=0;j<4;j++)line('M'+(23+j*3)+' 43l'+(-5+j*5)+' 49','#f458ff',1.8)
   did(28,46,.83,b);line('M17 97L32 102L43 94',b,3.9);break
  case 37:
   p('M9 0L19 -9L44 5L35 18L56 20L45 35L24 25L18 42Z',b)
   line('M13 2L22 19L17 54',ivory,3)
   p('M24 10L47 10L47 26L24 26Z',ivory,ink,1.6)
   line('M25 11L35 20L46 11',ink,1.9);circ(35,19,3,'#ff7080')
   p('M18 49L39 45L41 63L15 66Z',ink)
   line('M21 57L36 54',ivory,3)
   for(let j=0;j<3;j++)line('M20 '+(74+j*7)+'l18 -4',b,3.4)
   line('M19 95L40 91',ivory,2.3);break
  case 38:
   p('M12 -4L39 3L53 11L55 27L37 42L21 34Z',b)
   circ(37,17,15,metal);circ(37,17,11,a);circ(37,17,7,'#74fff3')
   line('M32 15L42 15M32 19L42 19',ink,1.6)
   line('M25 26Q6 42 28 73',ink,9);line('M25 26Q6 42 28 73',b,4)
   for(let i=0;i<3;i++)at(31,45+i*17,.2,1,()=>{
    p('M-8 -6L8 -4L11 6L-7 3Z',a,b,2)
   })
   p('M15 87L41 82L43 97L16 100Z',b)
   for(let j=0;j<3;j++)circ(21+j*7,94-j*1.4,2,ivory);break
  }
  c.restore()
 }
 side(1);side(-1);c.restore()
}
// The jacket follows the torso joint. The sleeves are separate arm bones
// inherited from the player, with the same base and trim colours.
function model(p,n,id){
 const item=items[n-11]
 if(!item)return
 const {box,ball,poly,rod,disc,tube,star,group,ink,white,rubber,chrome,gold}=p
 const a=parseInt(item.base.slice(1),16),b=parseInt(item.trim.slice(1),16)
 const noir=n===15||n===16,black=noir?0x050505:rubber,snow=noir?0xffffff:white
 const tau=Math.PI*2
 const pixelHeart=['0110110','1111111','1111111','0111110','0011100','0001000']
 const pixelShip=['0010100','0111110','1011101','1111111','0101010','1000001']
 for(const s of [-1,1]){
  // Helpers work on mirrored half-patterns. +Z faces the audience.
  const plank=(x,y,z,w,h,d,col,k)=>box(s*x,y,z,w,h,d,col,k)
  const rivet=(x,y,z,r,col,k)=>disc(s*x,y,z,r,.033,col,11,k)
  const tile=(q,z,d,col,k)=>poly(0,0,z,q.map(([x,y])=>[x*s,y]),d,col,k)
  const seam=(x,y,z,x2,y2,z2,r,col,k)=>rod([x*s,y,z],[x2*s,y2,z2],r,r,col,6,k)
  const dagger=(x,y,z,dx,dy,r,col,k)=>rod([x*s,y,z],[(x+dx)*s,y+dy,z-.044],r,.004,col,5,k)
  function tail(col,h,slant=.1){
   group(.264*s,-.196,-.13,[.16,.124*s,.176*s],()=>{
    tile([[0,0],[.25,.03],[.27+slant,-h],[.044,-h+.146]],0,.06,col)
    seam(.249,.01,.034,.266+slant,-h,.034,.021,b)
   })
  }
  switch(n){
  case 11:
   ball(.58*s,.216,.06,.342,.302,.323,chrome,12,.77)
   rivet(.595,.216,.364,.237,black);rivet(.595,.216,.396,.206,b,2);rivet(.595,.216,.426,.158,0x135a7f)
   rivet(.545,.273,.454,.051,snow)
   for(let j=0;j<6;j++)rivet(.595+.21*Math.sin(j*tau/6),.216+.21*Math.cos(j*tau/6),.435,.019,chrome)
   seam(.441,.135,.394,.251,.016,.511,.053,black)
   seam(.252,.015,.51,.296,-.205,.368,.049,b)
   break
  case 12:
   tile([[.314,.424],[.775,.493],[.899,.167],[.697,-.044],[.382,.032]],.165,.364,a,.72)
   rivet(.606,.238,.373,.235,black)
   for(let j=0;j<6;j++)group(.606*s,.238,.401,[0,0,j*tau/6],()=>{
    poly(0,0,0,[[0,.061],[-.083,.174],[.044,.201],[.073,.113]],.043,chrome,.92)
   })
   rivet(.606,.238,.437,.092,b,2)
   for(let j=0;j<3;j++)seam(.16,.143-j*.089,.491,.353,.215-j*.087,.423,.026,chrome)
   break
  case 13:
   star(.584*s,.261,.256,.366,0xe42831,8)
   star(.584*s,.261,.315,.287,b,8)
   star(.584*s,.261,.37,.149,snow,4)
   tile([[.258,.276],[.42,.283],[.265,.06],[.341,.091],[.123,-.182],[.215,.033],[.15,.017]],.481,.058,b)
   break
  case 14:
   ball(.58*s,.232,.087,.323,.303,.309,black,10)
   for(let j=0;j<6;j++)seam(.57,.22,.417,.57+.263*Math.sin(j*tau/6),.22+.24*Math.cos(j*tau/6),.31,.013,b,2)
   for(let j=0;j<6;j++)seam(.57+.147*Math.sin(j*tau/6),.22+.143*Math.cos(j*tau/6),.386,.57+.147*Math.sin((j+1)*tau/6),.22+.143*Math.cos((j+1)*tau/6),.386,.011,b)
   rivet(.571,.223,.433,.073,a);rivet(.571,.224,.452,.042,b,2)
   break
  case 15:
   tail(black,.984,.261)
   for(let j=0;j<6;j++){
    const x=.37+.062*j,y=.326-.056*j
    tile([[x-.034,y],[x+.09,y+.101],[x+.307,y-.035],[x+.129,y-.044],[x+.207,y-.117],[x,y-.132]],.263+j*.015,.071,j%2?a:black)
    seam(x,y-.014,.307+j*.015,x+.209,y+.013,.307+j*.015,.008,b)
   }
   break
  case 16:
   tail(a,.93)
   tile([[.241,.355],[.782,.293],[.784,-.015],[.446,-.121],[.338,.017]],.198,.341,a)
   for(let j=0;j<3;j++)for(let k=0;k<5;k++){
    const x=.382+.072*k,y=.197-.074*j
    seam(x,y+.041*Math.sin(k),.384,x+.073,y+.041*Math.sin(k+1),.384,.019,b)
   }
   break
  case 17:
   tail(a,1.14,.024)
   seam(.169,.33,.432,.331,-.105,.422,.041,b)
   for(let j=0;j<3;j++){
    const x=[.595,.434,.243][j],y=[.279,.037,.141][j],z=[.308,.355,.47][j]
    for(let k=0;k<5;k++)ball((x+.092*Math.cos(tau*k/5))*s,y+.092*Math.sin(tau*k/5),z,.07,.076,.035,0xffbadb,8)
    rivet(x,y,z+.041,.057,b)
   }
   break
  case 18:
   tail(a,1.088)
   group(.553*s,.21,.263,[0,0,.593*s],()=>{
    ball(0,0,0,.309,.14,.137,b,11)
    tile([[-.185,.01],[-.396,.172],[-.325,0],[-.401,-.153]],.016,.066,b)
    rivet(.162,.049,.122,.052,snow);rivet(.162,.049,.14,.022,ink)
    for(let j=0;j<2;j++)seam(-.071+j*.093,.114,.074,-.122+j*.093,-.117,.119,.031,snow)
   })
   break
  case 19:
   rivet(.548,.192,.295,.269,ink,.46);rivet(.548,.192,.32,.223,0x454564,.78)
   rivet(.548,.192,.34,.204,ink,.43);rivet(.548,.192,.363,.099,a);rivet(.548,.192,.39,.033,snow)
   seam(.42,.326,.387,.687,.333,.387,.011,snow)
   seam(.247,.243,.399,.27,-.151,.381,.039,b)
   break
  case 20:
   plank(.575,.248,.179,.452,.376,.209,snow)
   for(let j=0;j<3;j++){
    const x=.449+j*.125,y=.204-.069*(j%2)
    rod([x*s,y-.137,.304],[x*s,y+.037,.304],.061,.026,snow)
    ball(x*s,y+.081,.304,.05,.069,.049,snow,8)
    tube(x*s,y+.044,.304,.042,.029,a)
   }
   rivet(.253,.113,.477,.122,black)
   for(let j=0;j<3;j++)rivet(.253+.05*Math.cos(j*tau/3),.113+.05*Math.sin(j*tau/3),.497,.014,b)
   break
  case 21:
   ball(.555*s,.29,.063,.324,.266,.331,b,12)
   for(let j=0;j<4;j++)ball((.362+.127*j)*s,.121,.295,.079,j%2?.111:.186,.071,b,9)
   ball(.652*s,.511,.072,.103,.111,.104,0xff2c46,10)
   seam(.65,.547,.074,.781,.659,.038,.016,0x48a935)
   for(let j=0;j<3;j++)seam(.414+.111*j,.307,.397,.462+.111*j,.369,.376,.027,j%2?white:a)
   break
  case 22:
   tube(.592*s,.31,.031,.32,.108,b,14)
   for(let j=0;j<7;j++)dagger(.372+.076*j,.292,.285,.022,-.292,.042,gold,1)
   for(let j=0;j<3;j++){
    rivet(.156,.233-j*.158,.496,.042,b)
    seam(.143,.236-j*.158,.487,.391,.21-j*.158,.339,.026,b)
   }
   tail(a,.822)
   break
  case 23:case 24:{
   plank(.577,.252,.197,.529,.472,.234,ink)
   const icon=n===23?pixelHeart:pixelShip
   icon.forEach((row,y)=>[...row].forEach((v,x)=>{if(v==='1')plank(.374+x*.068,.423-y*.068,.323,.068,.068,.049,b,2)}))
   for(let j=0;j<3;j++)plank(.248,.158-j*.104,.452,.165,.054,.045,j%2?b:snow)
   break
  }
  case 25:
   tile([[.114,.357],[.792,.434],[.938,.247],[.58,-.069],[.225,.019]],.183,.316,gold,1)
   for(let j=0;j<6;j++)seam(.243+j*.096,.36,.356,.362+j*.081,.05+j*.018,.355,.026,j%2?black:b)
   ball(.577*s,.219,.383,.168,.092,.026,snow,11);rivet(.577,.219,.418,.071,b);rivet(.577,.219,.455,.039,black)
   tail(a,.791);break
  case 26:
   tail(b,1.073)
   for(let j=0;j<6;j++)group((.323+.084*j)*s,.137+.037*j,.297,[0,0,(-.37+.121*j)*s],()=>{
    ball(0,.038,0,.064,.164,.065,gold,8,.97,false)
    rod([0,.056,0],[.041*s,.257,0],.072,.003,gold,6)
   })
   star(.344*s,.16,.467,.111,b)
   break
  case 27:
   for(const dy of [-1,1]){
    group(.545*s,.233,.174,[0,0,.594*s*dy],()=>{
     ball(.178*s,0,0,.336,.161,.141,0xef3a95,11,.65)
     ball(.178*s,0,.065,.273,.133,.117,b,11,.73)
     rivet(.257,.008,.179,.067,a)
     for(let j=-1;j<=1;j++)seam(.015,0,.136,.413,j*.099,.15,.011,black)
    })
   }
   tail(a,.842,.19);break
  case 28:
   for(let j=0;j<3;j++){
    const x=.388+.166*j,h=j===1?.547:.419
    tile([[x-.089,.063],[x-.089,.311],[x,h],[x+.086,.31],[x+.086,.063]],.217,.259,b,.936)
    tile([[x-.059,.098],[x-.055,.28],[x,h-.083],[x+.056,.281],[x+.056,.098]],.353,.045,j===1?0xef2659:a)
    star(x*s,.198,.39,.053,snow,4)
   }
   tail(a,.888);break
  case 29:
   ball(.591*s,.255,.192,.236,.213,.216,b,13)
   for(const t of [-1,1])rivet(.592+t*.079,.292,.386,.061,black)
   plank(.592,.123,.332,.209,.11,.118,b)
   for(let j=0;j<3;j++)plank(.535+.059*j,.109,.392,.017,.074,.017,black)
   for(let j=0;j<4;j++)seam(.162,.246-j*.117,.471,.393,.188-j*.119,.291,.033,b)
   break
  case 30:
   for(let j=0;j<4;j++)dagger(.364+j*.123,.213,.055,.062,.219+.169*Math.sin(j),.119,j%2?b:0xf24628)
   for(let j=0;j<6;j++){
    const x=.243+j*.085,y=.295-.142*Math.sin(j*.61),z=.474-.029*j
    group(x*s,y,z,[0,j%2?.63:0,.64*s],()=>{
     for(let k=0;k<8;k++){
      const pt=r=>[.092*Math.sin(r*.7854),.064*Math.cos(r*.7854),0]
      rod(pt(k),pt(k+1),.022,.022,chrome,5)
     }
    })
   }
   break
  case 31:
   seam(.32,.358,.337,.181,.091,.488,.052,b)
   ball(.572*s,.191,.163,.255,.255,.213,0xff8830,12)
   for(let j=0;j<3;j++)group(.572*s,.191,.371,[0,0,.343+j*1.047],()=>box(0,0,0,.384,.025,.026,black))
   for(let j=0;j<3;j++)plank(.274,.071-j*.09,.456,.126,.036,.046,snow)
   break
  case 32:
   plank(.614,.201,.166,.442,.354,.311,0x273728)
   for(let j=0;j<3;j++)seam(.462+.104*j,.33,.344,.56+.104*j,.138,.344,.024,b)
   for(let j=0;j<2;j++){
    plank(.282,.186-j*.239,.401,.231,.203,.114,a)
    plank(.282,.236-j*.239,.476,.244,.098,.036,0x22372e)
    plank(.282,.207-j*.239,.503,.059,.06,.033,b)
   }
   break
  case 33:
   for(let j=0;j<5;j++)group((.341+.111*j)*s,.239,.273,[0,0,(-.313+j*.19)*s],()=>{
    ball(0,0,0,.086,.203,.092,j%2?a:b,9,.323,false)
    dagger(0,.061,0,.049,.216,.091,j%2?a:b)
    seam(0,.152,.084,0,-.135,.071,.011,gold)
   })
   tail(a,1.028);star(.272*s,.173,.464,.114,gold,7)
   break
  case 34:
   for(let j=0;j<4;j++){
    const x=.36+j*.109
    dagger(x,.266,.079,.159,.314-.066*j,.106,b)
    tile([[x-.084,.352],[x+.09,.312],[x+.137,.011],[x-.065,.132]],.275+j*.023,.076,j%2?a:b,.641)
   }
   tail(a,.943)
   break
  case 35:
   rivet(.555,.238,.296,.269,black)
   rivet(.555,.248,.315,.225,b,2)
   for(let j=0;j<4;j++)plank(.555,.244-j*.053,.339,.451,.019+j*.005,.017,a)
   seam(.644,.038,.358,.524,.31,.365,.016,black)
   for(let j=0;j<5;j++)dagger(.524,.31,.396,.151*Math.cos(j*tau/5),.124*Math.sin(j*tau/5),.039,black)
   break
  case 36:
   tile([[.254,.288],[.686,.508],[.93,.236],[.681,.023],[.342,.117]],.198,.277,black)
   for(let j=0;j<4;j++){
    const col=j%2?0xff30df:b
    seam(.354+j*.072,.296+j*.038,.35,.464+j*.086,.159,.358,.014,col,2)
    rivet(.463+j*.086,.159,.364,.027,col,2)
    seam(.151,.187-j*.087,.504,.366,.191-j*.087,.41,.011,col,2)
   }
   break
  case 37:
   ball(.554*s,.228,.027,.323,.234,.319,b,11)
   plank(.574,.236,.315,.313,.201,.052,ink)
   plank(.574,.233,.349,.278,.172,.024,snow)
   seam(.445,.31,.37,.574,.21,.37,.012,a);seam(.7,.31,.37,.574,.21,.37,.012,a)
   rivet(.574,.221,.382,.038,0xff7080)
   for(let j=0;j<3;j++)seam(.192,.12-.083*j,.484,.368,.22-.083*j,.39,.023,b)
   break
  case 38:
   tube(.539*s,.159,.048,.306,.294,a,10)
   tube(.539*s,.258,.048,.313,.104,b,12)
   rivet(.58,.23,.358,.201,b,.84)
   rivet(.58,.23,.389,.155,black)
   rivet(.58,.23,.407,.108,0x74fff3,2)
   for(let j=-1;j<=1;j++)plank(.58,.23+.057*j,.429,.179,.019,.021,a)
   seam(.373,.292,.332,.198,.15,.501,.041,b)
   seam(.198,.15,.501,.258,-.159,.423,.034,b)
   for(let j=0;j<3;j++)rivet(.267,.161-j*.107,.438,.038,chrome)
   break
  }
 }
}
// Construct the garment on the body before the ornaments are put on.
// The shoulder seam, placket, belt and hem carry the two lapels. The
// instrument and jointed arms are still composited above the final coat.
function lining(c,n,t){
 const {base,trim,ink,paper,grid,mirror,grad,metal,gold,fill,line,box,seam,welt,rivet,plate,cloth}=t
 c.save()
 const court=[1,3,4,7,9,17,18,22,25,26,27,28,33].includes(n)
 const armor=[6,10,11,12,29,30,32,34,36,38].includes(n)
 const color=armor?'#14243a':court?'#242032':'#18172a'
 const under=grad(-31,13,30,20,'#080b17',color,armor?'#50607a':court?'#48384a':'#35344c',color,ink)
 const body='M-25 4L-40 16L-35 39L-30 55L-33 88L-24 97Q0 102 24 97L33 88L30 55L35 39L40 16L25 4L13 1Q0 19 -13 1Z'
 plate(body,under);cloth(body,'#070b142e')
 const sleeve=armor?'M22 5L44 8L55 20L57 38L51 47L40 45L34 32Z':
  court?'M21 5L45 9Q56 14 58 37L53 52L41 46L34 28Z':'M18 4L47 10Q60 18 55 45L49 52L36 45L30 21Z'
 mirror(()=>{
  const fabric=grad(26,12,57,24,ink,base,base,ink)
  plate(sleeve,fabric)
  fill('M41 24L54 17L48 29L56 26L54 35L45 39L43 34L50 28L39 35Z','#05082563')
  line('M47 12Q54 17 55 27M47 36L54 33','#fffeef91',1.3)
  seam('M41 41Q51 42 55 38',armor?metal:trim,1)
  if(armor){
   plate('M14 12L24 20L15 42L0 50L1 27Z',under)
   line('M2 45L13 39L22 20',trim,1.3)
   for(let j=0;j<4;j++){
    const y=52+j*9
    fill('M1 '+y+'l15 -6v7l-15 6Z',color)
    line('M2 '+y+'l13 -5',metal,1)
   }
  }else if(court){
   fill('M0 13L11 4L20 17L5 54L0 65Z',grad(1,15,17,22,'#fbf7de','#e5c5aa','#806573'))
   plate('M0 13L10 3L16 12L8 24Z',paper)
   line('M4 29L9 48','#9d8471',.8)
   line('M14 35L10 66L13 84',trim,1.6)
  }else{
   line('M0 15L12 21L18 12',base,4)
   seam('M2 17L13 23',paper)
   for(let j=0;j<3;j++)fill('M1 '+(55+11*j)+'l14 -7L8 '+(55+11*j)+'l8 3Z','#a5a6c142')
  }
  if(grid){box(4,24,5,12,trim);box(9,27,4,12,ink)}
 })
 // Distinct types of fastening, so a tailored suit cannot read as a
 // zipper vest and the plated outfits have their own load-bearing spine.
 if(court){
  if([3,7,17,22,26].includes(n)){
   mirror(()=>{plate('M0 13L11 8L10 21Z',base);line('M1 14L7 15',trim,1.1)})
   rivet(0,14,2.6,gold)
  }else{
   plate('M0 12L5 17L3 21L6 43L0 49L-6 43L-3 21L-5 17Z',base)
   line('M-3 22L3 21M-2 39L4 36',trim,1.3)
  }
  for(let j=0;j<3;j++)rivet(0,55+12*j,1.55,gold)
 }else if(armor){
  welt('M0 16V85',metal,2.3)
  for(let j=0;j<3;j++)box(-1,30+18*j,2,7,trim)
 }else{
  welt('M0 18V88',ink,3)
  for(let i=0;i<16;i++)box(i%2?-2:0,23+i*3.85,2.4,1.1,'#d2d7eb')
  plate('M-2 23L1 21L4 29L0 31Z',metal)
 }
 plate('M-19 85Q0 89 19 85V95Q0 101 -19 95Z',color)
 seam('M-17 91Q0 95 17 91',trim)
 if(court||armor){
  plate('M-8 85H8V96H-8Z',court?gold:metal)
  box(-5,88,10,5,ink);box(-2,89,7,2,trim)
 }
 c.restore()
}
function detail(c,n,t){
 const {PI,sin,cos}=Math
 const {base,trim,bw,ink,paper,shade,shine,grid,mirror,place,grad,metal,gold,fill,line,dot,loop,box,seam,welt,rivet,glint,plate}=t
 const foil=bw?paper:gold
 mirror(d=>{
  // Tailored creases and rolled hems follow the long and short cuts.
  const long=[1,3,4,7,9,13,14,15,16,17,18,25,26,28,33,34,36].includes(n)
  if(!grid){
   fill('M39 30Q30 44 24 47L37 45L32 53L48 46L43 57L37 58L33 88L44 100L62 96V31Z','#0b031e35')
   fill('M13 60L18 52L22 62L18 84L31 105L21 115Z','#fff6d116')
   if(long)line('M22 96L35 113L42 106',shine,1.2)
   if(![5,8,10,14,15,16,22,25,29,30,34].includes(n))
    seam('M15 41L15 59L19 88',bw?paper:'#ffeac7d8',.86)
   line('M22 2L39 7L43 12',shine,1.12)
  }
  const vents=(x,y,col)=>{for(let j=0;j<3;j++)welt('M'+x+' '+(y+j*4)+'l8 -2',col,1)}
  switch(n){
  case 1:
   line('M20 1L29 7L19 29M30 59L36 56M32 76L37 74','#fff4c1',1.5)
   seam('M26 45L34 38L37 49',trim)
   rivet(31,16,2.2);rivet(46,22,2.1);glint(37,16)
   for(let i=0;i<3;i++)rivet(25+i*3,64+i*12,1.1,gold);break
  case 2:
   seam('M21 0L18 19M18 63L35 49',paper)
   line('M23 34L31 27L29 34L36 31L24 43L27 36Z',ink,1.3)
   welt('M23 77L38 66',metal,1.6);rivet(25,76,2)
   for(let i=0;i<6;i++)line('M'+(18+3*i)+' 100v5',shade,1);break
  case 3:
   fill('M16 6L24 23L15 43L26 22Z','#b89b86')
   seam('M19 4L30 9L22 11L30 19L14 42','#795963')
   plate('M28 39L31 33L34 36L39 34L37 39Z',paper)
   welt('M20 74L37 69',trim,1.6)
   line('M24 84L34 100L38 90',shine,1);break
  case 4:
   welt('M22 7Q32 24 15 29',gold,1.5)
   seam('M18 48L26 53L37 40M20 88L36 81',paper)
   rivet(27,53,1.8,gold)
   for(let i=0;i<4;i++)line('M'+(21+4*i)+' 97v10',shine,.95);break
  case 5:
   for(let j=0;j<4;j++)place(0,22+j*20,0,()=>{
    fill('M20 13Q29 16 43 9L43 15Q27 21 20 15Z','#17396878')
    line('M21 6Q24 2 36 3','#d4fdff',1.45)
    line('M34 8Q37 11 41 10',shine,1)
   })
   plate('M25 57L40 51L40 55L26 63Z',metal);rivet(26,59,2)
   break
  case 6:
   seam('M17 4L30 7L22 14L30 21L17 43','#f3a5a2')
   rivet(18,17,2.2);rivet(25,25,1.8)
   for(let j=0;j<2;j++){
    welt('M22 '+(63+j*15)+'l13 -10',metal,1.8)
    rivet(33,56+j*15,1.7)
   }
   glint(40,9,2.7);break
  case 7:
   seam('M17 1L32 4L25 10L29 17L17 43','#4d5061')
   for(let i=0;i<3;i++)rivet(22,41+i*8,2.3)
   welt('M26 84L38 78',paper,1.4)
   line('M24 108L42 112L37 92',shine,.86);break
  case 8:
   seam('M15 22L17 46M20 87H38')
   rivet(22,47);rivet(36,46)
   line('M30 62L35 58V54M25 67L36 62',shine,1.2);break
  case 9:
   for(let i=0;i<8;i++)dot(21+(i*3)%16,37+i*8,i%3?.68:1.32,paper)
   glint(26,73,4);glint(35,26,4)
   fill('M24 89L36 118L37 105L46 107L37 81Z','#8262f148');break
  case 10:
   for(let i=0;i<3;i++){
    line('M24 '+(52+i*14)+'l18 3',shine,1.4)
    rivet(38,55+i*14,1.6,gold);seam('M28 '+(11+8*i)+'h11',paper)
   }
   glint(19,27);break
  case 11:
   loop(37,17,7,'#73d7ff',1);fill('M32 20L36 13L42 20L38 19L35 23Z','#8af7ff')
   for(let j=0;j<5;j++)line('M16 '+(35+j*5)+'h6','#acd3ea',1.4)
   vents(28,63,trim);rivet(29,89,3,trim);glint(31,11,3.6);break
  case 12:
   for(let j=0;j<6;j++)place(37,16,j*1.047,()=>{
    fill('M1 -6L-4 -12L2 -14L4 -10Z',shine);rivet(0,-17,1.4,metal)
   })
   line('M19 45L33 40M19 59L33 55',paper,1.5)
   for(let i=0;i<3;i++)rivet(23+i*7,99-i*3,1.1,trim);break
  case 13:
   line('M15 0L24 10L28 3M43 5L35 15L45 23M26 51L34 45L24 62',paper,1.65)
   for(let i=0;i<5;i++)line('M'+(33+i*2)+' '+(68+i*3)+'l6 7','#b5eaff',.81)
   glint(35,13,5);break
  case 14:
   line('M26 4Q34 16 43 11M17 27Q24 24 33 30T47 21','#e4ffa9',1)
   loop(27,68,6,'#667819',1)
   fill('M22 65L27 68L32 65L28 73L26 73Z','#471146')
   dot(24,56,1.6,ink);dot(30,56,1.6,ink);glint(34,27,2.6);break
  case 15:
   for(let i=0;i<4;i++){
    line('M'+(20+i*7)+' 9l6 8 -2 -8',shine,1.6)
    line('M'+(20+i*5)+' '+(62+i*6)+'l9 22 -7 -8',shine,1)
   }
   seam('M15 7L19 33L14 57',paper);break
  case 16:
   for(let j=0;j<3;j++){
    const x=17+j*5,y=20+j*30
    line('M'+x+' '+(y+17)+'q14 -23 22 -14',paper,1.4)
    for(let q=0;q<4;q++)dot(x+10+q*3,y-3+(q%3)*2,.96,paper)
   }break
  case 17:
   for(const [x,y] of [[32,14],[44,32],[23,66],[34,91],[23,102]]){
    for(let j=0;j<5;j++)place(x,y,j*1.257,()=>line('M0 -2L-1 -6L2 -8','#dd4374',1))
    dot(x,y,1.85,foil);glint(x-1,y-1,1.6)
   }
   line('M34 39Q43 51 30 62M14 17L26 25',shine,1.7);break
  case 18:
   for(let j=0;j<4;j++)line('M'+(28+j*4)+' '+(19+j*2)+'q1 6 5 1',shade,1)
   for(let j=0;j<3;j++)line('M21 '+(62+j*14)+'q7 -9 14 0','#63e4ff',1.4)
   dot(44,13,1.2,paper);line('M28 39L31 43L34 37',paper,1.1);break
  case 19:
   for(let r of [8,10,14,15])loop(35,26,r,'#f9f0ff73',.8)
   line('M29 37L33 31M40 22L45 16','#f6ffef9f',2)
   rivet(23,71,3.6,metal);seam('M17 98L40 95',ink,1);break
  case 20:
   for(let j=0;j<3;j++)line('M'+(21+j*6)+' '+(47-j%2*10)+'l1 8',shade,1.4)
   loop(31,72,7,'#677294',1.2);glint(35,70,2.7)
   seam('M18 17L24 21L36 6M42 60L42 81',ink,.96);break
  case 21:
   fill('M13 21Q20 31 24 25Q31 20 32 39Q38 53 39 37Q44 27 50 29L47 34L39 35L39 47L33 51L25 34L16 32Z','#a61a5366')
   line('M15 11Q19 0 28 1M37 7Q38 1 42 1M33 38V43',paper,2)
   for(let i=0;i<3;i++)line('M20 '+(61+i*13)+'l15 14','#ffe5aa',1.4)
   break
  case 22:
   for(let j=0;j<3;j++){
    rivet(19,12+20*j,2.75,foil)
    line('M23 '+(15+20*j)+'q5 9 13 4',shine,1.5)
   }
   seam('M23 80L32 88L43 107',paper)
   glint(24,70,3.4);break
  case 23:
  case 24:
   box(15,31,32,4,'#16122f9e');box(17,0,18,3,'#787ac1')
   box(17,4,3,17,'#4a5194')
   box(35,14,7,5,shade);box(30,19,5,6,shade)
   for(let j=0;j<4;j++)box(12,42+j*15,3,9,j%2?trim:paper)
   if(n===23){box(19,60,17,3,'#9e236f');box(28,58,7,4,'#ffaee4')}
   else{box(30,88,10,4,'#187ba2');box(14,67,11,5,'#03a088')}
   break
  case 25:
   loop(34,21,11,foil,1.2);dot(35,19,1,paper)
   for(let i=0;i<3;i++)line('M19 '+(34+i*8)+'l13 8',paper,1.3)
   for(let i=0;i<5;i++)rivet(36+i*1.6,75+i*6,1.3,foil)
   glint(26,81);break
  case 26:
   for(let j=0;j<5;j++)line('M'+(18+j*4)+' '+(58+j*9)+'l10 8 -4 -1',paper,1)
   seam('M17 33Q38 52 45 14','#f6be6f')
   glint(34,41,4.7);glint(42,88,3);break
  case 27:
   fill('M20 5L32 20L54 11L39 14Z',shine);line('M32 2L37 20M26 31L37 37','#fff4bb',1.35)
   loop(42,12,4,'#fdc5ff',.94);glint(40,10)
   for(let j=0;j<3;j++)rivet(38,64+12*j,1.25,foil);break
  case 28:
   fill('M28 0L28 25L37 13ZM47 16L49 31L53 25Z','#64d9f4')
   line('M24 11L28 5L34 13M44 21L49 16L51 25',paper,1.33)
   for(let j=0;j<7;j++)place(30,74,j*PI*2/7,()=>fill('M0 -4L1 -16L4 -10Z',shade))
   glint(29,72,3.9);glint(46,22);break
  case 29:
   fill('M20 17L26 25L36 27L41 24L44 9L46 23L39 27L35 32L27 30L23 24Z','#9b819064')
   line('M20 17L24 12L30 14M36 14L43 12L46 18',ink,1.4)
   for(let j=0;j<5;j++){
    line('M20 '+(46+j*10)+'q8 6 17 -4','#b09a97',1.12)
    rivet(15,45+j*10,1.5,metal)
   }break
  case 30:
   fill('M29 31L24 16L30 24L39 21L33 31Z','#ffbc2b')
   for(let j=0;j<5;j++)place(24+j*2,33+j*11,j%2?-.45:.44,()=>{
    line('M-4 -2Q-3 -8 2 -6',paper,1.55);line('M4 2L3 6',shade,1.3)
   })
   rivet(29,90,2.45,gold);break
  case 31:
   seam('M13 8Q20 33 40 46M14 87L40 92',paper)
   fill('M27 19Q32 28 43 24L36 30L28 26Z','#8d320b7f')
   glint(34,14,2.1)
   for(let j=0;j<5;j++)dot(41,48+6*j,1,paper);break
  case 32:
   for(let j=0;j<2;j++)place(28,48+j*32,-.18,()=>{
    seam('M-9 1V9L5 11L10 7V0',paper)
    rivet(1,1,2.5,metal)
    fill('M-6 0L-1 4L5 9L-8 7Z','#ffffff21')
   })
   line('M25 10L31 29L42 25',shine,1.6);break
  case 33:
   for(let i=0;i<5;i++)line('M'+(16+7*i)+' '+(1+i*2)+'l6 20 -5 -6',ink,1.13)
   for(let i=0;i<4;i++)line('M'+(28+2*i)+' '+(58+i*12)+'l3 9',shade,1.24)
   rivet(25,26,3.3,gold);glint(25,25,3);break
  case 34:
   for(let j=0;j<5;j++)place(25+2*j,45+12*j,.12,()=>{
    fill('M-9 -4L-1 0L2 8L-8 3Z','#ef5b26')
    line('M3 8L7 3','#fff383',1.45)
   })
   for(let j=0;j<3;j++)line('M'+(19+j*11)+' 5l8 14','#ffcd75',1.6)
   break
  case 35:
   line('M18 29L26 27L30 32L39 28L49 29','#ef6ec2',1.55)
   for(let j=0;j<4;j++)line('M17 '+(55+j*11)+'l21 3','#ffc8ff72',1.1)
   glint(43,18);glint(28,82);break
  case 36:
   for(let i=0;i<3;i++){
    rivet(21+i*7,6,1.8,metal)
    rivet(38+i*5,30,1.6,trim)
   }
   line('M14 23L25 34L42 37M18 82L35 85',paper,1)
   glint(27,45,3.3);break
  case 37:
   line('M25 24L32 18M45 24L40 17','#cc734d',1.3)
   rivet(35,19,2.55,'#f53c50')
   seam('M18 2L24 8L39 7M20 51L37 48M18 62L37 59',paper)
   for(let j=0;j<3;j++)box(23,72+j*7,3,3,ink)
   welt('M22 95L39 91',metal,1.8);break
  case 38:
   for(let i=0;i<8;i++)rivet(37+12*cos(i*PI*.25),17+12*sin(i*PI*.25),1.3,foil)
   for(let i=0;i<3;i++)place(31,45+i*17,.2,()=>{
    line('M-5 -3L6 -2L8 3','#78dfe3',1.2);rivet(6,2,1.3,gold)
   })
   line('M20 44Q21 52 26 58',paper,1.1)
   glint(35,11,3.6);break
  }
 })
}
return {items,draw,model,detail,lining}
})()
