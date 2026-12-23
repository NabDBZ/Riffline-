// Each performer has a distinct instrument response. Draw the two passes on
// either side of the figure, on a transparent 320 x 400 stage. No shared clock.
window.Signatures=(()=>{
'use strict'
const {sin,cos,PI,floor,abs,min,max}=Math,T=PI*2,fract=x=>x-floor(x)
const ink='#180f24',gold='#ffbc37',silk='#fff5cf',ice='#99fbff',pink='#ff4186'
const masks=[
 ['..yy.....yy..','..yy.yy..yy..','...yyyyyyy...','...wooooww...','...yyyyyy....','....yyy......'], // crown
 ['...rrrrrr....','..rooooorr...','.royyyyyyor..','.royywwyyor..','.royywwyyor..','..rooooorr...','...rrrrrr....'], // coin
 ['.gg.....gg.','gwwg...gwwg','gwwgggggwwg','ggggggggggg','.gdddddddg.','..ggggggg..'], // frog
 ['...p...p...','...w...w...','..ppp.ppp..','..pyp.ppp..','...p...p...'], // charge
 ['...ww.....','..wbww....','.wbbwww...','wbbbbbww..','dwwwwwdd..','.dddddd...'], // mountain
 ['....y....','....y....','...yyy...','yywwwwwyy','...yyy...','....y....','....y....'], // glint
 ['...ooo...','..oyyyo..','.oyywyyo.','.oyywyyo.','.oyywyyo.','..oyyyo..','...ooo...']
]
const pixels={w:silk,g:'#7aee50',d:ink,y:'#ffe142',o:'#eb712a',r:'#b11c48',p:pink,b:'#7295ff'}
function draw(g,id,state){
 if(!state||!state.level||id<0||id>=46)return
 const {time:t=0,beat:b=0,hold=false,side='back'}=state
 const f=side==='front',hot=state.level>1,h=min(1,max(0,state.hit||0))
 const pulse=(.5+.5*cos(T*b))**4,r=min(1,(state.combo||0)/70)
 const drive=(hot?.92:.72)*min(1,.55+.44*h+.24*pulse+.23*r+(hold?.3:0))
 const power=.32*(hot?1:.77)+.38*h+.12*pulse+.21*r+(hold?.23:0)
 const loop=(n,cb)=>{for(let i=0;i<n;i++)cb(i)}
 const pair=cb=>{cb(-1);cb(1)}
 g.save()
 try{
 const alpha=g.globalAlpha
 function style(c,a=1,w=0){
  g.globalAlpha=alpha*min(1,max(0,a*drive))
  if(w){g.lineWidth=w;g.strokeStyle=c;g.stroke()}else{g.fillStyle=c;g.fill()}
 }
 function box(x,y,w,z,c,a=1){
  g.globalAlpha=alpha*min(1,max(0,a*drive));g.fillStyle=c;g.fillRect(x,y,w,z)
 }
 function path(c,a,w,...p){
  g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1])
  if(!w)g.closePath()
  style(c,a,w)
 }
 function oval(x,y,w,z,c,a=1,l=0,angle=0,start=0,end=T){
  g.beginPath();g.ellipse(x,y,abs(w),abs(z),angle,start,end);style(c,a,l)
 }
 function local(x,y,angle,cb){
  g.save();g.translate(x,y);if(angle)g.rotate(angle)
  cb();g.restore()
 }
 function gleam(x,y,q,c,a=1){
  path(c,a,0,x,y-1.7*q,x+.24*q,y-.2*q,x+q,y,x+.24*q,y+.22*q,x,y+q*1.7,x-.24*q,y+.22*q,x-q,y,x-.24*q,y-.24*q)
 }
 function pixel(i,x,y,s,a=1){
  const rows=masks[i];x=floor(x/s-rows[0].length/2)*s;y=floor(y/s-rows.length/2)*s
  for(let j=0;j<rows.length;j++)for(let k=0;k<rows[j].length;k++){
   const color=pixels[rows[j][k]];if(color)box(x+k*s,y+j*s,s,s,color,a)
  }
 }
 function petal(x,y,u,w,z,c,a=1){
  local(x,y,u,()=>{
   g.beginPath();g.moveTo(0,0);g.bezierCurveTo(-w,-.39*z,-w,-.7*z,0,-z)
   g.bezierCurveTo(w,-.73*z,w,-.38*z,0,0);style(c,a)
  })
 }
 function ray(x,y,q,R,u,c,a,w){
  path(c,a,w,x+cos(u)*q,y+sin(u)*q,x+cos(u)*R,y+sin(u)*R)
 }
 const left=i=>i%2?1:-1
 g.lineCap='round';g.lineJoin='round'
 switch(+id){
 case 42: { // Pogo · express mail and spools
  if(!f){
   loop(2,j=>{
    g.beginPath()
    loop(72,i=>{
     const q=i/71,x=34+252*q,y=192+86*sin(q*T+t*1.8+j*.19)
     g.lineTo(x,y)
    })
    style(j?ice:'#1b3051',1,j?2:6)
   })
   loop(hot?7:4,i=>{
    const v=fract(t*.24+.3*i),d=left(i)
    local(160+d*(73+45*sin(v*PI)),363-v*329,d*.4*cos(6*v),()=>{
     box(-12,-8,24,16,i%2?silk:gold,1.5)
     path(ink,1,2,-11,-7,0,2,11,-7)
     gleam(11,-9,4+h*6,silk)
    })
   })
  }else pair(d=>oval(160+d*93,344-12*h,42+6*h,6+4*h,ice,.95,2,0,0,PI))
  break
 }
 case 43: { // Vigie · rotating lenses
  if(!f){
   const a=t*.8
   pair(d=>local(160,142,a+(d>0?PI:0),()=>{
    path(ice,.45,0,0,0,193,-29,190,27)
    ray(0,0,54,171,0,silk,.9,1)
   }))
   loop(3,i=>{const q=fract(b*.37+i/3);oval(160,138,69+82*q,69+82*q,ice,1-q,2)})
  }else loop(24,i=>ray(160,188,133,135+(i%3?2:10),i*T/24-.3*t,gold,.6,2))
  break
 }
 case 44: { // Nacre · pearls in a diving current
  loop(f?6:18,i=>{
   const q=fract(t*(.12+i%5*.017)+i*.343),a=i*1.8+t*1.9,x=160+left(i)*((f?101:77)+18*cos(a)),y=369-q*347
   const s=(4+i%8)*(hold?1.27:1)
   oval(x,y,s,s,ice,sin(q*PI),1.3);oval(x-s*.38,y-s*.38,s*.25,s*.22,silk,1.35)
   if(i%5===2)gleam(x+s,y-6,2+6*h,gold)
  })
  break
 }
 case 45: { // Bitume · bouncing pixel equalizer
  if(!f)pair(d=>loop(5,k=>{
   const n=3+floor((8+5*power)*(.52+.46*sin(b*3+k)))
   loop(n,j=>box(160+d*(89+10*k)-4,310-j*9,8,7,j>=11?pink:j>=8?gold:ice,.86))
  }))
  else pair(d=>{const x=160+d*112,y=floor(27-6*h+3*cos(t*3))*5;box(x-5,y,10,10,gold);box(x,y-29,5,30,gold);box(x,y-29,16,6,gold);box(x+11,y-24,5,6,gold)})
  break
 }
 case 0: { // Anubis · rotating solar disc and twin ankh pendants
  if(!f){
   oval(160,127,103,103,gold,.23)
   for(const q of [99,104,120])oval(160,127,q,q,gold,.89,q===104?2.8:1)
   loop(36,i=>ray(160,127,108,116+(i%3?0:10+power*8),i*T/36+t*.14,i%3?gold:ice,.95,i%3?2:4))
  }else pair(d=>{
   local(160+d*124,180+22*cos(1.44*t+d),.16*cos(t*2+d),()=>{
    oval(0,-9,5,8,ice,1.5,2.7);path(gold,1.5,3,0,-1,0,18);path(gold,1.5,3,-9,1,9,1)
   })
  })
  break
 }
 case 1: { // Tube cathodique · RGB scan and oscilloscope
  if(!f)loop(16,i=>{
   let x=24+fract(i*.43+.47*t)*50,y=64+i*18
   pair(d=>box(d<0?x:263-x/2,y,32+cos(i*8+t*5)*16,2,i%3?ice:'#f64683',.62))
  })
  else pair(d=>loop(11,i=>{
   const q=sin(i*1.31+t*8+d)*(.45+.6*cos(i*.6))
   box(160+d*124-3,107+i*8,5+q*(9+10*power),5,i%4?ice:'#adff57',1.4)
  }))
  break
 }
 case 2: { // Bathysphère · expanding air pockets and sonar bearings
  if(!f){
   loop(3,i=>{let q=fract(t*.31+i/3);oval(160,190,83+69*q,83+69*q,ice,1-q,1.6)})
  }else loop(hot?12:8,i=>{
   const q=fract(.19*t+i*.618),x=160+left(i)*(124+sin(q*11+i)*13),y=365-322*q,z=2+(3+i%6)*q
   oval(x,y,z,z,'#66cffe',.37);oval(x,y,z,z,ice,1.5,1.1);oval(x-z*.38,y-z*.44,z*.23,z*.16,'#ffffff',1.6)
  })
  break
 }
 case 3: { // Rouge démon · barbed tails coil around both amplifiers
  pair(d=>{
   const x=160+d*(126+12*sin(3*t+d)),y=203-55*power+21*sin(t*2+d)
   if(!f){
    for(let i=0;i<2;i++){
     g.beginPath();g.moveTo(160,353);g.bezierCurveTo(160+d*188,373,160+d*54,230,x,y)
     style(i?gold:'#da1648',1.2,i?2:9)
    }
   }else local(x,y,d*.36,()=>{
    path('#ff261f',1.5,0,-14,6,0,-25,14,6,0,0);path(gold,1.5,0,-6,0,0,-14,6,0)
   })
  })
  break
 }
 case 4: { // Lune de miel · honeycomb cells and bobbing worker bees
  if(!f)pair(d=>loop(9,i=>{
   const x=160+d*(92+(i%2)*24),y=90+i*17
   g.beginPath();loop(6,j=>g.lineTo(x+16*sin(j*T/6),y+16*cos(j*T/6)));g.closePath()
   style(gold,.6+.38*cos(t*5+i),2)
  }))
  else pair(d=>local(160+d*(123+15*sin(t*3)),167+71*sin(t*2.6+d),d*.4,()=>{
   pair(k=>oval(k*4,-7,4,5+3*sin(25*t),silk,1.6,0,k*.72))
   oval(0,0,11,7,ink,1.9);oval(0,0,8,6,gold,1.9);box(-3,-6,3,12,ink,1.9);oval(-d*6,0,3,3,ink,2)
  }))
  break
 }
 case 5: { // Lapin supersonique · nested sonic booms
  if(!f)pair(d=>loop(4,i=>{
   const q=fract(t*.8+i*.25)
   local(160+d*(45+95*q),112,-d*.17,()=>{
    path(i%2?pink:ice,1-q*.83,5-i*.66,-25*d,-52,10*d,0,-25*d,52)
   })
  }))
  else pair(d=>loop(3,i=>box(160+d*127,234+i*13+13*sin(t*4),-d*(24-i*5),3,i===1?ice:pink,1.35)))
  break
 }
 case 6: { // Midas · mirror fragments swept by a moving light
  if(!f)loop(26,i=>{
   const a=i*T/26+t*.18,x=160+118*cos(a),y=170+136*sin(a)
   local(x,y,a,()=>box(-6,-5,13+5*power,10,i%2?gold:silk,.68+.53*cos(a*4-t*5)))
  })
  else loop(6,i=>{
   const q=.5+.5*sin(t*3+i*37)
   gleam(160+left(i)*(95+37*q),73+46*i,2+11*q*power,silk,1.64)
  })
  break
 }
 case 7: { // Mecha zéro · range finder and rotating satellite reticles
  if(!f){
   pair(d=>pair(k=>{
    const x=160+127*d,y=199+132*k
    path(ice,.93,3,x-d*32,y,x,y,x,y-k*39)
   }))
   box(30,89+216*fract(.45*t),259,3,ice,.78)
  }else pair(d=>{
   const x=160+d*120,y=165+54*sin(t*1.9+d)
   loop(4,i=>{let q=t*d+i*PI*.5;oval(x,y,17,17,ice,1.38,2,0,q,q+1.06)})
   box(x-3,y-3,6,6,'#ff503c',1.64)
  })
  break
 }
 case 8: { // Grand Arpège · orbiting staff with arpeggiated notes
  if(!f)loop(5,i=>oval(160,180,145,42+5*i,'#cda2ff',.7,1.25,-.36))
  else loop(4,i=>{
   const d=left(i),q=t*1.6+i*2.5,x=160+d*(111+18*cos(q)),y=187-48*d+34*sin(q)
   oval(x,y,7,5,ice,1.6,0,-.42);path(ice,1.6,2.6,x+5,y,x+5,y-21,x+12,y-16)
  })
  break
 }
 case 9: { // Renard laqué · suspended paper charms
  pair(d=>{
   const x=160+118*d,y=132+31*sin(t*1.9+d)
   if(!f){path(gold,1,1.8,160,62,x,85,x,y);oval(x,85,4,4,gold,1.3)}
   else local(x,y,.34*sin(t*3+d),()=>{
    box(-10,-5,20,44,ink,1.3);box(-9,-4,18,41,silk,1.7);box(-8,-3,16,5,'#fa433c',1.7)
    path('#d22333',1.8,2,-4,8,4,8,-3,16,4,16,0,24);oval(0,31,3,3,'#d1232d',1.6)
   })
  })
  break
 }
 case 10: { // Dragon de jade · faceted scales gliding in a spiral
  loop(18,i=>{
   const a=t*.85+i*T/18
   if((sin(a)>0)!==f)return
   const x=160+128*cos(a),y=282+82*sin(a)-.46*(x-160)
   if(f&&abs(x-160)<87)return
   local(x,y,a,()=>{
    path('#26c88a',1.4,0,-13,-1,0,-11,12,0,0,6);path('#ceff8c',1.52,0,-13,-1,0,-11,0,6)
   })
  })
  break
 }
 case 11: { // Phénix impérial · wing of fire, separated feather tips
  if(!f)pair(d=>loop(8,i=>{
   const a=d*(.56+.174*i+.13*sin(t*3+i*.2))
   petal(160+d*59,186+i*6,a,16,89+24*power-i*4,i%2?gold:'#ed4316',1.02)
   petal(160+d*59,186+i*6,a,7,76+10*power-i*4,silk,.97)
  }))
  else loop(8,i=>{
   const q=fract(.45*t+i*.37)
   petal(160+left(i)*(108+22*sin(q*4)),340-268*q,q*3-1.5,5,12+13*h,i%2?gold:'#ff6735',1-q*.83)
  })
  break
 }
 case 12: { // Vitesse lumière · tachometer and checkered finish
  if(!f)loop(33,i=>ray(160,187,115,124+(i%4?0:13),2.44+i*.142,i<15+power*16?gold:silk,1,i%4?2:5))
  else pair(d=>local(160+d*123,269+10*cos(t*4),-.26,()=>loop(12,i=>{
   box((i%3-1)*8,floor(i/3)*8,8,8,(i+floor(t*4))%2?ink:silk,1.35)
  })))
  break
 }
 case 13: { // Sabre écarlate · lacquered sun and a diagonal sword trail
  if(!f){
   oval(160,142,112,112,'#d51e42',.87)
   loop(4,i=>oval(160,142,114,114,silk,.87,2,0,i*PI*.5+t*.24,i*PI*.5+1+t*.24))
   path(silk,.36+.61*h,0,12,319,219,96,304,42,113,254)
  }else loop(8,i=>{
   const q=fract(i*.618+t*.17)
   petal(160+left(i)*(113+21*sin(q*9+i)),28+321*q,q*7+i,7,15,i%3?'#ff4c63':'#ffc5c0',1.54)
  })
  break
 }
 case 14: { // Méduse · translucent bells with independent tentacles
  pair(d=>{
   const x=160+123*d,y=138+63*sin(t*1.44+d)
   if(!f)loop(4,i=>{
    const q=13*sin(4*t+i),a=x+i*6-9
    g.beginPath();g.moveTo(a,y+3);g.bezierCurveTo(a+q,y+30,a-q,y+61,a+q,y+88);style(i%2?ice:'#b887ff',1.3,2)
   })
   else{
    oval(x,y+4,18,17+4*pulse,'#9875ff',1.21,0,0,PI,T);oval(x,y+4,18,5,ice,1.32)
    oval(x-5,y-6,4,3,silk,1.5)
   }
  })
  break
 }
 case 15: { // Givre · rotating, sixfold ice crystals
  loop(f?4:3,i=>{
   const q=fract(t*.105+i*.33),a=i+t*.43,z=f?10+3*power:34
   const x=160+left(i)*(f?120+12*sin(q*6):82),y=36+q*295
   loop(6,k=>{
    const v=a+k*PI/3
    ray(x,y,0,z,v,ice,1.35,f?1.5:2)
    pair(d=>ray(x+cos(v)*z*.56,y+sin(v)*z*.56,0,z*.45,v+.78*d,'#e5fcff',1.2,1.2))
   })
  })
  break
 }
 case 16: { // Velours acide · melting candy hearts
  if(!f)loop(12,i=>{
   const x=160+left(i)*(78+(i*29)%55),y=131+i%4*29,z=24+35*sin(t*2+i)+42*power
   box(x-5,y,10,z,pink,.72);oval(x,y+z,5,7,pink,.78)
  })
  else pair(d=>local(160+117*d,145+52*d+18*sin(t*2+d),d*.24,()=>{
   g.beginPath();g.moveTo(0,18);g.bezierCurveTo(-34,-7,-8,-22,0,-8);g.bezierCurveTo(8,-22,34,-7,0,18)
   style(pink,1.62);style(ink,1.6,2);oval(-6,-6,3,2,silk,1.6)
  }))
  break
 }
 case 17: { // Archonte · broken halo and black quills
  if(!f){
   loop(2,i=>oval(160,78,112+i*8,29+i*7,gold,1.43,2+i,-.17+.062*sin(2*t)))
   loop(16,i=>ray(160,162,100,121+i%3*6,3.25+i*.19,gold,1.1,1.7))
  }else loop(5,i=>{
   const q=fract(t*.17+i*.23),x=160+left(i)*(115+14*sin(q*10+i)),y=32+306*q
   local(x,y,q*6+i,()=>{petal(0,12,.18,8,34,ink,1.64);path(gold,1.4,1,0,14,4,-14)})
  })
  break
 }
 case 18: { // Radio Joe · bouncing AM dial and Morse waves
  if(!f)pair(d=>loop(3,i=>{
   const q=fract(t*.85+i/3),a=d===1?0:PI
   oval(160,118,77+69*q,97+61*q,silk,1.46*(1-q),4,0,a-.66,a+.66)
  }))
  else pair(d=>local(160+d*116,224+11*cos(t*5+d),.33*d,()=>{
   oval(0,0,17,17,ink,2);oval(0,0,14,14,gold,1.5)
   ray(0,0,2,13,-1.72+.59*cos(t*6)+.72*power,ink,1.84,4)
  }))
  break
 }
 case 19: { // Don Épine · desert sunset, rolling tumbleweeds
  if(!f){
   oval(160,183,127,127,'#ff9e3b',.74)
   loop(8,i=>box(31+i*i*.86,167+17*i,258-i*i*1.72,2+i*.81,'#dd4a2c',.89))
  }else pair(d=>local(160+124*d,330-abs(sin(t*3+d))*27,d*t*4,()=>{
   loop(3,i=>oval(0,0,15+3*power,5+i,'#d88a2a',1.64,2.8,i*1.04))
   path(silk,1.28,1.48,-13,-7,12,7,-6,14,4,-14)
  }))
  break
 }
 case 20: { // Capitaine Huit · pitching helm and cresting waves
  if(!f)local(160,173,.49*sin(1.53*t),()=>{
   for(const s of [14,8])oval(0,0,117,117,s===14?ink:gold,1.43,s)
   loop(12,i=>{
    const a=i*T/12
    ray(0,0,41,135,a,'#bd7137',1.24,7)
    oval(cos(a)*135,sin(a)*135,5,5,gold,1.4)
   })
  })
  else pair(d=>loop(3,i=>{
   const x=160+d*(106+i*13),y=320+9*cos(t*4+i)
   oval(x,y,13,12,'#42b7ec',1.5,0,0,PI,T)
   oval(x,y-3,13,12,silk,1.55,3,0,PI,T)
  }))
  break
 }
 case 21: { // Bémol · crescent moon and free-floating ghost sprites
  if(!f)local(138,160,-.36+.08*sin(t),()=>{
   g.beginPath();g.moveTo(0,-112);g.bezierCurveTo(-168,-116,-157,155,37,120)
   g.bezierCurveTo(-85,105,-100,-72,0,-112);style(gold,1.41);style(ink,1.43,3)
  })
  else pair(d=>local(160+d*122,184+65*sin(t*2+d),.32*cos(t*2+d),()=>{
   g.beginPath();g.arc(0,0,12,PI,T);g.lineTo(12,15);g.lineTo(6,9)
   g.lineTo(0,14);g.lineTo(-6,10);g.lineTo(-14,17);g.closePath()
   style(silk,1.65);style(ink,1.63,2)
   pair(k=>oval(k*4-2*d,-1,2,4,ink,1.82))
  }))
  break
 }
 case 22: { // Pièce bonus · arcade paddles and pinball bumper
  if(!f){
   const q=abs(fract(.56*t)*2-1)
   pair(d=>{box(160+132*d,110+108*q,7,54,gold,1.53);box(160+128*d,114+108*q,3,46,silk,1.4)})
   box(34+252*q,116+165*abs(cos(t*3)),9,9,ice,1.48)
  }else pair(d=>{
   const x=160+121*d,y=220-82*abs(cos(2.4*t+d))
   oval(x,y,4+10*abs(sin(t*5)),16,ink,1.6)
   oval(x,y,3+9*abs(sin(t*5)),14,gold,1.6);box(x-1,y-8,3,16,silk,1.62)
  })
  break
 }
 case 23: { // Miss Morille · rippling cabaret skirt with dotted caps
  if(!f)loop(14,i=>{
   const u=i*T/14+.3*sin(t)
   petal(160,182,u,31,136+8*pulse,i%2?'#ff693e':silk,.81)
  })
  else pair(d=>local(160+121*d,320+4*sin(4*t+d),d*.18*sin(4*t),()=>{
   const y=-13-6*power
   box(-6,y,12,28,silk,1.7)
   oval(0,y,19,15,'#ff463b',1.54,0,0,PI,T);oval(0,y,19,4,'#ffc689',1.23)
   loop(3,i=>oval(i*10-10,y-6-(i%2)*5,3,3,silk,1.84))
  }))
  break
 }
 case 24: { // Requin punk · dorsal fins cutting a pop-art flood
  if(!f)loop(5,i=>{
   const y=267+19*i
   g.beginPath();g.moveTo(12,y)
   loop(26,j=>g.lineTo(12+j*12,y+6*sin(j+t*6)))
   g.lineTo(312,y+22);g.lineTo(12,y+22);g.closePath();style(i%2?'#268fff':ice,.98)
  })
  else pair(d=>local(160+120*d+9*cos(t*4),311+7*sin(t*5+d),0,()=>{
   path(ink,1.75,0,-22,1,16*d,-31,12*d,-16,22,1)
   path('#43bff3',1.62,0,-15,-2,12*d,-23,8*d,-13,16,-2)
   path(silk,1.8,3,-21,3,-11,-2,-1,2,13,-3,19,2)
  }))
  break
 }
 case 25: { // Haute tension · two-colour zigzag discharge
  pair(d=>local(160+d*(f?118:92),130+12*sin(t*5+d),d*.16,()=>{
   const k=12*cos(t*9+d)
   if(!f)loop(9,i=>ray(0,14,22,38+38*power,i*T/9,gold,1.18,4))
   else{
    const p=[2,-46,23,-47,k+3,-2,k+22,-4,-16,72,k-2,11,k-17,13]
    path(gold,1.77,0,...p);path(ink,1.8,3,...p,2,-46)
    path(silk,1.6,2,11,-42,k-8,6,k+11,4,-10,45)
   }
  }))
  break
 }
 case 26: { // Racine · flowering climbing vines
  pair(d=>{
   const X=u=>160+d*(114+20*sin(u*8+t*1.52))
   if(!f){
    g.beginPath();loop(23,i=>g.lineTo(X(i/22),341-i*11));style('#74bb40',1.42,6)
    loop(8,i=>petal(X(i/7),341-i*34,d*left(i)*.97,12,26,'#adef44',1.2))
   }else local(X(1),100,t*.38*d,()=>{
    loop(6,i=>petal(0,0,i*PI/3,10,15+5*power,'#ff613f',1.76))
    oval(0,0,6,6,gold,1.73)
   })
  })
  break
 }
 case 27: { // Vide sidéral · a planet with occluding rings and a moon
  if(!f){
   oval(160,172,127,127,'#2f1872',.87)
   loop(3,i=>oval(160,172,149-i*5,57+i*6,i%2?pink:ice,1.04,2,-.48))
   loop(15,i=>gleam(160+116*cos(i*3),172+94*sin(i*7),2+2*sin(t*3+i),silk,1.43))
  }else{
   const x=43+10*sin(t),y=155+21*cos(t*.98)
   oval(x,y,15,15,'#c16dff',1.72);oval(x,y,23,6,gold,1.71,3,-.52,0,PI)
   oval(279,223+31*sin(t*1.8),7,7,ice,1.7)
  }
  break
 }
 case 28: { // La Mort rouge · thorny crimson roses and a revolving lasso
  if(!f)loop(2,i=>oval(160,193,127+i*5,135-i*10,gold,.87,2,t*.76+i*.42))
  else pair(d=>local(160+d*118,178+d*66+17*sin(t*2+d),.48*sin(t+d),()=>{
   petal(0,9,2.2,9,30,'#82a136',1.6);petal(0,8,-2.41,9,24,'#82a136',1.6)
   loop(5,i=>petal(0,0,i*T/5,14,18+power*4,i%2?'#ff4340':'#d81742',1.61))
   oval(0,0,9,9,ink,1.5,2,0,0,5);oval(0,0,5,5,ink,1.4,2,0,2,6)
  }))
  break
 }
 case 29: { // El Trueno · comic impact rosettes and wrestling ropes
  if(!f)loop(3,i=>{
   const y=231+i*47
   path(ink,1.52,8,23,y,160,y+14*sin(t*4+i),297,y)
   path(i%2?gold:pink,1.47,4,23,y,160,y+14*sin(t*4+i),297,y)
  })
  else pair(d=>local(160+d*119,164+d*35,-.41*d,()=>{
   g.beginPath();loop(18,i=>{
    const z=i%2?10+power*3:19+power*9
    g.lineTo(z*sin(i*PI/9),z*cos(i*PI/9))
   });g.closePath();style(gold,1.67);style(ink,1.54,2)
   box(-3,-11,6,13,ink,1.89);box(-2,5,4,4,ink,1.83)
  }))
  break
 }
 case 30: { // Sire Croâ · pixel lilies and jumping squires
  pair(d=>{
   const x=160+112*d,y=352
   if(!f){
    box(x-25,y,53,8,'#126248',1.54);box(x-20,y-4,44,9,'#86fa5e',1.53)
    box(x-12,y-6,14,4,'#e0ff9b',1.73)
   }else{
    const step=floor(10*fract(t*.58+(d+1)*.25)),j=step*(10-step)
    pixel(2,x,y-14-j*2,3,1.73);pixel(0,x,y-36-j*2,2,1.75)
   }
  })
  break
 }
 case 31: { // Turbo Rose · pixel exhaust and twin charge indicators
  pair(d=>{
   const x=160+114*d
   if(!f)loop(6,i=>{
    let q=floor(fract(t*1.25+i*.16)*16)
    box(x+i*d*5,117+q*13,4,8+16*power,i%2?pink:ice,1.4-q/15)
   })
   else{
    pixel(3,x,196+floor(4*cos(t*5))*3,3,1.79)
    loop(5,i=>box(x-13,225+i*7,26,4,5-i<=1+5*power?ice:'#591055',1.48))
   }
  })
  break
 }
 case 32: { // Croco flip · grinding checkerboard half-pipe and loose wheels
  pair(d=>{
   if(!f)loop(12,i=>{
    let x=160+d*(30+i*10),y=355-3*floor(i*i*.18)
    box(x,y,10,10,(i+floor(t*9))%2?ink:silk,1.57);box(x,y-3,10,3,gold,1.37)
   })
   else pixel(1,160+124*d,304-floor(abs(sin(t*3+d))*18)*4,3,1.72)
  })
  break
 }
 case 33: { // Minuit moins une · ticking clock and eight-bit stars
  if(!f){
   loop(12,i=>box(157+floor(40*cos(i*T/12))*3,172+floor(40*sin(i*T/12))*3,8,8,gold,1.6))
   ray(160,175,0,108,floor(t*3)*T/60,gold,1.46,4)
  }else loop(4,i=>pixel(5,160+left(i)*123,88+i*62,(i+floor(t*3))%3+1,1.73))
  break
 }
 case 34: { // Tigre blanc · snow peaks and pixel claw marks
  if(!f)pair(d=>{
   pixel(4,160+d*93,304,11,1.62);pixel(4,160+d*55,292,17,1.38)
  })
  else pair(d=>loop(3,i=>{
   const q=floor(6*power)
   loop(7+q,j=>box(160+d*(99+i*12+j*2),124+q*5+j*6,4,7,i===1?silk:'#ff6846',1.62))
  }))
  break
 }
 case 36: { // checker tape and manga speed strokes
  if(!f){
   for(let row=0;row<3;row++)local(160,165+row*47,-.39,()=>{
    loop(24,j=>{let x=15*(j-11-fract(b*.66));box(x,0,15,15,(j+row)%2?'#111':'#fff',.82)})
   })
  }else loop(13,i=>{
   const u=fract(t*.83+i*.76),x=160+left(i)*(90+55*u),y=12+fract(i*.37+t*.54)*350
   path(i%3?'#fff':'#101010',.94,1.5+h*1.8,x,y,x-21-u*6,y+10)
  })
  break
 }
 case 37: { // timepiece and rain
  if(!f){
   for(let l of [104,113,126])oval(160,149,l,l,'#fff',.88,l===113?3:1)
   loop(48,i=>ray(160,149,i%4?109:97,113,T*i/48,'#fff',1,i%4?1:3))
   ray(160,149,0,114,t*.89-.3,'#fff',1,2);ray(160,149,0,81,t*.09,'#fff',1.35,4)
  }else loop(24,i=>{
   let x=160+left(i)*(85+fract(i*.419)*72),y=fract(i*.314+t*(.47+i%4*.12))*410
   path('#fff',.89,.9,x,y,x+4,y-20)
  })
  break
 }
 case 38: { // cat claws opening the page
  if(!f)loop(3,i=>local(139+33*i,170,-.68,()=>{
   const length=139+33*pulse+22*h
   path('#fff',1.24,0,0,-length,8,-38,3,10,12,24,-4,length,-7,54,-3,-5,-12,-40)
  }))
  else loop(17,i=>{
   let x=160+left(i)*(94+fract(i*.771)*52),y=fract(t*.19+i*.55)*380
   local(x,y,t+i,()=>{loop(3,j=>ray(0,0,-5,5,PI*j/3,'#fff',1.7,1.3))})
  })
  break
 }
 case 39: { // celestial ink map
  if(!f)loop(2,j=>oval(160,160,140,46,'#fff',.99,1,t*.34+j*1.67))
  let prior
  loop(9,i=>{
   const a=T*i/9+t*.18,x=160+119*cos(a),y=161+144*sin(a)
   if(!f&&prior)path('#fff',.72,1,...prior,x,y)
   if(!f||abs(x-160)>84)gleam(x,y,5+3*cos(t*3+i)+4*h,'#fff',1.47)
   prior=[x,y]
  })
  break
 }
 case 40: { // twin cone frequencies
  if(!f)pair(d=>loop(4,i=>{
   const q=fract(i*.25+b*.34),r=12+64*q
   oval(160+99*d,152,r,r,'#fff',1.6*(1-q),2+3*h)
  }))
  else pair(d=>loop(11,i=>{
   let height=3+(16+35*h)*(.5+.5*sin(i*1.68+t*8)),x=160+d*(90+i*5)
   box(x,290-height,3,height,'#fff',1)
  }))
  break
 }
 case 41: { // calligraphic eclipse and paper slips
  if(!f){
   loop(11,i=>oval(158,142,112+i,108+i,'#fff',.85,1.8,0,2+t*.22+i*.08,7.1+t*.22+i*.03))
   oval(120,88,63,63,'#eee',.7)
  }else loop(9,i=>{
   let x=160+left(i)*(94+39*fract(i*.417))+10*sin(i+t),y=fract(i*.79+t*.25)*390
   local(x,y,sin(i+t)*1.3,()=>{box(-6,-12,12,25,'#fff',1.6);box(-2,-7,4,4,'#111',1.45);box(-1,0,2,8,'#111',1.45)})
  })
  break
 }
 case 35: { // Piège à riffs · treasure spilling along quantized arcs
  if(!f)loop(12,i=>ray(160,239,52,112+31*power,PI+i*PI/11,gold,.84,5))
  else loop(hot?6:4,i=>{
   const q=floor(18*fract(t*.63+i*.41)),x=160+left(i)*(89+3*q),y=309-q*(18-q)*2
   pixel(6,x,y,2+q%2,1.8)
   if(q%3===0)pixel(5,x-12,y-16,1,1.64)
  })
  break
 }
 }
 }finally{g.restore()}
}
return {draw}
})()
