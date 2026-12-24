// Eight venues built around a shared contact plane (y=281 in a 1000-unit viewport).
// Camera, lamps and the passing train are functions of the song clock.
window.Tour52=(()=>{
'use strict'
const halls=[10,5,1,13,5,15,3,0]
const palette=[
 ['#ffb660','#cc4338','#25172b'],['#f9dd86','#59ba9f','#301e2c'],
 ['#80fdd8','#2f6cc1','#102136'],['#ff509f','#5a5dff','#100b2c'],
 ['#ffd186','#bc2448','#2a0a20'],['#fff892','#ff8079','#35235a'],
 ['#6ee7ff','#3061a9','#0d152d'],['#ffdd62','#9d39a2','#151438']
]
const tau=2*Math.PI,{sin,cos}=Math
const mod=(x,n)=>((x%n)+n)%n
function paint(canvas,i,w,t,p,hype,preview){
 const c=canvas.getContext('2d'),[light,accent,ink]=palette[i]
 const L=-w/2,R=w/2,pulse=(.5+.5*cos(t*tau))**4
 c.setTransform(canvas.width/w,0,0,canvas.height/(preview?500:400),canvas.width/2,0)
 const box=(x,y,W,H,f)=>{c.fillStyle=f;c.fillRect(x,y,W,H)}
 function line(x,y,X,Y,r,f){
  c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.strokeStyle=f;c.lineWidth=r;c.stroke()
 }
 function shape(f,...points){
  c.beginPath()
  for(let j=0;j<points.length;j+=2)c.lineTo(points[j],points[j+1])
  c.closePath();c.fillStyle=f;c.fill()
 }
 function disk(x,y,r,k,h=r){c.fillStyle=k;c.beginPath();c.ellipse(x,y,r,h,0,0,tau);c.fill()}
 function shine(x,y,r,k){
  const g=c.createRadialGradient(x,y,1,x,y,r);g.addColorStop(0,k+'94');g.addColorStop(1,k+'00')
  box(x-r,y-r,r*2,r*2,g)
 }
 function grad(y,h,...f){
  const g=c.createLinearGradient(0,y,0,h)
  f.forEach((col,j)=>g.addColorStop(j/(f.length-1),col));return g
 }
 function sign(x,y,word){
  c.save();c.translate(x,y);c.rotate(-.06)
  c.font='italic 900 23px sans-serif';c.textAlign='center';c.fillStyle=light
  c.shadowColor=accent;c.shadowBlur=8;c.fillText(word,0,0);c.restore()
 }
 function cab(x,y,k){
  box(x-33,y-89,66,89,'#100f22');box(x-29,y-85,58,80,k+'55')
  for(const Y of [y-63,y-23]){
   disk(x,Y,19,ink);disk(x,Y,16,accent);disk(x,Y,15,'#171524');disk(x,Y,7,light)
  }
 }
 box(L,0,w,500,grad(0,260,ink,accent,ink))
 if(i===0){
  for(let j=0;j<14;j++)for(let x=L-50+(j%2)*25;x<R;x+=50)box(x,j*20,48,18,j%3?'#572737':'#703239')
  box(-231,20,462,260,ink)
  for(let y=25;y<254;y+=14)box(-213,y,426,12,grad(y,y+12,'#52414f','#31283d'))
  for(const d of [-1,1]){
   const x=d*314
   for(let n=0;n<3;n++){disk(x+8*n,246-27*n,46,'#171425',21);disk(x+8*n,241-27*n,34,'#45303a',13)}
   box(x-43,42,86,86,'#ffdf99');box(x-40,45,80,80,ink)
   shape(accent,x-30,47,x+29,47,x-9,80,x+28,80,x-26,122,x-5,89,x-31,89)
   for(let j=0;j<5;j++)line(d*227,j*47+28,d*216,j*47+47,9,light)
  }
  for(let x=L;x<R;x+=425)line(x,0,x+199,152,11,ink)
  box(-126,26,252,6,light);shine(0,26,161,light)
 }else if(i===1){
  for(let x=-1170;x<1320;x+=156){
   box(x-76,23,152,249,ink);box(x-65,33,130,195,grad(34,228,'#1e3150','#e16f70'))
   for(let j=0;j<7;j++){
    const X=x-65+j*19,y=102+43*sin(x*j+4)
    box(X,y,18,230-y,'#30243c')
    for(let q=y+6;q<208;q+=14)box(X+5,q,5,5,light)
   }
   box(x-65,106,130,5,ink);box(x-2,32,5,196,ink)
  }
  box(L,219,w,64,'#783b37');box(L,218,w,5,light)
  for(let x=-1140;x<R;x+=120){
   const y=78+28*cos(x*.017)
   line(x,0,x,y,2,ink);disk(x,y,21,accent,8);disk(x,y+4,7,light);shine(x,y,51,light)
  }
  for(const x of [-280,280]){
   box(x-55,117,110,80,ink);sign(x,165,x<0?'CAFÉ':'VINYL')
   disk(x,244,41,ink,10);box(x-4,244,8,27,ink)
  }
 }else if(i===2){
  for(let x=L-400+mod(t*46,400);x<R+40;x+=400){
   box(x,67,396,178,'#96c4d2');box(x,192,396,35,accent);box(x,181,396,7,light)
   for(let j=15;j<368;j+=74){
    box(x+j,90,63,82,ink);box(x+j+4,94,55,73,grad(94,167,'#75a8ba',ink))
    disk(x+j+32,147,11,ink);box(x+j+17,155,30,14,ink)
   }
  }
  for(let x=-1180;x<R;x+=335){
   box(x-14,0,28,266,ink);box(x-12,0,4,266,light);line(x,83,x+85,0,14,ink)
  }
  box(L,0,w,33,ink);box(L,231,w,17,'#edb540')
  box(-327,38,195,44,ink);sign(-231,67,'03  /  EST')
 }else if(i===3){
  for(let j=0;j<65;j++){
   const x=(j-32)*34,h=20+135*(.5+.5*sin(2.83*j+t*.91))*(.45+hype)
   for(let k=0;k<h;k+=14)box(x,220-k,27,9,k>90?light:accent)
  }
  for(const d of [-1,1]){
   const x=d*230
   line(x,0,x,40,2,light);disk(x,84,46,ink)
   for(let r=-4;r<=4;r++)for(let k=-4;k<=4;k++)if(k*k+r*r<=19)
    box(x+k*9-4,80+r*9,7,7,sin(k*.8+r*.49+t*.64)>.6?'#fff8ff':k%2?accent:light)
   for(let n=0;n<7;n++)line(x*2,236,cos(t*.33+n*.26)*d*550,-2,2,n%2?light:accent)
  }
 }else if(i===4){
  for(let j=0;j<3;j++){
   const y=82*j+3
   box(L,y,w,80,ink);box(L,y+68,w,9,light)
   for(let x=-950;x<R;x+=84){
    disk(x,y+51,31,accent,46);disk(x,y+53,24,'#331328',40);disk(x,y+63,3,light)
   }
  }
  box(-333,0,666,266,'#2c1126')
  for(const d of [-1,1]){
   for(let j=0;j<13;j++){
    const x=157+j*16+33*p
    shape(grad(0,245,j%2?'#b32144':'#8b193f','#550522'),d*x,0,d*(x+24),0,d*(x+76),252,d*(x+54),252)
   }
   for(let j=0;j<16;j++)disk(d*(18+j*22),5+44*sin(Math.PI*j/16),33,accent,20)
   line(d*199,144,d*381,130,9,light)
  }
 }else if(i===5){
  box(L,0,w,300,grad(0,300,'#66339a','#fb6a72','#ffcb73'))
  disk(-186,91,61,light)
  for(let j=0;j<2;j++)for(let x=L-155;x<R+200;x+=136)disk(x,283,153,j?'#39275f':'#874775',124+39*sin(x+j*2)-45*j)
  for(const d of [-1,1]){
   const x=312*d
   line(x,134,x-55,261,7,ink);line(x,134,x+55,261,7,ink)
   for(let j=0;j<18;j++){
    const a=j*tau/18+t*.024
    const X=x+86*cos(a),Y=130+86*sin(a)
    line(x,130,X,Y,3,ink);line(X,Y,x+86*cos(a+tau/18),130+86*sin(a+tau/18),3,light)
    disk(X,Y+5,8,j%2?light:accent)
   }
   shape(ink,90*d,241,146*d,129,228*d,241)
   shape(light,137*d,151,146*d,129,161*d,149)
  }
  for(let j=-17;j<18;j++){
   const x=j*58,y=9+36*cos(j*.38)
   shape(j%2?light:accent,x-17,y,x+17,y,x+9*sin(t*.4+j),y+26)
   line(x,y,x+58,9+36*cos((j+1)*.38),2,ink)
  }
 }else{
  for(let j=0;j<3;j++){
   const y=18+j*66+(i===7?66:0)
   disk(0,y,w*.73,ink,92)
   for(let k=0;k<3;k++)for(let x=L;x<R;x+=11){
    const Y=y+19+12*k-47*(x/R)**2
    disk(x,Y,2.4,sin(31*x+j*37+k+t*.37)>.84?'#fffacd':(x+j)%3?accent:'#62567c')
   }
   for(let x=L;x<R;x+=8)box(x,y+61-47*(x/R)**2,9,5,light)
  }
  for(const d of [-1,1]){
   if(i===6){
    const x=d*244
    line(x,0,x,54,4,light);box(x-82,50,164,128,ink);box(x-77,58,154,111,accent)
    sign(x,101,'RIFFLINE')
    for(let j=0;j<10;j++)box(x-63+13*j,152,10,-33*(.6+.4*sin(t+j*.6)),light)
   }else{
    for(let j=0;j<3;j++){
     const x=d*(185+126*j),r=mod((t+j*5+d)*.115,1)
     for(let k=0;k<24;k++){
      const a=k*tau/24
      line(x+64*r*cos(a),76+j*14+64*r*sin(a)+30*r*r,x+94*r*cos(a),76+j*14+94*r*sin(a)+30*r*r,3,k%3?light:'#ff96db')
     }
    }
   }
  }
 }
 // Wedges, footlights and the front of the riser.
 box(L,250,w,250,ink)
 const W=[242,286,325,370,420,480,550,630][i]
 shape(grad(226,340,ink,accent,ink),-W,244,W,244,W*1.4,328,-W*1.4,328)
 for(let x=-W;x<=W;x+=55)line(x,244,x*1.4,328,2,ink+'79')
 box(L,328,w,6,light)
 for(let x=-W*1.35;x<=W*1.35;x+=39)box(x,343,26,6,sin(x*.03+t*.8)>.35?light:accent)
 for(const d of [-1,1]){
  cab(d*Math.min(W-44,245),272,light)
  if(i>=3)cab(d*Math.min(W+28,318),272,accent)
  const x=d*(154+33*sin(t*.2))
  shape(grad(0,282,light+'12',light+'44'),x-11,0,x+11,0,d*120,285,-d*34,285)
  shine(x,0,84+pulse*26,light)
 }
 if(preview){
  const tags=Auditorium.atlas(),guests=Auditorium.halls[halls[i]].guests
  if(tags)for(let j=0;j<3;j++)for(let k=-12;k<=12;k++){
   const g=guests[mod(5*k+j*3,guests.length)],size=94+j*25
   c.drawImage(tags,(g%6)*224,Math.floor(g/6)*224,224,224,k*size*.64+j*29,338+j*46+6*sin(k),size,size)
  }
  box(L,359,w,141,grad(359,500,'#0000',ink+'aa'))
 }
}
function preview(canvas,i){
 paint(canvas,i,500*canvas.width/canvas.height,4,.4,.65,true)
 if(canvas.id==='stage52')Show52.artist52?.(canvas)
}
let surface,previous=''
function frame(i,aspect,beat,progress,hype,motion,width){
 const w=Math.min(2600,Math.max(1040,1000*aspect))
 if(!surface)surface=document.createElement('canvas')
 const W=Math.min(width,1550),key=[i,W,w,motion?Math.floor(beat*10):0,motion].join('/')
 const redraw=previous!==key
 if(redraw){
  if(surface.width!==W||surface.height!==Math.round(400*W/w)){
   surface.width=W;surface.height=Math.round(400*W/w)
  }
  paint(surface,i,w,motion?beat:0,progress,hype,false)
  previous=key
 }
 const [keyLight,fill,ink]=palette[i]
 return {surface,redraw,hall:{...Auditorium.halls[halls[i]],key:keyLight,fill,ink,pixel:false}}
}
return {frame,preview}
})()
