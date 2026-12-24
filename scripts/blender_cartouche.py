"""Riffline • Cartouche 16. Authoring in Blender LTS with Y-up game sockets.
Run blender -b --python scripts/blender_cartouche.py from the repo.
Silhouettes, face graphics and trims are meshes. No external textures at runtime.
"""
import bpy, math, json, base64, struct
from math import sin,cos,pi,sqrt
from mathutils import Vector, Euler
from pathlib import Path
D=Path(__file__).resolve().parent
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
sc.name='Cartouche • Port-Cassette'
sc.unit_settings.system='NONE'
names=['Moka','Lila FM','Ronce','Voltine','Sprint','Onda','Kumo','Pico','Myrtille','Biscotte']
styles=['16 bits','Pixel 8','Écran LCD','Tropic','Nocturne','Céleste']
# ink, paper, vanilla, cheek, shadow, main, light, gold, hair, lock, trim, trousers, cyan, skin, sole, iris
inks=[s.split() for s in [
 '241635 fffefa ffe7af f87265 912443 f54242 ff8150 ffd446 43203a 963641 10d9b8 222550 85ffdf ffa970 395894 433061',
 '241441 fffeff ffe28d fd636a 8a1a72 ed3589 ff86af ffe33a 2b124f 6744be 18dcee 331754 98fffa d47d55 9836ba 763d99',
 '171439 fffff3 fff3c4 f66661 105665 129d7c 8adb44 ffc52d b25119 ffa127 ff8d32 273352 8cffe2 ffbb81 874337 206e5f',
 '381539 fffff5 fff3b2 ff7e66 b32547 ff5228 ff942b ffe545 8e2440 f76537 02eaff 1c265c b4fffa ffd35d 3364dd 42387d',
 '19153c ffffff ffe6bc f86565 1134a7 1867ee 14d6ff ffc032 182179 1387f1 ff5d1b 171344 89ffff df8454 5044cf 124ea6',
 '1a1644 ffffff fff4b8 fa777f a73d2a ff9b17 ffdd3c fff683 102950 106dab ff476d 193259 57eff2 ffb684 2374b9 007797',
 '191639 fffefd ffe599 ff6063 bb323b ffa22c ffe067 fffe94 251c54 5b50bd ff5165 282052 48fff1 fbb375 4c61d6 9c56ff',
 '241333 fffaf0 ffe2be f45c82 a0145c ff307b ff83af ffe24f 701349 e93278 46fdb9 361753 c0ffef ffb383 8043cf 84255c',
 '190e38 fffff5 fff4d7 f06fbd 4b2295 8848fa d28bff ffd84c 333273 536eee 68ffde 201647 93f8ff b898ed 5478e3 a63aec',
 '331135 fffdf3 ffdf99 fe735e 872640 e53442 ff8c42 ffce49 6b2537 a64530 27ba9b 384788 92ffea ffaa63 9f4842 54253c']]
def colors(i,j):
 a=inks[i].copy()
 if j==1:
  f=2 if i not in (1,4) else 13
  return [a[k] for k in [0,1,f,5,0,5,7,7,0,5,10,0,1,f,5,0]]
 if j==2:return '11272e ecffbf ddffab 82bf73 1f524d 6aa753 a4dc68 e4ff97 133039 39694f aded54 224943 c5ff83 aade7c 47755c 2b533b'.split()
 if j:
  alt=[('b82c61','ff4861','ff8966','13e2c5','1265ac'),('0d6d8a','04bea3','5bf2d4','ff5062','363481'),('ab3229','ff8434','ffe339','0de5e2','294687')] if j==3 else [('20174c','6030bd','a461ff','15ffee','131338'),('34133c','9b267c','ff52a6','7dff2f','11133d'),('141553','204fda','369aff','ff438b','0f133b')] if j==4 else [('844388','fffad7','fffefa','ff78a6','5d34bb'),('3c469b','69aaf6','cef4ff','ffce46','343794'),('965d2d','ffc03e','fff6ab','6ffffd','582985')]
  a[4],a[5],a[6],a[10],a[11]=alt[(i+j)%3]
  a[7]='ffde58' if j!=4 else a[10]
  a[12]=['fffada','63faff','fffbef'][j-3]
  a[14]=a[4]
 return a
out={'pal':[[colors(i,j) for j in range(6)] for i in range(10)],'models':[]}
sides=(-1,1)
def bone(k,slot='',style=0):
 global verts,faces,indices
 verts,faces,indices=grid.setdefault((k,slot,style),([],[],[]))
def face(ids,c):
 faces.append(ids);indices.append(c)
def curve(x,e):
 return math.copysign(abs(x)**e,x)
def ringmesh(rows,c):
 n=len(rows[0]);base=len(verts)
 for row in rows:verts.extend(row)
 for j in range(len(rows)-1):
  for k in range(n):
   a=base+j*n+k;b=base+j*n+(k+1)%n
   face((a,b,b+n,a+n),c)
 for off,sg in [(base,-1),(base+(len(rows)-1)*n,1)]:
  face(list(range(off,off+n))[::sg],c)
def egg(x,y,z,w,h,d,c,angle=0,expo=1,n=12,lat=8,rx=0,ry=0):
 # Superellipsoids provide flat display panels as well as curved cheeks.
 m=Euler((rx,ry,angle),'XYZ').to_matrix()
 rows=[]
 for j in range(lat+1):
  v=(j/lat-.5)*(pi-.08);rr=curve(cos(v),expo)
  row=[]
  for k in range(n):
   a=k*2*pi/n
   point=m@Vector((w*curve(cos(a),expo)*rr,h*curve(sin(a),expo)*rr,d*curve(sin(v),expo)))
   row.append((x+point.x,y+point.y,z+point.z))
  rows.append(row)
 ringmesh(rows,c)
def bead(x,y,z,w,h,d,c,angle=0):
 egg(x,y,z,w,h,d,c,angle,n=8,lat=4)
def block(x,y,z,w,h,d,c,a=0):
 egg(x,y,z,w,h,d,c,a,.24,8,4)
def sweep(knots,c,depth=1,n=9):
 # Sculpt a tapered lock or a curved limb along a drawn centreline.
 rows=[]
 for j,(x,y,z,r) in enumerate(knots):
  a=Vector(knots[max(0,j-1)][:3]);b=Vector(knots[min(len(knots)-1,j+1)][:3])
  t=(b-a).normalized()
  if j==0:up=Vector((0,0,1)) if abs(t.z)<.96 else Vector((0,1,0))
  side=up.cross(t).normalized();up=t.cross(side).normalized()
  rows.append([Vector((x,y,z))+r*(side*cos(k*2*pi/n)+up*depth*sin(k*2*pi/n)) for k in range(n)])
 ringmesh(rows,c)
def line(a,b,r,c):
 sweep([(*a,r),(*b,r)],c,n=7)
def plate(pts,z,c,t=.45):
 ringmesh([[(x,y,z-t) for x,y in pts],[(x,y,z) for x,y in pts]],c)
def star(x,y,z,r,c,points=4,f=.43,turn=0):
 pts=[]
 for j in range(points*2):
  a=turn+j*pi/points;u=r*(f if j%2 else 1)
  pts.append((x+u*sin(a),y+u*cos(a)))
 plate(pts,z,c,.8)
def crest(x,y,z,icon,r=3):
 if icon==0: # courier
  block(x,y,z,r*1.24,r,.7,2)
  for s in sides:line((x,y-.2,z+.8),(x+s*r,y+r*.62,z+.8),.45,4)
 elif icon==1:
  for s in sides:bead(x+s*.39*r,y+.16*r,z,.63*r,.62*r,.56,3)
  plate([(x-r,y),(x+r,y),(x,y-r)],z+.24,3)
 elif icon==2:
  egg(x,y,z,.62*r,1.3*r,.55,6,-.61,n=8,lat=4)
  line((x-.62*r,y-r,z+.6),(x+.48*r,y+.73*r,z+.6),.41,2)
 elif icon==3:plate([(x+.08*r,y+r),(x-r,y-.2*r),(x-.08*r,y-.2*r),(x-.45*r,y-1.33*r),(x+r,y+.22*r),(x+.24*r,y+.22*r),(x+.94*r,y+r)],z,7)
 elif icon==4:
  for u in [-.5,.45]:plate([(x+(u-.46)*r,y+r),(x+(u+.25)*r,y+r),(x+(u+.88)*r,y),(x+(u+.25)*r,y-r),(x+(u-.46)*r,y-r),(x+(u+.11)*r,y)],z,2)
 elif icon==5:
  line((x,y-r,z),(x,y+r,z),.56,2);line((x-r*.7,y+.3*r,z),(x+r*.7,y+.3*r,z),.52,2)
  for s in sides:line((x,y-r,z),(x+s*r,y-r*.24,z),.5,2)
 elif icon==6:
  for a in [0,1.57]:block(x,y,z,r,r*.36,.6,11,a)
 elif icon==7:star(x,y,z,r,7,5,.55)
 elif icon==8:
  bead(x,y,z,r,r,.6,7);bead(x+r*.38,y+r*.43,z+.32,r*.84,r*.84,.63,4)
 else:
  for s in [-1,0,1]:bead(x+s*r*.64,y+(1-abs(s))*.3*r,z,r*.67,r*.65,.56,7)
  block(x,y-.45*r,z,r,.44*r,.4,7)


# Head width, centre, height, depth, eye height, separation, foot spread, hips.
shape=[
 (15.4,20.5,14,13,20.9,5.85,7.9,11),
 (14,21.5,13.7,12.8,21.4,6.15,6.8,9),
 (14.5,21.4,13.4,13,20.2,6.5,7.4,9.5),
 (15.8,20.2,14.2,13,21.2,6,8,11.3),
 (14,21.6,14,12.7,21.9,5.8,9,9),
 (15,21,14,13.2,20.1,6.5,7,10),
 (16.5,21,13.2,11.5,21.6,6.65,8.7,12.5),
 (13.5,21.3,14.3,12.8,21.7,6.4,9.3,9.5),
 (14.8,21.5,13.7,13.2,20.7,6,6,10.2),
 (17.8,20,14.2,14,21.4,6.1,8.5,13)]
def mask(i):
 w,y,h,d,ey,dx,_,_=shape[i]
 skin=13 if i not in [3,6,8] else {3:7,6:5,8:0}[i]
 bone('head')
 if i==6:
  egg(0,y,0,w,h,d,5,0,.38,20,12)
  block(0,y+1,9.3,15.7,10,3.7,11)
  block(0,y+1,12,14.5,8.9,1.4,0)
  block(0,10.8,10.4,5,1.2,.94,4)
  for s in sides:
   block(s*16,y,0,2.8,6.7,6,14)
   block(s*17,y,4,2,4,3,10)
  for j in range(3):bead(8+2*j,11.4,10.3,.63,.65,.68,1)
  crest(-9,11,11.5,6,2)
 elif i==8:
  egg(0,y,0,17,16,14,5,n=22,lat=14)
  egg(0,y-1,5,15.4,13,10,9,n=20)
  egg(0,y-1,6.4,14.9,12.3,9.6,0,n=20)
  for s in sides:
   bone('fan'+str(s))
   sweep([(s*13,25,2,3),(s*17,15,1,4),(s*18,8,1,3),(s*16,5,4,1)],6)
   star(s*17,7,5,3.4,7)
 else:
  egg(0,y,0,w,h,d,skin,0,.88,24,16)
  for s in sides:
   if i==2:
    sweep([(s*11,19,0,4),(s*16,20,0,3.7),(s*22,25,-1,.1)],13,.69)
    sweep([(s*12,19,2,2),(s*18,22,2,1),(s*20,24,1,.12)],3)
    bead(s*16,17,1,1.4,2.1,1.5,7)
   elif i!=3:
    egg(s*(w-.2),y-1,0,3,3.7,3.1,13)
    bead(s*w,y-1,2.4,1.7,2.2,1,3)
  if i==3:
   for s in sides:
    sweep([(s*11,22,-1,6),(s*17,23,-3,5.8),(s*22,28,-6,2.6),(s*26,27,-9,.1)],5)
    sweep([(s*12,22,1,4),(s*17,22,1,3.6),(s*22,27,-3,.16)],6)
    star(s*15,21,4,3,7)
   egg(0,14,8,9.2,6,4.2,2)
  if i==9:
   for s in sides:
    egg(s*10,16,7,6.8,6,5,13)
    egg(s*7,14.2,13,7,3.4,2.3,8,-s*.16)
    sweep([(s*5,14,13.7,2),(s*11,13,13,2.5),(s*15,15,12,1.3),(s*16,18,11,.2)],8)
   egg(0,17.5,14.5,4.7,3.7,4.6,3)
   bead(-1,19,18.7,1.4,.8,.35,2)
 def surface(x,yy):
  if i==6:return 13.6
  return (16 if i==8 else d)*sqrt(max(.07,1-.81*(x/w)**2-.82*((yy-y)/h)**2))
 for s in sides:
  x=s*dx;z=surface(x,ey)
  if i not in (6,9):
   bone('head')
   xx=s*(dx+4.88)
   bead(xx,ey-4.7,surface(xx,ey-4.7)-.1,2.45,1.24,1.15,3,.14*s)
   if i in (0,2,7):
    for j in range(2):bead(xx+1.37*s*j,ey-4.3,surface(xx,ey-4.7)+1,.43,.47,.32,8)
  bone('blink'+str(s))
  if i in (6,8):
   if i==6:
    block(x,ey,z,2.26,4.1,.74,12);block(x-.46,ey+2,z+.84,1.45,1.56,.3,1)
    block(x+2*s,ey-5,z,2.4,.64,.65,10)
   else:
    star(x,ey,z+.28,4.2,7 if s==1 else 10,4,.47)
    bead(x,ey,z+.67,1.36,1.72,.45,1)
  elif i in (2,9):
   egg(x,ey,z,1.65,3.3 if i==2 else 2.95,1.65,0)
   bead(x-.36,ey+1.37,z+1.45,.66,.96,.4,1)
  elif i==3:
   # Glowing pupils framed by a dark droplet, a much smaller face than the human cast.
   egg(x,ey,z,2.78,4.34,1.87,0,-s*.22)
   bead(x-.48,ey+1.6,z+1.67,1.04,1.14,.37,1)
   bead(x,ey-2.04,z+1.55,1.36,.94,.42,4)
  elif i==7 and s>0:
   sweep([(x-3.8,ey-.3,z+1.1,.6),(x-.3,ey+1.5,z+1.25,1.16),(x+4.5,ey+.2,z-.24,.27)],0)
   line((x+1,ey+1,z+1),(x+3,ey+2.4,z),.57,0)
  else:
   rx=[2.99,3.81,0,3.46,3.45,2.51,0,4.06,0,0][i]
   rh=[4.49,4.65,0,4.43,4.29,3.61,0,5.15,0,0][i]
   a=-s*(.25 if i in (4,3,7) else .08)
   egg(x,ey,z-.26,rx+.39,rh+.49,2.14,0,a,n=14)
   egg(x,ey-.18,z+.39,rx,rh,2.12,1,a,n=14)
   xx=x-.41*s
   egg(xx,ey-.27,z+1.86,rx*.77,rh*.81,.79,0,a)
   bead(xx,ey-rh*.45,z+2.45,rx*.61,rh*.34,.43,15)
   bead(xx-.74,ey+rh*.32,z+2.67,1.06,1.26,.42,1)
   if i in (1,5,7):
    sweep([(x,ey+rh-.45,z,1.12),(x+s*3.2,ey+3.5,z+.3,.91),(x+s*5.25,ey+4.6,z-.57,.08)],0)
  if i not in (6,8):
   bone('head')
   brow=ey+(6.28 if i not in (9,2) else 5)
   if i!=5:
    rise=1.87 if i in (3,4,7) else -.61
    sweep([(x-2.65*s,brow-.4,z-.59,.55),(x+.47*s,brow+1,z-.66,1.16 if i==9 else .79),(x+3.15*s,brow+rise,z-1.6,.29)],0)
 if i==5:
  for s in sides:
   pts=[(s*6.48+5.61*cos(a*pi/11),ey+5.86*sin(a*pi/11),16,.84) for a in range(23)]
   sweep(pts,8)
   line((s*9,ey+4.86,16.7),(s*10.9,ey+3.3,16.7),.57,1)
   line((s*12,ey,16),(s*16,22,2),.57,8)
  line((-1,ey,16),(1,ey,16),.9,8)
 if i in [0,4]:
  bead(0,18.38,d,1.8,1.18,1.75,13)
  if i==0:block(0,18.59,d+1.65,2.35,.72,.36,2,.09)
 bone('smirk')
 v=[14.85,14.93,15.3,14.8,15.6,14.55,17,15.4,14.8,11.6][i]
 z=surface(0,v)+.64
 if i==9:z=12.42
 if i in (0,1,3,5):
  # Taper the mouth into a crescent. A distinct upper lip keeps the
  # open smile legible in a 94 px portrait and while turning the head.
  radius={0:4.39,1:3.65,3:4.8,5:3.4}[i]
  plate([(u*radius,v+t) for u,t in [(-1,1.68),(-.38,1.23),(.36,1.2),(1,2.15),(.88,.16),(.54,-1.86),(.21,-2.39),(-.21,-2.39),(-.67,-1.45)]],z+.62,0,1.34)
  bead(.13,v-1.21,z+.86,.51*radius,.89,.35,3,.16)
  if i==3:plate([(-3,v+1.18),(-1.4,v+1.16),(-2.2,v-.28)],z+1.08,1)
  if i==0:line((-2.67,v+.8,z+.97),(.98,v+.64,z+.97),.49,1)
 elif i in (2,4,6,8):
  sweep([(-3.35,v+.51,z-.21,.39),(-1.5,v-.73,z+.16,.64),(.68,v-1,z+.2,.56),(2.51,v-.34,z+.06,.53),(4.3,v+1.38,z-.35,.28)],12 if i in (6,8) else 0)
 else:
  w=4.27 if i==7 else 3.5
  egg(.18,v,z,w,2.51 if i!=7 else 2.87,1.45,0,.08,n=14)
  bead(.52,v-1.13,z+1.19,w*.59,1.03,.43,3,.13)
  bead(0,v+.91,z+1.38,w*.81,.73,.33,1,.08)


def hair(i):
 w,y,h,d,ey,dx,_,_=shape[i]
 bone('head')
 if i in [3,6,8]:return
 col=9 if i in [2,4,7] else 8
 egg(0,y+4,-3,w+1.36,13.6,d+.1,col,n=18,lat=12)
 for s in sides:
  if i==1:
   for j in range(3):
    egg(s*(11.9+j*1.14),29-j*3.16,4,4,4,4,8)
   bone('fan'+str(s))
   egg(s*17.4,31,-4,8.5,8.6,8.2,8)
   for j in range(6):
    a=j*pi/3
    egg(s*(17.6+5.5*cos(a)),31+5.9*sin(a),-1,4.5,4.2,4.6,8)
   bead(s*19,35,3.6,4,1.6,.8,9,-s*.4)
   bead(s*21,32.5,3.6,1.6,.85,.5,9)
   for j in range(3):bead(s*(14+j*.9),15-j*3.25,2,1.53,2,1.36,[7,5,10][j])
   bone('head')
  elif i==7:
   bone('fan'+str(s))
   sweep([(s*11,28,-3,3.7),(s*16,30,-6,5.4),(s*19,26,-8,6),(s*23,17,-8,5),(s*24,9,-5,3.6),(s*20,4,-1,.24)],8)
   sweep([(s*14,30,0,1.4),(s*18,29,-1,3.8),(s*20,23,-1,3.7),(s*23,13,-4,.22)],9)
   bead(s*14,29,0,3,4,4,10)
   bone('head')
  elif i==5:
   bone('fan'+str(s))
   sweep([(s*12,26,-3,4.5),(s*14,16,-4,5.7),(s*17,9,-4,5),(s*21,9,-3,3.3),(s*23,14,-1,.23)],8)
   bead(s*16,14,1.3,2,5,2,9,s*.19)
   bone('head')
  elif i!=9:
   sweep([(s*11,31,2,4),(s*13,26,3,4.4),(s*14,21,4,2.6),(s*13,15,6,.26)],col)
   sweep([(s*11,23,1,3),(s*15,18,-3,3.2),(s*20,17,-6,.12)],8)
  else:
   for j in range(3):egg(s*15,y+6-j*4,1,4.3,4,5,8)
 # Fringes fit beneath any of the hat sockets.
 for j,x in enumerate([-10,-5,0,5,10]):
  k=3+((i*7+j*3)%5)*.8
  if i==1:
   egg(x,31,10-.024*x*x,4.3,3.15+(j%2),3.1,8)
  elif i!=9:
   u=-1 if i in (0,4,5) else 1
   sweep([(x-u*3,33,6,3.4),(x,31,9-.025*x*x,4.26),(x+u*2,31-k*.55,11-.027*x*x,3),(x+u*3,31-k,13-.024*x*x,.18)],col,1.18)
   if j in (1,2):bead(x,31,13,1.83,.65,.48,6 if i in (4,7) else 9,.2)
 if i==4:
  # The skater's swept-back quiff stays visible behind custom caps.
  for j in range(3):
   sweep([(-7,30-j*2,-4,4),(-14,29-j*4,-7,5),(-19,33-j*6,-11,3.5),(-24-j,39-j*8,-13,.22)],8)
 if i==2:
  for s in sides:
   bone('fan'+str(s))
   sweep([(s*13,22,-4,3),(s*13,14,-4,4),(s*16,11,-3,3.5),(s*18,12,-2,.5)],9)
def goggles(x,y,z,r):
 for s in sides:
  xx=x+s*r*1.07
  egg(xx,y,z,r+.9,r*.83+.8,2.4,0,.15*s,.69)
  egg(xx,y,z+1,r,r*.83,2.13,10,.15*s,.72)
  egg(xx,y+.35,z+2,r*.8,r*.56,1.54,11,.15*s,.69)
  line((xx-r*.6,y-r*.34,z+3.5),(xx,y+r*.41,z+3.5),.86,12)
  bead(xx+1.5,y+1.1,z+3.48,.77,.85,.36,1)
 block(x,y,z+1,1.84,1,1,7)
def phones(s,t,style):
 bone('head','hat',style)
 egg(s*16.4,21.6,1,4.8,7.47,7.31,0)
 egg(s*17.6,22,1.5,4.26,6.7,6.3,t)
 egg(s*18.3,21.76,4,3.6,5.41,4.17,10)
 block(s*18.8,22,8,1.26,2.73,.86,7)
def brim(c,r=18,yy=31):
 egg(0,yy,1,r,2.38,15.76,c,0,.78,n=20)
def ribbon(s,x,y,z,c):
 egg(x+s*3.43,y+2,z,4.81,3.39,3,c,.53*s)
 bead(x,y+1,z+2,2.4,2.4,2.5,7)
def signature(i):
 bone('head','hat',-1)
 if i==0:
  egg(0,33,-1,17,9.57,15.5,5,n=20)
  egg(0,33.6,-1.2,5,9.7,16,7)
  crest(0,41,9,0,2.27)
  brim(4,17,30.3)
  goggles(0,33.85,13.8,5.9)
  for s in sides:
   for j in range(3):
    sweep([(s*14,31-j*1.9,4,2.04),(s*19,32-j*2.25,1,1.9),(s*(25-j*2),36-j*3,-1,.3)],1)
 elif i==1:
  sweep([(17*cos(t*pi/16),22+17*sin(t*pi/16),1,1.91) for t in range(17)],10)
  for s in sides:phones(s,5,-1)
  star(-10,30,13,3.8,7)
  bone('antenna','hat',-1)
  line((16,27,0),(22,42,1),.8,11);crest(22,41,1,1,2.31)
 elif i==2:
  brim(5,19.8,30)
  sweep([(0,31,-1,16),(-2,35,-3,13.7),(-7,39,-4,9.61),(-15,41,-4,6.27),(-21,38,-3,3.46),(-23,34,0,.7)],5)
  egg(0,32,1,16.66,2.21,14.84,4,n=18)
  bone('antenna','hat',-1)
  sweep([(7,31,12,1.5),(11,35,12,3.6),(17,40,11,4.2),(22,43,9,.1)],6,.45)
  line((8,31,13),(19,41,13),.57,2)
  star(7,31,17,3.75,7,5)
 elif i==3:
  bone('antenna','hat',-1)
  for j in range(2):
   sweep([(-3,28,j*4,10-3*j),(-6,35,j*4,7-2*j),(0,41,1+j*4,5-2*j),(5,42,2+j*3,3-j),(7,47,2+j*2,.1)],5+j)
  sweep([(0,30,8,5),(3,33,8,4),(4,39,9,.4)],7)
  crest(-2,31,13.5,3,4)
 elif i==4:
  for j in range(3):
   sweep([(9,31-j*2,5,5),(3,36-j*2,4-j*4,7),(-7-j*4,38-j,2-j*6,6-j),(-14-j*3,37-j*2,-1-j*5,4-j*.7),(-24-j*3,44-j*3,-4-j*6,.23)],9 if j==0 else 8)
  sweep([(5,35,11,1.8),(-1,39,9,2.5),(-10,40,7,.2)],6)
  egg(0,29,1,16.6,2.04,14.43,10,.08)
  for s in sides:
   egg(s*16,22,0,4.21,5,5.6,11)
   for j in [0,1]:sweep([(s*16,24-j*3,3,2.03),(s*20,25-j*4,0,2),(s*(25-j),27-j*4,-4,.1)],7 if j==0 else 10)
  crest(6,29,16,4,2.6)
 elif i==5:
  egg(-2,34,-1,18.6,8.5,16,1,.16,n=18)
  brim(8,16,30.1)
  egg(.7,30.1,12,14,1.54,7.61,9)
  bead(1,34,15,4.68,4.96,1.46,8);crest(1,34,17,5)
  bone('antenna','hat',-1)
  bead(-9,41,0,4,4,4,10)
 elif i==6:
  block(0,34,1,10.3,3,9,14)
  block(0,36,1,7.6,2,7.75,5)
  for x in range(-2,3):block(x*2.8,35,9,.7,1.25,1,11)
  bone('antenna','hat',-1)
  for s in sides:
   line((s*7,35,0),(s*14,41,1),.77,8)
   bead(s*14,41,1,2.3,2.3,2.3,10)
 elif i==7:
  brim(11,15,30);egg(0,30,1,15.67,2,15.7,10,-.08)
  for s in sides:ribbon(s,-14,32,11,7)
  star(-14,32,16.2,3.9,1)
  sweep([(4,31,1,7),(1,37,0,6),(-5,39,1,4),(-9,42,2,.22)],9)
 elif i==8:
  brim(4,21,31)
  sweep([(0,32,0,15.62),(2,36,0,12.28),(6,41,-1,8.4),(13,43,-2,4.8),(20,39,1,1.8),(20,35,4,.1)],5)
  star(19,34,7,4.42,7)
  egg(0,33,0,15.9,2.14,15.63,10)
  crest(-4,34,16.64,8,4)
 else:
  for x in [-10,10,0]:
   egg(x,36-(abs(x)*.22),-2,9.54,9.4,11.6,1)
  egg(0,31,1,17.3,4.16,15,2,0,.6)
  brim(10,17,29)
  crest(0,32,17,9,4)


def suit(i):
 w,y,h,d,ey,dx,ank,hips=shape[i]
 bone('body')
 egg(0,8,0,6,6.7,6,13)
 bone('body','jacket')
 coat=[10,5,5,11,11,5,5,11,5,1][i]
 egg(0,-2.5,0,hips,11.9,8 if i!=9 else 9,coat,0,.6 if i==6 else .89)
 egg(0,5.55,0,hips+.65,2.9,8.7,10 if i not in [0,2,4,9] else [7,7,7,7,10,7,7,7,7,5][i])
 if i==9:
  egg(0,-5.8,0,14.2,9.86,9.33,1)
  egg(0,-10.6,0,14,2.2,9.41,10)
 if i==6:
  block(0,-4,0,12.85,8.1,7.9,5)
  for s in sides:block(s*11,-8,5,2.3,3.4,2.25,14)
 if i in [1,7,8]:
  egg(0,-10,0,hips+3.65,5.17,8.95,4,n=16)
  egg(0,-8,0,hips+3.37,5.1,9.12,coat,n=16)
 if i==8:
  egg(0,-11,0,14.55,5.56,9.42,6)
  for s in sides:star(10*s,-11,7.11,2.81,7)
 if i==2 or i==8:
  for s in sides:
   bone('winglet'+str(s),'jacket')
   sweep([(s*6,4,-5,5),(s*10,-4,-7,6),(s*13,-11,-6,5),(s*18,-15,-4,.1)],4,.4)
   star(s*13,-11,0,2.2,7)
 bone('body','jacket')
 for s in sides:
  line((0,1,9),(s*7,5,6),1.6,2 if i!=9 else 5)
  for j in range(2):bead(s*5,1-j*5,8.1,1,1,1,7)
 if i==6:
  crest(-5,0,9,6,3.2)
  for j in [0,1]:bead(4+j*3,j*2,8,1.46,1.46,1,10)
 if i in [0,1,5]:
  line((-7,5,8),(9,-8,9),1.21,11)
  block(11,-6,6,4.5,4.68,2.04,0,-.18);block(11,-6,7,4.23,4.41,1.63,7,-.18)
  block(11,-5,9,3.4,2,.81,11,-.18)
  for j in sides:bead(11+j*1.74,-5,10,.7,.7,.7,1)
  line((14,-3,5),(16,10,0),.55,0)
 if i in (0,3,4,7,9):
  bone('tail47','jacket')
  if i==3:
   plate([(-6,-7),(-13,-10),(-23,-2),(-19,2),(-27,11),(-14,4),(-16,0),(-11,-4)],-7,6,2)
   star(-24,9,-5,4.26,7)
  elif i==9:
   sweep([(-8,-6,-4,3),(-16,0,-7,5),(-20,11,-6,5.82),(-21,18,-6,1.73)],7,.8)
   for j in range(3):bead(-17-j,4+j*4,-2,2.76,.9,.7,2,.29)
  else:
   sweep([(-6,4,-6,2),(-16,3,-8,4),(-22,6,-7,3.5),(-28,4,-6,.27)],10 if i!=0 else 7,.26)
 for s in sides:
  a=str(s);x=s*ank
  bone('stride'+a)
  egg(x,-15,0,5.75 if i in [2,6,7,9] else 4.52,7,5.6,11,0,.72)
  block(x,-17,0,4.67,1.54,5.1,14 if i!=6 else 4)
  bone('foot'+a,'shoes')
  tall=i in [2,5,8]
  r=6.5 if i in (0,4,6,9) else 5.9 if i!=8 else 5.28
  egg(x,-19.34,0,r-.83,5 if tall else 3.35,6,14 if tall else 1,0,.58)
  egg(x,-22.8,2,r,5,9.55,5 if i!=9 else 14,0,.64)
  egg(x,-24,6.9,r,3.8,6.16,10 if i in [1,3,7] else 5 if i!=9 else 8,0,.65)
  egg(x,-26.35,3,r+.23,1.71,10.73,2 if i!=6 else 11,0,.36)
  if i in (0,4):
   # Twin-wheel skates with a split tongue and a contrast toe.
   egg(x,-24.1,9.3,r+.16,2.74,4.61,2 if i==0 else 10,0,.78)
   for z in [-3.64,8]:
    egg(x,-26.5,z,r+.66,2.3,2.9,11,0,.51)
    bead(x+s*(r+.3),-26.6,z,1.05,1.84,1.78,10)
    bead(x+s*(r+.9),-26.6,z,.8,.79,.78,7)
   for j in range(2):line((x-3.6,-21+j*1.8,12-j*2.1),(x+3.6,-21+j*1.8,12-j*2.1),.62,1)
  elif i in (2,5,9):
   egg(x,-18.3,0,r+.35,1.64,6.8,7,0,.62)
   block(x,-20.17,10.06,2.23,1.6,1.43,7);block(x,-20.17,11.57,1.01,.72,.45,11)
  elif i==6:
   for j in [-1,0,1]:block(x+2*j,-23.7,13,.46,1.54,.41,0)
  else:
   star(x,-23.6,13.3,2.73,7,5 if i==7 else 4)
  bone('upper'+a,'jacket')
  egg(0,0,5.4,4.42,4.42,7.94,coat,0,.74)
  block(0,0,10,4,4,1.4,10)
  bone('lower'+a)
  egg(0,0,6,3.45,3.45,7.5,13 if i not in [6,8] else 14)
  block(0,0,11,3.82,3.81,2.56,11);block(0,0,12,4.14,4.09,1,10)
  bone('hand'+a)
  egg(0,0,0,3.69,3.37,3.3,2 if i not in (1,2,5,7) else 13)
  bead(-3*s,2,1,1.5,2.29,1.4,2)
  for k in [-2,0,2]:bead(k,-1.36,2.21,1.12,1.82,1.13,2 if i%2 else 1)

# Each costume is a discrete collection of named sockets. The game skips a
# socket completely when the player supplies an item from the locker.

def band(c,width=16.8,rise=31):
 egg(0,rise,0,width,3.02,16.1,c,.02,.67,n=18)
def feather(s,y,c):
 sweep([(s*10,y,7,1.15),(s*15,y+3,6,3.2),(s*19,y+7,4,3.9),(s*24,y+11,1,.1)],c,.58)
 line((s*11,y,9.6),(s*21,y+8,6.6),.6,2)
def wreath(r=16):
 for k in range(14):
  a=2*pi*k/14
  bead(r*sin(a),31+1.7*cos(a*2),r*cos(a),2.8,2.57,2.56,7 if k%2 else 2)
def petal(x,y,z,c):
 for j in range(5):
  a=2*pi*j/5
  egg(x+3.22*sin(a),y+3.22*cos(a),z,2.3,3.32,1.77,c,-a,n=8,lat=4)
 bead(x,y,z+1.94,2.32,2.32,1.17,7)
def ring(x,y,z,w,d,r,c):
 sweep([(x+w*sin(a*pi/12),y,z+d*cos(a*pi/12),r) for a in range(25)],c,n=7)
def pixels(x,y,z,pattern):
 for j,row in enumerate(pattern):
  for k,cell in enumerate(row):
   if cell!='.':block(x+(k-len(row)/2)*1.6,y-j*1.6,z,.86,.86,.81,int(cell,16))
def pixel8(i):
 bone('head','hat',1)
 # Punchy graphic emblems, built as coloured tiles, one per player.
 icons=[
  ['1111111','8111118','1811181','1188811','1111111'],
  ['.11.11.','1111111','1111111','.11111.','..111..','...1...'],
  ['.....11','...1111','..11111','.11111.','.111...','1......'],
  ['...111.','..111..','.11111.','...11..','..11...','.1.....'],
  ['.11.11.','..11.11','...11.1','..11.11','.11.11.'],
  ['..111..','...1...','.11111.','...1...','1..1..1','.11111.'],
  ['..11..','..11..','111111','111111','..11..','..11..'],
  ['...1...','..111..','1111111','.11111.','.11.11.','1.....1'],
  ['..111..','.11....','111..1.','111....','.111..1','..1111.'],
  ['.11111.','1111111','1111111','.11111.','.11111.']]
 if i in [0,4,7]:
  egg(0,32,1,16.22,7.95,15.47,5,n=14)
  egg(-6 if i==4 else 3,29.5,12,15.9,1.56,8.1,10,.08)
  if i==0:bead(0,40,1,2,1.6,2,7)
  if i==4:feather(-1,30,7)
  if i==7:
   for s in sides:star(14*s,32,8,4.5,7)
 elif i in [2,8]:
  brim(5,20)
  sweep([(0,31,0,14),(0,38,0,9),(7 if i==8 else -7,45,-4,.15)],5,n=6)
  for s in sides:bead(s*15,30,4,2.65,2.7,2.7,7)
 elif i==6:
  block(0,35,1,14,6,8,10)
  block(-3,42,0,9,1.85,3,5)
  for j in range(3):block(9-j*2,40,6.3,.6,2,.7,0)
 elif i==9:
  for j in [-1,0,1]:block(j*9,34+4*(j==0),0,6.7,6.36,12,1)
  band(7,18)
 else:
  band(5,17)
  for s in sides:
   if i==1:phones(s,5,1)
   elif i==3:
    star(s*10,33,0,8.8,5,4,.68)
    star(s*11,39,3,4.6,7)
   else:
    egg(0,34,0,16,7,15,10,n=9);bead(-9,41,0,3,3,3,7)
 block(0,33.5,16,7.2,5.82,1.73,0)
 pixels(.9,37,18.3,icons[i])
def lcd(i):
 bone('head','hat',2)
 if i in [0,3,5]:
  egg(0,32,0,17.5,9.54,15.42,11,0,.68)
  band(4,18)
  if i==0:
   for s in sides:phones(s,6,2)
  if i==3:
   for s in sides:feather(s,31,10)
  if i==5:
   egg(0,30,11,18,1.65,9,5);ring(0,38,0,14,13,.88,12)
 elif i in [4,7,1]:
  band(11)
  for s in sides:phones(s,11,2)
  if i==4:
   for s in sides:
    for k in range(3):block(s*19,25+k*4,-1,1.3,8.4-k,2.32,7 if k==2 else 4,-s*.68)
  if i==1:
   for s in sides:star(16*s,35,8,5.46,10)
  if i==7:
   for s in sides:line((s*13,32,1),(s*20,42,2),1.36,4);bead(s*20,42,2,2,2,2,12)
 elif i in [2,8]:
  brim(4,20.55,30)
  for k in range(3):block(0,32+k*4,1,14-4*k,2.3,11-k*3,11)
  if i==8:ring(0,36,2,21,14,1.26,12)
 elif i==6:
  for s in sides:phones(s,6,2)
  block(0,35,0,11,4,9,4)
  for u in range(6):block(-7+u*3,39,1,1.2,2+(u%2)*2,3,7)
 elif i==9:
  band(11,18)
  block(-5,37,0,9,4,11,5)
  for s in sides:bead(s*13,34,0,6,6,7,6)
 if i in [4,6,7,8]:
  crest(0,32,17,i,3.65)
  return
 x=[-3,5,0,2,7,0,0,-4,0,5][i]
 block(x,32.5,16,9,4.8,1.28,4)
 block(x,32.5,17,8,4.12,1.25,0)
 for j in range(6):
  r=1+(j*3+i*2)%5
  block(x-6+j*2.42,30+r/2,18.53,.74,r/2,.56,7)
 bone('antenna','hat',2)
 s=1 if i%2==0 else -1
 line((12*s,30,4),(s*(18+i%3*2),42,2),1,0)
 bead(s*(18+i%3*2),42,2,2.3,2.3,2.3,7)
def tropic(i):
 bone('head','hat',3)
 if i in [0,9,2]:
  rr=19 if i==0 else 22.5
  egg(0,33,0,15,8.7,15,7,0,.71)
  for j in range(3):ring(0,30+j*.83,0,rr-1.9*j,17-j,1.21,7 if j!=1 else 2)
  brim(7,rr,29.4);band(5,15.94,33)
  if i==2:
   for s in sides:feather(s,31,10)
  if i==9:
   for j in range(4):bead(j*5-8,39+3.7*sin(j),6,4.25,4.25,4.25,[3,6,10,5][j])
   feather(-1,35,10)
 elif i in [1,8]:
  wreath(16)
  for s in sides:
   petal(s*14,32,9,1 if s==1 else 5)
   if i==8:feather(s,31,10)
   if i==1:phones(s,5,3)
 elif i in [4,6,3]:
  band(10);goggles(0,33,14.33,6.85)
  if i==6:
   sweep([(15,18,3,1.5),(19,19,3,1.9),(21,25,4,2),(21,38,4,2),(24,40,4,2)],5)
   block(24,40,4,3,2,3,7)
  if i==4:
   for j in range(3):
    sweep([(10,30-j*3,-4,4),(0,37,-4-j*4,8-j),(-10,38+j,-2-4*j,5),(-19-j*3,40-j*2,-4,.3)],9)
  if i==3:petal(0,37,1,5)
 elif i==5:
  # Tricorn with a rolled gold edge
  egg(0,33,0,18,9,13,11)
  plate([(-21,37),(-8,34),(0,43),(8,34),(21,37),(16,28),(-16,28)],14.2,11,6)
  for s in sides:line((0,42,15),(s*15,33,15),1.43,7)
  crest(0,34,16,5,4)
 else:
  band(10);feather(-1,32,12);feather(1,30,7)
 if i not in [1,5,8]:petal(-13 if i%2==0 else 13,32,14,5 if i in [0,7,4] else 1)


def night(i):
 bone('head','hat',4)
 if i in (0,4,6):
  egg(0,32,0,17.7,8.5,14,11,0,.61,n=14)
  band(4,17.63)
  for s in sides:
   phones(s,11,4)
   for j in range(1+i//3):
    sweep([(s*15,24+3*j,4,2),(s*(20+j),27+j*3,2,2.5),(s*(25-j),33+j*4,-5,.25)],10 if j%2==0 else 6)
  if i==6:crest(0,35,17,6)
  else:crest(0,33,17,i,4)
 elif i in [1,7]:
  for s in sides:
   x=s*14.46
   block(x,30,6,3.15,2.5,4,11,.17*s)
   if i==1:
    plate([(s*10,30),(s*20,44),(s*23,28)],7,11,3)
    plate([(s*14,31),(s*19,39),(s*21,30)],7.71,10)
    phones(s,4,4)
   else:
    sweep([(s*13,26,3,3.7),(s*17,33,3,3.2),(s*15,39,1,2),(s*13,43,0,.32)],10)
  if i==7:band(11);crest(-2,31,17,3,4)
  else:star(8,30,14,3.9,7)
 elif i in [2,5,9]:
  # Broad slanting rain hats and a dangling lantern
  rr=[22,20,24][[2,5,9].index(i)]
  brim(10,rr,30.2)
  sweep([(0,30.3,0,rr),(0,32,0,rr-1.7),(0,39+i%4,0,5.8),(0,40+i%4,0,.3)],11,.94,n=16)
  ring(0,33.45,0,rr-4,rr-5.3,1,6)
  if i==9:crest(2,34,18,9,3.47)
  if i==5:feather(1,31,10)
  bone('fan-1','hat',4)
  line((-rr+2,30,3),(-rr+2,22,3),.5,6)
  egg(-rr+2,21,3,2.58,3.41,2.58,10)
  bead(-rr+2,17,3,1,2,1,6)
 else:
  band(4,16.5)
  for s in sides:
   sweep([(s*9,31,-1,6),(s*14,35,0,5),(s*17,39,2,3.5),(s*14,45,4,.2)],11)
   sweep([(s*14,35,4,2),(s*17,39,5,1.5),(s*14,45,4,.17)],10)
  if i==8:brim(11,19,29)
  crest(0,31,17,i,4.1)
 bone('winglet-1','jacket',4)
 sweep([(-5,1,-7,2),(-14,-4,-9,4),(-25,-2,-10,3),(-30,-5,-10,.12)],10,.36)
def sky(i):
 bone('head','hat',5)
 if i in [0,5,6]:
  egg(0,32,0,17.3,7.43,15.9,5,0,.79)
  brim(7,17.4,30)
  if i==5:egg(-2,37,0,19,6.65,16.6,2,.116)
  if i==6:phones(-1,5,5);phones(1,5,5)
  for s in sides:
   for j in range(3):
    sweep([(s*12,29+j,6,2),(s*18,30+3*j,5,2.38),(s*(24-j),30+6*j,3,.24)],1 if j!=1 else 7)
 elif i in [1,4,7,9]:
  for j in range(-2,3):
   x=j*5.75;z=15-.051*x*x
   height=39+(3 if j==0 else -3 if abs(j)==1 else 0)+(i%2)*1.5
   plate([(x-4,30),(x+4,30),(x+j*2,height)],z,7,2.4)
   bead(x+j*2,height,z,1.54,1.59,1.61,10)
  band(7,17.3)
  if i==9:
   for s in range(-1,2):egg(8*s,37,-4,8.12,8.54,9.81,1)
  if i==4:
   feather(-1,31,6)
   sweep([(1,32,1,6),(-5,38,-2,7.2),(-13,42,-7,3),(-19,44,-7,.2)],9)
  if i==1:
   for s in sides:phones(s,7,5)
 elif i in [2,3,8]:
  for s in sides:
   if i==2:
    sweep([(s*9,29,2,2.45),(s*14,35,2,2),(s*16,42,-2,1.5),(s*13,45,-2,.2)],7)
    feather(s,32,2)
   elif i==3:
    star(s*11,34,-2,10,7,5,.52)
   else:
    egg(s*12,32,-2,8,6.82,11,6)
  band(5,16.9)
  bone('antenna','hat',5)
  ring(0,40,0,19 if i==8 else 14,14,1.21,7)
  star(0,43,4,4.2,2,5)
 bone('head','hat',5)
 bead(0,33,17,4.36,4.65,1.44,4)
 crest(0,33,19,i,3.22)
 for s in sides:
  bone('winglet'+str(s),'jacket',5)
  for j in range(3):
   sweep([(s*8,0,-7,2),(s*16,3-4*j,-7,3.61),(s*(24-2*j),9-j*6,-11,2.65),(s*(27-2*j),17-j*8,-11,.25)],1 if j%2==0 else 2)
def costumes(i):
 pixel8(i);lcd(i);tropic(i);night(i);sky(i)
 for j in range(1,6):
  bone('body','jacket',j)
  if j==1:
   block(0,4,9,5.2,2.54,.67,0)
   for k in [-1,0,1]:block(3*k,4,10,1.13,1.18,.56,7)
  elif j==2:
   block(0,4,9,6.83,2.85,1.12,11)
   for k in range(6):block(k*2-5,4,10.41,.62,1.5,.53,7)
  elif j==3:
   for k in range(7):bead((k-3)*2.9,2+abs(k-3)*.82,10-.66*abs(k-3),1.7,1.77,1.16,1 if k%2 else 5)
  elif j==4:
   egg(0,6,0,12.94,3.6,9.84,11,n=14)
   egg(0,6.5,0,13.55,1.09,10.14,10,.07,n=14)
  else:
   for s in sides:ribbon(s,0,4,9,10)
  for s in sides:
   bone('foot'+str(s),'shoes',j)
   x=s*shape[i][6]
   if j in (1,2):
    block(x,-23,13,4.9,2.2,.91,11)
    for k in range(3):block(x-3+k*3,-23,14,1,1,.45,7)
   elif j==3:
    egg(x,-24,8,6.41,2.77,6.27,2,0,.77)
    for a in sides:line((x+a*4,-21,10),(x,-22,14),.83,10)
   elif j==4:
    line((x-4,-24.6,13),(x+4,-22.32,13),.91,10)
    sweep([(x+s*4,-23,-4,1.8),(x+s*7,-20,-5,1.59),(x+s*8,-15,-8,.24)],7)
   else:
    for k in [0,1]:bead(x+s*(6+1.35*k),-21+2*k,0,3,1.3,1.6,2,s*.72)
    star(x,-23,13.9,2.64,7)


def mesh(v):
 points,faces,indices=v
 m=bpy.data.meshes.new(name+' • '+joint)
 m.from_pydata([(x/21,-z/21,y/21) for x,y,z in points],[],faces)
 m.update()
 for color in inks[i]:m.materials.append(mat(color))
 m.polygons.foreach_set('material_index',indices)
 m.polygons.foreach_set('use_smooth',[True]*len(faces))
 m.calc_loop_triangles()
 packed=bytearray(struct.pack('<H',len(m.vertices)))
 for p in m.vertices:
  x,z,y=p.co;a,c,b=p.normal
  packed.extend(struct.pack('<hhhbbb',round(x*8000),round(y*8000),round(-z*8000),round(a*127),round(b*127),round(-c*127)))
 for tri in m.loop_triangles:packed.extend(struct.pack('<HHHB',*tri.vertices,tri.material_index))
 return m,base64.b64encode(packed).decode()

mats={}
def mat(c):
 if c not in mats:
  m=bpy.data.materials.new('#'+c);m.diffuse_color=[(int(c[j:j+2],16)/255)**2.2 for j in (0,2,4)]+[1];mats[c]=m
 return mats[c]
styles=['16 bits','Pixel 8','Écran LCD','Tropic','Nocturne','Céleste']
for i,name in enumerate(names):
 grid={}
 suit(i);mask(i);hair(i);signature(i);costumes(i)
 data=[];objects=[]
 for (joint,slot,style),geometry in grid.items():
  if not geometry[0]:continue
  m,b=mesh(geometry)
  data.append([joint,slot,style,b]);objects.append((joint,slot,style,m))
 out['models'].append(data)
 for j,skin in enumerate(styles):
  col=bpy.data.collections.new(name+' • '+skin);sc.collection.children.link(col)
  parent=bpy.data.objects.new(name+' / '+skin,None);col.objects.link(parent);parent.empty_display_size=.10
  parent.location=((i-4.5)*3,4*j,0)
  for key,slot,style,m in objects:
   if style and style!=(j or -1):continue
   ob=bpy.data.objects.new(name+' · '+key,m);col.objects.link(ob);ob.parent=parent;ob['socket']=key;ob['slot']=slot
   if j:
    for idx,c in enumerate(colors(i,j)):
     ob.material_slots[idx].link='OBJECT';ob.material_slots[idx].material=mat(c)
   side=-1 if '-' in key else 1
   if key.startswith(('upper','lower','hand')):
    p=0 if key.startswith('upper') else 1 if key.startswith('lower') else 2
    ob.location=(side*(.49+.193*min(1,p)),[-.01,-.21,-.76][p],[.17,-.36,-.50][p])
    ob.rotation_euler=([1.25,.23,0][p],-.34*side,0)
sc.view_settings.view_transform='Standard'
sc.world=bpy.data.worlds.new('Ciel');sc.world.color=(.59,.63,.79)
for area in bpy.context.screen.areas:
 if area.type=='VIEW_3D':
  space=area.spaces.active;space.shading.color_type='MATERIAL';space.overlay.show_overlays=False
  space.region_3d.view_distance=12;space.region_3d.view_rotation=(.79,.61,0,0);space.region_3d.view_location=(0,1,0)
target=D.parent/'game/cart-models.js'
target.write_text('// Cartouche • Blender • unit 1/21 • curved sprite surfaces\nwindow.CartModels='+json.dumps(out,separators=(',',':'))+';\n')
print('meshes',len(bpy.data.meshes),'models',len(out['models']),'objects',len(bpy.data.objects),'size',target.stat().st_size)
(D.parent/'build').mkdir(exist_ok=True)
bpy.ops.wm.save_as_mainfile(filepath=str(D.parent/'build/Cartouche-16.blend'),compress=True)
