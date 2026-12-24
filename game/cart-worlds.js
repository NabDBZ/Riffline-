// Cartouche • layered pixel stages, 216 scanlines high. No external textures.
window.CartWorlds=(()=>{
'use strict'
const {sin,cos,round,floor,abs,sqrt}=Math
const dark='#22153e',milk='#fff7d8',lime='#d9ff69',pink='#ff5f94',sun='#ffcb40',aqua='#56ffeb'
const worlds=[
 ['Val Pop','Pop Valley','#378ef2','#91f4f4','#71ce49','#28845b','#f5d040','#bd6038','#5b3156'],
 ['Minuit FM','Midnight FM','#281056','#fd7084','#7734c8','#28205f','#43eeff','#8140db','#29164f'],
 ['Récif disco','Disco Reef','#1453b9','#47f5dd','#0ea493','#20468e','#ffd350','#f66e60','#653567'],
 ['Cimes miel','Honey Peaks','#e75665','#ffc36c','#e98a31','#932f66','#ffeb6a','#f04d40','#5b2059'],
 ['Ruines astrales','Astral Ruins','#170e40','#5c4cd4','#544aad','#2a2662','#7dffd9','#4277ab','#281853']
]
function tile(w,h){
 const c=document.createElement('canvas');c.width=w;c.height=h
 const g=c.getContext('2d');g.imageSmoothingEnabled=false
 function r(x,y,u,v,k){g.fillStyle=k;g.fillRect(round(x),round(y),round(u),round(v))}
 function dot(x,y,k){r(x,y,1,1,k)}
 function oval(x,y,w,h,k){
  for(let i=-h;i<=h;i++){const s=round(w*sqrt(1-i*i/(h+.13)**2));r(x-s,y+i,s*2+1,1,k)}
 }
 function path(x,y,a,b,k,t=1){
  const l=Math.max(1,abs(a-x),abs(b-y))
  for(let i=0;i<=l;i++)r(x+(a-x)*i/l,y+(b-y)*i/l,t,t,k)
 }
 function star(x,y,k,size=2){r(x-size,y,2*size+1,1,k);r(x,y-size,1,2*size+1,k);dot(x,y,milk)}
 function spr(x,y,rows,colors,m=1,flip=1){
  for(let j=0;j<rows.length;j++)for(let i=0;i<rows[j].length;i++){
   const ink=colors[rows[j][i]]
   if(ink)r(x+flip*i*m,y+j*m,m,m,ink)
  }
 }
 return {c,g,r,oval,dot,path,star,spr}
}
const mix=(a,b,k)=>'#'+[1,3,5].map(i=>round(parseInt(a.slice(i,i+2),16)*(1-k)+parseInt(b.slice(i,i+2),16)*k).toString(16).padStart(2,'0')).join('')
// The stage, the performer and the two audience layers share one projection.
// All coordinates are in native artwork pixels. The lobby reveals the top 114.
const floorY=60, previewHeight=114, clamp=(v,a,b)=>Math.max(a,Math.min(v,b))
const rng=n=>limit=>floor(((n=n*16807%2147483647)/2147483647)*limit)
const ink='#211338',violet='#462557',cream='#fff4bf',gold='#ffb43e',teal='#30e4cc'
const lights=['#ffec76','#61ffff','#ffdeb7','#ffd877','#a3fff5']
const shades=['#602348','#221141','#5e2059','#59213f','#22144e']
const randPick=(rand,row)=>row[rand(row.length)]
function poly(p,pts,color){
 let y=1000,z=-1
 for(const pt of pts){y=Math.min(y,pt[1]);z=Math.max(z,pt[1])}
 for(let j=Math.ceil(y);j<=z;j++){
  const u=[]
  for(let i=0;i<pts.length;i++){
   const [x1,y1]=pts[i],[x2,y2]=pts[(i+1)%pts.length]
   if((y1<=j)!==(y2<=j))u.push(x1+(x2-x1)*(j-y1)/(y2-y1))
  }
  u.sort((a,b)=>a-b)
  for(let i=1;i<u.length;i+=2)p.r(round(u[i-1]),j,round(u[i])-round(u[i-1])+1,1,color)
 }
}
function grad(p,x,y,w,h,a,b,steps=h){
 for(let i=0;i<h;i++)p.r(x,y+i,w,1,mix(a,b,floor(i*steps/h)/Math.max(steps-1,1)))
}
function puff(p,x,y,scale,c,edge){
 const {r,oval}=p
 for(const [dx,dy,rad] of [[-11,0,4],[-5,-2,6],[0,-5,7],[6,-2,5],[11,0,3]]){
  const u=round(scale*rad),l=x+round(scale*dx),t=y+round(dy*scale)
  oval(l,t+2,u+3,u,edge);oval(l-1,t,u+2,u,c)
 }
 r(x-scale*15,y+1,33*scale,2,c);r(x-scale*13,y+4,27*scale,1,edge)
 r(x+8*scale,y+6,12*scale,1,c)
}
function bloom(p,x,y,k,c=cream){
 p.r(x,y,1,4,'#126951')
 p.r(x-1,y-1,3,3,k);p.r(x-2,y,5,1,k);p.r(x,y-2,1,5,k);p.dot(x,y,c)
}
function bush(p,x,y,rand,hi,mid,deep){
 for(let n=0;n<6;n++){
  const h=2+rand(4),u=x+n*4,v=y+rand(3)
  p.oval(u,v+2,h+1,h,deep);p.oval(u,v,h+1,h,mid);p.oval(u-1,v-1,h,h-1,hi)
  p.r(u-2,v-h+1,2,1,cream);p.r(u-3,v+2,3,1,mid)
 }
}
function balloon(p,x,y,hot,cloth){
 p.path(x-3,y+4,x-1,y+9,violet);p.path(x+3,y+4,x+1,y+9,violet)
 p.oval(x,y,7,7,violet);p.oval(x,y-1,6,6,cloth);p.oval(x,y-1,4,6,hot);p.oval(x-1,y,1,6,cloth)
 p.r(x-2,y+9,5,3,violet);p.r(x-1,y+9,3,2,gold);p.r(x-3,y-5,2,2,milk)
}
function valley(p,L,rand){
 const {r,oval,path,dot}=p
 for(let k=0;k<2;k++){
  for(let x=-14;x<L+10;){
   const w=rand(12)+10,y=rand(13)+(k?35:23)
   const col=randPick(rand,k?['#82da59','#48d588','#37c5ac']:['#94dbde','#c1acfb','#ff9eaa','#78e2d7'])
   const side=mix(col,k?'#058887':'#4554a7',.55)
   for(let j=0;j<46;j++){
    const a=round(w*sqrt(Math.max(0,1-(Math.max(0,w-j)/w)**2)))
    r(x-a-1,y-w+j,2*a+3,1,mix(side,'#284d81',.42))
    r(x-a,y-w+j,2*a+1,1,side)
    r(x-a,y-w+j,round(1.66*a)+1,1,col)
    if(j<w/2)r(x-a,y-w+j,Math.max(1,a),1,mix(col,milk,.5))
   }
   for(let i=0;i<18;i++){
    const u=x+rand(w*1.4)-w*.7,v=y+rand(20)-6
    if(i%5===0)r(u,v,2,2,mix(col,milk,.24));else dot(u,v,side)
   }
   r(x-w*.55,y-w*.55,2,4,milk);r(x-w*.55+2,y-w*.55-2,2,2,milk)
   x+=w+rand(20)+6
  }
 }
 // Distant meadow, spring and a pair of little windmills.
 for(let i=0;i<3;i++){
  for(let x=0;x<L;x++){
   const y=round(41+i*5+4*sin(x*.062+i*3)+2*sin(x*.13))
   r(x,y,1,28,['#49c1af','#56c575','#27997a'][i]);r(x,y,1,2,['#b4f882','#b5f053','#8cdc61'][i])
  }
 }
 for(let k=0;k<3;k++){
  const x=round(L*(k===0?.18:k===1?.81:.64)),y=k===2?38:33
  poly(p,[[x-3,y],[x+3,y],[x+5,y+15],[x-5,y+15]],'#a56b60')
  r(x-3,y,5,13,'#fff0b5');r(x,y+6,2,3,'#564266')
  poly(p,[[x-5,y],[x,y-6],[x+5,y]],'#dc5254')
  for(let s of [-1,1])for(let d of [-1,1]){
   path(x,y,x+s*7,y+d*7,violet);path(x+s*3,y+d*4,x+s*7,y+d*8,milk,2)
  }
  oval(x,y,1,1,gold)
 }
 for(let x=0;x<L;x+=18)bush(p,x,55+rand(7),rand,'#afe453','#3ba755','#0f6364')
 for(let j=0;j<L/2;j++)bloom(p,rand(L),55+rand(13),randPick(rand,[milk,'#ff5c8b',sun]),'#fe8144')
}
function city(p,L,rand){
 const {r,path,dot}=p
 for(let layer=0;layer<3;layer++)for(let x=-2;x<L;){
  const y=13+layer*11+rand(19),w=7+rand(15),k=['#9d477f','#573678','#29215e'][layer]
  r(x,y,w,48,k);r(x+3,y-3,w-6,4,k);r(x+2,y-6,1,7,k);dot(x+2,y-7,pink)
  r(x,y,w,1,'#ff6e88');r(x,y,2,48,layer? '#823591':'#c85f8e')
  for(let v=y+3;v<55;v+=3)for(let j=2;j<w-1;j+=3)if(rand(5)>1)r(x+j,v,2,1,layer?randPick(rand,['#8756cf',aqua,pink,sun]):'#fa9a84')
  if(layer===1&&w>10){r(x+4,y+4,5,15,ink);r(x+5,y+4,3,14,'#d43e88');for(let q=0;q<4;q++)r(x+6,y+5+3*q,2,1,milk)}
  x+=w+1
 }
 const x=round(L*.34)
 for(let s of [-1,1]){
  path(x,10,x+s*8,47,ink,2);path(x,9,x+s*8,47,pink)
  for(let i=0;i<5;i++)path(x+s*i,17+i*5,x-s*(i+1),22+i*5,ink)
 }
 r(x,2,1,12,ink);r(x-5,12,11,5,ink);r(x-4,13,10,1,aqua);p.star(x,2,pink)
 for(let i=0;i<L;i+=27){r(i,47,4,24,ink);path(i,54,i+10,47,ink,2)}
 r(0,46,L,3,ink);r(0,46,L,1,aqua)
}
function palm(p,x,y,s){
 const {r,oval}=p
 for(let j=0;j<45;j++){
  const u=x+s*(j*.48-2*sin(j*.16))
  r(u-3,y+j,7,1,ink);r(u-2,y+j,4,1,j%5?'#96485b':'#552959');r(u-2,y+j,2,1,j%5?'#ee9260':gold)
 }
 for(const [d,h,v] of [[-1,16,12],[1,19,14],[-1,23,3],[1,22,5],[-1,10,-9],[1,13,-8]]){
  for(let i=0;i<h;i++){
   const a=i/h,w=round(sin(a*3.14)*4.5),u=x+i*d,b=y+v*a-9*sin(a*3)
   r(u,b,1,w+3,'#124c65')
   if(i%5!==4){r(u,b,1,w+1,'#078b77');r(u,b-1,1,2,'#36db82');if(i<9)r(u,b-1,1,1,'#e5f87c')}
  }
 }
 for(const i of [-4,0,4]){oval(x+i,y+3-abs(i),3,3,'#50234b');oval(x+i-1,y+2-abs(i),2,2,'#ce6650')}
}
function reef(p,L,rand){
 const {r,oval}=p
 for(let x=0;x<L;x+=33){const y=40+rand(9);oval(x,y,27,10,'#5e77a6');oval(x-3,y+3,22,11,'#287d9d')}
 grad(p,0,39,L,32,'#a9f6db','#047bc1',9)
 for(let i=0;i<163;i++){
  const x=rand(L),y=39+rand(25)
  r(x,y,1+rand(10),1,abs(x-L*.68)<16+(y-39)?cream:randPick(rand,['#1baed2','#71eee3',milk]))
 }
 for(let x=0;x<L;x+=32){
  oval(x,66,18,8,'#2cb797');oval(x-2,67,17,8,'#a3d663')
 }
 for(const s of [-1,1]){
  palm(p,round(L/2+s*L*.38),15,-s)
  palm(p,round(L/2+s*L*.29),28,-s)
 }
}
function hills(p,L,rand){
 const {r,oval,path}=p
 for(let layer=0;layer<3;layer++)for(let x=rand(26);x<L+45;x+=25+rand(36)){
  const h=8+rand(13)+layer*10
  for(let j=0;j<60;j++){
   const w=round(j*1.22),k=round(sin(.68*j)*j*.12-j*.16)
   const edge=round(j*.75)
   r(x-w,h+j,w*2+1,1,j<8?cream:['#ffaf79','#ed655a','#ad3752'][layer])
   r(x+k,h+j,w+1-k,1,j<7?'#ffc9a1':['#e9797c','#aa4051','#73314d'][layer])
   if(j<14)r(x-edge,h+j,round((14-j)/4)+1,1,cream)
  }
 }
 for(let x=0;x<L;x+=4){
  const y=35+rand(16)
  for(let j=0;j<4;j++){
   const u=y+j*5
   for(let i=0;i<6;i++)r(x-round((i+j)*.67),u+i,round((i+j)*.67)*2+1,1,i?['#993450','#651d40','#cc3841'][x%3]:sun)
  }
 }
 for(let x=0;x<L;x+=17)bush(p,x,54+rand(4),rand,'#ffb32c','#da4e32','#9c253e')
 for(const x of [round(L*.24),round(L*.85)])for(let j=0;j<3;j++){
  const y=19+j*9,w=9+2*j
  r(x-5,y,11,11,'#872338')
  for(let l=-3;l<4;l+=3)r(x+l,y+1,2,5,cream)
  for(let k=0;k<6;k++){
   const u=round(w*k/5)
   r(x-u,y+k-6,2*u+1,1,k===5?'#ff8730':'#4a193f')
  }
  for(let d of [-1,1])path(x+w*d,y-1,x+(w+2)*d,y-3,ink)
  if(!j)r(x,8,1,6,ink)
 }
}
function crystal(p,x,y,h,k,l){
 for(let i=-h;i<=h;i++){
  const w=round((h-abs(i))*.54)
  p.r(x-w-1,y+i,2*w+3,1,ink);p.r(x-w,y+i,w*2+1,1,k)
  p.r(x-w,y+i,w,1,l);p.dot(x-w,y+i,cream)
 }
 p.r(x,y-h,1,h+1,milk)
}
function ruins(p,L,rand){
 const {r,oval,path}=p
 for(let i=0;i<13;i++){
  const x=rand(L),y=rand(37)+17,w=4+rand(13)
  for(let j=0;j<w;j++)r(x-w+j,y+j,w*2-j*2,1,j<2?'#9283f5':'#533faa')
  for(let j=0;j<w;j+=4)r(x-w+j,y,1,rand(19)+1,'#50cdff99')
 }
 for(let x=-8;x<L;x+=32){
  const y=rand(22)+20
  r(x,y,10,62,'#1f1852');r(x+1,y,7,51,'#5941aa')
  for(let j=0;j<3;j++)r(x+j*3,y,1,57,'#9386fe')
  for(let i=0;i<4;i++){r(x-i-1,y+i*2,13+i*2,2,'#281a65');r(x-i-1,y+i*2,11+i*2,1,'#7e89fa')}
  for(let i=0;i<10;i++)r(x+rand(11),y+8,1,rand(12)+1,i%2?'#313980':'#41afb9')
  if(y>18)crystal(p,x+4,y-8,5,'#765bff',aqua)
 }
 grad(p,0,52,L,35,'#463cb2','#191542',13)
 for(let i=0;i<134;i++)r(rand(L),53+rand(13),rand(5)+1,1,'#56cfff')
}
function landscape(id,L,rand,sky,mid){
 const {r,oval,star,dot}=sky
 const tones=[['#388aff','#a0fff9'],['#260d60','#fc6d81'],['#216dd8','#fecea5'],['#bc3959','#ffcf5c'],['#141036','#5947be']][id]
 grad(sky,0,0,L,51,...tones,22);r(0,51,L,165,shades[id])
 const x=round(L*[.66,.69,.65,.67,.28][id])
 if(id===4){
  for(let j=0;j<L;j++){
   const h=round(16+sin(j*.039)*5+6*cos(j*.078))
   for(let i=0;i<h;i++)r(j,i,1,1,mix('#432579',j%5?'#2c9caf':'#44f9d5',i/h))
   r(j,h,1,1,'#a5ffe6')
  }
 }
 if(id===1||id===4){
  for(let j=0;j<135;j++)dot(rand(L),rand(48),randPick(rand,[milk,aqua,pink]))
  for(let j=0;j<12;j++)star(rand(L),rand(32),milk,1)
  if(id===1)for(let y=-15;y<=15;y++){const w=round(sqrt(225-y*y));if(y<2||y%4)r(x-w,19+y,w*2+1,1,mix('#fff598','#ff377d',(y+15)/30))}
  else{oval(x,17,14,14,'#8687f3');oval(x,17,13,13,milk);oval(x+5,13,11,11,'#5049b4')}
 }else{
  const y=id===2?24:16
  oval(x,y,14,14,'#ffcf75');oval(x,y,12,12,'#fff29b');oval(x,y,10,10,'#fffdeb')
  for(let j=0;j<9;j++){
   const u=rand(L)
   if(abs(u-x)>17)puff(sky,u,rand(16)+6,.52+rand(60)*.01,id===0?milk:'#ffe2ab',id===0?'#abe8fb':'#fca69b')
  }
 }
 ;[valley,city,reef,hills,ruins][id](mid,L,rand)
}
function speaker(p,x,y,id,s){
 const {r,oval,path,dot}=p
 const [face,trim,glow]=[
  ['#974349','#ffb438','#ffdf75'],['#422073','#c052fe',aqua],['#9d464a','#ff884e','#fff494'],
  ['#82203e','#fa7340','#ffd953'],['#38316e','#786afe','#63f9ff']][id]
 oval(x,y+1,16,3,'#25113777')
 const w=10
 // Recessed baffle, hardwood side and two distinct cones.
 for(let j=1;j<=5;j++)r(x+s*(w+j),y-27-round(j*.6),1,28,j===5?ink:j===2?trim:face)
 for(let i=0;i<4;i++)r(x-w+s*i,y-28-i,2*w+2,1,[ink,trim,face,ink][i])
 r(x-w,y-27,21,28,ink);r(x-w+1,y-26,19,25,face)
 r(x-8,y-25,17,24,trim);r(x-8,y-24,17,23,ink)
 for(const sign of [-1,1]){
  for(const v of [-26,-2]){
   r(x+8*sign-1,y+v,3,2,'#987990');dot(x+sign*8,y+v,cream)
  }
  r(x+6*sign-2,y-22,4,3,face);r(x+6*sign-1,y-22,2,2,ink)
 }
 for(const [v,d] of [[-21,4],[-10,7]]){
  oval(x,y+v,d,d,'#695674');oval(x,y+v+1,d,d-1,ink)
  oval(x,y+v,d-1,d-1,face);oval(x,y+v,d-2,d-2,'#311d44')
  oval(x,y+v,d-3,d-3,ink);oval(x,y+v,2,2,trim)
  r(x-1,y+v-1,2,1,glow);dot(x-1,y+v,cream);r(x-d+1,y+v-2,1,3,trim)
 }
 r(x-7,y-1,14,1,face)
 if(id===0){
  for(let j=-8;j<11;j+=3){const h=2+abs(j%5);r(x+j,y-31,2,h,'#15664f');r(x+j,y-32,1,h,'#84cc3b')}
  r(x-11,y-32,24,1,lime);bloom(p,x-7,y-33,pink);bloom(p,x+6,y-34,milk)
 }else if(id===1){
  for(let j=-8;j<=8;j+=3)r(x+j,y-32-abs(j%4),2,2+abs(j%4),j%2?pink:aqua)
 }else if(id===2){
  r(x-11,y-31,24,1,cream);path(x-11,y-31,x-11,y-17,gold)
 }else if(id===3){
  for(let j=-10;j<=10;j+=4)bloom(p,x+j,y-32,j%3?gold:'#e84322')
 }else crystal(p,x,y-40,7,'#4745b3',aqua)
}
function frameWings(p,W,id,rand){
 const L=W+48,C=L/2,light=lights[id],{oval,r,path,dot}=p
 for(let s of [-1,1]){
  const x=C+s*round(W*.348)
  if(id===0){
   // Flower trees, climbing vines and strings of carnival flags.
   for(let j=0;j<56;j++){
    const u=x+s*round(7*cos(j*.082))
    r(u-4,j+6,10,1,'#532340');r(u-3,j+6,7,1,'#b24d36');r(u-2,j+6,3,1,'#ed9741')
   }
   for(let j=0;j<4;j++)bush(p,x-16+j*6,9+rand(9),rand,'#9eed51','#42ac46','#125754')
   for(let j=0;j<13;j++)bloom(p,x-12+rand(31),6+rand(12),j%2?milk:'#ff7c75',gold)
   for(let i=0;i<7;i++){
    let v=46+rand(14),u=x-10+rand(29)
    oval(u,v,6,6,'#20684e');oval(u-1,v-1,5,5,'#91c936');bloom(p,u,v-4,milk,gold)
   }
   for(let j=0;j<40;j++){
    const y=round(11+sin(j*.078)*5-.26*j),u=x-s*(j+10)
    dot(u,y,violet)
    if(j%7===2)for(let d=0;d<5;d++)r(u-2+floor(d/2),y+1+d,5-2*floor(d/2),1,[pink,sun,aqua,cream][j%4])
   }
  }else if(id===1){
   for(let j=0;j<2;j++){
    const u=x+s*(j*19)
    r(u,0,8,68,ink)
    for(let v=0;v<48;v+=7){
     path(u+1,v,u+6,v+6,'#8a549a');path(u+6,v,u+1,v+6,'#65376c')
    }
    r(u,0,1,55,aqua);r(u+7,0,1,55,pink)
   }
   for(let j=0;j<3;j++){
    let v=11+j*14
    r(x-4,v,17,10,ink);r(x-3,v,15,1,pink)
    for(let l=0;l<3;l++){oval(x-1+5*l,v+4,2,2,j%2?pink:aqua);r(x-1+l*5,v+3,1,2,milk)}
   }
  }else if(id===2){
   r(x-2,31,5,38,'#582854');r(x-1,28,2,35,'#ffbb65')
   for(let j=0;j<13;j++){
    const w=round(19*sqrt(j/12))
    r(x-w-1,17+j,w*2+3,1,ink);r(x-w,17+j,w*2+1,1,'#fd534b')
    for(let d of [-1,1])r(x+round(w*d*.58)-w*.15,17+j,w*.33,1,'#fff1b1')
   }
   for(let j=-15;j<=15;j+=6){oval(x+j,29,3,3,ink);oval(x+j,29,3,2,j%4===1?milk:'#ea4c5a')}
   for(let j=0;j<6;j++)bush(p,x-13+rand(18),55+rand(9),rand,'#70dd7c','#199b89','#145f60')
  }else if(id===3){
   r(x-4,9,10,56,ink);r(x-2,8,7,50,'#c42829');r(x-2,10,2,44,'#fc7541')
   for(const y of [6,15]){r(x-16,y,35,4,ink);r(x-15,y+2,31,2,'#d53a29');r(x-15,y+3,30,1,gold)}
   for(let j of [-10,11]){
    r(x+j,16,1,23,ink);oval(x+j,29,6,8,ink);oval(x+j,29,5,7,'#ed472d');oval(x+j,29,3,6,'#ffb42e')
    for(let v of [23,26,32,35])r(x+j-4,v,9,1,'#da4b26')
    r(x+j-1,28,3,3,milk);r(x+j-1,38,3,5,gold)
   }
  }else{
   r(x-7,18,16,45,ink);r(x-6,19,13,40,'#463399')
   for(let j=-5;j<7;j+=4)r(x+j,20,2,40,'#776cee')
   for(let k=0;k<4;k++){r(x-10-k,16-2*k,21+2*k,2,ink);r(x-9-k,16-2*k,20+2*k,1,k===3?aqua:'#7050ce')}
   for(let k=0;k<7;k++){
    const u=x+rand(22)-10,v=rand(23)+14
    r(u,14,1,v-14,'#128997')
    for(let a=15;a<v;a+=3)r(u+k%2-1,a,2,2,'#26c2a2')
   }
   crystal(p,x,3,6,'#6764f6',aqua)
  }
 }
}
const floorTones=[
 ['#ffe190','#da7440','#944137','#6c3245','#ffba42'],
 ['#9671cf','#482789','#301d65','#22163d','#fd5085'],
 ['#ffdd98','#d27759','#9f484e','#673251','#40fbe7'],
 ['#ffbe67','#cf4b2b','#902039','#57233c','#ffbd40'],
 ['#8f92e3','#5254b4','#303074','#211949','#42ffef']
]
function deck(p,W,id,rand){
 const L=W+48,C=L/2,A=round(W*.225),B=round(W*.374),{r,oval,path,dot}=p
 const [hi,mid,lo,edge,band]=floorTones[id],light=lights[id]
 const rim=x=>round(71-5*(x/B)**2)
 r(0,65,L,152,edge)
 for(let j=0;j<5;j++)r(0,57+2*j,L,2,[lo,mid,edge,lo,edge][j])
 for(let x=0;x<L;x+=9)r(x,61,5,1,band)
 // The apron casts a shadow on planting beds, waterfront or the lower gallery.
 for(let sign of [-1,1]){
  const x=C+sign*B
  if(id===0||id===3){
   for(let n=0;n<round(W*.15)+24;n+=14){
    const u=x+sign*n
    bush(p,u-10,66+rand(4),rand,...(id===0?['#8eda46','#2da258','#216451']:['#ff9f27','#df4f2c','#982944']))
    for(let l=0;l<4;l++)bloom(p,u-8+rand(17),61+rand(6),l%2?milk:id===0?pink:gold,gold)
    r(u-8,72,16,1,hi);r(u-8,74,16,2,lo);r(u-8,76,16,2,ink);r(u-1,73,3,6,lo)
   }
  }else if(id===2){
   grad(p,sign<0?0:x,61,L/2-B,26,'#1a90b5','#214176')
   for(let l=0;l<26;l++)r(x+sign*rand(65),61+rand(16),rand(6)+1,1,l%4?teal:cream)
   for(let l=0;l<3;l++){
    const u=x+sign*(l*19+5)
    r(u-2,55,5,23,ink);r(u-1,56,3,21,mid);r(u-1,60,4,1,cream)
    for(let i=0;i<19;i++)dot(u+sign*i,59+4*sin(i*.165),sun)
   }
  }else{
   r(x+(sign<0?-85:0),62,86,15,ink)
   if(id===4)for(let i=0;i<6;i++)crystal(p,x+sign*(i*9+6),70,3+rand(9),'#5754c2',i%2?'#a68def':aqua)
  }
 }
 // Planks or illuminated tiles widen away from the vanishing point.
 for(let j=0;j<27;j++){
  const y=45+j,w=round(A+(B-A)*Math.min(1,j/21))
  const uv=round(2*w/13),floor=mix(mid,hi,j/55)
  r(C-w-2,y,w*2+5,1,ink);r(C-w,y,w*2+1,1,floor)
  for(let i=-6;i<=6;i++){
   const x=C+round(w*(i-.5)/6.5)
   if(i%2)r(x,y,uv,1,mix(floor,lo,.14))
   r(x,y,1,1,lo);r(x+1,y,1,1,id===1?band:hi)
  }
  if([0,3,8,15,24].includes(j)){r(C-w,y,2*w,1,lo);r(C-w+1,y+1,2*w,1,hi)}
  for(let i=0;i<4;i++)r(C+rand(2*w-8)-w+2,y,rand(4)+1,1,i%2?hi:mid)
 }
 // Inlaid sound check mark and contact pool under the feet.
 for(const [a,b,c] of [[41,8,lo],[39,7,band],[35,6,edge],[33,5,mid],[25,4,hi]])oval(C,floorY,a,b,c)
 for(let x=-B;x<=B;x++){
  const y=rim(x),v=x+B
  r(C+x,y,1,14,ink);r(C+x,y,1,1,cream);r(C+x,y+1,1,2,band)
  r(C+x,y+4,1,7,v%12===0?lo:edge);r(C+x,y+11,1,1,lo)
  if(id===2){
   const v1=abs((v%22)-11)
   r(C+x,y+5,1,7,v%6?lo:ink)
   r(C+x,y+9-round(v1*v1/23),1,1,cream)
   if(v%22===0)r(C+x-1,y+4,3,3,band)
  }else if(id===3){
   r(C+x,y+4,1,6,v%12<10?lo:ink)
   if(v%6<3)r(C+x,y+5,1,3,band)
  }else if(id===4){
   const v1=abs(v%16-8)
   r(C+x,y+4,1,5,lo)
   if(v1<6){dot(C+x,y+4+floor(v1/2),aqua);dot(C+x,y+9-floor(v1/2),aqua)}
  }else if(id===1){
   r(C+x,y+5,1,2,v%10<8?band:ink);if(v%3)dot(C+x,y+9,hi)
  }else if(v%14<11){
   const l=abs(v%14-5)
   r(C+x,y+4,1,6-l,[id===3?'#f5492b':pink,band,id===2?teal:milk][floor(v/14)%3])
  }
 }
 for(const s of [-1,1]){
  const x=C+s*round(.207*W)
  if(id===3){
   // Lacquered festival drum on a cross-braced stand.
   oval(x,55,18,2,lo)
   for(let side of [-1,1]){
    path(x-10*side,38,x+10*side,54,ink,4);path(x-10*side,38,x+10*side,54,lo,2)
   }
   for(let i=7;i>=0;i--){
    oval(x+i*s,36-i*.42,13,14,ink)
    oval(x+i*s,36-i*.42,12,13,i%3?mid:lo)
   }
   for(const [radius,col] of [[12,gold],[11,ink],[10,cream],[8,'#f7bf75'],[7,'#ffe0a1']])oval(x,36,radius,radius,col)
   for(let i=0;i<14;i++)dot(x+11*cos(.45*i),36+11*sin(.45*i),milk)
   for(let i=0;i<3;i++){
    const a=i*2.094
    oval(x+round(4*cos(a)),36+round(4*sin(a)),2,2,lo)
    path(x+round(4*cos(a)),36+round(4*sin(a)),x+round(6*cos(a+.78)),36+round(6*sin(a+.78)),lo)
   }
  }else if(id===4){
   oval(x,55,18,3,edge)
   for(let j=0;j<7;j++){
    const w=[13,11,10,11,13,14,15][j]
    r(x-w,46+j,2*w+1,2,ink);r(x-w+1,46+j,2*w-1,1,[hi,aqua,lo,mid,lo,hi,mid][j])
   }
  }else{
   speaker(p,x,55,id,s)
   if(id===2){
    oval(x+s*10,54,7,7,ink);oval(x+s*10,54,6,6,cream)
    oval(x+s*10,54,4,4,'#e33d4b');oval(x+s*10,54,2,2,ink)
    for(let k=0;k<4;k++)r(x+s*10+5*cos(k*1.57)-1,53+5*sin(k*1.57),2,2,'#e33d4b')
   }
  }
  // Wedge monitors, handles, pilot lights and curled patch cables.
  const u=C+s*round(.149*W)
  for(let j=0;j<=24;j++){
   const dx=u+s*j
   dot(dx,round(64+2*sin(j*.29)),ink)
  }
  poly(p,[[u-10,65],[u-6,57],[u+7,57],[u+11,65]],ink)
  r(u-9,65,20,2,ink);r(u-6,58,14,1,hi)
  r(u-7,59,16,3,edge);r(u-7,62,16,1,lo);r(u-3,65,5,1,band)
  for(let j=0;j<7;j++)r(u-6+j*2,60,1,2,ink)
  for(let i=0;i<3;i++){
   const v=C+s*(B-5-i*9)
   oval(v,64-i*2,4,3,ink);oval(v,63-i*2,3,2,band);r(v-1,62-i*2,3,1,light)
  }
 }
}
// Front light / side / backs of heads. The audience looks into the stage.
const costumes=[
 ['#ff6042','#1dc899','#e64a6e','#ffb531','#4e70d9','#88c836'],
 ['#3973ee','#eb3286','#8e42cf','#1bc4d6','#ef5c6a','#7763e4'],
 ['#12afaa','#ff764b','#ffb641','#3e88d5','#e4537a','#80be3d'],
 ['#ef4441','#d45c95','#fab442','#9643a7','#247e90','#ed8134'],
 ['#5670eb','#9652f3','#33c2bd','#ee57b5','#7266cc','#27a4e8']
]
const headSets=[[0,1,2,3,4,6,7,10],[0,2,4,5,5,8,9,10],[0,1,2,3,5,6,8,10],[1,2,4,6,7,8,9,10],[2,3,4,5,6,8,9,10]]
const skinTones=['#f2bd86','#e69670','#b66149','#ffd4a3','#a76348']
// Bake a small texture per costume and pose instead of drawing thousands of
// independent rectangles in the play loop.
function patron(id,seed,pose){
 const rand=rng(seed),p=tile(36,38),{r,oval,dot,path,spr}=p
 rand(10);rand(10)
 const pick=arr=>randPick(rand,arr)
 const hat=pick(headSets[id]),coat=pick(costumes[id]),cloth=pick(costumes[id]),light=lights[id]
 const hair=pick(['#4b2848','#964347','#7d3f66','#363367','#df7852','#533059','#244570','#572544'])
 const skin=pick(skinTones),rim=mix(coat,light,.69),accent=mix(cloth,milk,.48)
 const shadow=mix(ink,coat,.38),base=mix(hair,ink,.48),shine=mix(hair,light,.53)
 const sign=rand(2)?-1:1,prop=rand(11),style=rand(5)
 const X=18,Y=21
 function arm(s){
  const held=(pose===2||pose===1&&s===sign)
  const x=X+s*6,y=Y+5,el=x+s*5,hy=held?Y-6-rand(4):Y+10,hand=el+s*(held?2:0)
  if(!held){
   oval(x+s*3,y+4,3,5,ink);oval(x+s*3,y+4,2,4,shadow)
   return
  }
  path(x-2,y-2,el-2,y-6,ink,5);path(el-2,y-6,hand-2,hy-1,ink,5)
  path(el-1,y-5,hand-1,hy,skin,3)
  r(hand-2,hy,5,3,ink);r(hand-1,hy+1,3,1,cloth)
  path(x-1,y-1,el-1,y-5,coat,3);r(el-2,y-5,4,1,rim)
  if(prop<3&&s===sign){
   const color=id===0?sun:prop?light:pink
   for(let i=0;i<8;i++){
    const u=hand-round(s*i*.35)
    r(u-2,hy-3-i,5,1,color+'50');r(u-1,hy-3-i,2,1,color);dot(u,hy-3-i,milk)
   }
  }else if(prop===4&&s===sign){
   r(hand-3,hy-8,7,9,ink);r(hand-2,hy-7,5,6,aqua);r(hand-2,hy-4,5,3,pink);r(hand-1,hy-5,2,3,ink)
  }else{
   const horn=prop%3===0
   for(let j=-2;j<=2;j+=2){
    const len=horn?(j?5:2):j===0?5:3
    r(hand+j-1,hy-len-1,3,len+1,ink);r(hand+j,hy-len,1,len,skin);dot(hand+j,hy-len,cream)
   }
  }
  oval(hand,hy-1,3,2,ink);r(hand-2,hy-2,5,2,skin);r(hand-1,hy,3,1,skin)
 }
 arm(-1);arm(1)
 oval(X,Y+11,10,9,ink);r(X-10,Y+10,21,7,ink)
 oval(X,Y+11,9,8,shadow);r(X-9,Y+10,19,7,shadow)
 oval(X,Y+9,9,6,coat);r(X-8,Y+11,17,6,shadow)
 for(const s of [-1,1]){
  r(X+s*7-1,Y+5,3,1,rim);r(X+s*9,Y+7,1,3,rim)
  r(X+s*6,Y+11,1,5,ink);r(X+s*5,Y+9,1,4,coat)
  oval(X+7*s,Y+1,2,3,ink);r(X+7*s-1,Y,3,2,skin)
 }
 if(style%2===0)r(X-3,Y+11,7,1,coat)
 if(style===1||style===3)spr(X-2,Y+10,['.121.','11211','11111','.111.','..1..'],{1:rim,2:milk})
 oval(X,Y+5,6,3,ink);oval(X,Y+5,5,2,cloth);r(X-4,Y+6,9,1,accent)
 // Hair masses and outlines
 oval(X,Y-1,8,7,ink);oval(X,Y-1,7,6,base);oval(X,Y-3,7,4,hair)
 r(X-4,Y-7,9,1,shine);r(X-6,Y-6,3,1,shine)
 for(let k=0;k<4;k++){
  const u=X+k*3-5
  r(u,Y-3+rand(3),2,4+rand(3),hair);r(u,Y-4,2,1,shine)
 }
 if(hat===0||hat===7){
  // Cap, fold-over band and clasp
  oval(X,Y-4,8,6,ink);oval(X,Y-4,7,5,coat);oval(X-2,Y-5,5,3,mix(coat,milk,.24))
  r(X-4,Y-9,8,1,rim);r(X-7,Y-3,15,2,shadow);r(X-8,Y-2,17,1,ink)
  if(hat===0){
   r(X-2,Y-4,5,3,ink);r(X-2,Y-2,5,1,cream);r(X-1,Y-10,3,1,accent)
  }else{
   r(X-8,Y-4,17,3,cloth);r(X-7,Y-4,14,1,accent)
   oval(X,Y-10,3,3,ink);oval(X,Y-10,2,2,accent)
  }
 }else if(hat===1){
  for(let j=-2;j<=2;j++){
   const y=Y-6+(j*j)
   oval(X+j*4,y,4,4,ink);oval(X+j*4,y,3,3,hair);r(X+j*4-1,y-3,3,1,shine)
  }
  r(X-6,Y-4,14,4,hair);r(X-4,Y-2,2,1,shine)
 }else if(hat===2||hat===3){
  for(let s of [-1,1]){
   const x=X+s*6,h=hat===2?5:10
   for(let j=0;j<h;j++){
    const w=hat===2?round(j*.6):Math.min(2,j+1),u=x+s*round((h-j)*.2)
    r(u-w-1,Y-5-h+j,2*w+3,1,ink);r(u-w,Y-5-h+j,2*w+1,1,cloth)
    if(j>=2&&j<h-1)dot(u,Y-5-h+j,accent)
   }
  }
  r(X-6,Y-6,13,2,cloth);r(X-5,Y-6,11,1,accent)
 }else if(hat===4||hat===10){
  for(const s of [-1,1]){
   const x=X+s*7
   oval(x,Y-6,4,4,ink);oval(x,Y-6,3,3,hat===4?hair:cloth)
   r(x-2,Y-9,4,1,hat===4?shine:accent)
   if(hat===4)r(x-2,Y-4,4,2,cloth)
   else r(x-1,Y-7,2,1,accent)
  }
 }else if(hat===5){
  for(const s of [-1,1]){
   r(X+7*s,Y-6,2,8,ink);r(X+8*s-1,Y-3,4,7,ink)
   r(X+8*s,Y-2,2,5,cloth);r(X+8*s,Y-1,1,3,aqua)
  }
  r(X-7,Y-8,15,2,cloth);r(X-6,Y-8,13,1,aqua)
 }else if(hat===6){
  for(const s of [-1,1]){
   const x=X+s*3
   oval(x,Y-6,4,3,ink);oval(x,Y-6,3,2,cloth);r(x-1,Y-8,2,1,accent)
   r(x,Y-5,2,4,cloth)
  }
  r(X-1,Y-7,3,3,gold)
 }else if(hat===8){
  oval(X,Y-5,7,5,ink);oval(X,Y-5,6,4,sun);r(X-6,Y-6,13,3,cloth)
  oval(X,Y-2,10,3,ink);oval(X,Y-3,10,2,'#ffeea0');r(X-7,Y-2,15,1,gold)
 }else{
  for(let i=-3;i<=3;i++){
   const x=X+i*2,h=rand(4)+3
   r(x-1,Y-h-5,3,h+2,ink);r(x,Y-h-4,2,h,cloth);dot(x,Y-4-h,accent)
  }
 }
 return p.c
}
const cache=new Map(),spectators=new Map()
const cards=[
 ['.pp...pp.','pwwp.pppp','pwppppppp','ppppppppp','.ppppppp.','..ppppp..','...ppp...','....p....'],
 ['....gggg.','...gggg..','..gggg...','.gggggggg','....ggg..','...ggg...','..gg....','.g.......'],
 ['....a....','....a....','..a.a.a..','...aaa...','aaaaWaaaa','...aaa...','..a.a.a..','....a....']
]
function placard(b,x,y,which,hue){
 const {r,spr}=b
 r(x-1,y+3,3,13,ink);r(x,y+6,1,9,cream)
 r(x-9,y-6,19,13,ink);r(x-8,y-7,17,15,ink)
 r(x-8,y-5,17,11,hue);r(x-7,y-6,15,13,hue)
 r(x-7,y-5,15,11,'#321640')
 spr(x-4,y-4,cards[which],{w:milk,W:milk,g:sun,p:'#ff5183',a:aqua})
 r(x-2,y+10,5,5,ink);r(x-1,y+11,3,2,'#ffca91')
}

function build(id,W){
 const L=W+48,sky=tile(L,216),mid=tile(L,216),platform=tile(L,216)
 const rand=rng(2933+id),fans=[]
 landscape(id,L,rand,sky,mid)
 frameWings(platform,W,id,rand)
 deck(platform,W,id,rand)
 const rows=[[87,.61],[100,.81],[117,1.07],[138,1.32],[165,1.57],[198,1.89],[236,2.35]]
 for(let j=0;j<rows.length;j++){
  const [v,z]=rows[j],people=[]
  let n=0,prev=-1
  for(let x=-12-rand(8);x<W+28;x+=round((18+rand(5))*z)){
   const type=(prev+1+rand(39))%40;prev=type
   people.push({x,y:v+rand(3)-round(6*(2*x/W-1)**2),scale:z*(.95+rand(10)*.01),type,
    phase:rand(40)*.07,spirit:rand(100)*.01,dir:n++%2?1:-1})
  }
  fans.push(people)
 }
 return {sky,mid,platform,frame:tile(W,216),fans:tile(W,216),rows:fans}
}
function crowd(s,id,W,t,power,k,low){
 const b=s.fans,g=b.g
 g.clearRect(0,0,W,216)

 for(let j=0;j<s.rows.length;j++){
  const row=s.rows[j]
  if(j===2&&power>.36){
   const u=round(k*.94+sin(t*1.4)*1.5)
   placard(b,round(W*.278)+u,round(85+sin(t*3.14)*2),id===4?2:0,cream)
   if(power>.8)placard(b,round(W*.73)+u,round(87+cos(t*3.14)*2),1,lights[id])
  }
  for(let i=0;i<row.length;i++){
   const f=row[i],q=f.phase+t*Math.PI,x=f.x
   const high=power>f.spirit+.15
   const hands=low?f.type%5===0?1:0:high&&f.type%3===0&&power>.65?2:(high||f.spirit<.22||power>.68&&cos(q+f.x*.06)>.6)?1:0
   const key=(id*40+f.type)*3+hands
   if(!spectators.has(key))spectators.set(key,patron(id,4763+f.type*701+id*911,hands))
   const sprite=spectators.get(key),z=f.scale
   const u=x+k*(.53+j*.17)+(low?0:z*1.6*sin(q*.54+f.dir))
   const bounce=low?0:(.8+power*3.2)*z*Math.pow(Math.max(0,sin(t*Math.PI*2+f.phase*.58+f.x*.021)),2)
   const y=f.y-bounce
   const dim=round(z*36),h=round(z*38)
   g.drawImage(sprite,round(u-dim*.5),round(y-21*z),dim,h)
  }
  if(j===2||j===4){
   for(let sign of [-1,1]){
    const center=round(W/2+k+sign*W*(j===2?.349:.415))
    const h=(j===2?98:145)-round((1+sin(t*3.14+sign*1.5))*power*4)
    const col=j===2?lights[id]:aqua
    for(let v=0;v<13;v++){
     const u=center+round((12-v)*.4*sin(sign+t*1.57))
     b.r(u-2,h+v,5,1,col+'55');b.r(u-1,h+v,3,1,col);b.dot(u,h+v,milk)
    }
    b.r(center-3,h+13,7,5,ink);b.r(center-2,h+14,5,3,'#e59076')
   }
  }
 }
 for(let y=78;y<216;y+=2){
  const d=Math.min(.6,.052+(y-78)*.0057)
  b.r(0,y,W,2,'rgba(15,9,42,'+d+')')
 }
}
function frame(id,W,beat=0,energy=.4,combo=0,low=false,pan=0,focus=0){
 W=Math.min(520,Math.max(224,round(W/2)*2))
 const key=W+'/'+id
 if(!cache.has(key)){if(cache.size>=7)cache.delete(cache.keys().next().value);cache.set(key,build(id,W))}
 const s=cache.get(key),a=s.frame,b=s.fans
 const t=low?0:floor(beat*9)/9,k=low?0:round(pan*W)
 const power=low?.24:clamp(round(energy*12)/12,0,1),zoom=low?0:round(focus*5)
 const stamp=[t,k,power,low?0:Math.min(combo,60),zoom,+low].join('/')
 if(s.last===stamp)return [a.c,b.c]
 s.last=stamp
 const x=W/2+k,light=lights[id],drift=low?0:sin(t*.21)
 a.g.drawImage(s.sky.c,round(-24+drift*4+k*.2),0)
 a.g.drawImage(s.mid.c,round(-24+k*.54),0)
 if(id===0){
  balloon(a,round(W*.32+k*.35+drift*4),round(13+sin(t*.45)*2),pink,sun)
 }else if(id===1){
  const u=(round(t*12)%(W+100)+W+100)%(W+100)-80
  a.r(u,40,64,6,ink);a.r(u+1,40,62,5,milk);a.r(u+1,44,63,1,pink)
  for(let j=0;j<10;j++)a.r(u+2+6*j,41,4,2,'#423075')
 }else if(id===2){
  for(let i=0;i<12;i++)a.r((i*57+round(t*2)+W*2)%W,40+(i*17)%13,2+i%3,1,milk)
 }
 a.g.drawImage(s.platform.c,-24+k,0)
 // The same contact point is used for the model in both the lobby and concert.
 a.oval(x,floorY,19+zoom,3,'#21102c51')
 a.oval(x,floorY,13+zoom,2,'#221032ab')
 for(let d of [-1,1])a.oval(x+d*6,floorY,5+round(zoom/3),1,'#1c0c31d4')
 const lamp=round(W*.207)
 for(let sign of [-1,1]){
  const cx=x+sign*lamp
  if(!low&&sin(t*6.283)>.4&&id<3)a.oval(cx,45,2,2,light)
  if(id===1){
   for(let u=0;u<11;u++){
    const h=round(3+(1+sin(u*.86+5*t))*3*power)
    const col=u%2?pink:aqua
    a.r(x+sign*(round(.38*W)+u*4),76-h,2,h,col)
   }
  }
  if(id===4){
   const h=round(32+sin(t*1.57)*2)
   crystal(a,cx,h,12,'#389cf7',aqua);a.star(cx-3,h-4,milk,2)
   for(let n=0;n<3;n++)a.dot(cx+round(11*cos(t+n*2)),h+round(4*sin(t+n*2)),light)
  }
  for(let i=0;i<5;i++){
   const j=i*41,v=round((t*2+j+600)%43)
   const u=x+sign*round(32+(j%97)*W/300+sin(t*.54+j)*3)
   if(id===1||id===4)a.star(u,v,light,i===2?2:1)
   else {a.r(u,v,2,1,id===3?'#ffc748':milk);a.dot(u+1,v-1,id===0?pink:light)}
  }
 }
 crowd(s,id,W,t,power,k,low)
 if(!low&&combo>=12)for(let j=0;j<Math.min(32,floor(combo/2));j++){
  const xx=(j*41+round(6*sin(t+j))+W)%W,y=((j*83+floor(11*t))%134+134)%134
  if(abs(xx-W/2)>W*.141)b.r(xx,y,1+j%2,2,[pink,sun,aqua,milk][j%4])
 }
 return [a.c,b.c]
}
return {worlds,frame,floorY,previewHeight}
})()
