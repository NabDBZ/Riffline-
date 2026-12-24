// Solid-body workshop. The same outline and three lacquers drive the stage
// puppet, the turntable model and the catalogue. +X is the neck, +Y is up.
window.Axes=(()=>{
'use strict'
const kinds=['3D','Comics','Manga','Anime','Rétro','Scène','Encre','Vitrail','Marée','Cartouche 16']
const {sin,cos,PI}=Math,TAU=2*PI
const flower=(n,t,r,q,s=1)=>Array.from({length:n*2},(_,i)=>{let a=t-i*PI/n,m=i%2?q:r;return [cos(a)*m*s,sin(a)*m]})
// Hundredths of a body length. Each contour is cut by hand; radial order
// allows a closed triangle fan with no missing faces on the solid model.
const raw=[
 ['Prisme','333d91 70ffe5 f698ff',[45,0,27,-15,37,-34,0,-44,-34,-31,-55,4,-24,42,4,31,51,26,32,9]],
 ['Fer lunaire','353754 f4efff ff6f3c',[38,-4,54,-31,5,-21,-18,-50,-35,-20,-26,-6,-57,17,-8,24,2,45,28,34]],
 ['Turbine','134a64 24e4fa ffd740',flower(9,.12,47,37,1.08)],
 ['Séraphin','694232 ffd84c fffbdd',[41,0,29,-9,45,-28,-4,-23,-43,-52,-39,-33,-54,-37,-33,-9,-48,0,-32,10,-55,33,-38,31,-43,53,4,21,44,30,32,10]],
 ['Scarabée','114349 46dd85 bfff53',[39,0,30,-9,45,-33,17,-28,-3,-42,-31,-38,-46,-20,-52,0,-44,26,-12,44,21,34,45,36,30,9]],
 ['Glacier','539ae7 adf9ff eef9ff',[39,1,43,-22,16,-17,4,-46,-31,-32,-46,-11,-29,4,-52,26,-24,23,-9,52,13,28,48,47,28,14]],
 ['Boum !','bb2151 ffd636 fff6d4',flower(11,.04,53,27)],
 ['Mâchoire','216297 aefaff ffe2dd',[39,-6,51,-24,23,-17,5,-33,-13,-23,-52,-44,-26,-4,-49,25,-18,20,-9,31,1,22,24,43,29,15,47,9]],
 ['Voltage','e82a27 ffdc1c ffffff',[37,2,47,-30,13,-20,-8,-54,-13,-21,-53,-41,-24,-5,-55,28,-16,17,15,49,11,19,49,25]],
 ['Bulle pop','bd358f 6ffff2 fbf19e',[39,2,38,-20,21,-33,1,-35,-28,-54,-20,-32,-41,-30,-53,-17,-54,8,-41,28,-13,36,20,37,37,25]],
 ['Faucon','36335c ff5966 fdc446',[41,2,52,-31,19,-19,1,-35,-11,-17,-50,-28,-25,1,-41,20,-13,16,-30,46,12,23,47,26]],
 ['Poing final','a92540 ffad14 ffffc2',[39,3,44,-19,26,-35,-21,-31,-36,-16,-51,-14,-52,9,-41,15,-36,35,-17,39,-6,31,6,45,22,41,26,27,42,24]],
 ['Encre vive','272538 f1ece2 ff3729',[38,0,48,-13,27,-18,24,-28,-16,-34,-55,-12,-32,0,-48,12,-37,32,5,30,9,17,54,24]],
 ['Kitsuné','bb3734 fff4d7 f5aa1c',[41,0,30,-12,31,-25,1,-38,-17,-25,-53,-39,-39,-4,-54,32,-27,20,-10,41,17,23,45,46]],
 ['Oni blanc','565773 fcf7e7 e51365',[41,1,28,-13,32,-36,6,-30,-17,-44,-41,-30,-47,0,-37,16,-48,43,-10,21,14,45,16,20,53,33]],
 ['Étoile ninja','22233b 9cadde e52c55',[[52,25],[23,-4],[42,-52],[-2,-23],[-52,-25],[-23,4],[-42,52],[2,23]]],
 ['Carpe koï','2c477a ffc793 ff5924',[36,0,52,-34,14,-21,-6,-33,-36,-29,-53,-12,-54,0,-44,16,-28,31,-8,37,16,23,50,30]],
 ['Grue pliée','544a6a efebfa ff315d',[41,2,30,-16,50,-38,-10,-24,-40,-52,-31,-13,-59,3,-17,25,12,55,20,22,43,21]],
 ['Sakura','cb487e ffbbcd fff0da',flower(5,.08,51,32,1.04)],
 ['Sylphe','17807c 5effc1 fbf39d',[39,-1,45,-29,14,-22,-31,-44,-19,-16,-41,-16,-52,-2,-35,9,-50,17,-22,19,-47,43,17,28,50,31,32,12]],
 ['Polaris','484ace ffde70 fbfcff',flower(6,.21,54,25)],
 ['Mécha 07','194773 ef413a 9ffbff',[40,0,40,-13,50,-30,24,-38,12,-32,-18,-32,-32,-22,-53,-20,-40,0,-55,24,-23,23,-13,40,7,40,19,24,51,32,42,12]],
 ['Nébuleuse','693dba ff81ec 7eeeff',[43,0,34,-14,48,-32,19,-25,1,-42,-18,-39,-32,-27,-34,-13,-52,2,-42,21,-24,30,-8,27,11,42,36,33]],
 ['Phénix','bd263d ff9112 fff682',[39,0,55,-39,19,-19,5,-35,-26,-54,-13,-19,-54,-26,-31,-5,-53,11,-27,9,-38,45,-8,24,6,50,25,31,47,35,29,11]],
 ['Huit bits','2670ce 7df966 fff369',[38,0,38,-17,25,-17,25,-31,12,-31,12,-42,-24,-42,-24,-30,-38,-30,-38,-16,-49,-16,-49,16,-38,16,-38,29,-24,29,-24,42,12,42,12,30,25,30,25,18,38,18]],
 ['Cartouche','666599 dfe0c8 acf324',[38,0,38,-21,29,-21,29,-39,-38,-39,-48,-29,-48,39,28,39,28,23,38,23]],
 ['Turbo 86','3e2271 ff3c95 3ffff3',[46,0,38,-14,53,-35,-11,-28,-50,-40,-32,-12,-55,3,-21,31,36,44,23,16,45,14]],
 ['Borne royale','d94d2b ffda3f 7efdf7',[43,0,48,-24,25,-24,26,-40,-26,-40,-30,-24,-48,-18,-48,18,-30,24,-26,40,26,40,25,24,48,24]],
 ['Face B','272837 e2673b fff0a7',[43,0,43,-26,35,-34,-41,-34,-51,-26,-51,26,-41,34,35,34,43,26]],
 ['Juke-box','1e7781 ff777c ffffbb',[39,0,42,-25,29,-30,29,-39,-16,-39,-36,-34,-49,-21,-55,0,-49,21,-36,34,-16,39,29,39,29,30,42,25]],
 ['Minuit','192032 d0ad65 ffeecf',[40,0,44,-15,37,-25,23,-30,9,-27,-7,-32,-24,-41,-43,-34,-53,-13,-51,14,-41,32,-28,39,-13,35,7,28,26,35,45,31,51,22,37,11]],
 ['Ambre','a3371e f69f35 fce6a0',[39,0,35,-10,41,-23,25,-29,3,-24,-22,-35,-41,-29,-53,-12,-53,11,-44,26,-28,34,-10,33,10,29,28,30,40,24,45,17]],
 ['Cabaret','813057 f8c567 ffe6d6',[39,0,47,-30,24,-31,10,-24,-6,-36,-29,-41,-46,-29,-55,0,-46,29,-29,41,-6,36,10,24,24,31,47,30]],
 ['Venin','164836 b4ec4f edffb6',[41,0,53,-22,8,-18,-15,-45,-48,-21,-27,0,-49,24,-25,21,-29,45,2,22,43,36,32,12]],
 ['Rose des vents','225170 c09060 fbf0c2',[45,0,36,-16,22,-31,-2,-39,-23,-33,-43,-20,-49,0,-43,20,-23,33,-2,39,22,31,36,16]],
 ['Dernier rappel','31202f e12b40 ffdeb4',[43,0,46,-25,20,-25,8,-19,-23,-45,-46,-35,-56,-13,-41,2,-52,35,-24,45,9,26,38,43,55,39,37,13]],
 // Encre. The neck and all hardware also use grayscale, even the strings.
 ['Œil du cyclone','151515 ffffff c6c6c6',[43,0,39,-13,52,-18,9,-28,-9,-38,-36,-30,-56,-3,-45,24,-17,39,21,35,50,49,33,22,49,22]],
 ['Croissant noir','080808 bfbfbf ffffff',[38,0,31,-10,29,-21,45,-41,18,-46,-11,-44,-35,-33,-51,-12,-53,9,-42,30,-24,43,3,48,38,46,21,25,27,13]],
 ['Marée haute','333333 e6e6e6 ffffff',[40,0,36,-15,49,-31,25,-28,8,-35,-16,-34,-43,-41,-31,-23,-53,-12,-51,11,-38,34,-18,46,2,48,22,41,30,27,19,16,44,10]],
 ['Freux','101010 fafafa 969696',[44,0,28,-10,45,-21,6,-18,-17,-48,-18,-27,-42,-45,-28,-11,-57,-20,-32,0,-58,16,-29,13,-49,37,-20,21,-33,53,-3,27,17,41,15,20,54,28]],
 ['Masque Nô','242424 f8f8f8 cccccc',[37,0,39,-19,24,-31,12,-44,-10,-47,-28,-36,-34,-23,-47,-12,-49,16,-34,23,-44,49,-15,34,3,37,37,51,29,25,43,18]],
 ['Coupe franche','090909 eeeeee b5b5b5',[41,0,55,-22,21,-14,0,-47,-8,-22,-47,-51,-26,-8,-58,9,-23,15,-16,43,2,24,50,46,25,15,50,11]],
 // Vitrail. Leaded rosette, butterfly, lancet arches, pendant, crown and astrolabe.
 ['Rosace rubis','79133e ffcb61 ff6992',Array.from({length:48},(_,i)=>{
   const u=-TAU*i/48,r=[49,46,40,35,40,46][i%6]
   return [1.05*r*cos(u),r*sin(u)]
  })],
 ['Ailes de jade','0a5147 d5f176 4fffc9',[42,0,25,-9,38,-27,37,-40,17,-45,0,-26,-14,-44,-33,-49,-43,-37,-41,-24,-24,-10,-47,2,-53,35,-45,45,-24,44,-5,32,1,24,17,41,43,51,47,33,40,17]],
 ['Nef saphir','22277e f7d577 4dd9ff',[46,0,37,-19,37,-31,16,-32,0,-47,-17,-32,-38,-30,-42,-15,-55,8,-43,27,-28,42,-15,31,2,54,18,30,33,40,46,24]],
 ['Larme violette','532075 f3ba77 ef86ff',[41,0,34,-13,21,-24,14,-39,0,-55,-22,-35,-40,-25,-48,-10,-48,11,-40,28,-23,39,0,43,19,39,36,30,49,35,37,14]],
 ['Diadème solaire','92311a ffc43b fff5aa',[40,0,35,-15,46,-20,33,-31,10,-36,-16,-36,-39,-31,-45,-19,-36,-14,-52,35,-25,23,-22,45,-8,26,4,54,15,25,31,46,30,20,54,30]],
 ['Orbite opaline','304769 ffd884 b2fcff',[51,0,30,-9,34,-30,11,-30,0,-53,-10,-31,-29,-27,-34,-13,-56,1,-33,11,-32,30,-12,32,-3,54,9,35,35,32,29,15]],
 // La marée muette. Pogo carries a real cassette silhouette with paired spools.
 ['Face A','20cec0 ff7080 ffda49',[47,0,47,-27,41,-34,21,-34,19,-38,-19,-38,-21,-34,-45,-34,-52,-27,-52,27,-45,34,41,34,47,27]],
 ['Vague pirate','1b3762 25e7dc ff7356',[42,0,52,-17,29,-36,2,-44,-21,-42,-41,-31,-53,-7,-52,13,-44,32,-29,44,-10,48,9,44,22,32,18,19,26,20,42,26,34,12]],
 ['Anguille FM','5b2198 8cfd74 fbe158',[49,0,35,-12,50,-32,26,-25,19,-42,-13,-49,-11,-29,-35,-36,-53,-16,-30,-6,-57,5,-23,16,-48,43,-8,28,9,45,23,28,49,40,25,12]],
 ['Quai des brumes','304169 ffa558 9ff8fb',[44,0,41,-24,23,-30,10,-47,-29,-40,-52,-27,-54,25,-37,37,-10,40,15,38,36,27,28,13]],
 ['Phare inversé','17304a c98443 74fff3',[52,0,33,-13,47,-37,20,-29,0,-55,-18,-29,-46,-38,-34,-12,-54,0,-36,11,-46,39,-17,28,0,48,18,31,44,42,34,11]],
 ['Abîme stéréo','0e133a 9854fd 4bfff8',[41,0,47,-14,34,-31,14,-38,11,-51,-8,-32,-19,-52,-33,-26,-55,-27,-46,3,-55,29,-36,25,-23,45,-8,34,11,51,18,27,45,31,35,15]]
]
raw.push(
 ['Pocket Pop','d3daef 703b96 f85275',[36,0,36,-43,24,-57,-26,-57,-36,-48,-36,48,-29,54,30,54,36,47]],
 ['Manette Mega','452895 43ede6 f9577f',[52,0,55,-14,47,-31,32,-34,18,-18,-21,-18,-33,-34,-48,-30,-56,-20,-54,16,-42,28,-21,28,-11,23,12,23,23,28,42,28]],
 ['Super K7','f07f27 ffd44b 5affcc',[52,0,52,-29,44,-37,-44,-37,-52,-29,-52,29,-43,36,43,36,52,29]],
 ['Arcade Pro','df3373 fffc95 37fadb',[43,0,46,-25,34,-45,-34,-45,-46,-23,-39,0,-46,40,-37,53,36,53,46,40]],
 ['Console DX','4c5b85 edf0ff 86f066',[49,0,49,-32,35,-43,-39,-43,-50,-32,-50,40,-41,46,42,46,49,38]],
 ['Turbo Twin','14285e 36e9ed ffa926',[51,0,52,-25,41,-33,-42,-33,-52,-24,-52,24,-42,33,42,33,52,25]])
const list=raw.map(([name,pal,outline],i)=>{
 const [core,edge,light]=pal.split(' ').map(c=>'#'+c)
 const pairs=Array.isArray(outline[0])?outline:Array.from({length:outline.length/2},(_,j)=>outline.slice(2*j,2*j+2))
 const points=pairs.map(([x,y])=>[x/100,y/100])
 return {name,kind:kinds[Math.floor(i/6)],core,edge,light,points}
})
const heads=[
 [[162,8],[178,13],[204,10],[193,1],[197,-10],[168,-7]],
 [[162,8],[204,20],[195,7],[203,3],[187,-11],[165,-8]],
 [[162,8],[179,6],[203,16],[193,0],[174,-11],[162,-7]],
 [[162,7],[188,16],[204,16],[196,7],[203,5],[193,0],[193,-6],[169,-8]],
 [[162,8],[177,8],[177,13],[198,13],[198,8],[204,8],[204,-10],[166,-10]],
 [[162,8],[181,13],[194,12],[203,5],[202,-4],[196,-9],[187,-12],[163,-8]],
 [[162,8],[173,10],[183,16],[204,0],[183,-16],[173,-10],[162,-8]],
 [[162,7],[175,11],[184,18],[189,11],[200,14],[197,6],[204,0],[197,-6],[200,-14],[189,-11],[184,-18],[175,-11],[162,-7]],
 [[162,8],[175,13],[194,13],[204,2],[196,-12],[178,-11],[162,-7]]
]
// Full-scale workshop coordinates. The nut is at 164, the bridge at -17.
// Use 12-tone equal temperament and the actual edges of each headstock
// for the positions of the four keys. The sculptor shares these datums.
const frets=Array.from({length:23},(_,i)=>164-181*(1-2**(-i/12)))
const marks=new Set([3,5,7,9,12,15,17,19,21])
const centres=[[178,2],[178,1],[175,-3],[176,2],[186,-1],[182,1],[184,0],[184,0],[180,1]]
const joints=heads.map(head=>[-1.5,-.5,.5,1.5].map(i=>{
 const x=Math.abs(i)>1?173:185,s=Math.sign(i)
 const ys=[]
 for(let j=0;j<head.length;j++){
  const [u,v]=head[j],[r,t]=head[(j+1)%head.length]
  if((u<=x)!==(r<=x))ys.push(v+(t-v)*(x-u)/(r-u))
 }
 const edge=s>0?Math.max(...ys):Math.min(...ys)
 return {x,y:edge*.54,edge,s}
}))
// Move the electronics away from the cassette hubs and lighthouse graphic.
// A clearance check keeps both controls on the top even on the star-shaped axes.
function hardware(points,id){
 const tape=id===48||id===28,beacon=id===52
 let positions=tape?[[-38,-19],[32,-19]]:beacon?[[-24,-15],[24,-15]]:[[3,-16],[14,-18]]
 const inset=(x,y)=>{
  for(let j=0;j<points.length;j++){
   const [u,v]=points[j],[r,t]=points[(j+1)%points.length]
   const dx=r-u,dy=t-v,f=Math.min(1,Math.max(0,((x-u)*dx+(y-v)*dy)/(dx*dx+dy*dy)))
   if(Math.hypot(x-u-f*dx,y-v-f*dy)<4.4)return false
  }
  // Star-convex in clockwise order about [0,0].
  return points.some(([u,v],j)=>{
   const [r,t]=points[(j+1)%points.length]
   return u*y-v*x<=0&&x*t-y*r<=0&&(x-u)*(t-v)-(y-v)*(r-u)>=0
  })
 }
 const controls=[]
 for(const [u,v] of positions){
  const options=[[u,v],[4,-16],[-7,-16],[15,-16],[2,-14],[-9,-14],[9,-15],[1,16],[-9,16]]
  const p=options.find(([x,y])=>inset(x,y)&&controls.every(([a,b])=>Math.hypot(a-x,b-y)>8.4))
  if(p)controls.push(p)
 }
 const pickups=tape?[2]:beacon?[18]:[4,9,16,19,34,38,45,49,53].includes(id)?[-10,18]:id%3===0?[-9,6,21]:[-8,16]
 return {controls,pickups,bridge:tape?-36:beacon?-19:-17}
}
for(let i=0;i<list.length;i++){
 const f=Math.floor(i/6),a=list[i]
 const interior=a.points.map(([x,y])=>[85*x,85*y])
 a.hardware={...hardware(interior,i),keys:joints[f===9?4:f],head:heads[f===9?4:f],centre:centres[f===9?4:f]}
}
function render(c,id,faceOnly=false){
 const {core:a,edge:b,light:z,points}=list[id],f=Math.floor(id/6),k=id%6
 const black=f===6?'#070707':'#111120',ivory=f===6?'#fff':'#fff8e6',steel=f===6?'#999':'#a8bed1'
 c.save()
 c.scale(.01,-.01)
 c.lineJoin=f===1||f===4?'miter':'round';c.miterLimit=2
 const outline=points.map(([x,y])=>[x*100,y*100])
 function path(pts,r=1,dy=0){
  c.beginPath()
  for(let i=0;i<pts.length;i++){
   let x=pts[i][0]*r,y=pts[i][1]*r+dy
   if(i)c.lineTo(x,y);else c.moveTo(x,y)
  }
  c.closePath()
 }
 function coat(fill,border,w){
  if(fill){c.fillStyle=fill;c.fill()}
  if(border){c.strokeStyle=border;c.lineWidth=w;c.stroke()}
 }
 function body(r,fill,border,width,dy=0){path(outline,r,dy);coat(fill,border,width)}
 function poly(p,fill,border,width=1){path(p);coat(fill,border,width)}
 function box(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
 function oval(x,y,r,s,fill,stroke,w=1){c.beginPath();c.ellipse(x,y,r,s,0,0,TAU);coat(fill,stroke,w)}
 function dot(x,y,r,fill,stroke,w=1){oval(x,y,r,r,fill,stroke,w)}
 function line(x,y,u,v,col,w=1){c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=col;c.lineWidth=w;c.stroke()}
 function star(x,y,n,r,q,l,col){poly(flower(n,l,r,q).map(([u,v])=>[x+u,y+v]),col)}
 function gradient(x,y,u,v,...cols){
  const g=c.createLinearGradient(x,y,u,v)
  cols.forEach((col,i)=>g.addColorStop(i/(cols.length-1),col))
  return g
 }
 const metal=f===6?'#474747':f===7?'#9c4913':f===5?'#63401f':'#304062'
 const plating=f===7||f===5?b:steel
 const chrome=gradient(0,10,0,-10,ivory,plating,metal,ivory,plating,metal)
 const bevel=gradient(-34,30,28,-34,z,b,ivory,b,a)
 const flat=f===1||f===4||f===6
 const shade=(alpha,fn)=>{c.save();c.globalAlpha*=alpha;fn();c.restore()}
 // The band is an extrusion. Sloped facets reflect a softbox at upper left.
 if(!faceOnly){
  body(1,black,black,2.7,-4.35)
  for(let i=0;i<outline.length;i++){
   const p=outline[i],q=outline[(i+1)%outline.length]
   if(p[0]>q[0])poly([p,q,[q[0],q[1]-4.4],[p[0],p[1]-4.4]],flat?black:gradient(...p,p[0],p[1]-4.4,a,black),black,.75)
  }
 }
 body(1,flat?b:bevel,black,f===1?3.6:2.45)
 for(let i=0;i<outline.length;i++){
  const p=outline[i],q=outline[(i+1)%outline.length]
  const dx=q[0]-p[0],dy=q[1]-p[1],light=(.58*dy+.82*dx)/Math.hypot(dx,dy)
  const r=.908,u=[q[0]*r,q[1]*r],v=[p[0]*r,p[1]*r]
  shade(.12+.52*Math.abs(light),()=>poly([p,q,u,v],light>.04?ivory:black))
  if(!flat)line(...p,...v,light>0?ivory:a,.72)
 }
 body(.955,null,f===6?black:b,1.16)
 body(.907,a,black,f===1?2:1.5)
 body(.872,f===4?a:gradient(-18,35,13,-39,b,a,a,black),z,1.14)
 c.save();path(outline,.859);c.clip()
 if(f===9){
  const dark='#171630'
  box(-60,-60,120,120,a)
  const pad=(x,y)=>{box(x-3,y-9,6,18,dark);box(x-9,y-3,18,6,dark);box(x-2,y-2,4,4,b)}
  const keys=(x,y)=>{for(let j=0;j<2;j++){dot(x+11*j,y+4*j,5,dark);dot(x+11*j,y+4*j+1,4,j?z:'#fe435a');dot(x+11*j-1,y+4*j+2,1,ivory)}}
  const screen=(x,y,w,h)=>{
   box(x-3,y-3,w+6,h+6,dark);box(x,y,w,h,k===0?'#9dbc47':'#18385c')
   for(let i=0;i<4;i++)box(x+2+4*i,y+h-4,3,2,b)
   for(let i=0;i<7;i++)box(x+w-3-i*2,y,2,2+i%4*2,k===0?'#385539':b)
   const pat=['11011','11111','01110','00100']
   pat.forEach((p,i)=>[...p].forEach((v,j)=>{if(v==='1')box(x+w*.4+j*2,y+h*.63-i*2,2,2,k===0?dark:z)}))
  }
  if(k===0){screen(-23,12,46,28);pad(-16,-24);keys(6,-24);box(-6,-39,12,3,b)}
  if(k===1){pad(-32,2);keys(24,0);box(-10,11,20,3,b);box(-5,-12,10,2,z)}
  if(k===2){box(-40,-23,80,47,dark);box(-37,8,74,13,ivory);box(-37,14,74,3,z);for(let s of [-1,1]){dot(26*s,-6,10,b);dot(26*s,-6,7,dark);dot(26*s,-6,4,ivory)}}
  if(k===3){screen(-25,13,50,24);keys(6,-23);line(-20,-27,-18,-13,ivory,4);dot(-18,-12,6,z,dark,2)}
  if(k===4){box(-36,-34,72,68,b);box(-31,10,62,16,dark);box(-24,15,48,5,a);for(let s of [-1,1]){box(17*s-10,-27,20,11,a);box(17*s-7,-24,14,5,z)}}
  if(k===5){screen(-23,-20,46,40);pad(-35,0);keys(29,-6)}
 }else if(f===0){
  for(let j=0;j<outline.length;j++){
   const p=outline[j],q=outline[(j+1)%outline.length]
   poly([[1,0],p,q],[a,b,z,'#0d1628'][j%4])
   c.globalAlpha=.45
   poly([[2,0],p,[(p[0]+q[0])/2,(p[1]+q[1])/2]],a)
   c.globalAlpha=1
  }
  if(k===0){for(let i=-4;i<4;i++)line(-34,0,45,10*i,ivory,1)}
  if(k===1){dot(-20,13,21,b);dot(-14,17,20,a);star(-15,25,4,8,2,0,z)}
  if(k===2){dot(0,0,28,black,b,3);for(let i=0;i<9;i++){c.rotate(TAU/9);poly([[0,7],[9,23],[19,20],[7,12]],i%2?b:z)}}
  if(k===3)for(let j=0;j<4;j++)for(let d of [-1,1])line(-45,d*(39-7*j),10,d*(15-j),ivory,2)
  if(k===4){oval(-9,0,22,30,a,b,2);for(let j=-2;j<=2;j++)line(-36,j*9,-7,j*12,z,2)}
  if(k===5)for(let j=0;j<6;j++){c.rotate(PI/3);line(0,0,0,45,ivory,2);line(-7,31,0,22,ivory,2)}
 }else if(f===1){
  for(let x=-48;x<=48;x+=5)for(let y=-40;y<45;y+=5)dot(x,y,.6+Math.abs(x)/35,black)
  if(k===0){star(0,0,10,40,18,0,b);star(0,0,10,30,12,.16,ivory)}
  if(k===1){for(let d of [-1,1])for(let j=-3;j<4;j++)poly([[j*9,31*d],[j*9+5,10*d],[j*9+10,31*d]],ivory,black,1.6)}
  if(k===2)poly([[4,46],[-34,4],[-8,8],[-27,-35],[23,8],[2,5],[28,34]],b,black,3)
  if(k===3){for(let j=0;j<6;j++){const x=j*13-35,y=j%2?21:-17;dot(x,y,9,b,black,2);dot(x-3,y+4,2,ivory)}}
  if(k===4){for(let d of [-1,1])poly([[-41,36*d],[-5,18*d],[39,34*d],[10,8*d],[-27,13*d]],z,black,2)}
  if(k===5){for(let j=0;j<7;j++)line(-54,27-j*9,25,6-j*2,j%2?z:black,4);star(12,17,7,19,8,.1,b)}
 }else if(f===2){
  for(let j=0;j<35;j++){const theta=j*TAU/35;line(16*cos(theta),12*sin(theta),70*cos(theta),54*sin(theta),j%3?b:black,j%4?.7:2)}
  if(k===0){dot(-25,14,16,z);for(let i=0;i<4;i++)line(-41,-15+i*4,38,7+i*2,black,3)}
  if(k===1){for(let d of [-1,1])poly([[-42,d*34],[-6,d*22],[27,d*13],[-12,d*15]],ivory,black,2)}
  if(k===2){for(let d of [-1,1]){poly([[-40,30*d],[26,20*d],[14,11*d]],black);oval(-12,20*d,7,3,z)}}
  if(k===3){for(let i=0;i<4;i++){c.rotate(PI/2);poly([[2,2],[49,26],[19,1]],b);line(12,0,44,22,ivory,2)}}
  if(k===4){for(let j=0;j<4;j++)for(let i=0;i<7;i++)dot(-36+i*11+(j%2)*6,26-j*12,7,j%2?z:a,b,1.4)}
  if(k===5){poly([[-50,4],[22,14],[-19,-26]],b);poly([[5,3],[25,31],[11,-24]],z);poly([[4,-4],[32,-33],[-21,-18]],ivory)}
 }else if(f===3){
  if(k===0)for(let j=0;j<5;j++){c.rotate(TAU/5);oval(23,0,18,9,b,ivory,1.7);line(12,0,33,0,z,2)}
  if(k===1)for(let j=-3;j<4;j++){poly([[-46,10*j],[19,6*j+2],[-26,8*j+6]],j%2?ivory:z)}
  if(k===2){dot(0,0,24,null,z,3);star(0,0,6,49,7,.21,b);star(0,0,6,30,4,.61,z)}
  if(k===3)for(let d of [-1,1]){poly([[-41,30*d],[-27,14*d],[21,12*d],[34,24*d],[-21,22*d]],b,black,2);for(let j=-3;j<2;j++)line(j*7,21*d,j*7-2,14*d,z,2)}
  if(k===4){for(let j=0;j<22;j++){const x=40*sin(j*7),y=33*cos(j*1.4);star(x,y,4,j%4?2:6,1,.1,z)}c.save();c.rotate(.5);oval(0,0,42,11,null,b,3);c.restore()}
  if(k===5)for(let j=0;j<8;j++){c.rotate(TAU/8);poly([[-1,5],[17,36],[4,29],[-10,47],[1,18]],j%2?z:b)}
 }else if(f===4){
  if(k===0){for(let i=0;i<9;i++)for(let j=0;j<7;j++)if((i+j)%2===0)box(i*10-45,j*10-35,10,10,b);box(-7,12,14,5,black);box(-2,7,5,15,black)}
  if(k===1){box(-38,-30,60,60,b);box(-35,-26,54,43,black);for(let j=0;j<5;j++)box(-30,21+j*2,44,1,a);for(let j=0;j<3;j++)box(-28+j*6,-21,4,9,z)}
  if(k===2){dot(-9,11,21,b);for(let j=0;j<10;j++)box(-55,-32+5*j,110,1+j*.2,j<4?z:a);for(let j=-4;j<4;j++)line(0,2,18*j,-41,z,1.5)}
  if(k===3){for(let i=0;i<4;i++)for(let j=-3;j<=2;j++)box(11*j,-25+14*i,10,8,[b,z,ivory,black][i]);box(-38,-12,7,21,z)}
  if(k===4){box(-44,-24,81,48,b);for(let j=-2;j<3;j++)box(-44,-18+j*2,81,1,a);for(let x of [-25,18]){dot(x,4,12,ivory,black,2);star(x,4,8,9,5,0,black)}}
  if(k===5){for(let j=0;j<4;j++)oval(-12,0,33-j*4,33-j*4,null,j%2?b:z,2);for(let j=0;j<4;j++)box(8+j*5,-28,2,56,z)}
 }else if(f===5){
  if(k===0){for(let d of [-1,1])oval(-18,13*d,15,11,null,b,2);star(-21,20,4,7,2,0,z)}
  if(k===1){for(let j=0;j<22;j++)oval(-25,-4,4+j*2.5,2+j*1.4,null,j%2?'#571810':'#d27e2c',.6)}
  if(k===2){for(let x of [-23,5,24])for(let d of [-1,1]){oval(x,19*d,5,10,black,b,1.5);dot(x+2,22*d,2,z)}}
  if(k===3){for(let i=-5;i<6;i++)for(let j=-4;j<=4;j++){let x=i*10,y=j*10;poly([[x,y+6],[x+5,y],[x,y-6],[x-5,y]],i%2?a:black,b,.8)}}
  if(k===4){dot(-5,0,28,null,z,1.5);star(-5,0,8,33,11,0,b);star(-5,0,4,28,6,0,z)}
  if(k===5){for(let j=-6;j<=6;j++)line(j*9-16,-42,j*9+16,42,j%2?b:ivory,4.8)}
 }else if(f===6){
  // Print the negative space first. Each panel is composed around the
  // bridge, with deliberate white reserves under the tension of the strings.
  const paper='#ffffff',soot='#070707',gray='#797979'
  box(-65,-60,130,120,k===1||k===3?soot:paper)
  const brush=(x,y,s,t,w,col)=>{
   const l=Math.hypot(s-x,t-y)||1,u=(t-y)*w/l,v=(x-s)*w/l
   poly([[x+u,y+v],[s,t],[x-u,y-v]],col)
  }
  function flick(x,y,r,q,col){
   c.beginPath()
   c.moveTo(x,y)
   c.bezierCurveTo(x-6,y+9,x-5-r,y+q*.26,x-r,y+q)
   c.bezierCurveTo(x+5-r,y+q*.4,x+5,y+7,x,y)
   coat(col)
  }
  if(k===0){
   // Extreme close-up of a watchful eye with a torn screen-tone shadow.
   for(let i=0;i<37;i++){
    const t=i*TAU/37
    brush(-7+63*cos(t),18+61*sin(t),-7+24*cos(t),18+11*sin(t),i%3?1.3:4,soot)
   }
   c.beginPath();c.moveTo(-39,12);c.bezierCurveTo(-20,32,5,36,28,22)
   c.bezierCurveTo(5,11,-13,7,-39,12);coat(paper,soot,2.8)
   dot(-8,19,11,soot);dot(-8,19,8,gray);dot(-8,19,5,soot)
   dot(-12,24,3.7,paper);dot(-4,15,1.6,paper)
   brush(-24,25,28,38,3,soot);brush(-41,-7,30,-32,9,soot)
   for(let i=-4;i<4;i++)line(i*8,-38,i*8+17,-10,soot,1.1)
  }else if(k===1){
   dot(-12,3,33,paper);dot(-1,8,30,soot)
   for(let j=0;j<9;j++)line(-58,-8-j*4,47,-14-j*4,j%2?gray:soot,1.1)
   for(let j=0;j<11;j++){
    const x=cos(6.8*j)*31,y=28+sin(j*19)*9
    star(x,y,4,j%3?2.2:6.3,1,0,paper)
   }
   // Two roofs overlap the moonlight.
   poly([[-43,-20],[-27,-6],[-4,-24],[-18,-21],[-11,-33],[-36,-31],[-29,-19]],soot)
   for(let j=0;j<3;j++)box(-30+j*4,-25,2,4,paper)
   brush(14,-32,34,-19,2,paper)
  }else if(k===2){
   // White surf, black curl. Contour lines share a moving focal point.
   for(let j=0;j<18;j++)line(-58,-34+5*j,38,-51+5*j,gray,.65)
   c.beginPath();c.moveTo(-58,-45);c.lineTo(-49,8)
   c.bezierCurveTo(-38,41,-5,49,16,21)
   c.bezierCurveTo(-13,32,-18,11,2,3)
   c.bezierCurveTo(26,-7,45,-6,55,-16)
   c.lineTo(36,-40);c.closePath();coat(soot)
   for(let j=0;j<5;j++){
    c.beginPath();c.moveTo(-45+j*8,-25)
    c.bezierCurveTo(-49+j*5,9,-28+j*3,38,2,27-j*.8)
    coat(null,paper,j%2?1.1:2.8)
   }
   for(let j=0;j<6;j++)dot(-30+j*7,32+4*cos(j*1.8),2+j%3,paper)
   for(let j=0;j<3;j++)brush(31,-17-j*6,-23,-12-j*4,1.5,paper)
  }else if(k===3){
   // Cut-paper rook with staggered feathers and a sharp white beak.
   for(let j=-4;j<=4;j++){
    const x=-3-2*Math.abs(j)
    brush(x,2*j,-58+2*Math.abs(j),13*j,3.4,j%2?paper:gray)
    brush(x,2*j,-54,14*j,1.5,soot)
   }
   poly([[-14,11],[-7,22],[0,27],[9,24],[26,14],[7,17],[-3,9]],paper)
   dot(1,21,3,soot);dot(1,22,1,paper)
   brush(5,17,18,15,1.3,soot)
   flick(-21,4,7,45,paper);flick(-20,4,8,37,soot)
  }else if(k===4){
   for(let x=-50;x<50;x+=4)for(let y=-44;y<44;y+=4)dot(x,y,1,gray)
   poly([[-35,4],[-31,35],[0,28],[28,36],[28,9],[20,-23],[0,-36],[-20,-27]],paper,soot,3)
   for(let d of [-1,1]){
    poly([[d*2,13],[d*9,24],[d*31,25],[d*18,20]],soot)
    poly([[d*6,11],[d*26,19],[d*18,10]],soot)
    brush(d*23,2,d*13,-26,3,soot)
    brush(d*4,-26,d*17,-29,4,soot)
   }
   poly([[-9,-30],[0,-18],[9,-30],[0,-35]],soot)
   flick(-24,24,11,22,soot);flick(21,25,-10,21,soot)
  }else{
   for(let j=0;j<16;j++)brush(-55,-62+7*j,68,-24+6*j,1.5+j%4,soot)
   poly([[-45,-52],[-29,-28],[39,44],[21,39],[-55,-24]],soot)
   brush(-38,-35,39,44,3,paper);brush(-28,-28,29,38,1,gray)
   star(-10,19,10,25,6,.32,soot);star(-10,19,6,18,4,.12,paper)
   for(let i=0;i<14;i++)dot(-9+30*cos(i*3.75),13+17*sin(i*4.9),.6+i%3,soot)
  }
 }else if(f===7){
  // Light passes through coloured panes, with a black lead channel, fine
  // golden came and a separate bevel on the jewel at the centre of each pane.
  const dark='#171227',spark='#fffef1'
  const secondary=['#c3478c','#09aeb6','#6d60fa','#a45beb','#f47b2b','#d08ded'][k]
  const gilt=gradient(-41,35,10,-48,'#8f4e19',ivory,b,'#a0531b',b,ivory)
  const pane=(p,col,w=2.2)=>{
   poly(p,col,dark,w+.9)
   poly(p,null,gilt,w*.55)
  }
  function jewel(x,y,r,h,col){
   const p=[[x-r,y],[x,y+h],[x+r,y],[x,y-h]]
   pane(p,gilt)
   const u=r*.83,v=h*.83
   poly([[x-u,y],[x,y+v],[x+u,y],[x,y-v]],col)
   poly([[x-u,y],[x,y+v],[x-r*.18,y+h*.14]],spark)
   poly([[x-u,y],[x-r*.18,y+h*.14],[x,y-v]],a)
   poly([[x-r*.18,y+h*.14],[x+u,y],[x,y-v]],secondary)
  }
  box(-65,-60,130,120,gradient(-30,42,18,-38,a,secondary,a,dark))
  if(k===0){
   for(let j=0;j<8;j++){
    c.save();c.rotate(TAU*j/8)
    pane([[0,8],[-12,23],[0,43],[12,23]],j%2?a:secondary)
    jewel(0,27,8,12,z);dot(0,13,1.6,spark)
    c.restore()
   }
   dot(0,0,14,a,gilt,3);star(0,0,8,13,6,.1,z)
  }else if(k===1){
   for(let d of [-1,1])for(let u of [-1,1]){
    const x=41*d,y=39*u
    pane([[0,0],[20*d,31*u],[x,y],[30*d,14*u]],u>0?z:a)
    pane([[0,0],[28*d,9*u],[x,19*u],[x,y]],secondary)
    jewel(27*d,26*u,9,11,u>0?a:z)
    dot(14*d,17*u,2.8,b,dark,1.5)
   }
  }else if(k===2){
   for(let j=-1;j<=1;j++){
    const x=j*24,y=j?31:45
    pane([[x-11,-35],[x-11,y-16],[x,y],[x+11,y-16],[x+11,-35]],j?a:secondary)
    jewel(x,y-16,6,11,z)
    box(x-1,-32,2,42,b);jewel(x,-20,6,10,z)
   }
  }else if(k===3){
   for(let j=0;j<12;j++){
    const t=j*TAU/12
    pane([[0,0],[54*cos(t),54*sin(t)],[54*cos(t+.524),54*sin(t+.524)]],j%2?secondary:a,1.3)
   }
   jewel(-7,0,26,38,z)
   jewel(-5,22,10,13,'#fdf1ff')
   jewel(0,-31,9,15,z)
   for(let d of [-1,1])jewel(d*28,11,8,14,z)
  }else if(k===4){
   for(let j=-2;j<=2;j++){
    const x=20*j,y=j?28:42
    pane([[x-13,3],[x,y],[x+12,3],[x,-15]],j%2?secondary:a)
    jewel(x,16,6,j?9:19,z)
   }
   for(let j=0;j<3;j++)line(-47,-13-8*j,46,-13-8*j,gilt,2)
   for(let j=-2;j<=2;j++)jewel(j*15,-21,6.5,6.5,z)
  }else{
   for(let j=0;j<8;j++){
    c.save();c.rotate(TAU*j/8)
    pane([[-11,13],[0,48],[11,13],[0,8]],j%2?secondary:a)
    jewel(0,26,5,j%2?6:15,z)
    c.restore()
   }
   c.save();c.rotate(.45);oval(0,0,40,16,null,dark,6);oval(0,0,40,16,null,gilt,3);c.restore()
   dot(-27,-10,5,z,b,1.5);dot(19,23,4,z,spark,1)
  }
  for(let j=0;j<7;j++)star(28*cos(5*j),22*sin(j*1.42),4,j%2?3:5,1.1,0,spark)
 }else if(f===8){
  const abyss='#0b1133',foam='#f1ffea',cyan='#69fffc'
  const ripples=(x,y,r,col)=>{
   for(let j=0;j<3;j++)oval(x,y,r+j*4,r*.39+j*2,null,col,.91)
  }
  if(k===0){
   box(-49,-34,102,69,a)
   box(-42,-12,80,36,abyss)
   box(-42,16,80,8,ivory)
   for(let j=0;j<3;j++)box(-41+j*12,17,11,6,[b,z,a][j])
   for(const x of [-24,21]){
    dot(x,5,13,b,black,1.7);dot(x,5,9,ivory)
    for(let j=0;j<6;j++)dot(x+6*cos(j*TAU/6),5+6*sin(j*TAU/6),2,abyss)
    dot(x,5,4,a,abyss,1.4)
   }
   poly([[-32,-31],[-26,-17],[22,-17],[29,-31]],b,abyss,2)
   for(let x of [-16,15])dot(x,-24,2.2,z,black,1)
   poly([[-6,17],[0,26],[6,17],[3,17],[0,21],[-3,17]],abyss)
  }
  if(k===1){
   for(let i=0;i<4;i++){
    const col=[foam,b,'#198fd8','#272a7d'][i]
    const y=41-i*6
    c.beginPath();c.moveTo(33,-38);c.quadraticCurveTo(-42,-42,-30,y-29)
    c.bezierCurveTo(-20,y-3,-4,y+5,8,y-13)
    c.bezierCurveTo(-7,y+19,-54,y-4,-54,-14);c.lineTo(-50,-46);c.lineTo(36,-47);c.closePath();coat(col,abyss,1)
   }
   poly([[-18,-17],[-13,-26],[21,-22],[26,-14]],b,black,2)
   line(2,-18,2,28,z,2);poly([[-1,24],[-22,8],[-2,7]],z)
   for(let j=0;j<9;j++)dot(-39+j*7,27+8*sin(j*.71),j%3+1,foam)
  }
  if(k===2){
   for(let j=0;j<6;j++){
    const y=(j-3)*14
    line(-46,y,-8,y/2,'#ff5bd4',2)
    line(8,y/2,46,y,'#ff5bd4',2)
   }
   poly([[-42,27],[-9,15],[-17,31],[31,7],[13,9],[33,-27],[4,-18],[9,-32],[-40,-27],[-20,-16],[-36,-4],[-6,-10],[-14,4]],b,abyss,2)
   poly([[-31,21],[20,6],[-13,8],[-11,14]],foam);dot(-21,-17,3,black)
   for(let j=0;j<6;j++)line(6+j*5,15,6+j*5,18+6*(j%3),z,2)
  }
  if(k===3){
   box(-55,-49,108,91,gradient(0,34,0,-38,'#a24e8c',b,abyss))
   dot(-16,16,14,'#ffeba0')
   for(let i=-5;i<=4;i++){
    const y=8+(i*i%7)*2;box(i*10,-30,9,y+30,abyss)
    for(let j=0;j<3;j++)box(i*10+2,y-3-5*j,5,2,j%2?b:z)
   }
   for(let i=-2;i<3;i++){box(i*21,-44,4,36,black);line(i*21,-9,i*21+21,-32,z,1.5)}
   line(-45,-12,43,-12,b,3)
   line(-38,37,-17,24,abyss,2);line(-19,26,-19,14,black,1.1)
  }
  if(k===4){
   for(let i=0;i<8;i++){
    c.save();c.rotate(i*Math.PI/4)
    poly([[-3,11],[3,11],[19,52],[-19,52]],i%2?'#0e1c34':'#2f757c',b,1)
    dot(0,33,2.8,z);c.restore()
   }
   dot(0,0,27,abyss,b,3);dot(0,0,22,'#125975',z,1.4)
   poly([[-12,16],[12,16],[5,-10],[-5,-10]],ivory)
   poly([[-10,10],[10,10],[8,4],[-8,4]],'#eb5337')
   box(-8,-17,16,8,z);poly([[-13,-18],[0,-27],[13,-18]],b)
   line(-8,-13,-46,-26,z,2.8);line(8,-13,46,-26,z,2.8)
  }
  if(k===5){
   box(-60,-55,120,110,gradient(0,51,0,-45,b,abyss,'#352382'))
   for(const x of [-26,19]){
    dot(x,8,18,abyss,b,2);dot(x,8,11,'#325187',z,1.4)
    dot(x,8,5,z);dot(x-3,11,2,foam)
    ripples(x,-21,6,z)
   }
   for(let j=-3;j<=3;j++)line(j*9,27,j*9,29+5*(j*j%3),z,3)
   for(let j=0;j<11;j++)dot(-38+7*j,21+7*cos(j),j%3+.57,foam)
  }
 }
 // Keep polish inside the edge. Printed series use spot varnish, the
 // stage woods have alternating grain and the glass catches prismatic ribs.
 if(f===5){
  for(let j=-12;j<=12;j++){
   const y=j*3.7
   c.beginPath();c.moveTo(-52,y)
   c.bezierCurveTo(-28,y+5*sin(j),21,y-6*cos(j*.85),60,y+4*sin(j*.68))
   shade(j%3?.11:.18,()=>coat(null,j%2?ivory:black,j%4?.59:1.14))
  }
 }else if(f===0||f===7||f===8){
  for(let i=0;i<27;i++){
   const x=45*cos(i*2.31+k),y=38*sin(i*6.51+k)
   shade(.57,()=>dot(x,y,i%5?.43:.83,ivory))
  }
 }
 if(!flat){
  shade(.53,()=>body(.888,gradient(-12,41,8,-41,black,'rgba(0,0,0,0)','rgba(0,0,0,0)',black)))
  shade(f===3?.27:.17,()=>poly([[-68,-12],[-52,49],[37,51],[8,13],[-15,5]],ivory))
  shade(.2,()=>poly([[-21,-47],[-12,-47],[39,51],[29,51]],z))
  shade(.37,()=>poly([[10,52],[13,52],[-25,-24]],ivory))
  shade(.49,()=>body(.847,null,b,.9))
 }else if(f===4){
  for(let i=-13;i<=13;i++)shade(.14,()=>box(-56,i*3,112,1,black))
 }else if(f===1){
  poly([[-50,2],[-26,28],[12,32],[-24,25]],ivory,black,1)
 }
 c.restore()
 if(faceOnly){c.restore();return}
 const {bridge,keys,pickups,controls,head}=list[id].hardware
 // A bound rosewood or ebony fingerboard. The narrower nut and the
 // nonuniform fret distances remain visible even in a downsampled portrait.
 const bright=f===6?chrome:f===7||f===5?gradient(0,10,0,-10,ivory,b,metal,ivory,b):f===4?z:chrome
 const board=f===6?'#1c1c1c':f===5?'#3a1922':f===7?'#27112a':'#19152e'
 function neck(width,offset,fill,w=0,stroke=null){
  poly([[26,offset+width],[165,offset+width*.72],[165,offset-width*.72],[26,offset-width]],fill,stroke,w)
 }
 function screw(x,y,r=1){
  dot(x,y,r,metal,black,r*.42);dot(x,y+.19*r,r*.74,plating)
  line(x-r*.53,y+r*.4,x+r*.53,y-r*.4,black,r*.42)
 }
 neck(9.1,-1.45,black,1.4,black)
 neck(8.8,.09,b)
 neck(7.58,.12,gradient(0,7,0,-7,black,board,board,black))
 if(!flat)for(let i=-3;i<=3;i++)shade(.17,()=>line(27,i*2.12,164,i*1.43,i%2?a:plating,i%2?.84:.34))
 for(let i=1;i<frets.length;i++){
  const x=frets[i],h=8.3-(x-26)*.015
  box(x-.85,-h-.54,2,2*h+.54,black)
  box(x-.53,-h,1.06,2*h,plating)
  box(x-.49,-h,.43,2*h,ivory)
  if(!marks.has(i))continue
  const m=(x+frets[i-1])*.5,r=Math.min(3.3,(frets[i-1]-x)*.4)
  if(i===12){for(const s of [-1,1])dot(m,3.5*s,1.78,ivory);continue}
  if(f===3)star(m,0,4,r*1.17,r*.37,0,z)
  else if(f===4)box(m-r,-2.5,2*r,5,z)
  else if(f===1)poly([[m-r,0],[m+1,5],[m+.2,1],[m+r,1],[m-1,-5],[m,-.8]],z)
  else if(f===2||f===6){line(m-r,-4.5,m+r,4.5,b,1.43);line(m+.1,-4,m+r,1,ivory,.9)}
  else if(f===7||f===0)poly([[m-r,0],[m,4.7],[m+r,0],[m,-4.7]],z,b,.65)
  else if(f===8){dot(m,0,r,b);dot(m,0,r*.54,black);dot(m-.43,.72,r*.29,z)}
  else poly([[m-r,-3.7],[m+r,-4.7],[m+r,4.7],[m-r,3.7]],ivory,b,.57)
 }
 // Four split tuners. Stems are buried under the head before lacquer.
 for(const {x,edge,s} of keys){
  const y=edge+5.2*s
  box(x-1.38,edge-s,2.76,s*6.4,black)
  box(x-.86,edge-s,1.72,s*6,plating)
  if(f===4){box(x-3.5,y-2.2,7,4.4,black);box(x-2.7,y-1.6,5.4,3.2,b)}
  else if(f===7)poly([[x-4,y],[x,y+3],[x+4,y],[x,y-3]],z,b,1)
  else {oval(x,y,3.84,2.43,plating,black,1);oval(x-.24,y+.55,2.83,1.08,ivory)}
 }
 poly(head.map(([x,y])=>[x,y-1.6]),black,black,1.5)
 poly(head,flat?a:gradient(165,10,191,-6,b,a,a,black),black,2.1)
 poly(head.map(([x,y])=>[182+(x-182)*.90,y*.82]),null,b,1.28)
 if(f===6){
  poly([[166,-5],[183,11],[201,0],[182,-11]],ivory)
  dot(184,0,2.8,black);line(184,0,201,0,black,1.3)
 }else if(f===7){
  star(193,0,6,8,3,.15,b);star(193,0,4,5,2,0,z)
 }else if(f===8){
  dot(194,0,5.8,black,b,1.2);dot(194,0,3.1,z)
  line(194,-5,194,5,b,1.2);line(189,0,199,0,b,1.2)
 }else if(f===4){
  for(let j=0;j<3;j++)box(190+3*j,-3,2,6,[b,z,ivory][j])
 }else {
  const [x,y]=f===2?[193,6]:f===3?[193,5]:[193,.5]
  star(x,y,f===1?6:4,5.1,1.93,.26,z);dot(x,y,1.24,ivory)
 }
 box(162.65,-6.7,2.7,13.4,black);box(163.1,-6.3,1.86,12.6,ivory)
 // Alternate raised twin-coils and blade pickups. Each pole lies under
 // one string. The bridge shadow is inset, keeping the silhouette intact.
 for(const x of pickups){
  const twin=pickups.length===2&&k%2===0
  const w=twin?5.2:3.2,h=9.22
  shade(.5,()=>box(x-w-1,-h-2,2*w+2,2*h+1,black))
  box(x-w-.54,-h-.58,2*w+1.08,2*h+1.16,black)
  box(x-w,-h,2*w,2*h,bright)
  for(const n of twin?[-1,1]:[0]){
   const m=x+2.17*n
   box(m-1.97,-8.5,3.94,17,n>0?ivory:board)
   for(let t=-1.5;t<2;t++)dot(m,t*(3.51-.0049*x),1.15,n>0?black:plating)
  }
  for(let s of [-1,1])screw(x,s*8,.78)
 }
 box(bridge-5,-9.2,8,18.4,black)
 box(bridge-4.17,-8.4,6.4,16.8,bright)
 for(const [x,y] of controls){
  dot(x,y-1,3.85,black);dot(x,y,3.8,plating,black,.77)
  dot(x,y,3.09,metal);dot(x,y+.36,2.59,b);dot(x,y+.36,1.66,board)
  line(x,y,x+1.35,y+2.56,ivory,.92)
 }
 // The bass strings get a broader shadow and different gauges. At the
 // bridge, separate saddles anchor the wires, instead of a floating bar.
 for(let i=0;i<4;i++){
  const {x,y}=keys[i],j=i-1.5,left=j*3.6,right=j*2.64
  const w=.47+.09*i
  box(bridge-3.8,left-1.36,5.5,2.7,metal)
  box(bridge-3.5,left-.93,4.4,1.86,ivory)
  line(bridge,left-.43,164,right-.43,black,w+.53)
  line(bridge,left,164,right,f===6?ivory:i<2?'#fff7e0':'#e1f9ff',w)
  line(164,right,x,y,ivory,w)
  dot(x,y,2.09,plating,black,.8);dot(x,y,1.13,metal);dot(x-.44,y+.41,.57,ivory)
 }
 c.restore()
}
// Cache a few local faces to keep dot screens and engraved linework out of
// the score loop. No file or network access is needed to swap a guitar.
const cache=new Map()
function draw(ctx,index){
 if(!Number.isInteger(index)||!list[index])return
 if(typeof document==='undefined')return render(ctx,index)
 let tile=cache.get(index)
 if(!tile){
  tile=document.createElement('canvas')
  tile.width=1088;tile.height=496
  const pen=tile.getContext('2d')
  pen.setTransform(400,0,0,400,256,248)
  render(pen,index)
  if(cache.size>=12)cache.delete(cache.keys().next().value)
 }else cache.delete(index)
 cache.set(index,tile)
 ctx.drawImage(tile,-.64,-.62,2.72,1.24)
}
// Direct vector pass for 3D. Avoid an intermediate full guitar and do not
// burn duplicate pickups or wires into the body under the real hardware.
function face(ctx,index){if(Number.isInteger(index)&&list[index])render(ctx,index,true)}
return {list,draw,face,frets,marks}
})()
