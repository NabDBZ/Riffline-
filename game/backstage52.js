// Perspective projection of the room around the current outfit. The concert
// camera, wardrobe, records and room use the same catalogue IDs.
window.Backstage52=(()=>{
'use strict'
const places=[
 ['Garage','Garage',0,'#ffa744','#633128','#282334',4],
 ['Nuit à Osaka','Osaka nights',1,'#ff7aaf','#682445','#21182e',0],
 ['Studio','Recording studio',3,'#81f0d8','#235054','#152133',6],
 ['Penthouse','Penthouse',5,'#70caff','#344988','#151438',4],
 ['Crypte','Gothic castle',8,'#ef7272','#602024','#221a32',3],
 ['Chambre 16 bits','16-bit bedroom',12,'#ffed66','#315caf','#231747',2],
 ['Maison de Pogo','Pogo’s houseboat',16,'#76ffef','#214683','#242550',3],
 ['Station orbitale','Orbit station',20,'#c4f9ff','#375471','#161932',7]
]
const prefs='riffline.backstage52',saved=read(prefs,{room:0,angle:2,poster:0,guitar:1,award:0})
const t=(a,b)=>Face52.t(a,b)
const lamps=['#ee716a','#ffde79','#97f4ed','#b287fc']
function draw(canvas,d,guitar){
 const c=canvas.getContext('2d'),[,,,light,wall,floor,outside]=places[d.room]
 const yaw=(d.angle-2)*.105,cos=Math.cos(yaw),sin=Math.sin(yaw)
 // Fixed target with orbiting camera, dimensions in metres.
 const proj=([x,y,z])=>{
  const depth=9+cos*z+sin*x,k=882/depth
  return [480+(cos*x-sin*z)*k,286+(1.92-y)*k]
 }
 function path(points,fill,line){
  c.beginPath();points.map(proj).forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y))
  c.closePath()
  if(fill){c.fillStyle=fill;c.fill()}
  if(line){c.strokeStyle=line;c.lineWidth=1.6;c.stroke()}
 }
 function rect(x,y,z,w,h,col,line){path([[x,y,z],[x+w,y,z],[x+w,y+h,z],[x,y+h,z]],col,line)}
 function box(x,y,z,w,h,depth,col,line='#0004'){
  const B=z+depth
  for(const X of [x,x+w])path([[X,y,z],[X,y,B],[X,y+h,B],[X,y+h,z]],floor,line)
  path([[x,y+h,z],[x+w,y+h,z],[x+w,y+h,B],[x,y+h,B]],col,line)
  rect(x,y,z,w,h,col,line);rect(x,y,z,w,h,'#0003')
 }
 function cylinder(x,y,z,w,h,top,side){
  const ring=a=>Array.from({length:48},(_,i)=>[x+w*Math.sin(i*Math.PI/24),a,z+w*Math.cos(i*Math.PI/24)])
  const a=ring(y),b=ring(y+h)
  path(a,side)
  for(let j=0;j<47;j++)path([a[j],a[j+1],b[j+1],b[j]],side)
  path(b,top,light)
 }
 function circle(x,y,z,r,color,line){
  const [X,Y]=proj([x,y,z]),R=Math.abs(Y-proj([x,y+r,z])[1])
  c.beginPath();c.arc(X,Y,R,0,Math.PI*2);c.fillStyle=color;c.fill()
  if(line){c.lineWidth=3;c.strokeStyle=line;c.stroke()}
 }
 function surface(x,y,z,w,h,image){
  // Vertical strips follow the vanishing points even on a steep orbit.
  for(let j=0;j<128;j++){
   const X=x+w*j/128,a=proj([X,y+h,z]),b=proj([X+w/128,y,z])
   c.drawImage(image,j*image.width/128,0,image.width/128,image.height,a[0],a[1],b[0]-a[0]+1,b[1]-a[1])
  }
 }
 const window52=document.createElement('canvas');window52.width=550;window52.height=275
 Show52.preview(window52,outside,.5)
 c.fillStyle=floor;c.fillRect(0,0,960,580)
 rect(-6,0,3.7,12,7,wall)
 for(let i=-6;i<6;i++){
  for(let j=-5;j<4;j++){
   const k=Math.min(j+1,3.7)
   path([[i,0,j],[i+1,0,j],[i+1,0,k],[i,0,k]],(i+j)%2?floor:wall,light+'35')
  }
 }
 for(let i=0;i<20;i++)rect(-6+.6*i,0,3.69,.585,7,i%2?'#0002':'#ffffff09')
 if(d.room===0||d.room===4){
  for(let j=0;j<14;j++)for(let i=-7;i<7;i++)rect(i+.5*(j%2),j*.47,3.66,.966,.435,(j+i)%3?'#1b152044':'#ffffff14')
 }
 for(const x of [-6,6]){
  const k=x<0?0:1
  path([[x,0,-6],[x,0,3.7],[x,6.6,3.7],[x,6.6,-6]],floor)
  for(let j=-4;j<4;j++)path([[x,0,j],[x,0,j+.84],[x,6.6,j+.84],[x,6.6,j]],j%2?'#060815':'#181733',light+'36')
  box(x-.14,0,2.9,.28,6,.6,light)
  box(k?3.48:-5.25,0,2,1.8,1.18,1.4,wall)
 }
 box(-6,5.2,2.9,12,.42,1,floor);rect(-6,5.24,2.89,12,.064,light)
 if([1,3,4,6,7].includes(d.room)){
  c.save()
  if([6,7].includes(d.room)){
   circle(0,3.48,3.56,1.75,'#0b152b',light)
   circle(0,3.48,3.55,1.52,'#142036');c.clip()
  }
  surface(-2.65,1.72,3.4,5.3,3.42,window52)
  c.restore()
  if(d.room===1)for(let i=-2;i<=2;i++)rect(i,1.7,3.39,.051,3.48,floor)
  if(d.room===4)for(let i=-2;i<=2;i++)path([[i-.48,5.19,3.35],[i,4.64,3.35],[i+.48,5.19,3.35]],floor,light)
 }else if(d.room===5){
  for(let j=0;j<9;j++)for(let i=0;i<13;i++)if(((j+j*i+i*2)%7)<3)rect(i*.38-2.43,1.65+j*.38,3.5,.36,.36,lamps[(j+i)%4])
 }else{
  for(let j=0;j<29;j++){
   const h=.28+1.32*Math.cos(j*2.35)**2
   rect(-2.6+j*.18,3.85-h*.5,3.55,.105,h,light)
  }
 }
 const poster=document.createElement('canvas');poster.width=360;poster.height=310
 Show52.preview(poster,d.poster)
 box(2.67,2.59,3,2.69,2.28,.23,floor)
 surface(2.8,2.71,2.97,2.43,2.04,poster)
 box(-5.18,2.06,2.99,2.42,2.94,.24,floor)
 for(let j=0;j<3;j++)rect(-5,2.34+.8*j,2.96,2,.052,light)
 const thumb=document.createElement('canvas');thumb.width=350;thumb.height=350
 const g=thumb.getContext('2d')
 g.translate(165,180);g.rotate(-1.21);g.scale(149,149);g.translate(-.68,0);Axes.draw(g,guitar.n-1)
 const [x,y]=proj([-4,3.54,2.8])
 c.drawImage(thumb,x-104,y-102,208,208)
 const achievements=Legends52.data
 const medals=records().map(s=>Legends52.tier(s.best))
 for(let j=0;j<3;j++){
  const X=3.12+j*.87
  const ink=['#323146','#b86844','#b4a19e','#ffcf74','#c6edff','#7effe7'][(j<medals.length?medals[(j+d.award)%medals.length]:0)||0]
  box(X-.37,1.57,2.01,.73,.92,.14,'#111326',ink);circle(X,2.13,2,.28,ink,'#0007');circle(X,2.13,1.99,.08,floor)
  rect(X-.17,1.64,1.99,.34,.06,ink)
 }
 if(achievements.awards.length){
  const gold='#ffcf52'
  cylinder(-2.63,0,.54,.4,1.23,'#825638','#1a1530')
  cylinder(-2.63,1.23,.54,.13,.36,gold,'#b3601c')
  path([[-3,1.95,.54],[-2.77,1.48,.54],[-2.49,1.48,.54],[-2.26,1.95,.54]],gold,'#fff8c2')
  for(const X of [-2.94,-2.32])circle(X,1.78,.6,.142,'#fbd37233',gold)
 }
 for(const side of [-1,1]){
  const X=side*3.88
  box(X-.58,0,.13,1.16,1.23,1.2,'#111320',light+'55')
  for(const [Y,R] of [[.64,.46]]){
   circle(X,Y,.11,R,'#26263d','#070913');circle(X,Y,.1,R*.78,'#12121d',light);circle(X,Y,.09,R*.38,wall)
  }
 }
 for(let i=0;i<20;i++)circle(-5.32+i*.56,5.52+.12*Math.cos(i*.53),2.5,.065,lamps[i%4])
 cylinder(0,0,0,1.86,.16,floor,light)
 cylinder(0,.16,0,1.83,.16,'#23243a','#111023')
 const glow=c.createRadialGradient(480,216,35,480,216,420)
 glow.addColorStop(0,light+'42');glow.addColorStop(1,light+'00')
 c.fillStyle=glow;c.fillRect(0,0,960,580)
}
const records=()=>Object.entries(Legends52.data.tracks).filter(([,track])=>track.best>=45)
 .map(([id,track])=>({id,best:track.best})).sort((a,b)=>b.best-a.best)
function open(back=()=>Face52.hub(12)){
 const guitars=Shop.closet.items().filter(v=>v.part==='axe')
 const d={...saved,angle:saved.angle??2}
 const awards=records()
 d.award=wrap(d.award,Math.max(1,awards.length))
 const title=()=>songs().find(s=>s.id===awards[d.award]?.id)?.title||t('À débloquer','Locked')
 const show=(at=0)=>{
  Face52.page52('Home',back,()=>show(at))
  const place=places[d.room],unlocked=Legends52.data.wins>=place[2],who=Shop.skin()
  const guitar=guitars.find(v=>v.n===d.guitar)||guitars[0]
  const change=(k,n)=>delta=>{d[k]=wrap(d[k]+delta,n);show(focus)}
  const right=choice(t('Lieu','Room'),place[+Lang.english()],change('room',places.length))+
   choice(t('Angle','Angle'),[-12,-6,0,6,12][d.angle]+'°',change('angle',5))+
   choice(t('Guitare','Guitar'),guitar.name,delta=>{d.guitar=guitars[wrap(guitars.indexOf(guitar)+delta,guitars.length)].n;show(focus)})+
   choice(t('Affiche','Poster'),Show52.venues[d.poster].name,change('poster',12))+
   choice(t('Disque','Record'),title(),change('award',Math.max(1,awards.length)))+
   btn(t('Vestiaire','Locker'),()=>Locker.open(()=>show(5)))+
   btn(unlocked?t('Enregistrer','Save'):t('Gagner ','Win ')+place[2]+t(' concerts',' shows'),()=>{
    if(!unlocked)return toast(t('Encore ','Remaining ')+(place[2]-Legends52.data.wins))
    Object.assign(saved,d);save(prefs,d);toast(t('Loge enregistrée','Backstage saved'));back()
   },'cta')
  shell('<section class="split52 roomLayout52"><div>'+Face52.strip(place[+Lang.english()],'BACKSTAGE / '+(d.room+1)+' · 8')+
   '<div class="room52"><canvas id="space52" width="960" height="580"></canvas><div class="resident52">'+Shop.display(Career.data.look)+'</div></div><p>'+safe(who?.name||Career.musician().name)+' · '+Legends52.data.wins+' '+t('concerts réussis','wins')+' · '+Legends52.data.awards.length+' '+t('trophées','trophies')+'</p></div><div class="stack box52">'+right+'</div></section>',at)
  draw($('space52'),d,guitar)
 }
 show()
}
return {open,places}
})()
