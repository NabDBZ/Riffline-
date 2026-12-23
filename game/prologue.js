// « La marée muette » • La partition et les plans partagent une horloge à 120 BPM.
window.Prologue=(()=>{
'use strict'
const duration=42, chapters=[
 {name:'Quai pirate',text:'À Port-Cassette, même les mouettes ouvrent le bec dans le vide. Nacre te tend un jack. « Aide-moi à réveiller les amplis du quai. »',
 after:'Les amplis vibrent. Sous les planches, un câble plonge en pleine mer. Pogo vérifie son bon de livraison. « Ah. Ça disait bien au sous-sol. »'},
 {name:'Récif cathodique',text:'Au fond, les télés du récif affichent toutes le même crabe. « Bitume à la basse ! Envoie ton riff, je le relaie jusqu’au phare. »',
 after:'Les écrans battent à l’unisson. Dans la digue, les deux bords de la faille vibrent et se rapprochent. Nacre sourit. « On va les souder. »'},
 {name:'Phare inversé',text:'Vigie hésite, la main sur la vanne. S’il libère les voix trop tôt, le port sera noyé. « Donne-moi un accord qui tienne et j’ouvre ! »',
 after:'La basse plaque les rochers l’un contre l’autre. Ton dernier accord les fond en une veine de verre. Vigie ouvre la vanne. Le port reprend son souffle.'}
], ending='La première voix à revenir est celle d’une mouette. Pogo retourne la cassette. Sur la face B, quelqu’un chuchote « Ici la Lune. Vous nous recevez ? »'
const {sin,cos,PI}=Math, TAU=2*PI,unit=t=>Math.max(0,Math.min(1,t)),ease=t=>{t=unit(t);return t*t*(3-2*t)},out=t=>1-(1-unit(t))**3
const ink='#09112a',navy='#17304a',ice='#dbfff7',mint='#60ffea',gold='#ffcf43',sun='#ffda77',hot='#ff6555',rose='#ff7080',lilac='#8947ff',paper='#fff5d7'
let c,active
const paths=new Map()
function at(x,y,s,r,draw,sy=s){c.save();c.translate(x,y);c.rotate(r);c.scale(s,sy);draw();c.restore()}
function fade(a,draw){if(a<=0)return;c.save();c.globalAlpha*=unit(a);draw();c.restore()}
function grad(x,y,X,Y,...colors){let g=c.createLinearGradient(x,y,X,Y);colors.forEach((k,i)=>g.addColorStop(i/(colors.length-1),k));return g}
function wash(a,b,d){c.fillStyle=grad(0,0,0,900,a,b,d);c.fillRect(0,0,1600,900)}
function glow(x,y,r,col){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)}
function fill(k,b,w){if(k){c.fillStyle=k;c.fill()}if(b){c.lineWidth=w;c.strokeStyle=b;c.stroke()}}
function oval(x,y,rx,ry,k,b,w=4){c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);fill(k,b,w)}
function rect(x,y,w,h,k,r=0,b,l=4){
 if(!r&&!b){c.fillStyle=k;c.fillRect(x,y,w,h);return}
 c.beginPath();if(c.roundRect)c.roundRect(x,y,w,h,r);else c.rect(x,y,w,h);fill(k,b,l)
}
function path(d,k,b,w=4){let p=paths.get(d);if(!p)paths.set(d,p=new Path2D(d));if(k){c.fillStyle=k;c.fill(p)}if(b){c.strokeStyle=b;c.lineWidth=w;c.stroke(p)}}
function line(k,w,...pts){c.beginPath();c.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);fill(null,k,w)}
function label(str,x,y,h,k,max=1500,weight=900,style=''){c.textAlign='center';c.textBaseline='middle';c.font=style+' '+weight+' '+h+'px "Avenir Next","Helvetica Neue",sans-serif';c.fillStyle=k;c.fillText(Lang.text(str),x,y,max)}
function flash(x,y,s,k=paper){at(x,y,s,0,()=>path('M0 -50 Q4 -4 28 0 Q4 4 0 50 Q-4 4 -28 0 Q-4 -4 0 -50Z',k))}
function burst(x,y,t,col=mint){
 for(let i=0;i<19;i++){let a=i*2.4,r=65+52*(i%4)+t*270;line(col,5+3*(i%3),x+cos(a)*r,y+sin(a)*r,x+cos(a)*(r+130),y+sin(a)*(r+130))}
}
function say(t,who,txt,col=mint){
 at(800,744+28*(1-out(t*4)),1,0,()=>{
  const w=Math.max(500,Math.min(1420,txt.length*20+105))
  c.save();c.transform(1,0,-.13,1,0,0)
  rect(-w/2,-43,w,88,'#070d22f2',6);rect(-w/2,-43,9,88,col)
  rect(-w/2-10,-76,185,40,col,4);c.restore()
  label(who,-w/2+90,-54,26,ink,160);label(txt,0,5,38,paper,w-62,700)
 })
}
function tape(t,detail=false){
 rect(-89,-54,178,110,ink,11);rect(-89,-60,178,110,'#3df4e6',11,ink,6)
 rect(-80,-51,160,81,ice,7,ink,3);rect(-79,-23,158,18,hot)
 rect(-58,-20,116,38,navy,18,ink,3)
 rect(-19,-12,38,22,'#216275',4)
 for(let d of [-1,1]){
  at(d*37,-1,1,t*4,()=>{oval(0,0,14,14,paper);oval(0,0,8,8,ink)
   for(let i=0;i<6;i++){c.rotate(PI/3);rect(-1.6,6,3.2,5,paper)}
  })
  for(let y of [-43,40])oval(d*73,y,3,3,ink)
 }
 path('M-57 48L-48 28H48L57 48Z','#1898a7',ink,3);for(let i of [-39,-22,22,39])oval(i,39,3.8,3.8,ink)
 if(detail){label('A   /   APPEL DE VIGIE',0,-37,12,ink,136);for(let j=-3;j<=3;j++)line(mint,2,j*4,-1,j*4,-2-7*sin(j*2+t*21))}
 else line(ink,5,-52,-37,-34,-37,-31,-44,-25,-30,-18,-37,50,-37)
}
// Pogo est dessiné dans un repère de 400 unités, centré sur la cassette et le visage.
function pogo(t,voice=0,jump=0){
 const f=sin(7*t),bob=5*sin(t*5)
 at(0,bob,.93,.036*f,()=>{
  at(39,91,1,.19*f,()=>path('M-4 20Q75 55 116 -21 Q138 43 65 65Q32 76 0 55Z',rose,ink,7))
  for(let d of [-1,1])at(38*d,113,d,.28*d*f+.75*jump*d,()=>{
   path('M-22 0 L-24 43 Q-17 65 29 55 Q49 40 19 26 L16 1Z',rose,ink,7)
   line('#ffc9ac',6,21,44,8,46)
  },1)
  oval(0,82,73,82,'#ed4e75',ink,8);oval(0,101,48,55,'#ffe7be')
  at(0,-20,1,-.048*sin(t*4)-.14*jump,()=>{
   for(let d of [-1,1])for(let j=-1;j<2;j++)at(d*85,6+j*29,d,d*(j*.52+.11*sin(5*t+j)),()=>{
    path('M-12 -8L56 -33L48 -13L101 -24L28 18L36 3L-12 21Z','#f03164',ink,7)
    line('#ffad94',4,20,-10,41,-18)
   },1)
   path('M-118 12Q-110 -92 -4 -93Q105 -96 117 4Q137 92 0 93Q-133 94 -118 12Z',grad(0,-60,0,90,rose,'#ffa192','#ff718e'),ink,8)
   path('M-82 61Q-58 31 0 41Q57 32 84 60Q60 88 0 89Q-62 88 -82 61Z','#ffdac1')
   for(let d of [-1,1]){
    oval(80*d,39,19,10,'#ff426c')
    let blink=Math.abs((t+.34)%3.2-1.6)<.065
    if(blink)line(ink,9,d*41,15,d*67,12)
    else{oval(54*d,10,19,25,ink);oval(54*d-6,2,6,8,'white');oval(54*d+6,20,3,3,mint)}
    oval(11*d,18,2.6,3.4,ink)
   }
   if(voice){oval(0,48,19,10+8*sin(t*18),ink);oval(0,54,11,4,'#ff5274')}
   else path('M-26 39 Q-2 63 26 38',null,ink,7)
   at(-12,-57,1,-.14+.034*f,()=>{
    oval(-8,-82,15,9,hot,ink,6)
    path('M-93 4Q-88 -80 -10 -81Q67 -87 77 1Z','#ffcb34',ink,8)
    path('M-92 0Q-88 -65 -28 -76Q-55 -55 -52 -7Z','#f88423')
    path('M-81 -2Q4 -25 115 -6Q133 -1 110 10Q36 16 -81 9Z','#ffdd51',ink,7)
    rect(-13,-57,51,33,paper,5,ink,4);line(ink,4,-12,-55,12,-37,36,-55)
    line(paper,5,-65,-42,-54,-54)
   })
  })
  at(0,109+sin(t*6)*4,.81,-.11+.04*f,()=>tape(t))
  for(let d of [-1,1])at(d*73,99+f*d*6,d,.3*d,()=>{
   oval(0,0,23,27,rose,ink,7);line('#fdced1',5,-11,2,-2,6)
  },1)
 })
}
function mascot(ctx,x,y,size,t=0){
 const prev=c;c=ctx
 try{at(x,y,size/400,0,()=>{c.lineJoin=c.lineCap='round';pogo(t)})}finally{c=prev}
}
function sea(t){
 wash('#070e33','#165394','#0babb4')
 for(let i=-6;i<5;i++)at(785+i*246,-50,1,.16*sin(t*.8+i)+.33,()=>{
  path('M0 0H115L38 970H-220Z',grad(0,0,0,800,'#79fff72c','#00f4fa00'))
 })
}
function bubbles(t,n=44){
 for(let i=0;i<n;i++){
  let x=811+855*sin(62*i)+35*cos(t*1.45+i),y=920-(i*159+t*(i%7+3)*14)%1010,r=3+i%8*1.5
  oval(x,y,r,r,'#aafffa18','#99fff67b',2);oval(x-r*.34,y-r*.4,r*.22,r*.16,ice)
 }
}
function amp(x,y,s,v,t){
 at(x,y,s,0,()=>{
  rect(-89,-128,178,256,'#102444',6,ink,10);rect(-79,-115,158,201,ink,5)
  for(let j=0;j<8;j++)rect(-69+j*19,-109,3,190,'#182846')
  for(let a of [-1,1]){
   oval(0,-11+a*48,44,44,'#202453',a<0?'#4d6684':'#414b6b',3)
   oval(0,-11+a*48,27+v*4,27+v*4,'#101732',v>.18?mint:'#303553',4)
   oval(0,-11+a*48,14+v*4,14+v*4,'#293962')
   for(let d of [-1,1])rect(a*77-9,d*112-11,18,22,navy,4)
  }
  for(let j=0;j<9;j++)rect(-62+j*15,94,10,13,j%3===0&&v>.1?hot:'#365581')
  if(v>.26)fade(v*.6,()=>glow(0,-60,86,mint))
 })
}
function port(t,quiet=false){
 const push=out(t/5),v=quiet?0:unit(4.65-t*1.15)*(.25+.75*Math.exp(-8*(t%.5)))
 wash('#100e35','#604075','#ff7255')
 for(let i=0;i<95;i++)oval((i*2777)%1600,(i*1513)%440,1.8,1.8,ice)
 let mx=1000-55*push
 glow(mx,265,320,'#ff965b80');oval(mx,265,147,147,sun);oval(mx,265,136,136,'#ffe99c')
 for(let i=0;i<8;i++)rect(mx-240+i*26,280+i*15,380-i*20,i+2,'#ff816375')
 for(let j=0;j<2;j++)for(let i=-1;i<=34;i++){
  let x=i*55-78*push*(j+1),y=405+85*j+70*sin(i*3.78+j)+45*cos(i*5)
  rect(x,y,63,670-y,j?'#191b47':'#322354')
  for(let p=0;p<3;p++)for(let h=0;h<3;h++)if((i+h+p)%3)rect(x+p*17+7,y+h*24+12,9,15,(i+p)%5?'#ff878489':mint)
  if(i%5===2)line(ink,5,x+32,y,x+32,y-78)
 }
 rect(0,600,1600,300,grad(0,600,0,900,'#22728b','#0e2953',ink))
 for(let i=0;i<160;i++){
  let x=i*337%1720+26*sin(i+2*t),y=610+i*69%260
  rect(x-40,y,26+i%15*6,3+i%5,Math.abs(x-mx)<95+sin(i)*83?'#ffb176bb':'#5ceedd44')
 }
 for(let d of [-1,1])at(800+d*(528+80*push),614,-d,0,()=>{
  for(let j=0;j<6;j++){
   let x=-397+j*120
   line(ink,17,x,115,x,-454);line(ink,10,x,83,x+120,-88,x,-260,x+120,-430)
  }
  for(let x=-4;x<2;x++){
   for(let j=0;j<2+(x%3===0?1:0);j++)amp(x*119,-92-j*165,.65,v,t)
  }
  rect(-654,-6,980,27,ink);rect(-654,-9,968,7,hot)
  path('M-380 -616Q-134 -254 71 -374Q214 -246 407 -289',null,ink,7)
  for(let j=0;j<10;j++)oval(71+j*36,-365+j*24-1.6*j*j,6,11,v>.12?sun:'#80506b')
  line(ink,15,-163,-272,-163,-534,149,-534,-163,-431);line(ink,5,124,-531,124,-412)
  line(ink,13,105,-406,105,-387,124,-376,136,-396)
  path('M-165 -508Q-229 -482 -306 -520L-276 -489L-311 -465Q-219 -426 -165 -457Z',hot)
  path('M-217 -495L-249 -484H-234L-245 -463L-208 -481H-226Z',paper)
 },1)
 if(t>2.7&&!quiet)for(let i=0;i<8;i++){
  let q=unit((t-2.7-i*.06)/1.16),d=i%2?-1:1
  c.beginPath();c.moveTo(800+d*(578-539*q),378+q*287);c.quadraticCurveTo(790+d*198,213+i*35,800,686);fill(null,i%3?mint:gold,3+2*i%4)
 }
}
function nacre(t,play,talk){
 const b=sin(t*6),p=play?sin(t*TAU*2):.8,q=play?cos(t*5):.2
 at(0,6*b,1,.027*b,()=>{
  // Cheveux, ciré et détendeur
  at(-108,-98,1,.1*q,()=>{
   path('M44 -92Q-160 -121 -215 29Q-227 78 -293 65Q-251 159 -81 69L-143 114Q9 100 44 -92Z','#129999',ink,10)
   path('M-222 56Q-165 -73 -39 -51Q-152 -32 -222 56Z',mint)
  })
  rect(-204,-66,125,370,navy,45,ink,12)
  path('M-159 342L-168 101Q-206 -4 -88 -3L86 -5Q165 -14 175 106L138 342Z',gold,ink,12)
  path('M-143 25L-14 87L136 30L32 190L-4 311Z','#f37b26')
  line(ink,17,-102,35,42,333);line(mint,6,-102,35,42,333)
  oval(0,31,132,46,navy,ink,10);oval(0,26,119,28,ink,mint,6)
  at(0,-111,1,-.1-.05*b,()=>{
   oval(0,0,162,159,'#2cb7ce83',navy,22)
   oval(0,0,159,157,'#12254083',mint,8)
   oval(4,2,118,129,'#086982',ink,8)
   path('M-66 -72Q15 -98 104 -63Q143 51 74 89Q37 115 -23 85Q-80 69 -74 14Z','#ae5749',ink,8)
   path('M-51 -16Q-3 -85 97 -50Q113 38 79 63Q43 91 -23 66Z','#ce7656')
   path('M-93 44Q-146 -38 -83 -110Q63 -192 121 -33L63 -67Q35 -42 -23 -38L16 -70Q-41 -53 -64 34Z','#1cc5bb',ink,7)
   path('M-93 -45Q-26 -160 74 -92Q-12 -110 -93 -45Z',mint)
   for(let d of [-1,1]){
    let x=34+d*43
    line(ink,8,x-16,-21-d*q*5,x+15,-24+d*5)
    if((t+.1)%2.94>.12){
     oval(x,6,19,15,paper,ink,4);oval(x+5,6,11,15,ink);oval(x+9,0,4,4,paper)
    }else line(ink,6,x-16,7,x+15,6)
   }
   if(talk)oval(35,57,19,8+sin(t*21)*6,ink)
   else path('M12 54Q35 76 59 49',paper,ink,5)
   oval(-98,28,43,53,gold,ink,9);oval(-98,28,26,35,navy,ink,5)
   line(mint,5,-109,28,-98,18,-87,28,-98,39,-109,28)
   path('M-136 -33Q-111 -122 -15 -136',null,'#ffffffae',12)
   path('M121 57Q106 95 80 108',null,ice,5)
  })
  // Bras derrière le manche, guitare et doigts indépendants
  line(ink,75,118,83,194,204,300+30*q,86);line(gold,55,118,83,194,204,300+30*q,86)
  at(-40,217,1,-.28+.05*q,()=>{
   path('M-212 -57L-40 -123Q8 -69 117 -104L82 -24L134 37Q68 1 45 49L37 100L-214 82L-153 5Z',hot,ink,11)
   path('M-158 -57L-45 -99L61 -72L2 26L-103 67L-166 62L-119 6Z',mint,ink,6)
   rect(-44,-23,548,46,navy,0,ink,7)
   for(let x=45;x<481;x+=25)rect(x,-20,4,42,ice)
   for(let y=-15;y<18;y+=9)line(paper,1.9,-110,y,507,y)
   path('M470 -22L579 -59L563 18L470 25Z',mint,ink,8)
   for(let i=0;i<4;i++)oval(492+i*23,-30-i*7,8,11,hot,ink)
   let u=348+30*q
   oval(u,0,39,32,navy,ink,7)
   for(let i=0;i<4;i++)rect(u-32+i*17,-40+5*sin(t*8+i),17,41,'#cf7050',8,ink,4)
  })
  line(ink,78,-153,85,-217,186,-88,209+40*p);line(gold,60,-153,85,-217,186,-88,209+40*p)
  at(-98,209+40*p,1,.36*p,()=>{
   rect(-57,-32,58,65,navy,11,ink,6);oval(0,0,38,33,'#c46a51',ink,8)
   path('M23 0L55 0L31 34Z',paper,ink,5)
  })
 })
}
function vigie(t){
 const bob=sin(t*3),brass=grad(-250,0,230,0,'#633044','#c98443','#ffd583','#ac5a39','#512441')
 for(let d of [-1,1])at(227*d,248,1,.16*d*bob,()=>{
  oval(0,0,141,130,navy,ink,14);oval(0,-20,127,98,brass,ink,9)
  for(let i=0;i<6;i++)oval(88*cos(i*PI/3),-20+62*sin(i*PI/3),12,12,sun,ink,6)
 })
 rect(-217,139,434,275,navy,60,ink,14)
 for(let d of [-1,1])rect(d*119-31,170,62,259,brass,18,ink,11)
 at(0,9*bob,1,.062*bob,()=>{
  oval(0,164,219,51,brass,ink,13)
  rect(-184,-134,368,295,brass,45,ink,12)
  for(let d of [-1,1])rect(d*180-29,-103,58,219,navy,19,ink,9)
  path('M-221 -128L0 -246L220 -128L195 -103H-189Z',brass,ink,12)
  path('M-115 -133L0 -232L56 -130Z',navy)
  oval(0,-247,26,30,gold,ink,8)
  oval(0,18,152,154,brass,ink,11)
  for(let j=0;j<14;j++)oval(135*cos(j*TAU/14),18+135*sin(j*TAU/14),8,8,paper,ink,4)
  oval(0,18,115,115,ink,navy,8)
  oval(0,18,94,94,'#17434a',hot,8)
  oval(0,18,73,73,'#176782',gold,5)
  glow(21*bob,19,139,'#74fff3')
  oval(22*bob,19,30+7*sin(t*17),54,mint,paper,6)
  path('M-89 -8Q-77 -49 -40 -61',null,ice,8)
 })
 at(-155,257,1,t*.72,()=>{
  oval(0,0,70,70,null,ink,29);oval(0,0,70,70,null,hot,17)
  for(let i=0;i<3;i++){c.rotate(TAU/3);line(hot,16,0,0,64,0)}
  oval(0,0,24,24,sun,ink,8)
 })
}
function lighthouse(t,zoom){
 at(810,437+zoom*88,1.03+zoom*.36,zoom*.09,()=>{
  // La tour pend de la voûte. Le faisceau cautérise la faille.
  path('M-900 -620L900 -620L900 -410L568 -420L385 -285L257 -338L96 -249L-188 -272L-429 -366L-759 -284Z',ink)
  path('M-146 -399L141 -399L64 49L-72 49Z',grad(-140,0,134,0,'#12163b','#9cdada','#36759f','#17285c'),ink,9)
  path('M-118 -281L127 -331L108 -217L-103 -169ZM-89 -100L95 -143L81 -36L-77 1Z','#bd3e58',ink,5)
  for(let y=-310;y<12;y+=105)rect(-12,y,20,40,gold,8,ink)
  rect(-98,18,196,49,navy,6,ink,7)
  rect(-73,64,146,116,ink,3)
  let light=.65+.3*cos(t*5)
  for(let d of [-1,1])at(d*19,122,d,.12*sin(2*t)*d,()=>{
   fade(light,()=>path('M0 -36L960 -200L960 200L0 36Z',grad(0,0,850,0,'#fff7b8','#ffcf4380')))
   rect(-11,-50,45,95,sun,5)
  },1)
  path('M-104 176H105L0 264Z','#d05d43',ink,9);oval(0,256,16,17,gold,ink,6)
  glow(0,115,154+light*96,'#ffd883');flash(0,115,1.56,paper)
  for(let d of [-1,1])at(d*461,0,d,0,()=>{
   path('M72 -550H450V550H-34L53 356L16 177L122 18L64 -108Z',navy,ink,13)
   path('M52 -490L64 -108L122 18L16 177L53 356L-34 550',null,gold,10)
   for(let y=-410;y<530;y+=111)rect(134,y,290,97,'#111c40')
   glow(65,136,141,'#ffda7799')
  },1)
  for(let i=0;i<40;i++){
   const u=(i*.749+t*.46)%1,a=i*2.399+u*5
   let x=(1-u)*520*cos(a),y=-570+685*u
   oval(x,y,4,10,i%2?mint:sun);line(mint,2,x,y,x+cos(a)*10,y-19)
  }
 })
}
function bitume(t){
 // Les articulations du crabe suivent des pas entiers sur la grille pixel.
 const step=Math.floor(t*9),b=Math.round(1.55*sin(step*.7))
 const grid=(x,y,w,h,k)=>rect(x,y,w,h,k)
 function row(y,w,col){grid(-w,y,2*w,1,col)}
 at(0,0,12,0,()=>{
  for(let d of [-1,1])at(0,0,d,0,()=>{
   for(let j=0;j<3;j++){
    let h=10+j*3+((step+j)%2)
    grid(9,8+j*3,13-j,h-(8+j*3)+1,ink);grid(12,h-2,11-j,3,hot);grid(20-j,h,3,7,'#c02f48');grid(20-j,h+6,5,2,ink)
   }
   grid(12,3+b,12,4,ink)
   let u=d===1?b:-b
   grid(21,-7+u,3,13+u,hot)
   grid(18,-15+u,11,13,ink);grid(19,-16+u,9,12,hot)
   grid(19,-20+u,4,6,hot);grid(25,-19-u,4,6,hot)
   grid(19,-17+u,3,4,paper);grid(22,-12+u,7,2,ink)
  },1)
  at(0,b,1,0,()=>{
   for(let j=0;j<8;j++){grid(-10+2*j,-17-j%3*2,4,13,lilac);grid(-10+2*j,-18-j%3*2,4,2,'#ed7ad8')}
   for(let y=-11;y<13;y++)row(y,Math.min(16,24-Math.abs(y*1.32)|0),y===-11||y===12?ink:y>7?'#ba2b46':hot)
   for(let d of [-1,1]){
    grid(d*7-6,-7,12,8,ink)
    for(let i=0;i<5;i++)for(let j=0;j<3;j++)if((i+j)%2)grid(d*7-5+i*2,-6+j*2,2,2,paper)
   }
   grid(-3,-5,6,2,ink);grid(-6,3,12,3+step%3,ink);grid(-5,3,10,1,paper)
   grid(-4,6,7,1,'#f1898f')
  })
  for(let j=0;j<6;j++){grid(-10+j*6,12-j*2,9,5,ink);grid(-11+j*6,12-j*2,9,3,sun)}
  grid(-17,8,14,11,ink);grid(-16,9,13,9,gold);grid(-13,8,4,11,gold);grid(-12,11,7,4,navy)
  grid(20,0,5,5,gold)
  grid(-12,8+b,4,5,hot);grid(8,5,5,5,hot)
 })
}
function crt(t,color){
 for(let j=0;j<7;j++)rect(0,(t*90+j*171)%900,1600,3,'#a2fff321')
 for(let j=0;j<104;j++)rect(0,j*9,1600,2,'#010a261f')
 for(let d of [-1,1])at(800+672*d,118,-d,0,()=>line(color,5,0,59,0,0,64,0),1)
}
function film(t){
 if(t<4){
  port(t)
  fade(ease(t*2)*ease(3.8-t),()=>{
   rect(143,419,484,103,ink);rect(143,419,10,103,hot)
   label('PORT-CASSETTE',384,457,53,paper,431,900,'italic')
   label('2 3   h   5 9     /     Q U A I   P I R A T E',383,499,21,mint,418)
  })
 }else if(t<8){
  const a=t-4
  port(t,true);rect(0,0,1600,900,'#06092982');glow(701,354,568,'#1bbcc68a')
  at(664+60*ease(a*.6),406,1.11+.07*ease(a*.34),-.09,()=>nacre(t,a<.61,a>.8))
  for(let i=0;i<6;i++){
   let v=unit((a-i*.08)/1.65)
   fade(1-v,()=>{c.beginPath();c.moveTo(551,681);c.bezierCurveTo(510+v*780,562-i*19,1350,504-i*27,1401,921);fill(null,i%2?mint:gold,5)})
  }
  if(a>.7)say(a-.7,'NACRE','Mes cordes vibrent… Où est passé le son ?',gold)
 }else if(t<11){
  const a=t-8
  sea(t);at(0,-556*(1-out(a*.49)),1,0,()=>lighthouse(t,ease(a/3)*.4));bubbles(t)
  fade(1-a*.63,()=>{for(let i=0;i<24;i++)oval(56+i*72,126-a*110+28*cos(i),37,23,ice)})
 }else if(t<15){
  const a=t-11,u=out(a*1.83)
  sea(t);bubbles(t)
  at(800,411,1,.05*sin(t*5),()=>{
   fade(.4,()=>burst(0,0,t%.5,ice))
   glow(0,0,396,mint)
   at(-1091*(1-u),-56*sin(a*5)*Math.exp(-a),1.69+u*.19,.18*sin(a*4)-TAU*(1-u),()=>pogo(t,1,.8))
  })
  if(a<1.71)say(a,'POGO','Courrier pour Nacre !',rose)
  else say(a-1.71,'POGO','Livraison express. Un peu trempée.',rose)
 }else if(t<17){
  const a=t-15,u=out(a*2)
  wash('#11233e','#169999','#132845')
  at(800,440,2+3.87*u+7*ease(a-1),-.27+.28*u,()=>tape(t,true))
  bubbles(t,20);crt(t,mint)
 }else if(t<21.5){
  const a=t-17
  wash('#101234','#235478',ink);glow(800,439,622,'#427dbd')
  for(let d of [-1,1])for(let j=0;j<23;j++){
   let h=9+132*Math.abs(sin(j*.5+t*6)*cos(j+t*8))
   rect(800+d*(407+j*15),423-h,7,h*2,j%4?mint:hot)
  }
  at(799,405,1.12+.16*ease(a/4),-.036,()=>vigie(t));crt(t,hot)
  label('●  FACE A',298,173,32,hot)
  say(a,'VIGIE','La digue a cédé. J’ai pris vos voix pour alimenter le phare.',sun)
 }else if(t<25){
  const a=t-21.5
  sea(t);lighthouse(t,.9-ease(a/3));bubbles(t)
  say(a,'VIGIE','Son faisceau retient la mer. Mais pour combien de temps ?',sun)
 }else if(t<29){
  const a=t-25
  wash('#091134','#512a88','#091134')
  for(let d of [-1,1])for(let j=0;j<3;j++){
   let x=800+d*657,y=162+j*250
   rect(x-198,y-129,396,259,navy,37,ink,18);rect(x-171,y-97,342,194,ink,18,mint)
   for(let i=-6;i<=6;i++){
    let h=5+62*Math.abs(cos(j*3+t*5+i*.6))
    rect(x+22*i,y-h,17,2*h,i%3?'#ff5881':'#61fff0')
   }
  }
  glow(800,407,481,'#ac59ff')
  at(800,412,1.37-.37*out(a*4),0,()=>bitume(t));crt(t,mint)
  say(a,'BITUME','J’ai le phare en ligne. Qui veut faire la première partie ?',rose)
 }else if(t<33.5){
  const a=t-29
  port(t,true);rect(0,0,1600,900,'#0f15337a')
  at(1342,313+23*sin(t*4),1.1,-.25,()=>pogo(t,0,.43))
  at(577+57*ease(a*.35),411,1.16,-.05,()=>nacre(t,true,true))
  if(a<2)say(a,'NACRE','Branche le quai sur le phare !',gold)
  else say(a-2,'NACRE','On va souder la digue à coups de riffs.',gold)
 }else if(t<37){
  const a=t-33.5
  wash('#232458','#db577a','#ff943a')
  const jump=unit(a-1.5),y=422-138*sin(jump*PI)+654*jump**3
  burst(800,y,a%.5,paper)
  at(800,y,1.63+.13*cos(a*TAU*2),jump*TAU,()=>pogo(t,1,1))
  rect(0,629,1600,300,'#135889')
  for(let j=0;j<30;j++){
   let l=j*59-838,r=unit((a-2.19)*1.3)
   oval(800+l,648+11*sin(t*6+j)-Math.max(0,1-Math.abs(l)/482)*509*sin(PI*r),45,35,mint)
  }
  if(a<2.44)say(a,'POGO',['Un !','Deux !','Un, deux !','Un, deux, trois…'][Math.min(3,Math.floor(a*2))],rose)
  else at(800,378,1+.48*out((a-2.44)*5),-.09,()=>{
   label('PLOUF !',0,13,157,ink,770,900,'italic');label('PLOUF !',0,0,157,paper,770,900,'italic')
  })
 }else{
  const a=t-37
  sea(t);lighthouse(t,-.55+ease(a/5)*.56)
  rect(0,0,1600,900,'#06091f99');bubbles(t)
  at(800,425,1.23-.26*out(a*2.4)+.035*ease(a*.25),-.061,()=>{
   c.transform(1,0,-.13,1,0,0)
   path('M-638 -122L650 -144L568 131L-652 139Z','#080e29e8')
   label('R I F F L I N E      /      S A I S O N   0 1',0,-171,31,sun,880)
   for(let j=2;j>=0;j--)label('LA MARÉE',-50+j*5,-29+j*7,191,[paper,hot,ink][j],1080)
   fade(out((a-.38)*5),()=>{
    for(let j=2;j>=0;j--)label('MUETTE',61+j*5,127+j*7,193,[mint,'#09839c',ink][j],992)
    flash(504,76,.8+.3*sin(t*7));flash(-536,-102,.55+.2*cos(t*7))
   })
  })
  fade(ease(a-4),()=>rect(0,0,1600,900,ink))
 }
 // Caches et raccords de montage
 for(let cue of [4,8,11,15,17,21.5,25,29,33.5,37]){
  let v=(t-cue)*6
  if(Math.abs(v)<1)at(800+v*1860,450,1,.29,()=>{
   rect(-953,-940,1890,1880,ink);rect(-950,-940,17,1880,mint);rect(927,-940,17,1880,hot)
  })
 }
 rect(0,0,1600,68,'#05091a');rect(0,818,1600,82,'#05091a')
}
// Partition originale. Le motif de quatre notes se dérobe, passe sous l’eau,
// ressort sur la basse de Bitume puis revient en accords pendant le générique.
function score(){
 const seq=[],hz=n=>440*2**((n-69)/12)
 const note=(t,f,d,v,type='sine',to=f,a=.006)=>seq.push({t,f,d,v,type,to,a})
 const pluck=(t,n,v=.09,d=.62)=>{
  note(t,hz(n),d,v,'triangle');note(t,hz(n)*2.002,d*.56,v*.46);note(t+.22,hz(n),d*.64,v*.27)
 }
 const kick=t=>note(t,162,.31,.255,'sine',40)
 const spray=(t,d,v,p,r,a)=>note(t,p,d,v,'air',r,a)
 const slap=t=>{spray(t,.16,.089,4100,1290);note(t,205,.14,.09,'triangle',128)}
 const motif=[69,72,76,74,69,67,64,67]
 for(let i=0;i<16;i++){
  let t=i*.25
  pluck(t,motif[i%8]-(i>=8?5:0),.108,.47)
  if(i%4===0)kick(t)
  if(i%4===2)slap(t)
  note(t,hz(i<8?45:40),.23,.13,'triangle')
 }
 spray(3.1,1,.28,230,5600,.85)
 note(3.75,488,.38,.17,'triangle',43)
 // Un silence volontaire de quatre secondes accompagne le vol des voix.
 for(let i=0;i<8;i++){
  let t=8+i*.83
  note(t,hz([33,40,36,38][i%4]),1.7,.13,'sine',hz([33,40,36,38][i%4]),.33)
  note(t+.08,625,.93,.039,'sine',618,.04)
  note(t+.33,625,.49,.011)
 }
 for(let i=0;i<11;i++)note(8+i*.24,228+i%3*40,.1,.046,'sine',445+i*33)
 spray(10.62,.56,.23,113,3130,.38)
 for(let i=0;i<3;i++)pluck(11.11+i*.122,69+i*4)
 for(let t of [15,15.31,16.67]){spray(t,.081,.13,4700,540);note(t,155,.05,.11,'triangle',88)}
 spray(15.4,1.43,.063,2400,5400,.23)
 for(let i=0;i<4;i++){
  let n=[45,41,40,38][i]
  for(let h of [0,7,12,15])note(17+i*2,hz(n+h),2.53,.066,'sine',hz(n+h)*.993,.53)
  pluck(17+i*2+.65,motif[i]-12,.065,1.51)
 }
 for(let i=0;i<30;i++){
  let t=25+i*.25,n=[33,29,36,31][Math.floor(i/8)]
  note(t,hz(n+[0,0,12,7,0,3,7,10][i%8]),.29,.164,'triangle')
  spray(t,.074,.052,7100,4600)
  if(i%4===0||i%8===3)kick(t)
  if(i%4===2)slap(t)
  if(i%2===0)pluck(t,motif[(i/2)%8]-(i<16?12:0),.086)
 }
 for(let j=0;j<5;j++){kick(33.5+j*.5);pluck(33.5+j*.5,[69,69,69,72,76][j],.15,.25)}
 note(35.53,957,.49,.107,'sine',168)
 spray(36,.86,.29,690,3890,.105)
 for(let i=0;i<10;i++)note(36+.044*i,200+i*83,.064,.055,'sine',661+i*125)
 for(let j=0;j<8;j++){
  const t=37+j*.5,n=[33,33,33,40,41,43,45,45][j]
  kick(t)
  if(j%2)slap(t)
  for(let h of [0,12,19,24])note(t,hz(n+h),.74,.115,'triangle')
  pluck(t,motif[j]+12,.072,1.21)
 }
 note(41,hz(45),.87,.135);pluck(41,69,.086,.65)
 return seq.sort((a,b)=>a.t-b.t)
}
function volume(){
 const p=typeof cfg==='object'&&cfg||window.cfg||{}
 return p.mute||p.muted?0:unit((p.vol??70)/100)
}
function soundtrack(){
 const ac=window.Music?.ctx
 if(!ac||ac.state==='closed'||!volume())return
 if(ac.state==='suspended')ac.resume().catch(()=>{})
 const bus=ac.createGain(),target=window.Music.master||ac.destination
 bus.connect(target)
 const initial=()=>volume()?(window.Music.master?1:volume()):0
 bus.gain.value=.87*initial()
 const sounds=score(),nodes=new Set(),air=ac.createBuffer(1,Math.ceil(ac.sampleRate*1.5),ac.sampleRate),data=air.getChannelData(0)
 for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
 let ix=0,level=initial()
 function voice(n,at){
  const gain=ac.createGain(),noise=n.type==='air',o=noise?ac.createBufferSource():ac.createOscillator()
  let filter
  if(noise){
   o.buffer=air;filter=ac.createBiquadFilter();filter.type='bandpass';filter.Q.value=.64
   o.connect(filter);filter.connect(gain)
  }else{o.type=n.type;o.connect(gain)}
  const freq=noise?filter.frequency:o.frequency
  freq.setValueAtTime(n.f,at)
  if(n.to!==n.f)freq.exponentialRampToValueAtTime(n.to,at+n.d)
  gain.gain.setValueAtTime(0,at);gain.gain.linearRampToValueAtTime(n.v,at+n.a)
  gain.gain.exponentialRampToValueAtTime(.0001,at+n.d)
  gain.connect(bus);nodes.add(o)
  o.onended=()=>{nodes.delete(o);o.disconnect();filter?.disconnect();gain.disconnect();o.onended=null;if(!nodes.size&&ix>=sounds.length)bus.disconnect()}
  o.start(at);o.stop(at+n.d+.005)
 }
 return {
  tick(t){
   const v=initial()
   if(v!==level){level=v;bus.gain.setTargetAtTime(.87*v,ac.currentTime,.005)}
   if(ac.state!=='running')return
   while(ix<sounds.length&&sounds[ix].t<t+.22){
    const n=sounds[ix++]
    if(n.t>=t-.075)voice(n,ac.currentTime+Math.max(.004,n.t-t))
   }
  },
  stop(){
   ix=sounds.length
   const now=ac.currentTime
   if(ac.state==='running')bus.gain.setTargetAtTime(0,now,.003)
   else bus.disconnect()
   for(let node of nodes)try{node.stop(now+.019)}catch{}
   if(!nodes.size)bus.disconnect()
  }
 }
}
function stop(){
 const s=active
 if(!s)return
 active=null
 cancelAnimationFrame(s.raf)
 s.track?.stop()
}
function play(canvas,done){
 stop()
 const ctx=canvas.getContext('2d')
 if(!ctx){done?.();return}
 const s=active={raf:0}
 try{s.track=soundtrack()}catch{}
 const start=performance.now()
 function frame(){
  if(active!==s)return
  const t=Math.max(0,(performance.now()-start)/1000)
  if(t>=duration){stop();done?.();return}
  const prev=c;c=ctx
  c.save()
  try{
   c.setTransform(canvas.width/1600,0,0,canvas.height/900,0,0)
   c.lineJoin=c.lineCap='round'
   film(t)
  }finally{ctx.restore();c=prev}
  if(s.track)try{s.track.tick(t)}catch{s.track.stop();s.track=null}
  s.raf=requestAnimationFrame(frame)
 }
 frame()
}
return {chapters,ending,duration,mascot,play,stop}
})()
