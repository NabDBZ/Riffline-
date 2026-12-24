// Riffline • miniature articulated stage figures. One GPU context serves the turntable,
// the lobby and the live portrait. Triangles are built just once per costume.
window.Foundry=(()=>{
'use strict'
const {PI,sin,cos,hypot}=Math,TAU=2*PI
const V=(a,b)=>a.map((x,i)=>x-b[i])
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const unit=v=>v.map(x=>x/(hypot(...v)||1))
const T=(x=0,y=0,z=0)=>[1,0,0,0,0,1,0,0,0,0,1,0,x,y,z,1]
function R(a=0,b=0,c=0){
 const x=sin(a),y=sin(b),z=sin(c),u=cos(a),v=cos(b),w=cos(c)
 return [v*w,v*z,-y,0,x*y*w-u*z,x*y*z+u*w,x*v,0,u*y*w+x*z,u*y*z-x*w,u*v,0,0,0,0,1]
}
function mul(A,B){
 const m=[]
 for(let k=0;k<16;k++){const i=k%4,j=k-i;m.push(A[i]*B[j]+A[i+4]*B[j+1]+A[i+8]*B[j+2]+A[i+12]*B[j+3])}
 return m
}
const point=(m,x,y,z)=>[0,1,2].map(i=>m[i]*x+m[i+4]*y+m[i+8]*z+m[i+12])
const pivot=(x,y,z,a,b,c)=>mul(mul(T(x,y,z),R(a,b,c)),T(-x,-y,-z))
const rgb=c=>[(c>>16&255)/255,(c>>8&255)/255,(c&255)/255]
const ink=0x17182a,rubber=0x090c16,white=0xfffcdf,gold=0xffb326,chrome=0xbddeea
// primary, trim, light, boot, metal type
const palettes=[
 [0x202235,gold,0x5bffeb,0x373757,.78],[0xff7737,0xb8ff67,0xa1ffe9,0x6832ac,.15],
 [0x3cd3eb,0xffbd6e,0xa5fff9,0x2a7998,.47],[0xe92542,0xff9831,0xffdd70,0x541639,.34],
 [0xffbd15,0xe9ebee,0x38fded,0x191a24,.44],[0xf853a5,white,0xb2fcff,0x5039b2,.18],
 [gold,0xfdeb96,0xff4fa7,0xb86725,1],[0xbdd7ea,0xff3f4e,0x6dfaff,0x374ecb,.65],
 [0x7041d7,0x52fbee,0x99fff6,0x291555,.47],[0xfffcdf,0xe92f3d,0xffc664,0x972343,.16],
 [0x279953,0xc4f35d,0xfbff9a,0x163d52,.32],[gold,0xff5a28,0xfffdcc,0x7f2816,1]
]
// The shared catalogue reserves 12…41 for illustrated performers.
palettes[42]=[0xff919c,0xffcb34,0x3df4e6,0x323859,.15]
palettes[43]=[0x17304a,0xc98443,0x74fff3,0x112638,.78]
const wardrobe=[
 [ink,chrome],[0xffc233,0xa91541],[0x19dfca,0x6326d0],[0x242338,0xfaf3df],[0xb45a2b,0xffcb74],[0x72b6ff,0xe8fcff],[0xb51c39,0xc2d8f3],
 [0x52525c,0xf4f3ed],[0x15151a,0xfffef9],[0x704de0,0x7dfaff],[0xbc1c26,0x171522]]
const giltTrim=0xffc950
// Body width, height, depth, brim diameter, crown height, sole width and sole depth.
// Head sockets are measured independently of the stage stance.
const fit42=[
 [.98,1.02,1.00,1.01,.92,.99,1.01], [1.06,.95,.95,1.18,.86,1.10,1.05],
 [1.05,.97,1.07,1.11,.95,1.09,1.13],[1.02,1.02,1.02,.99,1.01,1.03,1.06],
 [.90,.91,.94,.98,.91,.97,.93],[.93,1.04,.93,.98,.94,.94,.99],
 [1.05,.96,1.07,1.07,.94,1.05,1.08],[1.08,1.02,1.06,1.04,.97,1.12,1.08],
 [.92,1.01,.95,.88,1,.93,.95],[.96,.99,.96,.99,.92,.95,.98],
 [1.04,.99,1.04,1.02,1,1.09,1.04],[1.01,1.03,1.02,1.03,.96,.99,1]
]
fit42[42]=[1.02,1.015,1,1.16,.965,1.064,1.03]
fit42[43]=[1.07,1.028,1.082,1.084,.916,1.12,1.098]
const hatSeat=id=>id===8?.155:id===1?.491:id===2?.429:id===6?.403:id===43?.492:id===42?.389:.347
const equippedAxe=(id,state)=>state.axe||(!state.body?(id===42?49:id===43?53:0):0)
const size42=(x,y,z)=>[x,0,0,0,0,y,0,0,0,0,z,0,0,0,0,1]
const hinge42=(x,y,z,m)=>mul(mul(T(x,y,z),m),T(-x,-y,-z))
function swatch42(n,part){
 if(n<=10)return wardrobe[n]
 const {base,trim}=part.items[n-11]
 return [base,trim].map(c=>parseInt(c.slice(1),16))
}
function meshKey(id,state){
 // Separate namespaces avoid aliasing a legacy shape with a catalogue axe
 // or a new outfit with an old one after a catalogue extension.
 const axe=equippedAxe(id,state)
 const cut=window.Axes?.list?.[axe-1]?'a'+axe:'b'+(state.body?state.body-1:id%4)
 return [id,cut,state.hat||0,state.shoes||0,state.jacket||0].join('/')
}
// Blender meshes share the same sockets as procedural instruments. Decode once,
// then select whole parts per outfit, never slicing through a textured surface.
const depot=new Map()
function blender(name){
 if(depot.has(name))return depot.get(name)
 const bytes=s=>Uint8Array.from(atob(s),ch=>ch.charCodeAt(0))
 const parts=window.RiffModels[name].map(([bone,slot,v,i])=>{
  const src=new DataView(bytes(v).buffer),idx=new Uint16Array(bytes(i).buffer)
  const verts=new Float32Array(src.byteLength/13*10)
  for(let p=0,k=0;p<src.byteLength;p+=13){
   for(let j=0;j<3;j++)verts[k++]=src.getInt16(p+j*2,true)/8000
   for(let j=6;j<9;j++)verts[k++]=src.getInt8(p+j)/127
   for(let j=9;j<12;j++)verts[k++]=src.getUint8(p+j)/255
   verts[k++]=src.getInt8(p+12)*.1
  }
  const data=new Float32Array(idx.length*10)
  for(let j=0,k=0;j<idx.length;j++)for(let c=idx[j]*10,end=c+10;c<end;c++)data[k++]=verts[c]
  return {bone,slot,data}
 })
 depot.set(name,parts);return parts
}
function sculpt(input,body=0,gear={}){
 const id=Encore.model(input),variant=Encore.table[input],guest=variant?.head??-1,edition=variant?.style||0
 const [a,b,c,d,metal]=palettes[id],sides=[-1,1]
 const sections=[],joints=[],points=[]
 const pogo=id===42,keeper=id===43
 const hat=gear.hat||(keeper?38:0),shoes=gear.shoes||(keeper?38:0)
 const jacket=gear.jacket||0,axe=(!gear.axe&&!body&&variant?.axe)||equippedAxe(id,{axe:gear.axe,body})
 const instrument=window.Axes?.list?.[axe-1]
 const [fabric,piping]=swatch42(jacket,Jackets42)
 let M=T(),shade=[],finish=0,fixed=false,manga=false,inlay=false
 function group(x,y,z,angle,f){const saved=M;M=mul(M,mul(T(x,y,z),R(...angle)));f();M=saved}
 function mat(col,k){shade=rgb(col);finish=k??(col===gold?1:col===chrome?.85:col===a?metal:col===b?.46:col===c?2:col===rubber?0:.17)}
 // Preserve purchased items' original palettes when the costume is dyed.
 function v(p,n){points.push(...p,...n,...shade,finish+(fixed?4:0)+(manga?4:0)+(inlay?8:0))}
 function tri(p,q,r,n){
  n=n||unit(cross(V(q,p),V(r,p)))
  v(p,n);v(q,n);v(r,n)
 }
 function face(p,q,r,s){let n=unit(cross(V(q,p),V(r,p)));tri(p,q,r,n);tri(r,s,p,n)}
 const P=(x,y,z)=>point(M,x,y,z)
 function ball(x,y,z,X,Y,Z,col,n=14,k,smooth=true){
  mat(col,k)
  const h=Math.ceil(n*.62)
  let old
  for(let i=0;i<=h;i++){
   const ring=[],w=PI*(i/h-.5),r=cos(w)
   for(let j=0;j<n;j++){
    const u=j/n*TAU,p=r*cos(u),q=sin(w),s=r*sin(u)
    ring.push([P(x+X*p,y+Y*q,z+Z*s),unit(V(P(p/X,q/Y,s/Z),P(0,0,0)))])
   }
   if(i)for(let j=0;j<n;j++){
    let l=(j+1)%n,f=old[j],g=ring[j],h=ring[l],t=old[l]
    if(smooth){v(...f);v(...g);v(...h);v(...h);v(...t);v(...f)}
    else face(f[0],g[0],h[0],t[0])
   }
   old=ring
  }
 }
 function box(x,y,z,X,Y,Z,col,k){
  mat(col,k)
  const q=[-1,1].flatMap(i=>[-1,1].flatMap(j=>[-1,1].map(l=>P(x+l*X*.5,y+j*Y*.5,z+i*Z*.5))))
  for(let row of [[0,2,3,1],[4,5,7,6],[0,4,6,2],[1,3,7,5],[0,1,5,4],[2,6,7,3]])face(...row.map(i=>q[i]))
 }
 function rod(p,q,h,j,col,n=10,k){
  mat(col,k)
  const axis=unit(V(q,p)),s=unit(cross(axis,Math.abs(axis[2])<.9?[0,0,1]:[0,1,0])),t=cross(axis,s)
  const ring=(r,f,i)=>P(...f.map((x,l)=>x+r*(s[l]*cos(i*TAU/n)+t[l]*sin(i*TAU/n))))
  let u=ring(h,p,0),w=ring(j,q,0)
  for(let i=1;i<=n;i++){
   const x=ring(h,p,i),y=ring(j,q,i)
   face(u,x,y,w);tri(P(...p),x,u);tri(P(...q),w,y);u=x;w=y
  }
 }
 const tube=(x,y,z,r,h,col,n=16)=>rod([x,y-h/2,z],[x,y+h/2,z],r,r,col,n)
 function disc(x,y,z,r,h,col,n=18,k){rod([x,y,z-h/2],[x,y,z+h/2],r,r,col,n,k)}
 function poly(x,y,z,list,h,col,k,origin){
  mat(col,k)
  const center=origin||[0,1].map(i=>list.reduce((t,q)=>t+q[i]/list.length,0))
  function pt(v,i){return P(x+v[0],y+v[1],z+i*h/2)}
  for(let i=0;i<list.length;i++){
   const p=list[i],q=list[(i+1)%list.length]
   tri(pt(p,1),pt(q,1),pt(center,1));tri(pt(center,-1),pt(q,-1),pt(p,-1))
   face(pt(p,-1),pt(q,-1),pt(q,1),pt(p,1))
  }
 }
 function star(x,y,z,r,col,n=5){
  poly(x,y,z,Array.from({length:n*2},(_,i)=>{let l=r*(i%2?.47:1);return [sin(i*PI/n)*l,cos(i*PI/n)*l]}),.048,col)
 }
 function shard(x,y,z,r,h,crystal){
  const edges=[[r,0],[0,h],[-r,0],[0,-h]]
  for(let j=0;j<4;j++){
   mat([crystal,white,crystal,0x3da1eb][j],j===0?2:.69)
   tri(P(x,y,z+r*.81),P(x+edges[j][0],y+edges[j][1],z),P(x+edges[(j+1)%4][0],y+edges[(j+1)%4][1],z))
  }
 }
 function crescent(x,y,z,r){
  let left,right
  for(let i=0;i<=22;i++){
   const a=PI*(i/22-.5),u=r*sin(a)
   const bottom=P(x+u,y-r*cos(a),z),top=P(x+u,y-r*.56*cos(a),z+.027)
   if(i){
    mat(giltTrim,.85)
    face(left,right,top,bottom)
   }
   left=bottom;right=top
  }
 }
 function part(key){
  const end=points.length/10
  if(end===(sections[sections.length-1]||0))return
  // The lower panels on full-size coats extend past the boots of the
  // cartridge cast. Shorten only the skirt, leaving the lapels in place.
  if(key==='coat47'&&(variant?.cart!=null||variant?.cast!=null)){
   const start=(sections.at(-1)||0)*10
   let hem=-.21
   for(let n=start+1;n<points.length;n+=10)hem=Math.min(hem,points[n])
   const length=(cartFit[variant.cart]||Cast52.fit[variant.cast])[5]>1?.273:.327
   if(hem<-.21-length){
    const k=length/(-.21-hem)
    for(let n=start+1;n<points.length;n+=10)if(points[n]<-.21){
     points[n]=-.21+(points[n]+.21)*k
     points[n+3]/=k
    }
   }
  }
  sections.push(end);joints.push(key)
 }
 const toolbox={box,ball,poly,rod,disc,tube,star,group,ink,white,rubber,chrome,gold}
 const king=[0,6,11].includes(id),wing=id===10||id===11,ears=[0,5,9].includes(id)
 // Accessories for the new editions use real sockets, so the head, arms,
 // costume and back ornament each follow their own part of the rig.
 if(guest>=0||variant?.cast!=null){
  const parts=variant?.cast!=null?blender('cast52_'+variant.cast):variant?.cart!=null?Cart.bake(variant):blender('crew'+guest)
  for(const {bone,slot,data} of parts){
   if(slot&&gear[slot])continue
   for(let j=0;j<data.length;j+=8192)points.push(...data.subarray(j,j+8192))
   part(bone)
  }
 }
 if(edition){
  const z=guest>=3?[.644,.579,.627,.574][guest-3]:guest>=0?[.572,.572,.572][guest]:pogo?.664:id===1?.671:id===43?.789:.603
  const x=pogo?.36:guest>=3?[.335,.349,.286,.404][guest-3]:guest>=0?[.177,.201,.238][guest]:.25
  const y=guest===6?1.292:guest>=3?1.025:guest>=0?[1.086,1.051,.92][guest]:pogo?1.002:id===1?1.0:1.021
  const pale=0xffedcc,mint=0x57ffba
  if(edition===1){
   // Bone collar, teeth, eye sockets and paired crossed bones.
   for(let i of sides){
    for(let j=0;j<3;j++){
     const xx=i*(.11+.087*j)
     ball(xx,y-.28-.026*(1-j%2),z+.07,.046,.066,.057,pale,9,.08)
    }
    ball(i*x,y,z+.016,.18,.155,.064,ink,16,0)
    ball(i*x,y,z+.078,.06,.08,.019,mint,12,2)
    for(let j of [-1,1])ball(i*x+j*.049,y+.007,z+.084,.018,.056,.012,white,8,2)
   }
   part('head')
   for(let i of sides){
    const u=[-.85,.12+i*.71,-.34],w=[.85,.12-i*.71,-.34]
    rod(u,w,.06,.06,pale,10)
    for(const v of [u,w])for(let j of [-1,1])ball(v[0],v[1]+.076*j,v[2],.098,.096,.091,pale,10)
    for(let j=0;j<3;j++)rod([i*.044,.307-.133*j,.347],[i*.335,.212-.133*j,.28],.04,.048,pale,9)
   }
   part('body')
  }else if(edition===2){
   for(let j=0;j<22;j++){
    const f=j*TAU/22,r=1.24+.12*(j%2)
    rod([1.17*sin(f),.75+1.17*cos(f),-.63],[1.17*sin(f+.29),.75+1.17*cos(f+.29),-.63],.025,.025,gold,6)
    if(j<9||j>13)rod([1.13*sin(f),.75+1.13*cos(f),-.63],[r*sin(f),.75+r*cos(f),-.63],.092,.007,j%2?gold:0xffdf75,6,.99)
   }
   part('halo47')
  }else if(edition===3){
   for(const i of sides){
    star(i*(x+.178),y-.163,z-.046,.122,0xff478a)
    star(i*(x+.178),y-.163,z-.016,.066,0xfffa53)
    for(let j=0;j<3;j++)ball(i*(.62+.066*j),y+.043*j-.11,-.218,.203,.184,.194,[0x69eeee,0xff6499,0xffdb65][j],10)
   }
   part('head')
  }else if(edition===5){
   for(const i of sides){
    const w=pogo?.83:.62
    for(let j=0;j<3;j++){
     const b=y+.24-.194*j
     box(i*(w+.043),b,-.055,.26,.115,.157,ink)
     group(i*(w+.241),b+.091,0,[0,0,i*.637],()=>{
      box(0,0,0,.427,.128,.116,ink)
      box(0,0,.074,.369,.076,.087,j===1?0xff3538:0xffdb34)
     })
    }
   }
   part('head')
  }else{
   for(const i of sides){
    const w=Math.max(.25,x)
    box(i*w,y,z+.106,w*2+.06,.202,.057,ink)
    box(i*w,y-.115,z+.106,w*1.42,.073,.057,ink)
    for(let j=0;j<3;j++){
     box(i*w+.056*j-.094,y-.062+.054*j,z+.153,.058,.056,.023,0x44ffff,2)
     box(i*w+.056*j+.021,y-.062+.054*j,z+.153,.058,.056,.023,0xff68e4,2)
    }
   }
   part('head')
  }
 }


 if(pogo)for(const {bone,slot,data} of blender('pogo')){
  if(slot==='hat'&&variant?.cast>=10||slot&&gear[slot])continue
  for(let i=0;i<data.length;i+=8192)points.push(...data.subarray(i,i+8192))
  part(bone.startsWith("leg")?"shin"+bone.slice(3):bone)
 }
 // Boots, soles, plated knee pads, hockey socks and a harness
 for(const i of sides)group(i*.26,-.45,0,[0,-.18*i,.23*i],()=>{
  if((pogo||guest>=0)&&!shoes)return
  if(keeper){
   tube(0,-.313,0,.222,.593,d,13)
   for(let j=0;j<4;j++)tube(0,-.192-.107*j,0,.236,.041,a,13)
   tube(0,-.52,0,.244,.083,b)
   ball(0,-.678,0,.226,.237,.212,ink)
   disc(0,-.669,.176,.145,.101,b,13,.81)
   disc(0,-.669,.226,.072,.065,d,7)
  }else if(!pogo&&guest<0){
   rod([0,0,0],[0,-.56,-.04],.22,.164,d)
   tube(0,-.52,0,.188,.074,b)
   ball(0,-.68,0,.192,.22,.187,ink)
   box(0,-.67,.143,.23,.193,.12,a)
  }
  const [shoe,lace]=swatch42(shoes,Shoes42)
  fixed=!!shoes
  const calf=shoes===1||shoes===4||shoes>=6
  tube(0,-.91,0,.19,.32,shoes?calf?shoe:ink:d)
  tube(0,-.851,0,.202,.056,shoes?lace:b)
  tube(0,-.95,0,.2,.025,shoes?lace:b)
  part('leg'+i)
  group(0,-1.15,0,[0,0,-.23*i],()=>{
   if(shoes>10){Shoes42.model(toolbox,shoes,id,i);return}
   if(shoes===7){
    box(0,-.164,-.112,.421,.095,.253,rubber)
    box(0,-.126,.072,.448,.051,.702,rubber)
    ball(0,-.014,.095,.227,.15,.379,shoe,15,.48)
    ball(0,-.031,.319,.212,.123,.176,rubber,12,.59)
    tube(0,.147,0,.219,.206,shoe)
    for(let j=0;j<5;j++)box((j-2)*.056,.163,.201-.009*(j-2)**2,.009,.189,.031,lace)
    tube(0,.098,0,.229,.051,rubber)
    box(.179*i,.096,.148,.116,.064,.052,lace)
    return
   }
   if(shoes===3){
    box(0,-.155,-.105,.39,.123,.28,rubber)
    box(0,-.13,.161,.437,.067,.628,rubber)
    ball(0,-.008,.098,.225,.178,.381,shoe,17,.73)
    ball(0,.047,.164,.223,.137,.148,lace,11)
    for(let j=0;j<3;j++)box(0,.164-j*.022,.156+j*.047,.204,.025,.022,shoe)
    return
   }
   if(shoes===4){
    box(0,-.154,-.117,.424,.136,.255,rubber)
    box(0,-.102,.109,.429,.067,.597,shoe)
    ball(0,.014,.072,.222,.217,.33,shoe)
    rod([0,.006,.16],[0,.004,.536],.209,.089,shoe,11)
    rod([0,.002,.43],[0,.031,.562],.113,.045,lace,9)
    disc(0,.166,.205,.094,.068,ink);star(0,.166,.252,.082,lace)
    rod([0,.045,-.17],[0,.012,-.41],.041,.045,chrome)
    star(0,.009,-.405,.124,lace,7);return
   }
   box(0,-.16,.065,.495,.1,.73,rubber)
   box(0,-.101,.063,.49,.067,.72,shoes===10?giltTrim:shoes?lace:b)
   ball(0,.008,.07,.245,.235,.36,shoes?shoe:a,14,shoes===1?.9:undefined)
   box(0,.065,.307,.35,.067,.084,shoes?lace:ink)
   box(0,.14,.234,.33,.064,.078,shoes?lace:b)
   ball(0,-.018,.31,.213,.105,.157,shoes===1?shoe:shoes===2?white:shoes===5||shoes===9?shoe:shoes?rubber:id===6?gold:ink)
   if(shoes===1){
    star(0,.15,.292,.108,white);disc(0,.15,.324,.046,.033,lace,9)
    for(let j=-1;j<=1;j++)rod([.196*i,.074,j*.087],[.364*i,.301-.061*j,j*.077],.081,.014,shoe,6,1)
   }else if(shoes===2){
    tube(0,.118,0,.234,.213,shoe,12);tube(0,.209,0,.24,.058,lace,12)
    box(0,-.09,.045,.509,.058,.737,shoe,2)
    for(let j=-1;j<=1;j++)rod([.231*i,.032,.156+j*.09],[.196*i,.154,.087+j*.09],.023,.024,lace,5)
   }else if(shoes===5){
    tube(0,.145,0,.251,.197,shoe)
    for(let j=0;j<10;j++)ball(.193*cos(j*.628),.233,.193*sin(j*.628),.101,.084,.105,lace,8)
    rod([-.113,.051,.338],[.12,.204,.227],.014,.018,lace,6)
    rod([.113,.051,.338],[-.12,.204,.227],.014,.018,lace,6)
   }else if(shoes===6){
    for(let j=-1;j<=1;j++)rod([j*.113,.022,.415],[j*.129,.039,.566],.064,.009,lace,6,.85)
    for(let j=0;j<3;j++)rod([.174*i,.135+j*.056,0],[.322*i,.16+j*.097,-.029],.058,.003,lace,5,.85)
   }else if(shoes===8){
    tube(0,.153,0,.24,.288,shoe)
    for(let j=0;j<12;j++)group(0,0,0,[0,j*PI/6,0],()=>{
     for(let row=0;row<2;row++)box(0,.234+row*.079,.234,.121,.079,.014,(j+row)%2?lace:shoe)
    })
    for(let j=0;j<3;j++)for(let side of sides)rod([side*.106,.028+j*.063,.37-j*.044],[-side*.106,.091+j*.063,.326-j*.044],.014,.013,lace,5)
    for(let j=-2;j<=2;j++)box(j*.089,-.19,.115,.052,.064,.615,rubber)
   }else if(shoes===9){
    tube(0,.127,0,.227,.242,shoe,9)
    for(let side of sides){
     rod([side*.164,.127,.229],[0,.012,.421],.026,.013,lace,5,2)
     rod([side*.152,.146,-.03],[side*.337,.435,-.096],.109,.003,lace,5,.7)
    }
    shard(0,.186,.258,.092,.166,lace)
    star(0,-.019,.471,.081,lace,4)
   }else if(shoes===10){
    for(let j=0;j<4;j++){
     const y=.051+j*.086,z=.343-j*.044
     box(0,y,z,.392,.095,.1,shoe,.74)
     box(0,y-.038,z+.054,.396,.018,.025,giltTrim,.84)
     for(let side of sides)disc(.159*side,y+.016,z+.049,.016,.029,lace,7)
    }
    box(0,.239,0,.432,.182,.368,lace)
   }
  })
  part('foot'+i)
  fixed=false
 })
 if(!pogo&&guest<0){
  ball(0,-.37,0,.457,.26,.32,ink)
  tube(0,-.3,0,.441,.122,king?gold:rubber)
  part('base')
 }
 // Backpack, wings, cape and tailored torso
 if(guest>=0){ /* Blender accessories are part of the cast. */ }else if(keeper){
  for(let i of sides){
   const x=.327*i
   tube(x,.047,-.525,.203,1.09,a,14)
   for(let j of [-1,1]){
    tube(x,.049+j*.383,-.525,.227,.086,b)
    ball(x,.05+j*.531,-.525,.206,.145,.208,b,12,.8)
   }
   tube(x,.708,-.525,.067,.178,ink)
   tube(x,.806,-.525,.118,.047,0xc53431,12)
   for(let j=0;j<9;j++){
    const t=j*.125
    const route=u=>[i*(.327+.427*sin(u*PI*.645)),.783+.36*sin(u*PI)-.656*u,-.523+.419*u]
    rod(route(t),route(t+.125),.06,.061,j%2?d:0x39515d)
   }
  }
  group(0,.111,-.76,[0,PI,0],()=>{
   box(0,0,0,.367,.518,.077,b)
   disc(0,.054,.041,.144,.041,d)
   disc(0,.054,.065,.115,.024,white)
   rod([0,.054,.078],[.073,.129,.082],.016,.006,0xd5303a)
   for(let j=0;j<3;j++)box(0,-.124-j*.041,.048,.214,.018,.017,d)
  })
  part('body')
 }else if([0,8,9,3].includes(id)){
  for(let i of sides)group(0,.22,-.25,[.21,.22*i,0],()=>{
   poly(0,0,0,[[0,0],[.53*i,.02],[.87*i,-1.48],[.26*i,-1.17],[0,-1.4]],.06,d)
   rod([i*.48,0,.04],[i*.83,-1.42,.05],.062,.019,b,6)
   part('cape'+i)
  })
 }else if(!pogo){
  box(0,0,-.33,.61,.76,.3,ink)
  for(let y=-.2;y<.24;y+=.127)box(0,y,-.5,.47,.048,.055,b)
 }
 if(guest<0&&(wing||id===7||id===4)){
  part('body')
  for(const i of sides){
   const count=id===7?2:wing?6:2
   for(let j=0;j<count;j++){
    const w=wing?1.31-j*.053:1.03
    group(i*.4,.14-j*.057,-.28,[.12,-i*.29,i*(1.03-j*(wing?.293:.63))],()=>{
     poly(0,0,0,[[0,0],[.25*i,.103],[w*i,.145],[i*w*.77,-.064],[i*.42,-.154]],.11,j%2?a:b)
     rod([0,.04,.072],[w*i*.9,.11,.072],.045,.01,king?gold:c,5)
    })
    if(!wing||j%2)part('wing'+i+'_'+(wing?j>>1:j))
   }
  }
 }
 fixed=!!jacket
 const coat=jacket?fabric:a,trim=jacket?piping:b
 if(!pogo&&guest<0||jacket){
 if(keeper&&!jacket){
  rod([0,-.337,0],[0,.295,0],.468,.65,a,14)
  tube(0,-.273,0,.517,.107,b,14)
  tube(0,.278,0,.659,.108,b,16)
  for(let j=0;j<9;j++)disc(.55*sin(j*.698),.25,.59*cos(j*.698),.034,.057,chrome,8)
  disc(0,.047,.566,.167,.096,ink)
  disc(0,.047,.616,.131,.033,b)
  disc(0,.047,.648,.093,.018,d)
  star(0,.047,.663,.092,c,4)
 }else rod([0,-.3,0],[0,.27,0],.36,.53,coat,10,jacket===1?.93:undefined)
 tube(0,.26,0,.426,.12,ink)
 tube(0,.36,0,.395,.088,trim)
 if(jacket||!pogo&&!keeper){
  disc(0,.065,.484,.151,.075,ink)
  disc(0,.065,.53,.112,.033,trim)
  star(0,.065,.57,.087,jacket?white:c)
 }
 if(jacket===2){
  ball(0,.29,-.35,.56,.264,.307,piping)
  tube(0,-.21,0,.421,.087,piping)
 }else if(jacket===3){
  poly(0,.14,.524,[[-.195,.182],[.185,.182],[0,-.267]],.056,white)
  for(const i of sides)rod([0,.273,.611],[i*.131,.281,.611],.038,.09,0xbe1742,6)
  disc(0,.27,.607,.047,.072,0x8b1134)
 }else if(jacket===5){
  for(let j=0;j<3;j++)ball(0,-.18+.165*j,0,.484+.028*j,.136,.431+j*.041,fabric,14)
  ball(0,.302,0,.54,.171,.485,white)
 }else if(jacket===7){
  tube(0,.296,0,.462,.154,piping,16)
  box(-.149,.122,.556,.144,.428,.082,piping)
  for(let j=0;j<4;j++)box(-.199+j*.035,-.106,.555,.023,.081,.051,piping)
 }else if(jacket===8){
  tube(0,.274,0,.475,.154,fabric,19)
  for(let j=-2;j<=2;j++)box(j*.131,.275,.457-Math.abs(j)*.032,.095,.079,.052,piping)
 }else if(jacket===9){
  star(0,.13,.567,.205,piping,4)
  shard(0,.136,.583,.079,.117,piping)
 }else if(jacket===10){
  for(let j=0;j<3;j++){
   tube(0,.187-.133*j,0,.537-.037*j,.119,fabric,14)
   tube(0,.122-.133*j,0,.547-.037*j,.029,piping,14)
  }
  disc(0,.11,.558,.154,.061,piping,14)
  crescent(0,.188,.592,.126)
 }
 for(const i of sides){
  ball(i*.5,.15,0,.25,.254,.293,ink)
  ball(i*.524,.238,0,.28,.22,.306,coat,10,jacket?jacket===1?.86:.25:metal,false)
  ball(i*.65,.275,.16,.096,.087,.088,trim,8)
  if(!jacket&&keeper){
   tube(i*.613,.2,0,.321,.176,b,12)
   ball(i*.613,.291,0,.307,.173,.306,a,14,.8)
   disc(i*.613,.182,.31,.09,.041,d)
   disc(i*.613,.182,.348,.048,.018,c,10,2)
  }else if(!jacket){
   if([3,7,10,11].includes(id))rod([i*.57,.24,0],[i*.893,.576,.02],.142,.005,b,6)
   for(let j=0;j<2;j++)rod([i*(.29+.06*j),.27,.329],[i*(.15+.057*j),-.2,.35],.037,.022,j?ink:b,6)
  }else if(jacket===1){
   group(.572*i,.31,0,[0,0,.34*i],()=>{
    for(let j=0;j<3;j++){
     tube(.059*i*j,-.108*j,0,.318-j*.011,.116,fabric,9)
     tube(.059*i*j,-.108*j-.037,0,.327-j*.011,.029,piping,9)
    }
   })
   rod([i*.29,.268,.409],[i*.066,-.18,.451],.052,.019,piping,8)
   disc(i*.298,.178,.46,.067,.057,white,9)
  }else if(jacket===2){
   rod([i*.235,.342,.421],[i*.202,-.097,.474],.021,.011,white)
   ball(i*.201,-.092,.481,.033,.045,.031,piping,8)
   for(let j=-1;j<=1;j++)rod([.459*i,.352,.206+j*.056],[.768*i,.185,.157+j*.056],.033,.031,piping,6)
  }else if(jacket===3||jacket===6){
   group(.098*i,.15,.51,[0,.337*i,0],()=>{
    poly(0,0,0,[[i*.251,.227],[i*.128,.214],[-i*.04,-.227],[i*.204,.039],[i*.144,.097]],.056,jacket===3?0x45405c:ink)
    rod([i*.134,.214,.048],[-i*.04,-.227,.048],.015,.013,piping,6)
   })
   if(jacket===6)for(let j=0;j<4;j++){
    const p=.472+.083*j
    rod([p*i,.361,0],[(p+.13)*i,.588-.029*j,.02],.069,.001,piping,6,.9)
    disc(p*i,.244,.29,.037,.04,piping,7,.9)
   }
  }else if(jacket===4){
   rod([i*.364,.205,.339],[i*.814,.165,.238],.073,.061,piping)
   for(let j=0;j<8;j++){
    const x=i*(.412+j*.052)
    rod([x,.17,.343],[x+i*.073,-.112-.047*sin(j*2),.318],.025,.008,piping,6)
   }
   star(i*.293,.128,.451,.098,gold)
  }else if(jacket===5){
   ball(i*.544,.176,0,.315,.291,.33,fabric,12)
   tube(i*.58,.159,0,.302,.081,piping,12)
  }else if(jacket===7){
   // Trench lapels and pinned coat tails.
   group(.19*i,.239,.42,[0,i*.156,0],()=>{
    poly(0,0,0,[[i*.337,.218],[.124*i,.072],[.248*i,-.033],[-i*.096,-.392],[-i*.021,.072]],.072,0x373742)
    rod([.239*i,-.027,.04],[-.082*i,-.378,.04],.012,.009,piping,6)
   })
   group(.176*i,-.172,-.145,[.23,.127*i,.102*i],()=>{
    poly(0,0,0,[[0,0],[.278*i,.026],[.529*i,-.841],[.062*i,-.712]],.073,fabric)
    for(let j=0;j<4;j++)rod([i*j*.08,.007,.048],[i*(.143+j*.104),-.702-j*.033,.048],.006,.006,piping,5)
   })
   for(let j=0;j<3;j++)disc(.264*i,.077-j*.102,.445,.031,.044,rubber,9)
  }else if(jacket===8){
   group(.567*i,.293,.151,[0,i*.192,-.227*i],()=>{
    box(0,0,0,.409,.278,.264,fabric)
    for(let j=0;j<4;j++)for(let r=0;r<3;r++)if((j+r)%2===0){
     box(j*.102-.153,r*.093-.093,.134,.102,.093,.019,piping)
     box(j*.102-.153,.14,r*.086-.086,.102,.018,.086,piping)
    }
   })
   rod([i*.199,.237,.483],[.085*i,-.192,.402],.021,.012,piping,6)
  }else if(jacket===9){
   for(let j=0;j<3;j++){
    const x=i*(.397+.126*j)
    rod([x,.21,.044],[x+.13*i,.599-j*.055,.063],.123,.006,j%2?fabric:piping,5,.71)
    shard(x,.22,.327,.081,.124,piping)
   }
   group(.255*i,-.165,-.167,[.117,.244*i,.28*i],()=>{
    poly(0,0,0,[[0,0],[.28*i,.007],[.361*i,-1.04],[.022*i,-.771]],.038,fabric)
    rod([.28*i,0,.027],[.361*i,-1.04,.027],.023,.007,piping,5,2)
    star(.237*i,-.711,.027,.111,piping,4)
   })
  }else if(jacket===10){
   group(.561*i,.413,.086,[.067,.074*i,-.154*i],()=>{
    for(let j=0;j<4;j++){
     const h=-j*.105,x=j*.047*i
     box(x,h,0,.495,.115,.578,piping)
     box(x,h,.01,.478,.087,.597,fabric,.77)
     box(x,h-.034,.312,.49,.02,.027,giltTrim,.88)
     for(let side of sides)disc(x+.158*side,h+.013,.307,.021,.03,giltTrim,9,.74)
    }
   })
  }
 }
 if(jacket>10)Jackets42.model(toolbox,jacket,id)
 fixed=false
 part(guest>=0?'coat47':'body')
 }
 // Heads are separate meshes with individual profiles, eye rigs and details
 group(0,.97,0,[0,0,0],()=>{
  if(guest>=0){
   // Separate Blender head and hair sockets.
  }else if(pogo){
   // Head, gills, expression and default cap are authored in Blender.
  }else if(keeper){
   // A lantern room in a riveted diving bell with a turning Fresnel eye.
   rod([0,-.465,0],[0,.389,0],.549,.706,a,14,.65)
   tube(0,.409,0,.72,.12,b,16)
   tube(0,.477,0,.708,.031,ink,16)
   tube(0,-.41,0,.628,.118,b,16)
   tube(0,-.48,0,.556,.064,0x293945,16)
   for(let j=0;j<12;j++)group(0,0,0,[0,(j+.5)*PI/6,0],()=>{
    rod([0,-.377,.546],[0,.361,.683],.043,.047,b,6,.88)
    for(let i of sides)disc(0,.407*i,i>0?.72:.621,.029,.021,chrome,7)
   })
   for(let i of sides)group(i*.638,-.061,-.086,[0,PI*.5*i,0],()=>{
    disc(0,0,0,.295,.173,b,16,.86)
    disc(0,0,.086,.207,.027,d,13)
    for(let j=-2;j<=2;j++)box(0,.069*j,.112,.306-.03*Math.abs(j),.031,.039,c,2)
    tube(0,-.296,.038,.087,.181,ink,12)
   })
   disc(0,-.029,.579,.465,.234,b,22,.92)
   disc(0,-.029,.703,.41,.056,ink,22)
   disc(0,-.029,.739,.357,.035,0x247181,22,.71)
   for(let j=0;j<12;j++)disc(.429*cos(j*PI/6),-.029+.429*sin(j*PI/6),.704,.025,.034,chrome,8)
   for(let j=0;j<3;j++)disc(0,-.029,.761+j*.019,.335-j*.031,.018,j%2?c:0x0d4f63,22,j%2?2:.88)
   ball(0,-.029,.797,.268,.268,.067,0x4fe5cf,18,.82)
   part('head')
   disc(0,-.029,.861,.194,.04,ink,18)
   disc(0,-.029,.885,.153,.03,c,18,2)
   disc(0,-.029,.9,.079,.017,0xfffce7,14,2)
   for(let j=0;j<4;j++)group(0,-.029,.887,[0,0,j*PI/2],()=>{
    box(0,.183,0,.029,.098,.031,b)
   })
   part('lamp')
   group(0,-.044,-.656,[0,PI,0],()=>{
    disc(0,0,0,.236,.078,ink)
    disc(0,0,.072,.077,.135,b)
    for(let j=0;j<9;j++){
     const a=j*TAU/9,r=.293,l=u=>[r*cos(u),r*sin(u),.144]
     rod(l(a),l(a+TAU/9),.043,.043,0xc93729,7)
     if(j%3===0)rod([0,0,.144],l(a),.042,.047,0xeb5130,7)
    }
    disc(0,0,.148,.081,.084,chrome,6)
   })
   part('valve')
  }else if(id===1){
   box(0,0,0,1.32,1.04,.84,a)
   box(0,0,.388,1.27,.93,.17,ink)
   box(-.084,.025,.495,.96,.73,.064,rubber)
   for(const i of sides){
    for(let j=-1;j<=1;j++)box(-.084+i*.221+j*.058,.101-Math.abs(j)*.056,.536,.06,.122,.035,c)
    disc(.507,.203*i,.484,.081,.049,b,12)
    part('head')
    if(!hat){
     rod([0,.475,0],[.363*i,.883,.06],.024,.014,chrome)
     ball(.363*i,.883,.06,.062,.062,.062,b,8)
    }
    part('ear'+i)
    for(let j=0;j<5;j++)box(.66*i,.25-j*.119,0,.017,.06,.46,d)
   }
   for(let j=-2;j<=2;j++)box(-.08+j*.066,-.156+j*j*.024,.536,.065,.052,.026,c)
   box(0,0,-.448,.84,.69,.17,d)
  }else if(id===8){
   ball(0,-.085,0,.55,.468,.43,rubber)
   for(let i of sides)ball(.187*i,-.08,.42,.059,.133,.05,c)
   if(!hat)tube(0,.24,0,.79,.088,a,18)
   part('head')
   if(!hat){
    rod([0,.25,0],[-.23,.81,0],.59,.21,a,10)
    rod([-.23,.81,0],[-.63,.79,0],.218,.015,b,8)
    tube(0,.33,0,.566,.105,b,12)
    star(.015,.474,.465,.193,gold);star(-.6,.665,.08,.125,c)
   }
   part('hat')
   for(let i of sides)rod([i*.34,-.31,.12],[i*.156,-.683,.34],.127,.006,white)
  }else if(id===2){
   ball(0,0,0,.716,.666,.649,a,20)
   disc(0,0,.38,.607,.21,d,24);disc(0,0,.49,.559,.112,b,24)
   ball(0,0,.54,.516,.516,.183,0x162941,22,.83)
   for(let j=0;j<10;j++)disc(.558*cos(.63*j),.558*sin(.63*j),.55,.039,.04,ink,8)
   for(let i of sides){
    ball(i*.171,.02,.718,.052,.112,.026,c)
    box(i*.637,0,0,.25,.335,.34,b)
    if(!hat){
     rod([i*.59,.16,-.05],[i*.59,.7,-.05],.051,.04,ink)
     ball(i*.59,.71,-.05,.093,.097,.097,c)
    }
   }
   star(0,-.186,.723,.08,b)
   for(let j=0;j<3;j++)ball(-.263+j*.111,.293,.668,.038,.054,.027,white,9,2)
  }else if(id===6){
   // Faceted mirror-ball helmet with actual reflective gold tiles.
   ball(0,0,0,.676,.657,.676,gold,20,1,false)
   for(let j=-4;j<=4;j++)tube(0,j*.125,0,Math.sqrt(.681*.681-j*j*.125*.98*.125),.014,0x95521e,28)
   for(let i of sides){
    group(i*.256,.036,.583,[0,i*.34,0],()=>{
     star(0,0,0,.312,ink);star(0,0,.036,.243,c)
    })
    disc(i*.692,0,0,.161,.158,b)
   }
   rod([-.5,.394,0],[.53,.394,0],.078,.078,ink)
   box(0,-.213,.654,.259,.067,.054,ink)
   if(!hat)for(let i=-2;i<=2;i++)rod([i*.158,.535,0],[i*.204,.82-.042*Math.abs(i),0],.135,.009,b,6)
  }else{
   ball(0,0,0,.622,.59,.55,a,16,metal,id!==7&&id!==11)
   const visor=id===7||id===4||id===5
   if(visor){
    ball(0,-.035,.354,.612,.397,.264,ink,18,.55)
    for(let i of sides)group(i*.218,.012,.61,[0,i*.25,i*.135],()=>{
     box(0,0,0,.239,.108,.049,c)
     box(0,.03,.033,.182,.024,.026,white)
    })
    for(let j=-1;j<2;j++)box(j*.076,-.223,.596,.036,.067,.025,b)
   }else{
    for(let i of sides){
     group(i*.251,.018,.458,[0,i*.342,i*.29],()=>{
      ball(0,0,0,.246,.143,.076,ink,12)
      ball(0,.013,.055,.178,.061,.051,c,12)
      box(0,.031,.104,.035,.09,.016,ink)
      box(0,.164,.05,.495,.052,.123,b)
      for(let j=0;j<2;j++)box(j*.092,-.166,.025,.034,.094,.045,b)
     })
    }
    const l=id===3?.6:id===11?.88:.808
    rod([0,-.167,.292],[0,-.28,l],.294,.134,id===9?white:a,7)
    ball(0,-.259,l,.146,.088,.096,id===11?b:ink,9,.44,false)
    if(id===10||id===3)for(let i of sides)rod([i*.147,-.242,.601],[i*.155,-.403,.654],.054,.009,white,6)
    star(0,.298,.484,.123,b)
   }
   for(let i of sides){
    group(i*.559,-.02,-.04,[0,i*PI/2,0],()=>{
     disc(0,0,0,.273,.19,ink)
     disc(0,0,.094,.223,.129,b)
     disc(0,0,.163,.163,.023,d)
     disc(0,0,.179,.102,.027,c)
    })
    if(ears&&!hat){
     part('head')
     group(.366*i,.345,-.017,[0,0,-i*(id===5?.16:.33)],()=>{
      if(id===5){
       ball(0,.347,0,.189,.54,.14,white)
       ball(0,.377,.094,.109,.419,.062,a)
      }else{
       rod([0,0,0],[0,.709,0],.263,.013,a,4)
       poly(0,0,.178,[[-.148,0],[.148,0],[0,.482]],.035,b)
       if(id===0)for(let j=0;j<4;j++)box(0,-.11-.098*j,-.266,.327,.078,.16,j%2?ink:gold)
      }
     })
     part('ear'+i)
    }
    if(id===3||id===10){
     if(!hat){
      rod([i*.4,.258,0],[i*.658,.563,0],.184,.096,b,7)
      rod([i*.658,.563,0],[i*(id===3?.68:.95),.89,-.147],.103,.006,id===3?gold:white,7)
     }
     for(let j=0;j<3;j++)rod([i*.49,.183-j*.145,.25],[i*.881,.29-j*.25,.274],.127,.013,b,5)
    }
    if(id===4&&!hat){
     part('head')
     rod([i*.227,.453,0],[i*.468,.84,.105],.032,.023,ink)
     ball(i*.468,.84,.105,.082,.084,.082,c)
     part('ear'+i)
     for(let j=0;j<2;j++)box(0,.472,.23+j*.139,.183,.199,.053,ink)
    }
    if(!hat&&(id===7||id===11)){
     for(let j=0;j<3;j++)rod([i*(.071+j*.141),.3,.316],[i*(.42+j*.239),.95-j*.174,.159],.15,.008,j===1?a:b,5)
    }
   }
   if(!hat&&(id===0||id===9||id===10||id===3))for(let k=0;k<3;k++)rod([0,.437,-.194*k],[0,.767+.073*k,-.365*k],.17,.011,b,5)
   if(id===7)box(0,.312,.545,.133,.328,.186,b)
  }
  if(hat){
   part('head')
   const [cloth,band]=swatch42(hat,Hats42)
   const y=hatSeat(id)
   fixed=true
   group(0,y,0,[0,hat===2?-.33:0,hat===3?.095:hat===7?-.113:0],()=>{
    if(hat>10){Hats42.model(toolbox,hat,id);return}
    if(hat===1){
     tube(0,.07,0,.594,.189,cloth,18)
     tube(0,.062,0,.605,.077,band,18)
     for(let j=0;j<10;j++){
      const x=sin(j*PI/5),z=cos(j*PI/5),h=j%2?.326:.426
      rod([x*.502,.14,z*.502],[x*.595,h,z*.595],.159,.019,cloth,6,.94)
      ball(x*.595,h,z*.595,.055,.055,.055,cloth,7,1)
     }
     star(0,.144,.643,.158,cloth);disc(0,.145,.682,.049,.042,band,7,.75)
    }else if(hat===2){
     rod([0,.009,0],[0,.225,0],.668,.534,cloth,18)
     ball(0,.221,0,.535,.204,.523,cloth,17)
     tube(0,.037,0,.674,.083,band,16)
     ball(0,-.012,.579,.581,.055,.427,band,15)
     ball(0,.42,0,.08,.04,.078,band,8)
     disc(0,.185,.605,.131,.043,band,13);star(0,.19,.634,.099,white)
    }else if(hat===3){
     tube(0,0,0,.788,.067,cloth,20)
     rod([0,.02,0],[0,.516,0],.468,.538,cloth,18)
     tube(0,.115,0,.492,.123,band,18)
     tube(0,.516,0,.558,.047,cloth,18)
     rod([-.318,.05,.358],[-.548,.421,.389],.041,.016,0xd62c56,7)
     ball(-.491,.366,.41,.072,.125,.046,0xda2b4d,8)
    }else if(hat===4){
     rod([0,.015,0],[0,.132,0],.748,1.011,cloth,25)
     tube(0,.135,0,1.013,.054,band,25)
     rod([0,.119,0],[0,.455,0],.504,.148,cloth,18)
     tube(0,.205,0,.446,.061,band,20)
     for(let j=0;j<18;j++)ball(.969*sin(j*PI/9),.078,.969*cos(j*PI/9),.048,.051,.048,band,7)
     star(0,.24,.436,.111,white)
    }else if(hat===5){
     rod([0,.017,0],[0,.227,0],.68,.514,cloth,18)
     ball(0,.199,0,.541,.223,.529,cloth)
     tube(0,.026,0,.692,.147,band)
     for(let j=0;j<22;j++)ball(.664*sin(j*PI/11),.023,.664*cos(j*PI/11),.08,.092,.08,band,7)
     ball(0,.435,0,.148,.132,.144,white,10)
    }else if(hat===6){
     tube(0,.015,0,.628,.14,cloth)
     for(const i of sides){
      rod([.361*i,0,0],[.748*i,.226,0],.211,.137,cloth,8)
      rod([.748*i,.226,0],[.903*i,.487,-.048],.145,.005,band,8,.86)
      for(let j=0;j<3;j++)disc((j+1)*.144*i,.04,.621-.024*j*j,.039,.06,band,7,.8)
     }
     rod([0,.045,.604],[0,.282,.645],.107,.006,band,6)
    }else if(hat===7){
     ball(0,.008,0,.902,.056,.791,cloth,19)
     rod([0,.02,0],[0,.363,0],.552,.442,cloth,15)
     ball(0,.338,0,.474,.104,.403,cloth)
     tube(0,.111,0,.546,.104,band,16)
     box(-.243,.117,.49,.159,.137,.092,rubber)
     for(let i of sides)rod([i*.111,.39,.118],[i*.274,.385,-.125],.043,.031,rubber,7)
    }else if(hat===8){
     tube(0,.039,0,.662,.165,cloth,24)
     for(let j=0;j<24;j++)group(0,0,0,[0,TAU*j/24,0],()=>{
      box(0,j%2?.001:.079,.658,.169,.079,.012,band)
     })
     for(let j=0;j<6;j++){
      const z=.451-.175*j
      rod([0,.142,z],[.039*sin(j*3),.603-.027*Math.abs(j-2),z-.102],.129,.006,band,5,.19)
     }
    }else if(hat===9){
     tube(0,.024,0,.622,.109,cloth,18)
     tube(0,-.016,0,.644,.027,band,18)
     for(let j=-3;j<=3;j++){
      const x=.197*j,h=.333-.044*Math.abs(j),z=.62*cos(.387*j)
      rod([x,.037,z-.055],[x*1.307,.043+h,z-.078],.116,.003,cloth,5,.823)
      shard(x,.089+.231*h,z+.039,.09,h*.879,band)
     }
     star(0,.137,.782,.127,white,4)
    }else if(hat===10){
     // Kabuto helmet with articulated-looking side plates and a brass moon.
     ball(0,.03,-.065,.701,.42,.639,cloth,15,.71)
     tube(0,0,0,.721,.102,band,18)
     tube(0,.371,-.065,.14,.119,giltTrim,11)
     for(let i of sides){
      for(let j=0;j<3;j++){
       const x=(.617+j*.05)*i,h=-.1-j*.126
       box(x,h,-.139,.24,.149,.832,cloth,.73)
       box(x,h-.059,-.139,.268,.039,.838,band)
       disc(x,h,.277,.04,.03,giltTrim,9)
      }
      rod([0,.035,.69],[.54*i,.037,.527],.067,.021,giltTrim,7)
     }
     crescent(0,.522,.611,.494)
     disc(0,.086,.672,.109,.077,giltTrim,13,.89)
     disc(0,.086,.714,.071,.029,cloth,12)
    }
   })
   part('brim')
   fixed=false
  }
 })
 part('head')
 // Electric guitar is a separate solid with inlaid stripes, pick-ups, strings and tuning pegs.
 const cases=[
 [[-.38,.46],[.1,.264],[.352,.327],[.442,.087],[.442,-.104],[.36,-.283],[.085,-.27],[-.398,-.5],[-.186,.014]],
 [[-.43,.29],[-.152,.431],[.131,.319],[.38,.366],[.474,.09],[.397,-.234],[.154,-.317],[-.172,-.415],[-.478,-.265],[-.53,0]],
 [[-.5,.412],[.117,.218],[.482,.485],[.302,.085],[.531,-.185],[.155,-.198],[-.124,-.532],[-.16,-.235],[-.6,-.034],[-.252,.11]],
 [[-.37,.28],[-.168,.396],[.137,.288],[.497,.395],[.331,.117],[.37,-.093],[.545,-.262],[.212,-.29],[.102,-.213],[-.209,-.371],[-.488,-.21],[-.56,.016]]]
 const pattern=instrument?.points||cases[body-1]||cases[id%4]
 const hex=s=>Number.parseInt(s.slice(1),16)
 const core=instrument?hex(instrument.core):id===6?0x903698:d
 const edge=instrument?hex(instrument.edge):b
 const light=instrument?hex(instrument.light):white
 const profile=instrument?(axe-1)%6:0
 const series=instrument?Math.floor((axe-1)/6):-1
 manga=series===6
 const glass=series===7
 const hardware=instrument?.hardware
 const metalwork=glass||series===5?edge:chrome
 fixed=!!instrument
 group(-.45,-.447,.709,[0,0,.492],()=>{
  const coat=manga?.06:glass?.82:[.83,.16,.34,.59,.23,.92][profile]
  if(instrument){
   // Closed, bevelled solid. The lacquer follows the same outline as the
   // poster. In particular the convex fan has no raised metal pasted over
   // the artwork. The side and rear remain modelled when the figure turns.
   const ring=(p,r,z)=>P(p[0]*r,p[1]*r,z)
   const band=(p,q,u,v,h,k,col,gloss)=>{
    mat(col,gloss)
    face(ring(q,u,h),ring(p,u,h),ring(p,v,k),ring(q,v,k))
   }
   for(let i=0;i<pattern.length;i++){
    const p=pattern[i],q=pattern[(i+1)%pattern.length]
    mat(core,coat*.76)
    tri(P(0,0,-.084),ring(p,.91,-.084),ring(q,.91,-.084))
    band(p,q,.91,1,-.084,-.051,edge,.75)
    band(p,q,1,1,-.051,.051,core,coat)
    band(p,q,1,1,.051,.068,ink,.13)
    band(p,q,1,.961,.068,.104,edge,.76)
    band(p,q,.961,.915,.104,.13,glass?light:edge,.91)
    band(p,q,.915,.895,.13,.134,ink,.19)
    inlay=true;mat(core,coat)
    tri(P(0,0,.134),ring(q,.895,.134),ring(p,.895,.134),[0,0,1])
    inlay=false
   }
   // Ferrules and the removable access plate are visible on the back.
   box(.01,0,-.094,.228,.216,.024,ink)
   box(.01,0,-.109,.199,.186,.01,core,coat)
   for(const i of sides)for(const j of sides)disc(.01+i*.079,j*.072,-.118,.012,.011,metalwork,6)
   for(let j=-1.5;j<2;j++)disc(-.158,j*.035,-.09,.012,.018,metalwork,6)
  }else{
   poly(0,0,0,pattern,.159,ink)
   poly(0,0,.062,pattern.map(p=>p.map(v=>v*.955)),.114,king?gold:b)
   poly(0,0,.119,pattern.map(p=>p.map(v=>v*.832)),.028,core)
   star(-.241,.181,.153,.065,edge)
  }
  // Raised, tapered fingerboard. The back of the heel actually meets
  // the guitar, and both the nut and the frets touch the binding.
  const neck=[[.258,.091],[1.68,.069],[1.68,-.069],[.258,-.091]]
  poly(0,0,.023,neck,.142,edge)
  poly(0,0,.112,neck.map(([x,y])=>[x,y*.89]),.052,ink,.11)
  box(.362,0,-.058,.221,.151,.049,metalwork)
  for(const s of sides){
   rod([.302,s*.084,.134],[1.646,s*.063,.134],.007,.006,edge,5,.64)
   for(const x of [.312,.413])disc(x,.054*s,-.084,.01,.01,ink,6)
  }
  const frets=window.Axes?.frets||Array.from({length:23},(_,i)=>164-181*(1-2**(-i/12)))
  box(1.64,0,.166,.025,.138,.062,white)
  for(let i=1;i<frets.length;i++){
   const x=frets[i]*.01,h=.0795-(x-.26)*.014
   box(x,0,.145,.012,2*h,.014,chrome)
   if(!window.Axes?.marks?.has(i)&&![3,5,7,9,12,15,17,19,21].includes(i))continue
   const j=.5*(x+frets[i-1]*.01)
   if(i===12){for(let s of sides)disc(j,.035*s,.143,.017,.009,white,7);continue}
   if(glass||series===0)poly(j,0,.145,[[-.021,0],[0,.043],[.021,0],[0,-.043]],.008,light,.51)
   else if(series===1||series===3)star(j,0,.136,.032,light,4)
   else if(series===2||manga)rod([j-.015,-.044,.145],[j+.015,.044,.145],.008,.008,white,5)
   else if(series===4||series===5)box(j,0,.144,.031,.059,.012,light)
   else disc(j,0,.143,.018,.009,light,7)
  }
  const {pickups,controls,bridge}=hardware||{pickups:[-10,9,23],controls:[[3,-16],[14,-18]],bridge:-17}
  for(const x of pickups){
   const wide=pickups.length===2&&profile%2===0
   box(x*.01,0,.154,wide?.104:.072,.195,.042,metalwork)
   box(x*.01,0,.179,wide?.082:.05,.168,.016,rubber)
   for(let j=-1.5;j<2;j++)box(x*.01,j*(.0351-.000049*x),.189,wide?.052:.021,.016,.009,light,.72)
  }
  box(bridge*.01-.013,0,.164,.075,.182,.059,ink)
  box(bridge*.01-.013,0,.193,.065,.167,.013,metalwork)
  const tip=hardware?.head||[[162,8],[181,13],[194,12],[203,5],[202,-4],[196,-9],[187,-12],[163,-8]]
  const centre=hardware?.centre||[182,1]
  const inner=tip.map(([x,y])=>[(centre[0]+(x-centre[0])*.86)*.01,(centre[1]+(y-centre[1])*.81)*.01])
  const origin=centre.map(x=>x*.01)
  poly(0,0,.057,tip.map(([x,y])=>[x*.01,y*.01]),.146,edge,.63,origin)
  poly(0,0,.137,inner,.019,core,coat,origin)
  if(manga){
   rod([1.69,.012,.154],[2.018,.013,.154],.016,.006,light,6)
   for(let i of sides)for(let j=0;j<3;j++)
    rod([1.793+j*.061,.008,.157],[1.747+j*.062,.009+i*(.076-.013*j),.157],.012,.005,light,5)
  }else if(glass){
   star(1.925,0,.153,.069,edge,6);disc(1.925,0,.18,.033,.014,light,8,2)
  }else if(series===8){
   disc(1.937,0,.153,.059,.025,edge,12)
   disc(1.937,0,.172,.043,.019,ink,12)
   disc(1.937,0,.184,.028,.016,light,8,2)
  }else star(1.928,series===2||series===3?.049:.005,.147,.046,light,4)
  for(let i=0;i<4;i++){
   const s=i<2?-1:1,j=i-1.5
   const key=hardware?.keys[i]||{x:Math.abs(j)>1?173:185,y:5*s,edge:10*s}
   const x=.01*key.x,y=.01*key.y,v=.01*key.edge
   const h=.0041+i*.00038
   box(bridge*.01-.012,j*.036,.202,.05,.025,.014,chrome)
   rod([bridge*.01-.009,j*.036,.208],[1.64,j*.0264,.201],h,h,white,4,.5)
   rod([1.64,j*.0264,.201],[x,y,.17],h,h,chrome,4,.6)
   disc(x,y,.084,.016,.212,metalwork,7)
   disc(x,y,.181,.022,.014,metalwork,8)
   disc(x,y,-.034,.032,.055,chrome,7)
   rod([x,y,.042],[x,v+s*.046,.042],.011,.011,chrome,6)
   box(x,v+s*.055,.042,.061,.041,.041,series===4?edge:metalwork)
  }
  for(const [x,y] of controls){
   disc(x*.01,y*.01,.15,.037,.032,metalwork,9)
   disc(x*.01,y*.01,.169,.027,.019,ink,9)
   rod([x*.01,y*.01,.18],[x*.01+.009,y*.01+.024,.18],.006,.006,light,5)
  }
 })
 manga=false
 part('guitar')
 for(const i of sides){
  // Bone-local geometry. The shoulder, wrist, fret and pick are targets,
  // never independent spinning limbs attached to the chest.
  if((pogo||guest>=0)&&!jacket)continue
  const hand=[0,0,0]
  fixed=!!jacket
  rod([0,0,0],[0,0,.60],.163,.152,jacket?fabric:d)
  disc(0,0,.38,.17,.06,trim,10)
  if(jacket===2)for(let j=0;j<2;j++)disc(0,0,.254+.064*j,.17,.021,piping,10)
  if(jacket===5)for(let j=0;j<3;j++)ball(0,0,.17+.147*j,.193,.193,.144,fabric,9)
  if(jacket===7)for(let j=0;j<8;j++)rod([.156*sin(j*.785),.156*cos(j*.785),.14],[.154*sin(j*.785),.154*cos(j*.785),.52],.005,.005,piping,5)
  if(jacket===9)disc(0,0,.445,.169,.026,piping,9,2)
  if(jacket===10)for(let j=0;j<3;j++)disc(0,0,.236+.09*j,.179,.026,giltTrim,10,.87)
  part('upper'+i)
  if(guest>=0){fixed=false;continue}
  ball(0,0,0,.173,.153,.17,trim,11)
  rod([0,0,0],[0,0,.63],.156,.114,coat)
  disc(0,0,.49,.147,.064,ink,10)
  disc(0,0,.456,.152,.035,trim,10)
  part('lower'+i)
  fixed=false
  if(pogo)continue
  ball(...hand,.14,.162,.119,ink)
  for(let j=0;j<4;j++){
   const [x,y,z]=hand
   ball(x+(j-1.5)*.059,y+.028*j-.087,z+.074,.037,.102,.051,king?gold:b,8)
  }
  ball(hand[0]-.131*i,hand[1]+.046,hand[2]+.018,.07,.066,.079,b,9)
  if(i<0)poly(.04,-.061,-.051,[[-.047,.04],[.05,.042],[.015,-.12]],.04,c)
  part('hand'+i)
 }
 return {data:new Float32Array(points),end:sections,joints}
}
// Both palms are attached to the guitar in local coordinates. Project a
// pole toward the outside of the body, intersect the two spheres of reach
// and aim each bone at the neighbouring joint. This keeps the pick on
// the strings even after raising the neck during a sustained note.
function arm(frames,side,wrist,roll,guest,jacket){
 const sx=guest>=0?[.346,.53,.376,.497,.491,.491,.491][guest]:.565
 const shoulder=[side*sx,guest>=0?.17:.14,0],hand=point(wrist,0,0,0)
 const h=V(hand,shoulder),dist=hypot(...h),axis=unit(h)
 const perp=unit(cross(axis,[side*.59,-.91,.02]))
 const pole=cross(perp,axis)
 const along=(dist*dist+.60*.60-.63*.63)/(2*dist)
 const across=Math.sqrt(Math.max(0,.60*.60-along*along))
 const elbow=shoulder.map((v,i)=>v+axis[i]*along+pole[i]*across)
 function aim(a,b){
  const z=unit(V(b,a)),y=cross(z,perp)
  const matrix=[...perp,0,...y,0,...z,0,...a,1]
  if(!(guest>=0))return matrix
  const len=Math.hypot(...V(b,a)),upper=a===shoulder
  const width=upper&&jacket?(guest>=3?.92:.794):1
  return mul(matrix,size42(width,width,len/(upper?.60:.63)))
 }
 frames['upper'+side]=mul(frames.body,aim(shoulder,elbow))
 frames['lower'+side]=mul(frames.body,aim(elbow,hand))
 frames['hand'+side]=mul(frames.body,mul(wrist,R(0,0,roll)))
}
// The authored facial anchors and foot positions are in Blender grid units.
const cartFit=[
 // eyes, mouth, crown, width, stance, ankle lift, shoulders
 [20.9,14.85,30,1.24,7.9,1.3,.95],[21.4,14.93,31,1.18,6.8,-1,.86],
 [20.2,15.3,30,1.22,7.4,.6,.88],[21.2,14.8,29,1.2,8,2.5,.97],
 [21.9,15.6,30,1.15,9,-1.4,.86],[20.1,14.55,30.7,1.23,7,-.6,.92],
 [21.6,17,31.5,1.26,8.7,2.3,1.07],[21.7,15.4,29.8,1.14,9.3,-1.1,.86],
 [20.7,14.8,31.4,1.31,6,1.5,.9],[21.4,11.6,29,1.34,8.5,1.9,1.11]
]
function rig(id,t,angle,impact,state){
 const {q,sweep,lane,solo,pose,sustain,tap,still}=state
 const pulse=cos(q),step=sin(q*.5),drift=sin(q*.25),snap=sin(q-.31),wave=cos(q*.5)
 const amp=still?.22:1+.28*solo
 // Personality comes from the pose and the phase, even at the same BPM.
 let nod=.08*pulse,turn=.13*drift,lean=.036*step,twist=.061*wave
 let tilt=.037*snap,lift=.032*wave,dip=.018*pulse
 switch(id){
  case 0: // Jackal. Regal chin, raised neck and a double nod.
   nod+=.062*cos(q*2)-.11;turn+=.14*wave;lift+=.065+.08*impact;break
  case 1: // CRT. Antennas trail a spring-loaded left/right lock.
   tilt+=.087*Math.tanh(1.7*step);dip+=.034*snap;nod+=.04*sin(q*2);break
  case 2: // Diving suit. Heavy, slow breathing.
   nod=.09*wave;lean=.082*drift;turn=.28*sin(q*.25-.5);dip=.022*wave;lift=-.032+.056*step;break
  case 3: // Devil. Drive the horns ahead of each downstroke.
   nod+=.22*snap+.08*impact;lean+=.078*wave;lift+=.082*pulse;twist+=.11*step;break
  case 4: // Bee. Short bouncing phrases.
   dip+=.024*cos(q*2);tilt+=.06*step;turn+=.13*sin(q);lift+=.082*snap;break
  case 5: // Rabbit. Listen, rock back, then spring out of the accent.
   lean+=.066*step;tilt-=.11*wave;nod+=.09*snap;dip-=.036*snap;break
  case 6: // Disco ball. Counter-rotate shoulders and helmet.
   twist+=.21*step;turn-=.26*step;lean+=.091*wave;tilt-=.094*wave;lift+=.074*drift;break
  case 7: // Mecha. Mechanical stops punctuated by short visor sweeps.
   turn=.22*Math.tanh(3*drift);nod=.095*Math.tanh(3*pulse);lift=.135*impact;break
  case 8: // Wizard. Draw an arc with the headstock.
   tilt+=.102*step;lift+=.16*wave;lean-=.066*drift;turn+=.22*step;break
  case 9: // Fox. Watch the fretting hand then look at the audience.
   turn+=.24*wave+.13;tilt+=.09*sin(q*.5-.8);lean-=.071*wave;break
  case 10: // Dragon. Shoulders follow the downstroke of each wing.
   tilt+=.085*wave;dip+=.032*wave;nod+=.127*step;lift+=.111*snap;break
  case 11: // Phoenix. Open up and lift the guitar on the backbeat.
   nod+=.123*wave-.084;lift+=.091*(1-step);twist+=.103*drift;dip+=.037*snap;break
  case 42: // The courier bounds from foot to foot, gills trailing the beat.
   nod=.091*snap-.073*impact;turn=.18*sin(q*.5-.28);tilt=.104*wave
   lean=.075*step;dip=.045*pulse+.019*cos(q*2);lift=.056*wave+.136*impact;break
  case 43: // Under pressure the bell rolls slowly, then locks on an accent.
   nod=.054*wave+.069*impact;turn=.164*drift;tilt=.068*sin(q*.5-.45)
   lean=-.046*wave;twist=.116*step;dip=.029*step;lift=.088*drift+.076*sustain;break
 }
 if(state.guest===0){nod=.13*snap;turn=.22*drift;tilt=.12*step;lift=.09*wave;dip=.04*pulse}
 if(state.guest===1){lean=.084*step;turn=-.16*wave;nod=.098*pulse;lift=.027*snap}
 if(state.guest===2){lean=.074*snap;tilt=.06*wave;lift=.102*step;turn=.17*snap;dip=.04*wave}
 if(state.cast52!=null){
  const hop=Math.max(0,snap)**2
  switch(state.cast52){
   case 0: tilt=.09*Math.tanh(2.6*wave);turn=.19*step;dip=.05*hop;lift=.054*snap;break
   case 1: dip=.093*hop;tilt=.096*step;nod=.03*wave;turn=.09*drift;lean=.074*step;break
   case 2: lean=.154*step;twist=.11*wave;nod=.13*snap;turn=-.17*step;lift=.116*step;break
   case 3: tilt=.098*step;lean=.05*wave;dip=.059*hop;turn=.14*wave;break
   case 4: turn=.136*wave;nod=.085*step;tilt=.064*pulse;lift=.158*hop;break
   case 5: tilt=.096*drift;lean=.059*step;turn=.126*wave;lift=.15*sustain-.05*step;break
   case 6: nod=.213*snap;lean=.125*step;turn=.18*Math.tanh(2*wave);lift=.149*step;break
   case 7: turn=.14*Math.tanh(4*wave);nod=.09*Math.tanh(3.2*snap);dip=.043*hop;break
   case 8: tilt=.093*step;lean=.068*wave;turn=-.19*step;lift=.063*cos(2*q);break
   case 9: tilt=.117*wave;lean=-.069*wave;nod=.091*step;turn=.144*step;break
   default: tilt+=.031*sin(.5*q+state.cast52);turn+=.056*sin(q*.25-state.cast52);break
  }
 }
 if(state.cart!=null){
  const i=state.cart
  // Each character accents the same chart in a different way.
  const hop=Math.max(0,snap)**2
  turn=.109*sin(q*.25+i)+.053*lane
  switch(i){
   case 0: lean=.105*step;tilt=-.074*step;dip=.062*hop;lift=.092*wave;break
   case 1: lean=.08*drift;tilt=.105*wave;nod=.094*snap;lift=.061*step;break
   case 2: lean=.045*step;nod=.058*wave;turn+=.073*step;lift=.11*drift;break
   case 3: dip=.096*hop;lean=.071*wave;tilt=.064*snap;lift=.109*snap;break
   case 4: lean=-.095+.043*step;twist=.161*step;tilt=.072*wave;lift=.066*sin(q*2);break
   case 5: lean=.092*step;tilt=.064*wave;dip=.036*wave;turn*=.77;break
   case 6: lean=.082*Math.tanh(3*step);nod=.082*snap;lift=.106*Math.tanh(2*wave);break
   case 7: dip=.064*hop;tilt=-.094*step;lean=.074*snap;lift=.09*wave;break
   case 8: dip=.102*wave;lean=.074*drift;tilt=.086*step;lift=.11*drift;break
   case 9: dip=.068*hop;lean=-.046*step;nod=.11*wave;lift=.083*snap;break
  }
 }
 if(pose===1){
  lean=.118*step;twist=.154*wave;nod=.096*snap;tilt=-.10*step;lift=.102*wave;dip=.04*wave
 }else if(pose===2){
  lean=.082*step;nod=.271*snap+.10;lift=.108*pulse+.12*impact;dip=.042*pulse;turn*=.36
 }else if(pose===3){
  lean=-.041+.036*wave;lift=.192+.063*snap;turn=.28-.062*lane;nod=.115+.077*step;tilt*=.45
 }
 const event=state.event52
 if(event&&!still){
  // The singer turns towards the pit, nods into the first chord, then
  // answers the enemy on the same downstroke that damaged its health.
  const {entry,salute,miss,shake,cast,answer,finish,kind}=event
  tilt+=.16*salute-.085*cast-.101*shake
  lean+=.095*salute-.138*cast-.11*miss+.084*answer
  twist+=.085*shake-.16*cast+.19*answer
  nod+=.29*miss+.147*salute-.13*answer-.14*finish
  turn+=.29*shake+.175*answer-.132*cast
  dip-=.091*miss+.062*salute
  lift+=.157*salute-.149*miss-.108*cast+.12*answer
  // Walk in from stage left, facing the centre of the stage.
  angle+=1.23*entry
  if(kind===1){lean-=.16*finish;turn+=.20*finish;lift+=.245*finish}
  else if(kind===2){twist+=.225*finish;lift+=.146*finish;tilt+=.164*finish}
  else if(kind===3){lean+=.116*finish;lift+=.24*finish;turn-=.142*finish}
  else{lift+=.272*finish;lean-=.123*finish;tilt-=.105*finish}
 }
 if(state.slide&&!still){
  lean+=.123*state.slide;dip-=.047*Math.abs(state.slide)
  turn-=.14*state.slide;lift+=.071*Math.abs(state.slide)
 }
 // Keep the crown in frame. Increased power changes the accents rather
 // than the beat period. Held notes lean back into a soft vibrato.
 const [width,height,depth,brim,crown,sole,toe]=fit42[id]
 const world=state.guest>=0?mul(T(0,state.guest>=3?-.344:[-.103,-.195,-.276][state.guest],0),R(.06,angle,0)):mul(mul(T(0,id===42?-.178:0,0),R(id===42?.051:.118,angle,0)),size42(width,height,depth))
 const torso=mul(T(0,amp*dip-.019,0),pivot(0,-.29,0,amp*(.046*pulse-.067*sustain),amp*twist,amp*lean))
 const frames={base:world,body:mul(world,torso)}
 frames.head=mul(frames.body,pivot(0,.463,0,amp*(nod+.081*impact-.095*sustain),amp*turn,amp*tilt))
 if(state.edition===2)frames.halo47=mul(frames.body,pivot(0,.75,-.63,0,0,q*.084))
 const socketY=.97+hatSeat(id)
 const sway=amp*(.021*sin(q-.68)+impact*.022)
 // During the deepest headbang, tilt the bill back around its socket
 // to keep the eyes visible. The crown still follows the skull.
 const recoil=pose===2?Math.max(0,amp*(nod+.081*impact-.095*sustain)-.196)*.51:0
 frames.brim=mul(frames.head,hinge42(0,socketY,0,mul(R(.008*amp*wave-recoil,0,sway),size42(brim,crown,brim))))
 if(id===42){
  const flex=amp*(.217*wave+.131*sin(q-.6))
  frames.paddle=mul(world,pivot(0,-.416,-.161,-.067*amp*pulse,-flex,.136*amp*step))
  frames.paddleTip=mul(frames.paddle,pivot(-.409,-.53,-.595,0,.21*amp*sin(q*.5-.88),-.266*amp*sin(q*.5-.37)))
  frames.smile=frames.head
  if(state.cast52===18)frames.orbit52=mul(frames.head,pivot(0,1.55,0,.085*wave,t*.79,.09*step))
  frames.bag=mul(frames.body,pivot(.62,-.219,0,.123*amp*wave,0,.09*amp*snap))
  if(!state.hat)frames.brim=mul(frames.head,pivot(0,1.265,0,.011*amp*wave-recoil,0,.011*amp*step))
  const blink=(.07+.93*Math.min(1,Math.abs(Math.cos(t*.967-.27))*11))*(1-.8*(event?.miss||0))
  for(const i of [-1,1]){
   frames['pupil'+i]=mul(frames.head,hinge42(.502*i,1.052,.574,size42(1,blink,1)))
   for(let j=0;j<3;j++){
    const stroke=.10*sin(q-.27*j-i*.049)+(.097*impact+.053*sustain)*(1-j)
    frames['gill'+i+'_'+j]=mul(frames.head,pivot(i*(.739+.05*(j===1)),1.11-.168*j,-.028,
     0,i*amp*.134*sin(q*.5-.54*j),i*amp*stroke))
   }
  }
 }
 if(id===43){
  const aperture=.87+.18*impact+.128*sustain
  const lens=hinge42(0,.941,.86,mul(R(0,0,-.42*t-.08*step),size42(aperture,aperture,1)))
  frames.lamp=mul(frames.head,mul(T(.071*drift,.039*sin(q*.5),0),lens))
  frames.valve=mul(frames.head,pivot(0,.926,-.656,0,0,.631*t+.09*step))
 }
 for(const i of [-1,1]){
  const ankle=point(mul(T(i*.26,-.45,0),R(0,-.18*i,.23*i)),0,-1.15,0)
  const load=Math.max(0,sin(q*.5+i*PI*.5)),tap=amp*(.072+.04*solo+.036*impact)*load*load
  if(id===42)frames['shin'+i]=world
  frames['leg'+i]=world
  // Keep the heel planted. The toe taps on alternating beats.
  const foot=id===42&&state.shoes?mul(world,hinge42(i*.26,-.45,0,size42(.92,.597,.89))):world
  if(id===42&&state.shoes)frames['leg'+i]=foot
  if(id===42&&!state.shoes)ankle.splice(0,3,i*.41,-1.09,.09)
  frames['foot'+i]=mul(foot,hinge42(ankle[0],ankle[1]-.175,ankle[2]-.19,
   mul(R(-tap,0,0),size42(sole,1+.43*(sole-1),toe))))
 }
 if(id===8)frames.hat=mul(frames.head,pivot(0,1.22,0,.038*amp*snap,0,.082*amp*sin(q-.74)))
 if([0,3,8,9].includes(id))for(const i of [-1,1]){
  frames['cape'+i]=mul(frames.body,pivot(0,.22,-.25,amp*(.126+.105*sin(q*.5+i)+.111*impact),i*amp*.075*step,amp*.06*wave))
 }
 if([0,1,4,5,9].includes(id))for(const i of [-1,1]){
  const rabbit=id===5,tv=id===1,bee=id===4
  const flex=(rabbit?.202:tv||bee?.134:.088)*amp
  const follow=sin(q-.7+i*.46)+.69*impact+.21*sin(2*q)
  frames['ear'+i]=mul(frames.head,pivot(i*(tv?0:bee?.227:.366),tv?1.445:bee?1.423:1.315,tv||bee?0:-.017,flex*follow,0,flex*(step*.33+i*follow)))
 }
 if([4,7,10,11].includes(id))for(const i of [-1,1]){
  const birds=id>=10
  for(let j=0;j<(birds?3:2);j++){
   const flap=sin(q*(id===4?2:id===10?.5:1)-j*.26)
   const stretch=id===7?.16*impact+.06*pulse:id===4?.24*flap:.191*flap+.149*impact+.056*solo
   frames['wing'+i+'_'+j]=mul(frames.body,pivot(i*.4,.14-j*(birds?.114:.057),-.28,0,-i*amp*.17*flap,i*amp*stretch))
  }
 }
 // Authored eye, lip, wing, foot and tail anchors for the seven Blender performers.
 const h=state.guest,pet=h>=3
 if(h>=0){
  const bob=.084*impact+.031*solo
  if(state.cast52===5){
   // Cosmo floats with the sustain, including the lower body and custom boots.
   frames.body=mul(world,mul(T(0,.054*wave+.11*sustain,0),torso))
  }else if(h===4){
   // Nova glides in place and floats upward at the end of a sustained note.
   frames.body=mul(world,mul(T(0,.109*wave+.094*sustain,0),torso))
  }else if(h===5||h===6){
   const spring=(h===5?.095:.062)*Math.max(0,step)+bob
   frames.body=mul(world,mul(T(0,spring*.57,0),torso))
  }
  frames.head=mul(frames.body,mul(T(0,0,0),pivot(0,pet?.298:.521,0,
   amp*(nod+.087*impact-.099*sustain),amp*(turn+.043*lane),amp*tilt)))
  const cast=state.cast52,fit=cartFit[state.cart]||(cast!=null?Cast52.fit[cast]:null)
  if(cast===1)frames.head=mul(frames.head,hinge42(0,.34,0,size42(1+.071*snap,1-.086*snap,1+.033*snap)))
  if(cast===3)for(let j=0;j<3;j++)frames['pearl'+j]=mul(frames.head,T(0,.047*sin(q+j*2)+.044*impact,0))
  if(cast===8)for(let j=0;j<2;j++){
   const factor=.98+.044*sin(q+j*PI)+.059*impact+.038*solo
   frames['rays'+j]=mul(frames.head,hinge42(0,1,0,size42(factor,factor,1)))
  }
  const brimY=fit?fit[2]/21:pet?[1.401,1.355,1.414,1.591][h-3]:[1.48,1.431,1.373][h]
  const scale=fit?fit[3]:pet?[1.21,1.23,1.09,1.19][h-3]:[.922,.991,1.012][h]
  frames.brim=mul(frames.head,mul(T(0,brimY,0),mul(R(.015*wave-recoil,0,sway),mul(size42(scale,scale,scale),T(0,-socketY,0)))))
  const blink=state.still?1:(.1+.9*Math.min(1,Math.abs(cos(t*(.733+h*.026)+h*1.957))*17))*(1-.81*(event?.miss||0))
  const eyeY=fit?fit[0]/21:[1.086,1.051,.92,1.022,1.008,1.045,1.292][h]
  const mouth=fit?fit[1]/21:[.732,.67,.65,.791,.83,.841,.795][h]
  const cringe=event?.miss||0
  frames.smirk=mul(frames.head,hinge42(0,mouth,0,size42(1+.074*step-.174*cringe,(.81+.169*wave+.25*impact+.133*sustain)*(1-1.66*cringe),1)))
  frames.tail47=mul(frames.body,pivot(0,-.429,-.32,.092*wave,.21*step,.14*wave+.15*impact))
  frames.antenna=mul(frames.head,pivot(0,1.458,0,.166*step,0,.145*sin(q-.47)-.085*impact))
  for(const side of [-1,1]){
   frames['blink'+side]=mul(frames.head,hinge42(0,eyeY,0,size42(1,blink,1)))
   frames['fan'+side]=mul(frames.head,pivot(side*.497,1.148,0,.075*snap,.091*drift,side*(h===4?.253:.14)*sin(.71*q-.6)+side*impact*.167))
   frames['winglet'+side]=mul(frames.body,pivot(side*.37,.04,-.26,0,.53*side*sin(q*1.5),(.35*snap+.17*impact)*side))
   if(cast===0)frames['fan'+side]=mul(frames.head,pivot(0,1.64,0,.088*wave,0,.15*step+.066*impact*side))
   if(cast===9)frames['fan'+side]=mul(frames.head,pivot(.64*side,1.32,0,.17*wave,.16*step,.21*sin(q-.6*side)))
   const tap=Math.max(0,side*step)**2
   const adjust=h===4||cast===5?frames.body:world,baseY=pet?-.532:-.495
   const plant=mul(adjust,pivot(side*(pet?.32:.25),baseY,0,tap*(h===0?.191:.086),0,.028*wave))
   const leg=fit&&cast==null?mul(plant,hinge42(0,-.42,0,size42(1,1-fit[5]/10,1))):plant
   frames['stride'+side]=leg
   const x=side*(fit?fit[4]/21:pet?.411:[.351,.423,.311][h])
   const foot=mul(fit&&(cast==null||state.shoes)?mul(plant,T(0,fit[5]/21,0)):leg,pivot(x,pet?-.851:[-1.53,-1.273,-1.118][h],.026,-tap*.147-.045*impact,.119*side,0))
   if(state.shoes){
    const seat=mul(T(x,pet?-.821:[-1.516,-1.259,-1.104][h],0),mul(size42(fit?1.01:.845,fit?.94:.833,fit?1.08:.889),T(-side*.523,1.57,0)))
    frames['foot'+side]=mul(foot,seat)
    frames['leg'+side]=mul(leg,seat)
   }else frames['foot'+side]=foot
  }
  if(state.edition===2)frames.halo47=mul(frames.body,pivot(0,.75,-.63,0,0,q*.084))
  if(state.jacket){
   const x=fit?fit[6]:[.726,1.19,.871,.918,.918,.918,.919][h]
   frames.coat47=mul(frames.body,mul(T(0,pet?-.055:-.018,0),size42(x,pet?1.42:h===2?1.22:1.374,h===1?1.16:pet?.864:.688)))
  }
 }


 if(event?.entry&&!still){
  // Rotate the whole leg around the hip so a custom boot follows its shin.
  // supportShift still anchors the lower of the two soles on the stage.
  for(const side of [-1,1]){
   const forward=side*step
   const walk=mul(T(0,event.salute*.098*Math.max(0,side*wave),0),
    pivot(side*.31,-.37,0,-forward*.24*event.salute,0,forward*.27*event.salute))
   for(const bone of ['leg','stride','shin','foot']){
    const key=bone+side
    if(frames[key])frames[key]=mul(walk,frames[key])
   }
  }
 }
 let g=mul(T(0,.027*amp*snap,0),pivot(-.45,-.447,.709,0,-.023*amp*wave,amp*(lift+.108*sustain+.054*impact)))
 if(h>=0){
  const factor=cartFit[state.cart]?[.83,.77,.81,.77,.885,.79,.8,.86,.765,.85][state.cart]:pet?.806:.83
  const mount=mul(T(pet?-.365:-.37,pet?-.348:-.347,state.jacket?(h===1?.727:.641):h===1?.695:pet?.544:.421),mul(size42(factor,factor,factor),T(.45,.447,-.709)))
  g=mul(mount,g)
 }
 frames.guitar=mul(frames.body,g)
 const strings=mul(g,mul(T(-.45,-.447,.709),R(0,0,.492)))
 const vib=sustain*sin(t*36)
 const fret=1.147-lane*(pose===3?.162:.127)+.019*vib
 const path=sweep*(pose===2?.228:pose===1?.172:.199)
 arm(frames,1,mul(strings,T(fret,-.013+.018*vib,.251+.045*tap)),.077+.071*vib,h,state.jacket)
 // Lift the picking hand off the strings for the wind-up, then ease
 // it back. The two-bone solver continues to align elbow and wrist.
 const wrist=mul(strings,T(.014+.097*tap+.023*step,.038+path,.295-.038*impact))
 const toss=event?.cast||0
 if(toss){
  wrist[12]+=(-1.015-wrist[12])*toss
  wrist[13]+=(.39-wrist[13])*toss
  wrist[14]+=(.661-wrist[14])*toss
 }
 arm(frames,-1,wrist,-.53+.82*path+.77*toss,h,state.jacket)
 return frames
}
const VS=`attribute vec3 p,n,col;
attribute float gloss;
uniform mat4 model;
uniform float aspect, zoom, grin, floorShift;
varying vec3 N,C,P;
varying float k;
varying vec2 uv42;
void main(){
  vec3 pos=p;
  if(gloss< -3.5){
    float mouth=exp(-42.*(p.y-.726)*(p.y-.726))*smoothstep(.18,.395,p.z);
    pos.y+=mouth*(grin-1.)*(.106-.47*abs(p.x));
    pos.z+=mouth*(grin-1.)*.031;
  }
  if(gloss < -1.5 && gloss > -2.5){
   // Reproject the changing mouth on the same ellipsoid as the cheeks.
   float x=p.x/.899,y=(p.y-.956)/.691;
   float depth=p.z-.699*sqrt(max(.0,1.-x*x-y*y));
   pos.y=.862+(p.y-.862)*grin;
   y=(pos.y-.956)/.691;
   pos.z=depth+.699*sqrt(max(.0,1.-x*x-y*y));
  }
  vec4 v=model*vec4(pos,1.);
  float w=1.-v.z*.084;
  gl_Position=vec4(v.x*zoom/aspect,(v.y-.105)*zoom+floorShift*w,-.14*v.z,w);
  mat3 m=mat3(model);
  P=v.xyz; N=mat3(cross(m[1],m[2]),cross(m[2],m[0]),cross(m[0],m[1]))*n; C=col; k=gloss;
  vec2 xy=p.xy+vec2(.45,.447);
  vec2 neck=vec2(cos(.492),sin(.492));
  uv42=.5+vec2(dot(xy,neck),dot(xy,vec2(neck.y,-neck.x)))/1.28;
}`
const FS=`precision highp float;
varying vec3 N,C,P;
varying float k;
uniform float hit,gilt,edition,guest,cast52,clock47;
uniform vec4 tint;
uniform vec3 house47;
varying vec2 uv42;
uniform sampler2D lacquer;
void main(){
 vec3 n=normalize(N);
 vec3 eye=normalize(vec3(0.,0.,12.)-P);
 if(dot(n,eye)<0.)n=-n;
 vec3 light=normalize(vec3(-.52,.79,.61));
 bool dyed=k<3.;
 bool manga=(k>7.&&k<11.)||k>15.;
 float finish=k-(k>15.?16.:k>11.?12.:k>7.?8.:dyed?0.:4.);
 float key=max(0.,dot(n,light)),m=clamp(finish,0.,1.);
 vec3 r=reflect(-eye,n);
 float fres=pow(1.-max(0.,dot(eye,n)),3.);
 vec3 lit=C*(.58+.12*n.y+key*.49);
 float spec=pow(max(0.,dot(r,light)),18.);
 float band=smoothstep(.33,.39,r.y)*.39+smoothstep(.54,.56,r.y)*.39+.43;
 float strip=smoothstep(.69,.74,r.x)-smoothstep(.86,.88,r.x);
 float line=1.-smoothstep(.02,.13,abs(r.y-r.x*.39+.34));
 vec3 env=C*(band+.24*key+.17*sin(17.*r.y)+strip*.55)+vec3(1.,.88,.64)*line*.67;
 vec3 rgb=mix(lit,env,m*.82)+spec*(.28+.62*m)+vec3(.44,.78,1.)*fres*.45;
 rgb+=vec3(1.,.81,.5)*pow(max(0.,dot(n,normalize(vec3(.47,.7,-.42)))),3.)*.45;
 if(k<-.5){
  // A warm diffuse bounce and broad edge light for the soft mascot skin.
  float wrap=smoothstep(-.64,1.,dot(n,light));
  rgb=C*(vec3(.824,.67,.73)+vec3(.32,.395,.337)*wrap)+vec3(1.,.85,.73)*(.104*spec+.163*fres);
  if(k< -1.5)rgb=C*(.872+.168*wrap);
  if(k< -2.5)rgb+=vec3(.078,.101,.16)*fres+vec3(.35)*spec;
 }
 if(dyed && tint.a>.5){
  float value=max(C.r,max(C.g,C.b));
  float sat=value-min(C.r,min(C.g,C.b));
  float loud=smoothstep(.04,.23,sat);
  vec3 enamel=mix(vec3(value),tint.rgb*(.082+value),.16+.84*loud);
  if(tint.a>1.5)enamel=vec3(dot(C,vec3(.3,.59,.11)));
  rgb=enamel*mix(.49+.13*n.y+key*.64,band+.19*key,m*.72);
  rgb+=vec3(.84,.94,1.)*(spec*.71+fres*.39+line*.59*m+strip*.26*m);
 }
 if(dyed && gilt>.5 && finish<=1.5 && max(max(C.r,C.g),C.b)>.22){
  vec3 alloy=vec3(1.,.60,.088);
  float f=.65+.45*max(max(C.r,C.g),C.b);
  rgb=alloy*(band*.85+.36*key+.15*sin(13.*r.y)+strip*.5)*f+vec3(1.,.88,.62)*(line*.81+spec*.79+fres*.44);
 }
 if(finish>1.5)rgb=(dyed && tint.a>.5?mix(tint.rgb,vec3(1.),.20):C)*(1.13+hit*.6)+vec3(.066);
 if(k>11.){
  vec4 art=texture2D(lacquer,uv42);
  vec3 enamel=art.rgb*(.88+.18*key);
  if(!manga)enamel+=art.rgb*(hit*.34+fres*.3)+vec3(.22,.17,.12)*line;
  rgb=mix(rgb,enamel,art.a);
 }
 if(manga)rgb=vec3(dot(rgb,vec3(.299,.587,.114)));
 if(dyed && gilt<.5 && edition>.5){
  float lum=dot(C,vec3(.299,.587,.114));
  float peak=max(C.r,max(C.g,C.b));
  if(edition<1.5){
   vec3 bone=mix(vec3(.09,.85,.71),vec3(1.,.966,.79),smoothstep(.45,.8,lum));
   if(finish<1.5)rgb=mix(vec3(.045,.024,.11),bone,smoothstep(.67,.76,lum))*(.66+.43*key)+vec3(.09,.72,.63)*(fres*.53+hit*.087);
  }else if(edition<2.5){
   if(peak>.205&&finish<1.5)rgb=vec3(1.,.565,.052)*(band*.92+.35*key+.15*sin(13.*r.y)+strip*.5)*(.67+.5*peak)+vec3(1.,.88,.62)*(line*.76+spec*.85+fres*.45);
  }else if(edition<3.5){
   vec3 candy=mix(C,C.gbr,.23);
   rgb=mix(vec3(.092,.035,.17),candy*(.68+.49*step(.31,key))+.072,smoothstep(.12,.18,abs(dot(eye,n))));
   if(spec>.74)rgb+=.26;
  }else if(edition<4.5){
   float banding=mod(floor(gl_FragCoord.y),4.)<1.?.77:1.;
   rgb=banding*floor(5.*mix(rgb,vec3(lum*.7,lum*.21,lum*1.37)+vec3(.07,.0,.18),.42)+.55)/5.+vec3(.04,.6,1.)*fres;
  }else if(edition<5.5){
   vec2 uv=gl_FragCoord.xy/5.5;
   float dots=step(.35,length(fract(uv)-.5));
   rgb=C*(.44+.57*step(.37,key)+.21*step(.84,key))+.035;
   if(key<.38)rgb*=.6+.42*dots;
   if(dot(n,eye)<.21)rgb=vec3(.047,.022,.086);
  }
 }

 if(dyed&&gilt<.5&&edition<.5&&guest>=0.&&tint.a<.5&&finish<1.5){
   float diffuse=smoothstep(-.82,1.,dot(n,light));
   float velvet=pow(max(0.,dot(reflect(-eye,n),light)),7.);
   float rim=pow(max(0.,dot(n,normalize(vec3(.71,.53,-.47)))),3.);
   vec3 peach=vec3(.789,.594,.559),violet=vec3(.63,.55,.71);
   float warm=smoothstep(.15,.9,C.r-C.b);
   vec3 fill=mix(violet,peach,warm);
   vec3 keyLight=mix(fill,vec3(1.102,1.055,1.02),diffuse);
   vec3 bounce=vec3(.073,.041,.046)*(1.-smoothstep(-.86,.4,n.y));
   vec3 edge=(.113*rim+.062*fres)*vec3(1.,.93,.84);
   vec3 plush=C*(keyLight+bounce)+edge+vec3(1.,.96,.86)*(.083*velvet+.031*spec+.018*hit);
   if(guest>2.5)plush+=.068*spec+.041*rim;
   rgb=mix(plush,rgb,smoothstep(.38,.9,finish));
 }
 if(dyed&&gilt<.5&&edition>5.5){
  float value=max(C.r,max(C.g,C.b)),soft=smoothstep(.16,.54,value);
  float hue=clock47*.121+P.y*.141+dot(n,eye)*.35;
  vec3 silk=.65+.35*cos(6.283185*(hue+vec3(.28,.04,.89)));
  vec3 coated;
  if(edition<6.5){
   // Pearl interference follows the viewing angle, not the screen.
   coated=mix(C*.82,silk,.53+.38*fres)*(.76+.42*key)+vec3(1.,.91,.86)*(.39*fres+.58*spec+.105*hit);
  }else if(edition<7.5){
   float sweep=smoothstep(.79,1.,sin(r.x*4.+r.y*9.+clock47*1.38));
   coated=mix(vec3(.71,.87,1.),C,.24)*(band+.32*key+strip*.49+.14*sin(16.*r.y))+
    mix(vec3(.34,.93,1.),vec3(1.,.24,.65),smoothstep(-.4,.4,r.y))*(.47*sweep+fres+.33*hit)+.59*spec;
  }else{
   float guide=fract(.32*P.y-.108*clock47+P.x*.114);
   float sparks=pow(.5+.5*sin(29.*P.y-6.*clock47+6.*P.x),19.);
   float contour=pow(max(0.,1.-dot(eye,n)),1.96);
   vec3 glow=mix(vec3(.08,1.,.98),vec3(.97,.17,.95),.5+.5*sin(P.y*4.+clock47*.82));
   coated=C*(.23+key*.25)+glow*(1.74*contour+.33*sparks+.41*smoothstep(.9,1.,guide)+.39*hit);
  }
  rgb=mix(rgb,coated,soft);
 }

 // Face B materials. Personal dyes, gilding and accessories stay independent.
 if(cast52>-.5 && dyed && tint.a<.5 && gilt<.5 && finish<1.5){
  float edge=1.-max(0.,dot(n,eye));
  float shade=.67+.41*key;
  float lum=dot(C,vec3(.26,.58,.16));
  float grain=fract(sin(dot(floor(P.xy*290.),vec2(12.9898,78.233)))*43758.5453);
  if(abs(cast52-1.)<.5 && C.r>.91 && C.b>.76){
   rgb+=vec3(.088,.055,.062)*(.35+edge)+vec3(.89,.71,.97)*smoothstep(.61,.94,edge)*.28;
  }else if(abs(cast52-3.)<.5&&C.r>.95){
   rgb+=.16*smoothstep(.4,.83,edge)+.21*line+.12*spec;
  }else if(abs(cast52-4.)<.5&&lum>.16){
   rgb*=.921+.1*grain+.049*sin(P.y*260.)*sin(237.*P.x);
  }else if(abs(cast52-5.)<.5&&C.b>.31&&C.r<.14){
   float glint=pow(.5+.5*cos(P.x*91.+P.y*67.+.69*clock47),24.)*pow(.5+.5*sin(P.y*88.-P.x*61.),26.);
   rgb+=vec3(.19,.08,.38)*(.53+.45*sin(P.y*9.+P.x*2.+clock47))+glint*.86;
  }
  if(cast52>9.5){
   // Accentuate the original coral body while keeping the eyes and courier gear readable.
   float coral=smoothstep(.035,.23,C.r-C.g)*smoothstep(.17,.50,C.b)*smoothstep(.14,.41,lum);
   vec3 suit=rgb;
   if(cast52<10.5){
    suit=vec3(.12,.81,.85)*shade+vec3(.34,.12,.09)*(edge+.35*line);
   }else if(cast52<11.5){
    suit=mix(vec3(.46,.19,.76),vec3(.99,.51,.62),.48+P.y*.3)*shade+.065*fres;
   }else if(cast52<12.5){
    suit=vec3(.32,.26,.59)*(band+.15*key)+vec3(.28,.99,.97)*(fres+spec*.85)+.34*strip;
   }else if(cast52<13.5){
    float wash=.5+.14*sin(P.y*8.-P.x*5.)+.16*sin(P.x*7.+P.z*3.)+.19*grain;
    suit=mix(vec3(.41,.89,.94),vec3(1.,.54,.77),wash)*(.85+.25*key);
    rgb=mix(rgb,vec3(.98,.97,.87),grain*.105);
   }else if(cast52<14.5){
    vec3 facets=normalize(floor(n*5.+.5));
    suit=mix(vec3(.15,.62,.97),vec3(.77,.42,1.),.5+.46*facets.x)*(.87+.36*facets.y)+vec3(.58,.92,1.)*(.58*fres+.68*spec+.25*line);
   }else if(cast52<15.5){
    suit=vec3(.12,.085,.22)*shade+vec3(.24,1.,.79)*(.79*fres+.21*hit+.16*line);
    if(C.r<.27&&P.y>.48)rgb+=vec3(.18,.73,.62);
   }else if(cast52<16.5){
    suit=vec3(.94,.61,.39)*(.74+.31*key+.12*grain)+vec3(.97,.81,.61)*.32*fres;
   }else if(cast52<17.5){
    suit=mix(vec3(.14,.63,.41),vec3(.77,.93,.48),.56+.39*sin(P.y*2.2+P.x*1.1))*shade;
   }else{
    float swirl=.5+.5*sin(5.*P.y+P.x*3.2+sin(3.2*P.x+P.y*5.)+.4*clock47);
    float spark=pow(.5+.5*cos(P.x*88.+P.y*43.),20.)*pow(.5+.5*sin(P.y*97.-P.x*56.),22.);
    suit=mix(vec3(.17,.18,.58),vec3(.81,.29,.91),swirl)*shade+vec3(.42,1.,1.)*(fres+.12*line)+spark*(.73+.22*sin(clock47*4.+P.x*7.));
   }
   rgb=mix(rgb,suit,coral);
  }
 }
 rgb+=house47*(.23*fres+.27*pow(max(0.,dot(n,normalize(vec3(.69,.36,-.64)))),3.)+.065*key+.021*hit);
 if(guest>7.5&&dyed&&gilt<.5&&tint.a<.5){
  float plane=dot(n,light);
  float shade=guest>8.5&&guest<9.5?(plane<.08?.69:1.):(plane<-.24?.46:plane<.24?.75:plane<.83?1.:1.12);
  rgb=clamp(C*shade+vec3(.023,.015,.069)*(1.-shade)+.043*hit,0.,1.);
  rgb=mix(rgb,vec3(.09,.036,.19),1.-step(.154,dot(n,eye)));
  rgb=floor(rgb*31.+.5)/31.;
 }
 // Retain the pixel portraits' ink and eye highlights under the gold finish.
 if(guest>7.5 && dyed && gilt>.5){
  float lum=dot(C,vec3(.27,.62,.11));
  float value=clamp(lum*.74+.18+.18*dot(n,light),0.,1.);
  vec3 metal=mix(vec3(.45,.14,.02),vec3(1.,.65,.06),smoothstep(.21,.71,value));
  metal=mix(metal,vec3(1.,.96,.61),smoothstep(.66,.93,value));
  if(lum<.18)metal=vec3(.12,.054,.115);
  else if(lum<.31)metal*=.58;
  else if(lum>.91)metal=mix(metal,vec3(1.,.99,.8),.67);
  if(lum>.4 && abs(r.y-.51)<.067)metal=mix(metal,vec3(1.,.96,.7),.45);
  rgb=metal;
 }
 // The handheld palette applies to the instrument and equipped items too.
 if(guest>9.5&&gilt<.5&&tint.a<.5){
  float v=dot(rgb,vec3(.24,.64,.12));
  rgb=v<.21?vec3(.062,.148,.17):v<.43?vec3(.159,.323,.257):v<.64?vec3(.365,.579,.29):v<.81?vec3(.666,.841,.36):vec3(.909,1.,.684);
 }
 gl_FragColor=vec4(rgb,guest>7.5?.51+.167*P.z:1.);
}`
let gl,program,view,live,delta=0,active=false,last=0,raf=0,tick=-1e4,missing=false,move=null
let fret=0,tapping=false,upstroke=1,attributes,uniforms,recent=null,blank
const tints=[[0,0,0,0],[.046,.76,1,1],[.664,.229,1,1],[1,.075,.151,1],[.07,.885,.423,1],[1,1,1,2]]
let meshes=new Map()
const thumbs=new Map()
function lacquer(axe){
 const tex=gl.createTexture()
 gl.bindTexture(gl.TEXTURE_2D,tex)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
 if(axe){
  const plate=document.createElement('canvas')
  plate.width=plate.height=256
  const pen=plate.getContext('2d')
  pen.setTransform(200,0,0,200,128,128)
  window.Axes.face(pen,axe-1)
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,plate)
  // Power-of-two texture. Mips keep halftones readable on the concert HUD.
  gl.generateMipmap(gl.TEXTURE_2D)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
 }else{
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4))
 }
 return tex
}
function boot(){
 if(gl)return true
 if(missing)return false
 view=document.createElement('canvas')
 gl=view.getContext('webgl',{alpha:true,depth:true,antialias:true,premultipliedAlpha:true,preserveDrawingBuffer:true})
 if(!gl){missing=true;return false}
 link47()
 view.addEventListener('webglcontextlost',e=>{e.preventDefault();meshes.clear()})
 view.addEventListener('webglcontextrestored',()=>{gl=null;attach()})
 return true
}
function link47(){
 program=gl.createProgram()
 for(const [type,src] of [[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,FS]]){
  const sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh)
  if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh))
  gl.attachShader(program,sh)
 }
 gl.linkProgram(program)
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
 gl.useProgram(program);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL)
 blank=lacquer(0)
 attributes=['p','n','col','gloss'].map(name=>gl.getAttribLocation(program,name))
 attributes.forEach(loc=>gl.enableVertexAttribArray(loc))
 uniforms=Object.fromEntries(['model','aspect','zoom','grin','floorShift','hit','gilt','tint','edition','guest','cast52','clock47','house47'].map(name=>[name,gl.getUniformLocation(program,name)]))
}
// The main stage owns a depth buffer. The showroom and stage share rig
// calculations, but keep separate GPU resources for their two GL contexts.
let pose47=null,shared47=null,slot47=null
function saveGL47(){return {gl,program,view,attributes,uniforms,recent,blank,meshes}}
function useGL47(s){({gl,program,view,attributes,uniforms,recent,blank,meshes}=s)}
function onStage47(device,box,color,live52){
 if(!pose47||!live?.isConnected||!live.closest('#concert47,.sample47'))return false
 const save=saveGL47()
 try{
  slot47=box
  if(!shared47||shared47.gl!==device){
   gl=device;meshes=new Map();recent=null
   view={width:box[2],height:box[3]}
   link47()
   shared47=saveGL47()
  }else useGL47(shared47)
  view.width=box[2];view.height=box[3]
  gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL)
  gl.useProgram(program)
  for(const a of attributes)gl.enableVertexAttribArray(a)
  gl.uniform3fv(uniforms.house47,color)
  const {id,time,angle,motion,impact,gilt}=pose47
  const active=live52?{...motion,slide:live52.slide||0,solo:Math.max(motion.solo||0,live52.power||0),pose:live52.power>.6?3:motion.pose}:motion
  paint(id,time,angle+(live52?.angle||0),active,impact,motion.ground&&Encore.table[id]?.cart==null?.38:.402,gilt)
  shared47.recent=recent
  return true
 }finally{
  if(gl===device&&shared47)for(const a of attributes)gl.disableVertexAttribArray(a)
  slot47=null
  useGL47(save)
 }
}
function resetGL47(){shared47=null}

// Render the pose at native sprite resolution. Alpha stores camera depth until
// the ink pass, so the moving wrists and guitar get an internal contour.
const pxCache=new WeakMap()
function spriteTarget(input){
 const variant=Encore.table[input]
 if(variant?.cart==null)return null
 let o=pxCache.get(gl)
 if(!o||!gl.isProgram(o.prog)){
  const prog=gl.createProgram()
  for(const [type,src] of [[gl.VERTEX_SHADER,'attribute vec2 pt;varying vec2 uv;void main(){uv=pt*.5+.5;gl_Position=vec4(pt,0.,1.);}'],
   [gl.FRAGMENT_SHADER,`precision highp float;
    varying vec2 uv; uniform sampler2D art; uniform vec2 stepPx;
    void main(){
     vec4 c=texture2D(art,uv);
     vec2 x=vec2(stepPx.x,0.),y=vec2(0.,stepPx.y);
     vec4 a=texture2D(art,uv+x),b=texture2D(art,uv-x),d=texture2D(art,uv+y),e=texture2D(art,uv-y);
     float nearZ=max(max(a.a,b.a),max(d.a,e.a));
     vec3 ink=vec3(.085,.048,.185);
     if(c.a<.05){if(nearZ<.05)discard;gl_FragColor=vec4(ink,1.);return;}
     vec3 col=c.rgb;
     if(nearZ>c.a+.069)col=mix(col,ink,.62);
     else if(min(a.a,e.a)<.05)col=mix(col,ink,.38);
     gl_FragColor=vec4(col,1.);
    }`]]){
   const shader=gl.createShader(type);gl.shaderSource(shader,src);gl.compileShader(shader)
   if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader))
   gl.attachShader(prog,shader);gl.deleteShader(shader)
  }
  gl.linkProgram(prog)
  if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog))
  o={prog,fb:gl.createFramebuffer(),z:gl.createRenderbuffer(),tex:gl.createTexture(),quad:gl.createBuffer(),pt:gl.getAttribLocation(prog,'pt'),step:gl.getUniformLocation(prog,'stepPx')}
  gl.bindBuffer(gl.ARRAY_BUFFER,o.quad)
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW)
  gl.bindTexture(gl.TEXTURE_2D,o.tex)
  for(const e of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,e,gl.NEAREST)
  for(const e of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,e,gl.CLAMP_TO_EDGE)
  pxCache.set(gl,o)
 }
 const h=variant.look===1?94:variant.look===2?127:156,w=Math.round(h*view.width/view.height)
 gl.bindFramebuffer(gl.FRAMEBUFFER,o.fb)
 if(o.w!==w||o.h!==h){
  gl.bindTexture(gl.TEXTURE_2D,o.tex)
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null)
  gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,o.tex,0)
  gl.bindRenderbuffer(gl.RENDERBUFFER,o.z)
  gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,w,h)
  gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,o.z)
  if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Cartouche framebuffer')
  o.w=w;o.h=h
 }
 gl.disable(gl.BLEND);gl.clearColor(0,0,0,0)
 gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
 return o
}
function finishSprite(o){
 gl.bindFramebuffer(gl.FRAMEBUFFER,null)
 if(slot47){gl.viewport(...slot47);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA)}
 else{gl.viewport(0,0,view.width,view.height);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)}
 gl.disable(gl.DEPTH_TEST);gl.useProgram(o.prog)
 gl.bindTexture(gl.TEXTURE_2D,o.tex);gl.bindBuffer(gl.ARRAY_BUFFER,o.quad)
 gl.enableVertexAttribArray(o.pt);gl.vertexAttribPointer(o.pt,2,gl.FLOAT,false,0,0)
 gl.uniform2f(o.step,1/o.w,1/o.h);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)
 gl.disableVertexAttribArray(o.pt);gl.useProgram(program)
 for(const attr of attributes)gl.enableVertexAttribArray(attr)
 gl.enable(gl.DEPTH_TEST)
}

// A low shoe and a platform boot do not share a pivot. Keep the support
// vertices of the actual shoes in local bone space, then project their
// lowest point with the same model and perspective used by the vertex shader.
function solePoints(geom){
 const groups=[]
 for(let i=0;i<geom.joints.length;i++){
  const joint=geom.joints[i]
  if(!/^foot/.test(joint))continue
  const a=geom.data,v=new Set(),xyz=[]
  for(let n=(geom.end[i-1]||0)*10;n<geom.end[i]*10;n+=10){
   const key=(Math.round(a[n]*128)*1024+Math.round(a[n+1]*128))*1024+Math.round(a[n+2]*128)
   if(v.has(key))continue
   v.add(key);xyz.push(a[n],a[n+1],a[n+2])
  }
  groups.push([joint,new Float32Array(xyz)])
 }
 return groups
}
function supportShift(groups,frames,scale){
 let floor=Infinity
 for(const [key,xyz] of groups){
  const m=frames[key]
  if(!m)continue
  for(let k=0;k<xyz.length;k+=3){
   const x=xyz[k],y=xyz[k+1],z=xyz[k+2]
   const py=m[1]*x+m[5]*y+m[9]*z+m[13]
   const pz=m[2]*x+m[6]*y+m[10]*z+m[14]
   floor=Math.min(floor,(py-.105)/(1-.084*pz))
  }
 }
 return isFinite(floor)?-.72-floor*scale:0
}
function paint(id,t,angle,state,impact,zoom=.437,gilt=false){
 const input=id,variant=Encore.table[input]
 id=Encore.model(input)
 const key=input+'|'+meshKey(id,state)
 state.cart=variant?.cart;state.cast52=variant?.cast;state.edition=variant?.style||0;state.guest=variant?.head??-1
 gl.uniform1f(uniforms.edition,state.edition)
 gl.uniform1f(uniforms.cast52,state.cast52??-1)
 gl.uniform1f(uniforms.clock47,t)
 gl.uniform1f(uniforms.guest,state.cart!=null?8+(variant.look===1?1:variant.look===2?2:0):state.guest)
 let entry=meshes.get(key)
 if(!entry){
  const geom=sculpt(input,state.body,state),buf=gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,geom.data,gl.STATIC_DRAW)
  const axe=(!state.axe&&!state.body&&variant?.axe)||equippedAxe(id,state)
  const tex=axe>0&&window.Axes?.face&&typeof document!=='undefined'?lacquer(axe):null
  let top=0
  for(let i=1;i<geom.data.length;i+=10)top=Math.max(top,geom.data[i])
  const frameScale=state.guest>=0?Math.min(1.083,(state.guest>=3?2.389:2.292)/top):Math.min(id===43?.963:1,2.04/(top*fit42[id][1]))
  entry={buf,tex,frameScale,soles:solePoints(geom),end:geom.end,joints:geom.joints,bytes:geom.data.byteLength+(tex?349524:0)};meshes.set(key,entry)
  let size=0
  for(const e of meshes.values())size+=e.bytes
  while(meshes.size>1&&(meshes.size>16||size>24*1024*1024)){
   const old=meshes.keys().next().value
   size-=meshes.get(old).bytes
   if(meshes.get(old).tex)gl.deleteTexture(meshes.get(old).tex)
   gl.deleteBuffer(meshes.get(old).buf);meshes.delete(old)
  }
 }else{
  if(entry!==recent){
   meshes.delete(key);meshes.set(key,entry)
  }
  gl.bindBuffer(gl.ARRAY_BUFFER,entry.buf)
 }
 recent=entry
 const sprite=spriteTarget(input)
 gl.bindBuffer(gl.ARRAY_BUFFER,entry.buf)
 gl.bindTexture(gl.TEXTURE_2D,entry.tex||blank)
 if(sprite){ /* already cleared */ }else if(slot47){
  gl.viewport(...slot47);gl.clear(gl.DEPTH_BUFFER_BIT)
 }else{
  gl.viewport(0,0,view.width,view.height)
  gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
 }
 attributes.forEach((v,i)=>gl.vertexAttribPointer(v,i===3?1:3,gl.FLOAT,false,40,12*i))
 gl.uniform1f(uniforms.aspect,view.width/view.height);gl.uniform1f(uniforms.zoom,zoom*entry.frameScale)
 if(id===42||state.guest>=0)gl.uniform1f(uniforms.grin,(.862+.121*sin(state.q*.5)**2+.152*impact+.058*(state.sustain||0))*(1-.69*(state.event52?.miss||0)))
 gl.uniform1f(uniforms.hit,impact);gl.uniform1f(uniforms.gilt,+gilt)
 gl.uniform4fv(uniforms.tint,tints[state.tint]||tints[0])
 const frames=rig(id,t,angle,impact,state)
 gl.uniform1f(uniforms.floorShift,state.ground? supportShift(entry.soles,frames,zoom*entry.frameScale):0)
 let start=0
 for(let i=0;i<entry.end.length;i++){
  gl.uniformMatrix4fv(uniforms.model,false,frames[entry.joints[i]])
  gl.drawArrays(gl.TRIANGLES,start,entry.end[i]-start);start=entry.end[i]
 }
 if(sprite)finishSprite(sprite)
}
// All 3-D thumbnails are drawn from the actual costume mesh. The large canvas
// is moved, not duplicated, when the user changes views.
function thumbnail(id,suit=null,width=244){
 width=Math.min(640,Math.max(128,width|0))
 const key=JSON.stringify([id,suit?.gear,!!suit?.gilt,width])
 if(thumbs.has(key))return thumbs.get(key)
 if(!boot())return ''
 const a=view.width,b=view.height
 view.width=width;view.height=Math.round(width*308/244)
 paint(id,.3,-.25,{q:.6,sweep:0,lane:0,solo:0,pose:0,sustain:0,tap:0,still:true,...suit?.gear},0,.433,!!suit?.gilt)
 const src=view.toDataURL()
 view.width=a;view.height=b;thumbs.set(key,src)
 if(thumbs.size>32)thumbs.delete(thumbs.keys().next().value)
 return src
}
function stop(){
 pose47=null
 cancelAnimationFrame(raf);raf=0;live=null;move=null;active=false
 if(view?.parentNode)view.remove()
}
function spin(v){delta+=v}
function hit(note){
 if(!active)return
 tick=performance.now()
 tapping=!!note?.tap
 const lanes=note?.lanes
 const center=lanes?.length?lanes.reduce((s,x)=>s+x,0)/lanes.length:(note?.l??2)
 fret=Math.max(-2,Math.min(2,center-2))
 if(!tapping)upstroke*=-1
}
function attach(){
 stop()
 live=document.querySelector('#ui [data-model41],#hud:not([hidden]) [data-model41]')
 if(!live)return
 if(!boot()){
  live.innerHTML='<p class="gpu41">WebGL indisponible sur cette machine.</p>'
  return
 }
 const id=+live.dataset.model41
 delta=0;last=0;active=true;tick=-1e4;fret=0;tapping=false;upstroke=1
 const concert=!!live.closest('#battle,.sample47'),desk=!!live.closest('.preview41,.inspect41')
 view.className='sculpt41'
 live.appendChild(view)
 const width=concert?496:desk?840:720
 view.width=width;view.height=width*1.22
 if(desk){
  live.onpointerdown=e=>{move=e.clientX;live.setPointerCapture(e.pointerId)}
  live.onpointermove=e=>{if(move!=null){spin((e.clientX-move)*.016);move=e.clientX}}
  live.onpointerup=live.onpointercancel=()=>{move=null}
 }
 const motion={lane:0,sweep:0,sustain:0,tap:0,solo:0,ground:!!live.closest('.cvDoll')||concert}
 const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches
 const tempo=({42:121,43:82,46:124,47:85,48:142})[id]||[96,127,84,142,135,128,117,110,91,106,120,114][Encore.model(id)]||114
 let yaw=0,less=0
 function step(ms){
  if(!live?.isConnected){stop();return}
  raf=requestAnimationFrame(step)
  const playing=concert&&page==='game'&&session
  const quiet=reduced||playing&&session.fx===0
  const elapsed=ms-last
  if(last&&(elapsed<(quiet?32:playing&&less>0?29:14)||page==='pause'||document.hidden&&!desk&&!concert))return
  const dt=last?Math.max(0,Math.min(elapsed,80)):.1
  last=ms
  // Yield alternate frames briefly on a loaded Mac rather than competing
  // with the highway or modifying the tempo of the animation.
  if(playing){if(dt>42)less=22;else if(less>0)less--}
  const time=playing?songNow(session,ms):ms*.001
  const offset=playing&&session.pulse?session.pulse(time)[0]:0
  const bpm=playing?(session.song.bpm||120):tempo
  const q=TAU*(time-offset)*bpm/60
  const age=Math.max(0,ms-tick)
  const impact=playing?Math.exp(-age/111):.16+.48*Math.pow(.5+.5*cos(q),4)
  motion.q=q;motion.still=quiet
  motion.event52=playing?Cast52.moment(session,time,quiet):null
  motion.pose=Number(live.dataset.pose)||0
  motion.body=Math.min(4,Math.max(0,live.dataset.body|0))
  motion.axe=Math.min(window.Axes?.list?.length||0,Math.max(0,live.dataset.axe|0))
  motion.shoes=Math.min(Shoes42.items.length+10,Math.max(0,live.dataset.shoes|0))
  motion.hat=Math.min(Hats42.items.length+10,Math.max(0,live.dataset.hat|0))
  motion.jacket=Math.min(Jackets42.items.length+10,Math.max(0,live.dataset.jacket|0))
  motion.tint=live.dataset.tint|0
  const slide=motion.pose===3
  const target=playing?fret:(slide?1.9:1.28)*sin(q*(slide?.75:.25))
  motion.lane+=(target-motion.lane)*(1-Math.exp(-dt/(slide?22:29)))
  const held=playing?(session.sustain?1:0):Math.pow(.5+.5*cos(q*.25),15)
  motion.sustain+=(held-motion.sustain)*(1-Math.exp(-dt/124))
  motion.solo+=((playing?Math.min(1,session.combo/85):.18)-motion.solo)*(1-Math.exp(-dt/350))
  motion.tap=playing&&tapping?Math.exp(-age/92):0
  // A hammer-on changes frets with a resting pick. A strike sweeps across
  // the strings in alternating directions and decays at the wrist.
  const stroke=playing?(tapping?0:upstroke*Math.exp(-age/107)*1.65):
   sin(q*(slide?2:1))*(.89-.79*motion.sustain)
  motion.sweep+=(stroke-motion.sweep)*(1-Math.exp(-dt/22))
  yaw+=(delta-yaw)*(1-Math.exp(-dt/(move==null?57:16)))
  const lens=playing&&!quiet?(session.focus47||0):0
  const angle=yaw+(concert?.084:-.21)+(playing?(session.pan47||0)*.268:0)+sin(time*.83)*(quiet?.02:desk?.28:concert?.13:.22)
  const gilt=live.dataset.gilt==='1'
  if(concert&&window.Stage?.stageGL?.()){
   pose47={id,time,angle,motion,impact,gilt}
  }else paint(id,time,angle,motion,impact,motion.ground?(Encore.table[id]?.cart==null?.38:.402):concert?.405+.013*lens:.436,gilt)
 }
 step(performance.now())
}
return {onStage47,resetGL47,attach,stop,spin,thumbnail,hit,palette:id=>palettes[Encore.model(id)],sculpt}
})()
