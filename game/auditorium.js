// Riffline | house art and theatrical perspective. Coordinates are in
// thousandths of screen height, with the origin between the artist's feet.
window.Auditorium=(()=>{
'use strict'
const {sin,cos,PI,abs,round,min,max}=Math,TAU=2*PI
// Setting, key, fill, floor, ink, scenic material, guests, footprint.
const halls=[
 ['Colisée','ffb45d','ff4931','673533','160f20','truss',[0,1,5,8,18],0],
 ['Toits','ff61cf','36e3ee','63336f','160f34','roof',[3,16,17,2,10],1],
 ['Acier','ff833b','db2812','603f3a','171222','forge',[1,8,12,20,18],2],
 ['Prisme','87ffff','ff66da','5351ac','1e123f','glass',[4,5,9,11,23],3],
 ['Dunes','ffc271','ef534b','ad5438','3c192b','sand',[7,17,16,11,10],1],
 ['Majestic','ffe4a6','db4850','a04836','240e26','velvet',[21,5,10,11,0],0],
 ['Orbital','65fdff','6f62ff','325578','0d1331','orbit',[13,9,15,2,18],3],
 ['Sanctuaire','ffd89a','f4492e','9b3633','2c101e','shrine',[12,4,11,14,18],2],
 ['Abyssale','6bffeb','6474ff','1e6683','071836','reef',[13,23,9,5,14],3],
 ['Baie Cassette','ff9fdd','4ef7e9','963c88','1d1142','tape',[3,5,17,4,15],1],
 ['Quai 99','ffc342','fc4b41','6d3a43','181623','cargo',[3,18,6,16,1],2],
 ['Boréale','b6fff3','78a6ff','426b94','101939','ice',[6,18,23,4,10],1],
 ['Nef','ff4864','fbb855','77324a','1f0c25','rose',[8,12,19,14,22],0],
 ['Radio minuit','ff70b7','fa8b3e','744556','22152d','record',[2,21,5,3,9],3],
 ['Ruche','ffdd68','fa8434','81572d','191324','hex',[9,15,20,2,4],2],
 ['Îles','fff1cc','83d5ff','6988a4','201c4b','cloud',[11,17,14,6,23],0],
 ['Port Néon','ff75e6','42ecff','683bac','1b123d','harbour',[3,17,2,18,4],2,16],
 ['Poche verte','d6f780','88b455','487552','102d28','pocket',[3,23,6,4,5],1,8],
 ['Swing Palace','ffc168','e33727','bf5736','21121e','piano',[21,7,5,10,11],0],
 ['Hanami','ffcfdd','fa5587','a34150','39142e','sakura',[14,11,4,22,23],1],
 ['Planche 99','ffe557','51caff','2a5389','140f26','press',[1,20,3,15,19],2],
 ['Or solaire','fff698','f49c26','b37428','27142c','sun',[19,5,10,11,21],3],
 ['Circuit','50ffff','fd45d1','5b238d','17082e','grid',[9,15,2,17,3],2],
 ['Monts','ffcb91','da5547','b95944','3a1527','paper',[21,11,12,14,17],1],
 ['Spore','94ffbc','d972ff','386571','101435','moss',[23,4,14,6,17],0,16],
 ['Cosmodrome','ffdd45','6baeff','443784','0f0d27','alien',[13,15,9,2,20],2,8],
 ['Quai pirate','ff9a63','32eac9','963e47','251533','radio',[3,6,18,16,21],1],
 ['Récif','95fff1','fb5197','26598a','100e34','tv',[9,13,2,23,15],2,16],
 ['Phare inversé','ffdf87','619bff','315982','0c1837','tide',[18,6,13,8,21],3],
 ['Studio','ffc68c','73b5ad','92543d','291d28','booth',[2,6,21,3,18],1],
 ['Balance','83ebff','7993ff','304775','0d1836','lesson',[3,9,11,18,23],1]
].map(([name,key,fill,deck,ink,material,guests,form,pixel=0],id)=>({name,id,key:'#'+key,fill:'#'+fill,deck:'#'+deck,ink:'#'+ink,material,guests,form,pixel}))
const genres={rock:[0,8,1,10],rap:[3,16,17,18,2],metal:[12,1,8,20],pop:[4,14,11,23],alt:[21,18,6,10],rave:[9,15,2,20],kop:[3,6,19,17],lantern:[18,11,6,14],punk:[20,1,12,16],disco:[5,9,4,15],rodeo:[7,17,7,10],blues:[21,7,10,0]}
const blend=(a,b,d)=>'#'+[1,3,5].map(j=>round(parseInt(a.slice(j,j+2),16)*(1-d)+parseInt(b.slice(j,j+2),16)*d).toString(16).padStart(2,'0')).join('')
const paper='#fff4ce',canvas=(w,h)=>{const a=document.createElement('canvas');a.width=w;a.height=h;return a}
function brush(g){
 const r=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
 const line=(x,y,u,v,c,d=1)=>{g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.strokeStyle=c;g.lineWidth=d;g.stroke()}
 const oval=(x,y,w,h,c)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,0,0,TAU);g.fill()}
 const poly=(pts,c,border='',d=1)=>{g.beginPath();g.moveTo(pts[0],pts[1]);for(let j=2;j<pts.length;j+=2)g.lineTo(pts[j],pts[j+1]);g.closePath();if(c){g.fillStyle=c;g.fill()}if(border){g.strokeStyle=border;g.lineWidth=d;g.stroke()}}
 const grad=(x,y,u,v,...a)=>{const b=g.createLinearGradient(x,y,u,v);a.forEach((k,i)=>b.addColorStop(i/(a.length-1),k));return b}
 const ring=(x,y,w,h,c,t)=>{g.beginPath();g.ellipse(x,y,w,h,0,0,TAU);g.strokeStyle=c;g.lineWidth=t;g.stroke()}
 const star=(x,y,w,h,n,k,c,b='',d=1,angle=0)=>{const z=[];for(let j=0;j<2*n;j++){let a=PI*j/n+angle,t=j%2?k:1;z.push(x+t*w*sin(a),y-t*h*cos(a))}poly(z,c,b,d)}
 const glow=(x,y,w,k,alpha=1)=>{const a=g.createRadialGradient(x,y,0,x,y,w);a.addColorStop(0,k);a.addColorStop(1,k+'00');g.save();g.globalAlpha=alpha;oval(x,y,w,w,a);g.restore()}
 return {g,r,line,oval,poly,grad,ring,star,glow}
}
function hanging(p,h,x,y,scale){
 const {g,r,line,oval,poly,grad,ring,star,glow}=p,{key:k,fill:f,ink:d,deck:m,material:type}=h
 g.save();g.translate(x,y);g.scale(scale,scale)
 line(0,0,0,-280,d,2)
 if(type==='shrine'||type==='sakura'){
  glow(0,0,44,k,.32)
  oval(0,0,14,22,d);oval(0,0,13,20,grad(-14,0,14,0,m,f,k,f,m))
  for(let j=-14;j<17;j+=5)line(-11,j,11,j,d+'65',1)
  r(-8,17,16,5,d);r(-8,-22,16,5,d);r(-1,22,2,9,k);r(-3,30,6,9,f)
 }else if(type==='velvet'||type==='sun'||type==='rose'){
  for(let i=-2;i<=2;i++){
   line(0,-25,i*9,0,k,1.4);line(i*9,0,i*9,-9,k,2)
   glow(i*9,-12,19,k,.45);oval(i*9,-12,2.5,5,paper)
   poly([i*9-3,0,i*9,8+5*(2-abs(i)),i*9+3,0],k)
  }
 }else if(type==='paper'){
  poly([-34,-18,0,-6,36,-25,14,5,-4,12,-19,1],k,d,1)
  poly([-34,-18,0,-6,-4,12],f);poly([0,-6,36,-25,14,5],paper)
  poly([4,2,10,-20,21,-17,13,-15,10,8],f)
 }else if(type==='moss'||type==='reef'||type==='tide'){
  for(let i=-2;i<=2;i++)for(let j=0;j<5;j++)oval(i*4+sin(i+j)*2,j*4,1,2,k)
  oval(0,-4,13,10,grad(0,-15,0,5,f,k,d));r(-14,-4,28,4,k);glow(0,-4,22,k,.5)
 }else{
  star(0,0,13,19,4,.46,k,d,2);star(0,0,5,9,4,.35,paper)
 }
 g.restore()
}
function sides(p,h,W){
 const {g,r,line,oval,poly,grad,star,ring,glow}=p
 const {material:a,key:k,fill:f,deck:m,ink:d}=h,t=blend(k,d,.56)
 for(const s of [-1,1]){
  g.save();g.scale(s,1)
  // Balconies recede toward the same horizon as the instrument platform.
  const end=W*.5+12,l=300,tip=clamp((end-l)*.17,28,120)
  poly([l,-20,end,tip-5,end,tip+111,l,32],grad(l,4,end,tip+56,m,d,d))
  for(let i=0;i<16;i++){
   let u=i/16,z=l+u*(end-l),y=-15+u*(tip+15)
   if(a==='paper'||a==='sand'||a==='ice'){
    poly([z,y,z+42,y+7,z+12,y+45],i%2?m:t)
   }else if(a==='grid'||a==='roof'||a==='truss'||a==='cargo'||a==='radio'||a==='harbour'){
    line(z,y,z+25,y+24,d,5);line(z+25,y+5,z,y+20,t,3)
   }else if(a==='cloud'||a==='reef'||a==='moss'){
    oval(z,y,26+10*sin(i*6),16,m);oval(z-6,y-3,14,7,t)
   }else{
    r(z,y,5,18,d);r(z+1,y,2,16,t)
   }
   if(i%2)oval(z,y,3,2.5,k)
  }
  for(let j=0;j<7;j++){
   const x=l+21+j*57,y=-13+(x-l)/(end-l)*(tip+13)
   line(x-1,y+18,x+22,y+23,d,6)
   line(x,y+17,x+21,y+22,j%2?f:k,2.4)
   glow(x+10,y+20,20,j%2?f:k,.29)
  }
  line(l,-16,end,tip,d,8);line(l,-19,end,tip-3,k,2.5)
  for(let j=0;j<3;j++){
   const x=336+j*57
   if(x>end-16)continue
   const y=-13+(x-l)/(end-l)*tip
   if(['shrine','sakura','paper','rose','velvet','sun','cloud','tide','reef','moss'].includes(a)){
    hanging(p,h,x,-168+sin(j*4+h.id)*33,.92+j*.18)
    if(a==='sakura'||a==='paper'||a==='shrine'){r(x-3,y-27,6,30,m);r(x-5,y-29,10,5,k)}
   }else if(['forge','cargo','roof','radio','truss'].includes(a)){
    const hgt=40+(j%2)*37
    r(x-12,y-hgt,24,hgt,d);r(x-10,y-hgt+2,20,2,t)
    for(let l=0;l<7;l++)r(x-8,y-hgt+6+l*4,16,2,l<3?f:t)
    line(x-11,y-5,x+11,y-26,t,3)
    if(a==='forge'){r(x-7,y-hgt-22,14,22,d);r(x-7,y-hgt-23,14,4,k)}
   }else if(a==='alien'||a==='pocket'||a==='tv'){
    r(x-19,y-37,38,33,d);r(x-16,y-35,32,25,m);r(x-12,y-29,24,12,t)
    for(let l=0;l<3;l++)r(x-10,y-28+4*l,19,2,k)
    r(x+11,y-8,4,4,f)
   }else if(a==='ice'||a==='glass'||a==='sand'){
    const peak=45+31*sin(2*j+1)
    poly([x-24,y,x-8,y-peak,x+21,y],t);poly([x-8,y-peak,x+21,y,x+4,y+2],m);line(x-8,y-peak,x-24,y,k,2)
   }else if(a==='piano'){
    oval(x,y-28,19,28,d);oval(x,y-28,16,24,m);oval(x,y-29,10,12,k)
    line(x+5,y-28,x+5,y-64,k,5);oval(x,y-29,6,5,d)
   }else if(a==='press'){
    star(x,y-26,34,51,10,.4,j%2?f:k,d,4);star(x,y-26,22,29,8,.34,d)
   }else{
    r(x-15,y-42,30,41,d)
    for(let j=0;j<2;j++){oval(x,y-12-19*j,9,9,t);oval(x,y-12-19*j,7,7,d);oval(x,y-12-19*j,3,3,j?k:f)}
   }
  }
  g.restore()
 }
}
function clamp(v,a,b){return Math.max(a,Math.min(v,b))}

// One static projection per venue. Camera movement and moving lights stay in
// the frame renderer. The toes are at y=0, 35 units behind the front rail.
function apron(p,h,L){
 const {g,r,line,oval,poly,grad,star,ring,glow}=p
 const {material:a,key:k,fill:f,deck:m,ink:d,form}=h
 const edge=x=>form===0?38-42*x*x:form===1?35-23*max(0,abs(x)-.65)/.35:form===2?38-38*max(0,abs(x)-.72)/.28:39-34*(1-Math.sqrt(max(0,1-x*x)))
 const front=[]
 for(let i=20;i>=-20;i--)front.push(L*i/20,edge(i/20))
 const arc=(u,v,dy,thick,c)=>poly([u,edge(u/L)+dy,v,edge(v/L)+dy,v,edge(v/L)+dy+thick,u,edge(u/L)+dy+thick],c)
 poly([...front,-L,94,L,94],grad(0,8,0,87,m,d,d),d,3)
 for(let i=-32;i<32;i++){
  const x=L*i/32,b=L/32
  if(a==='piano'||a==='record'){
   arc(x,x+b-1,3,19,paper)
   if(i>-32&&![2,6].includes((i+35)%7))arc(x-3,x+3,3,11,d)
  }else if(['cargo','forge','radio'].includes(a)){
   poly([x,edge(x/L)+4,x+8,edge(x/L)+4,x+17,edge(x/L)+21,x+9,edge(x/L)+21],i%2?d:k)
  }else if(['glass','hex','paper','ice'].includes(a)){
   const y=edge(x/L)+5
   poly([x,y,x+b,y-1,x+b*.5,y+17],i%3?m:k)
   poly([x,y,x+b*.5,y+17,x,y+11],f)
  }else if(['grid','harbour','pocket','tv','lesson','alien'].includes(a)){
   arc(x+1,x+b-1,5,16,d)
   for(let j=0;j<2+sin(i*4)*1.8;j++)arc(x+2,x+b-2,16-4*j,3,j>=2?k:f)
  }else{
   arc(x+1,x+b-1,3,15,i%2?m:d)
   oval(x+b/2,edge(x/L)+10,2.8,2.8,k)
  }
 }
 poly([...front,-L*.79,-23,L*.79,-23],grad(0,-24,0,36,d,m,blend(m,k,.19),m),d,3)
 g.save();g.clip()
 if(['orbit','record','reef','sun','tide','rose'].includes(a)){
  for(let j=0;j<9;j++)ring(0,2,67+j*34,9+j*4,j%2?d+'cc':k+'9f',j%3?1:2)
  if(a==='sun'||a==='rose')star(0,2,229,38,16,.58,k+'50',k,1.4)
 }else if(['moss','cloud','sakura','sand'].includes(a)){
  for(let j=0;j<96;j++)oval(sin(j*8)*L,12+cos(j*6)*25,4+j%8,1.3+j%2,j%3?k+'44':d+'56')
 }else{
  for(let j=-14;j<=14;j++){
   if(a==='paper'||a==='glass'||a==='ice'||a==='press')poly([j*22,-23,j*40-26,40,j*40+1,33,j*22+11,1],j%2?f+'4f':k+'63')
   else line(j*22,-23,j*40,40,d+'b8',2)
  }
  for(let j of [-13,0,19])line(-L,j,L,j,['grid','roof','tv','harbour'].includes(a)?k+'a1':d+'8a',1.6)
 }
 if(a==='booth'||a==='velvet'||a==='shrine'){
  poly([-125,-14,125,-14,177,27,-177,27],m,k,2)
  star(0,4,108,16,12,.61,f,k,1.6)
 }
 oval(0,4,141,19,k+'43');oval(0,4,100,13,k+'38')
 oval(0,4,69,9,d+'89');oval(0,2,46,5,d+'ce')
 for(let s of [-1,1]){
  oval(24*s,0,23,4,d+'d5')
  for(let j=0;j<7;j++)line(s*(161+j*26),-22,s*(231+j*35),46,k+'24',12)
 }
 g.restore()
 for(let j=-20;j<20;j++){
  let x=L*j/20,y=x+L/20
  arc(x,y,0,3,k);arc(x,y,22,2,f)
 }
 for(let s of [-1,1]){
  g.save();g.scale(s,1)
  const x=min(L*.54,178)
  if(['rose','sakura','paper','shrine','sun','velvet'].includes(a)){
   for(let j=0;j<4;j++){
    const u=x+j*17,v=12+sin(j*3)*2
    star(u,v,11,9,6,.6,j%2?f:k,d,1)
    oval(u,v,3,3,paper)
   }
  }else{
   poly([x-25,16,x-17,-5,x+21,-5,x+29,16,x+21,22,x-19,22],d,d,2)
   poly([x-23,15,x-17,-4,x+19,-4,x+24,15],blend(d,m,.55))
   for(let j=-3;j<=3;j++)line(x+4*j,0,x+4.75*j,13,d,2)
   line(x-16,-4,x+19,-4,k,1.8);r(x-11,17,9,2,f)
  }
  for(let j=0;j<4;j++){
   const u=100+49*j,v=edge(u/L)-5
   glow(u,v,18,k,.7);oval(u,v,7,3,d);oval(u,v,5,2,paper)
  }
  g.restore()
 }
}
function studio(p,h){
 const {g,oval,line,poly,r,glow,grad,ring}=p
 const {key:k,fill:f,deck:m,ink:d}=h
 if(h.id===30){
  // Five signal paths for the five frets in the lesson room.
  for(const s of [-1,1]){
   g.save();g.scale(s,1)
   for(let j=0;j<5;j++){
    const u=115+j*31,v=-76-19*j,c=['#47ff95','#ff4362','#ffdd67','#62c6ff','#ff904b'][j]
    line(u,-18,u,v,c+'80',2);oval(u,v,9,9,d);ring(u,v,9,9,c,2);glow(u,v,21,c,.42)
    line(u-4,v,u+4,v,c,2)
    for(let z=0;z<j+2;z++)r(u-7,-32-z*9,14,4,c+'a0')
   }
   g.restore()
  }
 }else{
  for(const s of [-1,1]){
   g.save();g.scale(s,1)
   for(let i=0;i<5;i++){
    r(109+i*27,-195,25,114,grad(0,-195,0,-81,d+'85',m+'7a',d))
    for(let j=0;j<9;j++)r(111+i*27,-192+j*12,21,8,d+'aa')
   }
   for(let i=0;i<2;i++){
    const x=145+i*58,y=i?-119:-97
    r(x-30,y,59,-17-y,d);r(x-28,y+3,55,-25-y,m);r(x-24,y+14,47,-43-y,d)
    for(let j=0;j<6;j++)oval(x-19+j*7,y+9,2,2,j?paper:f)
    for(let j=0;j<2;j++){
     oval(x,y+31+j*27,13,13,m);ring(x,y+31+j*27,11,11,d,4);oval(x,y+31+j*27,4,4,d)
    }
    r(x-20,y+9,2,2,k)
   }
   line(98,-16,98,-115,d,4);line(98,-113,122,-130,d,4)
   line(117,-134,130,-123,k,6);oval(116,-135,6,6,d)
   for(let j=-1;j<=1;j++)line(98,-35,98+j*12,-18,d,3)
   g.restore()
  }
 }
}

function fittings(p,h,mode,stop){
 const {g,r,line,oval,poly,grad,star,ring,glow}=p
 const {key:k,fill:f,deck:m,ink:d}=h
 for(const s of [-1,1]){
  g.save();g.scale(s,1)
  if(mode==='tour'){
   // A string of four pennants. Each finished stop lights another star.
   for(let j=0;j<4;j++){
    const x=119+j*39,y=-212+25*sin((j+.34)*.96)
    const hot=j<=stop,lit=hot?k:blend(f,d,.44)
    line(x-20,y-5,x+20,y-5,d,5)
    line(x+20,y-5,x+20,-300,d,2)
    poly([x-17,y-4,x+17,y-4,x+17,y+33,x,y+49,x-17,y+33],hot?m:d,lit,2)
    star(x,y+17,12,12,5,.42,lit)
    if(hot)glow(x,y+17,22,k,.37)
   }
  }else if(mode==='arena'){
   const x=164
   const edge=mode==='arena'?k:blend(f,'#ff3035',.73)
   for(const u of [-19,19])line(x+u,-295,x+u,-203,d,3)
   poly([x-32,-206,x+32,-206,x+32,-88,x+17,-104,x,-76,x-20,-103,x-32,-91],
    grad(x-31,0,x+32,0,d,m,d,m,d),edge,2)
   r(x-38,-211,76,7,d);r(x-37,-211,74,3,edge)
   for(const u of [-1,1]){
    line(x+u*26,-201,x+u*26,-113,edge,1.6)
    line(x+u*21,-182,x+u*10,-152,edge,5)
    line(x+u*12,-172,x+u*8,-161,edge,4)
   }
   poly([x-17,-153,x,-169,x+17,-153,x+13,-133,x,-119,x-13,-133],d,edge,2)
   for(const u of [-1,1])poly([x+u*13,-152,x+u*10,-143,x+u*2,-143],edge)
   for(const u of [-1,0,1])r(x+u*5-1,-135,2,7,edge)
   glow(x,-146,48,edge,.19)
  }else if(mode==='overdrive'){
   for(let j=0;j<4;j++){
    const x=107+j*47,y=-37-j*16
    poly([x-4,y,x+24,y-118,x+53,y-134,x+31,y-49,x+15,y-39,x+36,y-42],d+'cc',j%2?k:f,2)
    for(let i=0;i<8;i++){
     const a=x+8+2.9*i,b=y-41-i*10
     line(a,b,a+16,b-6,m,3)
    }
   }
  }
  g.restore()
 }
}

const cache=new Map()
function stage(h,img,ratio,mode,stop){
 const W=clamp(round(ratio*37)*32,1152,3104),ready=img?.complete&&img.naturalWidth>0
 const token=[h.id,W,+!!ready,mode,stop].join('/')
 if(cache.has(token))return cache.get(token)
 const dpi=h.pixel?h.pixel===8?.255:.395:min(1.16,2048/W)
 const c=canvas(round(W*dpi),round(550*dpi)),g=c.getContext('2d')
 g.scale(c.width/W,c.height/550);g.translate(W/2,320)
 const L=clamp(W*.242,311,397),p=brush(g)
 g.imageSmoothingEnabled=!h.pixel
 sides(p,h,W)
 if(h.id>=29)studio(p,h)
 else fittings(p,h,mode,stop)
 if(ready&&h.id<29){
  const u=img.naturalWidth,v=img.naturalHeight,ht=341,b=L*.931
  if([6,7,13,21,22].includes(h.id))g.drawImage(img,-b,-ht*.854,2*b,ht)
  else{
   const cut=round(u*.291),margin=ht*cut/v
   g.drawImage(img,0,0,cut,v,-b,-ht*.854,margin,ht)
   g.drawImage(img,cut,0,u-cut*2,v,-b+margin-.5,-ht*.854,2*(b-margin)+1,ht)
   g.drawImage(img,u-cut,0,cut,v,b-margin,-ht*.854,margin,ht)
  }
 }
 apron(p,h,L)
 if(cache.size>=5)cache.delete(cache.keys().next().value)
 const result={c,W,L};cache.set(token,result);return result
}
// Six columns. Four rows of Blender busts and two rows of separately
// articulated gestures. The wrist is at (112,174) in each 224 px cell.
function gesture(p,i){
 const {g,r,poly,oval,line,ring,star,glow,grad}=p
 const d='#150f24',m='#49334e',skin='#bb6a5c',k='#ffd073',f='#ff588b',b='#52fff0'
 g.lineCap='round';g.lineJoin='round'
 r(97,165,30,46,d);r(99,173,7,34,m);r(96,174,32,9,i%2?k:b)
 if(i===0||i===1){
  if(!i)for(let s of [-1,1]){
   line(112+21*s,125,112+32*s,67,d,19)
   line(112+21*s,125,112+32*s,67,skin,11)
  }
  oval(112,135,36,40,d);oval(110,130,31,34,skin)
  for(let j=0;j<4;j++){r(80+16*j,106,17,37,d);r(83+16*j,104,12,33,skin);r(83+16*j,105,11,5,k)}
  line(143,147,108,137,d,22);line(142,146,108,136,skin,14)
  return
 }
 const handle=(t=k)=>{r(105,48,14,119,d);r(108,50,6,114,t)}
 if(i===2){
  r(79,40,66,119,d);r(84,46,56,93,grad(0,46,0,139,paper,f,m,b))
  oval(112,102,16,20,d);r(95,120,34,15,d);oval(112,148,5,5,paper);oval(93,53,4,4,paper)
 }else if(i===3||i===11){
  const t=i===3?b:f
  handle();glow(112,80,95,t,.6)
  line(112,30,112,118,t,24);line(112,32,112,116,paper,11)
 }else if(i===4){
  handle()
  poly([95,61,112,17,132,58,124,87,97,87],k,d,4)
  r(88,77,48,56,d);r(93,82,38,46,k);r(98,84,10,40,paper);glow(111,78,81,k,.55)
 }else if(i===5){
  handle();poly([30,47,51,29,97,17,152,20,196,53,112,134],f,d,5)
  for(let j=-4;j<=4;j++)line(112,139,112+18*j,33+1.7*j*j,k,4)
  star(111,62,30,30,5,.36,paper)
 }else if(i===6){
  handle();poly([107,26,160,16,218,35,201,62,218,89,166,72,107,87],b,d,6)
  star(155,48,27,26,5,.5,d)
 }else if(i===7){
  handle();poly([22,25,201,25,201,115,22,115],paper,d,7)
  star(110,68,72,45,8,.5,k,d,3);oval(110,66,19,18,d);oval(110,66,8,8,f)
 }else if(i===8){
  handle();poly([22,32,96,52,188,16,130,95,56,102],paper,d,6);poly([96,52,130,95,56,102],f)
  poly([109,94,146,39,178,64,150,60,140,92],k,d,4)
 }else if(i===9){
  handle();poly([116,19,171,19,132,65,163,65,71,146,94,83,64,83],k,d,6)
 }else{
  handle();poly([113,133,45,72,45,41,67,20,95,20,113,41,132,20,157,20,180,41,180,72],f,d,7)
  line(62,53,81,34,paper,10);glow(113,64,94,f,.4)
 }
 oval(111,153,26,22,d);oval(110,151,22,17,skin)
 for(let j=0;j<3;j++)line(95,140+9*j,118,142+9*j,m,4)
}
const source=new Image()
source.src=window.HouseFans48
let sheet
function atlas(){
 if(!sheet&&source.complete&&source.naturalWidth){
  const img=canvas(1344,1344),g=img.getContext('2d')
  g.drawImage(source,0,0)
  const p=brush(g)
  for(let i=0;i<12;i++){
   g.save();g.translate(i%6*224,896+Math.floor(i/6)*224)
   gesture(p,i);g.restore()
  }
  sheet=img
 }
 return sheet
}
// Hand-pixelled crowd for low-resolution worlds. Keep shoulders and the
// backs of heads as contiguous colour masses on a four-shade display.
let pixelSheet
function dots(){
 if(pixelSheet)return pixelSheet
 const sheet=canvas(1344,1344),g=sheet.getContext('2d')
 g.imageSmoothingEnabled=false
 const {r}=brush(g),outline='#100f25',shadow='#342240',trim='#ffeda3'
 g.save();g.scale(8,8)
 for(let id=0;id<24;id++){
  g.save();g.translate(id%6*28,Math.floor(id/6)*28)
  const base=['#e75269','#14bcbb','#e77939','#885de4','#ec5898','#43a4ed','#96cc61'][id%7]
  const mid=blend(base,shadow,.42),rim=blend(base,trim,.6)
  const hair=['#56345a','#7c3850','#3c366d','#af4b46','#994371'][id%5]
  const cap=[3,6,7,17,18,21].includes(id)
  const dome=(x,y,shape,color)=>shape.forEach((w,j)=>r(x-w,y+j,2*w,1,color))
  dome(14,15,[5,8,10,11,12,12,12,12,12,12,12,12,12],outline)
  dome(14,16,[4,7,9,10,11,11,11,11,11,11,11,11],mid)
  r(4,19,20,2,base);r(7,21,14,7,shadow);r(8,22,12,6,mid);r(11,22,6,1,rim)
  if(id%3===1){r(12,24,4,2,base);r(13,23,2,4,base)}
  const plumes=[1,12,16,19,20,23].includes(id)
  if(plumes)for(const x of [5,18]){
   r(x,2,5,9,outline);r(x+1,4,3,5,base);r(x+1,3,3,1,rim)
  }
  dome(14,3,[4,6,7,8,8,9,9,9,9,9,9,9,9,8,7,6,4],outline)
  dome(14,4,[4,6,7,7,8,8,8,8,8,8,8,7,7,6,4],hair)
  r(7,13,14,3,shadow);r(10,16,8,2,shadow)
  r(10,4,8,1,rim);r(8,5,12,1,base);r(7,6,3,2,base)
  if(cap){
   dome(14,3,[4,6,7,8,8,8,8,8,8],base);r(10,3,8,1,trim);r(8,4,7,1,rim)
   r(5,10,18,2,mid);r(10,10,8,3,outline);r(11,11,6,1,rim)
   if(id===7){r(1,10,26,3,outline);r(2,10,24,2,rim)}
   if(id===6||id===21){r(12,0,4,3,rim);r(11,1,6,2,base)}
  }else if([2,9,13,15].includes(id)){
   r(6,7,16,2,outline);r(6,7,16,1,rim)
   for(const x of [3,20]){r(x,9,5,8,outline);r(x+1,10,3,6,base);r(x+1,10,3,2,trim)}
   if(id===15){r(13,0,2,5,rim);r(12,0,4,2,trim)}
  }else if([4,5,11,14,22].includes(id)){
   for(const x of [6,22]){
    dome(x,6,[2,3,4,4,4,4,3,2],outline)
    dome(x,7,[2,3,3,3,3,2],hair);r(x-2,7,4,1,rim);r(x-1,8,1,2,base)
   }
   r(10,13,8,2,base);r(13,12,2,4,rim)
  }else if([1,19,20].includes(id)){
   dome(14,0,[2,3,4,4,4,4,4,4,4,3,3,2,2],mid)
   r(12,0,4,9,base);r(13,0,2,6,trim)
  }else{
   r(6,10,16,2,mid);r(6,10,16,1,rim);r(11,12,2,3,base);r(14,12,4,2,base)
  }
  g.restore()
 }
 g.restore()
 g.drawImage(atlas(),0,896,1344,448,0,896,1344,448)
 pixelSheet=sheet
 return sheet
}
return {halls,genres,stage,atlas,dots}
})()
