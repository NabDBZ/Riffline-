/* Riffline live stage. World coordinates in fret widths, depth zero at the strike.
   A perspective camera and a separate orthographic pass share a batched mesh. */
(() => {
'use strict'
const PI=Math.PI, TAU=2*PI, {sin,cos,abs,min,max,pow}=Math
const clamp=x=>max(0,min(1,x)),mix=(a,b,t)=>a+(b-a)*t
const C=(r,g,b)=>[r/255,g/255,b/255], black=C(4,5,10),white=C(255,255,255)
const scale=(c,m)=>[c[0]*m,c[1]*m,c[2]*m]
const blend=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t))
const colors=[C(57,255,125),C(255,45,68),C(255,221,36),C(40,156,255),C(255,115,22)]
const themes={frost:[C(115,220,255),C(134,124,255)],inferno:[C(255,65,27),C(255,166,41)],neon:[C(250,39,161),C(82,162,255)],volt:[C(22,213,255),C(171,255,33)]}
const css=(col,alpha=1)=>'rgba('+col.map(v=>Math.round(clamp(v)*255)).join(',')+','+clamp(alpha)+')'
let cv,gl,ctx,back,backKey='',program,buf,tex,alphaClock,aspect=1.6,sy=.176
let mode,venue,danger,quiet,city,level=1,section=0,currentShade=0
const phaseTint=[C(57,128,224),C(95,212,249),C(195,252,255),C(137,96,205),C(80,224,233),C(202,124,251),C(169,255,255),C(240,151,126)]
const phasePower=[.09,.43,.89,.17,.71,.4,1,.1]
let clock=0,energy=0,drive=0,theme,A,B,strikes=[],flash=[0,0,0,0,0],lastHit=-50
let verts=new Float32Array(11*180000),ptr=0,additive=false
const VS=`
attribute vec3 pos;
attribute vec4 color;
attribute vec3 effect;
varying vec4 rgba;
varying vec3 uv;
void main(){
  gl_Position=vec4(pos.xy,0.,pos.z);
  rgba=color;uv=effect;
}`
const FS=`
precision highp float;
varying vec4 rgba;
varying vec3 uv;
uniform sampler2D background;
uniform sampler2D audienceAtlas;
uniform sampler2D fingerboard,wingArt,house48;
uniform vec3 key48,fill48;
uniform float look48,grid48;
uniform float clock;
void main(){
  vec2 p=uv.xy;
  float f=uv.z;
  if(f< -3.5){
    vec2 st=p;
    if(grid48>0.) st=(floor(p*grid48)+.5)/grid48;
    vec4 t=texture2D(house48,st);
    if(t.a<.05)discard;
    vec3 rgb=t.rgb;
    float v=dot(rgb,vec3(.27,.6,.13));
    float z=fract(st.y*6.);
    float rim=clamp(1.-1.45*z,.0,1.);
    if(grid48>0.){
      t.a=step(.42,t.a);
      rgb=floor(5.*rgb+.5)*.2;
    }
    if(look48==40.){
      // Ink District characters are brushed with a two-tone halftone.
      float dotMask=step(.26,sin(gl_FragCoord.x*2.1)*sin(gl_FragCoord.y*2.1));
      rgb=mix(vec3(.075,.057,.092),vec3(1.,.99,.941),floor(v*3.7+.55)*.23);
      rgb*=1.-dotMask*.34;
      if(v>.75)rgb=mix(rgb,fill48,.43);
    }else if(look48==39.){
      rgb=floor(rgb*3.+.57)*.28+vec3(.09,.07,.045);
      rgb=mix(rgb,vec3(1.,.85,.65)*v,.42);
    }else if(look48==35.||look48==42.||look48==45.){
      rgb=floor(rgb*6.+.53)*.17;
      rgb=rgb*.9+mix(key48,fill48,st.x)*(.14*rim+.20*v);
    }else if(look48==17.){
      float shade=floor(clamp(v+.24*rim,.0,.99)*4.)/3.;
      rgb=mix(vec3(.05,.15,.13),key48,shade);
    }else{
      if(look48==18.){
        rgb=mix(vec3(.12,.06,.11),vec3(1.,.79,.44),floor(v*4.)*.32);
      }else if(look48==21.){
        rgb=mix(vec3(.34,.11,.13),vec3(1.,.76,.16),smoothstep(0.,.64,v))+vec3(.5)*smoothstep(.65,.9,v);
      }else if(look48==19.||look48==20.||look48==23.||look48==26.){
        rgb=floor(4.2*rgb+.55)*.26;
        if(look48==20.||look48==26.){
          float dots=step(.2+v*.52,sin(gl_FragCoord.x*1.9)*cos(gl_FragCoord.y*1.9));
          rgb*=1.-.55*dots;
        }
        if(look48==23.)rgb=mix(rgb,vec3(v,.65*v,.43*v),.42);
      }
      rgb=mix(rgb,fill48*v,.25)+key48*rim*(.22+.25*v);
    }
    gl_FragColor=vec4(rgb*rgba.rgb,t.a*rgba.a);return;
  }
  if(f< -2.5){gl_FragColor=texture2D(wingArt,p)*rgba;return;}
  if(f<-1.5){gl_FragColor=texture2D(fingerboard,p)*rgba;return;}
  if(f<-.5){gl_FragColor=texture2D(audienceAtlas,p)*rgba;return;}
  if(f<0.5){gl_FragColor=rgba;return;}
  if(f<1.5){gl_FragColor=texture2D(background,p)*rgba;return;}
  float a=1.;
  vec3 col=rgba.rgb;
  if(f<2.5){
    float r=max(0.,1.-dot(p,p));
    a=r*r*r;
  } else if(f<3.5){
    float s=1.-p.y;
    a=(1.-smoothstep(.25,1.,abs(p.x)))*s*s;
  } else if(f>30.){
    float x=p.x*3.+clock*.13*(f-40.);
    float y=(p.y-.5)*6.;
    float d=sin(x*2.+clock*.47+y*.4)*.29+cos(x*4.-y*.68-clock*.25)*.17;
    float m=sin(x*7.+3.*y+d*4.)*.16+sin(x*17.+3.*d-y*4.)*.075;
    float mist=1.-smoothstep(0.,2.8,abs(y+d+m));
    a=mist*mist*(1.-p.x*p.x)*(.62+m+d*.4);
  } else {
    float y=p.y;
    float t=clock*7.+f;
    float x=p.x+y*(.17*sin(y*8.-t)+.14*sin(y*15.-1.8*t-f));
    x+=.045*sin(p.x*7.+y*14.-t);
    float tongues=cos(x*15.+.46*t-y*3.)*.12+sin(x*19.+t-y*12.)*.085;
    tongues+=.045*sin(p.x*29.-y*21.+1.33*t);
    float m=1.-abs(x)*1.15-y+tongues*y*2.;
    a=smoothstep(-.06,.12,m)*(1.-y*y)*smoothstep(0.,.046,y);
    col=mix(col,vec3(1.,.91,.49),smoothstep(.17,.76,m));
  }
  gl_FragColor=vec4(col,a*rgba.a);
}`
function build(){
 function shader(type,src){
  let sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh)
  if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh))
  return sh
 }
 program=gl.createProgram()
 gl.attachShader(program,shader(gl.VERTEX_SHADER,VS));gl.attachShader(program,shader(gl.FRAGMENT_SHADER,FS))
 gl.linkProgram(program)
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
 gl.useProgram(program)
 gl.uniform1i(gl.getUniformLocation(program,'audienceAtlas'),1)
 gl.uniform1i(gl.getUniformLocation(program,'fingerboard'),2)
 binding47.length=0
 window.Foundry?.resetGL47?.()
 gl.uniform1i(gl.getUniformLocation(program,'wingArt'),3)
 createCrowd48()
 decor47={tex:gl.createTexture()}
 for(const [n,entry] of [[3,decor47]]){
  gl.activeTexture(gl.TEXTURE0+n);gl.bindTexture(gl.TEXTURE_2D,entry.tex)
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4))
 }
 gl.activeTexture(gl.TEXTURE0)
 boardTexture=null;board=null;uploaded=-1
 fanTexture=null
 alphaClock=gl.getUniformLocation(program,'clock')
 buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf)
 gl.bufferData(gl.ARRAY_BUFFER,verts.byteLength,gl.DYNAMIC_DRAW)
 for(let [name,n,off] of [['pos',3,0],['color',4,3],['effect',3,7]]){
  let a=gl.getAttribLocation(program,name);binding47.push([a,n,off*4])
  gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,n,gl.FLOAT,false,40,off*4)
 }
 tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
 gl.enable(gl.BLEND);backKey=''
}
let bounds=null,watchSize=null,widthCap=1760,slow=0,stable=0
function init(canvas){
 if(cv===canvas&&(gl||ctx))return
 cv=canvas;ctx=null;bounds=null
 if(typeof ResizeObserver!=='undefined'){
  watchSize?.disconnect()
  watchSize=new ResizeObserver(([entry])=>{bounds=entry.contentRect})
  watchSize.observe(canvas)
 }
 try{
  gl=cv.getContext('webgl',{antialias:true,alpha:false,depth:true,powerPreference:'high-performance'})
  if(gl){
   build()
   cv.addEventListener('webglcontextlost',e=>e.preventDefault())
   cv.addEventListener('webglcontextrestored',()=>{build()})
  }
 }catch(err){
  console.warn('Riffline fallback',err)
  if(gl){let c=cv.cloneNode(false);cv.replaceWith(c);cv=c}
  gl=null
 }
 if(!gl)ctx=cv.getContext('2d')
 backKey='';reset()
}
// Concert pass. Backline and spots, then the live model, front rows and track.
// The z=0 fret line is common to both projections. Camera motion affects the
// performance space only, never the positions or speeds of incoming notes.
let railPitch=1.92,orchestra47=null,decor47=null
const binding47=[]
function place47(node){
 orchestra47=null
 if(!node)return
 const art=node.querySelector('.camera47')
 const model=art?.querySelector('[data-model41]')
 const ink=art?.querySelector('canvas.person41')
 const svg=art?.querySelector(':scope > svg')
 const cast=model?Encore.table[+model.dataset.model41]?.head:-1
 const id=+node.dataset.venue47
 const color=seaInk(node.style.getPropertyValue('--spot47').trim())
 orchestra47={node,rig:art,model,ink,svg,id,cast,color,art:node.querySelector('.plinth47'),stamp:null,desk:node.classList.contains('sample47'),pixel:node.classList.contains('pixel47')}
}
function wing47(src,x,y,w,h,unit,alpha=1,nearest=false,refresh=true){
 if(!src||src.tagName==='IMG'&&(!src.complete||!src.naturalWidth))return
 if(ctx){
  ctx.save();ctx.imageSmoothingEnabled=!nearest;ctx.globalAlpha=alpha
  ctx.drawImage(src,x*cv.width,y*cv.height,w*cv.width,h*cv.height);ctx.restore();return
 }
 const set=decor47
 if(refresh||set.src!==src||set.nearest!==nearest){
  flush(false)
  gl.activeTexture(gl.TEXTURE0+unit)
  gl.bindTexture(gl.TEXTURE_2D,set.tex)
  if(set.src!==src||set.nearest!==nearest){
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE)
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
   for(let p of [gl.TEXTURE_MAG_FILTER,gl.TEXTURE_MIN_FILTER])gl.texParameteri(gl.TEXTURE_2D,p,nearest?gl.NEAREST:gl.LINEAR)
   set.nearest=nearest
  }
  try{
   if(set.w!==src.width||set.h!==src.height){
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src)
    set.w=src.width;set.h=src.height
   }else gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,src)
   set.src=src
  }finally{gl.activeTexture(gl.TEXTURE0)}
 }
 // Keep the speaker cones and side columns at their physical aspect. Only
 // the empty apron between them expands to suit the projected runway.
 const stretch=src.tagName==='IMG'&&mode!=='retro'&&unit===3&&![6,7,13,21,22].includes(orchestra47.id)
 const margin=Math.min(.292,.291*h/(w*aspect))
 const cuts=stretch?[[0,0],[.291,margin],[.709,1-margin],[1,1]]:[[0,0],[1,1]]
 for(let j=1;j<cuts.length;j++){
  const [u,a]=cuts[j-1],[v,b]=cuts[j]
  const tl=pixel(x+a*w,y),tr=pixel(x+b*w,y),br=pixel(x+b*w,y+h),bl=pixel(x+a*w,y+h)
  vertex(tl,white,alpha,u,0,-unit);vertex(tr,white,alpha,v,0,-unit);vertex(br,white,alpha,v,1,-unit)
  vertex(tl,white,alpha,u,0,-unit);vertex(br,white,alpha,v,1,-unit);vertex(bl,white,alpha,u,1,-unit)
 }
}
function resetStage47(){
 gl.disable(gl.DEPTH_TEST);gl.viewport(0,0,cv.width,cv.height)
 gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex)
 gl.useProgram(program);gl.bindBuffer(gl.ARRAY_BUFFER,buf)
 for(const [loc,n,offset] of binding47){
  gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,n,gl.FLOAT,false,40,offset)
 }
 gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA)
}
const lowMotion48=window.matchMedia?.('(prefers-reduced-motion: reduce)')
let crowd48
function createCrowd48(){
 const loc=n=>gl.getUniformLocation(program,n)
 gl.uniform1i(loc('house48'),4)
 crowd48={tex:gl.createTexture(),key:loc('key48'),fill:loc('fill48'),grid:loc('grid48'),look:loc('look48')}
 gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,crowd48.tex)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4))
 gl.activeTexture(gl.TEXTURE0)
}
function stamp48(sheet,tile,x,y,height,tilt,tint,alpha=1){
 const u=tile%6,v=(tile/6)|0,anchor=tile<24?.14:.78
 const c=cos(tilt)*height,z=sin(tilt)*height
 if(ctx){
  ctx.save();ctx.translate(x*cv.width,y*cv.height);ctx.rotate(tilt)
  ctx.scale(height*cv.height,height*cv.height);ctx.globalAlpha=alpha
  ctx.drawImage(sheet,u*224,v*224,224,224,-.5,-anchor,1,1);ctx.restore();return
 }
 if(ptr+60>=verts.length)flush(additive)
 const at=(a,b)=>pixel(x+(a*c-b*z)/aspect,y+a*z+b*c)
 const tl=at(-.5,-anchor),tr=at(.5,-anchor),br=at(.5,1-anchor),bl=at(-.5,1-anchor)
 const l=(u+.004)/6,r=(u+.996)/6,t=(v+.004)/6,b=(v+.996)/6
 vertex(tl,tint,alpha,l,t,-4);vertex(tr,tint,alpha,r,t,-4);vertex(br,tint,alpha,r,b,-4)
 vertex(tl,tint,alpha,l,t,-4);vertex(br,tint,alpha,r,b,-4);vertex(bl,tint,alpha,l,b,-4)
}
const props48=[6,2,0,11,6,4,9,4,3,2,6,4,0,2,9,8,3,7,1,5,7,9,11,8,10,7,6,3,4]
const gestures48={rock:[0,0,1,2],metal:[0,0,0,1],punk:[0,1,1,7],pop:[10,11,2,3],rave:[3,11,3,11],rap:[1,2,2,1],blues:[4,1,2,4],disco:[11,3,10,2],lantern:[4,4,4,2],kop:[6,1,7,6],rodeo:[1,6,1,4],alt:[2,2,7,1]}
// One stable crowd per room and music audience. Avoid groups of identical
// neighbours and vary the seating independently from the beat animation.
let housePlan48
function seating48(h){
 if(housePlan48?.id===h.id&&housePlan48.genre===genre&&housePlan48.key===h.key)return housePlan48.rows
 const mix48=Auditorium.genres[genre]||Auditorium.genres.rock
 const gestures=gestures48[genre]||gestures48.rock
 let seed=75121+h.id*2137+mix48[0]*6343
 const random=()=>{seed=seed*48271%2147483647;return seed/2147483647}
 const rows=[]
 const light=seaInk(h.key)
 for(let i=0;i<11;i++){
  const people=[]
  for(let j=0;j<128;j++){
   const roll=random(),pool=roll<.44?mix48:roll<.87?h.guests:null
   let tile
   for(let t=0;t<8;t++){
    tile=pool?pool[Math.floor(random()*pool.length)]:Math.floor(random()*24)
    if(tile!==people[j-1]?.tile&&tile!==people[j-2]?.tile&&tile!==rows[i-1]?.[j]?.tile)break
   }
   const item=random()<.21?(props48[h.id]??1):gestures[Math.floor(random()*4)]
   const tint=blend(white,random()<.52?light:seaInk(h.fill),.16+random()*.46)
   const ink=scale(h.id===17?white:tint,(.61+random()*.2-.028*i)*(h.pixel?1.16:1))
   people.push({tile,item,ink,phase:TAU*random(),h:random(),scale:.87+random()*.22,
    offset:random(),active:random(),side:random()>.5?1:-1})
  }
  rows.push(people)
 }
 housePlan48={id:h.id,genre,key:h.key,rows}
 return rows
}

function pit48(s,h,cx,base,close,beat,move){
 if(quiet||h.id>=29)return
 const sheet=h.pixel&&Auditorium.atlas()?Auditorium.dots():Auditorium.atlas()
 if(!sheet)return
 const key=seaInk(h.key),fill=seaInk(h.fill)
 if(gl){
  if(crowd48.live!==sheet){
   gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,crowd48.tex)
   try{gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,sheet);crowd48.live=sheet}
   finally{gl.activeTexture(gl.TEXTURE0)}
  }
  gl.uniform3fv(crowd48.key,key);gl.uniform3fv(crowd48.fill,fill)
  gl.uniform1f(crowd48.grid,h.pixel?168:0)
  gl.uniform1f(crowd48.look,stage52&&[1,5,6,8,11].includes(s.show52)?34+s.show52:h.id)
 }
 const surge=move?clamp(((s.combo||0)-96)/4):0
 const high=move?clamp(.26*drive+.47*roar+.15*energy+.24*drop+.27*surge):.16
 const rock=genre==='metal'||genre==='punk',wave=genre==='pop'||genre==='rave'||genre==='disco'
 const rows=seating48(h)
 // Tighter venues put fewer fans closer to the camera.
 const front52=[2.34,1.99,1.68,1.5,1.3,1.15,1.07,1][s.world52]||1
 const pace=rock?1:genre==='rap'||genre==='blues'||genre==='rodeo'?.5:wave?.5:1
 // Cover the dark pit underneath the stands. The audience overlaps the
 // fascia, never the soles or the first visible note.
 const pit=seaInk(h.ink)
 quad(pixel(0,base+.067),pixel(1,base+.067),pixel(1,1),pixel(0,1),pit,.87,0,black)
 const hue=h.id===17?white:blend(white,key,.27),sleeve=blend(black,fill,.26)
 const snap=h.pixel?(a=>Math.round(a*270)/270):(a=>a)
 const arc=[.12,.055,.024,.17][h.form]
 let depth=0
 for(let row=0;row<11;row++){
  const d=.058*front52*pow(1.171,row)*(1+close*.055)
  const gap=d*(h.pixel?.681:.592)/aspect
  const dist=base+.085+depth
  if(dist>1.09)break
  const amount=1+.108*high
  for(let j=-Math.ceil(.55/gap);j<=Math.ceil(.55/gap);j++){
   const a=rows[row][(j+320)%128]
   const x=cx+(j+(row%2)*.5+.25*(a.offset-.5))*gap,dx=x-cx
   if(x<-.11||x>1.11||abs(dx)<.036+(dist-.33)*.37)continue
   const side=a.side,size=d*a.scale
   const phase=move?beat*pace+a.phase*(rock?.39:.77)*(1-.84*surge)+dx*(wave?15:5):0
   const yaw=move&&!h.pixel?sin(.5*phase)*.12:0
   const bounce=move?pow(.5+.5*cos(phase),2)*(.063+high*(rock?.25:.135)+.11*surge):0
   const y=snap(dist+arc*dx*dx+size*(.20*(a.h-.5)-bounce*.81))
   if(y>1.08)continue
   const {tile,item,ink}=a
   const xx=x+.2*yaw*size/aspect
   if(a.active<.055+high*.31&&abs(dx)>.118&&row<9){
    const lift=clamp((.055+high*.31-a.active)*7)
    const tilt=side*.27+(move?sin(phase*.5)*.33:0)
    const elbow=xx+side*.36*size/aspect,ey=y+size*.58
    const wx=elbow+side*.056*size/aspect+sin(tilt)*size*.37/aspect
    const wy=y+size*(.62-.54*lift)
    line(elbow,ey,wx,wy,.069*size,sleeve,1)
    stamp48(sheet,24+item,wx,wy,.625*size,tilt,scale(hue,1.12),lift)
    if(lift>.13&&(item===2||item===3||item===4||item===11)){
     const lx=wx+sin(tilt)*size*.37/aspect,ly=wy-cos(tilt)*size*.37
     halo(lx,ly,size*.22/aspect,size*.27,item===3?fill:key,.43*lift)
    }
   }
   stamp48(sheet,tile,xx,y,size,yaw,scale(ink,amount))
  }
  depth+=d*.493
 }
 for(const sign of [-1,1]){
  halo(.5+sign*.414,.532,.226,.49,black,duel?.83:.71)
  halo(.5+sign*.46,.964,.344,.21,black,.62)
 }
}

function houseLights48(h,f,center,base,zoom,beat,move){
 const {c,W,L}=Auditorium.stage(h,f.art,aspect,mode,venue)
 const key=seaInk(h.key),fill=seaInk(h.fill),spot=blend(key,white,.63)
 const power=move?clamp(.28*roar+.32*drop+.31*drive+.09*energy):0
 const span=W*.001*zoom/aspect,site=L*.001*zoom/aspect
 flush(false);halo(center,.245,.55/aspect,.32,black,.57)
 if(quiet)halo(center,.177,.47/aspect,.36,fill,.3)
 flush(true)
 for(const dir of [-1,1]){
  const source=center+dir*site*.84
  const ux=dir*.001*zoom/aspect,uy=zoom*.001
  if(mode==='overdrive'){
   for(let j=0;j<4;j++){
    const active=move?Math.round(2+4*power+2*cos(beat+j*.89)):3
    for(let i=0;i<active;i++){
     const u=center+ux*(115+j*47+2.9*i),v=base-uy*(78+j*16+i*10)
     line(u,v,u+ux*16,v-uy*6,.0028,j%2?key:fill,.82)
    }
   }
  }else if(duel){
   const hp=dir>0?duel.enemy:duel.hp
   halo(center+ux*164,base-uy*148,.083/aspect,.12,dir>0?duel.col:key,.18+.32*(1-hp))
  }
  if(h.id<29&&!quiet&&!h.pixel){
   for(let j=0;j<2;j++){
    const arch=move?.021*sin(.25*beat+j*1.1):0
    const x=source-dir*j*.058,u=center+dir*(.037+j*.112+arch)
    const light=j?fill:spot
    quad(pixel(x-.002,-.01),pixel(x+.002,-.01),pixel(u+.071,base+.017),pixel(u-.071,base+.017),light,.134+power*.1,3)
   }
  }
  halo(center+dir*site*.29,base-.05,.178/aspect,.18,key,.31+.24*power)
 }
 flush(false)
 wing47(c,center-span*.5,base-.32*zoom,span,.55*zoom,3,1,!!h.pixel,false)
 flush(true)
 if(h.id<29&&!quiet)for(const sign of [-1,1]){
  const x=center+sign*.135*zoom/aspect
  const beam=h.form===2?fill:key
  halo(x,base-.003,.082/aspect,.045,beam,.22+.32*power)
  if(move&&power>.26){
   for(let j=0;j<8;j++){
    const t=(j/8+clock*(.62+power*.11))%1
    const v=base-.003-t*(.036+.099*power)
    const u=x+sign*(t*.023+sin(t*4+j)*t*.016)/aspect
    if(h.material==='reef'||h.material==='tide'||h.material==='moss'||h.material==='cloud')halo(u,v,.008/aspect,.008,beam,.69*(1-t))
    else if(h.pixel)quad(pixel(u,v),pixel(u+.004,v),pixel(u+.004,v+.006),pixel(u,v+.006),spot,.69*(1-t))
    else line(u,v,u+sign*.001,v-.006,.0013,beam,.79*(1-t))
   }
  }
 }
 flush(false)
}
// Tempo cues stay entirely in concert space, above the neck. Movement
// eases out after a miss instead of snapping the rig back to its origin.
let stage52=null,flow52
function reset52(){
 stage52=null
 flow52={chain:0,at:-100,walk:0,zoom:0,skin:0,nova:0,finale:false}
}
reset52()
function act52(s){
 const start=s.from52||0,finish=s.to52||s.duration||180
 return clamp(((s.time||0)-start)/max(1,finish-start))
}
function concertFrame52(s){
 if(s.cart||quiet)return null
 const world=Number.isInteger(s.world52)&&s.world52>=0&&s.world52<8&&window.Tour52
 const custom=Number.isInteger(s.show52)&&window.Show52?.venues[s.show52]
 if(!world&&!custom)return null
 const renderer=world?Tour52:Show52
 return renderer.frame(world?s.world52:s.show52,aspect,showBeat,act52(s),roar,flow52.move,cv.width)
}
// Standalone stage previews can render even before the front end loads.
const rank52=n=>window.Hall?.rank?Hall.rank(n):[10,25,50,100,150,200,300].reduce((r,min)=>r+(n>=min),0)
function cues52(s,dt){
 const n=s.combo||0,t=flow52,motion=fx&&!lowMotion48?.matches
 const tier=rank52(n)
 const next=tier>t.chain
 const end=s.to52||s.duration
 const ending=end-(s.from52||0)>6&&s.time>=end-1.7
 if(next&&tier>=2||ending&&!t.finale&&n>=1)t.at=clock
 t.finale=ending;t.chain=tier
 const beat=showBeat
 const k=1-Math.exp(-dt*5.5)
 t.walk=motion?mix(t.walk,n>=50?1:0,k):0
 t.zoom=motion?mix(t.zoom,n>=150&&!duel?.5+.5*sin(beat*PI/8):0,k):0
 t.skin=motion?mix(t.skin,n>=200?1:0,k):0
 t.nova=motion?mix(t.nova,n>=300?1:0,k):0
 t.beat=beat
 t.density=motion?(fx===2?1:.68)*eye:0
 t.celebrate=motion?clamp((clock-t.at)/1.55):1
 t.move=!!motion
}
function disk52(x,y,w,h,color,alpha=1,segments=14){
 if(alpha<.01)return
 const pivot=pixel(x,y)
 let a=pixel(x+w/aspect,y)
 for(let j=1;j<=segments;j++){
  const b=pixel(x+w/aspect*cos(TAU*j/segments),y+h*sin(TAU*j/segments))
  quad(pivot,a,b,pivot,color,alpha);a=b
 }
}
function buddy52(id,center,base,t,key){
 if(!Number.isInteger(id)||id<0||id>3)return
 const spin=t.move?showTime:0
 const hop=t.move?sin(PI*t.beat):0
 const x=center+(.137+.013*sin(spin*1.22))/aspect,y=base-.09+hop*.009
 const tone=[iceBlue,mint,amber,violet][id]
 const disk=(dx,dy,w,h,c,a=1)=>disk52(x+dx/aspect,y+dy,w,h,c,a)
 const stroke=(u,v,U,V,r,c)=>line(x+u/aspect,y+v,x+U/aspect,y+V,r,c,1)
 disk(0,base-y,.031,.005,black,.46)
 halo(x,y,.086/aspect,.089,key,.57)
 if(id===0){
  for(const d of [-1,1]){
   stroke(.018*d,.001,.045*d,.001,.009,black)
   for(let j=0;j<3;j++)stroke(.024*d+j*.008*d,-.006,.024*d+j*.008*d,.007,.003,iceBlue)
  }
  stroke(0,-.036,0,-.012,.0016,white)
  disk(0,-.034,.004,.004,rose)
 }else if(id===1){
  for(const d of [-1,1]){
   disk(.022*d,-.011,.012+.005*sin(spin*22),.018,iceBlue,.73)
   stroke(.008*d,-.019,.015*d,-.030,.0016,black)
   disk(.015*d,-.03,.003,.003,houseGold)
  }
  disk(0,.017,.014,.013,houseGold)
 }else if(id===2){
  for(const d of [-1,1]){
   disk(.02*d,.009,.011,.01,fireRed)
   stroke(.009*d,.015,.013*d,.025,.003,fireRed)
  }
  disk(-.003,-.019,.005,.009,tone)
 }else{
  for(let j=-2;j<=2;j++)disk(.009*j,.017+.003*cos(spin*7+j*2),.006,.007,violet)
 }
 disk(0,0,.024,.022,black)
 disk(0,0,.021,.019,id===0?iceBlue:tone)
 if(!id)disk(0,0,.018,.013,black)
 const h=t.move&&hop>.975?.001:.005
 for(const d of [-1,1]){
  disk(d*.008,-.003,.0036,h,id?black:mint)
  if(h>.003)disk(d*.0085,-.005,.0013,.0017,white)
 }
 if(id===2)disk(0,.004,.006,.003,fireRed)
 else stroke(-.004,.006,.004,.006,.0016,id?black:white)
}
function flourish52(x,y,t,color,kind){
 const a=t.celebrate
 if(a===1||!Number.isInteger(kind)||kind<0||kind>3)return
 const opacity=sin(a*PI)
 for(const d of [-1,1]){
  const angle=a*PI
  const mid=x+d*.081/aspect
  if(kind===0){
   for(let j=0;j<15;j++){
    const q=max(0,a-j*.016),u=mid+d*q*.26/aspect,v=y-.018-.166*sin(q*2.63)
    halo(u,v,.033/aspect,.03,j?color:white,opacity*(1-j/15))
    if(!j){line(u-.014/aspect,v,u+.014/aspect,v,.002,white,opacity);line(u,v-.021,u,v+.021,.002,white,opacity)}
   }
  }else if(kind===1){
   const u=mid+.11*d/aspect,v=y-.103,z=d===1?0:PI
   pulseArc(u,v,.081,z+angle*2-1.4,z+angle*2,fireRed,opacity,.009)
   pulseArc(u,v,.081,z+angle*2-.72,z+angle*2,houseGold,opacity,.004)
   halo(u+.081*cos(angle*2+z)/aspect,v+.081*sin(angle*2+z),.058/aspect,.058,amber,opacity)
  }else if(kind===2){
   for(let j=0;j<12;j++){
    const q=fract(a+.621*j)
    const u=mid+d*(.018+j*.018)/aspect,v=.015+.26*q,r=.008/aspect
    quad(pixel(u-r,v),pixel(u,v-.004),pixel(u+r,v),pixel(u,v+.013),j%2?color:houseGold,opacity)
   }
  }else{
   let u=mid,v=y-.021
   for(let j=0;j<10;j++){
    const U=mid+d*(.021*j+.016*sin(j*23+a*11))/aspect,V=v-.017
    line(u,v,U,V,.004,color,opacity);line(u,v,U,V,.0013,white,opacity)
    u=U;v=V
   }
  }
 }
}
function aura52(x,y,t,key,artist){
 if(!t.move)return
 const q=showTime
 const xx=(offset)=>x+offset/aspect
 if(t.skin>.01){
  // The shape, rhythm and colour of the transformation are stable per
  // performer. The two mirrored sweeps stay behind the head and instrument.
  const wings=4+artist%4,ink=blend(key,spectral(artist*.031),.39)
  for(const d of [-1,1]){
   for(let j=0;j<wings;j++){
    const h=j/(wings-1),tilt=.06*cos(q*2+artist+h*2)
    const end=.127+.031*cos(h*PI)+.009*sin(j+q)
    const X=xx(d*end),Y=y-.186+.147*h+tilt*.35
    quad(pixel(xx(d*.038),y-.126),pixel(xx(d*.1),Y-.014),pixel(X,Y),pixel(xx(d*.096),Y+.019),j%2?key:ink,t.skin*.82)
    line(xx(d*.062),y-.124,X,Y,.0016,white,.74*t.skin)
   }
  }
  for(let j=0;j<9;j++){
   const u=j*TAU/9+q*(artist%2?-.78:.91)
   pulseArc(x,y-.135,.125,u,u+.34,j%2?ink:white,t.skin*.64,.0018,8)
  }
 }
 if(t.nova>.01){
  const rays=Math.max(12,Math.round(42*t.density))
  for(let i=0;i<rays;i++){
   const angle=i*TAU/rays+q*.18,r=.17+.13*(.5+.5*sin(i*11+q*1.8)),u=cos(angle),v=sin(angle)
   line(xx(u*.092),y-.132+v*.092,xx(u*r),y-.132+v*r,.004,spectral(i/rays+q*.07),t.nova*.56)
  }
  halo(x,y-.171,.33/aspect,.32,white,.64*t.nova*t.density)
 }
}

// Nova traces the outer rim on any stage, including venues without an
// artist camera. Leave the bed, target row and every note untouched.
function novaRim52(t){
 if(!t.move||t.nova<.01)return
 const amount=t.nova*(.45+.5*t.density)
 for(let i=0;i<7;i++){
  const z=fract(i/7+showTime*.19),color=spectral(i/7+showTime*.041)
  const alpha=amount*sin(z*PI)
  for(const d of [-1,1]){
   strip(d*2.89,d*2.94,z,z+.082,.016,color,alpha)
   strip(d*2.94,d*2.976,z,z+.016,.016,white,alpha)
   if(fx===2)strip(d*3,d*3.04,z,z+.043,.016,color,.73*alpha)
  }
 }
}


// Release from the picking wrist, then land in a visible row to the left
// of the highway. Draw last among the spectators but before any fret or cue.
function toss52(cx,floor,gesture){
 if(!gesture||gesture.pick<0||!gl)return
 const t=gesture.pick,r=.011+.013*t
 const a=t*13,shade=blend(amber,white,.21+.13*sin(a))
 const px=cx-.055/aspect,py=floor-.109
 const endX=.274,endY=.431
 const x=mix(px,endX,t),y=mix(py,endY,t)-.56*t*(1-t)
 const w=r*(.13+.87*abs(cos(a*.72)))
 const pt=(u,v)=>pixel(x+(u*w*cos(a)-v*r*sin(a))/aspect,y+u*w*sin(a)+v*r*cos(a))
 const opacity=clamp((1-t)*12)
 halo(x,y,.079/aspect,.071,amber,.54*opacity)
 for(let j=1;j<7;j++){
  const q=max(0,t-j*.016)
  halo(mix(px,endX,q),mix(py,endY,q)-.56*q*(1-q),r*.84/aspect,r*.84,houseGold,opacity*(7-j)*.095)
 }
 quad(pt(-1,-.42),pt(-.62,-.88),pt(.62,-.88),pt(1,-.42),white,opacity)
 quad(pt(-1,-.42),pt(1,-.42),pt(.2,1),pt(-.2,1),shade,opacity)
 quad(pt(-.82,-.45),pt(.82,-.45),pt(.05,.79),pt(-.05,.79),houseGold,opacity)
 quad(pt(-.28,-.36),pt(.28,-.36),pt(.04,.35),pt(-.06,.35),fireRed,opacity)
 if(t>.78)for(let j=0;j<9;j++){
  const v=j*TAU/9,l=(t-.78)*.39
  line(endX+cos(v)*l*.7/aspect,endY+sin(v)*l*.7,endX+cos(v)*l/aspect,endY+sin(v)*l,.0015,white,opacity)
 }
}
function performance47(s){
 const f=orchestra47,stage=f.node
 const move=fx&&!lowMotion48?.matches
 const t=flow52
 const close=move?max(t.zoom,Number(stage.style.getPropertyValue('--close47'))||0):0
 const pan=move?(parseFloat(stage.style.getPropertyValue('--pan47'))||0)*.01:0
 const artist=+(f.model?.dataset.model41||f.rig?.querySelector('[data-player]')?.dataset.player||0)
 const beat=((s.time||0)-(s.beatOffset||0))*(s.bpm||120)*TAU/60
 const event=move&&!f.desk&&typeof session!=='undefined'&&session&&window.Cast52?.moment&&typeof songNow==='function'?
  Cast52.moment(session,songNow(session),!move):null
 const slide=t.move&&!duel&&t.walk>.01?sin(t.celebrate*PI)**2*t.walk*(t.chain%2?1:-1):0
 const entry=event?.entry||0
 const stride=(sin(beat/16)*t.walk+slide*1.3)*(s.cart?.023:.053)-entry*(s.cart?.063:.114)
 const bob=.004*t.walk*abs(sin(beat*.5))
 const center=.5+pan*1.36,base=s.cart?CartWorlds.floorY/216:.281+.014*close
 const starX=center+stride/aspect,starY=base-bob-.02*entry
 const h=stage52?.hall||Auditorium.halls[f.id]||Auditorium.halls[0]
 const lum=blend(stage52?seaInk(h.key):f.color,A,.17)
 if(!s.cart&&!stage52)houseLights48(h,f,center,base,1+.085*close,beat,move)
 if(stage52){
  // Keep the shadow attached to the boots during an entrance or slide.
  disk52(starX,base,.094,.013,black,.31)
  disk52(starX,base,.057,.008,black,.32*(1-entry))
 }
 if(t.move){
  flush(true)
  if(slide){
   for(let i=0;i<12;i++){
    const u=starX-slide*(.041+i*.007)/aspect,v=starY-.009*(1+sin(7*i+beat))
    line(u,v,u-slide*.017/aspect,v-.005,.001,lum,.84*abs(slide))
   }
  }
  if(s.diamond52||s.vine52){
   const vine=!!s.vine52,shade=vine?C(61,255,159):C(149,229,255)
   const count=vine?3+s.vine52:6
   for(let j=0;j<count;j++){
    const a=j*TAU/count+showTime*.84
    const ox=starX+cos(a)*.125/aspect,oy=starY-.086+.069*sin(2*a),r=.004+.004*(.5+.5*cos(beat+a))
    const tip=pixel(ox,oy-r*1.42),low=pixel(ox,oy+r*1.42),left=pixel(ox-r/aspect,oy),right=pixel(ox+r/aspect,oy)
    quad(tip,right,low,left,shade,.91*t.density)
    line(ox-r/aspect,oy,ox,oy-r*1.42,.0018,white,.91*t.density)
    if(vine)line(ox,oy,starX+.11*cos(a-.31)/aspect,starY-.086+.069*sin(2*a-.62),.0016,shade,.52*t.density)
   }
  }
  aura52(starX,starY,t,lum,artist)
  flourish52(starX,starY,t,lum,s.celebration52)
  flush(false)
 }
 buddy52(s.pet52,starX,starY,t,lum)
 flush(false)
 // Mesh ground constraint in Foundry and the canvas anchors below share
 // one sole plane, regardless of accessories, camera crop or venue.
 const size=(f.model?.300+.045*close:.265+.04*close)*(1-.15*entry)
 const height=Math.round(size*cv.height),width=Math.round(height*.87)
 const x=Math.round(starX*cv.width-width*.5)
 const y=Math.round(cv.height*starY-height*(f.model?.86:.91))
 if(f.model&&gl){
  gl.activeTexture(gl.TEXTURE0)
  const golden=blend(lum,spectral(artist*.038+showTime*.057),.56*t.skin)
  const live={slide,angle:stride*3+.19*t.zoom*cos(beat/8)+.23*t.skin*sin(beat/4),power:t.skin}
  try{Foundry.onStage47(gl,[x,cv.height-y-height,width,height],scale(golden,.79+.19*energy+.12*drive+.39*t.skin),live)}
  finally{resetStage47()}
 }
 if(!gl&&f.model)f.model.style.visibility='visible'
 const rig=f.rig,b=f.desk?cv.getBoundingClientRect():null
 const stamp=[x,y,width,height,cv.width,cv.height,b?.left,b?.top,b?.width,b?.height].join('/')
 if(f.stamp!==stamp){
  const sx=(b?.width??window.innerWidth)/cv.width,sy=(b?.height??window.innerHeight)/cv.height
  const clip=Math.max(0,(y+height-cv.height*.351)*sy)
  rig.style.cssText='position:fixed;left:'+((b?.left||0)+x*sx)+'px;top:'+((b?.top||0)+y*sy)+'px;width:'+width*sx+'px;height:'+height*sy+'px;transform:none;clip-path:inset(0 0 '+clip+'px 0)'
  f.stamp=stamp
 }
 if(!s.cart)pit48(s,h,center,base,close,beat,move)
 toss52(starX,starY,event)
 flush(false)
}

function pixel(x,y){return [x*2-1,1-y*2,1]}
function xyz(x,h,z){let w=1+2.2*z;return [.22*x,-.64*w+2*railPitch*z+2*sy*h,w]}
function sx(p){return (.5+.5*p[0]/p[2])*cv.width}
function syy(p){return (.5-.5*p[1]/p[2])*cv.height}
function vertex(p,c,a,u,v,f){
 verts[ptr++]=p[0];verts[ptr++]=p[1];verts[ptr++]=p[2]
 verts[ptr++]=c[0];verts[ptr++]=c[1];verts[ptr++]=c[2];verts[ptr++]=a
 verts[ptr++]=u;verts[ptr++]=v;verts[ptr++]=f
}
function quad(a,b,c,d,tint,alpha=1,f=0,end=tint){
 if(alpha<.002)return
 if(ctx){
  if(f===1){ctx.drawImage(back,0,0,cv.width,cv.height);return}
  if(f===2){
   let x=(sx(a)+sx(c))/2,y=(syy(a)+syy(c))/2,rx=abs(x-sx(a)),ry=abs(y-syy(a))
   if(!rx||!ry)return
   ctx.save();ctx.translate(x,y);ctx.scale(rx,ry)
   let g=ctx.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,css(tint,alpha));g.addColorStop(.45,css(tint,.44*alpha));g.addColorStop(1,css(tint,0))
   ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore();return
  }
  ctx.beginPath();ctx.moveTo(sx(a),syy(a));ctx.lineTo(sx(b),syy(b));ctx.lineTo(sx(c),syy(c));ctx.lineTo(sx(d),syy(d));ctx.closePath()
  if(f>=3||end!==tint){
   let g=ctx.createLinearGradient(sx(a),syy(a),sx(d),syy(d))
   g.addColorStop(0,css(tint,alpha));g.addColorStop(1,css(end,f>=3?0:alpha));ctx.fillStyle=g
  }else ctx.fillStyle=css(tint,alpha)
  ctx.fill();return
 }
 if(ptr+60>=verts.length)flush(additive)
 let left=f>1?-1:0,top=f===2?-1:0
 vertex(a,tint,alpha,left,top,f);vertex(b,tint,alpha,1,top,f);vertex(c,end,alpha,1,1,f)
 vertex(a,tint,alpha,left,top,f);vertex(c,end,alpha,1,1,f);vertex(d,end,alpha,left,1,f)
}
function flush(add=false){
 if(gl&&ptr){
  gl.bufferSubData(gl.ARRAY_BUFFER,0,verts.subarray(0,ptr));gl.drawArrays(gl.TRIANGLES,0,ptr/10)
 }
 ptr=0;additive=add
 if(gl)gl.blendFunc(gl.SRC_ALPHA,add?gl.ONE:gl.ONE_MINUS_SRC_ALPHA)
 else ctx.globalCompositeOperation=add?'lighter':'source-over'
}
function halo(x,y,w,h,c,a){
 quad(pixel(x-w,y-h),pixel(x+w,y-h),pixel(x+w,y+h),pixel(x-w,y+h),c,a,2)
}
function strip(x0,x1,z0,z1,h,c,a=1,end=c){
 quad(xyz(x0,h,z0),xyz(x1,h,z0),xyz(x1,h,z1),xyz(x0,h,z1),c,a,0,end)
}
function line(x,y,x2,y2,r,tint,a){
 let dx=(x2-x)*aspect,dy=y2-y,d=Math.hypot(dx,dy)||1,nx=dy/d*r/aspect,ny=-dx/d*r
 quad(pixel(x+nx,y+ny),pixel(x-nx,y-ny),pixel(x2-nx,y2-ny),pixel(x2+nx,y2+ny),tint,a)
}
let set41=-1
// The season sets use the same concert batch and the same musical clock
// as the other venues. No Canvas texture is uploaded during a song.
const seaPalette=new Map()
function seaInk(hex){
 let c=seaPalette.get(hex)
 if(!c){
  const n=parseInt(hex.slice(1),16)
  c=C(n>>16,(n>>8)&255,n&255);seaPalette.set(hex,c)
 }
 return c
}
const seaPoint=(x,y)=>pixel(x/320,y/200)
const tidePass={
 box(x,y,w,h,c,a=1){quad(seaPoint(x,y),seaPoint(x+w,y),seaPoint(x+w,y+h),seaPoint(x,y+h),seaInk(c),a*.86)},
 line(x,y,u,v,w,c,a=1){line(x/320,y/200,u/320,v/200,w/400,seaInk(c),a*.86)},
 quad(x,y,u,v,w,z,p,q,c,a=1){quad(seaPoint(x,y),seaPoint(u,v),seaPoint(w,z),seaPoint(p,q),seaInk(c),a*.86)},
 glow(x,y,r,c,a=1){halo(x/320,y/200,r/320,r/200,seaInk(c),a*.86)}
}
function seasonStage(){
 const rise=max(drop,clamp(1-(clock-burst)*1.3)*.82)
 Worlds.current(set41,tidePass,fx?showTime:0,fx?downbeat:0,fx?show:.2,fx?rise:0,eye)
 // Lower contrast only inside the highway. Prevent a moving beam under
 // the far lane or a bright fish from being read as a playable note.
 quad(pixel(.416,.212),pixel(.584,.212),pixel(.823,.95),pixel(.177,.95),black,.47)
}
function tour41(){
 const t=showTime,p=downbeat,h=.32+show*.53+p*.15,k=set41
 const rect=(x,y,w,g,c,a=1)=>quad(pixel(x,y),pixel(x+w,y),pixel(x+w,y+g),pixel(x,y+g),c,a)
 const tile=(x,y,w,g,c,a=1)=>rect(Math.round(x*320)/320,Math.round(y*200)/200,w/320,g/200,c,a)
 const lemon=C(255,220,125),sky41=C(86,233,255)
 if(k===0){
  const ox=1.12-1.9*fract(.062*t)
  for(let j=0;j<4;j++){
   const x=ox+j*.149
   tile(x,.56,46,15,C(49,23,83));tile(x,.56,46,1,sky41);tile(x,.61,46,2,rose)
   for(let u=0;u<6;u++)tile(x+.008+.022*u,.575,5,5,u%3?lemon:sky41)
   tile(x,.608,2,3,white)
  }
  for(let i=0;i<55;i++)tile(fract(.013*t+.618*i),.69+.2*fract(i*.41),3+i%6,1,i%2?sky41:rose,.35+.32*cos(i+t*2))
 }else if(k===1){
  const pine=C(16,51,26),sun=C(210,237,118)
  for(let i=0;i<3;i++){
   const x=[42,278,17][i]/320,y=([106,116,128][i]-49)/200,r=t*.87+i*3.6
   quad(pixel(x,y-.009),pixel(x,y+.009),pixel(x+.38*cos(r),y+.21*sin(r)+.09),pixel(x+.38*cos(r),y+.21*sin(r)-.07),sun,.47)
  }
  for(let i=0;i<9;i++){
   const x=fract(i*.047+t*.058),y=.17+.08*sin(i+t*.6)+.03*(i%3)
   for(let j=-2;j<3;j++)tile(x+j/320,y-.006*abs(j)*(Math.floor(t*4+i)%2?1:-1),1,1,pine)
  }
  for(let i=0;i<50;i++)tile(fract(i*.657+t*.024),.61+fract(i*.434)*.14,5,1,sun)
 }else if(k===2){
  for(let i=0;i<17;i++){
   const x=.015+i*.06,y=.938-.037*sin(i+t*2)
   halo(x,y,.044,.14,lemon,.26+.53*p)
   line(x,y,x+.15*sin(i+t),.1,.019,lemon,.15*h)
  }
  for(let i=0;i<33;i++)rect(fract(33.57*i+.004*Math.floor(t*8)),fract(7.09*i+t*.6),.001,.004,white,.4)
  if(Math.floor(t*9)%7===2)rect(.74,0,.001,1,white,.18)
 }else if(k===3){
  for(let i=0;i<69;i++){
   const x=fract(i*.731+t*.045+.02*sin(t*1.4+i)),y=fract(i*.473+t*(.063+(i%4)*.021))
   const r=.005+.004*sin(t*2+i),w=.0045*cos(t*2+i*.5)
   quad(pixel(x-r,y),pixel(x,y-w),pixel(x+r,y+r),pixel(x,y+w),i%3?C(255,169,199):white,.52+.38*h)
  }
 }else if(k===4){
  for(let i=0;i<37;i++){
   const x=fract(i*.728-t*(.51+.02*(i%5))),y=fract(i*.39+t*.245)
   line(x,y,x+.077,y-.042,.001+.0013*(i%4),i%2?lemon:sky41,.4*h)
   if(i%5===0)halo(x,y,.023,.027,white,.6)
  }
  for(let i=0;i<32;i++){const a=TAU*i/32;line(.5+.68*cos(a),.5+.73*sin(a),.5+(.48-.056*p)*cos(a),.5+(.51-.05*p)*sin(a),.0025,white,.3)}
 }else if(k===5){
  for(let j=0;j<32;j++){
   const a=t*.13+j*PI/16,r=.279+p*.03
   line(.5+r/aspect*cos(a),.294+r*sin(a),.5+(r+.11)/aspect*cos(a+.022),.294+(r+.11)*sin(a+.022),.003,lemon,.47*h)
  }
  for(let i=0;i<45;i++){
   const x=fract(.754*i+.018*sin(t+i)),y=fract(.191*i-t*.082)
   halo(x,y,.009,.02,lemon,.59*h)
  }
 }else if(k===6){
  for(let i=0;i<12;i++){
   let y=.624+.376*pow(fract(.375*t+i/12),3)
   rect(0,y,1,.003,rose,.52)
  }
  for(let i=0;i<9;i++){
   let x=fract(t*.145+.108*i),y=.13+.17*fract(i*3.8)
   line(x,y,x-.15,y,.0018,sky41,.5);halo(x,y,.028,.013,sky41,.92)
  }
 }else if(k===7){
  for(let i=0;i<9;i++){
   const x=fract(t*(.04+.005*i)+i*.42),y=.19+.38*fract(i*.708)+.04*sin(i+t),r=.046+.026*cos(t+i),a=sin(3*t+i)
   for(let j of [-1,1])quad(pixel(x-r,y+.026),pixel(x+j*r*.62,y+r*a),pixel(x+.016,y),pixel(x+r,y-.02),j>0?white:lemon,.96)
  }
 }else if(k===8){
  for(let i=0;i<67;i++){
   const x=fract(i*.373+.027*sin(i+t)),y=fract(i*.62+.04*cos(i+2*t)-.05*t)
   const q=.52+.47*cos(2.5*t+i)
   halo(x,y,.024,.041,mint,q*h);tile(x,y,1,1,lemon,q)
  }
 }else if(k===9){
  for(let i=0;i<9;i++){
   const x=fract(.089*i+.123*t),y=.42+.15*sin(i+t*2)
   tile(x-.02,y+.02,7,1,rose);tile(x,y,7,5,i%2?lemon:sky41)
   tile(x+.012,y-.01,3,2,white);tile(x+.022,y+.008,4,2,white)
   tile(x+.012,y+.01,2,2,black)
  }
  for(let i=0;i<49;i++)tile(fract(i*.316-t*.58),fract(i*4.49),i%4+1,1,white,.66)
 }
}
// The burst is emitted by the set, before the highway is drawn. Keep the
// silhouettes on the sides distinct from playable gems and their trails.
function chorus41(){
 const k=set41,e=max(drop,clamp(1-(clock-burst)*1.54)*.86)
 if(e<.02)return
 const t=1-e,sw=Math.sqrt(t),cream=C(255,228,154),ice=C(109,247,255)
 for(const d of [-1,1]){
  const u=.5+d*.335,v=.52
  const bit=(x,y,w,h,c,a=1)=>{
   x=Math.round(x*320)/320;y=Math.round(y*200)/200
   quad(pixel(x,y),pixel(x+w/320,y),pixel(x+w/320,y+h/200),pixel(x,y+h/200),c,a)
  }
  if(k===0){
   // Neon signs become a pair of jumping VU meters.
   for(let i=0;i<10;i++){
    const top=4+Math.floor((6+12*e)*(.5+.5*cos(4*showTime+i*1.7)))
    for(let j=0;j<top;j++)bit(.5+d*(.295+i*.021),.72-j*.027,5,4,j>13?cream:j>8?rose:ice,e*.92)
   }
  }else if(k===1){
   // Pixel surf rolling over the rocks under the lighthouses.
   for(let j=0;j<42;j++){
    const y=.69-e*(.028+.16*pow(.5+.5*cos(t*6+j*.27),4))
    const x=.5+d*(.245+.006*j)
    bit(x,y,2,2+(.71-y)*200,C(55,102,52),e)
    bit(x,y,2,3,C(196,219,95),e)
    if(j%4===0)bit(x,y-.045*sw,1,1,C(196,219,95),e)
   }
  }else if(k===2){
   // A brass fanfare of hand-cranked eighth notes.
   for(let i=0;i<7;i++){
    const x=u+.09*sin(i*4.7+t*6),y=.66-sw*(.26+.076*i)
    const c=i%2?cream:amber
    for(const ink of [true,false]){
     const r=ink?.012:.007,col=ink?black:c
     line(x-.009,y,x+.005,y-.006,r,col,e)
     line(x+.006,y,x+.008,y-.065,r*.45,col,e)
     line(x+.008,y-.065,x+.024,y-.046,r*.54,col,e)
    }
   }
  }else if(k===3){
   // Blossom rosettes peel away into the falling petals.
   for(let j=0;j<5;j++)for(let i=0;i<5;i++){
    const x=u+sin(j*5)*.08,y=.64-(.12+j*.11)*sw,a=i*TAU/5+t+j,r=.018+.012*sw
    line(x+r*.22*cos(a),y+r*.34*sin(a),x+r*cos(a),y+r*aspect*sin(a),r*.36,j%2?C(255,138,187):white,e*.88)
   }
  }else if(k===4){
   // Offset ink, asymmetric zig-zags and a warm paper core.
   for(let layer=0;layer<3;layer++){
    const c=[black,rose,cream][layer],x=u-.005*layer,y=v-.005*layer
    for(let i=0;i<26;i++){
     const a=i*TAU/26,b=a+TAU/26,r=(.07+sw*.18)*(1-layer*.16),s=r*(i%2?.39:1+.23*cos(i))
     const l=r*(i%2?1+.23*cos(i+1):.39)
     quad(pixel(x,y),pixel(x+cos(a)*s,y+sin(a)*s*aspect),pixel(x+cos(b)*l,y+sin(b)*l*aspect),pixel(x,y),c,e*.95)
    }
   }
  }else if(k===5){
   for(let i=0;i<19;i++){
    const a=i*TAU/19+t*.54,x=u+.14*cos(a)*sw,y=v+.36*sin(a)*sw
    halo(x,y,.016,.038,amber,e)
    line(x,y-.024,x,y+.024,.002,cream,e)
    line(x-.012,y,x+.012,y,.002,cream,e)
   }
  }else if(k===6){
   for(let i=0;i<7;i++){
    let x=.5+d*(.38+.028*i-.22*sw),w=.055
    line(x,.36,x+d*w,.48,.005,i%2?rose:ice,e)
    line(x+d*w,.48,x,.60,.005,i%2?rose:ice,e)
   }
  }else if(k===7){
   for(let i=0;i<13;i++){
    const x=u+.13*sin(i*17)*sw,y=.63-(.23+.45*fract(i*.37))*sw,a=.03*cos(t*6+i)
    quad(pixel(x,y-.065),pixel(x+a,y),pixel(x,y+.041),pixel(x-a*.2,y),i%2?white:cream,e)
    quad(pixel(x,y-.065),pixel(x-a,y+.01),pixel(x,y+.041),pixel(x,y),C(241,127,70),e)
   }
  }else{
   for(let i=0;i<22;i++){
    const a=i*2.4,r=sw*(.03+.009*i),x=u+r*cos(a),y=v+r*aspect*sin(a)
    const c=k===8?(i%2?mint:cream):(i%2?rose:ice)
    if(k===8)halo(x,y,.042,.067,mint,.52*e)
    else bit(x-.018*cos(a),y-.035*sin(a),2,2,cream,.67*e)
    bit(x-.006,y,5,1,c,e);bit(x,y-.01,1,5,c,e)
   }
  }
 }
}
// Audience on the same 320×200 grid as the four cartridge backgrounds.
// Dark, edge, midtone and light. Poche verte stays strictly within its four inks.
const fanInk41={
 0:[C(19,14,46),C(55,33,106),C(255,69,134),C(99,242,252)],
 1:[C(13,53,25),C(55,102,52),C(139,172,15),C(196,219,95)],
 8:[C(6,36,53),C(16,101,102),C(255,103,130),C(146,247,191)],
 9:[C(10,18,49),C(88,68,190),C(254,193,82),C(66,253,241)],
 11:[C(9,14,49),C(53,61,137),C(255,82,133),C(89,255,225)]
}
function crowd41(){
 const ink=fanInk41[set41],round=Math.round
 const metal=genre==='metal',rap=genre==='rap',pop=genre==='pop',blues=genre==='blues',alt=genre==='alt'
 const rave=genre==='rave',kop=genre==='kop',vigil=genre==='lantern',punk=genre==='punk',disco=genre==='disco',rodeo=genre==='rodeo'
 const pace=vigil?.25:blues?.33:metal?1:punk?.86:.5
 const beat=fx?TAU*showBeat:0
 const hype=fx?clamp(.12+.58*roar+.13*drive+.12*drop+.03*tier):0
 // x points inward from each edge. Keep the middle third clear for the lane.
 let dir=1,base=0
 function block(x,y,w,h,col){
  if(h<1||w<1)return
  const l=(base+dir*x)/320,r=(base+dir*(x+w))/320,a=y/200,b=(y+h)/200
  quad(pixel(l,a),pixel(r,a),pixel(r,b),pixel(l,b),ink[col])
 }
 for(let row=0;row<3;row++)for(let side=0;side<2;side++){
  dir=side?-1:1;base=side?320:0
  const spacing=11+2*row
  for(let j=0;j<8-row;j++){
   const fan=seats[row][j+side*26],dist=j*spacing+4+row
   const phase=beat*pace+(kop?side*PI:pop||rave?j*.87+row:metal?fan.phase*.11:fan.phase*.63)
   const nod=cos(phase),sway=sin(phase)
   const jump=pow(.5+.5*nod,2)*hype*(punk?10:kop||pop?7:blues||vigil?1:4)
   const x=dist+round(sway*hype*(disco||punk||blues?3:1)),y=155+row*17+round(fan.h*3-jump)
   const head=metal?round((1-nod)*2.5*hype):rap?round((1-nod)*1.2):0
   const u=x+(metal?head:0),v=y+head,dark=row===1?1:0,edge=dark?0:1
   const led=fan.right>.5?3:2,raise=fan.active<hype*.86+.1||j%3===1
   // Shoulders and neck stay planted while the head dips on snare hits.
   block(x-5,y+6,11,13,dark);block(x-3,y+3,7,5,dark)
   block(x-5,y+6,2,2,edge)
   block(u-4,v-3,8,8,dark);block(u-3,v-5,6,3,dark)
   block(u+1,v,2,1,led)
   if(set41===11&&(j+row)%3===0){
    // Little divers in the pixel pit exhale a chain of bubbles on the beat.
    block(u-4,v-2,9,4,0);block(u-3,v-1,7,2,3);block(u,v-1,1,2,1)
    block(u+3,v+1,2,3,1);block(u+4,v+3,2,1,3)
    for(let n=0;n<3;n++){
     const b=fract(beat/(TAU*3)+n/3+fan.phase)
     block(u+6+round(sin(7*b)),v+2-round(14*b),1,1,n%2?3:2)
    }
   }
   const reach=round((nod+1)*2*hype),hand=y-4-reach
   if(rap){
    // Snapback visor, chain and a level hand sweeping over the crowd.
    block(u-4,v-5,8,3,edge);block(u-4,v-3,11,1,led)
    block(x-2,y+6,2,1,2);block(x,y+7,2,1,2)
    if(raise){block(x+4,hand+3,2,10+reach,dark);block(x+4,hand+2,4,2,led)}
   }else if(metal){
    // Long hair whips forward. The arms stay up while the head drops.
    block(u-5,v-4,3,10,dark);block(u-6+head,v+4,3,5,edge)
    block(u-3,v-5,2,7,edge)
    if(raise){
     block(x-6,y-6,2,16,dark);block(x-7,y-7,4,3,edge)
     block(x-7,y-10,1,4,led);block(x-4,y-10,1,4,led)
    }
   }else if(pop){
    // Space buns and a wave of illuminated bracelets.
    block(u-5,v-6,3,4,dark);block(u+2,v-6,3,4,dark)
    block(u-4,v-4,8,1,2)
    if(raise)for(let i=-1;i<=1;i+=2){
     const pos=x+i*5-1
     block(pos,hand,2,y+8-hand,dark);block(pos,hand+1,2,2,led)
     block(pos,hand-2,2,3,edge)
    }
   }else if(blues){
    // Pork pie hat and a suspended, slowly swaying harmonica.
    block(u-3,v-7,6,4,dark);block(u-3,v-5,6,1,2);block(u-5,v-4,11,2,dark)
    if(raise){block(u+3,v+2,4,2,led);block(u+5,v+4,2,5,edge)}
   }else if(alt){
    // Woolly hats, vertical phone screens recording the stage.
    block(u-4,v-5,8,3,edge);block(u-2,v-6,4,1,led)
    if(raise){
     block(x-6,hand,2,y+9-hand,dark);block(x-7,hand-5,4,6,edge)
     block(x-6,hand-4,2,4,3)
    }
   }else if(rave){
    // Headphones and alternating stepped light sticks.
    block(u-3,v-5,6,1,led);block(u-5,v-2,3,4,led)
    const i=fan.side,pos=x+5*i-1,dx=round(sway*1.6)
    block(pos,hand,2,y+9-hand,dark)
    for(let n=0;n<3;n++)block(pos+n*dx,hand-n*2,2,3,led)
   }else if(kop){
    // Opposing stands alternate between scarves and two-tone flags.
    const flag=side?3:2
    block(u-4,v-3,8,2,flag);block(x-3,y+5,7,2,flag)
    if(j%3===1){
     const top=hand-9
     block(x-5,top,1,18+reach,edge)
     for(let n=0;n<3;n++){
      const yy=top+round(sin(phase*2+n)*1.3)
      block(x-4+n*3,yy,3,3,flag);block(x-4+n*3,yy+3,3,2,dark)
     }
    }else if(raise){block(x+4,hand,2,y+8-hand,dark);block(x+3,hand,4,3,flag)}
   }else if(vigil){
    // A cupped lantern sways in a slow arc instead of bobbing.
    const dx=round(sway*2),pos=x-5+dx
    block(u-4,v-4,3,8,edge);block(x-6,y+1,2,7,dark)
    if(raise){
     block(pos-1,y-4,3,7,dark);block(pos-2,y-8,5,5,2)
     block(pos-1,y-7,3,3,3);block(pos,y-9,1,1,3)
    }
   }else if(punk){
    // Sawtooth crests and staggered jumps in the pit.
    for(let n=0;n<3;n++)block(u-4+2*n,v-7-(n%2)*2,2,4+(n%2)*2,led)
    block(u-4,v+1,1,2,3)
    if(raise){block(x+4,hand,2,y+8-hand,dark);block(x+3,hand-1,4,3,edge)}
   }else if(disco){
    block(u-5,v-5,10,4,dark);block(u-3,v-7,6,2,dark)
    block(u-3,v-1,3,2,led);block(u+1,v-1,3,2,led)
    if(raise){
     const pos=x+fan.side*4
     block(pos,y+1,2,8,edge);block(pos+fan.side,y-3,2,6,edge)
     block(pos+fan.side,hand-1,1,3+reach,led)
    }
   }else if(rodeo){
    // Wide turned-up brims, bandanas, and hats lifted at each chorus.
    const brim=raise?v-4-reach:v-4
    block(u-5,brim,11,2,edge);block(u-3,brim-4,7,4,dark)
    block(u-3,brim-1,7,1,led);block(u-6,brim-1,2,2,edge);block(u+5,brim-1,2,2,edge)
    block(x-3,y+5,6,1,2);block(x-1,y+6,2,1,2)
    if(raise)block(u-5,brim+2,2,y+6-brim,dark)
   }else{
    // Short choppy hair, a tied headband and fists pumping in time.
    block(u-4,v-4,7,1,led);block(u-5,v-2,2,3,led)
    block(u-3,v-6,2,2,dark);block(u+1,v-6,2,2,dark)
    if(raise){
     block(x-6,hand,2,y+9-hand,dark);block(x-7,hand-2,4,4,edge)
     block(x-6,hand+2,2,1,led)
    }
   }
  }
 }
}

function backdrop(){
 const key=[set41,set41<0?0:Worlds.revision,theme,mode,venue,house,city?level:0,duel?.id??-1,cv.width,cv.height].join('/')
 if(key===backKey)return
 backKey=key
 if(!back)back=document.createElement('canvas')
 back.width=min(cv.width,2200);back.height=Math.round(back.width/aspect)
 let g=back.getContext('2d'),W=1600,H=W/aspect
 if(set41>=0){
  Worlds.paint(g,back.width,back.height,set41,true)
  g.fillStyle='rgba(5,4,14,.21)';g.fillRect(0,0,back.width,back.height)
  const fade=g.createLinearGradient(0,0,0,back.height)
  fade.addColorStop(0,'#060613b0');fade.addColorStop(.26,'#04031608');fade.addColorStop(.65,'#04031135');fade.addColorStop(1,'#060314bf')
  g.fillStyle=fade;g.fillRect(0,0,back.width,back.height)
  if(gl)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,back)
  return
 }
 g.scale(back.width/W,back.width/W)
 let seed=89
 function rnd(){seed=(seed*48271)%2147483647;return seed/2147483647}
 function stroke(x,y,u,v,w,col){g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()}
 function glow(x,y,r,col,a){
  let gr=g.createRadialGradient(x,y,0,x,y,r)
  gr.addColorStop(0,css(col,a));gr.addColorStop(.36,css(col,a*.5));gr.addColorStop(1,css(col,0))
  g.fillStyle=gr;g.fillRect(x-r,y-r,r*2,r*2)
 }
 function oval(x,y,w,h,col){
  g.fillStyle=col;g.beginPath();g.ellipse(x,y,w,h,0,0,TAU);g.fill()
 }
 function truss(x,y,u,v,s){
  let w=Math.hypot(u-x,v-y)
  g.save();g.translate(x,y);g.rotate(Math.atan2(v-y,u-x))
  g.fillStyle='#090910';g.fillRect(0,-s,w,s*2)
  for(let i=0;i<w-1.5*s;i+=1.6*s){
   stroke(i,-s,i+s*1.6,s,2.3,'#343342');stroke(i,s,i+s*1.6,-s,2.3,'#262637')
  }
  for(let j of [-1,1]){
   stroke(0,j*s,w,j*s,5,'#171624');stroke(0,j*s-2,w,j*s-2,.9,css(A,.45))
  }g.restore()
 }
 function polygon(pts,color){
  g.fillStyle=color;g.beginPath();for(let [x,y] of pts)g.lineTo(x,y);g.closePath();g.fill()
 }
 // Architecture is rasterised on resize or venue change. Coordinates in this
 // layer use a fixed 1600 x 1000 set so moving fixtures always meet their mounts.
 function buildHall(){
  g.save();g.scale(1,H/1000)
  const ink='#080914',coal='#110f1c',silver='#56607a',warm=C(252,171,80),ice=C(116,232,255)
  const box=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
  const arc=(x,y,a,b,u,v,t,c)=>{g.beginPath();g.ellipse(x,y,a,b,0,u,v);g.strokeStyle=c;g.lineWidth=t;g.stroke()}
  const border=(a,b,c,w)=>{for(let j=1;j<a.length;j++)stroke(a[j-1][0],a[j-1][1],a[j][0],a[j][1],w,c);if(b)stroke(...a[0],...a[a.length-1],w,c)}
  const wings=draw=>{for(let side=0;side<2;side++){g.save();if(side){g.translate(W,0);g.scale(-1,1)}draw(side);g.restore()}}
  const sky=(a,b,c)=>{
   let sky=g.createLinearGradient(0,0,0,820)
   for(let [k,t] of [[0,a],[.4,b],[.63,c],[.8,coal],[1,ink]])sky.addColorStop(k,t)
   box(0,0,W,1000,sky)
  }
  const stars=(count,south=480)=>{for(let i=0;i<count;i++){
   let x=rnd()*W,y=rnd()*south,z=pow(rnd(),4)
   oval(x,y,.4+z,.4+z,css(white,.21+.59*z))
   if(z>.96){stroke(x,y-5,x,y+5,.55,css(white,.7));glow(x,y,16,ice,.35)}
  }}
  const deck=(y,col)=>{
   box(0,y,W,820-y,ink)
   for(let i=-16;i<=16;i++)stroke(800+i*50,y,800+i*124,820,1.4,css(col,.27))
   for(let j=0;j<10;j++)stroke(0,y+j*j*2,W,y+j*j*2,1,css(col,.2))
   stroke(0,y,W,y,5,css(col,.46))
  }
  const cabinet=(x,y,n)=>{
   g.save();g.translate(x,y);g.rotate(-.084)
   for(let i=0;i<n;i++){
    const y=i*36
    polygon([[-43,y],[21,y+4],[19,y+34],[-43,y+30]],ink)
    polygon([[21,y+4],[48,y],[44,y+31],[19,y+34]],'#292737')
    stroke(-43,y,21,y+4,2,css(B,.47))
    for(let a=0;a<6;a++)stroke(-36,y+6+a*4,14,y+9+a*4,1.4,'#181625')
    stroke(29,y+10,32,y+24,6,ink)
   }
   g.restore()
  }
  const lamp=(x,y,c,r=10)=>{
   oval(x,y,r*1.4,r*1.4,ink);oval(x,y,r,r,css(c,.81));oval(x,y,r*.54,r*.54,css(white,.8))
   glow(x,y,r*5,c,.35)
  }
  if(house===0){
   sky('#050918','#21224a','#3d3054');stars(290,320)
   glow(800,310,730,A,.33)
   // Tiered stadium bowl. Rails, aisle lights and roof share the same vanishing point.
   for(let level=0;level<3;level++){
    const y=375+level*119,curve=x=>y-168*((x-800)/800)**2
    let pts=[]
    for(let x=0;x<=W;x+=25)pts.push([x,curve(x)])
    polygon([...pts,[W,830],[0,830]],level%2?'#100f1c':'#1b1a2c')
    for(let i=0;i<1700;i++){
     const x=rnd()*W,r=.9+rnd()*1.35,h=curve(x)+rnd()*83
     box(x,h,r,r*1.25,css(i%4?i%2?A:B:white,rnd()*.67))
    }
    for(let i=0;i<20;i++){let x=i*83;stroke(x,curve(x),x-20,curve(x)+83,6,ink)}
    for(let [dy,w,c] of [[99,26,ink],[92,6,css(B,.51)],[112,2,css(A,.88)]]){
     border(pts.map(([x,v])=>[x,v+dy]),false,c,w)
    }
   }
   wings(()=>{
    truss(-30,10,640,143,21);truss(29,10,130,549,19)
    truss(47,74,205,81,12)
    for(let i=0;i<3;i++){
     const x=217+125*i,y=66+25*i
     g.save();g.translate(x,y);g.rotate(.19)
     box(-50,-15,101,55,ink)
     for(let j=0;j<5;j++)for(let k=0;k<2;k++)lamp(-39+19*j,k*19,B,6.2)
     g.restore()
    }
    for(let x of [90,145])stroke(x,0,x,122,3,silver)
    cabinet(121,116,7)
    for(let i=0;i<3;i++){let x=113+i*142;box(x,546,117,47,ink);box(x+7,551,103,4,css(A,.71))}
   })
   deck(598,A)
  }else if(house===1){
   sky('#080c27','#493069','#f47c61');stars(290,302)
   glow(1030,387,380,warm,.52);oval(1082,344,59,59,'#ffe3bd')
   for(let layer=0;layer<3;layer++){
    for(let x=-30;x<W;){
     const w=21+rnd()*54+layer*13,y=145+layer*92+rnd()*214
     const c=['#392b59','#241e40','#111226'][layer]
     box(x,y,w,690-y,c);box(x,y,w*.25,690-y,'rgba(2,2,18,.19)')
     if(rnd()>.48){
      box(x+w*.2,y-13,w*.63,14,c);box(x+w*.3,y-61,2,60,c)
      box(x+w*.3-1,y-62,4,3,'#ff815e')
     }
     for(let k=6;k<w-6;k+=9)for(let h=y+8;h<532;h+=10)if(rnd()>.56)box(x+k,h,4.9,3.2,css(rnd()>.47?warm:ice,rnd()*.68))
     x+=w-1
    }
   }
   // Vary the rooftop tanks and dishes between the two wings.
   wings(side=>{
    const x=side?424:179,y=side?338:246,w=side?44:69
    for(let d of [-1,1]){
     stroke(x+d*w*.81,y,x+d*w,506,8,ink);stroke(x+d*w*.82,362,x-d*w,482,5,ink)
    }
    box(x-w,y,2*w,119,ink);oval(x,y+117,w,10,ink)
    polygon([[x-w-11,y],[x,y-50],[x+w+11,y]],ink)
    for(let i=0;i<9;i++)box(x-w+5+i*w*.23,y,3,116,'#21192b')
    for(let k=0;k<3;k++)box(x-w-3,y+16+41*k,2*w+6,6,coal)
    stroke(x+w,y,x+w,y+111,2,css(warm,.74))
    stroke(56,77,65,566,14,ink)
    for(let i=0;i<3;i++)stroke(0,113+i*34,118,109+i*34,7,ink)
    for(let i=0;i<2;i++){
     g.beginPath();g.moveTo(58,115+24*i);g.quadraticCurveTo(291,219+i*62,583,66);g.lineWidth=i+2;g.strokeStyle=ink;g.stroke()
    }
    box(0,517,680,100,ink);box(0,512,680,7,'#724560')
    for(let i=0;i<13;i++)box(i*53,528,43,8,css(B,.36))
   })
   deck(594,B)
  }else if(house===2){
   sky('#0d0911','#5a1a1b','#e84716')
   wings(()=>{
    for(let j=0;j<7;j++){
     let x=24+95*j,y=109+139*rnd(),r=32+rnd()*17
     box(x-r,y,r*2,550,'#24111b');box(x-r+5,y,3,516,'#993a24');box(x-r-3,y,r*2+6,16,ink)
     for(let i=1;i<9;i++)box(x-r,y+i*53,r*2,6,coal)
    }
    for(let i=0;i<5;i++)truss(0,93*i,620,93*i+111,9)
    glow(337,409,309,fireRed,.86)
    for(let [x,y,r] of [[302,361,161],[499,428,57],[95,226,78]]){
     oval(x,y,r+9,r+9,ink);oval(x,y,r-6,r-6,'#731c17');oval(x,y,r-17,r-17,ink)
     oval(x,y,r*.8,r*.8,'#321018');glow(x,y,r,fireRed,.97)
     arc(x,y,r*.79,r*.79,0,TAU,5,'#ff7936')
     for(let k=0;k<34;k++){
      const t=k*TAU/34;oval(x+cos(t)*r,y+sin(t)*r,3,3,'#a74f3f')
     }
    }
    for(let j=0;j<3;j++){
     let x=49+j*224
     for(let i=0;i<8+j*3;i++){
      const r=i%2?9:3
      arc(x,15*i,r,14,0,TAU,6,ink);arc(x-1,15*i,r,14,1.05,2.7,1.8,'#97482e')
     }
    }
    truss(-38,483,618,559,22);truss(5,140,197,584,20)
    for(let j=0;j<21;j++)stroke(j*32,546,j*32+19,577,14,j%2?'#c86a21':ink)
   })
   deck(582,fireRed)
  }else if(house===3){
   sky('#110d33','#5b218a','#752e74')
   for(let j=0;j<8;j++){
    const w=1230-67*j,h=751-45*j
    arc(800,654,w,h,PI,TAU,5,css(j%3?B:A,.61));arc(800,662,w,h,PI,TAU,1.6,'#fccaff')
    for(let i=0;i<71;i++){
     const t=i*PI/70
     stroke(800+w*cos(t),654-h*sin(t),800+(w+67)*cos(t),654-(h+45)*sin(t),2,'#4e3675')
     oval(800+w*cos(t),654-h*sin(t),3,3,'#ebe0ff')
    }
   }
   wings(()=>{
    for(let i=0;i<3;i++){
     const x=56+147*i,y=156+49*i
     polygon([[x,y],[x+129,y+44],[x+129,520],[x,555]],ink)
     polygon([[x+6,y+11],[x+122,y+52],[x+122,507],[x+6,539]],'#2a154c')
     stroke(x+3,y,x+3,555,4,css(B));stroke(x,y,x+126,y+44,4,css(A))
     for(let k=0;k<49;k++)stroke(x+10,y+56+k*5,x+118,y+76+k*4,2,css(B,.27))
    }
    truss(-20,583,641,535,11)
    for(let i=0;i<16;i++)lamp(i*36,574-i*2.8,i%2?B:A,6)
   })
   deck(604,A)
  }else if(house===4){
   sky('#241845','#ce4f5d','#f1ad5b')
   const sun=C(255,211,118)
   glow(436,315,350,warm,.66);oval(436,315,123,123,css(sun,.93))
   for(let i=0;i<9;i++)box(286,311+i*15,296,i+1,'#e97f58')
   for(let i=0;i<38;i++)box(rnd()*W,rnd()*408,81+rnd()*174,1+rnd()*4,'rgba(255,213,184,.21)')
   for(let j=0;j<3;j++)for(let x=-150;x<W;){
    const y=293+103*j+rnd()*128,w=60+rnd()*161,c=['#a83d48','#642739','#291831'][j]
    polygon([[x-57,650],[x-24,y+119],[x,y+106],[x+12,y+17],[x+32,y],[x+w,y+4],[x+w+23,y+138],[x+w+139,650]],c)
    for(let i=0;i<4;i++)box(x+31+11*i,y+9,3,88+rnd()*120,'rgba(255,125,78,.23)')
    x+=w+97
   }
   wings(side=>{
    for(let j=0;j<3;j++){
     const x=54+j*112,h=side?249-j*21:414-j*78,y=684-h
     stroke(x,y,x,692,4,ink)
     polygon([[x+1,y],[x+91,y+15],[x+56,y+34],[x+76,y+60],[x+2,y+50]],j%2?'#7b2447':'#192044')
     stroke(x,y,x+84,y+15,3,css(warm,.8))
    }
    for(let x of [142,340,9]){
     const y=336+rnd()*167
     stroke(x,y,x,670,23,ink);oval(x,y,11.5,11.5,ink)
     for(let d of [-1,1]){
      const h=y+(d===1?112:81)
      g.beginPath();g.moveTo(x,h);g.quadraticCurveTo(x+42*d,h,x+42*d,h-31);g.lineTo(x+42*d,h-61);g.strokeStyle=ink;g.lineWidth=16;g.stroke()
      oval(x+42*d,h-61,8,8,ink)
     }
    }
   })
   for(let d of [-1,1])stroke(1264,366,1264+71*d,620,10,ink)
   deck(634,sun)
  }else if(house===5){
   sky('#130812','#702134','#e37939')
   wings(()=>{
    for(let j=0;j<32;j++){
     const x=j*24
     polygon([[x,-20],[x+25,-20],[x+87,661],[x-91,661]],j%2?'#470f22':'#641326')
     stroke(x+12,0,x+4,533,2.2,'#9a3641')
    }
    for(let j=0;j<8;j++){
     const x=165+j*36,y=124+j*47
     polygon([[x,662],[x,y],[x+25,y-21],[x+68,662]],'#281320')
     stroke(x,y,x,658,4,'#d68445');stroke(x+8,y,x+8,658,1.6,'#ffe3a7')
     stroke(x,y,x+25,y-21,4,'#c5975f')
    }
    for(let i=0;i<15;i++){
     const a=i*.193
     stroke(282,476,282+178*cos(a),476-194*sin(a),18,'#271524')
     stroke(282,476,282+178*cos(a),476-194*sin(a),2,'#d08447')
    }
    for(let i=0;i<6;i++)arc(282,476,61+i*17,73+i*17,PI,TAU,2.5,'#df9048')
    lamp(282,476,warm,29)
    for(let i=0;i<13;i++)oval(16+i*60,-71,175,177+47*sin(i*.77),i%2?'#480c20':'#67152b')
    for(let i=0;i<3;i++)arc(322,-27,295+i*31,175+i*14,0,PI,3,'#c4894c')
    for(let j=0;j<2;j++){
     const x=96+j*389,y=238-j*64
     stroke(x,-20,x,y,4,'#4c2724')
     for(let i=-4;i<=4;i++){
      const dy=y+61-13*abs(i)
      stroke(x,y-28,x+i*13,y,2,'#d08447');stroke(x+13*i,y,x+13*i,dy,2,'#ffd07e')
      lamp(x+i*13,dy,warm,4.2)
     }
     glow(x,y+15,108,warm,.41)
    }
    for(let j=0;j<3;j++)stroke(-30,499+12*j,639,566+12*j,5,'#b47948')
   })
   deck(606,warm)
  }else if(house===6){
   sky('#05071d','#1c1844','#236883');stars(1280,612)
   glow(337,312,341,ice,.49)
   // Tilted planetary rings are split around the planet to give real occultation.
   g.save();g.translate(337,301);g.rotate(-.36)
   function rings(t){for(let i=0;i<23;i++)arc(0,0,228+i*4,33+i*1.2,t,t+PI,2+i%3,css(i%3?ice:B,.24+.46*rnd()))}
   rings(PI)
   const globe=g.createRadialGradient(-99,-121,7,-68,-101,271)
   ;['#d4fbff','#668eee','#6a3f9a','#120e39','#090b26'].forEach((v,i)=>globe.addColorStop(i*.25,v))
   oval(0,0,171,171,globe);arc(0,0,172,172,PI,TAU-.31,3,'#abedff')
   rings(0);g.restore()
   oval(1195,286,65,65,'#141336');arc(1195,286,65,65,1.75,4.5,5,'#89d0ff')
   wings(()=>{
    polygon([[0,38],[126,161],[166,482],[520,549],[647,738],[0,738]],'#0a1025')
    for(let i=0;i<3;i++){
     const x=4+41*i
     stroke(x,62+42*i,x+53,465,16,silver);stroke(x,62+42*i,x+53,465,7,ink)
     stroke(x,62+42*i,x+53,465,3,css(ice))
    }
    for(let i=0;i<12;i++){
     const x=92+i*44,y=472+7*i
     stroke(x,y,x-15,y+56,23,'#342f55');stroke(x,y,x-12,y+36,4,css(ice))
     lamp(x-17,y+62,ice,4)
    }
    truss(44,519,832,639,18)
   })
   deck(597,ice)
  }else if(house===7){
   sky('#121434','#734065','#feb779');stars(310,285)
   glow(1153,255,249,warm,.52);oval(1153,255,84,84,'#ffe0b7')
   for(let i=0;i<3;i++)for(let x=-122;x<W+200;x+=111+rnd()*112){
    const y=186+i*89+173*rnd(),w=123+192*rnd()
    polygon([[x-w,679],[x-w*.47,y+174],[x-w*.36,y+161],[x,y],[x+w*.38,y+171],[x+w*.62,y+193],[x+w,679]],['#563760','#362544','#1b1731'][i])
    polygon([[x,y],[x-w*.14,y+155],[x-w*.37,y+205],[x-w*.34,y+155]],['#cd7680','#853d56','#43273c'][i])
    if(!i)polygon([[x,y],[x-w*.18,y+85],[x-w*.07,y+62],[x-w*.05,y+113],[x+w*.04,y+68],[x+w*.18,y+88]],'#e7a595')
   }
   wings(side=>{
    const x=299,y=side?217:143
    polygon([[0,454],[69,461],[138,510],[321,520],[412,487],[466,504],[493,620],[603,725],[0,725]],ink)
    for(let d of [-1,1]){
     const u=x+106*d
     stroke(u,y,u+19*d,530,26,'#340f24');stroke(u-9,y,u-9+19*d,530,5,'#ce4936')
     stroke(u+16*d,443,u+19*d,530,36,ink)
     stroke(u-53*d,y+95,u-53*d,y+142,2,ink)
     oval(u-53*d,y+154,12,22,'#ff6f31');glow(u-53*d,y+151,47,warm,.8)
    }
    box(x-162,y+76,324,17,'#581423');box(x-162,y+76,324,4,'#ee5841')
    box(x-16,y+22,32,54,'#320e1c')
    g.beginPath();g.moveTo(x-191,y-16);g.quadraticCurveTo(x,y+42,x+191,y-16);g.lineTo(x+166,y+19);g.quadraticCurveTo(x,y+57,x-166,y+19);g.fillStyle=ink;g.fill()
    arc(x,y-12,201,47,.61,PI-.61,5,'#c33e35')
    for(let j=0;j<9;j++){
     let u=75+j*40
     stroke(u,468,u,562,7,'#3c1425')
     box(u-7,452,14,17,'#ef692d');glow(u,460,39,warm,.54)
    }
   })
   deck(604,warm)
  }else if(house===8){
   // Immersed ocean tunnel. Coral grows from both edges towards the surface.
   sky('#097990','#064867','#101635')
   for(let i=0;i<76;i++){
    const x=rnd()*W,y=rnd()*128
    polygon([[x,y],[x+32+rnd()*94,y-10],[x-40,570]],css(ice,rnd()*.067))
    oval(x,y,18+rnd()*91,1+rnd()*4,css(ice,.21))
   }
   wings(()=>{
    for(let i=0;i<3;i++){
     arc(796,654,840-i*84,634-i*58,PI,TAU,22,ink)
     arc(796,654,825-i*84,620-i*58,PI,TAU,3,css(ice,.59))
     arc(796,654,854-i*84,647-i*58,PI,TAU,6,'#156580')
    }
    for(let i=0;i<21;i++){
     const x=rnd()*634,y=330+rnd()*246
     polygon([[x-61,717],[x-15,y+56],[x,y],[x+42,y+57],[x+72,717]],i%2?'#092038':'#06162e')
    }
    const branch=(x,y,angle,n,len,col)=>{
     const u=x+len*sin(angle),v=y-len*cos(angle)
     stroke(x,y,u,v,n*3,col)
     if(n>1)for(let d of [-1,1])branch(u,v,angle*.73+d*(.16+rnd()*.77),n-1,len*(.56+.33*rnd()),col)
     else oval(u,v,2,3,'#ffaca7')
    }
    for(let i=0;i<11;i++)branch(48+i*45,603,.06,5,35+rnd()*57,i%2?'#983f75':'#115272')
    for(let j=0;j<120;j++)oval(rnd()*610,183+rnd()*378,1.35,1.6,css(ice,rnd()))
   })
   deck(615,ice)
  }else if(house===9){
   sky('#070924','#392363','#de5378')
   const sun=C(255,111,72)
   glow(815,358,470,sun,.65)
   g.save();g.beginPath();g.arc(800,364,222,0,TAU);g.clip()
   const heat=g.createLinearGradient(0,140,0,537)
   heat.addColorStop(0,'#ffefa0');heat.addColorStop(.49,'#ff7645');heat.addColorStop(1,'#ff178c')
   for(let i=0;i<18;i++)box(550,137+i*26,500,26-i*.93,heat)
   g.restore()
   for(let i=0;i<2;i++)for(let x=0;x<W;x+=38){
    const y=375+i*65+rnd()*48-abs(800-x)*.29
    box(x,y,39,600-y,i?'#130e28':'#42285c');box(x,y,3,600-y,'#b23478')
    if(rnd()>.67)stroke(x+26,y,x+26,y-43,2,ink)
    for(let j=0;j<7;j++)if(rnd()<.7)box(x+7,y+9+j*14,rnd()*25,3,'#fa8072')
   }
   box(0,480,W,172,'#150e2f')
   for(let j=0;j<490;j++)box(rnd()*W,480+rnd()*177,rnd()*147,1.7,css(j%4?B:sun,.21+rnd()*.39))
   wings(()=>{
    for(const [x,y,z] of [[425,352,.65],[198,205,1.12],[28,296,.85]]){
     g.save();g.translate(x,y);g.scale(z,z)
     g.fillStyle=ink
     g.fill(new Path2D('M-4 6 Q-158 231 -138 614 H-61 Q-112 276 7 0Z'))
     for(let k=0;k<11;k++){
      g.save();g.rotate(k*.49-2.86);g.scale(.68+.41*rnd(),.81+rnd()*.22)
      g.fill(new Path2D('M-7 6Q83 -141 246 -3 Q189 -29 162 -20L148 -46L151 -18L139 -14L116 -53L124 -13L88 -10L68 -34L70 -12L25 6Z'))
      g.restore()
     }g.restore()
    }
   })
   deck(631,B)
  }else if(house===10){
   sky('#090d1c','#4d4457','#e68465')
   glow(451,336,298,warm,.32)
   for(let x=0;x<1600;x+=32){
    let y=346+rnd()*61
    box(x,y,36,480-y,'#262635');box(x+9,y-34,4,56,'#262635');box(x+9,y-34,4,4,'#ff4237')
   }
   wings(side=>{
    for(let i=0;i<3;i++){
     g.save();g.translate(112+201*i,469);let z=1.2-.26*i
     g.scale(z,z)
     truss(-64,0,2,-271,15);truss(88,0,2,-271,14)
     truss(-154,-242,272,-322,14);truss(0,-260,0,-373,10)
     stroke(0,-372,267,-322,4,ink);stroke(0,-372,-147,-242,4,ink)
     box(-41,-252,86,46,ink);box(7,-247,28,19,'#ffad4e')
     for(let j=0;j<2;j++)stroke(178+j*27,-302,178+j*27,-190,2,ink)
     box(136,-190,114,49,'#351723');box(136,-191,114,4,'#ff6632')
     for(let j=0;j<14;j++)box(138+8*j,-182,4,38,'#712833')
     lamp(0,-372,C(255,48,40),6);g.restore()
    }
    for(let y=0;y<3;y++)for(let j=0;j<4-y;j++){
     const x=-81+j*191,v=547-y*81
     box(x,v,189,79,ink)
     for(let i=0;i<23;i++)box(x+8*i,v+3,5,73,['#422037','#1a3442','#59282d'][(y+j+side)%3])
     box(x+12,v+10,29,16,'#bda775');box(x+12,v+18,14,3,ink)
    }
    truss(0,399,645,481,8)
   })
   deck(625,warm)
  }else if(house===11){
   sky('#080e27','#1c4564','#83cfce');stars(623,393)
   glow(1124,178,180,ice,.35);oval(1124,178,59,59,'#effaff');oval(1106,166,54,54,'#264564')
   for(let j=0;j<3;j++)for(let x=-150;x<1800;x+=77+rnd()*113){
    let y=306+60*j+rnd()*88,w=126+rnd()*188
    polygon([[x-w,580],[x-w*.32,y+57],[x,y],[x+w*.24,y+30],[x+w,580]],['#33506a','#253454','#101d36'][j])
    polygon([[x,y],[x-w*.44,y+87],[x-w*.32,y+51],[x-w*.24,y+65],[x-w*.09,y+27],[x,y+66],[x+w*.08,y+23],[x+w*.28,y+41]],['#bce8ec','#6b99b3','#40577b'][j])
   }
   wings(()=>{
    for(let i=0;i<58;i++){
     let x=rnd()*685,y=607+rnd()*33,h=(1-x/755)*(94+304*rnd())
     for(let j=0;j<9;j++){
      const v=y-h+j*h*.096,w=h*(.058+j*.014)
      polygon([[x-w,v+h*.24],[x,v],[x+w,v+h*.24],[x,v+h*.205]],ink)
      stroke(x-w,v+h*.24,x,v,1.8,'#46778e')
     }
    }
    for(let i=0;i<14;i++){let x=34+i*48;stroke(x,500,x,621,8,ink);lamp(x,499,warm,5)}
   })
   deck(619,ice)
  }else if(house===12){
   sky('#160b28','#7c2339','#e17548')
   const ruby=C(250,40,76)
   // Ribbed vault, leaded lancets and a rose window cut from stained glass.
   wings(()=>{
    for(const [x,y,z] of [[523,178,.75],[306,82,1],[50,22,1.2]]){
     g.save();g.translate(x,y);g.scale(z,z)
     g.fillStyle='#090812';g.fill(new Path2D('M-122 -240H122V620H-122Z'))
     const arch=new Path2D('M0 5 Q-105 90 -99 179 V598 H99 V179 Q103 92 0 5Z')
     g.save();g.clip(arch)
     for(let i=0;i<15;i++)for(let j=0;j<6;j++){
      let u=-108+j*44,v=i*46
      polygon([[u-20,v],[u,v-42],[u+20,v],[u,v+42]],['#5d1942','#b21c42','#e34551','#cb5732','#532069'][Math.floor(rnd()*5)])
     }
     for(let j=-2;j<=2;j++)box(j*46-5,40,10,531,ink)
     for(let i=0;i<7;i++)box(-104,i*93,208,7,ink)
     g.restore();g.strokeStyle='#79545b';g.lineWidth=4;g.stroke(arch)
     for(let r of [95,68])arc(0,201,r,r,0,TAU,10,ink)
     for(let i=0;i<12;i++){
      const t=i*PI/6
      stroke(0,201,90*cos(t),201+90*sin(t),6,ink)
      oval(56*cos(t+.26),201+56*sin(t+.26),8,8,'#ffb555')
     }
     glow(0,201,182,ruby,.5);lamp(0,201,warm,19);g.restore()
    }
    for(let i=0;i<49;i++){const x=27+rnd()*607,y=491+rnd()*108;box(x,y,7,101,coal);oval(x+3,y,2,7,'#ffee7f');glow(x,y,18,warm,.84)}
   })
   deck(603,ruby)
  }else if(house===13){
   sky('#0f0821','#51213c','#ad5132')
   wings(side=>{
    for(let i=0;i<12;i++){
     let x=i*61,y=80+abs(i-5)*49
     box(x,y,56,573,'#271221');box(x+7,y,11,561,'#7a3c33');box(x+7,y,4,561,'#f7bd6b')
     stroke(x,y,x+27,y-31,5,'#ffce72');stroke(x+27,y-31,x+52,y,5,'#8c472d')
    }
    for(let i=0;i<4;i++)arc(325,331,226+14*i,226+14*i,PI*.82,PI*2.19,6,i%2?ink:'#f6a657')
    oval(325,331,220,220,ink)
    for(let r=81;r<212;r+=5)arc(325,331,r,r,0,TAU,.96,r%3?'#291a32':'#744151')
    oval(325,331,75,75,'#ed8b3a');oval(325,331,60,60,'#571f31');lamp(325,331,warm,11)
    g.save();g.translate(325,331)
    for(let q=0;q<4;q++){g.rotate(PI*.5);polygon([[0,-62],[12,-21],[0,-12],[-12,-21]],'#ffd474')}
    g.restore()
    stroke(538,143,499,327,28,ink);stroke(538,143,499,327,11,'#ce864b');lamp(538,143,warm,15)
    polygon([[482,306],[515,326],[466,353],[449,336]],'#ffd374')
    box(0,544,722,78,ink)
    for(let j=0;j<39;j++){box(j*18,552,14,45,'#eddac2');if(j%7!==1&&j%7!==4)box(j*18+11,548,9,30,ink)}
   })
   deck(609,warm)
  }else if(house===14){
   sky('#081620','#04584d','#86a539')
   wings(side=>{
    for(let i=0;i<9;i++)for(let j=0;j<9;j++){
     const x=54+76*i,y=76*j+(i%2)*38
     const cell=Array.from({length:6},(_,k)=>[x+48*cos(k*PI/3),y+42*sin(k*PI/3)])
     polygon(cell,'#061622');border(cell,true,css(ice,.33*rnd()),3)
     if((i+j)%4===0){
      oval(x,y,29,29,'#173139');arc(x,y,25,25,0,TAU,5,ink);oval(x,y,11,11,'#1e6861')
     }else for(let q=0;q<8;q++)box(x-16,y-15+q*4,33,2,'#0a2331')
    }
    for(let u of [175,413]){
     let y=u<300?255:402
     for(let j=0;j<18;j++){
      const r=160-7*j
      oval(u,y,r,r,j%3?'#0d2732':ink)
      if(j%6===0)arc(u,y,r,r,0,TAU,3,'#64caa0')
     }
     lamp(u,y,C(185,255,20),24)
    }
   });deck(625,ice)
  }else{
   sky('#171542','#a55e8d','#ffcc99');stars(180,272)
   glow(339,286,266,warm,.5)
   for(let j=0;j<3;j++)for(let i=0;i<133;i++){
    let x=rnd()*W,y=370+j*106+64*sin(x*.009)+42*rnd()
    oval(x,y,37+rnd()*127,25+rnd()*64,['#eda581','#925278','#453563'][j])
   }
   wings(side=>{
    for(let j=0;j<3;j++){
     const x=133+j*196,y=468+side*43+44*sin(3*j+1),w=137-j*26
     polygon([[x-w,y],[x-w*.67,y-32],[x+w*.6,y-17],[x+w,y],[x+w*.57,y+63],[x+3,y+w*1.94],[x-w*.56,y+54]],'#271932')
     polygon([[x-w,y],[x,y+19],[x+6,y+w*1.83]],'#4f2949')
     stroke(x-w,y,x+w,y,5,'#ffb248')
     for(let i=-2;i<=2;i++){
      const h=44+rnd()*49,u=x+i*27
      box(u-11,y-h,25,h,'#241a3d')
      polygon([[u-15,y-h],[u,y-h-42],[u+15,y-h]],'#853953')
      for(let v=0;v<4;v++)box(u-5,y-h+8+v*10,6,6,'#f9bc6a')
     }
    }
   });deck(636,warm)
  }
  // Protect the hit highway and the top HUD against bright skies.
  const veil=g.createLinearGradient(0,0,0,711)
  ;[[0,.77],[.14,.22],[.29,.02],[.61,.05],[1,.49]].forEach(([p,a])=>veil.addColorStop(p,css(black,a)))
  box(0,0,W,715,veil)
  g.restore()
 }
 if(house>=0)buildHall()
 else{
 g.fillStyle='#080911';g.fillRect(0,0,W,H)
 glow(800,.38*H,750,A,.26);glow(800,.19*H,250,B,.47)
 // Venue scenery is baked once so all the per-frame budget is spent on the music.
 if(mode==='tour'&&venue===0){
  for(let j=0;j<Math.ceil(H/25);j++){
   for(let x=(j%2)*-32;x<W;x+=64){
    g.fillStyle=css(blend(C(32,25,31),A,rnd()*.17),.84)
    g.fillRect(x,j*25,61,22)
    stroke(x,j*25,x+61,j*25,1,css(B,.15))
   }
  }
  for(let x of [80,430,1170,1520]){
   let y=(148+x%115)/1600*H
   stroke(x,0,x,y,4,'#08080d')
   g.fillStyle='#100e11';g.fillRect(x-12,y-9,24,20)
   oval(x,y+15,16,24,css(B,.96));glow(x,y+10,115,B,.44)
   oval(x,y+15,9,16,css(white,.88))
  }
 }
 if(mode==='tour'&&venue===1){
  for(let i=0;i<2;i++){
   g.save()
   if(i){g.translate(W,0);g.scale(-1,1)}
   truss(36,-12,330,.61*H,29);truss(-14,.56*H,382,-22,24)
   truss(93,-12,93,.64*H,28)
   for(let j=0;j<6;j++){
    let y=.27*H+j*35
    stroke(0,y,200,y-80,16,css(A,.41));stroke(0,y,200,y-80,5,css(B,.29))
   }
   g.restore()
  }
 }
 if(mode==='tour'&&venue===2){
  g.fillStyle='#11152e';g.fillRect(0,0,W,H*.64)
  glow(800,H*.36,930,A,.44)
  for(let i=0;i<520;i++){
   let r=rnd()*1.4
   oval(rnd()*W,rnd()*.47*H,r,r,css(white,rnd()*.72))
  }
  glow(W*.77,H*.19,134,B,.48)
  oval(W*.77,H*.19,46,46,css(white,.87))
  oval(W*.777,H*.183,43,43,'#2b2a40')
  for(let j=0;j<3;j++){
   g.beginPath();g.moveTo(0,H*.73)
   for(let x=0;x<=W;x+=40)g.lineTo(x,H*(.2+.087*j+rnd()*.092+.057*sin(x*.023+j)))
   g.lineTo(W,H*.73);g.fillStyle=css(blend(C(9,10,23),A,.14-j*.052));g.fill()
  }
 }
 if(mode==='tour'&&venue===3){
  glow(800,.175*H,670,B,.26)
  for(let row=0;row<10;row++){
   const r=270+row*24
   g.beginPath();g.ellipse(800,.51*H,r*1.38,r,0,0,TAU)
   g.strokeStyle=css(row%2?B:A,row%3===0?.65:.28);g.lineWidth=row%3===0?3:1;g.stroke()
   for(let j=0;j<130;j++){
    const a=PI+j*PI/130
    oval(800+cos(a)*r*1.38,.51*H+sin(a)*r,3.7,3.7,css(j%3?B:A,rnd()*.74+.16))
   }
  }
 }
 if(theme==='neon'&&!quiet){
  // A striped artificial sun behind the truss.
  g.save();g.translate(800,.277*H);let r=H*.18
  g.beginPath();g.arc(0,0,r,0,TAU);g.clip()
  for(let j=0;j<30;j++){
   g.fillStyle=css(blend(B,A,j/22),.73)
   g.fillRect(-r,-r+j*r/15,r*2,r/15*(1-j/36))
  }
  g.restore();glow(800,H*.29,H*.35,A,.24)
 }
 if(danger){
  for(let side of [-1,1]){
   glow(800+side*720,H*.5,620,A,.43)
   for(let j=0;j<45;j++){
    let x=800+side*795,y=j*25
    stroke(x,y,x-side*17,y+14,10,css(A,.7))
   }
  }
 }

 if(city){
  // A skyline built up from the low winter haze to the high-rise silhouettes.
  let high=level===2,horizon=H*.55
  const sky=g.createLinearGradient(0,0,0,H)
  ;[[0,'#030616'],[.13,high?'#211b4f':'#0a1c3c'],[.33,high?'#554b9c':'#315d88'],[.51,'#82d2e5'],[.555,'#183348'],[.69,'#0d2136'],[1,'#030719']].forEach(([k,v])=>sky.addColorStop(k,v))
  g.fillStyle=sky;g.fillRect(0,0,W,H)
  for(let j=0;j<640;j++){
   let x=rnd()*W,y=rnd()*horizon,r=rnd()*1.45
   oval(x,y,r,r,css(white,rnd()*.54))
  }
  // Haloed moon with windblown ribbons of cloud crossing the surface.
  let mx=800,my=H*.243,R=H*.143
  glow(mx,my,R*3.6,A,.64);glow(mx,my,R*1.65,white,.39)
  g.save();g.beginPath();g.arc(mx,my,R,0,TAU);g.clip()
  let lunar=g.createLinearGradient(mx-R,my-R,mx+R,my+R)
  lunar.addColorStop(0,'#ffffff');lunar.addColorStop(.62,'#82daf5');lunar.addColorStop(1,'#5770ab')
  g.fillStyle=lunar;g.fillRect(mx-R,my-R,R*2,R*2)
  for(let j=0;j<220;j++){
   let r=R*(.02+rnd()*.13)
   oval(mx+R*(2*rnd()-1),my+R*(2*rnd()-1),r,r,css(B,.018+.075*rnd()))
  }
  g.restore()
  for(let j=0;j<40;j++){
   let x=rnd()*W,y=H*(.075+rnd()*.22),k=45+140*rnd()
   g.save();g.translate(x,y);g.scale(1,.024+.087*rnd());glow(0,0,k,C(22,58,95),rnd()*.6);g.restore()
  }
  const red=C(255,91,111)
  for(let j=0;j<3;j++){
   for(let x=-50;x<W;){
    const w=(15+52*rnd())*(.76+j*.2),h=H*(.053+(2-j)*.049+.248*pow(rnd(),2.4)),y=horizon-h
    const tint=blend(C(3,11,24),C(78,126,183),[.51,.29,.08][j])
    g.fillStyle=css(tint);g.fillRect(x,y,w,h);g.fillRect(x+w*.19,y-7,w*.38,9)
    g.fillStyle=css(black,.43);g.fillRect(x+w*.71,y,w*.29,h)
    stroke(x,y,x+w,y,1.4,css(A,.34))
    if(rnd()>.7){
     stroke(x+w*.5,y,x+w*.5,y-31,2,css(tint))
     oval(x+w*.5,y-31,1.6,1.6,css(red));glow(x+w*.5,y-31,12,red,.77)
    }
    const step=[6,7,9][j]
    for(let v=y+6;v<horizon;v+=step)for(let u=x+4;u<x+w-5;u+=step){
     if(rnd()>.42)continue
     g.fillStyle=css(rnd()>.91?C(247,193,168):A,rnd()*.57+.08);g.fillRect(u,v,step*.48,step*.45)
    }
    if(w>52)stroke(x+w*.71,y,x+w*.71,horizon,1,css(B,.8))
    x+=w+2
   }
   glow(800,horizon,460,A,.17)
  }
  stroke(0,horizon,W,horizon,3,css(A,.6))
  // Reflected lights on the dark canal.
  for(let i=0;i<58;i++){
   let x=rnd()*W,c=rnd()>.75?C(255,172,101):A
   glow(x,horizon,33,c,.36)
   for(let j=0;j<27;j++){
    let u=x+(rnd()-.5)*22,y=horizon+pow(j,1.59)
    stroke(u,y,u+3+rnd()*(3+j*.96),y,.8+rnd()*2,css(c,(1-j/27)*rnd()*.52))
   }
  }
  if(level>0){
   const y=.58*H
   for(let x of [365,1235]){
    let ty=.204*H
    polygon([[x-26,y+64],[x-12,ty],[x+13,ty],[x+29,y+64]],'#081222')
    stroke(x-12,ty,x-26,y+64,3,css(A,.72))
    stroke(x,ty,x+9,y+64,3,css(B,.52))
    glow(x,ty,30,red,.7);oval(x,ty,3,3,css(red))
    for(let j=-10;j<=10;j++){
     const dx=j*32
     stroke(x+Math.sign(dx)*8,ty+26+(10-abs(j))*9,x+dx,y,1.5,css(A,.41))
    }
   }
   stroke(0,y,W,y,14,'#050c16');stroke(0,y-8,W,y-8,2,css(A,.93))
   for(let x=0;x<W;x+=37){
    stroke(x,y-8,x,y-20,2,'#111d30')
    oval(x,y-20,2,1.5,css(white,.94));glow(x,y-20,14,A,.85)
   }
  }
  // Foreground geometric ice catches stray light below the HUD.
  for(let j=0;j<(high?43:24);j++){
   const x=rnd()*W,base=H*1.034,h=H*(.06+rnd()*(high?.29:.12)),u=x+(rnd()-.5)*.5*h
   polygon([[x-.27*h,base],[u,base-h],[x,base]],'#0d213b')
   polygon([[x+.23*h,base],[u,base-h],[x,base]],high?'#3a4981':'#183453')
   stroke(x-.27*h,base,u,base-h,1.5,css(A,.74))
  }
 }
 // The guitar study uses an annotated blueprint instead of a live crowd.
 if(mode==='tutorial'){
  g.fillStyle='#071629';g.fillRect(0,0,W,H)
  for(let j=0;j<80;j++){
   const c=j%5?'#0c2036':'#102b45'
   stroke(25*j,0,25*j,H,1,c);stroke(0,25*j,W,25*j,1,c)
  }
  for(let j=0;j<17;j++)for(let k=0;k<Math.ceil(H/100);k++){
   let x=j*100,y=k*100
   stroke(x-5,y,x+5,y,1,'#2a4c66');stroke(x,y-5,x,y+5,1,'#2a4c66')
  }
  for(let d of [-1,1]){
   let x=800+d*492,y=H*.53
   glow(x,y,H*.45,A,.14)
   for(let j of [118,201,212,260]){
    g.beginPath();g.arc(x,y,j,0,TAU);g.strokeStyle=css(A,.24);g.lineWidth=1.5;g.stroke()
   }
   g.save();g.translate(x,y);g.rotate(-d*.33)
   function outline(points,width=2){
    g.beginPath();for(let [u,v] of points)g.lineTo(u,v);g.closePath()
    g.strokeStyle=css(A,.56);g.lineWidth=width;g.stroke()
   }
   outline([[-31,-266],[31,-266],[40,361],[-40,361]])
   outline([[-31,-266],[-61,-300],[-62,-451],[56,-360],[61,-311],[31,-266]])
   for(let j=0;j<15;j++){
    let y=-266+j*52-j*j*.55
    stroke(-31-j*.6,y,31+j*.6,y,1.5,css(A,.56))
    if([2,4,6,8,11].includes(j))oval(0,y+19,6,6,css(white,.42))
   }
   for(let j=0;j<6;j++){
    let u=-25+j*10,v=-417+j*8
    stroke(u,-266,u*1.34,359,1.2,css(A,.54))
    stroke(u,-266,-47,v,1.2,css(A,.49))
    oval(-47,v,4,4,css(A,.8))
   }
   for(let j=0;j<5;j++){
    let y=-243+j*51-j*j*.5
    glow(0,y,33,colors[j],.37);oval(0,y,8,8,css(colors[j],.69))
   }
   g.restore()
  }
 }
 // Practice room. Acoustic foam, a wooden floor, rack equipment and wall lamps.
 if(mode==='practice'){
  g.fillStyle=mode==='tutorial'?'#162133':'#251e1a';g.fillRect(0,0,W,H)
  for(let x=0;x<W;x+=64){
   for(let y=0;y<H*.65;y+=64){
    let vertical=(x+y)%128===0
    for(let j=0;j<7;j++){
     let col=vertical?'#16181d':'#282930'
     let n=j*9
     if(vertical){stroke(x+n,y,x+n,y+61,8,col);stroke(x+n+4,y,x+n+4,y+61,1,'#383942')}
     else{stroke(x,y+n,x+61,y+n,8,col);stroke(x,y+n+3,x+61,y+n+3,1,'#44454c')}
    }
   }
  }
  let floor=g.createLinearGradient(0,H*.58,0,H)
  floor.addColorStop(0,'#382b25');floor.addColorStop(1,'#100e13')
  g.fillStyle=floor;g.fillRect(0,H*.58,W,H)
  for(let j=-32;j<=32;j++){
   stroke(800+j*53,H*.58,800+j*160,H,2,'#120f14')
   stroke(801+j*53,H*.58,801+j*160,H,1,'#4a3931')
  }
  stroke(0,H*.58,W,H*.58,18,'#0d0b0f')
  stroke(0,H*.58-10,W,H*.58-10,2,css(A,.68))
  for(let x of [201,1399]){
   let y=H*.23
   stroke(x,0,x,y,6,'#07060a')
   glow(x,y,181,B,.43)
   oval(x,y,54,17,css(B,.56))
   polygon([[x-61,y],[x-38,y-36],[x+38,y-36],[x+61,y]],'#0e0d10')
   stroke(x-60,y,x+60,y,4,css(white,.93))
  }
 }
 // Custom scenery in mirrored side wings.
 for(let side=0;side<2;side++){
  g.save();if(side){g.translate(W,0);g.scale(-1,1)}
  if(mode==='practice'||mode==='tour'&&venue===0){
   let stack=mode==='tutorial'?1:2
   for(let n=0;n<stack;n++){
    let x=110+n*195,y=.64*H-(n===0?1:.76)*285
    let h=.64*H-y
    g.fillStyle='#100f13';g.fillRect(x-6,y-7,194,h+7)
    g.fillStyle='#2a292e';g.fillRect(x,y,181,h-9)
    g.fillStyle='#111116';g.fillRect(x+6,y+6,169,h-26)
    for(let j=0;j<4;j++){
     let xx=x+48+(j%2)*85,yy=y+40+Math.floor(j/2)*84
     oval(xx,yy,39,39,'#22232b');oval(xx,yy,36,36,'#0b0b0e')
     oval(xx,yy,28,28,'#212127');oval(xx,yy,13,13,'#09080c')
    }
    for(let v=y+7;v<y+h-20;v+=4)stroke(x+6,v,x+175,v,1,'#37363c')
    g.fillStyle='#232327';g.fillRect(x+8,y-41,162,34)
    g.fillStyle='#161519';g.fillRect(x+12,y-37,154,25)
    stroke(x+12,y-16,x+165,y-16,6,'#8a7354')
    for(let j=0;j<10;j++)oval(x+26+j*13,y-17,3,3,'#171219')
    glow(x+155,y-18,11,A,.85)
   }
   // Mic stand catches the room light.
   let x=424
   stroke(x,.67*H,x,.35*H,7,'#0a090b')
   stroke(x-2,.67*H,x-2,.35*H,1,css(B,.74))
   for(let d of [-1,1])stroke(x,.64*H,x+d*53,.7*H,7,'#08080b')
   stroke(x-32,.396*H,x+58,.27*H,6,'#0a0a10')
   stroke(x+46,.274*H,x+97,.272*H,14,'#070709')
   oval(x+104,.272*H,13,10,'#34343a')
   stroke(x+98,.261*H,x+111,.262*H,2,css(B,.72))
   g.restore();continue
  }
  if(mode==='tour'&&venue===1){
   // Brick smokestacks and striped vents in the mill.
   for(let j=0;j<3;j++){
    let x=205+j*91,y=H*(.15+.06*cos(j*4))
    polygon([[x-38,y],[x+38,y],[x+51,H*.62],[x-51,H*.62]],'#15131d')
    for(let n=0;n<15;n++)stroke(x-36,y+14+n*26,x+36,y+14+n*26,3,n%3===0?'#3f3432':'#242022')
    stroke(x-40,y,x+40,y,12,'#302c34');stroke(x-38,y-7,x+38,y-7,3,css(B,.93))
    glow(x,y,94,B,.29)
   }
   for(let j=0;j<5;j++){
    let y=H*.34+j*47
    stroke(98,y,376,y+58,14,'#08080c')
    stroke(98,y-7,376,y+51,2,css(A,.56))
   }
   truss(440,0,440,H*.66,21)
   truss(489,.19*H,819,.13*H,16)
   g.restore();continue
  }
  if(danger){
   // Heavy steel chains, horned skull and broken wings.
   let x=268,y=.32*H
   for(let j=0;j<2;j++){
    let u=68+j*386
    for(let k=0;k<H*.67;k+=25){
     g.beginPath();g.ellipse(u,k,11,20,j?-.18:.18,0,TAU)
     g.strokeStyle='#141319';g.lineWidth=8;g.stroke()
     g.strokeStyle='#683339';g.lineWidth=2;g.stroke()
    }
   }
   glow(x,y,250,A,.56)
   g.save();g.translate(x,y);g.scale(.88,.88)
   for(let d of [-1,1]){
    g.save();g.scale(d,1)
    for(let k=0;k<5;k++){
     let dy=k*27
     polygon([[42,18+dy],[231-k*23,-116+dy*1.38],[201-k*23,-49+dy*1.35],[59,38+dy]],'#0c090e')
     stroke(54,18+dy,231-k*23,-116+dy*1.38,3,css(A,.8))
    }
    polygon([[52,-21],[120,-97],[105,-168],[96,-108],[14,-42]],'#11080b')
    stroke(120,-97,105,-168,2,css(B,.76))
    g.restore()
   }
   polygon([[-94,-50],[-60,-96],[0,-115],[60,-96],[94,-50],[83,29],[48,52],[39,96],[-39,96],[-48,52],[-83,29]],'#160a0e')
   polygon([[-77,-48],[-52,-86],[0,-98],[52,-86],[77,-48],[65,23],[34,41],[26,84],[-26,84],[-34,41],[-65,23]],'#502329')
   for(let d of [-1,1]){
    polygon([[d*12,-8],[d*69,-41],[d*54,6],[d*20,12]],css(A,.9))
    glow(d*39,-6,34,A,.7)
   }
   polygon([[0,10],[12,36],[-12,36]],'#150a0f')
   for(let j=-2;j<=2;j++)stroke(j*12,60,j*12,93,6,'#13090e')
   g.restore();g.restore();continue
  }
  if(mode==='arcade'&&theme==='volt'){
   // High-voltage spires above the amp stacks.
   let x=194,y=.21*H
   polygon([[x-22,y],[x+22,y],[x+72,H*.6],[x-72,H*.6]],'#090e14')
   for(let j=0;j<12;j++){
    let v=y+j*21
    oval(x,v,60+j*2,11,'#0a1522')
    stroke(x-59-j*2,v,x+59+j*2,v,3,css(A,.68))
   }
   stroke(x,y,x,y-84,11,'#131625');glow(x,y-82,90,A,.57)
   oval(x,y-84,20,17,css(white,.89))
  }
  if(mode==='arcade'&&theme==='neon'){
   for(let j=0;j<19;j++){
    let x=j*31,y=(.22+rnd()*.19)*H
    g.fillStyle='#100e20';g.fillRect(x,y,30,.28*H)
    stroke(x,y,x+30,y,3,css(j%3?A:B,.68))
    if(j%4===1)stroke(x+12,y,x+12,y-54,2,css(A,.67))
    for(let k=0;k<28;k++)if(rnd()<.63)stroke(x+5,y+8+k*7,x+15,y+8+k*7,1.9,css(B,rnd()*.74))
   }
   g.restore();continue
  }
  if(mode==='tour'&&venue===2){
   for(let j=0;j<22;j++){
    let x=j*20,y=H*(.35+.11*rnd())
    stroke(x,y,x,.75*H,7,'#070b15')
    for(let k=0;k<6;k++)polygon([[x-6-k*4,y+37+k*25],[x,y+k*24],[x+6+k*4,y+37+k*25]],'#070c15')
   }
   truss(436,.57*H,436,.12*H,15)
   truss(416,.12*H,799,.12*H,15)
   g.restore();continue
  }
  if(mode==='tour'&&venue===3){
   truss(368,.56*H,510,.15*H,22)
   truss(510,.15*H,810,.15*H,11)
   g.restore();continue
  }
  g.restore()
 }

 const fullRig=mode==='arcade'&&theme!=='neon'&&!city
 if(fullRig)for(let i=0;i<2;i++){
  g.save();if(i){g.translate(W,0);g.scale(-1,1)}
  glow(395,.43*H,340,B,.16)
  for(let j=0;j<6;j++){
   let x=190+j*82,y=H*(.41-.032*j)
   g.fillStyle='#0d0c14';g.fillRect(x,y,72,.34*H)
   g.fillStyle=css(A,.47);g.fillRect(x,y,72,1.6)
   for(let n=0;n<34;n++){
    let alpha=.12+.08*sin(j+n*.35)
    g.fillStyle=css(A,alpha);g.fillRect(x+4,y+4+n*6,64,4)
   }
   for(let n=0;n<2;n++){
    let dy=y+38+n*73
    oval(x+36,dy,32,32,'#100f18');oval(x+36,dy,29,29,'#26212d')
    oval(x+36,dy,25,25,'#11101a');oval(x+36,dy,11,11,'#25222d')
    oval(x+36,dy+2,10,10,'#0c0b11')
   }
  }
  truss(460,.55*H,460,.15*H,13);truss(215,.55*H,215,-15,16)
  truss(-10,-4,510,.15*H,12);truss(510,.15*H,812,.15*H,9)
  for(let n=0;n<3;n++){
   let x=265+n*68,y=.074*H+n*12
   g.fillStyle='#07060c';g.fillRect(x-19,y-4,38,28);oval(x,y+22,18,10,'#242034')
   oval(x,y+23,14,7,css(A,.74));glow(x,y+24,65,A,.4)
  }
  for(let n=0;n<6;n++){
   let x=510+n*41,y=H*.169
   g.fillStyle='#100f18';g.fillRect(x-13,y-6,26,18)
   oval(x,y+11,10,5,css(B,.85));glow(x,y+11,25,B,.52)
  }
  for(let n=0;n<3;n++){
   let y=H*.24+n*24
   stroke(492,y,573,y+44,10,css(A,.86));stroke(573,y+44,655,y,10,css(A,.86))
   stroke(492,y,573,y+44,2,css(white,.8));stroke(573,y+44,655,y,2,css(white,.8))
  }
  g.restore()
 }
 if(!quiet&&!city)for(let i=0;i<1200;i++){
  let x=rnd()*W,y=H*(.25+.45*rnd()),r=rnd()
  g.fillStyle=css(rnd()>.5?A:B,.45*r);g.fillRect(x,y,r*2,r*2)
 }
 }
 let shade=g.createRadialGradient(800,H*.46,H*.1,800,H*.46,865)
 shade.addColorStop(0,'rgba(3,4,10,0)');shade.addColorStop(1,city?'rgba(2,6,16,.63)':'rgba(3,4,10,.79)')
 g.fillStyle=shade;g.fillRect(0,0,W,H)
 if(gl)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,back)
}
// Two transparent sprite strips store hand-drawn heads and gesture shapes.
// Upper arms, elbows, forearms and hands are articulated at run time.
let fans,fanTexture,roar=0,drop=0,approval=.5
const houseGold=C(255,188,39)
function fanArt(){
 if(fans)return
 fans=document.createElement('canvas');fans.width=1280;fans.height=448
 const g=fans.getContext('2d')
 const oval=(x,y,w,h)=>{g.beginPath();g.ellipse(x,y,w,h,0,0,TAU);g.fill()}
 function pen(x,y,u,v,w,c){g.beginPath();g.lineWidth=w;g.lineCap='round';g.strokeStyle=c;g.moveTo(x,y);g.lineTo(u,v);g.stroke()}
 for(let j=0;j<8;j++){
  g.save();g.translate(160*j+80,0);g.beginPath();g.rect(-79,0,158,448);g.clip()
  const body=g.createLinearGradient(0,13,0,190);body.addColorStop(0,'#434343');body.addColorStop(.1,'#1d1d1d');body.addColorStop(.4,'#131313');body.addColorStop(1,'#010101')
  g.fillStyle=body
  g.beginPath()
  g.moveTo(-64,222);g.lineTo(-68,118);g.bezierCurveTo(-68,83,-51,82,-22,74)
  g.quadraticCurveTo(-11,72,-12,51);g.lineTo(12,51);g.quadraticCurveTo(12,72,22,74)
  g.bezierCurveTo(51,82,68,83,68,118);g.lineTo(64,222);g.fill()
  g.strokeStyle='#646464';g.lineWidth=1.6;g.stroke()
  // Dissolve the shoulder outlines into the next row.

  const fade=g.createLinearGradient(0,109,0,216)
  fade.addColorStop(0,'#ffffff');fade.addColorStop(.7,'rgba(255,255,255,.37)');fade.addColorStop(1,'rgba(255,255,255,0)')
  g.globalCompositeOperation='destination-in';g.fillStyle=fade;g.fillRect(-78,0,156,224)
  g.globalCompositeOperation='source-over'
  g.save();g.translate((j%3-1)*3,40);g.rotate(.12*cos(j*47))
  g.fillStyle='#181818'
  oval(-22,3,4,7);oval(22,3,4,7);oval(0,1,23,28)
  let head=g.createLinearGradient(-10,-30,2,17);head.addColorStop(0,'#6a6a6a');head.addColorStop(.16,'#242424');head.addColorStop(.72,'#121212');head.addColorStop(1,'#161616')
  g.fillStyle=head;oval(0,-3,24,27)
  if(j===0||j===3){
   for(let i=0;i<23;i++){
    const q=PI+i*PI/22
    oval(cos(q)*19,sin(q)*21-5,4+3*sin(i*201)**2,4+4*sin(i*41)**2)
   }
   if(j===3){oval(-10,-28,11,8);oval(-11,-29,8,9)}
  }else if(j===1||j===5){
   g.beginPath();g.moveTo(-22,-14)
   g.bezierCurveTo(-31,4,-20,31,-39,55);g.bezierCurveTo(-28,57,-20,49,-18,42)
   g.quadraticCurveTo(-8,60,7,65);g.lineTo(4,56);g.quadraticCurveTo(24,68,37,54)
   g.bezierCurveTo(20,40,34,15,22,-13);g.closePath();g.fill()
   if(j===5){oval(19,2,12,19);oval(23,21,10,22)}
  }else if(j===2||j===6){
   oval(0,-12,25,19);pen(-24,-4,24,-4,8,'#262626')
   if(j===2)pen(5,-4,38,1,5,'#383838')
   else for(let i=-22;i<24;i+=4)pen(i,-7,i,-2,1,'#505050')
  }else if(j===4){
   for(let i=0;i<17;i++)pen(-18+i*2,-16,-20+i*2.6,-23-Math.abs(sin(i*71))*10,4,'#262626')
  }
  g.restore()
  if(j%3===1)pen(-23,78,18,88,7,'#181818')
  if(j%4===0){pen(-52,96,-28,135,6,'#373737');pen(-43,105,-39,111,5,'#949494')}
  g.translate(0,224)
  g.fillStyle='#141414'
  g.beginPath();g.moveTo(-8,66);g.bezierCurveTo(-6,87,-18,103,-11,143)
  g.quadraticCurveTo(0,155,11,143);g.bezierCurveTo(18,103,6,87,8,66)
  g.closePath();g.fill();g.strokeStyle='#717171';g.lineWidth=1.4;g.stroke()
  oval(0,58,13,17)
  const type=j%4
  if(type===0){ // horns
   pen(-8,57,-16,25,5.8,'#252525');pen(8,55,12,19,6.6,'#252525')
   pen(-11,53,11,51,9,'#181818');pen(12,58,19,48,6,'#202020')
  }else if(type===1){
   for(let i=0;i<4;i++)pen(-9+i*6,55,-8+i*6,42-Math.sin(i),7,'#212121')
   pen(10,58,13,50,7,'#1a1a1a')
  }else if(type===2){
   for(let i=0;i<4;i++)pen(-9+i*6,55,-16+i*10,31-5*Math.sin(i),5,'#262626')
   pen(8,60,22,41,6,'#191919')
  }else{
   pen(-9,53,-15,39,7,'#181818');pen(9,53,16,38,6,'#181818')
   g.fillStyle='#0d0d0d';g.fillRect(-14,10,28,49)
   let screen=g.createLinearGradient(0,14,0,55)
   screen.addColorStop(0,'#beffff');screen.addColorStop(.36,'#fff');screen.addColorStop(1,'#4382cb')
   g.fillStyle=screen;g.fillRect(-11,14,22,39)
   g.fillStyle='#fff';oval(0,56,1.75,1.75)
  }
  if(j>3){pen(-9,81,9,81,5,'#eee');pen(-10,86,9,86,2,'#a1a1a1')}
  g.restore()
 }
}
function fanSprite(tile,part,x,y,unit,radian,tint){
 const c=cos(radian),sn=sin(radian)
 // Anatomy in texture pixels. Origin at crown center or elbow joint.
 const off=part?139:40
 const sx0=tile*160,sy0=part*224
 if(ctx){
  ctx.save();ctx.translate(x*cv.width,y*cv.height);ctx.rotate(radian);ctx.scale(unit*cv.height,unit*cv.height)
  ctx.drawImage(fans,sx0,sy0,160,224,-80,-off,160,224);ctx.restore()
  return
 }
 const pos=(u,v)=>pixel(x+(c*u-sn*v)*unit/aspect,y+(sn*u+c*v)*unit)
 const top=pos(-80,-off),right=pos(80,-off),bottom=pos(80,224-off),left=pos(-80,224-off)
 const u=sx0/1280,w=(sx0+160)/1280,v=sy0/448,h=(sy0+224)/448
 vertex(top,tint,1,u,v,-1);vertex(right,tint,1,w,v,-1);vertex(bottom,tint,1,w,h,-1)
 vertex(top,tint,1,u,v,-1);vertex(bottom,tint,1,w,h,-1);vertex(left,tint,1,u,h,-1)
}
const seats=[]
for(let j=0;j<3;j++){
 let r=331+j*724;const rnd=()=>{r=r*48271%2147483647;return r/2147483647}
 const row=[]
 for(let i=0;i<52;i++){
  row.push({scale:.83+.31*rnd(),offset:rnd(),h:rnd(),phase:TAU*rnd(),pace:.87+rnd()*.28,active:rnd(),head:Math.floor(8*rnd()),hand:Math.floor(8*rnd()),right:rnd(),double:rnd()>.78,side:rnd()<.5?-1:1})
 }
 seats.push(row)
}
function crowdKit47(){
 if(!fans)fanArt()
 if(gl&&!fanTexture){
  gl.activeTexture(gl.TEXTURE1);fanTexture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,fanTexture)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,fans)
  gl.activeTexture(gl.TEXTURE0)
 }
}
function audience(s){
 if(mode==="tutorial")return
 const metal=genre==='metal',rap=genre==='rap',pop=genre==='pop',slow=genre==='blues',indie=genre==='alt'
 const club=genre==='rave',kop=genre==='kop',vigil=genre==='lantern',punk=genre==='punk',disco=genre==='disco',rodeo=genre==='rodeo'
 const special=club||kop||vigil||punk||disco||rodeo
 const wave=pop||disco||club,pace=vigil?.35:rodeo?.68:slow?.44:indie?.7:metal?1.14:1
 const pulse=((s.time||0)-(s.beatOffset||0))*(s.bpm||120)*TAU/60,cool=theme==='frost'
 const step33=.5+.5*cos(pulse)
 const response=clamp(1-(clock-lastHit)/.53)
 const hype=clamp(roar*.73+drive*.11+response*.12+drop*.25+.038*tier)
 const flash=clamp(drop*.74+energy*.32+response*.32)
 const light=set41===10?blend(seaInk('#41dfc9'),seaInk('#ff8061'),.48+.37*sin(clock*.75)):
  set41===12?blend(seaInk('#558aea'),seaInk('#ffcf75'),.14+.54*downbeat):blend(A,B,.27+.2*sin(clock*.75))
 crowdKit47()
 for(let j=0;j<24;j++){const y=.704+j*.0125;quad(pixel(0,y),pixel(1,y),pixel(1,y+.0125),pixel(0,y+.0125),black,Math.min(1,j*.053))}
 for(let row=0;row<3;row++){
  const size=[.029,.047,.068][row],y0=[.705,.779,.902][row]+(cool?.025:0)
  const visible=[.34,.31,.25][row],count=min(26,Math.ceil(visible*aspect/(size*1.49))+1)
  const tint=scale(blend(light,white,.18+flash*.22),[1.52,.99,.48][row]*(.8+flash*.44))
  const dark=blend(black,light,[.094,.044,.015][row])
  // Backlighting separates moving silhouettes without obscuring the score.
  for(let d of [-1,1]){
   let center=.5+d*.384
   halo(center,y0-.035,.235,.132,light,(row===0?.27:.13)+flash*.15+approval*.045)
   if(row===0)halo(center,y0+.018,.29,.046,B,.24+flash*.25)
  }
  for(let side=0;side<2;side++)for(let j=0;j<count;j++){
   const f=seats[row][j+side*26],dir=side?-1:1
   const head=size*f.scale,u=head/54,phase=f.phase+clock*f.pace
   const at=(j-.24+f.offset*.34)*size*1.49/aspect
   const rhythm=kop?pulse*.5+at*15:club?pulse+at*18:punk?pulse+j*.47:disco?pulse*.5+row*1.6:pulse*pace*(rap?.5:f.h<.6?.5:1)+f.phase*(metal?.17:.53)+at*(wave?19:7)
   const bob=sin(rhythm)
   const tilt=punk?.51*sin(pulse)*hype:disco?.28*bob:metal?.35*bob*hype:rap?.16*cos(rhythm*2):0
   const jump=pow(.5+.5*bob,metal?3:2)*(.042+(slow?.15:metal?.76:rap?.32:.55)*hype)*(fx?1:.45)
   const sway=(kop?.33*bob:disco?.49*bob:vigil?.27*sin(pulse*.25):0)+sin(phase*1.9*pace)*(.055+.13*hype)+(wave||slow?.21*sin(rhythm*.51):rap?.17*bob:0)
   const x=side+dir*(at+head*sway/aspect)
   // A stadium wave travels out of the pit every eight beats during a streak.
   const surge=fx&&tier>=3?pow(.5+.5*cos(pulse*.125+at*16+row*.8),6)*(.32+.08*tier):0
   const y=y0+head*((f.h-.46)*.81-jump-.19*drop-.09*response-surge)
   const raise=clamp((hype+surge+(wave?.27:slow?.06:.16)-f.active+.08*sin(phase*1.6))*4.8)
   if(raise>.03){
    for(let arm=0;arm<=(f.double&&hype>.65?1:0);arm++){
     const d=arm?-f.side:f.side,tile=metal&&f.right>.24?0:rap&&f.h>.31?1:wave&&f.right>.29?2:arm?(f.hand+1)%3:row===2&&f.hand%4===3?4:f.hand
     const reach=raise*(rap?.77+.23*bob:.87+.13*bob)
     const ax=x+d*43*u/aspect,ay=y+52*u
     const upper=d*(2.35-reach*(2.11-.4*f.right))
     const ex=ax+sin(upper)*u*68/aspect,ey=ay-cos(upper)*u*68
     const rot=d*(1.81-reach*(1.97+.23*f.right))+(wave?.52*sin(rhythm*.5):rap?.23*bob:.42*sin(phase*2.87*pace+arm))*reach
     const r=u*13
     line(ax,ay,ex,ey,r*1.08,dark,1)
     line(ax+d*.69*r/aspect,ay,ex+d*.69*r/aspect,ey,.15*r,tint,.28)
     fanSprite(tile,1,ex,ey,u,rot,tint)
     if(wave||house===3||house===6||(indie&&f.h>.63)||f.offset>.93){
      const xx=ex+sin(rot)*u*63/aspect,yy=ey-cos(rot)*u*63
      const led=wave||house===3?spectral(f.offset+clock*.1+side*.31):house===6?B:houseGold
      line(xx-r*cos(rot)/aspect,yy-r*sin(rot),xx+r*cos(rot)/aspect,yy+r*sin(rot),u*3.6,led,.86)
      halo(xx,yy,head*.64/aspect,head*.64,led,.23+.42*raise)
     }
    }
   }
   const hair=disco&&f.h<.7?0:punk?4:rodeo?7:metal&&f.offset<.41?(f.h>.48?4:1):rap&&f.offset<.46?(f.h>.51?2:6):pop&&f.offset<.41?(f.h>.46?3:5):f.head
   fanSprite(hair,0,x,y,u,sway*.42+tilt,tint)
   if((set41===10||set41===12)&&j%4===1&&row!==0&&at<.217){
    const len=head/aspect,xx=x+len*.68*sin(rhythm*.53),yy=y-head*(1.12+raise*.81)
    if(set41===10){
     // Radio pennants bend at each of three joints above the front rows.
     line(x,y+.45*head,xx,yy,.043*head,black,1)
     for(let k=0;k<3;k++){
      const u=xx+dir*len*.62*k,v=yy+head*.15*sin(phase*3-k*.8)
      const q=u+dir*len*.62,z=yy+head*.15*sin(phase*3-(k+1)*.8)
      const h=head*(.97-.24*k)
      quad(pixel(u,v),pixel(q,z),pixel(q,z+h-.24*head),pixel(u,v+h),k===1?brass:seaInk('#ff5964'),.9)
     }
    }else{
     line(x,y+.3*head,xx,yy,.125*head,black,1)
     pulseArc(xx,yy,.44*head,0,TAU,brass,.88,.049*head,12)
     halo(xx,yy,len*.76,head*.76,brass,.23+.44*downbeat)
     line(xx-len*.14,yy,xx+len*.14,yy,head*.13,brass,.9)
    }
   }
   if(special){
    const light=club?C(56,247,255):kop?(side?fireRed:iceBlue):vigil?brass:punk?C(255,64,75):disco?spectral(f.offset+.18*side):amber
    const len=head/aspect
    if(club){
     const w=sin(pulse*.5+at*19)
     for(let d of [-1,1])line(x+d*len*.38,y-head*.11,x+d*len*.4,y+head*.17,.052*head,light,.82)
     if(raise>.38&&j%2===0){
      const q=x+len*.37*w,v=y-head*(1.34+.55*raise)
      line(x,y+.41*head,q,v,.092*head,black,1);line(q,v,q+w*.61*len,v-.98*head,.06*head,light,.93)
      halo(q,v-.4*head,1.25*len,1.3*head,light,.37)
     }
    }else if(kop&&j%4===1){
     const xx=x+len*.7*sin(rhythm*.54),yy=y-head*(2+.34*raise)
     line(x,y+.4*head,xx,yy,.045*head,black,1)
     for(let m=0;m<5;m++){
      let u=xx+dir*m*.42*len,v=yy+sin(phase*4-m*.9)*head*.11
      let s=u+dir*.42*len,t=yy+sin(phase*4-(m+1)*.9)*head*.11
      quad(pixel(u,v),pixel(s,t),pixel(s,t+.8*head),pixel(u,v+.8*head),m===2?white:light,.91,0,m===2?white:scale(light,.37))
     }
    }else if(vigil&&j%2===0){
     let q=x+len*(.9+.61*bob),v=y-head*(.83+.52*raise)
     line(x,y+.76*head,q,v,.097*head,black,1);line(q,v,q,v-.22*head,.084*head,brass,.84)
     halo(q,v,1.37*len,1.53*head,amber,.43+.13*bob);halo(q,v-.15*head,.22*len,.49*head,white,.89)
    }else if(punk&&f.offset<.75){
     for(let j=-2;j<=2;j++)line(x+j*.11*len,y-.35*head,x+j*.21*len,y-(1-abs(j)*.15)*head,.096*head,light,.8)
    }else if(disco){
     line(x-.38*len,y,x+.37*len,y,.062*head,light,.9)
     if(f.offset>.64)halo(x,y,.8*len,.57*head,light,.32+.27*step33)
    }else if(rodeo&&f.h<.84){
     line(x-.76*len,y-.29*head,x+.76*len,y-.29*head,.093*head,black,1)
     line(x-.36*len,y-.56*head,x+.36*len,y-.56*head,.24*head,black,1)
     line(x-.48*len,y-.43*head,x+.48*len,y-.43*head,.041*head,amber,.75)
    }
   }
  }
 }
}
// A drop is a single expanding pressure wave and a burst of themed stage lights.
// All rays and emission points are drawn behind the play surface.
function dropLights(){
 if(quiet||drop<.015)return
 const p=1-drop,r=.07+.81*pow(p,.68)
 const color=blend(A,B,.42),gold=theme==='frost'?C(211,249,255):houseGold
 for(let dir of [-1,1]){
  let u=.5+dir*.274,y=.644
  for(let j=0;j<8;j++){
   let q=j/7,tx=.5+dir*(.05+.42*q+.14*p),width=.018+.064*p
   quad(pixel(u-.009,y),pixel(u+.009,y),pixel(tx+width,.002),pixel(tx-width,.002),j%2?color:gold,drop*.6,3)
  }
  halo(u,y,.14,.24,color,.65*drop)
  halo(u,y,.049,.086,white,.84*drop)
  for(let k=0;k<32;k++){
   const a=.04+1.25*(k*.61803%1)
   const mag=(.28+.34*(k*.317%1))*Math.sqrt(p)
   const vx=dir*cos(a)/aspect,vy=-sin(a)
   const x=u+vx*mag,v=y+vy*mag+.14*p*p
   const c=k%2?white:gold
   line(x,v,x-vx*.028*drop,v-vy*.028*drop,.0018,c,.93*drop)
   halo(x,v,.006,.011,c,.45*drop)
  }
  let X=.5,Y=.324-r*.64
  for(let i=1;i<=54;i++){
   let q=PI*i/54,x=.5+dir*sin(q)*r,y=.324-cos(q)*r*.64
   line(X,Y,x,y,.011*drop,color,.3*drop)
   line(X,Y,x,y,.0025*drop,white,.66*drop)
   X=x;Y=y
  }
 }
 halo(.5,.212,.34,.13,white,.44*drop)
 halo(.5,.213,.62,.018,gold,.73*drop)
}
function accentBadge(x,y,w,left=true,right=true){
 const gold=houseGold,hi=C(255,245,155),size=1/w
 for(let d of [-1,1]){
  if(d===-1?!left:!right)continue
  let u=x+.038*d*size,v=x+.052*d*size
  halo(v,y,.038*size,.065*size,gold,.48)
  for(let k of [-1,1]){
   let dy=.025*k*size
   line(u,y,v,y+dy,.0075*size,black,.94)
   line(u,y,v,y+dy,.0052*size,gold,1)
   line(u,y-.001*size,v,y+dy-.001*size,.0017*size,hi,.95)
  }
 }
}

function arcBolt(x,y,x2,y2,seed,power){
 // Quantized noise holds each electrical arc in place briefly between pulses.
 let px=x,py=y
 for(let j=1;j<=14;j++){
  let p=j/14
  let nx=mix(x,x2,p)+.018*sin(PI*p)*cos(seed*35+j*9955),ny=mix(y,y2,p)+.015*sin(PI*p)*sin(seed*912+j*3445)
  line(px,py,nx,ny,.005,A,power*.26)
  line(px,py,nx,ny,.00115,A,power*.94)
  line(px,py,nx,ny,.00048,white,power)
  if(j===4||j===9){
   let dx=.037*sin(j+seed*6),dy=.047*cos(j*6+seed)
   line(nx,ny,nx+dx,ny+dy,.001,A,power*.7)
   line(nx+dx,ny+dy,nx+dx*.74,ny+dy+.036,.0007,A,power*.63)
  }
  px=nx;py=ny
 }
}
function crystal(x,y,h,tilt,col,power){
 const tx=x+h*tilt/aspect,ty=y-h,mx=mix(x,tx,.52),my=mix(y,ty,.52)
 const l=pixel(mx-h*.188/aspect,my+h*.02),r=pixel(mx+h*.187/aspect,my-h*.07)
 const c=pixel(mx+h*.018/aspect,my+.18*h),u=pixel(tx,ty),v=pixel(x,y)
 quad(l,c,u,u,col,power,0,white)
 quad(r,c,u,u,B,power*.47,0,col)
 quad(l,c,v,v,A,power*.38,0,col)
 quad(r,c,v,v,white,power*.47,0,col)
 line(tx,ty,mx-h*.188/aspect,my+h*.02,.00094,white,power)
}
function frostAir(s){
 const beat=((s.time||0)-(s.beatOffset||0))*(s.bpm||90)/60
 const phase=(beat%1+1)%1,impulse=Math.exp(-phase*4)*(.22+energy*.78)
 const gain=clamp(1-(clock-lastHit)*3),amp=.34+drive*.27+energy*.25+level*.07
 const tint=phaseTint[section],mood=currentShade
 const c=danger?C(182,229,255):blend(A,tint,.62)
 if(city){
  // Section choreography. Keep sky, bridge, and bank behind the notes.
  halo(.5,.21,.74,.56,tint,.16+.18*mood)
  let ribbon=section===3||section===5||section===7
  for(let d of [-1,1]){
   halo(.5+d*.237,.36,.32,.51,tint,ribbon?.26:.05+.12*mood)
   if(ribbon){
    for(let j=0;j<48;j++){
     let x=.5+d*(.056+j*.0094)
     let y=.203+.063*sin(clock*.58+j*.104)+.033*cos(j*.21+clock*.31)
     let width=.0148
     quad(pixel(x-width,y),pixel(x+width,y),pixel(x+width+.031,-.03),pixel(x-width+.031,-.03),j%7===0?A:tint,.079+.029*cos(j*1.66+clock),3)
    }
   }
   if(section===2||section===4||section===6){
    let n=section===6?11:6
    for(let i=0;i<n;i++){
     let x=.5+d*(.16+i*.031),u=x+d*(.12*sin(clock*1.04)+.036*(i-n/2))
     line(x,.53,u,-.06,.0007,c,mood*(.26+.26*impulse))
    }
   }
  }
 }

 if(city){
  halo(.5,.202,.295,.244,c,.14+.25*impulse)
  halo(.5,.217,.31,.011,white,.28+.24*impulse)
 }
 for(let d of [-1,1]){
  if(city){
   for(let j=0;j<=level+(section===6?1:0);j++){
    let x=.5+d*(.21+j*.043),y=.535
    let u=.5+d*(.29+j*.075+.18*sin(clock*(.51+.13*j)+j*1.37+d))
    let fade=(.14+.12*energy+.081*drive)*(.5+mood)
    quad(pixel(x-.003,y),pixel(x+.003,y),pixel(u+.068,-.06),pixel(u-.068,-.06),j%2?B:c,fade,3)
    line(x,y,u,-.02,.00062,c,.3*amp)
    halo(x,y,.069,.095,c,.5*amp)
   }
   if(level){
    // Tracer lights pass over the bridge in opposite directions.
    let x=.5+d*((clock*.164)%1.38-.69)
    line(x,.563,x-.107*d,.563,.0014,c,.5)
    line(x,.569,x-.154*d,.569,.0009,C(255,81,108),.6)
    halo(x,.563,.049,.01,white,.76)
   }
  }
  // Smoke in two low, intersecting ribbons on the water. Masked by the highway.
  let fog=city?.13+.11*mood:.067
  if(gl){
   let x=.5+d*.319
   quad(pixel(x-.344,.44),pixel(x+.344,.44),pixel(x+.344,.829),pixel(x-.344,.829),c,fog+.089*impulse,40+d)
  }else halo(.5+d*.26,.59,.33,.14,c,fog+.06*impulse)
  // Wide ripples of sub bass spread out from the canopy.
  for(let ring=0;ring<(level===0?1:2);ring++){
   let p=(phase+ring)*.5
   if(level===0)p=phase
   let r=.159+.431*p,weight=(1-p)*(.31+.27*drive+.29*energy+.24*gain)*(.43+.84*mood)
   let X,Y
   for(let j=0;j<33;j++){
    let a=PI*(j-16)/32
    let x=.5+d*cos(a)*r,y=.595+sin(a)*r*.26
    if(j){line(X,Y,x,y,.0012,c,weight);line(X,Y,x,y,.0065,c,weight*.15)}
    X=x;Y=y
   }
  }
  if(level===2&&city){
   for(let j=0;j<6;j++){
    let x=.5+d*(.335+.026*j)
    crystal(x,.97,.086+.075*(1+sin(j*63))+.07*impulse,-d*.24,c,.36+.17*drive)
   }
  }
 }
 // Snow falls exclusively behind the beat track.
 for(let j=0;j<112+level*52+78*mood;j++){
  let p=(j*.613+clock*(.047+.028*sin(697*j)))%1
  let x=((j*.784+clock*(.012+.008*level)+.014*cos(.47*clock+j))%1+1)%1
  let size=.0013+.00092*sin(j*81)
  let fade=(.36+.22*cos(731*j))*sin(p*PI)
  line(x,p,x+size*(.3+level*.47),p+size*1.6,size*.52,white,fade)
  if(j%3===0)halo(x,p,size*4,size*4*aspect,c,fade*.5)
 }
}

function atmosphere(s){
 if(house>=0||quiet)return
 const glow=clamp(1-(clock-lastHit)*2.6)
 const potency=(.3+.35*energy+.21*drive+.19*glow)*(mode==='tour'&&venue===0?.67:1)
 for(let dir of [-1,1]){
  if(theme==='frost'){if(dir===-1)frostAir(s)}else if(theme==='volt'){
   let seed=Math.floor(clock*6)
   let k=(.44+.32*glow+.15*energy)*(mode==='tour'&&venue===0?.45:1)
   arcBolt(.5+dir*.33,.11,.5+dir*(.42+.06*sin(seed*25)),.67,seed+dir,k)
   arcBolt(.5+dir*.17,.155,.5+dir*.33,.11,seed+dir,k)
   halo(.5+dir*.33,.11,.14,.16,A,potency*.62)
   if(drive>.17||glow>.2)arcBolt(.5+dir*.204,.42,.5+dir*.293,.83,seed+dir,drive*.53+.18*glow)
  }else if(theme==='neon'){
   // A mirrored runway grid, one-point perspective, drifting ahead of the music.
   for(let j=0;j<15;j++){
    let u=(j+clock*.9)%15/15,v=u*u
    line(.5+dir*.117,.447+v*.51,.5+dir*.56,.447+v*.51,.0004+.001*v,B,.09+.35*v)
   }
   for(let j=0;j<12;j++){
    line(.5+dir*.095,.447,.5+dir*(.27+j*.097),1.08,.00094,A,.48)
   }
   line(.5+dir*.095,.447,.5+dir*.55,.447,.0014,A,potency)
   for(let j=0;j<9;j++){
    let x=.5+dir*(.31+.013*j)
    let u=.5+dir*(.55-.061*j+.09*sin(clock*.73))
    line(x,.45,u,-.1,.001,j%2?B:A,potency*.66)
   }
  }else{
   for(let j=0;j<4;j++){
    let x=.5+dir*(.285+.032*j)
    let h=(.13+.075*sin(clock*2+j*2))*(.61+potency)
    flame(x,.58+.013*j,.037,h,j%2?B:A,potency*.56,j+7)
    halo(x,.58+.013*j,.074,.077,A,.34)
   }
  }
  if(mode==='tour'){
   if(venue===0){
    for(let j=0;j<10;j++){
     let x=.5+dir*(.11+j*.044),y=.124+.063*sin(j*.36)
     line(x,y,x+dir*.044,.124+.063*sin((j+1)*.36),.0015,black,.98)
     halo(x,y,.032,.042,B,.49+.22*sin(j+clock*3.5))
     halo(x,y,.0058,.0074,white,.96)
    }
   }else if(venue===1){
    // Cascading welding sparks.
    for(let j=0;j<50;j++){
     let life=(clock*(.65+.2*sin(j))+.733*j)%1
     let x=.5+dir*(.275+.15*sin(j*543)*life),y=.126+.49*life*life-.047*life
     line(x,y,x+.004*dir*sin(j*543),y+.019*life,.0013,C(255,166,86),.8*(1-life))
    }
    halo(.5+dir*.275,.126,.037,.053,C(255,193,120),potency)
    for(let j=0;j<8;j++){
     let x=.5+dir*.438,y=.23+j*.04
     line(x,y,x+dir*.051,y+.04,.008,A,potency*.63)
     line(x,y,x+dir*.051,y+.04,.0024,B,potency)
    }
   }else if(venue===2){
    for(let j=0;j<3;j++){
     let p=(j*.347+clock*.085)%1
     let x=.5+dir*(.54-.32*p),y=.02+p*.18
     line(x,y,x+dir*.036,y-.018,.0013,white,sin(p*PI)*.68)
     halo(x,y,.013,.014,B,sin(p*PI))
    }
   }else{
    let phase=(clock*.73+(dir+1)*.25)%1
    for(let j=0;j<38;j++){
     let q=j*TAU/38,u=.18*(.52+.48*sin(j*28))
     let x=.5+dir*.37+cos(q)*phase*u/aspect,y=.274+sin(q)*phase*u+.09*phase*phase
     line(x,y,x-.012*cos(q)/aspect,y-.012*sin(q),.0016,j%2?B:A,sin(PI*phase)*.86)
     halo(x,y,.006,.011,j%2?white:B,sin(PI*phase)*.85)
    }
   }
  }
  if(danger){
   let pulse=.5+.5*sin(clock*4)
   halo(.5+dir*.51,.5,.29,.83,A,.27+.17*pulse)
   for(let j=0;j<3;j++){
    let y=.68+j*.037+.019*sin(clock*3)
    for(let d of [-1,1]){
     let x=.5+dir*.39
     line(x,y,x+.041*d,y-.04,.006,A,.42+.21*pulse)
    }
   }
  }
 }
}

// Venue-specific moving rigs. Keep solid machinery and cut-outs in the opaque pass.
const violet=C(227,107,255),iceBlue=C(90,230,255),brass=C(253,185,92)
function movingSet(){
 const clock=showTime
 if(house===8){
  const t=fx?clock:0
  for(let i=0;i<13;i++){
   let x=1.3-((.085*i+t*.065)%1.55),y=.36+.072*sin(x*7+i)+.09*sin(i*16),z=i===2?.085:.013+.009*sin(i*86)
   const fin=.45+.4*sin(i+t*2.1)
   quad(pixel(x-z,y),pixel(x+.26*z,y-z*.78),pixel(x+z,y),pixel(x,y+.44*z),black,.64)
   quad(pixel(x+.24*z,y),pixel(x+1.61*z,y-.29*z),pixel(x+1.37*z,y+.53*z),pixel(x+.75*z,y+.06*z),black,.71)
   for(let d of [-1,1])quad(pixel(x-z*.73,y),pixel(x-.5*z,y+d*z*fin*1.38),pixel(x+z*.58,y+d*z*fin*2.07),pixel(x+.26*z,y),black,.74)
  }
 }else if(house===12){
  for(let j=0;j<17;j++){
   const x=-.09+(j*.069+(fx?clock*.082:0))%1.18,y=.258+.089*sin(x*11+j)+.046*cos(j*2),q=sin((fx?clock*8:0)+j*2)
   for(let d of [-1,1])quad(pixel(x,y),pixel(x+d*.007,y-.019*q),pixel(x+d*.021,y-.021*q),pixel(x+d*.006,y+.006),black,.88)
  }
 }else if(house===15){
  for(let i=0;i<6;i++){
   const t=fx?clock:0,x=-.09+(i*.18+t*(.009+.003*(i%3)))%1.18,y=.14+.041*(i%3)+.062*sin(i*52+t*.36)
   const r=.042+.009*cos(i*95)
   for(let k=0;k<14;k++){
    let a=k*PI/7,b=a+PI/7
    quad(pixel(x,y),pixel(x+r*cos(a),y+r*.74*sin(a)),pixel(x+r*cos(b),y+r*.74*sin(b)),pixel(x,y),k<7?C(62,29,59):k%2?C(145,56,51):brass,1)
   }
   for(let d of [-1,1])line(x+d*r*.59,y+r*.51,x+d*r*.25,y+1.02*r,.0009,black,1)
   line(x-r*.28,y+1.12*r,x+r*.28,y+1.12*r,.006,black,1)
   line(x-r*.29,y+1.07*r,x+r*.25,y+1.07*r,.001,brass,1)
   line(x-.84*r,y,x-1.22*r,y-.47*r,.006,black,1)
   line(x-1.16*r,y-.14*r,x-1.16*r,y+.14*r,.003,amber,1)
  }
 }
 if(house===1){
  // Commuter train on the elevated railway, powered windows and a headlamp.
  const t=fx?(clock*.058)%1:.39
  for(let i=0;i<4;i++){
   const x=1.14-t*1.92+.155*i
   if(x<-.16||x>1)continue
   quad(pixel(x,.452),pixel(x+.152,.452),pixel(x+.152,.512),pixel(x,.512),C(64,59,97),1,0,black)
   line(x,.452,x+.152,.452,.0015,B,.48)
   line(x,.5,x+.152,.5,.0018,A,.71)
   for(let j=0;j<10;j++){
    let u=x+.009+.01475*j
    line(u,.463,u,.485,.0057*aspect,j%4===1?black:i%2?brass:iceBlue,.49+.23*cos(j*21))
   }
   if(!i){halo(x,.503,.083,.042,brass,.75);halo(x,.502,.013,.01,white,1)}
  }
 }else if(house===2){
  // Bevelled impellers rotate in opposite directions inside the foundry stacks.
  for(const d of [-1,1]){
   const x=.5+d*.31125,y=.361
   const pt=(r,a)=>pixel(x+r*cos(a),y+1.6*r*sin(a))
   for(let i=0;i<12;i++){
    let a=i*TAU/12+d*clock*(fx?.54:0)
    const u=pt(.024,a),v=pt(.078,a+.22),w=pt(.078,a+.51),z=pt(.024,a+.25)
    quad(u,v,w,z,black,1,0,C(59,26,30))
    quad(pt(.024,a-.042),pt(.078,a+.192),v,u,fireRed,.7,0,brass)
   }
   halo(x,y,.041,.068,black,.99)
  }
 }else if(house===4){
  // Gondolas stay level under gravity, independent of the rotating wheel.
  const x=.79,y=.366
  for(let i=0;i<20;i++){
   const q=i*TAU/20+clock*(fx?.13:0),u=x+.091*cos(q),v=y+.146*sin(q)
   const w=q+TAU/20
   line(x,y,u,v,.0015,black,.89)
   line(u,v,x+.091*cos(w),y+.146*sin(w),.0054,black,.96)
   line(u,v,u,v+.026,.0015,black,1)
   line(u-.008,v+.026,u+.008,v+.026,.007,black,1)
  }
 }
 if(fx&&(house===7||house===4)){
  for(let i=0;i<6;i++){
   const x=(house===7?.122:.27)+.018*i+.066*sin(clock*.117),y=.189+.015*abs(3-i)+.009*sin(i*21+clock*.6)
   for(const d of [-1,1])line(x,y,x+.008*d,y-.006-.005*sin(clock*3.5+i),.0014,black,.82)
  }
 }
 if(fx)for(const d of [-1,1])for(let i=0;i<(fx===2?4:3);i++){
  const x=.5+d*(.305+.045*i),y=.664-.043*i,w=.021-.002*i
  quad(pixel(x-w,y),pixel(x+w,y),pixel(x+w*1.21,y+.024),pixel(x-w*1.21,y+.024),C(57,54,68),1,0,black)
  line(x-w,y,x+w,y,.004,black,.92)
  line(x-w*.81,y,x+w*.81,y,.00145,B,.49)
 }
}
function lightSet(s){
 const clock=showTime
 const beat=((s.time||0)-(s.beatOffset||0))*(s.bpm||115)/60,level=fx===0?.32:fx===2?1.12:.85
 const mood=.18+.15*energy+.22*power+.15*roar+.17*drop+.21*show
 const step=.5+.5*cos(PI*beat),flow=fx?clock*(genre==='blues'?.67:genre==='metal'?1.17:1):0
 const tint=blend(A,B,.36+.16*sin(flow*.69+section))
 function beam(x,y,u,v,w,c,a){
  const k=level*a
  quad(pixel(x-.006,y),pixel(x+.006,y),pixel(u+w,v),pixel(u-w,v),c,k,3)
  quad(pixel(x-.002,y),pixel(x+.002,y),pixel(u+.24*w,v),pixel(u-.24*w,v),c,k*.56,3)
  halo(x,y,.064,.087,c,k*1.74)
  halo(x,y,.013,.015,white,k*2.92)
  halo(x,y,.056,.003,c,k*1.23)
 }
 for(let d of [-1,1]){
  const side=d<0?0:1
  const X=u=>.5+d*(.5-u)
  const c=side?A:B
  if(house===0){
   for(let j=0;j<3;j++){
    const x=X(.1356+.07813*j),y=.075+.025*j
    const q=.78*sin(flow*.83+j*2+side*.39)+.31*sin(flow*.43)
    beam(x,y,X(.21+.231*q),.746,.118,j===1?white:c,.27+.29*mood)
    for(let b=0;b<5;b++)halo(x+(b-2)*.012,y+(b-2)*.0037,.006,.01,white,.68+.18*step)
   }
   for(let k=0;k<3;k++)for(let i=0;i<32;i++){
    const x=i*.011,y=.375+k*.119-.168*(1-2*x)**2+.096
    const a=(.5+.5*sin(i*.142-flow*2+k))**3
    halo(X(x),y,.031,.024,k%2?B:A,a*(.23+.39*mood))
    halo(X(x),y,.009,.004,white,.26*a)
   }
  }else if(house===1){
   const x=X(.085)
   for(let i=0;i<2;i++){
    const u=x+d*(.122*sin(flow*.67+i*.14+side)-.089)
    beam(x+d*i*.013,.532,u,-.12,.053,i?B:iceBlue,.28+.21*mood)
   }
   // Neon sign and its soft glow on the water tank.
   const u=X(side?.265:.112),v=side?.389:.296,z=side?.72:1
   const logo=[[.012,-.031],[-.011,.002],[.004,.002],[-.012,.034]]
   for(let j=1;j<logo.length;j++){
    const a=logo[j-1],b=logo[j]
    line(u+a[0]*z,v+a[1]*z,u+b[0]*z,v+b[1]*z,.005,c,.62)
    line(u+a[0]*z,v+a[1]*z,u+b[0]*z,v+b[1]*z,.00165,white,.82)
   }
   halo(u,v,.081,.119,c,.36+.22*step)
   for(let i=0;i<9;i++)halo(X(.026+i*.033),.533,.016,.006,iceBlue,.42+.36*sin(i-flow*3))
  }else if(house===2){
   const x=X(.18875),y=.361
   halo(x,y,.107,.174,fireRed,.22+.34*mood)
   halo(x,y,.044,.079,amber,.23+.29*step)
   halo(x,y,.013,.019,white,.79)
   for(let i=0;i<12;i++){
    const q=TAU*i/12
    halo(x+.095*cos(q),y+.152*sin(q),.021,.038,amber,.14+.28*(.5+.5*sin(q*2+d*flow*2)))
   }
   for(let i=0;i<3;i++){
    const u=X(.052+i*.13)
    beam(u,.563,u+d*.131*sin(flow*.75+i),.13,.062,i%2?A:fireRed,.24+.17*mood)
   }
   if(fx)for(let j=0;j<62;j++){
    const p=(clock*(.54+.125*sin(j))+j*.6981)%1,x=X(.092+.179*(j%2)+p*.097*cos(j*87)),y=.081+.51*p*p
    line(x,y,x+.005*cos(j*87),y+.017*p,.00111,brass,.85*sin(PI*p))
   }
  }else if(house===3){
   // Moving equalizer banks are projected into the trapezoidal LED walls.
   for(let i=0;i<3;i++){
    const x=.035+.091875*i,y=.156+.049*i
    for(let j=0;j<12;j++){
     const u=j/12,xx=X(x+.009+.00576*j),yy=.535-u*.029
     const h=(yy-y-.038-u*.047)*(.19+.32*mood+.22*sin(j*.48+flow*2+i)+.14*step)
     const col=spectral((i+u)*.21+side*.16+.067*flow)
     line(xx,yy,xx,yy-h,.0022*aspect,col,.41+.35*level)
     line(xx,yy-h-.01,xx,yy-h-.017,.0022*aspect,white,.6)
    }
    beam(X(x+.036),y+.022,X(.111+i*.05+sin(flow*.67+i)*.13),.84,.113,i%2?B:violet,.35*mood)
   }
   for(let i=0;i<26;i++){
    const a=PI*i/26,x=.5+d*.6*cos(a*.5),y=.654-.59*sin(a*.5)
    halo(x,y,.022,.023,B,.47+.42*sin(i*.44+flow*2))
   }
  }else if(house===4){
   if(side){
    const x=.79,y=.366
    for(let i=0;i<20;i++){
     const q=i*TAU/20+clock*(fx?.13:0),u=x+.091*cos(q),v=y+.146*sin(q)
     const col=i%2?brass:tint
     halo(u,v+.022,.014,.022,col,.76)
     for(let k=1;k<=4;k++)halo(mix(x,u,k/4),mix(y,v,k/4),.0037,.006,col,.64+.21*sin(flow*2+k))
    }
    halo(x,y,.029,.046,brass,.69)
   }else halo(.272,.321,.229,.351,brass,.11+.18*mood)
   for(let i=0;i<3;i++){
    const u=X(.07+.09*i)
    beam(u,.629,u+.061*sin(flow*.51+i),.19,.069,i===1?B:brass,.18+.12*mood)
   }
  }else if(house===5){
   const x=X(.17625),y=.476
   for(let i=0;i<9;i++){
    const q=i*.385
    const p=.5+.5*cos(flow*1.97+i*.75)
    const u=x+.111*cos(q),v=y-.194*sin(q)
    line(x,y,u,v,.002,brass,p*.68)
    halo(u,v,.01,.016,brass,.3+p*.59)
    if(i%2)beam(x,y,x+.244*cos(q+sin(flow*.51)*.24),y-.43*sin(q),.046,brass,p*.27)
   }
   halo(x,y,.091,.136,amber,.37+.42*step)
   for(let j=0;j<2;j++){
    const u=X(.06+.243*j),v=.29-j*.064
    halo(u,v,.086,.113,brass,.29+.12*sin(flow+j))
    beam(u,v,X(.125+.129*sin(flow*.61+j)),.86,.125,brass,.19+.11*mood)
   }
  }else if(house===6){
   for(let i=0;i<6;i++){
    const x=X(.042+.054*i),y=.527+.014*i
    beam(x,y,X(.124+.22*sin(flow*.52+i*.11)),-.057,.017,i%2?B:iceBlue,.18+.14*mood)
   }
   if(fx)for(let j=0;j<78;j++){
    const f=(clock*(.103+.05*cos(j))+j*.637)%1,p=f*f
    const x=.5+d*(.085+.479*p),y=.32+sin(177*j)*(.04+.46*p)
    const l=.017*p*(.67+power+.51*drop)
    line(x,y,x+d*l,y+sin(177*j)*l,.00043+.00082*p,j%4?iceBlue:white,sin(PI*f)*(.41+.29*mood))
   }
  }else if(house===7){
   for(const k of [-1,1]){
    const x=X(.187+k*.033),y=side?.371:.297
    halo(x,y,.069,.116,amber,.39+.15*sin(flow*2.1+k))
    halo(x,y,.013,.028,brass,.69)
   }
   if(fx)for(let j=0;j<40;j++){
    const p=(clock*(.071+.037*sin(j))+j*.618)%1
    const x=X(.367*(j*.771%1)+.046*sin(5*p+j)),y=-.06+p*.78
    const t=flow*2.3+j,s=.003+.002*sin(j)
    line(x,y,x+s*cos(t),y+s*sin(t),s*.48,blend(violet,white,.38),.86*sin(p*PI))
   }
   for(let i=0;i<3;i++){
    const x=.5+d*(.26+.115*sin(flow*.19+i)),y=.423+i*.065
    quad(pixel(x-.29,y),pixel(x+.29,y),pixel(x+.29,y+.104),pixel(x-.29,y+.104),i?brass:violet,.22,41+i)
   }
  }else if(house===8){
   const sea=C(77,255,215)
   for(let i=0;i<3;i++){
    const u=.09+i*.123+.033*cos(flow*.47+i),v=.045*sin(flow*.6+i)+.13
    beam(X(u),v-.14,X(u+.11),.61,.089,sea,.13+.12*mood)
   }
   for(let j=0;j<38;j++){
    let k=(flow*(.064+.02*cos(j))+j*.618)%1
    const x=X(.41*(j*.45%1)+.01*cos(flow+j)),y=.671-k*.66
    halo(x,y,.0035,.006,sea,.75*sin(PI*k))
    if(j%5===0)pulseArc(x,y,.005+.004*sin(j),0,TAU,sea,.39*sin(k*PI),.00063,9)
   }
  }else if(house===9){
   for(let i=0;i<28;i++){
    const p=(flow*.23+i*.618)%1,x=X(.011+.45*(i*.482%1))
    line(x,.483+p*.14,x+.051,.483+p*.14,.0007+i%4*.00026,i%2?A:brass,.41*sin(p*PI))
   }
   for(let j=0;j<8;j++){
    const a=.012+j*.018,p=sin(j*.29+flow*.61)
    line(X(a),.636,X(.41+.27*p),.069+.11*cos(j+flow*.62),.00074,spectral(j*.055),(.18+.22*p*p+.33*step)*level)
   }
  }else if(house===10){
   for(let j=0;j<78;j++){
    const t=(flow*(.68+.19*sin(j))+j*.617)%1,x=X(.5*(j*.847%1)+.054*t)
    line(x,.7*t,x+d*.002,.7*t+.025,.00055,iceBlue,.45*sin(t*PI))
   }
   for(let j=0;j<3;j++){
    let x=X((112+201*j)/1600),y=(469-372*(1.2-.26*j))*.001
    halo(x,y,.08,.1,fireRed,.25+.29*(.5+.5*sin(flow*3+j)))
    beam(x,y,X(.23+.21*sin(j+flow*.51)),.65,.057,brass,.17+.24*mood)
   }
  }else if(house===11){
   for(let k=0;k<2;k++){
    const p=u=>.145+.058*k+.035*cos(flow*.49+u*9+k)+.091*sin(u*15+k+flow*.29+side)
    const c=k?C(132,106,255):C(44,255,177)
    for(let j=0;j<52;j++){
     const u=j*.0095,v=p(u)
     quad(pixel(X(u),v-.189),pixel(X(u+.0095),p(u+.0095)-.189),pixel(X(u+.0095),p(u+.0095)),pixel(X(u),v),c,(.34+.13*cos(j*2)+.11*mood)*level,3)
     halo(X(u),v,.014,.051,c,.19+.13*mood)
    }
   }
   for(let j=0;j<36;j++){
    const p=(flow*(.092+.031*sin(j))+j*.618)%1
    halo(X(.413*(j*.711%1)+.042*sin(5*p+j)),.68*p,.003,.005,white,.68*sin(p*PI))
   }
  }else if(house===12){
   for(const [u,v,z] of [[523,329,.75],[306,283,1],[50,263,1.2]]){
    const x=X(u/1600),y=v/1000
    halo(x,y,.112*z,.184*z,fireRed,.35+.26*mood)
    for(let i=0;i<8;i++){
     const q=i*TAU/8+flow*.37
     line(x,y,x+cos(q)*.051*z,y+sin(q)*.082*z,.0019,brass,.19+.57*step*level)
    }
   }
   for(let i=0;i<28;i++){
    const p=(flow*.16+i*.522)%1
    halo(X(.392*(i*.64%1)+.013*sin(i+p*3)),.622-p*.36,.004,.017,amber,.8*sin(p*PI))
   }
  }else if(house===13){
   const x=X(.203125),y=.331
   for(let j=0;j<6;j++){
    const a=flow*.82+j*PI/3
    for(let i=0;i<19;i++){
     const r=.048+i*.0045
     halo(x+r*cos(a),y+1.6*r*sin(a),.013,.018,brass,.12+.23*mood)
    }
   }
   for(let i=0;i<13;i++){
    const u=X(i*.033),v=.541-.166*(.5+.5*sin(i*1.28+flow*3))*(.41+.73*step+.45*drop)
    line(u,.541,u,v,.012,brass,.32+.24*mood)
    halo(u,v,.018,.018,white,.41)
   }
  }else if(house===14){
   for(let [u,v] of [[175,255],[413,402]]){
    const x=X(u/1600),y=v/1000,g=C(171,255,35)
    for(let k=0;k<3;k++)for(let j=0;j<6;j++){
     const a=j*PI/3+flow*.38*(k%2?-1:1),b=a+.84,r=.026+.025*k+.008*step
     line(x+cos(a)*r,y+sin(a)*r*1.6,x+cos(b)*r,y+sin(b)*r*1.6,.0022,k===1?g:iceBlue,.53+.43*mood)
    }
    halo(x,y,.098,.14,g,step*.68*level+.15)
    beam(x,y,X(.1+.21*cos(flow*1.06+side)),.744,.037,g,.27+.34*mood)
   }
  }else if(house===15){
   for(let i=0;i<16;i++){
    const q=(flow*.083+i*.62)%1,x=X(.433*(i*.673%1)+.025*sin(q*4+i)),y=.61-.56*q
    halo(x,y,.021,.035,amber,.71*sin(q*PI))
    line(x,y,x,y+.009,.004,brass,.9*sin(q*PI))
   }
   for(let j=0;j<3;j++)beam(X((133+j*196)/1600),.46+.043*side+.044*sin(3*j+1),X(.203+.206*cos(.89*flow+j)),0,.081,brass,.17+.19*mood)
  }
  // Reflected house light, outside the play area.
  halo(.5+d*.321,.622,.215,.165,tint,.061+.15*mood)
 }
 if(fx&&[0,3,4].includes(house)&&power>.24){
  const n=fx===2?102:64
  for(let j=0;j<n;j++){
   const t=(clock*(.173+.068*sin(j))+j*.618)%1,d=j%2?1:-1
   const x=.5+d*(.202+.281*(j*.711%1)+.052*sin(j+t*5)),y=.723-.69*sin(t*PI)
   const q=flow*(2.5+sin(j))+j
   line(x,y,x+.005*sin(q),y+.01*cos(q),.0025,j%4?j%3?A:B:white,clamp((power-.24)*2)*sin(t*PI))
  }
 }
}
function lights(){
 if(house>=0)return
 if(city)return
 if(mode==='tutorial'){
  for(let dir of [-1,1]){
   let x=.5+dir*.308
   halo(x,.53,.24,.32,A,.055)
  }
  return
 }
 if(quiet){
  for(let dir of [-1,1]){
   let x=.5+dir*.374,y=.23
   quad(pixel(x-.034,y),pixel(x+.034,y),pixel(x+.198,.77),pixel(x-.198,.77),B,.19,3)
   halo(x,y,.11,.18,B,.27)
  }
  return
 }
 for(let dir of [-1,1]){
  if(mode!=='tour'||venue!==0)for(let k=0;k<4;k++){
   let x=.5+dir*(.334-.0425*k),y=.074+(22+12*k)/1600*aspect
   if(k===3){x=.5+dir*.128;y=.169+11/1600*aspect}
   let u=.5+dir*(.16+.19*sin(clock*(.69+k*.13)+k*3)),v=.73
   let col=k%2?B:A,amount=.14+.11*energy+.09*drive
   quad(pixel(x-.006,y),pixel(x+.006,y),pixel(u+.13,v),pixel(u-.13,v),col,amount,3)
   quad(pixel(x-.003,y),pixel(x+.003,y),pixel(u+.037,v),pixel(u-.037,v),col,amount*.65,3)
   halo(x,y,.076,.071*aspect,col,.42+.29*energy)
   halo(x,y,.059,.005,white,.65)
   halo(x,y,.012,.012*aspect,white,.88)
  }
  if(mode!=='tour'||venue!==0)for(let n=0;n<6;n++){
   let x=.5+dir*(290-41*n)/1600,y=.169+11/1600*aspect
   let power=.48+.22*sin(clock*3+n*.9)+.28*energy
   halo(x,y,.041,.037*aspect,B,power*.61)
   halo(x,y,.012,.007,white,power*.76)
  }
  halo(.5+dir*.22,.43,.26,.39,A,.075+.08*energy)
  let p=sin(clock*.83)
  if(mode!=='tour'||venue===3)for(let j=0;j<4;j++){
   let x=.5+dir*(.15+j*.056),y=.48
   line(x,y,x+dir*(.14+j*.04+p*.15),-.05,.00075,A,.12+drive*.35)
  }
 }
 halo(.5,.228,.195,.15,B,.32+.21*energy)
 halo(.5,.228,.45,.009,A,.31+.3*energy)
}
// The board and twenty sprite cells share one atlas, uploaded only on a venue
// change. UV interpolation on the bed is perspective-correct in the stage VBO.
let boardTexture=null,board=null,uploaded=-1
function useBoard(s){
 const id=stage52?34+s.show52:s.cart?29+s.cart.venue:set41>=0?16+set41:house
 if(id<0||!window.Fingerboards||s.classicTrack){board=null;return}
 board=Fingerboards.make(id)
 if(!gl||uploaded===id)return
 gl.activeTexture(gl.TEXTURE2)
 if(!boardTexture)boardTexture=gl.createTexture()
 gl.bindTexture(gl.TEXTURE_2D,boardTexture)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,board.retro?gl.NEAREST:gl.LINEAR)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,board.sheet)
 gl.activeTexture(gl.TEXTURE0);uploaded=id
}
function tileQuad(a,b,c,d,u,v,w,h,tint=white){
 if(ptr+60>=verts.length)flush(additive)
 const x=(u+.5)/1536,X=(u+w-.5)/1536,y=(v+.5)/2048,Y=(v+h-.5)/2048
 vertex(a,tint,1,x,y,-2);vertex(b,tint,1,X,y,-2);vertex(c,tint,1,X,Y,-2)
 vertex(a,tint,1,x,y,-2);vertex(c,tint,1,X,Y,-2);vertex(d,tint,1,x,Y,-2)
}
function deckSkin(z0,z1){
 const wide=2.9
 if(gl)return tileQuad(xyz(-wide,0,z1),xyz(wide,0,z1),xyz(wide,0,z0),xyz(-wide,0,z0),0,0,928,2048)
 // Canvas fallback. Invert the camera at successive scanlines to avoid
 // warping the far edge when no GL context was granted.
 const from=syy(xyz(0,0,z1)),to=Math.min(cv.height,syy(xyz(0,0,z0)))
 const depth=y=>{const f=.82-y/cv.height;return f/(railPitch-2.2*f)}
 ctx.save();ctx.imageSmoothingEnabled=!board.retro
 const step=board.retro?2:3
 for(let y=from;y<to;y+=step){
  const z=depth(y),next=depth(y+step),v=(z1-z)*2048/(z1-z0)
  const half=.11*wide*cv.width/(1+2.2*depth(y+step*.5))
  ctx.drawImage(board.sheet,0,Math.max(0,v),928,(z-next)*2048/(z1-z0),cv.width*.5-half,y,half*2,step+.7)
 }
 ctx.restore()
}
function keySkin(i,z,target,s,tap){
 const hot=target&&(s.held.has(i)||flash[i]>.45)
 const slot=i+5*(target?(hot?3:2):tap?1:0)
 const w=1+2.2*z,x=.5+.11*(i-2)/w,y=.82-(z*railPitch+.018*sy)/w
 const rx=(target?.055:.0475)/w,ry=(target?.052:.044)/w
 const u=1024+slot%2*256,v=Math.floor(slot/2)*160
 const off=target&&i>=(s.lanes||5)
 if(ctx){
  ctx.save();ctx.imageSmoothingEnabled=!board.retro;ctx.globalAlpha=off?.37:1
  ctx.drawImage(board.sheet,u,v,256,160,(x-rx)*cv.width,(y-ry)*cv.height,2*rx*cv.width,2*ry*cv.height)
  ctx.restore()
 }else tileQuad(pixel(x-rx,y-ry),pixel(x+rx,y-ry),pixel(x+rx,y+ry),pixel(x-rx,y+ry),u,v,256,160,off?scale(white,.35):white)
}
function crossBars(s,z0,z1,tint){
 let tick=60/(s.bpm||120)/s.speed,phase=(s.time-(s.beatOffset||0))/s.speed
 if(!isFinite(phase))phase=0
 for(let i=-2;i<=Math.ceil(1/tick)+2;i++){
  let z=(i*tick)-(phase%tick)
  if(z<z0||z>z1)continue
  let emph=Math.round((s.time-(s.beatOffset||0)+z*s.speed)/(tick*s.speed))%4===0
  strip(-2.5,2.5,z,z+(emph?.0025:.001),.001,tint,(emph?.28:.15)*(s.beatStrength??1))
  if(board&&emph)for(let d of [-1,1])strip(2.51*d,2.63*d,z-.004,z+.004,.002,tint,.84)
 }
 return phase
}
function venueTrack(s,z0,z1){
 const edge=seaInk(board.edge),light=seaInk(board.shine)
 deckSkin(z0,z1)
 const phase=crossBars(s,z0,z1,light)
 for(let i=0;i<5;i++){
  const x=i-2,lit=s.held.has(i),hot=(lit?.25:0)+.29*flash[i],color=colors[i]
  strip(x-.46,x+.46,z0,z1,0,color,.023+hot,black)
  if(hot>.006)for(const d of [-1,1])strip(x+.427*d,x+.46*d,z0,z1,0,color,hot*1.26)
 }
 for(const d of [-1,1]){
  // Soft chevrons and shaft lights run only on the rim.
  strip(d*2.50,d*2.535,z0,z1,0,edge,.66+drive*.34)
  if(fx)for(let j=-2;j<17;j++){
   const z=j/16-(phase%(1/16))
   if(z<z0||z>z1)continue
   strip(2.52*d,2.56*d,z,z+.014,0,light,.65+.34*drive)
   if(tier>1)strip(2.84*d,2.89*d,z,z+.023,0,light,.87)
  }
 }
 strip(-2.52,2.52,-.032,.031,.001,black,.82)
 for(let d of [-1,1]){
  strip(-2.5,2.5,.029*d,.031*d,.001,edge,.66)
  for(let l=-2;l<=2;l++)strip(l-.25,l+.25,.029*d,.031*d,.001,colors[l+2],.76)
 }
 strip(-2.5,2.5,-.001,.001,.001,light,.8)
}
function track(s){
 // Full depth rails and carbon-black playing surface.
 const z0=-.104,z1=1.04
 useBoard(s)
 if(board)return venueTrack(s,z0,z1)
 strip(-2.76,2.76,z0,z1,-.033,C(23,22,28))
 strip(-2.53,2.53,z0,z1,0,C(22,22,32),1,C(9,9,17))
 for(let i=0;i<5;i++){
  let x=i-2,col=colors[i],active=s.held?.has(i),intensity=flash[i]
  strip(x-.49,x+.49,z0,z1,0,col,.045+.02*(i%2)+.17*active+.14*intensity,black)
  strip(x-.48,x-.45,z0,z1,0,white,.032)
  strip(x-.014,x+.014,z0,z1,0,col,.25,scale(col,.42))
  strip(x-.008,x+.008,z0,z1,0,white,.28)
  strip(x+.47,x+.50,z0,z1,0,C(5,5,9))
  strip(x+.48,x+.49,z0,z1,0,white,.16)
  if(active||intensity>.02)strip(x-.475,x+.475,-.104,1.04,0,col,.23*active+.28*intensity,black)
 }
 const phase=crossBars(s,z0,z1,white)
 for(let dir of [-1,1]){
  let x=2.5*dir
  let col=fx&&tier?tierColors[tier]:s.boost?B:A
  for(let [u,v,h,y,c] of [[0,.025,0,.055,C(19,22,29)],[.025,.045,.055,.069,C(210,211,218)],[.045,.08,.069,.07,C(95,95,111)],[.08,.18,.07,.07,C(24,24,34)],[.18,.197,.07,.07,C(132,130,143)],[.197,.23,.07,.01,C(55,55,64)],[.23,.28,.01,-.083,black]]){
   quad(xyz(x+dir*u,h,z0),xyz(x+dir*v,y,z0),xyz(x+dir*v,y,z1),xyz(x+dir*u,h,z1),c,1,0,scale(c,.47))
  }
  strip(x+dir*.057,x+dir*.079,z0,z1,.071,col,.89)
  for(let j=-2;j<28;j++){
   let z=(j/26)-(phase%(1/26))
   let power=.34+.31*(.5+.5*cos(26*z+clock*5))+.24*drive+.12*energy
   strip(x+.101*dir,x+.161*dir,z,z+.032,.071,col,power)
  }
 }
 if(mode==='tutorial'){
  // An upcoming-note guide fades as the attack reaches its strike line.
  let next=s.notes?.[s.idx||0]
  if(next){
   let wait=next.t-s.time,light=clamp((1.3-wait)*1.7)*clamp(wait*5)
   if(light>.005){
    let x=next.l-2,c=colors[next.l]
    strip(x-.38,x+.38,0,wait/s.speed,0,c,.14*light)
    for(let j=0;j<4;j++){
     let phase=(clock*1.65+j*.25)%1
     let z=(wait/s.speed)*(1-phase)
     strip(x-.157,x+.157,z,z+.0018,0,c,.84*light*sin(phase*PI))
    }
   }
  }
 }
 // The strike bar stays at z = 0 regardless of song speed or input delay.
 strip(-2.52,2.52,-.032,.031,.001,black,.93)
 for(let d of [-1,1]){
  strip(-2.5,2.5,.029*d,.031*d,.001,C(150,151,170),.64)
 }
 strip(-2.5,2.5,-.001,.001,.001,white,.63)
 // The target caps are drawn above the fire but below the chart.
}
const shape=[[-.61,-1],[.61,-1],[1,-.41],[1,.41],[.61,1],[-.61,1],[-1,.41],[-1,-.41]]
function ring(x,h,z,rx,rz){return shape.map(([u,v])=>xyz(x+rx*u,h,z+rz*v))}
function wall(a,b,c,shade=1){
 for(let i=0;i<8;i++){
  let n=(i+1)%8
  quad(a[i],a[n],b[n],b[i],scale(c,shade*[1,.64,.48,.9,1.2,.8,.59,.9][i]))
 }
}
function cap(points,c,end=c){
 quad(points[7],points[0],points[1],points[2],c)
 quad(points[7],points[2],points[3],points[6],c,1,0,end)
 quad(points[6],points[3],points[4],points[5],end)
}
function gem(i,z,target,s,tap=false){
 if(board)return keySkin(i,z,target,s,tap)
 let x=i-2,active=!!s.held?.has(i),hot=target&&(active||flash[i]>.45)
 let c=colors[i]
 if(target&&i>=(s.lanes||5))c=scale(c,.32)
 let r=target?.445:.383,rz=target?.020:.0155
 let h=target?.017:.08
 if(!target)z-=(h-.017)*sy/railPitch
 // Raised layered inserts. Their centers meet the target when the note is due.
 let a=ring(x,.004,z,r,rz),b=ring(x,h*.66,z,r*.982,rz*.99)
 let d=ring(x,h,z,r*.87,rz*.8),e=ring(x,h+.004,z,r*.75,rz*.65)
 wall(a,b,target?C(78,80,101):scale(c,.4))
 wall(b,d,target?(hot?white:c):blend(c,white,.24))
 wall(d,e,target?scale(c,.62):c)
 cap(e,target?(hot?c:scale(c,.12)):scale(c,.86),target?(hot?blend(c,white,.55):scale(c,.28)):blend(c,white,.5))
 if(!target){
  // A solid downward pick stroke is visible at speed on every fret color.
  for(let dir of [-1,1]){
   const tip=xyz(x,h+.014,z-.009),wing=xyz(x+dir*.166,h+.014,z+.003)
   quad(tip,wing,xyz(x+dir*.166,h+.014,z+.012),xyz(x,h+.014,z),black,.72)
   quad(xyz(x,h+.014,z-.006),xyz(x+dir*.155,h+.014,z+.004),xyz(x+dir*.155,h+.014,z+.01),xyz(x,h+.014,z+.001),white)
  }
  for(let dir of [-1,1])strip(x+dir*.26,x+dir*.304,z-.004,z+.004,h+.009,white,.65)
 }else{
  strip(x-.115,x+.115,z-.0008,z+.0008,h+.008,hot?white:c,.81)
 }
}
function ribbon(n,s,latched,l=n.l){
 let x=l-2,c=colors[l],a=latched?0:max(-.055,(n.t-s.time)/s.speed),b=min(1,(n.t+n.hold-s.time)/s.speed)
 if(a>=b)return
 if(board){
  const retro=board.retro,light=seaInk(board.shine)
  strip(x-.189,x+.189,a,b,.022,black,.87)
  strip(x-.16,x+.16,a,b,.023,c,latched?.97:.84)
  strip(x-.115,x+.115,a,b,.023,black,latched?.19:.42)
  strip(x-.039,x+.039,a,b,.024,white,latched?.9:.64)
  if(retro||['visor','bolts','tape','comic'].includes(board.form)){
   for(let q=b-.022;q>a+.014;q-=.022){
    strip(x-.157,x+.157,q-.0016,q+.0016,.025,black,.63)
    if(retro)strip(x-.089,x+.089,q+.002,q+.005,.026,white,.36)
   }
  }else if(!quiet){
   for(let d of [-1,1])strip(x+d*.14,x+d*.12,a,b,.029,white,.69)
  }
  strip(x-.204,x+.204,b-.005,b+.005,.031,c)
  strip(x-.16,x+.16,b-.0015,b+.002,.032,white,.82)
  if(latched){
   halo(.5+.11*x,.815,.073,.13,c,.93)
   for(let j=0;j<6;j++){
    const z=.008+((clock*1.8+j/6)%1)*.163
    if(z+.004<b)strip(x-.15,x+.15,z,z+.004,.038,light,.78)
   }
  }
  return
 }
 const strength=latched?.8+.2*sin(clock*22):.48
 strip(x-.20,x+.20,a,b,.022,c,.22)
 strip(x-.14,x+.14,a,b,.023,c,strength)
 strip(x-.045,x+.045,a,b,.025,white,latched?1:.58)
 for(let side of [-1,1])strip(x+.13*side-.014,x+.13*side+.014,a,b,.03,white,.87)
 strip(x-.185,x+.185,b-.004,b+.004,.034,c,1)
 if(latched){
  const u=.5+.11*x;halo(u,.815,.072,.092*aspect,c,.9)
  for(let k=0;k<8;k++){
   const z=.01+((clock*1.45+k/8)%1)*.14
   if(z+.004<b)strip(x-.18,x+.18,z,z+.003,.04,white,.65)
  }
 }
}
function tapRing(l,z){
 const x=l-2,shift=z-.006
 const outer=ring(x,.105,shift,.29,.014),inner=ring(x,.105,shift,.158,.0075)
 for(let j=0;j<8;j++){let k=(j+1)%8;quad(outer[j],outer[k],inner[k],inner[j],white)}
 cap(inner,black)
 for(let dir of [-1,1])strip(x+dir*.33-.03,x+dir*.33+.03,shift-.01,shift+.01,.108,white,.95)
}

// All chord heads use the same world coordinates as the single notes. Render
// their bracket first, so it cannot cover the attack or the hollow tap symbol.
// Reserved lanes are a region in chart space, not a fullscreen filter.
// Draw the warning beneath every note and its sustain, even with particles off.
function rivalRoad(s,v){
 const a=v.move,t=s.time,id=duel.id,c=duel.col
 const h=blend(c,white,.54),z0=a?clamp((a.first-.09-t)/s.speed):0,z1=a?clamp((a.last+.1-t)/s.speed):0
 const u=v.energy,q=v.phase,amt=.35+u*.65
 const path=(x,z,x1,w,col,size,alpha)=>{
  const p=xyz(x,.018,z),e=xyz(x1,.018,w)
  line(.5+.5*p[0]/p[2],.5-.5*p[1]/p[2],.5+.5*e[0]/e[2],.5-.5*e[1]/e[2],size,col,alpha)
 }
 if(v.step==='counter'){
  for(const side of [-1,1]){
   let z=q*q
   strip(side*2.39,side*2.59,z*.6,z+.018,.045,iceBlue,.76*u,white)
  }
  if(fx){const e=clamp(q*2.7),x=mix(.5+.11*(v.lane-2),.88,e),y=mix(.81,.31,e)-.24*sin(e*PI)
   halo(x,y,.064,.092,iceBlue,u)
   pulseArc(x,y,.015+q*.042,t,t+TAU,white,.82*u,.003,16)
   if(e===1)pulseArc(.88,.32,.12+q*.22,0,TAU,iceBlue,u,.005,28)
  }
  return
 }
 if(v.lock>=0&&z1>z0){
  const x=v.lock-2
  strip(x-.46,x+.46,z0,z1,.009,black,.89)
  for(const side of [-1,1])strip(x+side*.38,x+side*.46,z0,z1,.015,c,.84)
  for(let j=0;j<18;j++){
   const z=z0+j*.057
   if(z>=z1)break
   if(id===5){
    path(x-.41,z,x+.22,min(z+.019,z1),h,.002,.85)
    path(x+.22,min(z+.019,z1),x-.13,min(z+.048,z1),c,.002,.94)
   }else if(id===9){
    for(let i=-1;i<=1;i++){
     const p=x+.235*i,wave=sin(t*8+j*2+i*3),dz=.043+.012*wave
     const fire=(width,d,hue,tip)=>quad(xyz(p-width,.02,z),xyz(p+width,.02,z),xyz(p+width*.78,.02,min(z+d*.54,z1)),xyz(p+width*wave,.02,min(z+d,z1)),hue,.95,0,tip)
     fire(.115,dz,C(255,56,20),amber)
     fire(.067,dz*.64,amber,houseGold)
     fire(.03,dz*.31,houseGold,white)
    }
   }else if(id===11){
    for(const side of [-1,1]){
     path(x+side*.3,z,x+side*.3,min(z+.052,z1),c,.003,.95)
     path(x+side*.21,z,x+side*.21,min(z+.023,z1),h,.002,.69)
    }
    if(j%3===0)strip(x-.35,x+.35,z,min(z+.01,z1),.021,c,.86)
   }else{
    for(const side of [-1,1])path(x+side*.38,z,x-side*.38,min(z+.042,z1),side===1?h:c,.002,.69)
   }
  }
 }
 if(!fx)return
 for(const side of [-1,1]){
  const x=side*2.44,steps=15
  for(let i=0;i<steps;i++){
   const z=i/steps,w=(i+1)/steps,ang=TAU*(2*z-t*.8)
   let value=0,other=0
   switch(id){
    case 0:value=.23*(i%2);break
    case 1:value=.21*sin(ang);other=.21*sin(ang+.81);break
    case 2:value=abs(sin(ang+5*i))*.4;other=value;break
    case 3:value=.31*cos(ang*.56);other=.31*cos((ang+.81)*.56);break
    case 4:value=(i%3===0?.43:0);break
    case 5:value=(i%2?.16:0)+.1*sin(t*11);break
    case 6:value=.23*sin(ang*1.5);other=.23*sin(ang*1.5+1.24);break
    case 7:value=.34*abs(sin(t*2.5));other=value;break
    case 8:value=.21*(i%3);other=.09;break
    case 9:value=.31*abs(sin(ang*1.4));break
    case 10:value=.105*(i%4);other=value;break
    case 11:value=.12*cos(t*3);other=value;break
   }
   path(x+side*value,z,x+side*other,w,i%3?c:h,.0029,amt)
   if(id===2||id===10)path(x,z,x+side*value,z,h,.003,amt)
   if(i%4===0)strip(x-.05,x+.05,z,z+.012,.02,h,amt)
  }
 }
 if(v.step==='warn'){
  const p=clamp((q-.33)*1.52),tx=.5+.11*((v.lock>=0?v.lock:v.lane)-2)/(1+2.2*z0),ty=.82-railPitch*z0/(1+2.2*z0)
  const orb=e=>[mix(.88,tx,e),mix(.31,ty,e)-.2*sin(e*PI)]
  for(let i=0;i<9;i++){
   const a=orb(max(0,p-.026*i)),b=orb(max(0,p-.026*(i+1)))
   line(...a,...b,.006-.00055*i,i%2?c:h,.83)
  }
  const [x,y]=orb(p)
  halo(x,y,.035,.066,c,.94)
  pulseArc(x,y,.023+.009*sin(q*PI),t*3,t*3+TAU*.81,h,.8,.002,15)
 }
}
// The outline marks a counter target, independent of tap/strum and of fret colour.
function counterGem(x,y,w,tint){
 const r=.046/w
 for(const d of [-1,1]){
  const X=x+d*r*.72,Y=y-.052/w
  const diamond=(rad,color)=>{
   const w0=rad/aspect
   quad(pixel(X-w0,Y),pixel(X,Y-rad*1.22),pixel(X+w0,Y),pixel(X,Y+rad*1.22),color,1)
  }
  diamond(.0175/w,black)
  diamond(.014/w,tint)
  diamond(.0105/w,white)
 }
}
function rivalSeal(v){
 if(v.lock<0||v.step!=='attack')return
 const x=.5+.11*(v.lock-2),y=.812,c=duel.col
 const rect=(rx,ry,col,a=1,dy=0)=>quad(pixel(x-rx,y+dy-ry),pixel(x+rx,y+dy-ry),pixel(x+rx,y+dy+ry),pixel(x-rx,y+dy+ry),col,a)
 rect(.043,.038,black,.96)
 for(const d of [-1,1]){
  line(x-.038,y+d*.033,x+.038,y-d*.033,.005,c,.76)
  line(x-.038,y+d*.033,x+.038,y-d*.033,.0015,white,.72)
 }
 pulseArc(x,y-.007,.018,PI,2*PI,white,1,.004,16)
 rect(.016,.016,black);rect(.014,.014,houseGold,1,.006);rect(.0025,.007,black,1,.006)
}

function notes(s){
 const list=s.notes||[],first=max(0,s.idx||0)
 let last=first
 while(last<list.length&&list[last].t<=s.time+s.speed)last++
 if(window.Feel52)Feel52.draw(s,first,last,{strip,line,quad,pixel,xyz,colors,white,black,houseGold,iceBlue,aspect,railPitch,sy})
 if(s.sustain){
  const n=s.sustain
  if(n.lanes?.length)for(const l of n.lanes)ribbon(n,s,true,l)
  else ribbon(n,s,true)
 }
 for(let j=last-1;j>=first;j--){
  const n=list[j],z=(n.t-s.time)/s.speed
  if(z<-.086||n.l<0||n.l>4)continue
  if(window.Feel52&&(n.tech52==='open'||n.tech52==='solo'))continue
  const group=n.lanes?.length>1?n.lanes:null,lo=group?min(...group):n.l,hi=group?max(...group):n.l
  const w=1+2.2*z,y=.82-(z*railPitch+.018*sy)/w
  if(group){
   const a=lo-2,b=hi-2
   strip(a,b,z-.009,z+.009,.024,black,.94)
   strip(a,b,z-.005,z+.005,.024,n.accent?houseGold:white,.91)
   strip(a,b,z-.002,z+.002,.024,black,.92)
  }
  for(let i=0;i<(group?group.length:1);i++){
   const l=group?group[i]:n.l,c=colors[l],x=.5+.11*(l-2)/w
   halo(x,y+.014/w,.055/w,.061*aspect/w,black,.96)
   halo(x,y,.071/w,.059*aspect/w,c,.3)
   if(n.hold)ribbon(n,s,false,l)
   if(n.echo||n.crystal){
    const color=n.echo?iceBlue:violet
    for(let k=0;k<2;k++){
     const q=z+.022+k*.007
     strip(l-2.21+k*.05,l-1.79-k*.05,q,q+.003,.03,color,.82-.31*k)
    }
   }
   const linked=n.tap&&(!n.hopo||j!==first||s.combo>0)
   gem(l,z,false,s,linked)
   if(linked&&!board)tapRing(l,z)
   if(n.rune&&n.rune!==s.cleared+1&&duel&&duel.enemy>0)counterGem(x,y,w,duel.col)
   if(n.accent)accentBadge(x,y,w,l===lo,l===hi)
   halo(x,y-.012/w,.064/w,.013/w,c,.21)
  }
 }
}
function flame(x,y,w,h,c,opacity,seed){
 if(ctx){
  for(let j=0;j<6;j++){
   let dx=(j-2.5)*w*.34
   let ty=y-h*(1-abs(dx)/w)*(.67+.32*cos(clock*30+j))
   quad(pixel(x+dx-w*.29,y),pixel(x+dx+w*.29,y),pixel(x+dx+.001,ty),pixel(x+dx,ty),c,opacity,3)
  }
 }else quad(pixel(x-w,y),pixel(x+w,y),pixel(x+w,y-h),pixel(x-w,y-h),c,opacity,4+(seed%25))
 halo(x,y-.17*h,w*1.5,h*.65,c,.49*opacity)
}
// Each hit feeds one burner. Held notes build heat without retriggering their attack.
let house=-1,genre='rock',fx=1,deck=0,tier=0,power=0,burst=-99,heldHeat=0
const burners=[0,0,0,0,0],fireRed=C(255,54,4),amber=C(255,170,29)
function ignite(s,dt){
 set41=Number.isInteger(s.house)&&s.house>=16&&window.Worlds?.sets[s.house-16]&&mode!=='tutorial'?s.house-16:-1
 house=set41>=0?-1:Number.isInteger(s.house)&&!quiet?max(0,min(15,s.house)):-1
 genre=s.genre||'rock';fx=quiet?0:min(2,max(0,s.fx??1))
 deck=clamp((s.deck||0)/5)
 const stage=min(7,max(0,s.streak??rank52(s.combo||0)))|0
 if(stage>tier&&s.combo>0)burst=clock
 tier=stage
 const heat=s.sustain&&s.held?.has(s.sustain.l)?clamp((s.time-s.sustain.t)*1.35):0
 heldHeat=heat||0
 power+=(clamp(.31*drive+.112*tier+.1*deck+.2*heldHeat)-power)*(1-Math.exp(-dt*5))
 for(let i=0;i<5;i++){
  const latched=(s.sustain?.l===i||s.sustain?.lanes?.includes(i))&&s.held?.has(i)
  burners[i]=max(flash[i],latched?.63+.36*heldHeat:0,burners[i]-dt*2.85)
 }
}
function fretFire(){
 for(let i=0;i<5;i++){
  const k=burners[i]
  if(k<.02)continue
  const x=.5+(i-2)*.11,y=.804,c=colors[i],s=clock*9+i*47
  const w=.034+.007*power,h=(fx===2?.145:.116)*(.83+.61*power+.18*heldHeat)*Math.sqrt(k)
  const hot=blend(c,axeColors[axe],.33+.33*power),core=blend(c,amber,.54)
  if(board?.retro){
   // A stepped flame in the palette of the cartridge.
   const accent=seaInk(board.shine)
   for(let j=-3;j<=3;j++){
    const col=j%2?c:accent
    const top=Math.round(1+7*(.61+.3*sin(j*7+s*1.8))*(1-.12*abs(j)))
    for(let row=0;row<top;row++){
     const a=x+.007*j,b=y-row*h/8
     quad(pixel(a-.0035,b),pixel(a+.0035,b),pixel(a+.0035,b-h/8),pixel(a-.0035,b-h/8),row?col:white,k*(.83-.09*row))
    }
   }
   continue
  }
  flame(x,y,w,h*(1+.09*sin(s)),hot,.81*k,i*3)
  if(fx){
   for(const d of [-1,1]){
    let u=x+d*(.023+.004*sin(s*d)),v=(.56+.12*sin(s*d+3)+.27*power)*h
    flame(u,y,.017,v,hot,k*.7,i*7+d+14)
   }
   flame(x,y+.002,w*.63,h*.56,core,k*.91,i+17)
   const n=4+Math.floor((5+3*fx)*power)
   for(let j=0;j<n;j++){
    const t=(clock*(1.52+.25*sin(j))+j*.618)%1
    const xx=x+.027*sin(j*14+s*.17+t*1.9)*(1+.21*t),yy=y-h*t*(1.08+.23*cos(j*18))
    line(xx,yy,xx-.001,yy+.009,.0012,j%3?core:c,(1-t)*k)
   }
  }
  halo(x,y,.047,.016,white,k*.50)
 }
}
// Paired pyrotechnics, then a ballistic fan of sparks at a streak milestone.
function stageFire(s){
 if(!fx)return
 const response=max(clamp(1-(clock-lastHit)*1.95),heldHeat,s.boost?.95:0)
 const life=clamp((clock-burst)/1.06),blast=sin(life*PI)**.65
 const n=fx===2&&eye>.7?4:3
 const source=[fireRed,iceBlue,fireRed,violet,brass,brass,iceBlue,rose,mint,violet,iceBlue,mint,rose,brass,mint,amber][house]||fireRed
 for(const d of [-1,1]){
  const u=.5+d*.305,v=.664
  for(let i=0;i<n;i++){
   const gate=clamp((power+.18-.30*i)*4)
   const gain=(power*response*(1-i*.09)+blast*.53)*gate
   const p=1.12*Math.tanh(gain)
   if(p<.035)break
   const x=u+d*.045*i,y=v-.043*i
   const h=(.09+.23*p)*(.91+.09*sin(clock*14+i*32))*(fx===2?1.2:1)
   if(house===1||house===11){
    // The cold jets break into needles of ice rather than warm flames.
    crystal(x,y,h*.75,d*(i*.19-.14),source,.72*p)
    quad(pixel(x-.011,y),pixel(x+.011,y),pixel(x+.055,y-h),pixel(x-.055,y-h),source,.39*p,3)
   }else if(house===3||house===6||house===9||house===14){
    // Segmented laser plumes on the electronic stages.
    for(let j=-1;j<=1;j++){
     const X=x+.031*j+.049*sin(showTime*2+i),Y=y-h*(.96+.16*j)
     const color=j?spectral(i*.12+j*.16+showTime*.12):source
     quad(pixel(x-.004,y),pixel(x+.004,y),pixel(X+.016,Y),pixel(X-.016,Y),color,.86*p,3)
     line(x,y,X,Y,.00094,color,.43*p)
    }
   }else if(house===5||house===13||house===8||house===7){
    // Individual ballistic trails from the golden fountains and water jets.
    for(let j=0;j<9*eye;j++){
     const z=fract(showTime*1.31+j*.618),vx=.084*sin(j*814+i),vy=h*(.56+.32*cos(j*456))
     const u=x+vx*z,v=y-vy*4*z*(1-z)
     line(u,v,u-.051*vx,v+.162*vy*(1-2*z),.0014,j%3?source:white,sin(PI*z)*p)
    }
    halo(x,y-h*.15,.046,h*.62,source,.37*p)
   }else if(house===4||house===10||house===15){
    const w=.048+h*.16,X=x+.034*sin(showTime*1.6+i)
    quad(pixel(x-.018,y),pixel(x+.018,y),pixel(X+w,y-h),pixel(X-w,y-h),source,.37*p,3)
    quad(pixel(X-w,y-h),pixel(X+w,y-h),pixel(X+w,y),pixel(X-w,y),source,.56*p,41+i)
   }else flame(x,y,.030,h,i%2?A:source,.71*p,6+i*4+d)
   halo(x,y,.061,.048,source,.41*p)
  }
  if(blast<.01)continue
  const cx=u+d*.044,cy=v-.25*life
  halo(cx,cy,.125,.14,source,.31*blast)
  for(let i=0;i<24+fx*12;i++){
   const theta=(i*.618%1-.5)*2.9,spd=.24+.38*(i*.397%1)
   const vx=sin(theta)*spd*d/aspect,vy=-cos(theta)*spd
   const x=cx+vx*life,y=cy+vy*life+.36*life*life
   line(x,y,x-.056*vx,y-.056*(vy-.25+.72*life),.0015,i%3?source:white,blast)
   if(i%3===0)halo(x,y,.009,.015,A,.52*blast)
  }
 }
}
function comboBackdrop(s){
 const gain=clamp(1-(clock-lastHit)/.43)
 for(let dir of [-1,1]){
  if(!quiet&&((drive>.19&&gain>0)||s.boost)){
   let power=(s.boost?.58:.0)+gain*.71*drive
   if(theme==='frost'){
    for(let j=0;j<7;j++){
     const x=.5+dir*(.309+(j-3)*.018)
     const h=(.1+.113*(1-abs(j-3)/4)+level*.018)*(.63+.19*sin(j*36)+.31*power)
     crystal(x,.783,h,(j-3)*.22*dir,A,power*.72)
     halo(x,.783,.045,.053,B,.22*power)
    }
   }else{
   flame(.5+dir*.218,.48,.041,(.11+.21*drive)*(.72+.27*energy),A,power,dir+5)
   flame(.5+dir*.278,.5,.034,.22*(.85+.28*energy),B,power*.78,dir+8)
   }
  }
 }
}
function feedback(s){
 if(quiet){
  const beat=(s.time-(s.beatOffset||0))*(s.bpm||120)/60,phase=(beat%4+4)%4
  for(let i=0;i<4;i++){
   const x=.5+(i-1.5)*.029,p=phase>=i&&phase<i+1?1-(phase-i):0
   halo(x,.178,.019,.024,A,p*.85)
   line(x-.009,.178,x+.009,.178,.0028,i===0?A:white,.24+p*.74)
  }
 }
 let elapsed=clock-lastHit,gain=clamp(1-elapsed/.43)
 // A veil of reflected light across the far edge of the track.
 const rimInk=board?seaInk(board.edge):A
 const lip47=.82-railPitch*1.04/(1+2.2*1.04)
 halo(.5,lip47,.19,.042,rimInk,.42)
 halo(.5,lip47+.002,.108,.004,board?seaInk(board.shine):B,.49)
 for(let dir of [-1,1]){
  let x=.5+dir*.29
  halo(x,.819,.058,.16,rimInk,.22+.24*drive+.36*gain)
  // Each relic pair is represented by one matched pair of faceted rail lights.
  for(let n=0;n<Math.round(deck*5);n++){
   const z=.064+n*.052,w=1+2.2*z,dx=dir*2.703
   const x=.5+.11*dx/w,y=.82-(railPitch*z+sy*.124)/w
   const k=fx?.38+.48*power+.14*cos(clock*3.4-n*1.18):.41
   const color=colors[n]
   const p=xyz(dx,.124,z+.013),q=xyz(dx,.124,z-.013)
   const a=xyz(dx-.093,.124,z),b=xyz(dx+.093,.124,z)
   quad(p,a,q,p,color,k,0,white)
   quad(p,b,q,p,white,k,0,color)
   halo(x,y,.023/w,.032/w,color,k*.74)
  }
  if(fx&&drive>.1)for(let j=0;j<24;j++){
   let z=((j+1)/24-clock*.23)%1;if(z<0)z+=1
   let p=xyz(dir*(2.93+.45*sin(j*231)),.24,z)
   let x=.5+.5*p[0]/p[2],y=.5-.5*p[1]/p[2]
   line(x,y,x+dir*.005/p[2],y+.019/p[2],.001,A,drive*.59)
  }
 }
 // Airborne cinders lift from the stage between the highway and the crowd.
 if(fx&&theme!=='frost')for(let i=1;i<(eye<.7?25:57);i++){
  let phase=(i*.75177+clock*(.07+.047*sin(i)))%1,dir=i%2?1:-1
  let x=.5+dir*(.143+.257*(.5+.5*cos(111*i))+.021*sin(i+clock*.8))
  let y=.98-phase*.77
  if(abs(x-.5)<.106+(y-.22)*.33)continue
  let size=.0016+.0013*sin(i*135),a=sin(phase*PI)*(.4+.31*drive)
  let c=i%3?A:B
  halo(x,y,size*3,size*aspect*3,c,a*.41)
  line(x,y,x+size*.42,y+size*1.4,size*.32,c,a)
 }
 for(let i=0;i<5;i++){
  let x=.5+(i-2)*.11,y=.82,c=colors[i],active=!!s.held?.has(i)
  let k=.12+(active?.22:0)+.29*flash[i]
  halo(x,y,.097,.066*aspect,c,k)
  if(active||flash[i]>.02)halo(x,y,.053,.012,white,k)
 }
 for(let j=strikes.length-1;j>=0;j--){
  let p=strikes[j],age=clock-p.t
  if(age>.8||age<-.2){strikes.splice(j,1);continue}
  let x=.5+(p.l-2)*.11,y=.813,life=clamp(1-age/.49),col=colors[p.l]
  let m=pow(life,1.8)
  if(board?.retro){
   if(fx&&life>0){
    const edge=seaInk(board.shine)
    for(let i=0;i<Math.min(18,p.sparks.length);i++){
     const a=p.sparks[i],q=clamp(1-age/a.ttl)
     if(!q)continue
     const X=Math.round((x+a.u*age/aspect)*320)/320,Y=Math.round((y+a.v*age+.58*age*age)*200)/200
     const u=(1+(i%3))/320,v=u*aspect
     quad(pixel(X,Y),pixel(X+u,Y),pixel(X+u,Y+v),pixel(X,Y+v),i%4?col:edge,q)
    }
    halo(x,y,.055,.027,white,m*.42)
   }
   continue
  }
  if(fx&&life>0){
   let h=(.115+.075*p.d)*(.83+.17*cos(age*43))*life

   if(fx&&(duel||s.trail))trailFX(x,y,m*.57,age,p.l,duel?.trail??s.trail)
   else if(fx&&theme==='frost'){
    for(let i=-2;i<=2;i++)crystal(x+i*.012,y,h*(.83-.17*abs(i)),i*.27,blend(col,A,.65),m)
   }
   if(age<.3)axeStrike(x,y,age,eye*life,p.l)
   halo(x,y,.082,.009,white,m*.39)
   halo(x,y,.053,.048,white,m*.39)
  }
  for(let part of p.sparks){
   if(!fx)break
   let X=x+part.u*age/aspect,Y=y+part.v*age+.58*age*age
   let progress=clamp(1-age/part.ttl)
   if(progress<=0)continue
   let len=.021*progress
   let c=part.w?white:col
   if((duel?duel.trail===3:theme==='frost')&&!part.w){
    crystal(X,Y,.021*progress,sin(age*12+part.u*23),blend(col,A,.5),progress)
    continue
   }
   line(X,Y,X-len*part.u/aspect,Y-len*(part.v+1.16*age),.0019*progress,c,progress)
   halo(X,Y,.006,.006*aspect,c,.69*progress)
  }
 }
}
// Duel VFX. The attack arc is drawn in the wings and above the fretboard, then
// the solid fretboard and gems are rendered on top. The combat HUD stays in DOM.
let duel=null,volley=[],shotID=0
const trailTones=[C(255,190,62),C(52,166,255),C(255,76,21),C(112,245,255),C(226,111,255)]
const enemyTones=[C(255,100,56),C(165,239,67),C(211,132,255),C(73,222,255),C(255,195,67)]
const styles=['hit','crit','miss','ko','block','burst']
function attack(kind,strength=1){
 if(!styles.includes(kind))return
 volley.push({kind,force:clamp(Number(strength)||0),start:null,seed:++shotID})
 if(volley.length>15)volley.shift()
}
function arena(spec){
 if(!spec){duel=null;volley.length=0;return}
 const id=max(0,min(11,spec.boss|0)),boss=[0,1,2,3,4,0,2,1,3,0,2,4][id],trail=max(0,min(4,spec.trail|0))
 const p=spec.color
 const col=/^#[a-fA-F\d]{6}$/.test(p)?C(parseInt(p.slice(1,3),16),parseInt(p.slice(3,5),16),parseInt(p.slice(5,7),16)):enemyTones[boss]
 const phase=max(1,min(3,spec.phase|0))
 duel={id,boss,trail,col,phase,charge:clamp(spec.charge||0),hp:clamp(spec.hp??1),enemy:clamp(spec.enemy??1),power:clamp(spec.power||0)}
 A=blend(A,col,.71)
 B=blend(B,[C(255,196,75),C(23,255,175),C(255,48,138),C(93,113,255),C(255,71,100)][boss],.63)
}
function pulseArc(x,y,r,from,to,tint,alpha,width=.0017,n=32){
 let X=x+r*cos(from)/aspect,Y=y+r*sin(from)
 for(let i=1;i<=n;i++){
  const a=mix(from,to,i/n),u=x+r*cos(a)/aspect,v=y+r*sin(a)
  line(X,Y,u,v,width,tint,alpha);X=u;Y=v
 }
}
function spectral(t){
 return [.1,0,.2].map((_,i)=>.55+.44*cos(TAU*(t-i/3)))
}
function duelBackdrop(){
 const {boss,col,phase,charge,enemy,power,hp,trail}=duel
 const intensity=.21+.092*phase+.31*energy+.26*charge
 const beat=.79+.18*sin(clock*(3.1+.75*phase)),flow=clock*(.27+.14*phase)
 const x=.88,y=.34,friend=trailTones[trail]
 halo(.89,.32,.25,.48,col,intensity*.45)
 halo(.12,.34,.20,.39,friend,.085+.2*power)
 if(hp<.27)halo(0,.32,.21,.59,C(250,26,61),(.3+beat*.33)*(1-hp/.27))
 // Broken backlit rings behind the fighters; charge and phase change their pace.
 for(let k=0;k<2;k++){
  const a=k?x:.12,d=k?1:-1,source=k?col:friend,z=k?charge:power
  const r=.137+.009*beat+.011*z
  if(k&&!enemy)continue
  for(let j=0;j<6;j++){
   const q=j*TAU/6+flow*d
   pulseArc(a,y,r,q,q+.85,source,.33+z*.38,.0021,10)
   pulseArc(a,y,r+.008,-q,-q+.36,source,.25+z*.35,.0013,7)
  }
  for(let j=0;j<28;j++){
   let q=j*TAU/28-flow*d*.23
   let m=r+.021+(j%7===0?.012:.001)
   line(a+(r+.014)*cos(q)/aspect,y+(r+.014)*sin(q),a+m*cos(q)/aspect,y+m*sin(q),.0018,j%7?source:white,.29+.48*z)
  }
  halo(a,y,r*1.85/aspect,r*1.85,source,.35+.22*z)
  if(z>.83)halo(a,y-.142,.108,.005,white,(z-.83)*2)
 }
 if(!enemy)return
 // Signature environments — kiln jets, venom coils, radar waves, frozen reef,
 // and the blades of a rotating eclipse. Every boss keeps the song's scenery.
 if(boss===0){
  for(let i=0;i<7;i++){
   const u=.765+.033*i,v=.663+.017*sin(i+flow)
   flame(u,v,.049,(.075+.06*(1+sin(i*6.9+clock*3))+charge*.12)*intensity,col,.81*intensity,i*1.3)
  }
  for(let i=0;i<25;i++){
   let q=(clock*.4+.17*i)%1,u=.765+(i*.083)% .24+.018*sin(clock*2+i)
   line(u,.68-q*.55,u+.002,.66-q*.55,.0011,houseGold,Math.sin(PI*q)*.84)
  }
 }else if(boss===1){
  for(let j=0;j<2;j++){
   let a,b
   for(let i=0;i<=36;i++){
    let t=i/36,u=.87+.103*cos(t*12+flow*3+j*PI),v=.08+.56*t
    if(i)line(a,b,u,v,.0019,col,intensity*.56)
    if(i%3===0){
     halo(u,v,.012,.02,col,.73*intensity)
     if(i%6===0)pulseArc(u,v,.005,0,TAU,col,.8*intensity,.0013,8)
    }
    a=u;b=v
   }
  }
 }else if(boss===2){
  for(let i=0;i<4;i++){
   let f=(flow*.52+i*.25)%1
   pulseArc(x,y,.135+.26*f,0,TAU,col,(1-f)*intensity,.0014,65)
  }
  for(let i=0;i<23;i++){
   const q=i*TAU/23-flow,r=.184+.05*intensity*(1+sin(clock*7+7*i))
   line(x+.165*cos(q)/aspect,y+.165*sin(q),x+r*cos(q)/aspect,y+r*sin(q),.004,i%3?col:B,.52*intensity)
  }
 }else if(boss===3){
  for(let i=0;i<11;i++){
   let u=.746+.026*i,v=.692+.02*sin(5*i+flow)
   crystal(u,v,(.093+.053*cos(i*31)+.054*charge)*beat,(i-5)*.16,col,.67*intensity)
   const rise=(i*.37+clock*.164)%1
   halo(u,.66-rise*.55,.005,.011,col,.48*(1-rise))
  }
 }else{
  for(let i=0;i<16;i++){
   let q=i*TAU/16+flow*.7
   let r=i%2?.202:.247+.036*beat
   const pos=(z,t)=>pixel(x+z*cos(t)/aspect,y+z*sin(t))
   quad(pos(.15,q-.087),pos(.175,q),pos(.15,q+.087),pos(r,q),i%2?B:col,.68*intensity)
  }
  halo(x,.34,.275,.008,col,intensity*.64)
 }
}
function strikeRoute(q,inbound,curl,shift=0){
 const arc=4*q*(1-q)
 return [inbound?.88-.76*q:.12+.76*q,.34-(.193+curl)*arc+shift]
}
function beam(kind,force,seed,t){
 const towards=kind==='miss'||kind==='block',crit=kind==='crit',burst=kind==='burst',block=kind==='block',ko=kind==='ko'
 const style=towards?[2,0,4,3,1][duel.boss]:duel.trail
 const col=towards?duel.col:trailTones[style]
 const width=.0017+.0019*force+(burst?.0034:crit?.0016:0)
 const ttl=ko?.08:burst?.31:crit?.215:.185
 const head=clamp(t/ttl),tail=clamp((t-(burst?.27:.107))/ttl),impact=t-ttl
 const curl=.006+.013*sin(seed*181)
 if(!ko&&head>tail){
  let nodes=style===1?26:38,spread=burst?3:style===4?2:1
  for(let thread=0;thread<spread;thread++){
   let X,Y
   for(let i=0;i<=nodes;i++){
    const p=i/nodes,q=mix(tail,head,p),jitter=style===1?.018*sin(i*13.5+Math.floor(clock*24)+seed)*sin(PI*p):0
    const offset=style===4?.012*sin(q*32+clock*12+thread*PI):burst?(thread-1)*.018:0
    const [x,y]=strikeRoute(q,towards,curl,jitter+offset*sin(PI*q))
    const color=style===4?spectral(q*1.4+thread*.32+clock*.36):col
    if(i){
     const v=(.12+.85*p)*(1-.61*tail)
     line(X,Y,x,y,width*4,color,v*.21)
     line(X,Y,x,y,width*1.7,color,v*.81)
     line(X,Y,x,y,width*.53,white,v*.91)
     if(i%5===0&&thread===0){
      if(style===2)flame(x,y,.022,.052+.04*force,color,v*.77,i+seed)
      if(style===3)crystal(x,y+.018,.042,cos(i*75),color,v)
      if(style===0||style===4){
       let a=(i+seed)*11.2+clock*8,u=x+.012*cos(a),b=y+.033*sin(a)
       line(x,y,u,b,.0015,color,v*.79)
       halo(u,b,.008,.013,color,v)
      }
     }
    }
    X=x;Y=y
   }
  }
  const [x,y]=strikeRoute(head,towards,curl)
  halo(x,y,.065,.081,col,.83)
  halo(x,y,.032,.039,white,.82)
  halo(x,y,.07,.006,white,.95)
 }
 if(impact<0)return
 const fade=clamp(1-impact/(ko?.92:burst?.56:.36))
 if(!fade)return
 const bright=block?C(78,253,231):ko?duel.col:col
 const x=towards?.12:.88,y=.34,mag=ko?1.8:burst?1.45:crit?1.22:1
 const blast=(.44+.56*force)*fade,sqrt=Math.sqrt(1-fade)
 const r=.084+sqrt*.185*mag
 if(block){
  for(let j=0;j<3;j++)pulseArc(x,y,.13+j*.017+sqrt*.009,-1.19,1.19,bright,blast*(1-j*.22),.004*(1.25-.26*j),23)
 }else{
  pulseArc(x,y,r,0,TAU,bright,blast*.28,.012,52)
  pulseArc(x,y,r,0,TAU,bright,blast*.79,.0023,52)
 }
 halo(x,y,.192*mag,.267*mag,bright,blast*.9)
 halo(x,y,.27*mag,.014*mag,white,blast*.81)
 for(let i=0;i<mag*22;i++){
  const q=seed*15.2+i*2.4,r1=.091+(.086+.16*((i*19.87)%1))*mag*sqrt
  const dx=cos(q)/aspect,dy=sin(q),u=x+r1*dx,v=y+r1*dy
  const c=style===4?spectral(i*.053):i%3?bright:white
  line(u,v,u+dx*.04*fade,v+dy*.04*fade,.0016*mag,c,blast)
  halo(u,v,.007*mag,.012*mag,c,blast*.7)
 }
}
function volleyDraw(){
 // Ages start on the first rendered frame, even if the window was paused.
 for(let j=volley.length-1;j>=0;j--){
  const shot=volley[j]
  if(shot.start===null)shot.start=clock
  const t=clock-shot.start
  if(t>1.05||t<0){volley.splice(j,1);continue}
  beam(shot.kind,shot.force,shot.seed,t)
 }
}
function trailFX(x,y,life,age,seed,style){
 const col=trailTones[style]
 if(style===0){
  for(let i=0;i<10;i++){
   const q=PI*(.05+i*.1),dx=cos(q)/aspect,dy=-sin(q)
   const r=.018+age*.32
   line(x+dx*r,y+dy*r,x+dx*(r+.027*life),y+dy*(r+.027*life),.002,col,life)
  }
 }else if(style===1){
  for(let d of [-1,1])arcBolt(x,y,x+d*.028,y-.13*life,Math.floor(age*29)*2+d,.68*life)
 }else if(style===2){
  flame(x,y,.055,.177*life,col,life,seed*4)
 }else if(style===3){
  for(let i=-2;i<=2;i++)crystal(x+i*.011,y,.116*life*(1-.17*abs(i)),i*.27,col,life*.82)
 }else{
  for(let j=0;j<4;j++){
   const r=.048+age*.18,q=age*7+j*PI*.5
   pulseArc(x,y,r,q,q+1.4,spectral(age+j*.25),.92*life,.004*life,10)
  }
 }
}

// Overdrive. The director only changes scenery. The clock used for scoring,
// note travel, sustain tails and attack feedback always stays on song time.
const mint=C(63,255,202),rose=C(255,64,128)
const tierColors=[white,iceBlue,amber,fireRed,violet,mint,C(255,236,145),C(128,241,255)]
const axeColors=[iceBlue,fireRed,rose,mint,violet,iceBlue,brass,fireRed,C(151,120,255),amber,
 C(60,190,250),C(246,24,77),C(255,201,30),brass,iceBlue,fireRed,mint,rose,C(92,168,254),violet,amber,iceBlue]
let showTime=0,show=0,showBeat=0,downbeat=0,eye=1,axe=0,ult=-1,ultPower=0,iceStorm=0,act=0
const fract=t=>t-Math.floor(t)
function direct(s,dt){
 const time=max(0,s.time||0)
 showBeat=(time-(s.beatOffset||0))*(s.bpm||120)/60
 downbeat=pow(.5+.5*cos(TAU*showBeat),4)*(s.beatStrength??1)
 const progress=clamp((s.showTime??time)/max(1,s.duration||190))
 // Fade in the second act after the opening, then the finale. A rise takes
 // a few bars, so the end of a quiet verse doesn't produce a hard cut.
 act=.52*clamp((progress-.15)*11)+.48*clamp((progress-.71)*10)
 axe=min(21,max(0,s.axe|0))
 ult=fx&&Number.isInteger(s.ultimate)?s.ultimate:-1
 const left=clamp(s.ultLeft??.5)
 ultPower=ult<0||ult>4?0:clamp(left*7)*clamp((1-left)*18+.05)
 eye=ctx?.46:widthCap<1300?.63:fx===1?.87:1
 showTime+=fx?dt*(ult===3?1-.82*ultPower:1):0
 const mood=clamp(.035+.35*act+.19*currentShade+.16*energy+.22*power+.16*roar+.42*drop)
 show+=(mood-show)*(1-Math.exp(-dt*(mood>show?5.8:1.9)))
 // Freeze Raël has its own direction sheet. Cue times are absolute, so
 // launching practice at 00:56 or seeking to a chorus gives the same show.
 const freeze=s.freeze||s.songId==='freeze'
 if(freeze){
  const swell=cue=>clamp(1-(time-cue)/8)*clamp((time-cue)*9)
  iceStorm=clamp(.1+.3*currentShade+.12*power+.08*act+
   .36*clamp((time-48)/8)*clamp((58-time)/2)+max(swell(56.058),swell(140.146),swell(210.219),swell(224.234)))
 }else iceStorm=house===1&&theme==='frost'?.36*show+.18*drop:0
}
// A simple camera for the wings, with rotation in camera space before
// projection. The models share the same batched WebGL path as the fretboard.
function project(x,y,r,u,v,z){
 const w=max(.31,1-.25*z)
 return pixel(x+r*u/(w*aspect),y+r*v/w)
}
function orb(x,y,r,t,c){
 const point=(a,b)=>project(x,y,r,sin(a)*cos(b),sin(b),cos(a)*cos(b))
 const rows=eye>.7?8:5,N=2*rows
 for(let j=0;j<rows;j++){
  const b=PI*(j/rows-.5),d=b+PI/rows
  for(let i=0;i<N;i++){
   const a=i*TAU/N+t,h=a+TAU/N
   if(cos(a+PI/N)<-.1)continue
   const spec=pow(max(0,cos(a-.49)*cos(b+.27)),18)
   const tone=blend(c,white,.22+.61*spec+.15*cos(i*72+j*48))
   quad(point(a,b),point(h,b),point(h,d),point(a,d),black,.92)
   quad(point(a+.022,b+.02),point(h-.022,b+.02),point(h-.022,d-.02),point(a+.022,d-.02),tone,.45+.39*spec)
  }
 }
}
function scenery(s){
 const t=showTime,k=show
 const veil=clamp(.09+.33*ultPower+(tier>=6?.21:0)+(s.bossEffect?.length?.09:0))
 if(veil>.1)quad(pixel(0,0),pixel(1,0),pixel(1,.72),pixel(0,.72),black,veil)
 for(const d of [-1,1]){
  const x=.5+d*.29
  if(house===1){
   // Patrol helicopter silhouette with tail boom and a foreshortened rotor.
   const px=x+d*.109*sin(t*.29+d),y=.197+.031*sin(t*.59+d)+.063*(d>0)
   const P=(u,v)=>pixel(px+d*u/aspect,y+v)
   quad(P(-.034,0),P(-.024,-.018),P(.02,-.015),P(.039,.009),black,.97)
   quad(P(-.034,0),P(.036,-.009),P(.018,.016),P(-.026,.015),black,.98)
   quad(P(-.029,-.005),P(-.02,-.014),P(-.01,-.013),P(-.014,-.003),iceBlue,.7)
   quad(P(.016,0),P(.093,-.017),P(.084,-.007),P(.02,.007),black,.98)
   line(px,y,px,y-.023,.002,black,.9)
   const span=.076*cos(t*18)/aspect
   line(px-span,y-.023,px+span,y-.023,.0018,black,1)
   line(px-.017,y+.019,px+.017,y+.019,.0017,black,1)
  }else if(house===3){
   const y=.075+.234*k+.032*sin(.69*t+d),r=.044+.038*k
   line(x,-.02,x,y-r,.002,brass,.82)
   orb(x,y,r,d*t*.84,d>0?rose:iceBlue)
  }else if(house===5){
   // Concert curtains part to reveal the gilded bands in the proscenium.
   const edge=d<0?0:1
   for(let i=0;i<15;i++){
    const u=.014*(1-.73*k),l=edge-d*i*u,r=l-d*u,v=.56-i*.021-.06*k
    quad(pixel(l,0),pixel(r,0),pixel(r,v-.021),pixel(l,v),i%2?C(106,18,44):C(62,8,27),.93,0,black)
    line(l,v,r,v-.021,.003,brass,.83)
   }
  }else if(house===13){
   // A lit pickup swings gradually toward the inner groove.
   const u=.5+d*.296,v=.21,a=.44+.74*act
   const p=u-d*.142*cos(a)/aspect,q=v+.142*sin(a)
   line(u,v,p,q,.008,black,.92);line(u,v,p,q,.0029,brass,.92)
   line(p,q,p-d*.019,q+.021,.0084,black,.94)
   line(p,q,p-d*.019,q+.021,.0031,white,.85)
  }
 }
}
function sparks40(x,y,r,c,q,p,n){
 const age=fract(q),glow=sin(PI*age)*p
 halo(x,y,.113,.175,c,glow*.37)
 for(let j=0;j<n;j++){
  const a=TAU*j/n+sin(j*72)*.06,rho=r*(.67+.29*sin(j*9.8))*age
  const dx=rho*cos(a)/aspect,dy=rho*sin(a),fall=age*age*r*.48
  const u=x+dx,v=y+dy+fall
  line(u,v,u-.09*dx,v-.09*dy-.19*fall,.00158,j%4?c:white,glow)
  if(j%4===0)halo(u,v,.008,.011,c,glow*.89)
 }
}
function iceBreak(x,y,p){
 if(p<.01)return
 for(let j=-3;j<=3;j++){
  const h=(.32-.04*abs(j))*(.71+.22*sin(14*j)+.12*downbeat)*(.25+.75*p)
  crystal(x+j*.018,y,h,j*.23,iceBlue,.69*p)
 }
 for(let j=0;j<4;j++){
  const a=PI*(.09+j*.24),r=.23*p
  let u=x,v=y-.12*p
  for(let i=1;i<=6;i++){
   const q=i/6,h=r*(q+.041*sin(16*i+9*j)),U=x+(cos(a)*h+.015*sin(i*84+j*25))/aspect,V=y-.12*p-sin(a)*h
   line(u,v,U,V,.0035*(1-.5*q),iceBlue,p*.5)
   line(u,v,U,V,.00085,white,p*(1-.51*q))
   if(i===4)line(U,V,U+.045*cos(i+j*8)/aspect,V-.026,.00071,white,p*.84)
   u=U;v=V
  }
 }
}
function tourLights(s){
 const t=showTime,k=show,b=downbeat
 const beat=showBeat
 for(const d of [-1,1]){
  const mirror=u=>.5+d*(.5-u)
  const x=mirror(.21),y=.32,c=d<0?B:A
  const weight=(.29+.69*k)*eye*(duel?.63:1)*(1-.59*ultPower)
  switch(house){
   case 0:{
    // Independent firework batteries above the two stands.
    for(let i=0;i<3;i++){
     const age=fract(t*.53+i*.3+.17*d),u=x+.09*(i-1),v=.156+.084*i
     if(age<.26)line(u,.54-(.54-v)*age/.26,u,.58-(.54-v)*age/.26,.002,white,weight)
     else sparks40(u,v,.137+.146*k,i===0?amber:i===1?c:white,(age-.26)/.74,weight*clamp(k*2.1-.42*i),eye>.7?31:16)
    }
    break
   }
   case 1:{
    const u=x+d*.109*sin(t*.29+d),v=.197+.031*sin(t*.59+d)+.063*(d>0)
    const X=x+.139*sin(t*.97),ap=.061+.031*k
    quad(pixel(u-.004,v+.016),pixel(u+.004,v+.016),pixel(X+ap,.69),pixel(X-ap,.69),iceBlue,weight*.78,3)
    halo(u,v+.015,.043,.031,white,.64)
    halo(u+.088*d/aspect,v-.014,.016,.019,fireRed,.42+.25*b)
    break
   }
   case 2:{
    const u=mirror(.189),v=.36
    // Centrifugal jets grow out of the two rotating furnace mouths.
    for(let i=0;i<12;i++){
     const a=i*PI/6+t*d*.54,r=.068
     const z=.055+.106*k+.065*drop
     const dx=cos(a)/aspect,dy=sin(a)
     quad(pixel(u+r*dx,v+r*dy),pixel(u+r*cos(a+.3)/aspect,v+r*sin(a+.3)),
      pixel(u+(r+z)*cos(a+.59)/aspect,v+(r+z)*sin(a+.59)),pixel(u+(r+z)*dx,v+(r+z)*dy),
      i%2?amber:fireRed,weight*.84,3)
    }
    const age=fract(t*.68+d*.12)
    sparks40(u,v,.265,amber,age,weight*.93,28)
    break
   }
   case 3:{
    const v=.075+.234*k+.032*sin(.69*t+d)
    for(let j=0;j<9;j++){
     const a=TAU*j/9+t*.77*d,dx=.26*cos(a)/aspect,dy=.26*sin(a)
     quad(pixel(x-.01,v),pixel(x+.01,v),pixel(x+dx+.03,v+dy),pixel(x+dx-.03,v+dy),spectral(j*.1),.37*weight,3)
     halo(x+.84*dx,v+.84*dy,.017,.021,white,weight*(.22+.62*b))
    }
    halo(x+.02,v-.027,.055,.067,white,weight)
    break
   }
   case 4:{
    // Three rolling walls of wind-blown dust at different depths.
    for(let i=0;i<3;i++){
     const h=.059+k*.053,u=x+.08*sin(t*.44+i),v=.57-i*k*.145+.035*cos(t*.56+i)
     quad(pixel(u-.32,v-h),pixel(u+.32,v-h),pixel(u+.32,v+h),pixel(u-.32,v+h),i?brass:fireRed,.49*weight,41+i)
    }
    for(let j=0;j<44*eye;j++){
     const h=fract(j*.618+t*.63),v=.56-(.18+.27*k)*fract(j*.422)+.026*cos(j+h*8)
     line(x-.25+.51*h,v,x-.229+.51*h,v-.011*cos(h*9+j),.0012,brass,weight*sin(h*PI))
    }
    break
   }
   case 5:{
    const pivot=mirror(.175)
    for(let j=0;j<17;j++){
     const a=.27+j*.166,h=.164+.12*k+.053*cos(t*1.82+j*.41)
     const u=pivot+h*cos(a)/aspect,v=.486-h*sin(a)
     line(pivot,.486,u,v,.0024,amber,weight*.52)
     halo(u,v,.011,.017,brass,weight)
     if(j%2)line(u,v,u+.02*cos(a)/aspect,v-.02*sin(a),.0022,white,weight)
    }
    break
   }
   case 6:{
    // A flight through a bank of twin orbital gates. Each ring tilts in 3D.
    for(let i=0;i<4;i++){
     const q=fract(t*.26+.25*i),r=.018+q*q*(.15+.19*k),w=sin(PI*q)*weight
     const P=a=>project(x,.306,r,cos(a)*.66,sin(a),.8*cos(a+t*.42))
     for(let j=0;j<18;j++){
      const a=t*.58*d+j*TAU/18
      const p=P(a),u=P(a+.28)
      const ox=.5+.5*p[0],oy=.5-.5*p[1]
      line(ox,oy,.5+.5*u[0],.5-.5*u[1],.001+.001*q,j%3?iceBlue:c,w)
     }
    }
    break
   }
   case 7:{
    // Sky lanterns with hanging golden tails.
    for(let i=0;i<12;i++){
     const a=fract(t*(.058+.02*sin(i))+i*.618),size=.009+.011*fract(i*.237)
     const u=x+.124*sin(i*379+t*.17)+.026*cos(a*13),v=.66-.61*a,w=sin(PI*a)*weight
     halo(u,v,size*1.96,size*3.1,amber,w)
     const h=size*.72/aspect
     quad(pixel(u-h,v-size),pixel(u+h,v-size),pixel(u+.69*h,v+size),pixel(u-.69*h,v+size),rose,w,0,brass)
     line(u,v+.84*size,u+.002*sin(t*3+i),v+1.85*size,.00079,amber,w)
    }
    break
   }
   case 8:{
    // Bioluminescent medusae fold their bells and tow flexible filaments.
    for(let j=0;j<3;j++){
     const a=t*(.87+.25*j)+j*2.12,u=x+(j-1)*.095+.025*cos(a*.44),v=.28-.07*cos(a)+j*.112
     const r=(.039+.014*k)*(1+.16*sin(a*2)),tone=j===1?violet:mint
     halo(u,v,.062,.093,tone,weight*.5)
     pulseArc(u,v,r,PI,TAU,tone,weight,.0029,12)
     for(let l=-2;l<=2;l++){
      let px=u+.41*l*r/aspect,py=v
      line(px,py,px,v-r*Math.sqrt(1-.16*l*l),.007,tone,weight*.33)
      for(let i=1;i<7;i++){
       const q=i/6,X=u+(.41*l*r+q*.016*sin(l+a*2+i*1.12))/aspect,Y=v+r*q*(2.3+.51*cos(l))
       line(px,py,X,Y,.0014,tone,weight*(1-.63*q))
       px=X;py=Y
      }
     }
    }
    break
   }
   case 9:{
    // Reflections follow a vanishing point out on the bay.
    const u=mirror(.245)
    for(let i=-5;i<=5;i++)line(u,.451,u+.067*i,.675,.0009,rose,weight*.69)
    for(let j=0;j<13;j++){
     const p=fract(j/13+t*.21),v=.451+.21*p*p
     line(u-.258*p,v,u+.258*p,v,.0012,iceBlue,weight*sin(PI*p))
    }
    for(let j=0;j<5;j++){
     const p=fract(t*.121+j*.2)
     halo(u+d*p*.29,.45+.118*p,.016,.009,rose,weight*.8)
    }
    break
   }
   case 10:{
    const q=fract(t*.31+.26*d)
    if(q<.28)arcBolt(x+d*.12,.032,x,.511,Math.floor(t*4),weight*.9*sin(PI*q/.28))
    for(let j=0;j<20;j++){
     const p=fract(t*.67+j*.381),u=x+.13*sin(19*j)+p*.022
     if(p>.77)pulseArc(u,.537+.044*sin(j),.039*(p-.77),0,TAU,iceBlue,(1-p)*weight*2,.00082,9)
    }
    break
   }
   case 11:{
    for(let i=0;i<5;i++){
     const a=t*.155+i*13+d,q=fract(a),v=.18+.073*cos(i*8)
     const u=x+(q-.5)*.46,V=v+.25*q
     line(u,V,u-.107,V-.059,.0012,mint,sin(q*PI)*weight)
     halo(u,V,.023,.031,white,sin(q*PI)*weight)
    }
    break
   }
   case 12:{
    const u=mirror(.19125),v=.283
    for(let i=0;i<12;i++){
     const a=i*TAU/12+t*.14*d,r=.057+.085*k+.008*cos(t*1.42+i*PI)
     const P=(h,b)=>pixel(u+h*cos(b)/aspect,v+h*sin(b))
     quad(P(.018,a),P(r*.63,a+.19),P(r,a),P(r*.63,a-.19),i%2?rose:amber,.43*weight,0,white)
     line(u+r*cos(a)/aspect,v+r*sin(a),u+.21*cos(a)/aspect,v+.21*sin(a),.002,fireRed,.6*weight)
    }
    break
   }
   case 13:{
    const u=mirror(.203125),v=.331
    for(let i=0;i<7;i++){
     const a=t*d*1.1+i*.072,r=.053+i*.018
     pulseArc(u,v,r,a,a+4.81,brass,weight*.54,.00092,19)
     pulseArc(u,v,r,a+4.81,a+5,white,weight,.0021,5)
    }
    break
   }
   case 14:{
    // A honeycomb opens in a traveling wave from the cabinets.
    for(let i=-3;i<=3;i++)for(let j=-2;j<=2;j++){
     const u=x+i*.069/aspect,v=.333+j*.081+(i%2)*.04
     const p=.5+.5*cos(Math.hypot(i,j)*1.26-t*2.9),r=.014+.026*p*k
     pulseArc(u,v,r,0,TAU,i%2?mint:iceBlue,weight*p*.83,.0021,6)
     if(p>.75)halo(u,v,.016,.023,mint,p*weight*.5)
    }
    break
   }
   case 15:{
    // Wind ribbons roll in perspective around the balloons.
    for(let i=0;i<3;i++)for(let j=0;j<24;j++){
     const P=(h,r)=>{
      const a=h*TAU+t*.79+i*2.1
      return project(x,.43-.12*i,.142,(h-.5)*3.7,.48*sin(a)+r,.9*cos(a))
     }
     const a=j/24,v=(j+1)/24
     quad(P(a,0),P(v,0),P(v,.08),P(a,.08),i?brass:rose,weight*sin(PI*a)*.73,0,white)
    }
   }
  }
  if(iceStorm>.01){
   iceBreak(x,.593,iceStorm*eye)
   for(let i=0;i<84*eye;i++){
    const a=fract(i*.618+t*(.21+.081*sin(i)))
    const u=x+.48*(fract(i*.413)-.5)+.094*a+.042*cos(i+t*.37),v=a*.67
    line(u,v,u+.002+.004*iceStorm,v+.003+.017*iceStorm,.00092,i%3?white:iceBlue,sin(PI*a)*iceStorm)
   }
   halo(x,.443,.213,.353,iceBlue,.24*iceStorm)
  }
  // Each musical family responds differently even when a player picks
  // another hall. A response is strongest on the beat of a marked accent.
  const lift=(.23*power+.61*drop+.22*energy)*weight
  if(lift>.024){
   const q=fract(beat*.5),u=mirror(.199)
   if(s.profile===1){
    for(let i=0;i<3;i++)pulseArc(u,.449,.032+.025*i+.121*q,0,TAU,iceBlue,lift*(1-q),.0026,18)
   }else if(s.profile===2){
    for(let i=-2;i<=2;i++)flame(u+.047*i,.553,.024,.075+lift*.27+.049*b,i%2?fireRed:amber,.64*lift,i+8)
   }else if(s.profile===3){
    for(let i=0;i<7;i++){
     const X=u+.126*sin(i*2+t*.84),Y=.328+.153*cos(t*.47+i),r=.023*(.51+.49*cos(i+t*4))
     line(X-r/aspect,Y,X+r/aspect,Y,.0012,white,lift)
     line(X,Y-r,X,Y+r,.0014,white,lift)
    }
   }else if(s.profile===4){
    for(let i=0;i<3;i++)pulseArc(u,.593,.096+.036*i+.118*q,PI,TAU,brass,lift*sin(PI*q),.0026,13)
   }else if(s.profile===5){
    for(let i=0;i<11;i++){
     const v=.194+fract(i*.61+t*.15)*.383
     line(u-.076,v,u+.098*cos(i*58),v,.002,i%2?iceBlue:rose,lift*.77)
    }
   }else{
    for(let i=-2;i<=2;i++)line(u,.57,u+.047*i,.511-.18*b-.06*cos(i),.002,amber,lift)
   }
  }
 }
}
// Streak cues travel along the outside of each rail. None changes rail
// geometry, the camera or the user-selected speed.
function encore(s){
 if(!tier)return
 const t=showTime,c=tierColors[tier],p=eye*(.37+.29*power+.27*downbeat)*(1-.47*ultPower)
 const impact=clamp(1-(clock-burst)/1.15)
 for(const d of [-1,1]){
  const x=.5+d*.31,y=.33
  halo(x,.53,.218,.31,c,p*.27)
  for(let i=0;i<4+tier;i++){
   const z=1-fract(t*(.31+.06*tier)+i/(4+tier))
   const a=xyz(d*2.888,.055,z),b=xyz(d*2.888,.055,z+.035)
   line(.5+.5*a[0]/a[2],.5-.5*a[1]/a[2],.5+.5*b[0]/b[2],.5-.5*b[1]/b[2],.0023,c,p)
  }
  if(tier>=2&&impact)for(let i=0;i<2;i++)pulseArc(x,.473,.112+.31*(1-impact)+.018*i,0,TAU,c,impact*eye,.0024,28)
  if(tier>=3){
   for(let j=0;j<5;j++){
    const u=x+.019*j*d,v=.578-.016*j
    line(u,v,u+d*.162*cos(j*.48+t*.72),v-.39,.0012,c,p*(.31+.44*downbeat))
   }
  }
  if(tier===4){
   const a=t*.45*d
   for(let i=0;i<5;i++){
    const b=a+i*TAU/5
    line(x+.167*cos(b)/aspect,y+.167*sin(b),x+.167*cos(b+TAU*.4)/aspect,y+.167*sin(b+TAU*.4),.0036,c,p)
   }
  }
  if(tier>=5){
   for(let j=0;j<28*eye;j++){
    const a=fract(.81*t+j*.618),q=.244+.18*fract(j*.271),r=.22+.91*a*a
    const u=.5+d*(.15+q*r),v=.213+r*.52*fract(j*.52)
    line(u,v,u+d*.061*q*r,v+.033*r*fract(j*.52),.0014,c,p*sin(PI*a))
   }
  }
 }
 if(tier===6){
  // Solar coronas for Eclipse use an opaque core instead of a screen flash.
  const r=.089+.011*downbeat
  for(const d of [-1,1])halo(.5+d*.253,.21,.183,.241,c,p*.77)
  flush(false)
  for(const d of [-1,1]){
   const x=.5+d*.253,y=.21
   for(let i=0;i<32;i++){
    const a=TAU*i/32,b=TAU*(i+1)/32
    quad(pixel(x,y),pixel(x+r*cos(a)/aspect,y+r*sin(a)),pixel(x+r*cos(b)/aspect,y+r*sin(b)),pixel(x,y),black,.91)
   }
   pulseArc(x,y,r,0,TAU,c,.94,.0029)
  }
  flush(true)
 }
}
function darkWings(alpha){
 flush(false)
 for(const d of [-1,1])halo(.5+d*.298,.332,.29,.47,black,alpha)
 flush(true)
}
function dragon(x,y,d,p){
 const t=showTime,tip=y-.067+.019*cos(t*2.8),X=x+.043*d*sin(t*1.73)
 const P=(u,v)=>pixel(X+d*u/aspect,tip+v)
 // A segmented neck coils out of the pit. Triangles along its spine
 // change apparent width as the neck bends in front of the body.
 let a=x+d*.014,b=.661
 for(let j=1;j<=22;j++){
  const q=j/22,z=cos(t*2.7+q*7),u=mix(x,X,q)+d*.092*sin(q*7+t*2.7)*sin(q*PI),v=mix(.661,tip,q)
  const h=.015+.011*(z*.5+.5)+q*.006
  line(a,b,u,v,h,fireRed,p*.68)
  line(a-d*h/aspect,b,u-d*h/aspect,v,.003,brass,p*.88)
  const s=d*h/aspect
  quad(pixel(a,b),pixel(u,v),pixel(u+2.34*s,v-.03),pixel(u+s,v+.002),rose,p*.68,0,amber)
  a=u;b=v
 }
 quad(P(-.045,-.036),P(.037,-.028),P(.052,.012),P(-.027,.047),fireRed,p,0,rose)
 quad(P(-.035,-.024),P(-.132,.011),P(-.125,.041),P(-.019,.028),fireRed,p,0,amber)
 quad(P(-.027,.033),P(-.106,.067),P(-.112,.056),P(-.013,.011),amber,p*.84)
 for(let j=0;j<3;j++){
  const v=j*.02
  quad(P(-.01,-.028+v),P(.004,.006+v),P(.12,.006-3*(.04-v)),P(.052,-.036+v),fireRed,p*.94,0,brass)
 }
 quad(P(-.038,-.015),P(.012,-.033),P(-.014,-.007),P(-.038,-.007),white,p)
 halo(X-d*.021/aspect,tip-.015,.023,.027,amber,.69*p)
 const a1=P(-.123,.041),z=.291+.094*sin(t*4)
 quad(a1,P(-.111,.057),P(-z,.276),P(-z-.08,.157),amber,.94*p,3)
 halo(X-d*.15/aspect,tip+.066,.073,.09,fireRed,.86*p)
}
function ultimateShow(){
 const t=showTime,p=ultPower*eye*(duel?.81:1),q=downbeat
 darkWings(.89*ultPower)
 for(const d of [-1,1]){
  const x=.5+d*(duel?.255:.301),y=.334
  switch(ult){
   case 0:
    dragon(x,y,d,p)
    break
   case 1:{
    const r=.047+.016*q
    halo(x,y,.188,.287,violet,p)
    for(let j=0;j<3;j++){
     const f=fract(t*.84+j/3)
     pulseArc(x,y,r+.241*f,0,TAU,j%2?white:violet,(1-f)*p,.0018,29)
    }
    for(let j=0;j<12;j++){
     const a=t*d*.53+j*PI/6,R=j%3?.121:.231
     const P=(h,b)=>pixel(x+h*cos(b)/aspect,y+h*sin(b))
     quad(P(r,a-.42),P(r,a+.42),P(R,a),P(R,a),white,.95*p,0,violet)
    }
    halo(x,y,.085,.132,white,p)
    break
   }
   case 2:{
    const u=x+.048*sin(t*3+d)
    halo(x,y,.172,.311,iceBlue,.58*p)
    for(let j=-1;j<=1;j++){
     const seed=Math.floor(t*7)+j*117+d
     arcBolt(x+j*.099,.116,u,.35,seed,.68*p)
     arcBolt(u,.35,x+j*.084,.642,seed+.3,.63*p)
    }
    for(let j=0;j<3;j++)pulseArc(u,.35,.033+j*.015,t*4+j*PI,t*4+j*PI+3.94,iceBlue,p,.0024,19)
    halo(u,.35,.061,.085,white,p)
    break
   }
   case 3:{
    const r=.147+.004*cos(t*3),time=clock*1.38
    halo(x,y,.155,.241,mint,p*.39)
    pulseArc(x,y,r,0,TAU,mint,p,.0024,36)
    for(let j=0;j<48;j++){
     const a=TAU*j/48,u=j%4?.007:.022
     line(x+(r-u)*cos(a)/aspect,y+(r-u)*sin(a),x+r*cos(a)/aspect,y+r*sin(a),j%4?.001:.0024,j%4?mint:white,p)
    }
    for(let j=0;j<3;j++){
     const a=-time*(1+.61*j),v=r+.018+j*.011
     pulseArc(x,y,v,a,a+2.79,mint,p*.81,.0017,18)
     if(j<2)line(x,y,x+.114*cos(a)/aspect,y+.114*sin(a),.0029,j?mint:white,p)
    }
    halo(x,y,.023,.032,white,p)
    break
   }
   case 4:{
    // A horned guard with an open visor and two slashed magenta wings.
    const r=.14+.012*q,P=(u,v)=>pixel(x+d*u*r/aspect,y+v*r)
    halo(x,y,.19,.27,rose,.52*p)
    for(const h of [-1,1]){
     for(let i=0;i<5;i++){
      const a=i*.19
      quad(P(.41*h,a-.36),P(.48*h,a-.09),P((1.37-a)*h,a-.82),P((1.59-a)*h,a-1.17),i%2?fireRed:rose,.61*p,0,white)
     }
     quad(P(0,-.79),P(.57*h,-.51),P(.54*h,-.04),P(0,-.22),rose,p,0,fireRed)
     quad(P(.46*h,.02),P(.26*h,.06),P(.24*h,.68),P(.64*h,.31),rose,p*.95,0,fireRed)
     quad(P(.06*h,-.11),P(.41*h,-.2),P(.36*h,-.07),P(.11*h,.015),white,p)
     quad(P(.37*h,-.58),P(.54*h,-.28),P(.86*h,-1.35),P(.61*h,-.83),rose,p,0,brass)
    }
    quad(P(0,-.58),P(.117,-.14),P(0,.49),P(-.117,-.14),rose,p,0,white)
   }
  }
 }
}
function bossShow(kind){
 const t=showTime,p=eye*(.56+.22*downbeat),c=duel.col
 if(kind==='silence'){
  flush(false)
  quad(pixel(0,0),pixel(1,0),pixel(1,1),pixel(0,1),black,.74)
  flush(true)
 }
 for(const d of [-1,1]){
  const x=.5+d*.262,y=.368
  if(kind==='finish'){
   for(let i=0;i<3;i++)sparks40(x+d*.053*i,.219+.128*i,.252,i===1?white:amber,t*.84+i*.35,p,24)
  }else if(kind==='quake'){
   for(let j=0;j<12;j++){
    const u=x+d*(j*.021-.052),v=.64-.145*pow(.5+.5*cos(j*.51+t*7),4)
    const P=(a,b)=>pixel(u+a*d,v+b)
    quad(P(0,0),P(.017,-.021),P(.017,.143),P(0,.16),c,p,3)
    line(u,v,u+.017*d,v-.021,.002,white,p)
   }
  }else if(kind==='echo'){
   for(let i=0;i<6;i++){
    const q=fract(t*.76+i/6)
    pulseArc(x,y,.048+.248*q,0,TAU,c,p*(1-q),.0026,27)
   }
  }else if(kind==='mirror'){
   for(let i=-3;i<=3;i++){
    const u=x+d*.028*i,v=.39+.118*sin(t*4+i*.69)
    line(x+.011*i,.112,u,v,.00093,c,p)
    quad(pixel(u,v),pixel(u+.009,v+.018),pixel(u,v+.038),pixel(u-.009,v+.018),c,p,0,white)
   }
  }else if(kind==='crystal'){
   for(let i=-3;i<=3;i++)crystal(x+.029*i,.604,.218+.072*cos(t*1.64+i),i*.157,c,.83*p)
  }else if(kind==='sun'){
   halo(x,y,.176,.28,amber,p*.71)
   for(let i=0;i<18;i++){
    const a=t*d*1.16+TAU*i/18,r=.113+.068*(i%2)
    line(x+.08*cos(a)/aspect,y+.08*sin(a),x+r*cos(a)/aspect,y+r*sin(a),.003,amber,p)
   }
   pulseArc(x,y,.072,0,TAU,white,p,.0041,24)
  }else if(kind==='matrix'){
   for(let i=0;i<12;i++){
    const u=x+d*(i-4)*.019,v=.129+.44*fract(t*(.46+.29*sin(i))+i*.618)
    for(let j=0;j<7;j++)line(u,v-j*.014,u+.006,v-j*.014,.0021,j?c:white,p*(1-j/8))
   }
  }else if(kind==='silence'){
   line(x-.108,y,x+.108,y,.0017,c,p)
   halo(x,y,.116,.029,c,p*.36)
  }
 }
}
// A small instrument signature blooms beneath each strike, never in front
// of the incoming gems. Its hue and shape are independent of saved trails.
function axeStrike(x,y,age,life,seed){
 const c=axeColors[axe],q=clamp(age/.3),p=life*(1-q)*(.59+.32*power)
 if(p<.02)return
 y+=.044
 const R=.036+q*.072,a=q*TAU+seed
 const P=(u,v)=>pixel(x+R*u/aspect,y+R*v)
 const ray=(a,b,u,v,z=.002)=>line(x+a*R/aspect,y+b*R,x+u*R/aspect,y+v*R,z,c,p)
 const ring=(r,f=0,h=TAU,n=14)=>pulseArc(x,y,r*R,f,h,c,p,.0022,n)
 switch(axe){
  case 0:ray(-.3,.82,.31,.12);ray(.31,.12,-.38,.09);ray(-.38,.09,.24,-.53);break
  case 1:for(const d of [-1,1])quad(P(0,.72),P(d,-.41),P(.65*d,-.36),P(0,.21),c,p);break
  case 2:for(let i=-1;i<=1;i++)ray(i*.49-.31,.69,i*.49+.23,-.33);break
  case 3:for(let i=-2;i<=2;i++)quad(P(.37*i-.15,-.15),P(.37*i+.15,-.15),P(i*.36,.59),P(i*.36,.59),c,p);break
  case 4:ring(.61);ray(-1,.48,1,-.48);halo(x+cos(a)*R/aspect,y+sin(a)*R,.013,.016,c,p);break
  case 5:for(let d of [-1,1])for(let i=0;i<5;i++)ray(d*i*.18,.23*sin(5*i+a),d*(i+1)*.18,.23*sin(5*i+5+a));break
  case 6:for(let i=0;i<8;i++){const h=i*PI/4;ray(.44*cos(h),.44*sin(h),cos(h),sin(h))}break
  case 7:quad(P(-1,.64),P(.34,-.25),P(1,-.49),P(.57,-.054),c,p,0,white);break
  case 8:ring(.75,.44,5.31);ring(.57,1,4.91);break
  case 9:for(let i=0;i<6;i++){const h=a+i*PI/3;ray(0,0,cos(h),sin(h))}break
  case 10:for(const d of [-1,1])quad(P(0,.64),P(.41*d,-.29),P(1*d,-.46),P(.53*d,.34),c,p);break
  case 11:for(const d of [-1,1]){ray(0,0,.52*d,-.36);ray(.52*d,-.36,.98*d,.15);ray(.98*d,.15,.47*d,.49)}break
  case 12:for(let i=-3;i<=3;i++){const u=i*.26,v=(i%2)*.24;quad(P(u,v),P(u+.22,v),P(u+.22,v+.22),P(u,v+.22),i%2?white:c,p)}break
  case 13:for(const d of [-1,1]){ray(0,-.48,.36*d,.18);ray(.36*d,.18,.81*d,-.21);ray(.81*d,-.21,.53*d,.58);ray(.53*d,.58,0,.58)}break
  case 14:ring(.82);ray(0,0,.7*cos(a),.7*sin(a));ray(0,0,0,-.52);break
  case 15:for(let i=-2;i<=2;i++)quad(P(i*.36-.15,0),P(i*.36+.21,0),P(i*.38,.97-.29*abs(i)),P(i*.38,.97-.29*abs(i)),c,p,0,brass);break
  case 16:for(const d of [-1,1])ray(-.74*d,-.44,.74*d,.64);ring(.49,0,TAU,7);break
  case 17:for(let i=0;i<6;i++){const u=cos(i*9)*.84,v=sin(i*9)*.54;quad(P(u,v),P(u+.21,v),P(u+.21,v+.21),P(u,v+.21),spectral(i*.16),p)}break
  case 18:for(const d of [-1,1]){ray(.48*d,.39,.48*d,-.31);ray(.48*d,.39,.48*d-.2,.43,.004)}ray(-.48,-.31,.48,-.31);break
  case 19:for(let i=0;i<3;i++)ring(.32+i*.27,a+i,a+i+3.81,9);break
  case 20:for(let d of [-1,1])pulseArc(x+R*.44*d/aspect,y,.32*R,a,a+5.6,c,p,.002,9);ray(-.48,.36,.48,.36);break
  case 21:for(let i=-1;i<=1;i++){const u=i*.51;quad(P(u,-.42),P(u+.21,.09),P(u,.84-abs(i)*.19),P(u-.21,.09),c,p,0,white)}
 }
}

function draw(s){
 if(!cv||(!gl&&!ctx)||gl?.isContextLost())return
 const width=bounds?.width||cv.clientWidth||innerWidth,height=bounds?.height||cv.clientHeight||innerHeight
 const elapsed=(s.clock-clock)*1000
 if(elapsed>22&&elapsed<200){slow++;stable=0}
 else if(elapsed>0&&elapsed<18){stable++;slow=max(0,slow-1)}
 if(slow>=14){widthCap=max(1180,widthCap-290);slow=0}
 if(stable>240){widthCap=min(1760,widthCap+290);stable=0}
 const dpr=min(window.devicePixelRatio||1,2,(s.fx===0?min(widthCap,1350):widthCap)/width)
 let w=Math.round(width*dpr),h=Math.round(height*dpr)
 if(w<1||h<1)return
 if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
 aspect=w/h;sy=.11*aspect
 let now=Number.isFinite(s.clock)?s.clock:performance.now()/1000
 let dt=max(0,min(.15,now-clock));clock=now
 approval=clamp((s.rating??60)/100)
 const response=clamp(s.crowd??(.24+.61*drive))
 const hype=clamp(.8*response+.2*approval)
 roar+=(hype-roar)*(1-Math.exp(-dt*(hype>roar?4.8:2.4)))
 drop=clamp(s.drop||0)
 energy+=(clamp(s.energy||0)-energy)*(1-Math.exp(-dt*18))
 drive=s.boost?1:clamp((s.combo||0)/36)
 theme=themes[s.theme]?s.theme:'inferno';[A,B]=themes[theme]
 for(let i=0;i<5;i++)flash[i]=max(0,flash[i]-dt*3.3)
 mode=s.mode||'arcade';venue=mode==='tour'?Math.max(0,Math.min(3,s.venue||0)):0
 level=Math.max(0,Math.min(2,Math.floor(s.difficulty??(s.lanes===3?0:1))))
 section=Math.max(0,Math.min(7,Math.floor(s.section||0)))
 currentShade+=(phasePower[section]-currentShade)*(1-Math.exp(-dt*5))
 city=mode==='arcade'&&theme==='frost'
 danger=!!s.oneLife52;quiet=mode==='tutorial'||mode==='practice'
 if(danger){A=C(255,20,29);B=blend(B,C(255,95,40),.61)}
 if(quiet){A=mode==='tutorial'?C(75,210,239):C(226,161,105);B=C(245,228,206);drive=0;energy*=.45}
 const front47=!!(s.playing&&orchestra47?.node?.isConnected&&typeof page!=='undefined'&&(orchestra47.desk?page==='control':page==='game'))
 railPitch=front47?1.48:1.92
 ignite(s,dt)
 if(house>=0||set41>=0)city=false
 arena(s.combat)
 direct(s,dt)
 cues52(s,dt)
 stage52=concertFrame52(s)
 if(gl){gl.viewport(0,0,w,h);gl.uniform1f(alphaClock,showTime%2048)}
 if(stage52){
  flush(false)
  const surface=stage52.surface
  if(gl){gl.clearColor(.036,.027,.083,1);gl.clear(gl.COLOR_BUFFER_BIT)}
  else{ctx.fillStyle=stage52.hall.ink;ctx.fillRect(0,0,cv.width,cv.height)}
  wing47(surface,0,0,1,.4,3,1,stage52.hall.pixel,stage52.redraw)
  flush(false)
  if(duel&&fx){duelBackdrop();volleyDraw();flush(false)}
  if(front47)performance47(s)
  else pit48(s,stage52.hall,.5,.281,0,showBeat*TAU,flow52.move)
  if(flow52.move&&ultPower>0){flush(true);ultimateShow();flush(false)}
 }else if(s.cart){
  const idx=s.cart.venue
  const layers=CartWorlds.frame(idx,aspect*216,(s.time-(s.beatOffset||0))*s.bpm/60,roar,s.combo,!fx||(typeof session!=='undefined'&&session?.lens47?.reduced?.matches),(typeof session!=='undefined'&&session?.pan47||0)*.021,typeof session!=='undefined'&&session?.focus47||0)
  flush(false);wing47(layers[0],0,0,1,1,3,1,true);flush(false)
  if(front47)performance47(s)
  wing47(layers[1],0,0,1,1,3,1,true);flush(false)
 }else{
 backdrop()
 flush(false)
 quad(pixel(0,0),pixel(1,0),pixel(1,1),pixel(0,1),white,1,1)
 if(set41>=10)seasonStage()
 else if(set41>=0&&fx)tour41()
 if(house>=0)movingSet()
 if(fx&&house>=0)scenery(s)
 flush(true)
 if(house>=0)lightSet(s)
 if(fx&&house>=0)tourLights(s)
 if(duel){
  // Darken the scenery locally to increase contrast for both portraits.
  flush(false)
  halo(.88,.34,.196,.39,black,.84)
  halo(.12,.34,.196,.39,black,.84)
  flush(true)
 }
 if(set41<0)lights()
 if(fx){
  if(set41<0)atmosphere(s)
  if(house<0&&set41<0)comboBackdrop(s)
  if(set41<0){stageFire(s);dropLights()}
  else{
   if(tier>=2&&[2,4,5,6].includes(set41))stageFire(s)
   if(set41<10)chorus41()
  }
  if(house>=0&&flow52.move)encore(s)
  if(duel&&s.bossEffect)bossShow(s.bossEffect)
  if(ultPower>0)ultimateShow()
 }
 if(duel&&fx){duelBackdrop();volleyDraw()}
 flush(false)
 if(front47)performance47(s)
 else if(fanInk41[set41])crowd41();else audience(s)
 }
 if(s.playing||s.notes?.length){
  const state={...s,speed:max(.5,s.speed||2.5),time:s.time||0,held:s.held||new Set()}
  track(state);if(duel&&s.clash)rivalRoad(state,s.clash);flush(true)
  if(gl)gl.uniform1f(alphaClock,clock%2048)
  novaRim52(flow52)
  if(fx)fretFire()
  if(flow52.move&&flow52.chain){
   for(let i=0;i<(s.lanes||5);i++){
    const x=.5+.11*(i-2),color=colors[i]
    halo(x,.814,.094,.086,color,.26+.16*downbeat)
    if(flow52.chain<2||!flash[i])continue
    for(let j=0;j<8*flow52.density;j++){
     const p=fract(clock*1.86+j*.61),u=x+.039*sin(j*7+p),y=.824-p*.099
     line(u,y,u,y+.012,.0012,j%2?color:white,flash[i]*(1-p))
    }
   }
  }
  feedback(state);flush(false)
  // Repaint the stationary strike targets last to preserve the colored rims.
  // All notes and their sustains are above every particle, even at Nova.
  for(let i=0;i<5;i++)gem(i,0,true,state)
  if(duel&&s.clash)rivalSeal(s.clash)
  notes(state)
 }
 flush(false)
}
function hit(lane,quality,combo){
 if(!Number.isInteger(lane)||lane<0||lane>4)return
 const d=clamp((combo||0)/30)
 const sparks=[]
 for(let i=0;i<(fx?(6+fx*4+d*8)*eye:0);i++){
  let a=PI*(Math.random()*.92+.04),v=.2+Math.random()*(.51+.23*d)
  sparks.push({u:v*cos(a),v:-v*sin(a),ttl:.21+.54*Math.random(),w:Math.random()<.4})
 }
 flash[lane]=1;lastHit=clock
 strikes.push({l:lane,t:clock,sparks,d})
 if(strikes.length>16)strikes.shift()
}
function reset(){
 reset52()
 slow=stable=0;showTime=show=ultPower=iceStorm=0;eye=1
 burners.fill(0);power=tier=heldHeat=0;burst=-99
 duel=null;volley.length=0
 strikes.length=0;flash.fill(0);lastHit=-50;energy=drive=currentShade=roar=drop=0
}
window.Stage={init,draw,hit,attack,reset,place47,stageGL:()=>!!(gl&&orchestra47?.node?.isConnected)}
})()
