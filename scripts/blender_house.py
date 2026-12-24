"""Riffline. Rear view audience wardrobe. Regenerate with Blender 4.5 background mode."""
import bpy,math,random
from pathlib import Path
from math import sin,cos,pi,tau
from mathutils import Vector
root=Path(__file__).resolve().parent.parent
out=root/'build';out.mkdir(exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.render.engine='CYCLES'
scene.cycles.samples=6
scene.cycles.max_bounces=2
scene.cycles.use_denoising=True
scene.render.resolution_x=1344
scene.render.resolution_y=896
scene.render.resolution_percentage=100
scene.render.film_transparent=True
scene.render.image_settings.file_format='PNG'
scene.render.image_settings.color_mode='RGBA'
scene.world=bpy.data.worlds.new('House')
scene.world.color=(.055,.05,.12)
scene.view_settings.view_transform='AgX'
scene.view_settings.look='AgX - Medium High Contrast'
bpy.ops.object.camera_add(location=(0,-30,0))
cam=bpy.context.object
cam.data.type='ORTHO';cam.data.ortho_scale=24;cam.rotation_euler=(pi/2,0,0);scene.camera=cam
def key(v,p,color,angle):
 bpy.ops.object.light_add(type='SUN')
 n=bpy.context.object;n.data.energy=p;n.data.color=color;n.data.angle=angle
 n.rotation_euler=Vector(v).to_track_quat('-Z','Y').to_euler()
key((.6,-1,-.89),12,(1,.72,.56),.13)
key((-.89,-1,-.42),9,(.37,.69,1),.1)
key((-.14,1,-.6),.81,(.81,.64,1),.4)
materials={}
def mat(h,t=0):
 name=h+str(t)
 if name in materials:return materials[name]
 m=bpy.data.materials.new(h);m.use_nodes=True
 b=m.node_tree.nodes['Principled BSDF']
 c=[(int(h[k:k+2],16)/255)**2.2 for k in (0,2,4)]+[1]
 m.diffuse_color=c;b.inputs['Base Color'].default_value=c;b.inputs['Roughness'].default_value=.45
 b.inputs['Metallic'].default_value=.52 if t<0 else .08
 if t>0:b.inputs['Emission Color'].default_value=c;b.inputs['Emission Strength'].default_value=t
 materials[name]=m
 return m
models={}
def surface(name,verts,faces,smooth=True):
 m=bpy.data.meshes.new(name);m.from_pydata(verts,[],faces);m.update()
 if smooth:
  for f in m.polygons:f.use_smooth=True
 m.materials.append(mat('201632'))
 return m
def obj(m,x,y,z,a,b,c,h,t=0,tilt=0):
 o=bpy.data.objects.new(m.name,m);group.objects.link(o)
 o.location=(cx+x,y,cz+z);o.scale=(a,b,c);o.rotation_euler[1]=tilt
 o.material_slots[0].link='OBJECT';o.material_slots[0].material=mat(h,t)
 return o
def lathe(name,rows,smooth=True,sides=24):
 v=[];f=[]
 for j,(r,z) in enumerate(rows):
  for i in range(sides):
   a=i*tau/sides;v.append((r*cos(a),r*sin(a),z))
   if j:
    p=(j-1)*sides+i;q=(j-1)*sides+(i+1)%sides
    f.append((p,q,q+sides,p+sides))
 return surface(name,v,f,smooth)
sphere=lathe('Surface',[(sin(i*pi/14),-cos(i*pi/14)) for i in range(15)])
band=lathe('Rebord',[(0,-1),(.93,-1),(1,-.75),(1,.7),(.94,1),(0,1)])
spike=lathe('Pic',[(0,-1),(.86,-1),(1,-.66),(.03,1)],False,8)
def ball(x,y,z,w,h,d,color,t=0,angle=0):return obj(sphere,x,y,z,w,h,d,color,t,angle)
def rim(x,y,z,w,h,d,color,t=0,angle=0):return obj(band,x,y,z,w,h,d,color,t,angle)
def pin(x,y,z,w,h,d,color,t=0,angle=0):return obj(spike,x,y,z,w,h,d,color,t,angle)
def cord(points,r,h,t=0):
 curve=bpy.data.curves.new('Passepoil','CURVE')
 curve.dimensions='3D';curve.bevel_depth=r;curve.bevel_resolution=2
 line=curve.splines.new('BEZIER');line.bezier_points.add(len(points)-1)
 for p,co in zip(line.bezier_points,points):
  p.co=co;p.handle_left_type='AUTO';p.handle_right_type='AUTO'
 o=bpy.data.objects.new('Passepoil',curve);group.objects.link(o);o.location=(cx,0,cz)
 curve.materials.append(mat(h,t))
def arc(z,w,r,h,t=0,y=-.72):
 cord([(sin(i*.25)*w,y+.37*(1-cos(i*.25)),z+.34*(1-cos(i*.25))) for i in range(-6,7)],r,h,t)
black='191328';gold='ffa922';aqua='37eeef';hot='ff427d';cream='ffe9b0';lilac='9967fe'
names=['Velours','Crête','Casque','Snapback','Macarons','Disco','Tuque','Western','Crinière','Visière','Boucles','Queue haute','Cornes','Cosmonaute','Pivoines','Pilote','Tresses','Bob','Capuche','Couronne','Pointes','Béret','Carré','Oreilles']
for i,name in enumerate(names):
 group=bpy.data.collections.new(name);scene.collection.children.link(group)
 cx=-10+4*(i%6);cz=6-4*(i//6)-2
 rng=random.Random(478+i)
 skin=['ed8f63','82412d','bf6249','e0a472','a55634'][i%5]
 ink=['372033','181830','44243c','46182a','26213b','332134'][i%6]
 coat=['35346c','862b45','186778','5d3678','844a25','393990','a43260','166869'][i%8]
 trim=[gold,hot,aqua,cream,lilac,'fd7b47','65f69b'][i%7]
 hair=['542234','291c33','163453','471c2e','642773','38203c','be5433','3b2030','682836','234567','592642','642a5c'][i%12]
 # The seam at the bottom of a cell is masked by the next rank.
 shirt=lathe(name,[(1,0),(1,.32),(.98,.51),(.89,.72),(.64,.94),(.4,1.06),(.26,1.11),(0,1.12)])
 obj(shirt,0,0,.005,1.5,.735,1,coat)
 for s in (-1,1):
  ball(1.21*s,.04,.43,.42,.51,.42,coat)
  cord([(s*.41,-.25,1.02),(s*.88,-.37,.89),(s*1.21,-.39,.75)],.046,trim,.18)
  cord([(s*1.07,-.48,.72),(s*1.21,-.5,.42),(s*1.23,-.49,.075)],.034,ink)
 ball(0,0,1.31,.42,.44,.64,skin);rim(0,0,1,.69,.65,.156,ink)
 arc(.76,.79,.057,trim,.2);arc(.67,.72,.031,cream,-1)
 if i%3==0:
  arc(.51,.74,.026,gold,-1,-.764);ball(0,-.76,.46,.069,.06,.1,gold,-1)
 elif i%3==1:
  for j in [-1,1]:cord([(j*.24,-.76,.42),(0,-.8,.26)],.047,trim,.33)
 else:
  ball(0,-.75,.322,.175,.038,.174,black);ball(0,-.78,.32,.12,.03,.117,trim,.15)
 ball(0,0,1.97,.83,.77,.93,skin)
 for s in (-1,1):
  ball(.797*s,-.017,1.86,.164,.138,.247,skin)
  if i%3==1:ball(.88*s,-.12,1.688,.055,.054,.072,gold,.4)
 ball(0,-.1,2.174,.883,.8,.877,hair)
 for j in range(-4,5):
  a=j*.31
  ball(sin(a)*.755,-.09-.639*cos(a),2.04+rng.random()*.13,.204,.173,.55+rng.random()*.15,hair,angle=.05*j)
 if i in [0,1,5,10,14]:
  for j in range(33):
   a=j*2.39;b=sin(j*.68)*.61+.26
   ball(sin(a)*.73*cos(b),cos(a)*.68*cos(b)-.12,2.23+b*.8,.26,.32,.298,hair if j%5 else ink)
 if i in [1,20]:
  for j in range(-3,4):
   pin(.318*j,-.16,3.27-.07*j*j,.225,.48,.547,hot if i==1 else aqua,.33,.238*j)
 if i in [2,9,15]:
  cord([(.984*sin(j*pi/12),-.087,2.056+cos(j*pi/12)*1.084) for j in range(-6,7)],.132,ink)
  for d in [-1,1]:
   ball(d*.93,-.1,1.969,.32,.38,.486,black);ball(d*.981,-.36,2,.2,.168,.35,trim,.48)
   ball(d*.981,-.424,2,.121,.126,.271,ink)
  if i==9:rim(0,-.07,2.17,.955,.898,.094,aqua,.6,-.055)
  if i==15:
   ball(0,-.11,2.394,.94,.893,.81,coat,-1);arc(2.08,.92,.067,gold,.4,-1.01)
 if i in [3,6,17,21]:
  ball(0,0,2.595,.966,.936,.726,coat if i!=3 else 'b62951',angle=.16 if i==21 else 0)
  rim(0,-.057,2.399,.976,.942,.17,ink)
  if i==3:
   ball(.431,.07,2.383,.96,.85,.09,'d83348');arc(2.23,.7,.035,cream,.3,-1)
   ball(0,-.994,2.416,.293,.058,.163,black);ball(0,-1.047,2.367,.24,.032,.05,gold)
   ball(0,0,3.314,.109,.11,.056,gold)
  if i==6:
   rim(0,-.081,2.327,1,.99,.21,trim);ball(0,0,3.543,.295,.26,.32,trim)
  if i==17:rim(0,-.05,2.297,1.186,1.152,.089,trim,0,.08)
  if i==21:ball(-.241,0,3.251,.13,.12,.13,trim)
 if i==7:
  ball(0,-.077,2.389,1.604,1.272,.163,'de7a3b',angle=.101)
  rim(-.067,0,2.803,.88,.852,.61,'b96132',0,.1)
  rim(-.022,-.047,2.581,.911,.91,.133,black)
  for j in range(-3,4):ball(.204*j,-.971,2.547,.05,.049,.064,gold,.5)
 if i in [4,11,14]:
  for d in ([-1,1] if i!=11 else [0]):
   ball(d*.745,-.42,2.994,.506,.55,.55,hair);ball(d*.735,-.4,2.714,.497,.505,.17,trim)
  if i==11:ball(.343,-.743,2.461,.372,.423,.895,hair,0,-.28)
  if i==14:
   for j in range(-2,3):
    x=.435*j
    for k in range(5):ball(x+.13*sin(k*1.256),-1,2.51+.12*cos(k*1.256)+abs(x)*.2,.13,.107,.12,hot)
    ball(x,-1.1,2.51+abs(x)*.2,.105,.08,.1,gold,.36)
 if i in [8,16,22]:
  for j in range(-5,6):
   a=j*.24;x=.823*sin(a);y=-.23-.63*cos(a)
   cord([(x*.55,y*.71,2.7),(x,y,2.21),(x*1.17,y,1.51),(x*1.25,y-.17,1.11 if i==22 else rng.uniform(.4,.88))],.115 if i==16 else .198,hair if j%3 else ink)
   if i==16:rim(x*1.17,y,1.5,.125,.126,.085,gold,-1)
 if i in [12,23,18,13]:
  ball(0,-.125,2.053,1.036,.978,1.193,coat if i!=13 else 'acbdea',-1 if i==13 else 0)
  arc(1.51,.864,.057,trim,.42,-1.07)
  if i==18:
   arc(1.23,.761,.166,ink,-0,-.86)
   cord([(0,-1.121,1.596),(0,-1.104,2.44),(0,-.682,3.057)],.031,ink)
  if i==13:
   for d in [-1,1]:
    ball(.996*d,0,2.065,.22,.35,.424,black);ball(.996*d,-.3,2.077,.153,.136,.293,aqua,1)
   rim(0,-.533,1.9,.834,.646,.084,aqua,.36)
  if i in [12,23]:
   for d in [-1,1]:
    pin(.789*d,-.103,3.054,.345,.465,.653,'f13637' if i==12 else trim,.15,d*.501)
 if i==19:
  rim(0,-.08,2.808,.916,.87,.13,gold,-1)
  for j in range(-2,3):
   pin(.41*j,-.712,3.15,.262,.25,.39,gold,-1,j*.14)
   ball(.463*j,-.7,3.524,.084,.094,.087,trim,.7)
scene.render.filepath=str(out/'auditorium.png')
bpy.ops.wm.save_as_mainfile(filepath=str(out/'Riffline-Audience.blend'),compress=True)
bpy.ops.render.render(write_still=True)

# A file:// image read into a canvas cannot become a WebGL texture in
# WKWebView. Use a same-document URL for both offline desktop clients.
import base64
(root/'game'/'audience48.js').write_text("window.HouseFans48='data:image/png;base64,"+base64.b64encode((out/'auditorium.png').read_bytes()).decode('ascii')+"'\n")
