// Showtime. The painting is sampled above the vanishing point. A separate
// depth-sorted concert pass draws the actual dressed rig, audience and notes.
window.Show52=(()=>{
'use strict'
const venues=[
 ['Midnight Express','Dernier métro, des docks au quartier des néons.','Night rail from the docks to neon downtown.','#6bf8fa','#ff5494','#191232',1],
 ['Sugar Riot','La confiserie s’emballe et fait pleuvoir des bonbons.','A candy factory goes into sugar overload.','#ff92ae','#a3fff4','#31142c',3],
 ['Cassette Kingdom','Des vergers au château des étoiles en trois tableaux.','Cross the orchards and climb to the star castle.','#fff774','#57efd5','#1c1749',16],
 ['Blackwater Bay','Affronte le kraken dans une tempête en haute mer.','Weather a storm and face the deep sea kraken.','#6ef2e3','#ffa65a','#091c2c',8],
 ['Neon Drift','Convoi de course sur la route du soleil couchant.','Race a rolling festival into the sunset.','#ff4687','#67ebff','#16122e',22],
 ['Paper Panic','Un monde de découpages se déplie et prend son envol.','A cut-paper world unfolds and takes flight.','#ff9673','#fbecb7','#231d34',23],
 ['Ink District','Les cases se déchirent sous le trait du guitariste.','Tear through the panels of an ink adventure.','#fafafa','#f12b4e','#14101a',20],
 ['Moon Breaker','Échappe à la gravité au milieu des débris lunaires.','Lose gravity in a shower of lunar debris.','#99caff','#f6b7ff','#0f0f2d',6],
 ['Plastic Paradise','La chambre se transforme en festival miniature.','A toy room becomes a miniature festival.','#ffdd45','#35e8e3','#23172c',0],
 ['The Last Arcade','Les bornes se réveillent et débordent dans la salle.','The cabinets come alive and spill onto the stage.','#5effab','#fe61f0','#0e0d2a',27],
 ['Velvet Casino','Le jackpot illumine les rideaux de velours.','A jackpot lights up the velvet curtains.','#ffcd6d','#faf1c2','#28101d',18],
 ['Garden of Giants','Les bourgeons s’ouvrent, les lucioles se rassemblent.','Buds unfurl as the fireflies gather.','#aff794','#ffc1b4','#10202a',24]
].map(([name,fr,en,color,fill,ink,house],id)=>({id,name,fr,en,color,fill,ink,house,pixel:id===2||id===9}))
const celebrations=[['Étoile filante','Shooting star'],['Salto de feu','Fire flip'],['Pluie de médiators','Pick shower'],['Décharge','Discharge']].map(([fr,en])=>({fr,en}))
const pets=[['Mini satellite','Tiny satellite'],['Luciole','Firefly'],['Poussin','Chick'],['Fantôme','Ghost']].map(([fr,en])=>({fr,en}))
const {sin,cos,floor,min,max,abs,PI}=Math,tau=PI*2
const unit=x=>max(0,min(1,x)),ease=x=>(x=unit(x),x*x*(3-2*x))
const loop=(x,w)=>x-w*floor(x/w)
const gold='#ffcd51',cream='#fff9dc',night='#120f27'
const tint=(u,v,t)=>{
 const i=parseInt(u.slice(1),16),j=parseInt(v.slice(1),16)
 return 'rgb('+[16,8,0].map(k=>Math.round(((i>>k)&255)*(1-t)+((j>>k)&255)*t)).join(',')+')'
}
// All motion is a function of absolute beat and position. Seeking to the
// middle of a practice loop reproduces the same vista and lighting cues.
function paint(canvas,show,beat,progress,hype,span,preview=false){
 const c=canvas.getContext('2d'),W=span,L=-W*.5,R=W*.5
 const {id,color:lit,fill,ink}=show
 const p=progress,t=beat,pulse=(.5+.5*cos(t*tau))**3
 const a=ease((p-.15)/.38),b=ease((p-.6)/.31),spark=.28+.4*hype+.24*pulse
 c.setTransform(canvas.width/W,0,0,canvas.height/(preview?500:400),canvas.width/2,0)
 c.lineCap='round';c.lineJoin='round'
 const box=(x,y,w,h,k)=>{c.fillStyle=k;c.fillRect(x,y,w,h)}
 function done(k,edge,width){
  if(k){c.fillStyle=k;c.fill()}
  if(edge){c.strokeStyle=edge;c.lineWidth=width||2;c.stroke()}
 }
 function ball(x,y,r,k,edge,width,ry=r){
  c.beginPath();c.ellipse(x,y,r,ry,0,0,tau);done(k,edge,width)
 }
 function rect(x,y,w,h,r,k,edge,width){
  c.beginPath();c.roundRect(x,y,w,h,r);done(k,edge,width)
 }
 function poly(k,...pts){
  c.beginPath();c.moveTo(pts[0],pts[1])
  for(let j=2;j<pts.length;j+=2)c.lineTo(pts[j],pts[j+1])
  c.closePath();done(k)
 }
 function path(k,r,...pts){
  c.beginPath();c.moveTo(pts[0],pts[1])
  for(let j=2;j<pts.length;j+=2)c.lineTo(pts[j],pts[j+1])
  done(null,k,r)
 }
 function line(k,r,x,y,X,Y){path(k,r,x,y,X,Y)}
 function grad(y,Y,...list){
  const g=c.createLinearGradient(0,y,0,Y)
  list.forEach((v,i)=>g.addColorStop(i/(list.length-1),v));return g
 }
 function glow(x,y,r,k){
  const g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,k);g.addColorStop(1,k.slice(0,7)+'00');box(x-r,y-r,2*r,2*r,g)
 }
 function put(x,y,rot,s,draw,scaleY=s){
  c.save();c.translate(x,y);c.rotate(rot);c.scale(s,scaleY);draw();c.restore()
 }
 function star(x,y,r,k,n=4,tilt=0){
  c.beginPath()
  for(let i=0;i<n*2;i++){const v=i*PI/n+tilt,z=i%2?r*(n===4?.24:.5):r;c.lineTo(x+sin(v)*z,y-cos(v)*z)}
  c.closePath();done(k)
 }
 function scatter(count,draw){
  for(let j=0;j<count;j++)draw(L+loop(33+j*183.3+t*(1+j%7),W),loop(23+j*51.95-t*(1+j%3),254),j)
 }
 function field(...palette){box(L,0,W,400,grad(0,290,...palette))}
 function floorDeck(color,trim,base,half=302,div=7){
  const h=min(half,W*.41),H=h*1.39
  if(id===1||id===7||id===10||id===11){
   const radius=H*.95
   ball(0,294,radius,base,ink,4,65)
   ball(0,278,radius,color,trim,5,61)
   ball(0,278,radius*.78,null,trim,2,50)
   for(let i=0;i<=20;i++){
    const angle=i*PI/20,x=cos(angle)*radius*.94,y=292+sin(angle)*56
    if(id===1)ball(x,y-5,14,cream,null,0,9)
    if(id===7)rect(x-6,y-7,12,5,2,(i+floor(t))%4===0?cream:lit)
    if(id===10)ball(x,y-4,5,i%3===0?cream:gold)
    if(id===11)ball(x,y-6,13,i%2?'#73bf42':'#398c56',ink,1,8)
   }
   return
  }
  poly(base,-H,307,H,307,H,354,-H,354)
  poly(color,-h,237,h,237,H,311,-H,311)
  for(let j=1-div;j<div;j++){
   const x=h*j/div;line('#19102977',2,x,237,x*1.39,310)
  }
  box(-H,310,H*2,6,trim);box(-H,346,H*2,4,'#080e1a80')
  if(id===3)for(let d of [-1,1]){
   for(let j=1;j<=4;j++)ball(d*j*66,329,11,ink,gold,3)
   path('#452434',7,d*H,310,d*H*.89,278,d*h,233)
  }else if(id===4||id===8||id===6){
   for(let j=-5;j<=5;j++)poly(j%2?lit:fill,j*H/6-27,319,j*H/6,319,j*H/6+22,340,j*H/6,340)
  }else if(id===0){
   for(let j=-6;j<=6;j++)rect(j*H/7-17,320,34,18,4,j%2?'#77c1ce':lit,ink,2)
  }else if(id===9){
   for(let j=-19;j<=19;j++)box(j*15-3,320,6,6,j%3?trim:fill)
  }
 }
 function city(baseline,n,speed,base,accent){
  const w=68
  for(let j=-1;j<n+1;j++){
   const x=L+loop(j*w-t*speed,w*(n+2))-w,h=32+loop(j*115+21,125),y=baseline-h
   box(x,y,w-3,h,base);box(x+5,y-6,20,7,base)
   for(let k=0;k<3;k++)for(let m=0;m<h/22;m++)if((k*j+m)%4!==0)box(x+8+k*18,y+7+m*21,9,5,accent)
  }
 }
 function starfield(){
  scatter(60,(x,y,j)=>j%9?ball(x,y,j%3===1?1.9:1,'#fff7d790'):star(x,y,3.8+sin(j+t*.33)*2,cream))
 }
 function note(x,y,size,k){
  ball(x,y,size,k,null,0,size*.65);line(k,size*.33,x+size*.85,y,x+size*.85,y-3*size)
  poly(k,x+size*.8,y-3*size,x+size*2,y-2*size,x+size,y-1.72*size)
 }
 const stage=()=>{
 switch(id){
 case 0:{ // airborne commuter line, crossing the river into the lit-up city
  field(tint('#150f36','#30326c',a),tint('#3a50a6','#a05192',b),'#f39b89')
  starfield();glow(-210,83,104,'#ffd6d878');ball(-210,83,42,'#fee5d0')
  for(let j=0;j<6;j++)box(-266,81+j*8,116,1+j*.51,'#72418266')
  const count=Math.ceil(W/68)
  city(246,count,2+2*a,'#503371','#ed75ce91');city(273,count,13,'#231941','#a1f9ffbd')
  for(let j=0;j<11;j++){
   const x=L+loop(226*j-t*29,2486),h=76+44*sin(j*17)
   box(x,h,43,194,'#16102a');box(x-3,h,3,164,lit)
   box(x+13,h-21,9,22,ink);line(fill,2,x+18,h-55,x+18,h);ball(x+18,h-55,3,fill)
   for(let i=0;i<4;i++)box(x+6+i*8,h+21,4,40,fill)
  }
  for(let i=0;i<6;i++)line('#e6fdff72',1,L,94+i*31,R,94+i*31)
  for(let i=0;i<6;i++){
   const x=L+loop(i*443-t*147,2658)
   path('#0b0f26',8,x,250,x,43,x-83,43);path(ink,4,x,112,x-61,45)
   box(x-66,45,42,7,cream);glow(x-49,52,45,'#7defff77')
  }
  rect(L-6,233,W+12,124,34,grad(233,340,'#b4e9ff','#476090','#211832','#e35971'),ink,4)
  for(let j=0;j<30;j++){
   const x=76*j-1104
   rect(x,268,61,42,6,'#120e29');rect(x+4,272,53,28,4,j%6?lit:cream)
   poly('#17618fa0',x+4,300,x+38,272,x+50,272,x+15,300)
  }
  box(L,316,W,8,fill)
  floorDeck(grad(238,311,'#3b4378','#15112e'),lit,ink,254)
  for(const d of [-1,1])put(220*d,234,0,d,()=>{
   rect(-21,-96,52,104,6,ink,lit,3);for(let j=0;j<3;j++)rect(-15,-90+j*32,39,25,3,j===2?lit:'#352440')
   path(cream,4,16,-85,2,-77,16,-70);path(cream,4,16,-53,2,-45,16,-38)
  },1)
  break
 }
 case 1:{
  field('#f76799','#ffbe94','#ffd3f2')
  for(let j=0;j<21;j++){
   const x=j*120-1140,h=84+j%4*28
   rect(x,h,99,167,38,j%2?'#f87c9a':'#e45986');rect(x+10,h+14,15,39,7,'#ffd3eb')
  }
  for(const d of [-1,1])put(d*240,217,0,d,()=>{
   for(let j=0;j<3;j++){
    const x=j*168,y=(j===1?-180:-130)-25*a
    rect(x,y-8,110,168,31,grad(y,y+163,'#f1f7fb','#67dfdf','#478ac6'),'#762e65',5)
    for(let k=0;k<3;k++)ball(x+55,y+21+k*38,19,'#683464','#fbe0ef',4)
    rect(x-8,y+134,131,37,9,'#de4d65','#80254d',4)
    for(let i=0;i<4;i++)rect(x+19+i*24,y+143,14,15,4,i===floor(t)%4?cream:gold)
    rect(x-8,y-4,126,25,10,cream);for(let i=0;i<4;i++)ball(x+10+29*i,y+16,19,cream)
   }
   const spin=t*.23*d
   line(cream,12,-36,-68,-36,58)
   put(-36,-69,spin,1,()=>{
    ball(0,0,55,'#fc558b','#972a78',4)
    for(let i=0;i<8;i++){
     c.rotate(PI/4);c.beginPath();c.moveTo(0,0);c.bezierCurveTo(34,-61,15,-20,53,0);c.arc(0,0,53,0,.37);done(cream)
    }
    ball(-16,-31,14,'#ffffffa1')
   })
  },1)
  box(L,257,W,101,grad(257,317,cream,'#fda063','#db4365'))
  floorDeck(grad(238,312,'#c94887','#81265c'),cream,'#de5675')
  for(let i=-7;i<=7;i++)rect(i*48-6,269+60*Math.sqrt(1-(i/8)**2),16,12+(i%3)*5,8,cream)
  for(let i=0;i<12+45*a+55*b;i++){
   const x=L+loop(i*173-t*14,W),y=loop(i*41+t*(12+i%4),245)
   if(abs(x)>97)put(x,y,t*.22+i,1,()=>rect(-3,-9,7,17,3,[lit,cream,fill,gold,'#8e3181'][i%5]))
  }
  break
 }
 case 2:{ // A side-scrolling cartridge with a palette shift and castle reveal
  field(tint('#309deb','#22174a',a),tint('#96fdec','#8d6ceb',a),tint('#fffebf','#ffc381',b))
  if(a>.55)starfield()
  for(let j=0;j<20;j++){
   const x=L+loop(146*j-t*8,2920),y=47+j%5*18
   box(x,y,122,13,cream);box(x+9,y-13,76,13,cream);box(x+21,y-27,38,14,cream)
  }
  for(let j=0;j<18;j++){
   const x=L+loop(j*148-t*15,2664)-121,y=94+loop(j*132,131)
   const base=tint('#21985a','#5436a7',a),light=tint('#9ffc48','#f785df',a)
   box(x,y,166,174,ink);box(x+6,y+7,154,156,base);box(x+6,y+6,105,151,light)
   box(x+17,y+19,12,33,cream);box(x+29,y+12,12,10,cream)
  }
  for(const d of [-1,1])put(d*251,235,0,d,()=>{
   const y=103-110*a-86*b
   box(-64,y,142,185,ink);box(-56,y,126,184,'#9c659e')
   for(let j=0;j<3;j++){
    const x=j*56-62,h=y+16*(j%2)
    box(x,h,42,70,ink);box(x+5,h+5,32,50,'#fde19d')
    for(let i=0;i<6;i++)box(x+i*4-7,h-8*i-8,56-8*i,9,i%2?'#f2547b':'#d12663')
    box(x+17,h+13,11,26,ink)
    box(x+20,h-67,4,21,cream);box(x+23,h-67,19,10,lit)
   }
   put(-84,-95+13*sin(t*1.55),.12,1,()=>{box(-28,-19,56,39,ink);box(-21,-25,42,51,ink);box(-21,-16,42,31,gold);box(-13,-19,25,39,lit);box(-5,-12,10,24,'#b55d12')})
  },1)
  for(let j=-18;j<18;j++){
   const x=j*71,y=269+min(36,Math.abs(j)*9)
   box(x,y,71,97,'#723c4e');box(x,y,65,43,'#d16954')
   box(x,y-30,71,36,ink);box(x,y-25,71,27,'#2bad78');box(x,y-25,71,10,'#b4ff42')
   box(x+12,y+10,12,12,gold)
  }
  floorDeck('#76529c',lit,ink,231)
  for(let j=-8;j<8;j++)box(j*40,311,39,19,j%2?'#5af5f3':'#ef78b9')
  break
 }
 case 3:{
  field(tint('#463266','#0c1427',a),'#367ca1','#efb98d')
  ball(197,71,48,'#ffe7ab');glow(197,71,120,'#ffe7ab55')
  for(let i=0;i<14;i++)ball(i*180-1120,8+i%4*11,132,'#132b4acc',null,0,25+i%3*7)
  for(let j=0;j<4;j++){
   const y=158+j*32
   box(L,y,W,55,['#0a5266','#0a424e','#0b3b4e','#173152'][j])
   for(let i=0;i<30;i++){
    const x=L+loop(i*98+t*13+j*39,2940)-54,h=13+5*sin(i+t)+9*a
    ball(x,y,59,fill,null,0,h+3);ball(x,y+4,59,'#2db5b0',null,0,h)
    ball(x,y+6,60,'#09556c',null,0,h)
   }
  }
  for(const d of [-1,1])put(d*211,233,0,d,()=>{
   path('#653954',15,21,29,33,-207)
   path('#29182f',4,31,-201,-54,11,12,-89,177,-74,33,-199)
   poly(cream,42,-185,61,-152,153,-132,174,-88,36,-101)
   poly('#e24355',42,-184,48,-163,132,-135,86,-168)
   const y=38-115*a-106*b
   for(let j=0;j<3;j++){
    const reach=85+j*121
    for(let k=21;k>=0;k--){
     const u=k/21,x=reach+40*sin(t*.44+u*5+j),z=y+(227-y)*u-61*cos(u*3.14)*b+16*sin(t*.72+j)
     ball(x,z,9+u*26,'#853378','#321339',2);ball(x-9-u*19,z,3+u*6,'#ff926e')
    }
   }
   if(b>.12){
    const h=57-b*113
    ball(278,h,97,'#5b2154',ink,5)
    for(const d of [-1,1]){ball(278+d*33,h-37,23,fill);ball(278+d*31,h-41,10,ink,null,0,19)}
   }
  },1)
  floorDeck(grad(235,309,'#e79661','#9a4737'),gold,'#512832',237)
  for(let j=-3;j<4;j++)line('#562428',2,-277,279+9*j,277,279+9*j)
  for(let j=0;j<62*a;j++){const x=L+loop(43*j-t*18,W),y=loop(36*j+72*t,242);line('#dcffff9c',1.5,x,y,x-5,y+21)}
  break
 }
 case 4:{
  field(tint('#38145c','#14184a',b),'#d33b90','#ff9755')
  const y=69+79*a
  ball(-204,y,72,grad(y-72,y+50,'#fff49d','#ff4d59'))
  for(let i=0;i<7;i++)box(-286,y-5+i*10,164,2+i*.67,'#933477')
  city(208,Math.ceil(W/68),.47,'#291953','#c55dde')
  poly('#1b103b',L,400,-111,172,111,172,R,400)
  for(const d of [-1,1])put(0,0,0,d,()=>{
   for(let j=1;j<6;j++)line(j%2?lit:fill,2,j*14,173,j*214,400)
   for(let j=0;j<15;j++){
    const r=((j+loop(t*.24,1))/15)**2
    box(0,170+184*r,R,1.2+3*r,fill+'6b')
    const x=133+r*698,y=47+98*r
    line('#2a1648',5,x,180+107*r,x,y);line(lit,4,x,y,x-41,y-27);glow(x-39,y-24,24,'#ff3185a0')
   }
   for(let j=0;j<3;j++)put(217+j*147+16*sin(t*.25+d*j),192+j*22+11*cos(t*.3+j+d),0,.7+j*.3,()=>{
    const k=[fill,lit,gold][j]
    poly(k,-69,0,-33,-37,25,-37,64,-6,85,0,85,41,-74,41)
    poly(ink,-51,-9,-30,-33,22,-33,51,-9)
    box(-67,4,149,31,ink);box(-49,8,109,6,lit);box(-12,20,33,14,cream)
    for(const s of [-1,1]){box(55*s-12,7,24,9,'#ff4623');glow(55*s,11,26,'#ff5656cc')}
   })
  },1)
  floorDeck(grad(232,312,'#56398f','#19143a'),lit,'#201323',218)
  for(const d of [-1,1]){
   box(d*163-65,304,130,36,night);box(d*163-58,309,116,13,lit)
   for(let j=0;j<6;j++)box(d*163-56+j*20,309,4,13,cream)
  }
  break
 }
 case 5:{
  field('#f19477','#fcdaac','#fff4d0')
  for(let j=0;j<14;j++){
   const x=173*j-1120
   const y=58+loop(j*123,104)-a*52
   poly('#c86b55',x-139,288,x,y,x+151,288);poly('#fbba83',x,y,x+151,288,x+46,288)
   poly(cream,x-37,y+(288-y)*.27,x,y,x+54,y+(288-y)*.36,x+24,y+35,x+2,y+49,x-16,y+28)
  }
  for(let j=-9;j<9;j++){
   const x=j*121,y=162+36*sin(j*2+t*.06)
   poly('#184561',x-161,292,x,y,x+201,292);poly('#418999',x,y,x+83,292,x+207,292)
  }
  const birds=(x,y,r,k)=>put(x,y,-.22+sin(t*.31+k)*.14,r,()=>{
   const flap=42+29*sin(t*.72+k)
   poly(cream,-68,-22,56,0,-18,15,-26,1)
   poly('#d95548',-29,-3,-28,-flap,37,5,-19,17)
   poly('#fb9774',-25,1,37,5,-28,-flap);poly('#efce94',-22,0,6,30,25,0,63,-9)
   poly('#ab2f44',6,30,25,0,37,5)
  })
  for(let j=0;j<7+15*b;j++)birds(L+loop(j*181+t*12,W),41+loop(33*j,141),.35+.25*sin(j),j)
  for(const d of [-1,1])birds(d*209,152-32*a,1.06+.36*b,d)
  floorDeck('#44859a',cream,'#102f49',261)
  for(let i=-7;i<7;i++){const x=i*52;poly(i%2?'#f58763':'#ffdb9f',x,309,x+52,309,x+26,341);poly('#6c3350',x,309,x+13,309,x+26,341)}
  break
 }
 case 6:{
  field('#fffefb','#dddbda','#8e9093')
  for(let j=-134;j<134;j++)line('#1c18242d',1.4,j*8,0,j*8-126,273)
  for(const d of [-1,1])put(0,0,0,d,()=>{
   for(let i=0;i<60;i++){
    const x=147+loop(109*i,810),y=loop(i*51,273)
    line(night,1+i%4,x,y,x+45+119*(i%7)+88*b,y+(y-139)*1.7)
   }
   put(233,135,-.2,.83+.24*a,()=>{
    poly(night,-100,-95,97,-114,77,64,-135,97)
    poly(cream,-92,-88,89,-105,70,56,-125,86)
    poly('#181525',-116,58,-79,-48,79,-81,72,18)
    ball(1,-8,46,cream,ink,3);ball(-7,-8,34,fill,ink,6);ball(-17,-11,19,ink)
    star(-4,-19,16,cream);line(ink,13,-79,-43,73,-80)
    line(ink,6,-60,-69,56,-96)
    poly(fill,-112,103,-91,63,57,23,24,62)
   })
   for(let i=0;i<3;i++)path('#171520',4,384+i*23,119,448+i*29,177,321+i*26,222)
  },1)
  floorDeck('#fffdf6',fill,ink,249)
  for(let i=0;i<14;i++)poly(ink,-288+41*i,236,-268+41*i,236,-240+41*i,266)
  break
 }
 case 7:{
  field('#0a1034','#301e65','#ae74b7')
  starfield();glow(-237,120,210,'#7777ffac')
  put(-232,109+50*b,-.38,1,()=>{
   ball(0,0,178,null,'#e2c8f763',24,31)
   ball(0,0,89,grad(-83,75,'#eeedf9','#97abfa','#624fbd','#181038'),'#edeaff',3)
   c.beginPath();c.arc(0,0,81,.21,1.1);done(null,'#a493e4',8)
   c.beginPath();c.ellipse(0,0,178,31,0,0,PI);done(null,'#f5c7fcda',8)
  })
  ball(244,104,48,'#edd7f0');ball(226,89,44,'#301e65')
  function rock(x,y,r,s){
   put(x,y,s,r,()=>{
    poly('#af9eb6',-21,8,-8,-18,12,-17,24,-6,10,16,-12,13)
    poly('#563f78',-21,8,-3,5,24,-6,10,16,-12,13)
    poly('#e9e1fb',-21,8,-8,-18,12,-17,-4,-8)
   })
  }
  for(let j=0;j<32;j++){
   const x=L+loop(j*51+13*t,W),y=211+abs(j%6)*5-(54+loop(j*76,144))*a+18*sin(t*.24+j)
   if(abs(x)>105)rock(x,y,.19+loop(j*5.7,11)*.049,t*.06+j)
  }
  for(const d of [-1,1])put(d*206,206-96*a-54*b+9*sin(t*.23+d),t*.04*d,d,()=>{
   for(let j=-1;j<2;j+=2){
    rect(j*66-39,-19,78,38,3,'#323985',lit,3)
    for(let i=-3;i<=3;i++)line('#acaffe',1,j*66+i*9,-17,j*66+i*9,17)
   }
   rect(-30,-32,60,64,6,'#f2ce77',ink,3)
   ball(0,-37,31,cream,ink,3,8);line(cream,3,0,-37,0,-53);ball(0,-54,5,fill)
   box(-27,7,54,18,'#95629d')
   for(let i=0;i<3;i++)ball(-14+i*14,-8,4,ink)
  },1)
  poly('#6f6193',L,267,L+189,193,-221,238,-90,228,77,213,211,232,R-74,178,R,257,R,379,L,379)
  floorDeck(grad(235,312,'#759fc7','#233052'),lit,'#171332',282)
  for(const d of [-1,1])for(let j=0;j<4;j++)rock((327+j*93)*d,243+13*sin(j),1.4,j*.81)
  break
 }
 case 8:{
  field('#599fe1','#8fe1f4','#d8f2f6')
  for(let i=-8;i<=8;i++){
   box(158*i-6,0,13,255,'#3479bc33')
   for(let j=0;j<3;j++)star(158*i+77,53+85*j,21,'#fff4beab',5,.4)
  }
  rect(-154,18,308,249,7,'#68caf9','#ffe7be',14)
  box(-151,168,302,96,'#91be68')
  box(-7,16,14,244,cream);box(-143,92,286,12,cream)
  for(const d of [-1,1])put(d*203,244,0,d,()=>{
   rect(-36,-271,196,223,29,d===1?'#ff6453':'#ffc535',ink,5)
   for(let j=0;j<4;j++)rect(-21+43*j,-256,13,182,6,'#ffc383')
   put(38,-116-42*b+10*sin(t*.27+d),.13*d,1,()=>{
    for(const d of [-1,1]){
     ball(d*51,-45,33,'#aa6135',ink,5)
     ball(d*51,-45,19,'#f5bb73')
    }
    ball(0,0,69,'#cb8248',ink,5,62)
    ball(0,22,34,'#f7d494',null,0,25)
    for(const d of [-1,1]){ball(d*29,-6,10,ink);ball(d*31,-8,4,cream)}
    ball(0,11,13,night,null,0,9)
    path(ink,4,-12,26,0,31,12,26)
   })
   for(let j=0;j<7;j++){
    const x=j*89-39
    for(let i=0;i<1+(j+1)%3+3*a;i++){
     const y=6-i*44+max(0,(i-1-(j+1)%3)-a*2)*29+(j<2?109:0)
     const k=[gold,'#ff5948','#48dc87','#357afe'][(i+j)%4]
     rect(x+4,y-8,27,14,3,k,ink,2);rect(x+51,y-8,27,14,3,k,ink,2)
     rect(x,y,88,44,4,k,ink,3);box(x+7,y+4,62,5,'#ffffff7a');box(x+4,y+32,80,9,'#1a133c55')
    }
   }
  },1)
  floorDeck('#1762af',gold,'#bc3044',239)
  for(let j=-5;j<=5;j++)ball(j*48,298,20,lit,'#a95f16',3,6)
  break
 }
 case 9:{
  field('#171031','#411b53','#241945')
  for(let i=0;i<96;i++)box(L,4*i,W,2,'#03002057')
  for(const d of [-1,1])put(d*214,249,0,d,()=>{
   for(let j=4;j>=0;j--){
    const x=j*137,y=-181+j*22
    const k=[lit,fill,'#ffa032','#7bbefe','#ff5f49'][j]
    poly('#130c28',x-77,41,x-77,y-55,x+53,y-55,x+79,y-4,x+73,40)
    box(x-71,y-49,137,39,k);box(x-57,y-41,111,23,ink)
    for(let i=-3;i<=3;i++)box(x+i*14-4,y-36,9,13,i%2?k:cream)
    rect(x-60,y,118,97,7,'#131d3a',k,4)
    for(let i=0;i<12;i++)box(x-57,y+i*8+4,113,3,k+'26')
    const pixels=['000101000','001111100','011010110','111111111','101111101','101000101','000101000']
    const n=(1+.6*a+.4*b),U=7*n
    const cx=x-68*b,cy=y+18-(33+24*cos(t*.39+j))*b
    for(let r=0;r<pixels.length;r++)for(let q=0;q<9;q++)if(pixels[r][q]==='1')box(cx+(q-4.5)*U,cy+r*U,U,U,k)
    box(x-69,y+110,138,23,k);line(cream,6,x-34,y+118,x-37,y+99);ball(x-37,y+94,10,'#ff4657')
    box(x-53,y+134,106,89,ink)
   }
  },1)
  floorDeck('#36184f',fill,ink,219)
  for(let j=-10;j<=10;j++)box(j*25-6,302-22*(.5+.5*cos(j*.7+t)),12,26,j%3?lit:fill)
  break
 }
 case 10:{
  field('#4b0925','#940e2d','#e24839')
  for(let i=-18;i<=18;i++)ball(i*72,55,45,grad(0,226,'#710924','#c21e3b','#420d2c'),'#460922',5,231)
  for(const d of [-1,1])put(d*236,0,.07*d,d,()=>{
   for(let i=0;i<4;i++){
    const x=i*172
    rect(x-88,36,151,219,28,'#49102c',gold,9)
    rect(x-70,67,115,130,16,'#291123',cream,4)
    for(let j=0;j<3;j++){
     const pos=loop(t*32*(1-ease((p-.66-j*.05)/.12))+74*i+37*j,79)
     const y=113+(pos>40?pos-79:pos)
     const u=x-65+j*36
     box(u,73,32,116,grad(73,187,'#bf8f63',cream,'#bc8057'))
     if(b>.8||j===1)star(u+16,y,15,'#e6413b',5)
     else note(u+11,y+8,8,ink)
    }
    for(let j=-3;j<=3;j++)ball(x-14+j*18,51,5,(j+floor(t*2))%2?cream:gold)
    line(ink,6,x+74,125,x+96,75);ball(x+96,74,16,'#ce223e',gold,3)
   }
  },1)
  for(let j=0;j<22;j++)ball(L+W*j/21,-24,101,'#a41434',gold,5,57)
  floorDeck(grad(237,311,'#822033','#4e1021'),gold,'#5c1c27',257)
  for(let j=-3;j<4;j++)poly('#fff3cf',j*61-23,309,j*61,290,j*61+21,309)
  for(let j=0;j<66*b;j++){
   const x=L+loop(j*71+t*3,W),y=loop(j*37+t*23,240)
   if(abs(x)>102)ball(x,y,7,gold,'#c96c18',2,2+5*abs(cos(j+t*.5)))
  }
  break
 }
 case 11:{
  field(tint('#3ebbbd','#1c3462',b),tint('#a2ead6','#29717b',b),tint('#fbe99e','#0d4559',b))
  scatter(34,(x,y,j)=>ball(x,y,9+j%4*9,'#fffccb26'))
  for(let j=-8;j<=8;j++){
   const x=j*126,h=83+loop(913*j,103)
   put(x,h,sin(j+t*.08)*.42,1,()=>{
    ball(0,172,65,j%2?'#5dbe88':'#6eb461',null,0,164)
    line('#c3ea93',4,0,12,0,236)
    for(let n=0;n<3;n++)path('#b6df8d',3,-48,81+n*44,0,123+n*44,48,81+n*44)
   })
  }
  for(const d of [-1,1])put(206*d,225,sin(t*.12+d)*.092,d,()=>{
   for(let j=3;j>=0;j--){
    const h=-119-(j%2?33:0)+16*sin(j),x=147*j
    path('#336a56',15,x+22,88,x-16,-41,x,h)
    put(x,h,cos(j+t*.08)*.2,.7+j%2*.31,()=>{
     const petals=j%2?fill:'#fff9ae'
     for(let i=0;i<9;i++){
      c.rotate(tau/9);ball(0,26+27*a,20+6*a,petals,'#f2a46a',2,27+16*a)
      line('#fff5e5',4,0,33,0,48+24*a)
     }
     ball(0,0,36,'#ffab48','#ab5c33',3);ball(-8,-11,13,'#ffea88')
     for(let i=0;i<9;i++)ball(27*cos(i*tau/9),27*sin(i*tau/9),3,'#e9733c')
    })
   }
  },1)
  floorDeck('#226858',lit,'#183744',254)
  for(let j=-8;j<=8;j++)put(j*36,294,sin(j)*.52,1,()=>ball(0,0,32,j%2?'#71c54b':'#449367','#20533b',2,12))
  scatter(13+28*b,(x,y,j)=>{glow(x,y,19,'#ffff8b9c');ball(x,y,2+sin(j+t)*.84,cream)})
  break
 }
 }
 }
 stage()
 // All decks meet the actor at y=281. This wash makes light and dark
 // cosmetics readable against every sky without covering the character.
 const shadow=c.createRadialGradient(0,153,22,0,153,176)
 shadow.addColorStop(0,ink+'a1');shadow.addColorStop(1,ink+'00')
 box(-176,-23,352,352,shadow)
 for(let side of [-1,1]){
  const x=side*(150+31*sin(t*.17))
  c.save();c.globalAlpha=.5+.5*spark
  poly(grad(0,295,lit+'09',lit+'39'),x-7,-1,x+7,-1,side*106,288,-side*53,288)
  c.restore()
 }
 if(preview){
  ball(0,280,108,'#07061578',null,0,13)
  const art=show.pixel?Auditorium.dots():Auditorium.atlas(),h=Auditorium.halls[show.house]
  box(L,339,W,161,ink)
  for(let row=0;row<3;row++){
   const size=71+row*23
   for(let j=-16;j<=16;j++){
    const x=j*size*.58+row%2*31,y=317+row*44+8*sin(j+row)
    if(x<L-size||x>R+size)continue
    if(art){
     const tile=h.guests[(100*h.guests.length+j+row*7)%h.guests.length]
     c.drawImage(art,tile%6*224,floor(tile/6)*224,224,224,x-size/2,y,size,size)
    }else ball(x,y+12,size*.31,ink)
   }
  }
  box(L,314,W,186,grad(314,500,ink+'14',ink+'be'))
 }
}
// Only the full-size venue viewer mounts the equipped artist. Reuse the
// existing portrait rig and GL context rather than 12 independent renderers.
function artist(canvas){
 if(canvas.id!=='stage52'||!canvas.isConnected||!window.Shop||!window.Career)return
 if(canvas.parentElement.classList.contains('showFrame52'))return
 const frame=document.createElement('div'),lead=document.createElement('div')
 frame.className='showFrame52'
 frame.style.cssText='position:relative;overflow:hidden;border-radius:.7vw;margin:2.1vh 0'
 canvas.style.margin='0'
 canvas.replaceWith(frame);frame.append(canvas,lead)
 lead.className='preview41'
 const v=Shop.skin()
 lead.style.cssText='inset:1% 29% auto;height:'+(v?.three?64:v?60:56)+'%;pointer-events:none;filter:drop-shadow(0 .5vh .46vh #0a092058)'
 lead.innerHTML=Shop.closet.render(Shop.closet.snapshot())
 Shop.mounted()
}
function preview(canvas,index,progress=.45){
 if(!canvas||!venues[index])return
 const span=max(830,500*canvas.width/max(1,canvas.height))
 paint(canvas,venues[index],progress*142,progress,.58,span,true)
 artist(canvas)
}
let last='',surface,activeHall
function frame(index,aspect,beat,progress,hype,motion,width){
 const show=venues[index]
 if(!show)return null
 if(!surface)surface=document.createElement('canvas')
 const span=min(2600,max(1040,1000*aspect))
 const w=show.pixel?Math.round(span*.39):Math.min(1440,width)
 const stamp=motion?Math.floor(beat*11):Math.floor(progress*15)
 const key=[stamp,w,span,index,motion].join('/')
 const redraw=last!==key
 if(redraw){
  if(surface.width!==w||surface.height!==Math.round(w*400/span)){
   surface.width=w;surface.height=Math.round(w*400/span)
  }
  paint(surface,show,motion?beat:0,progress,motion?hype:.2,span)
  last=key
  const hall=Auditorium.halls[show.house]
  activeHall={...hall,key:show.color,fill:show.fill,ink:show.ink,pixel:show.pixel}
 }
 return {surface,hall:activeHall,redraw}
}
return {venues,preview,frame,celebrations,pets,artist52:artist}
})()
