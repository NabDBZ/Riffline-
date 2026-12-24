"""Riffline Face B. Blender 4.5, coordinates use 21 design units per game metre.
Run blender --background --python scripts/blender_cast52.py.
Output contains full indexed meshes, no textures or Blender dependencies at runtime.
"""
import bpy, math, json, struct, base64
from math import cos,sin,pi,tau,sqrt
from mathutils import Vector,Euler
from pathlib import Path
D=Path(__file__).resolve().parents[1]
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.name='Face B • Atelier'
names=['Telly','Mochi','Zip','Boba','Patch','Cosmo Kid','Roxanne','Floppy','Sunny','Noodle',
 'Pogo • Plongeur','Pogo • Livreur de nuit','Pogo • Cyber','Pogo • Aquarelle','Pogo • Cristal',
 'Pogo • Phosphore','Pogo • Doudou','Pogo • Kaiju','Pogo • Cosmique']
ink='211736';ivory='fff3dd';lemon='ffce35';red='ff3658';pink='ff76b4';lime='b8ff49';mint='48ffc4';sky='60d9ff';blue='4377ef';plum='61359d';wine='982857';tan='ffaf68';white='ffffff';brass='ef9731';orange='ff7217'
soft='ffd4b1';black='101531';iris='7f4be4'
sides=(-1,1)
def bone(name,slot=''):
 global verts,faces,indices
 verts,faces,indices=parts.setdefault((name,slot),([],[],[]))
def surf(rows,c):
 if c not in colors:colors.append(c)
 col=colors.index(c)
 n=len(rows[0]);a=len(verts)
 for row in rows:verts.extend(row)
 for j in range(len(rows)-1):
  for k in range(n):
   x=a+n*j+k;y=a+n*j+(k+1)%n
   faces.append((x,y,y+n,x+n));indices.append(col)
 a2=a+n*(len(rows)-1)
 faces.extend((list(range(a,a+n))[::-1],list(range(a2,a2+n))));indices.extend((col,col))
def power(a,p):return math.copysign(abs(a)**p,a)
def orb(x,y,z,a,b,d,c,t=0,p=1,n=14,h=9,rx=0,ry=0):
 m=Euler((rx,ry,t),'XYZ').to_matrix();o=Vector((x,y,z));rows=[]
 for j in range(h+1):
  v=(j/h-.5)*(pi-.055);r=power(cos(v),p)
  rows.append([o+m@Vector((a*power(cos(k*tau/n),p)*r,b*power(sin(k*tau/n),p)*r,d*power(sin(v),p))) for k in range(n)])
 surf(rows,c)
def pod(x,y,z,w,h,d,c,t=0):orb(x,y,z,w,h,d,c,t,.92,10,6)
def box(x,y,z,w,h,d,c,t=0):orb(x,y,z,w,h,d,c,t,.29,12,6)
def path(knots,c,d=1,n=9):
 rows=[]
 for j,k in enumerate(knots):
  p=Vector(k[:3]);a=Vector(knots[max(0,j-1)][:3]);b=Vector(knots[min(j+1,len(knots)-1)][:3])
  v=(b-a).normalized()
  if not j:u=Vector((0,0,1)) if abs(v.z)<.87 else Vector((0,1,0))
  s=u.cross(v).normalized();u=v.cross(s)
  rows.append([p+k[3]*(s*cos(l*tau/n)+u*d*sin(l*tau/n)) for l in range(n)])
 surf(rows,c)
def line(a,b,r,c):path([(*a,r),(*b,r)],c,n=8)
def ring(x,y,z,w,h,r,c,front=True,t=0):
 def pt(a):
  b=w*sin(a);e=h*cos(a)
  return (x+b*cos(t)-e*sin(t),y+b*sin(t)+e*cos(t),z,r) if front else (x+b,y+e*sin(t),z+e*cos(t),r)
 path([pt(j*tau/28) for j in range(30)],c,n=7)
def star(x,y,z,r,c,n=4,a=0):
 q=[(x+sin(a+j*pi/n)*r*(.5 if j%2 else 1),y+cos(a+j*pi/n)*r*(.5 if j%2 else 1)) for j in range(2*n)][::-1]
 surf([[(u,v,z+f) for u,v in q] for f in (-.51,.4)],c)
def cheek(x,y,z,s):pod(s*x,y,z,2.2,1.1,1.1,'ff6f7d',s*.09)
def sparkle(x,y,z,r=1.1):pod(x-r*.62,y+r*.91,z,.84*r,r,.35*r,white);pod(x+r*.59,y-r,z,.4*r,.47*r,.27*r,ivory)
def smile(y,z,r=3,c=ink):
 bone('smirk')
 path([(-r,y+.9,z-.54,.5),(-r*.49,y+.2,z-.1,.57),(0,y,z,.56),(r*.45,y+.27,z-.1,.52),(r,y+1,z-.54,.4)],c)
def star_eye(s,x,y,z,c):
 bone('blink'+str(s));orb(s*x,y,z,3.14,3.8,1.41,ink);star(s*x,y,z+1.48,2.37,c)
def eyes(y,z,x=6.1,h=3,c=ink,t=0,r=1):
 for s in sides:
  bone('blink'+str(s));orb(s*x,y,z,2.23*r,h,1.59,c,t*s,.87,16,10);sparkle(s*x,y,z+1.48,.91*r)
def apparel(i):
 # Chest, scarf, cuffs, boots and individual fingers have independent sockets.
 main,accent,trousers,flesh,shoe,trim=[
 ('0bbab5',lemon,'24335a',ivory,red,lemon),
 ('ffd6e6','c880d7','c9bfff','ffeef7','f59dcc',white),
 ('1970cd',mint,'17254b','814030','265bce',orange),
 ('99587c','ffb355','542f5c','ffbd7f','ffffd0','cb4564'),
 ('994a27','60c2c1','84586a','d77746','dd8359','158f92'),
 (ivory,orange,'7b79d8',ivory,'faffff',blue),
 ('352038','ce2975','201736','df885f',black,'ff0079'),
 ('535187','32f9e1','131732','50fdea','696ec9','47fbd9'),
 ('3158ca','ff623e','204299',lemon,ivory,red),
 (red,ivory,ink,'fff4c2',white,'ec4c43')][i]
 w=[10,10.4,9,10,11,10,8.6,10.7,11.5,9.8][i]
 x=[8.4,6.1,9,7.6,8.4,8.6,8.2,8.6,8.55,7.6][i]
 ankle=[-17,-15,-20,-16,-16,-17,-20,-16,-17,-17][i]
 bone('body')
 orb(0,-8.3,0,w-.36,5.1,6.84,trousers,0,.76,18,10)
 bone('body','jacket')
 orb(0,-.88,0,w,11,8.1,main,0,.86,22,12)
 orb(0,-6.15,0,w*.97,2.3,8.05,accent,0,.7)
 orb(0,6.1,0,10.42,3.1,9.61,accent,0,.81)
 if i in (0,2,5,6,8):
  for s in sides:
   path([(0,0,8,.73),(s*6,5,7.43,2.39),(s*8.7,6,4,1.19)],accent)
   for j in range(3):pod(s*(5.2-j*.46),3-2.4*j,7.22,.57,.57,.57,lemon)
  line((0,3,8),(0,-7,8),.38,ivory)
  star(-5,1,8.25,2.11,ivory,5)
 elif i==4:
  line((-6,4,6),(5,-6,7),1.35,ivory)
  pod(-4,3,7.81,2.1,2.1,.7,red)
 else:
  for s in sides:orb(s*2.8,4.46,8,3.92,2.44,1.5,accent,s*.39)
  pod(0,4,9,1.65,1.46,1.15,lemon)
 for s in sides:
  a=str(s)
  bone('upper'+a,'jacket')
  orb(0,0,5,3.9,4.03,7.82,main,0,.8)
  orb(0,0,9.42,4.03,4.12,1.35,accent,0,.71)
  bone('lower'+a)
  orb(0,0,5.75,3,3.16,8.32,flesh)
  orb(0,0,10.57,3.56,3.65,1.52,accent,0,.65)
  bone('hand'+a)
  hand=ivory if i in (0,2,5,8) else flesh
  orb(0,0,0,3.6,3.25,2.66,hand,0,.78)
  for j in range(4):pod((j-1.5)*1.53,-1.5+.25*j,1.69,1.01,2.32-.19*abs(j-2),1.6,hand,.04*j)
  pod(-3*s,.85,1.77,1.55,2.34,1.22,hand,.64*s)
  bone('stride'+a)
  path([(x*.56*s,-6.7,0,5.06),(x*.91*s,ankle+4,0,4.36),(x*s,ankle,0,3.89)],trousers,1.01,14)
  bone('foot'+a,'shoes')
  xx=s*x
  orb(xx,ankle,0,4.54,2.63,4.51,trim,0,.62)
  orb(xx,ankle-3,2.93,5.74,4.51,8.16,shoe,0,.68,18,11)
  orb(xx,ankle-6.54,3.29,5.82,1.68,8.23,ink if i in (4,6,7) else ivory,0,.49,18,8)
  if i==2:
   for j in range(3):
    orb(xx,ankle-9,4.1*j-1,4.25,2.19,2.16,ink)
    pod(xx,ankle-9,4.1*j-1,4.56,1.41,1.48,lime)
  elif i==4:
   for k in range(4):line((xx+k*1.9-3,-17.6,10.18),(xx+k*1.9-3,-19.48,11.06),.3,ivory)
  elif i==7:box(xx,ankle-3,10.62,3.73,1.44,.79,trim)
  else:
   for j in range(2):box(xx,ankle-j*1.48,8.5+j*1.28,2.85,.52,.8,trim,.11*s)
   star(xx,ankle-3.67,11.38,1.84,trim,5)

def telly():
 bone('head')
 orb(0,22,0,17.6,13.3,11.8,'fd6433',-.016,.37,28,16)
 orb(-1.63,22.36,8.8,14.42,10.98,4,lemon,0,.42,26,14)
 orb(-1.63,22.36,9.69,13.6,10.44,4.1,'173451',0,.44,26,14)
 orb(-1.63,22.36,10.1,12.62,9.54,4.26,'142637',0,.48,26,14)
 for j in range(2):
  pod(14.39,26-j*5.2,11,2,2,1,ink)
  pod(14.39,26-j*5.2,11.6,1.44,1.44,1,ivory)
  box(14.39,26-j*5.2,12.7,1.21,.31,.26,ink,.61+j)
 for j in range(4):box(14.4,17-1.19*j,11.44,1.58,.31,.4,ink)
 for s in sides:
  bone('blink'+str(s));box(4.89*s-1.63,24,14.46,1.58,3.64,.42,mint)
  box(4.89*s-1.63,25.5,14.87,.89,.92,.23,white)
  for j in range(3):box(s*(7.7+j*.91)-1.63,20.31,14.18,.31,.98,.18,pink,-.25)
  bone('fan'+str(s),'hat')
  line((0,34,0),(s*8,43.5,0),.52,ink)
  orb(s*8,43.5,0,1.83,1.83,1.86,mint)
 bone('head','hat');pod(0,35,0,4.47,2.32,4.48,ink)
 bone('smirk');path([(-5.5,20.2,14.64,.62),(-3.77,18.2,14.72,.67),(-.66,18.2,14.72,.67),(2.1,20.2,14.64,.6)],mint)
def mochi():
 bone('head')
 orb(0,19,0,19.87,14.64,14.67,'ffdfed',0,.83,32,20)
 for s in sides:
  cheek(12,16.5,11.88,s)
  bone('fan'+str(s));orb(16*s,17,0,7,3.17,4.7,'ffdbed',s*.26)
  bone('head')
 eyes(20,13.52,7.5,2.81,'422347',0,.84)
 smile(15.4,14.43,2.49,'732c61')
 bone('head','hat')
 for k in range(3):
  orb(-7+k*6,33+k*.9,0,3.63,3.71,3.67,[mint,ivory,pink][k])
 line((-13,32,0),(12.6,37,0),.52,brass)
 path([(-9,29,7,1),(-13,35,6,4.12),(-21.5,36.5,5,.14)],'50b375',.48)
 bone('body','jacket')
 path([(-5,-3,-3,3),(-14,-6,-5,6),(-21,-2,-4,4),(-20,2,-3,.2)],'ffdfed')
def human(i):
 bone('head')
 skin='a65a3a' if i==2 else 'ec9876'
 hair='1b153f' if i==2 else 'a4144c'
 orb(0,21.6,0,14.3,13.8,12.62,skin,0,.92,28,18)
 for s in sides:
  pod(14*s,20,0,3.71,4.44,3,skin);pod(15*s,19,2.27,1.72,2.56,1.17,'b8394a')
  cheek(9,16.68,9.5,s)
  if i==6:
   ring(15.8*s,15.9,2,2.3,3.1,.63,lemon)
  if i==2:
   for j in range(3):pod(s*(8.2+j*1.1),17.3+(j%2)*.94,10.67-j*.69,.4,.35,.52,'723127')
  bone('blink'+str(s))
  orb(s*5.93,21.47,11.53,3.31,4.12,1.75,ivory,-.17*s)
  orb(s*5.61,21.4,12.89,2.65,3.56,1.45,ink,-.14*s)
  pod(s*5.61,20.31,14.09,1.97,1.99,.48,'0aa7a4' if i==2 else '9644ce')
  pod(s*5.61,21.56,14.22,1.42,2.27,.42,black)
  sparkle(s*5.61,21.56,14.78,1.05)
  if i==6:path([(s*3.22,23.36,13.12,.44),(s*5.69,25.1,12.55,.86),(s*8.34,24.68,12.21,1.07),(s*10.76,26.14,11.6,.15)],ink)
  bone('head')
  path([(s*3,26.39,11.5,.52),(s*6.41,27.51,10.33,.97),(s*9.61,26.84,9.68,.21)],hair)
 pod(0,18.61,12.66,1.19,.96,1.26,skin)
 orb(0,24,-4,15.9,14,12.76,hair)
 if i==2:
  bone('smirk');orb(.76,15.49,11.4,3.67,1.78,1.24,wine,.15)
  pod(.53,16.11,12.47,3.02,.89,.44,ivory,.14)
  bone('head')
  for j in range(9):
   u=j*pi/8;orb(12*cos(u),23.6+7*sin(u),5.46,3.84,4.41,4.36,hair)
  bone('head','hat')
  orb(0,30.6,-1.74,17.4,10.56,16.45,'2074cd',0,.88,28,14)
  orb(0,29.27,0,17.83,2.14,17.4,mint,0,.82,26,12)
  for s in sides:
   orb(s*8,31,13.9,8.1,4.05,4,ink,-.13*s)
   orb(s*8,31,15.2,7.29,3.43,3.25,'39e6e5',-.13*s)
   orb(s*8-2,32,18.35,.91,2,.47,white,-.64)
   box(s*16.3,26,0,2.28,4.45,5.28,orange)
   bone('winglet'+str(s),'jacket')
   for j in range(3):orb(s*(14+j*1.76),4-j*2,-5,10-j*1.36,1.83,2.54,ivory,s*(.61-.23*j))
 else:
  smile(14.55,11.73,3.2)
  bone('head')
  path([(-14,22,0,3),(-13,29,7,4),(-6,33,8,5),(8,32,9,3),(14,23,5,1.2)],hair)
  for j in range(3):
   path([(-6+j,31+j*1.3,9,3.66),(2+j*2,30-j*.9,13-j,3.73),(7+j*3,27-j*1.4,11-j,1.66),(9+j*2,26-j*1.94,10-j,.16)],['ec135f','fe4889','fc9ab7'][j])
  star(-10,27.55,11.6,2.58,lemon,5)
  for s in sides:
   bone('fan'+str(s))
   path([(10*s,31,-3,6),(16*s,23,-2,6.72),(19*s,10,-4,4.19),(24*s,13,-7,.2)],hair)
   path([(12*s,30,2,2),(18*s,22,4,2.23),(19*s,13,1,.28)],'ff3275')
  bone('antenna','hat')
  path([(-5,33,-3,7),(0,40,0,7.85),(11,43,-2,3),(17,41,-7,.15)],'f52271')
  path([(-4,36,4,3.18),(1,41,4,3.7),(10,44,2,.25)],'ff94b2')
  bone('body','jacket')
  for j in range(3):path([(-9,-1+j*2,-1,1.69),(-15.3,1+j*2,0,.22)],'bcccef')
def boba():
 bone('head')
 # Milk tea in a fluted cup, pink lid, slanted-striped straw and pearls.
 path([(0,6,0,11),(0,7,0,13),(0,31,0,16.5),(0,33,0,15.3)],'ffc180',1,34)
 ring(0,7,0,12.56,12.56,.84,ivory,False)
 for s in sides:
  cheek(10.4,18,10.82,s)
  path([(s*13,16.8,6.2,.29),(s*13.71,23.33,6.9,.71),(s*14.3,28,7.31,.33)],ivory)
 eyes(21,13.78,6.66,3.21,ink,-.09,.69);smile(17.67,14.81,2.94)
 for j in range(13):
  bone('pearl'+str(j%3))
  u=j*tau/13
  pod(12.33*sin(u),10.29+1.09*(j%2),12.33*cos(u),2.36,2.41,2.29,'472032')
  pod(12.61*sin(u)-.56,11.31+1.09*(j%2),12.61*cos(u)+1.43,.62,.64,.64,ivory)
 bone('head','hat')
 path([(0,30,0,16.53),(0,31,0,17.64),(0,34,0,17.64),(0,35,0,15.87)],pink,1,34)
 ring(0,32.74,0,17.68,17.68,.46,ivory,False)
 bone('antenna','hat')
 for j in range(6):line((5+j,34+j*1.92,0),(6+j,35.97+j*1.92,0),2.32,mint if j%2 else ivory)
 star(-10,32.6,15,3.48,lemon,5)
def patch():
 bone('head')
 orb(0,20.4,0,16.54,14.37,13.56,'d57a48',0,.79,28,16)
 for s in sides:
  bone('fan'+str(s))
  orb(13.65*s,31,-2,6.41,7.18,4.68,'b25137' if s==1 else '3caaab')
  orb(13.4*s,31,1,4.31,4.69,2.78,'ffc88e')
  bone('blink'+str(s))
  pod(s*7.55,22,12.56,4.16 if s==1 else 3.7,4.16,1.38,ink)
  pod(s*7.55,22,13.02,3.41,3.67,1.22,'088284' if s==1 else 'de3a50')
  for v in sides:line((s*7.55-1.44,22-1.5*v,14.34),(s*7.55+1.44,22+1.5*v,14.34),.43,ivory)
 bone('head')
 for j in range(5):
  x=.85*sin(j*2);y=25.6+j*1.76;z=13.4*sqrt(1-((y-20.4)/14.65)**2)
  line((x-1,y-.4,z+1.2),(x+1,y+.31,z+.66),.37,ivory)
 orb(0,16,11.61,7.27,5.66,4.63,'ffe1ae')
 pod(0,18.35,15.61,2.17,1.62,1.62,ink)
 line((0,18,16.19),(0,15.65,16.31),.32,ink)
 smile(14.71,16.35,3.54)
 star(-12.23,16.1,10.65,3.44,mint,5)

def cosmos():
 bone('head')
 orb(0,21,0,17.8,16.74,16.1,'f0f7ff',0,.91,30,18)
 orb(0,21,5,17.05,14.5,13.68,'8072db',0,.87,30,18)
 orb(0,21,5.6,16.3,13.58,13.79,'191757',0,.86,32,20)
 for s in sides:
  orb(16.64*s,21,-.2,3.12,6.41,7.05,orange)
  orb(17.23*s,21,1.46,3.41,5.26,5.29,ivory)
  star_eye(s,6.9,22.23,18.05,mint if s==-1 else lemon)
  bone('head')
  line((s*3,10,5),(s*13,12,6),1.25,lemon)
 for j in range(15):
  a=j*2.399;x=13*cos(a);y=9.82*sin(a);z=5.6+13.79*sqrt(1-(abs(x/16.3)**2.3+abs(y/13.58)**2.3)**.87)
  if j%3==0: star(x,21+y,z+.91,1.24,white)
  else:pod(x,21+y,z+.85,.45,.49,.47,sky)
 orb(-7,29,15.39,4.8,.81,.73,'b6fcff',.54)
 smile(16.4,18.94,3.5,sky)
 bone('antenna','hat')
 line((12.5,25,-5),(16,40,-5),.77,ivory);orb(16,40,-5,3.17,3.17,3.17,orange);ring(16,40,-5,5.42,4.66,.52,lemon,False,-.29)
 bone('body','jacket')
 for s in sides:
  box(s*11,-.96,-5.4,4.4,9,3.8,blue)
  pod(s*11,-9.24,-5.4,3.46,3.81,3.47,mint)
def floppy():
 bone('head')
 orb(0,22,0,15.2,15.3,8.6,'58519a',0,.32,24,14)
 box(0,20,7.6,14.35,10.74,2.16,'202750')
 box(1,32,7.53,8,5.21,1.83,'bec7db');box(4.55,32.48,9.59,2.2,3.74,.25,ink)
 box(-10,33,7.84,3.77,3.14,1.12,ink);box(-10,33,9.31,3.15,2.64,.64,mint)
 box(-10,33,9.98,1.6,1.97,.25,ink)
 for s in sides:
  bone('blink'+str(s))
  for j in range(3):box(s*(5+j*1.32),23.5-1.27*j,10.32,1.27,.91,.5,lime)
  bone('fan'+str(s))
  box(s*16.3,20,0,3.21,7.16,4,'48bebe')
  for j in range(3):box(s*18.93,18+j*1.99,1,.77,.62,3.3,lemon)
  bone('head');box(s*10.6,12.61,10.51,1.79,1.79,.7,red if s>0 else lemon)
 bone('smirk')
 for j in range(7):box((j-3)*1.64,16.51+abs(3-j)*.59,10.44,1.06,.67,.51,mint)
 bone('antenna','hat')
 for s in sides:
  path([(s*6,36,-4,1.32),(s*12,41,-4,1.06),(s*16,42,-4,1.54)],ink)
  box(s*16.94,42,-4,2.24,2.24,2.11,lemon)
 bone('body','jacket')
 box(0,-1,7.5,6.69,4.84,2,ink)
 for j in range(6):box(j*2-5,-1,9.86,.56,1.8+sin(j),.46,mint)
def sunny():
 bone('head')
 orb(0,21,0,16.84,16.06,13.7,'ffce21',0,1,32,18)
 for j in range(15):
  a=j*tau/15;u=sin(a);v=cos(a)
  bone('rays'+str(j%2),'hat' if v>.49 else '')
  path([(14*u,21+14*v,-.5,4),(18*u,21+17*v,0,3.17),(22*u+1.17*v,21+21*v,0,1.15),(22.76*u+1.3*v,21+21.74*v,0,.32)],'ff8f16' if j%2 else 'ffad00',.83,10)
 bone('head');box(0,23,13,12.3,1.07,1.26,wine)
 for s in sides:
  orb(s*7.21,22,12.52,7.24,4.67,1.84,wine,s*.077,.58,20,10)
  orb(s*7.21,22,13.09,6.49,3.98,1.89,'321853',s*.077,.56,20,10)
  for j in range(2):orb(s*7.21-1.79+j*1.83,22.2,14.93,.51,2.77,.51,'89f7ff',-.61)
  cheek(9.67,16.11,10.62,s)
 bone('smirk')
 orb(-1,14.61,12.69,4.21,2.65,1.52,wine,.22)
 pod(-1,15.4,13.94,3.36,1.17,.41,white,.22)
 pod(-.7,13,13.84,1.68,.59,.53,red,.22)
def noodle():
 bone('head')
 orb(0,20.94,0,15.73,13.63,13.27,'ffec9d',0,.79,28,16)
 eyes(20.46,12.47,6.4,2.67,ink,0,.78)
 smile(16.14,13.24,2.74)
 for s in sides:
  bone('head');cheek(10.21,16.41,10.36,s)
  bone('fan'+str(s))
  for j in range(4):
   path([(s*(11+j),29,6-j*3.7,1.74),(s*(15+j),24,6-j*3.7,1.59),(s*(13+j),18,6-j*3.7,1.57),(s*(17+j),12,6-j*3.7,1.63),(s*(14+j),6+j*.66,5-j*3.7,1.44),(s*(19+j),4+j*1.24,4-j*3.7,1.32)],'ef9437' if j%2 else lemon)
 bone('head','hat')
 path([(0,26,0,16.46),(0,26.62,0,17.63),(0,32,0,20.04),(0,34,0,19.79)],'cc2935',1,36)
 ring(0,27,0,17.62,17.62,.72,lemon,False);ring(0,33.54,0,19.74,19.74,.67,ivory,False)
 orb(0,33,0,18.37,5.16,18.3,'ffb443',0,1,28,14)
 for j in range(11):
  a=j*tau/11
  x=14*sin(a);z=14*cos(a)
  orb(x,35.34,z,4.61,2.5,3.76,lemon)
  pod(x,37,z,1.65,1.13,1.66,'63af46')
 orb(-6,38,9,6.14,5.06,2.5,ivory,.36,.86,16,10,-.23)
 orb(-6,38,11,3.76,3.15,1.73,orange,.36,.86,16,10,-.23)
 for j in range(2):
  line((4,34,-5),(12+j*6,46,-10),.74,'522647')
  pod(12+j*6,46,-10,1.21,1.21,1.21,red)
 pod(0,30.3,18.12,3.9,3.92,1.52,white)
 for j in range(8):
  u=j*.93;pod(sin(u)*j*.34,30.3+cos(u)*j*.34,19.87,.51,.51,.45,pink)

def pogo(i):
 # Modular crowns, face accessories, and tail armour share the original axolotl rig.
 bone('head','hat')
 if i==0: # Diving mask above the smile
  for s in sides:
   ring(s*9.65,22.46,14.28,6.59,5.49,1.24,'0b3664',True,.051*s)
   ring(s*9.65,22.46,15.13,6.25,5.11,.66,'50ffdb',True,.051*s)
   orb(s*9.65-3.18,25.65,15.47,1.66,.49,.48,white,.56)
   line((s*15.42,22,14.07),(s*18.1,23,-3),1.42,'153952')
  box(0,23,14.78,3.87,1.1,1.11,sky)
  path([(16,14,5,1.35),(20,16,3,1.64),(20,34,1,1.65),(18,38,1,1.65)],sky)
  line((18,38,1),(17,40,1),1.94,orange)
  bone('bag','jacket')
  for s in sides:orb(s*9,-2,-7,6.1,15.2,6.81,sky)
 elif i==1: # Overnight dispatch
  orb(0,31,-2,17.6,6.82,15.4,'292c5d',0,.76,26,12)
  orb(0,28.94,0,17.96,1.42,16.08,lemon,0,.79,24)
  orb(0,28.9,12.88,16.74,.89,9.6,ink,0,.7,26)
  box(0,32,13,5.05,3.11,.8,ivory)
  for s in sides:line((s*4.59,34.41,14),(0,31.56,14),.43,orange)
  bone('body','jacket')
  for s in sides:
   box(s*11,-1,-9,5.13,11.8,8,'f2a13c')
   box(s*11,-1,-1,1,11.8,.53,mint)
 elif i==2: # Cybernetic ear caps and reticle
  for s in sides:
   orb(s*17,24,3,4.21,7.62,6.53,black)
   box(s*18.1,22,7.36,2.24,4.66,1.78,'0affff')
   pole=15*s
   for k in range(2):
    path([(pole,26,2+k*2,1.65),(s*20,35-k*3,0,1.73),(s*24,38-k*4,-4,.29)],'35fce7' if k==0 else 'ff54bf')
  ring(10,22,14.43,5.26,5.26,.81,red)
  for j in range(4):
   a=j*pi/2
   line((10+sin(a)*3.83,22+cos(a)*3.83,15),(10+sin(a)*6.5,22+cos(a)*6.5,15),.36,red)
  bone('smile')
  for s in sides:
   for j in range(3):box(s*13,16.2-j*1.49,11.1-j*.59,1.49,.39,.48,mint,.25*s)
 elif i==3: # Watercolour and brush
  orb(-3,33.2,-1.36,17.86,6.87,17.3,'914fa9',.19,.68,26,11)
  pod(-5,39,-2,2.13,1.78,1.69,lemon)
  orb(8,35,13.42,2.61,2.96,1.62,'ff9694')
  line((7,29,2),(22,38,-2),1.18,'764633')
  path([(22,38,-2,1.36),(25,40,-3,2.71),(30.18,44,-5,.09)],mint)
  for s in sides:
   for j in range(3):pod(s*(12.29+j*1.48),16+j,11.27-j,.92,.94,1.24,[sky,lemon,pink][j])
 elif i==4: # Prism tiara, faceted jewels
  ring(0,30,0,16.46,14.34,1.11,lemon,False)
  for j in range(-3,4):
   x=j*4.24
   path([(x,28.55,13.43-.53*abs(j)**2,.4),(x,33,13.66-.53*abs(j)**2,3.08),(x*1.24,42-abs(j)*2.4,11-.53*abs(j)**2,.06)],mint if j%2 else sky,n=5)
   star(x,30.6,16.13-.55*abs(j)**2,2.34,white)
  bone('paddleTip')
  for j in range(4):
   x=-13-j*5;y=2-j*j*.41
   path([(x,y,-14,2.27),(x-1,y+5,-13,3.14),(x-3,y+9,-12,.04)],sky,n=5)
 elif i==5: # X-ray crown and fluorescent stitches
  for s in sides:
   line((s*10,29,10),(-s*10,37,8),1.35,ivory)
   for k in sides:
    pod(s*10,29+k,10,2.05,1.79,2,ivory);pod(-s*10,37+k,8,2,1.77,1.81,ivory)
  pod(0,32,11.5,5.71,5.87,4.45,ivory);box(0,28.35,11.85,3.94,2.75,2.18,ivory)
  for s in sides:pod(2.29*s,32,15.74,1.38,1.83,.79,ink)
  for j in range(3):box((j-1)*1.54,26.44,14.2,.31,.86,.31,black)
  bone('body','jacket')
  for j in range(3):
   for s in sides:line((0,4-j*3,12),(8*s,5-j*3,10),.81,mint)
 elif i==6: # Knitted cap with bear ears
  orb(0,31,-2,18.81,7,16.1,'c99179',0,.73,28,14)
  for s in sides:
   pod(s*12.87,35,1,6.15,6.42,5,'a75d53');pod(s*12.87,35,4.32,3.82,4.11,3,'ffbc8b')
  for j in range(17):
   x=(j-8)*1.99;z=14.58*sqrt(1-(x/18.89)**2)
   orb(x,28.67,z,1.25,2.79,1.61,'ffc592',.3)
  for s in sides:
   x=s*12.47
   pod(x,16.45,11.23,3.68,2.7,.54,'b76e5d')
   for k in range(3):line((x+k*1.74-2,15.25,12),(x+k*1.74-1.4,17.48,12),.34,ivory)
 elif i==7:
  orb(0,30.26,-1,18.46,8.1,16,'459f76',0,.67,28,14)
  for s in sides:
   path([(s*11,32,6,4.1),(s*15,37,4,3),(s*18,42,1,.12)],ivory)
   for k in range(3):path([(s*(4+k*4),30,14.5-k,1.52),(s*(4+k*4),26.36,14.5-k,.06)],ivory,n=8)
   pod(s*6.11,34,13.1,3.66,3.18,2.6,lemon)
   pod(s*6.11,34,15.53,.91,2.31,1.08,ink)
  bone('paddleTip')
  for j in range(6):
   x=-7-j*4.65;y=2-j*j*.31
   path([(x,y-4,-13,2.91),(x-2,y+4,-13,3.26),(x-4,y+7,-13,.16)],'ffb454')
 elif i==8:
  # Saturn's rings spin independently from the head and the cap socket.
  bone('orbit52','hat')
  ring(0,32.51,0,25.97,24,.67,'ffde77',False,-.12)
  ring(0,32.51,0,23.77,22,.36,'fce3ff',False,-.12)
  orb(25.36,32.51,0,3.71,3.63,3.64,pink)
  for s in sides:star(13*s,32,18*s,2.89,lemon)
  bone('head','hat')
  for s in sides:star(s*13,15.82,11,2.41,ivory,4)

materials={}
def mat(c):
 if c not in materials:
  m=bpy.data.materials.new('#'+c)
  m.diffuse_color=[(int(c[j:j+2],16)/255)**2.2 for j in (0,2,4)]+[1];materials[c]=m
 return materials[c]
def encode(joint,points,faces,indices):
 m=bpy.data.meshes.new(name+' • '+joint)
 m.from_pydata([(x/21,-z/21,y/21) for x,y,z in points],[],faces);m.update()
 for color in colors:m.materials.append(mat(color))
 m.polygons.foreach_set('material_index',indices)
 m.polygons.foreach_set('use_smooth',[True]*len(faces))
 m.calc_loop_triangles()
 verts=bytearray();triangles=bytearray()
 colorindex={}
 for tri in m.loop_triangles:
  c=colors[tri.material_index]
  metal=20 if c in (mint,lime) else 5 if c in (brass,blue) else 2
  rgb=[int(c[k:k+2],16) for k in (0,2,4)]
  for vi in tri.vertices:
   if vi not in colorindex:
    p=m.vertices[vi];colorindex[vi]=len(colorindex)
    x,z,y=p.co;a,g,b=p.normal
    verts.extend(struct.pack('<hhhbbbBBBb',round(x*8000),round(y*8000),round(-z*8000),round(a*127),round(b*127),round(-g*127),*rgb,metal))
   triangles.extend(struct.pack('<H',colorindex[vi]))
 return m,base64.b64encode(verts).decode(),base64.b64encode(triangles).decode()
data={}
for i,name in enumerate(names):
 parts={};colors=[]
 if i<10:
  apparel(i)
  [telly,mochi,lambda:human(2),boba,patch,cosmos,lambda:human(6),floppy,sunny,noodle][i]()
 else:pogo(i-10)
 col=bpy.data.collections.new(name);scene.collection.children.link(col)
 parent=bpy.data.objects.new(name,None);col.objects.link(parent)
 parent.location=((i%5-2)*3.7,4.1*(i//5),0)
 out=[]
 for (key,slot),group in parts.items():
  if not group[0]:continue
  m,v,f=encode(key,*group)
  out.append([key,slot,v,f])
  ob=bpy.data.objects.new(name+' · '+key,m);col.objects.link(ob);ob.parent=parent;ob['socket']=key;ob['slot']=slot
  side=-1 if '-' in key else 1
  if key.startswith(('upper','lower','hand')):
   p=0 if key.startswith('upper') else 1 if key.startswith('lower') else 2
   ob.location=(side*(.49+.193*min(1,p)),[-.01,-.21,-.76][p],[.17,-.36,-.50][p])
   ob.rotation_euler=([1.25,.23,0][p],-.34*side,0)
 data['cast52_'+str(i)]=out
scene.view_settings.view_transform='Standard'
scene.world=bpy.data.worlds.new('Ciel');scene.world.color=(.59,.63,.79)
for area in bpy.context.screen.areas:
 if area.type=='VIEW_3D':
  space=area.spaces.active;space.shading.color_type='MATERIAL';space.overlay.show_overlays=False
  space.region_3d.view_distance=12;space.region_3d.view_rotation=(.79,.61,0,0);space.region_3d.view_location=(0,1,0)
target=D/'game/cast52-models.js'
target.write_text('// Face B • Blender • Separate arm, cap, coat and shoe meshes.\nwindow.RiffModels=Object.assign(window.RiffModels||{},'+json.dumps(data,separators=(',',':'))+');\n')
print('meshes',len(bpy.data.meshes),'models',len(data),'objects',len(bpy.data.objects),'size',target.stat().st_size)
(D/'build').mkdir(exist_ok=True)
bpy.ops.wm.save_as_mainfile(filepath=str(D/'build/Face-B.blend'),compress=True)
