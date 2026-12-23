// Marée muette. Nacre uses smooth inked contours. Bitume is drawn on a
// physical pixel grid before nearest-neighbour scaling to the portrait size.
window.Duo=(()=>{
'use strict'
const {sin,cos,PI,round,max,min,abs}=Math,TAU=2*PI
const paths=new Map()
const ink='#10142c',deep='#15284a',jade='#13c3b2',mint='#71ffe0',ice='#c7ffff'
const gold='#ffca32',rust='#e77528',lemon='#fff39b',paper='#fff7da',red='#ff5364'
const coral='#ff6371',berry='#ac284e',aqua='#056783'
const limit=(n,h)=>max(0,min(h,Number(n)||0))
function pen(g){
 g.lineJoin='round';g.lineCap='round'
 function coat(fill,stroke,w,p){
  if(fill){g.fillStyle=fill;p?g.fill(p):g.fill()}
  if(stroke){g.strokeStyle=stroke;g.lineWidth=w;p?g.stroke(p):g.stroke()}
 }
 function path(d,fill,stroke=ink,w=3){
  let p=paths.get(d)
  if(!p){p=new Path2D(d);paths.set(d,p)}
  coat(fill,stroke,w,p)
 }
 function oval(x,y,r,s,c,o,w=2,a=0){
  g.beginPath();g.ellipse(x,y,r,s,a,0,TAU);coat(c,o,w)
 }
 function line(c,w,...points){
  g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(points[0],points[1])
  for(let i=2;i<points.length;i+=2)g.lineTo(points[i],points[i+1])
  g.stroke()
 }
 function area(x,y,angle,sx,sy,draw){
  g.save();g.translate(x,y);g.rotate(angle);g.scale(sx,sy);draw();g.restore()
 }
 return {path,line,oval,area}
}
function gearAt(g,kind,n,x,y,sx,sy,angle=0,style='anime'){
 g.save();g.translate(x,y);g.rotate(angle);g.scale(sx/100,sy/100)
 Costumes.draw(g,kind,n,style);g.restore()
}
function nacre(g,k,s){
 const {path,line,oval,area}=pen(g)
 const t=s.time,b=s.beat*TAU,h=s.hit,rock=k.pose===2,flow=k.pose===1,solo=k.pose===3
 const sway=sin(b*.5)*(flow?12:5),dip=sin(b-.52)*(rock?5:2.7)+4*h
 const bx=142+sway,by=175+dip
 const tilt=(flow?.051:.026)*sin(b*.5+.28)+.023*h
 const head=(rock?.134:.059)*sin(b-.42)-.05+.025*sin(t*2.4)-h*.042
 const lock=!!k.hat
 // Ankles plant alternately; the knees flex as the centre of mass shifts.
 for(const d of [-1,1]){
  const stomp=max(0,sin(.5*b+d*PI*.5))**3
  const heel=368-stomp*(rock?13:5),foot=d<0?91:216
  const knee=foot-d*12+sway*.42,ky=304+dip*.52
  const hip=bx+d*23
  oval(foot,371,43,7,'#0a0e263d')
  line(ink,46,hip,244+dip,knee,ky,foot,heel-25)
  line(deep,39,hip,244+dip,knee,ky,foot,heel-25)
  line('#215879',10,hip+d*12,255+dip,knee+d*12,ky,foot+d*12,heel-29)
  line(mint,2.3,hip+d*15,255+dip,knee+d*14,ky,foot+d*15,heel-36)
  oval(knee,ky,18,14,ink)
  oval(knee,ky-2,14,10,aqua,ink)
  line(ice,2,knee-7,ky-5,knee+7,ky-5)
  if(k.shoes){
   gearAt(g,'shoes',k.shoes,foot+d*5,heel,d*75,68,-.08*d*stomp)
  }else area(foot,heel,-.13*d*stomp,d,1,()=>{
   path('M-20 -48L20 -51L22 -22Q47 -22 48 -2L45 4L-20 4Z',gold,ink,4)
   path('M-18 -39L-7 -39L-4 -14Q4 -16 23 -5L-18 -4Z',rust,null)
   path('M-23 -53L23 -54L24 -43L-22 -41Z',deep)
   path('M-21 -5L48 -7L49 1L45 6H-21Z',deep)
   line(mint,2,-17,-1,44,-3)
   for(let i=0;i<3;i++)line(ink,3,2,-33+i*6,20,-34+i*6)
   oval(-8,-22,6,6,deep,ink,1.7);oval(-8,-22,3,3,mint)
   path('M28 -18Q39 -16 44 -10L33 -10Z',paper,null)
  })
 }
 g.save();g.translate(bx,by);g.rotate(tilt)
 // The tank, regulator hose, stream of bubbles and loose hair all trail
 // behind the player's shoulders instead of moving with her face.
 path('M-72 -38Q-90 -42 -94 -18L-91 52Q-87 66 -63 65L-53 55L-58 -25Z',aqua,ink,4)
 line(ice,3,-88,-17,-86,32);line(gold,7,-92,7,-64,6,-65,14)
 path('M-80 59C-100 120 -136 -57 -59 -38',null,ink,8)
 path('M-80 59C-100 120 -136 -57 -59 -38',null,jade,2)
 if(s.level)for(let i=0;i<5;i++){
  const q=(t*.27+i*.278)%1,x=-94-16*sin(q*6+i),y=-23-q*111,r=1.4+2.4*(i%3)
  g.globalAlpha=sin(q*PI)*.78
  oval(x,y,r,r,'#84ffff31',ice,1.2);oval(x-r*.35,y-r*.4,r*.21,r*.21,paper)
 }
 g.globalAlpha=1
 area(-48,-73,.16*sin(t*2)-.05*head,1,1,()=>{
  path('M27 -31Q-38 -58 -49 0Q-55 38 -79 24Q-79 53 -44 48L-57 56Q-11 66 17 0Z',aqua,ink,3.5)
  path('M6 -27Q-28 -33 -42 5Q-51 30 -71 30Q-48 45 -26 16L-34 35Q-7 20 6 -27Z',jade,null)
  path('M-49 23Q-27 -22 -4 -20Q-32 -11 -49 23Z',mint,null)
 })
 // The strumming arm crosses in front later. The neck-side elbow stays
 // behind the neck. Both hands share its moving coordinate frame.
 const A=-.41+(solo?-.19:0)+.041*sin(.5*b)+h*.028+(s.hold?.012*sin(t*24):0)
 const ox=-36,oy=68,unit=92
 const fret=unit*(1.44-.169*s.fret)+2.4*sin(t*1.7)
 const fx=ox+cos(A)*fret,fy=oy+sin(A)*fret
 const ex=70+.38*(fx-80),ey=max(49,fy+28)
 const dye=Costumes.thread(k.jacket)
 const sleeve=(x,y,u,v,x2,y2)=>{
  const fabric=dye?.base||gold,shadow=dye?ink:rust,trim=dye?.trim||lemon
  line(ink,38,x,y,u,v,x2,y2);line(shadow,31,x,y,u,v,x2,y2)
  line(fabric,24,x-2,y-3,u-2,v-4,x2,y2-3)
  line(trim,3.6,x-6,y-5,u-4,v-10)
  area((x+u)*.5,(y+v)*.5,Math.atan2(v-y,u-x),1,1,()=>{
   path('M-8 -12L-1 -8L5 -13L11 -11L6 2L13 7L9 13L-5 13L0 4Z','#140f303d',null)
   line(ink,3.2,4,-12,2,-4,3,10);line(trim,1.4,4,-12,2,-4,3,10)
   oval(-8,0,6,6,deep,ink,1.2);line(trim,1.7,-11,-1,-8,2,-4,-2)
  })
  line(ink,27,x2+(u-x2)*.14,y2+(v-y2)*.14,x2,y2)
  line(dye?.trim||aqua,20,x2+(u-x2)*.09,y2+(v-y2)*.09,x2,y2)
 }
 sleeve(39,7,ex,ey,fx,fy+6)
 if(k.jacket){
  gearAt(g,'jacket',k.jacket,0,-8,111,94)
 }else{
  path('M-55 3Q-47 -18 -22 -17L25 -17Q51 -15 59 10L46 53L69 97L21 105L8 90L4 105L-66 98L-48 56Z',gold,ink,4)
  path('M-54 5L-44 61L-61 95L4 102L4 90L-19 79L-29 30ZM20 101L63 95L46 63L48 87Z',rust,null)
  path('M-54 5L-27 9L0 30L34 7L51 0L38 21L1 40L-26 25Z',lemon,null)
  line(ink,3,8,13,9,90)
  path('M20 78L47 69L51 81L28 86Z',rust,ink,2)
  line(lemon,1.6,26,79,46,74)
  for(let i=0;i<7;i++)line(ink,1.5,8,32+i*6,12,32+i*6)
  for(let i=0;i<3;i++)oval(17,42+i*14,2.2,2.2,paper,ink,1.3)
  line(ink,6,-55,87,1,94);line(ice,3,-55,87,1,94)
  line(ink,6,18,92,58,85);line(ice,3,18,92,58,85)
  oval(32,22,11,11,deep,ink);line(mint,2,25,21,29,21,32,15,35,27,38,22,40,22)
 }
 if(!k.jacket){line(ink,14,37,3,-34,87);line(deep,10,37,3,-34,87);line(jade,2,35,3,-36,87)}
 if(lock){
  path('M-33 -34Q0 -21 36 -34L40 -6Q6 22 -39 -3Z',deep,ink,3)
  path('M-35 -13Q0 5 36 -12',null,dye?.trim||mint,3.1)
 }else{
  oval(0,-7,57,18,deep,ink,4);oval(0,-10,51,12,ink,mint,2)
 }
 area(1,-76,head,1,1,()=>{
  if(!lock){
   oval(0,0,77,77,'#215b83cd',ink,6)
   oval(0,0,74,74,'#297b9cba',mint,3)
   oval(64,10,12,21,gold,ink,3)
  }
  oval(1,-1,57,58,aqua,ink,4)
  path('M-40 -25Q8 -56 47 -24Q57 -11 49 18Q45 42 20 49Q-7 51 -30 27Z','#984152',ink,3.4)
  path('M-31 -9Q-10 -37 42 -25Q51 -10 46 14Q41 39 18 43Q-18 38 -27 21Z','#ce7757',null)
  path('M-34 1Q-29 -30 4 -35L38 -33L24 -23L-4 -16L2 -26Q-22 -17 -34 1Z','#a9544c',null)
  const blink=abs(((t+1.19)%3.06)-1.53)<.067
  for(const d of [-1,1]){
   const x=14+d*21,y=4-d*.8
   oval(x+d*3,y+12,9.5,3.7,'#dd554e')
   for(let i=-1;i<=1;i++)oval(x+d*4+i*3.1,y+10+abs(i),.84,.8,'#ffe5a5')
   line(ink,3,x-8,-10-d*2-2*h,x+7,-12+d*2)
   if(blink)line(ink,3,x-8,y,x,y+2,x+9,y-1)
   else{
    oval(x,y,10.7,9.8,paper,ink,2.4)
    oval(x+1.5+1.2*sin(t*1.7),y,6.3,9.3,ink)
    oval(x+2,y+4,3.7,2.7,aqua);oval(x+4,y-3,2.5,2.6,paper)
    line(ink,2.5,x+d*7,y-6,x+d*13,y-9)
   }
  }
  line('#893c48',1.7,17,9,20,14,16,15)
  const mouth=1.5+(s.hold?.72:.33+.67*h)*(3.2+3*sin(t*15))
  area(17,25,-.07,1,mouth/6,()=>{
   path('M-10 -3Q0 0 11 -4Q9 7 0 7Q-8 7 -10 -3Z',ink,ink,1)
   path('M-9 -2Q1 0 10 -3L7 0Q0 2 -7 0Z',paper,null)
   oval(0,4,5.4,1.8,coral)
  })
  // Turquoise bangs overlap the forehead and the rear bun.
  path('M-43 27Q-68 -6 -47 -40Q-14 -79 22 -54Q44 -49 56 -16L32 -30Q19 -18 -13 -16L4 -31Q-29 -21 -31 15L-37 1Z',jade,ink,3.3)
  path('M-48 -13Q-26 -60 17 -48Q-15 -47 -48 -13ZM9 -36L26 -46L37 -37Z',mint,null)
  if(!lock){
   oval(-51,12,19,24,gold,ink,3.3);oval(-51,12,12,16,deep,ink)
   line(mint,2.2,-57,12,-51,5,-45,12,-51,19,-57,12)
   for(let j=0;j<5;j++)oval(-51+16*cos(j*TAU/5),12+21*sin(j*TAU/5),1.3,1.3,ink)
   oval(0,0,72,72,'#4effed0d',ice,1.2)
   path('M-65 -21Q-53 -61 -11 -66',null,'#f6fff4db',5.3)
   path('M56 32Q48 48 33 54',null,ice,2.6)
   path('M41 -53Q59 -46 66 -20L58 -17Q54 -38 41 -53Z','#eeffffa0',null)
   oval(-64,-8,2,3,paper)
  }else gearAt(g,'hat',k.hat,0,-33,116,70)
 })
 // Pressure-shell guitar. Its offset bridge is also the pick pivot.
 area(ox,oy,A,1,1,()=>{
  if(k.axe)area(0,0,0,unit,unit,()=>Axes.draw(g,k.axe-1))
  else{
   path('M-46 -23Q-30 -43 -11 -29Q7 -17 19 -33L36 -44Q40 -25 28 -17L44 -6L29 11Q31 21 47 29Q30 33 16 26Q9 24 -5 36Q-19 48 -42 35L-54 18L-46 11L-58 1L-47 -6L-55 -13Z',coral,ink,4)
   path('M-46 -20L-36 -6L-44 1L-34 10L-41 22L-20 28L-7 22Q14 11 29 22Q-4 21 -13 37Q-33 42 -45 30L-51 19L-43 9L-52 1L-43 -5Z',berry,null)
   path('M-38 -21Q-14 -7 -15 -22L4 -12L19 -20L12 4Q10 22 -9 23Q-23 24 -28 14L-30 0Z',mint,ink,2.1)
   path('M22 -9L144 -7L148 7L22 10Z',deep,ink,3.3)
   path('M142 -7L155 -14L165 -10L176 -14L186 -9L180 3L159 10L142 7Z',coral,ink,2.8)
   for(let j=0;j<14;j++){
    const x=29+7.9*j
    line('#92b8c1',1,x,-7,x,7)
    if(j%3===1)oval(x+4,0,1.8,1.8,ice)
   }
   for(let j=0;j<4;j++){
    const x=151+j*8,y=j%2?11:-14
    line(ink,3,x,y*.25,x,y);oval(x,y,3.1,2.7,mint,ink,1.4)
   }
   line(ink,5,-18,-8,-18,8);line(ink,7,12,-12,12,12)
   for(let j=-2;j<=2;j++)line(paper,.82,-21,j*2.1,156,j*1.75)
   for(let j=0;j<3;j++)oval(6+j*7,18+j*1.4,2.7,2.7,gold,ink,1.2)
   line(paper,1.9,-44,-22,-30,-29,-18,-26)
  }
 })
 // Finger pressure and palm follow each fret, including taps and vibrato.
 area(fx,fy,A,1,1,()=>{
  oval(0,5,13,11,deep,ink,2.4)
  for(let i=0;i<4;i++){
   const v=(i-1.5)*6.3,height=(round(s.fret)+i)%4===0?2+h*3:0
   line(ink,7,v,5,v-2,-5-height);line(i===0?gold:paper,4.1,v,4,v-2,-5-height)
  }
  line(mint,2,-8,10,5,10)
 })
 const pick=ox+3+5*sin(b),strum=oy+(s.tap?-13:19*s.swing)+3*cos(b)+(s.hold?2.6*sin(t*26):0)
 sleeve(-40,7,-66-5*h,43+strum*.15,pick-4,strum)
 area(pick,strum,A+.32*s.swing,1,1,()=>{
  oval(0,0,12,11,deep,ink,2.6)
  path('M4 0L16 2L11 10Z',mint,ink,1.5)
  for(let i=-1;i<=1;i++)line(paper,3.5,-1,i*4,7,i*4+1)
  line(gold,4,-3,-7,10,-4)
 })
 if(s.level&&h>.06){
  // A tap sends a little jet from the fretting hand instead of the pick.
  const x=s.tap?fx:pick,y=s.tap?fy:strum
  g.globalAlpha=.84*h
  for(let i=0;i<2+s.level;i++){
   const v=17+(1-h)*(12+i*6),a=-2.92+.5*i
   oval(x+v*cos(a),y+v*sin(a),1.4+i*.46,1.4+i*.46,'#45eac05e',ice,1.3)
  }
  g.globalAlpha=1
 }
 g.restore()
}
// Bitume is composed in integer coordinates on a 112 × 140 sprite.
// No fractional rotations or canvas filters are used for the base sprite.
const pixels=new WeakMap()
function bitume(cv,out,k,s){
 let buf=pixels.get(cv)
 if(!buf){
  buf=document.createElement('canvas');buf.width=112;buf.height=140;pixels.set(cv,buf)
 }
 const g=buf.getContext('2d')
 g.clearRect(0,0,112,140);g.imageSmoothingEnabled=false
 const black='#0d0921',hot='#ff414b',lit='#ff8867',dark='#bd2749',shadow='#741e4d'
 const neon='#c552ff',lilac='#ee82ff',violet='#7133bf',blue='#1e214d',yolk='#ffdc28',orange='#ff8618'
 function box(x,y,w,h,c){g.fillStyle=c;g.fillRect(round(x),round(y),round(w),round(h))}
 function ball(x,y,r,c){
  for(let j=-r;j<=r;j++){
   const w=round(Math.sqrt(r*r-j*j))
   box(x-w,y+j,w*2+1,1,c)
  }
 }
 function pipe(x,y,u,v,r,c){
  const steps=max(1,round(max(abs(u-x),abs(v-y))))
  for(let j=0;j<=steps;j++){
   const dx=round(x+(u-x)*j/steps),dy=round(y+(v-y)*j/steps)
   box(dx-r,dy-r,r*2+1,r*2+1,c)
  }
 }
 const t=s.time,b=s.beat*TAU,h=s.hit,rock=k.pose===2,flow=k.pose===1,solo=k.pose===3
 const x=50+round((flow?5:2)*sin(b*.5)),y=52+round(sin(b)*(rock?3:1.8)+2*h)
 const beat=round(2*cos(b))
 // Articulate three pairs of legs from sockets on the carapace. The rear
 // feet dance a syncopation against the two slower weight-bearing boots.
 for(const d of [-1,1]){
  for(let i=0;i<3;i++){
   const xb=x+d*(18-i*4),yb=y+22+i*5
   const a=sin(b*(i===0?1:.5)+d*1.57+i*.88)
   const knee=52+d*(42-i*8)+round(a*2),ky=80+i*9+round(a*2)
   const fx=52+d*(45-i*11),fy=105+i*11-round(max(0,a)*(i===2?3:6))
   pipe(xb,yb,knee,ky,4,black);pipe(knee,ky,fx,fy-5,3,black)
   pipe(xb,yb,knee,ky,2,i===2?hot:dark);pipe(knee,ky,fx,fy-5,1,hot)
   box(knee-2,ky-2,5,5,hot);box(knee-1,ky-2,3,1,lit)
   if(i<2){
    box(fx-3,fy-6,7,8,black);box(fx-2,fy-5,5,4,shadow)
    box(fx-2,fy-6,5,2,hot);box(fx-2+d*2,fy-1,5,1,lit)
   }else if(k.shoes)gearAt(g,'shoes',k.shoes,fx,fy+2,d*26,25,0,'pixel')
   else{
    const sx=fx+d*2
    box(sx-7,fy-12,15,13,black);box(sx-9,fy-6,19,9,black)
    box(sx-6,fy-11,13,8,blue);box(sx-8,fy-5,17,5,blue)
    box(sx-7,fy-10,15,2,neon);box(sx-8,fy,17,1,paper)
    for(let j=0;j<3;j++)box(fx-3,fy-7+j*2,7,1,paper)
    box(sx+d*5-2,fy-4,5,4,yolk)
   }
  }
 }
 // Spikes bend progressively from the centre to the outer rows.
 if(!k.hat)for(let j=-4;j<=4;j++){
  const u=x+j*4-2,v=y-40+abs(j)*3+round(sin(b-j*.52)*2)
  const w=round(3*sin(b*.5-j*.32))+j
  pipe(u+w,v,u,y-14,3,black);pipe(u+w,v,u,y-14,2,violet)
  box(u+w-1,v-1,4,7,neon);box(u+w,v-3,3,3,lilac);box(u+w-2,v+3,2,7,lilac)
 }
 // Cheeks and spines are individual hard-edged slices.
 for(const d of [-1,1])for(let i=0;i<3;i++){
  const u=x+d*24,v=y+6*i
  pipe(u,v,u+7*d,v-6,2,black);pipe(u,v,u+6*d,v-4,1,hot)
 }
 for(let j=-24;j<=24;j++){
  const span=min(29,round(36-abs(j)*.85))
  box(x-span,y+j,span*2+1,1,black)
  if(abs(j)>22)continue
  box(x-span+2,y+j,span*2-3,1,j<-20?lit:j>16?shadow:j>10?dark:hot)
  if(j>=-19&&j<10)box(x-span+2,y+j,2,1,j<-6?lit:dark)
 }
 if(k.jacket)gearAt(g,'jacket',k.jacket,x,y+14,48,32,0,'pixel')
 else{
  box(x-22,y+16,45,29,black);box(x-19,y+18,39,25,blue)
  for(let d of [-1,1]){
   pipe(x+20*d,y+15,x+8*d,y+33,2,black)
   pipe(x+20*d,y+15,x+8*d,y+33,1,violet)
   for(let i=0;i<3;i++)box(x+(18-i*3)*d-1,y+19+i*4,3,2,paper)
  }
  box(x-5,y+20,11,16,shadow);box(x-2,y+20,5,12,hot)
  box(x-20,y+39,41,3,neon)
 }
 // Checker sunglasses lift by one pixel on impact. Behind the dark lenses
 // a pair of cream pixels snaps shut on the blink.
 const shut=(t+.2)%2.83<.12
 const glasses=y-11-round(1.4*h)
 for(const d of [-1,1]){
  const u=x+d*13
  box(u-11,glasses,23,12,black);box(u-9,glasses+12,19,2,black)
  box(u-8,glasses+14,17,1,shadow)
  for(let j=0;j<3;j++)for(let i=0;i<6;i++)if((i+j)%2)box(u-9+i*3,glasses+2+j*3,3,3,j===0?paper:j===1?'#b5f6ff':'#718fbb')
  if(shut){box(u-10,glasses+4,21,6,black);box(u-7,glasses+7,15,1,mint)}
  else{box(u-8,glasses+1,7,1,paper);box(u+4,glasses+4,2,5,ice)}
  box(u+8*d-1,glasses-3,4,1,lit)
  for(let i=0;i<3;i++)box(u+d*(5+3*i),y+6+i%2*2,2,1,lit)
 }
 box(x-3,glasses+2,7,3,black)
 const mouth=round((s.hold?3:1.5)+1.6*h+1.15*sin(t*11))
 box(x-11,y+6,23,4,black);box(x-9,y+9,19,3+mouth,black)
 box(x-7,y+12+mouth,15,1,black)
 box(x-9,y+7,19,2,paper);box(x-7,y+9,3,1,paper);box(x+6,y+9,2,1,paper)
 box(x-4,y+10+mouth,11,1,lit);box(x-2,y+9+mouth,6,1,red)
 if(k.hat)gearAt(g,'hat',k.hat,x,y-17,49,34,0,'pixel')
 else for(let j=-4;j<=4;j++){
  const w=round(sin(b-j*.52)*2),u=x+j*4
  box(u-2,y-26+abs(j)+w,5,7,neon)
  box(u-1,y-22+abs(j)+w,4,5,violet)
  box(u-2,y-27+abs(j)+w,3,3,lilac)
 }
 const gx=x-16,gy=y+38+beat,theta=-.41+(solo?-.19:0)+.037*sin(.5*b)-h*.035
 const c=cos(theta),z=sin(theta),unit=34
 const f=round(unit*(1.46-.17*s.fret)),fx=gx+round(f*c),fy=gy+round(f*z)
 const sx=gx+2,sy=gy+round((s.tap?-5:7*s.swing)+(s.hold?1.6*sin(t*24):0))
 function arm(x1,y1,u,v,x2,y2){
  pipe(x1,y1,u,v,5,black);pipe(u,v,x2,y2,4,black)
  pipe(x1,y1,u,v,3,dark);pipe(u,v,x2,y2,2,hot)
  const outfit=Costumes.thread(k.jacket)
  if(outfit){
   pipe(x1,y1,u,v,3,outfit.base)
   pipe(x1-2,y1-2,u-2,v-2,0,outfit.trim)
  }
  ball(u,v,4,outfit?.base||shadow);box(u-2,v-3,5,2,outfit?.trim||lit)
  box(x2-5,y2-1,11,5,black);box(x2-4,y2,9,1,outfit?.trim||neon)
 }
 arm(x+22,y+19,x+31,gy+5,fx,fy+3)
 if(k.axe){
  g.save();g.translate(gx,gy);g.rotate(theta);g.scale(unit,unit)
  Axes.draw(g,k.axe-1);g.restore()
 }else{
  const nx=gx+round(c*56),ny=gy+round(z*56)
  pipe(gx,gy,nx,ny,4,black);pipe(gx,gy,nx,ny,2,orange)
  pipe(gx,gy,nx,ny,1,blue)
  for(let i=14;i<55;i+=4){
   const u=gx+round(i*c),v=gy+round(i*z)
   box(u-1,v-2,1,2,paper);box(u,v,1,3,paper)
  }
  pipe(nx,ny,nx+9,ny-5,4,black);pipe(nx,ny,nx+9,ny-5,2,yolk)
  for(let j=0;j<4;j++)box(nx+j*3,ny-5-j*2,2,3,paper)
  for(let j=-14;j<=14;j++){
   const span=round(17-abs(j)*.3-5*Math.cos(j*.33))
   box(gx-span,gy+j,span*2+1,1,black)
   if(abs(j)<13)box(gx-span+2,gy+j,span*2-3,1,j>8?orange:yolk)
  }
  box(gx-13,gy-11,14,2,paper);box(gx-15,gy-9,3,6,lemon)
  box(gx-7,gy-6,18,12,black);box(gx-5,gy-5,14,9,blue)
  for(let j=0;j<3;j++)box(gx+j*3,gy+8,2,2,black)
  pipe(gx-6,gy+2,gx+15,gy+round(z*16),0,paper)
  pipe(gx-6,gy+4,gx+15,gy+round(z*16)+2,0,paper)
 }
 arm(x-23,y+16,x-32,gy-5-round(h*6),sx-4,sy)
 function claw(u,v,d,open){
  const gap=round(2+open*3)
  box(u-7,v-5,15,14,black);box(u-5,v-7,11,16,black)
  box(u-5,v-5,11,12,dark);box(u-4,v-6,8,10,hot);box(u-4,v-3,2,4,lit)
  for(let i of [-1,1]){
   const px=u+i*gap
   pipe(u+i*4,v-2,px,v-9,2,black)
   pipe(u+i*4,v-2,px,v-9,1,hot)
   box(px-1,v-11,3,3,black);box(px,v-10,1,2,lit)
   box(px-i,v-8,1,2,paper)
  }
  box(u-5,v+5,11,2,black);box(u-1+d*3,v+5,2,2,paper)
 }
 claw(fx,fy+2,1,s.tap?h:.2)
 claw(sx-1,sy,-1,s.tap?.12:.15+h*.8)
 if(s.level&&h>.15){
  const u=(s.tap?fx:sx)+8,v=(s.tap?fy:sy)-7
  for(let i=0;i<3;i++){
   const a=i-1,r=round((1-h)*5)
   pipe(u+r,v+3*a,u+4+r,v+5*a,0,i%2?mint:yolk)
  }
 }
 out.imageSmoothingEnabled=false
 out.drawImage(buf,0,0,cv.width,cv.height)
}
function draw(canvas,id,gear={},state={}){
 if(!canvas||id!==44&&id!==45)return
 const c=canvas.getContext('2d')
 const k={hat:+gear.hat||0,jacket:+gear.jacket||0,shoes:+gear.shoes||0,axe:+gear.axe||0,pose:+gear.pose||0}
 // Body and tint are CSS finish passes in Players.compose, as on the other skins.
 const s={time:Number(state.time)||0,beat:Number(state.beat)||0,hit:limit(state.hit,1),
  swing:Number(state.swing)||0,fret:limit(state.fret??2,4),hold:!!state.hold,tap:!!state.tap,
  level:limit(state.level??gear.fx,2),combo:+state.combo||0}
 c.save();c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,canvas.width,canvas.height)
 if(id===45)bitume(canvas,c,k,s)
 else{c.scale(canvas.width/320,canvas.height/400);if(k.hat)c.translate(0,9);nacre(c,k,s)}
 c.restore()
 if(canvas.previousElementSibling?.classList?.contains('fallback41'))canvas.previousElementSibling.hidden=true
}
return {draw}
})()
