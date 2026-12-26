import bpy as b, math, random, sys,time,os
from math import sin,cos,pi,tau,exp,sqrt
from mathutils import Vector
D=os.path.dirname(__file__)
start=time.time()
b.ops.wm.read_factory_settings(use_empty=True)
S=b.context.scene
p=b.context.preferences.addons['cycles'].preferences
p.compute_device_type='OPTIX'; p.get_devices()
for device in p.devices:device.use=device.type=='OPTIX'
S.render.engine='CYCLES'; C=S.cycles; C.device='GPU'; C.samples=22; C.use_denoising=True; C.denoiser='OPTIX'
C.max_bounces=9;C.transmission_bounces=8;C.glossy_bounces=3;C.diffuse_bounces=1; C.sample_clamp_indirect=5;C.use_adaptive_sampling=False
R=S.render; R.resolution_x=960;R.resolution_y=540;R.resolution_percentage=100; R.fps=24;R.use_persistent_data=True
R.image_settings.file_format='PNG';R.image_settings.color_mode='RGB';R.image_settings.compression=12
S.world=b.data.worlds.new('midnight');S.world.color=(.026,.052,.082)
S.view_settings.look='AgX - Medium High Contrast'
random.seed(19)
def mat(name,color,m=0,r=.3,tr=0,bump=0,glow=0,ior=1.46):
 a=b.data.materials.new(name);a.use_nodes=True
 n=a.node_tree.nodes;l=a.node_tree.links.new;sh=n.get('Principled BSDF');i=sh.inputs
 i['Base Color'].default_value=(*color,1);i['Roughness'].default_value=r;i['Metallic'].default_value=m;i['Transmission Weight'].default_value=tr;i['IOR'].default_value=ior
 if bump:
  t=n.new('ShaderNodeTexNoise');t.inputs['Scale'].default_value=bump;t.inputs['Detail'].default_value=4
  u=n.new('ShaderNodeBump');u.inputs['Strength'].default_value=.22;u.inputs['Distance'].default_value=.018
  l(t.outputs['Fac'],u.inputs['Height']);l(u.outputs[0],i['Normal'])
 if glow:i['Emission Color'].default_value=(*color,1);i['Emission Strength'].default_value=glow
 if tr:
  mix=n.new('ShaderNodeMixShader');lp=n.new('ShaderNodeLightPath');clear=n.new('ShaderNodeBsdfTransparent');clear.inputs[0].default_value=(*color,1)
  l(lp.outputs['Is Shadow Ray'],mix.inputs[0]);l(sh.outputs[0],mix.inputs[1]);l(clear.outputs[0],mix.inputs[2]);l(mix.outputs[0],n.get('Material Output').inputs[0])
 return a
gold=mat('antique',(.62,.31,.085),.94,.235,0,32)
light=mat('chased',(.93,.61,.26),.91,.19)
bronze=mat('patina',(.13,.063,.035),.87,.34)
stone=mat('basalt',(.012,.022,.031),.47,.3,0,45)
wall=mat('slate',(.008,.02,.031),.24,.44,0,14)
glass=mat('crystal',(.96,.99,1),0,.024,1)
red=mat('blood',(.207,.0007,.002),.045,.117,.51,0,.035,1.354)
gem=mat('garnet',(.38,.001,.005),.24,.135,.27,0,.18)
flesh=mat('myocardium',(.18,.005,.012),.108,.25,0,15)
vein=mat('arteries',(.33,.016,.026),.1,.2,0,18)
dark=mat('veins',(.064,.008,.025),.21,.224)
# approximate focused light rippling over floor
def focus():
 n=stone.node_tree.nodes;l=stone.node_tree.links.new
 tex=n.new('ShaderNodeTexCoord')
 def mathnode(kind,a,b=0):
  o=n.new('ShaderNodeMath');o.operation=kind
  for j,v in enumerate((a,b)):
   if isinstance(v,(float,int)):o.inputs[j].default_value=v
   else:l(v,o.inputs[j])
  return o.outputs[0]
 def radius(scale,noise):
  v=n.new('ShaderNodeVectorMath');v.operation='LENGTH';l(tex.outputs['Object'],v.inputs[0])
  t=n.new('ShaderNodeTexNoise');t.inputs['Scale'].default_value=scale;t.inputs['Detail'].default_value=1.5;l(tex.outputs['Object'],t.inputs['Vector'])
  return mathnode('ADD',v.outputs['Value'],mathnode('MULTIPLY',t.outputs[0],noise))
 r=radius(1.32,.836)
 a=mathnode('ABSOLUTE',mathnode('SUBTRACT',r,2.163))
 g=mathnode('POWER',mathnode('MAXIMUM',mathnode('SUBTRACT',1,a),0),4.3)
 h=mathnode('MULTIPLY',mathnode('POWER',mathnode('ABSOLUTE',mathnode('SINE',mathnode('MULTIPLY',radius(1.48,.87),8))),16),1.476)
 inc=mathnode('MULTIPLY',g,mathnode('ADD',.391,h))
 sh=n.get('Principled BSDF')
 global intensity
 intensity=n.new('ShaderNodeValue').outputs[0]
 sh.inputs['Emission Color'].default_value=(1,.0003,.003,1);l(mathnode('MULTIPLY',inc,intensity),sh.inputs['Emission Strength'])
focus()
fire=mat('candle',(1,.36,.066),0,.4,0,0,14)
ice=mat('skylight',(.123,.53,.8),0,.5,0,0,2)
def obj(name,data,loc,ma=None,parent=None):
 o=b.data.objects.new(name,data);S.collection.objects.link(o);o.location=loc;o.parent=parent
 if ma:data.materials.append(ma)
 return o
def mesh(v,f,ma,loc=(0,0,0),pa=None):
 d=b.data.meshes.new(ma.name);d.from_pydata(v,[],f);d.update()
 for p in d.polygons:p.use_smooth=True
 return obj(ma.name,d,loc,ma,pa)
def grid(rows,ma,loc=(0,0,0),pa=None):
 n=len(rows[0]);return mesh(sum(rows,[]),[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(len(rows)-1) for i in range(n)],ma,loc,pa)
def lat(profile,ma,loc=(0,0,0),pa=None,n=96,flute=0):
 return grid([[((r+flute*cos(24*t))*cos(t),(r+flute*cos(24*t))*sin(t),z) for t in [i*tau/n for i in range(n)]] for r,z in profile],ma,loc,pa)
def ring(r,z,w,ma=gold,loc=(0,0,0),pa=None,n=96):
 return lat([(r+w*cos(tau*j/10),z+w*sin(tau*j/10)) for j in range(11)],ma,loc,pa,n)
def ball(loc,scale,ma,pa=None,n=20):
 o=lat([(cos(t)*1,sin(t)) for t in [pi*(j/(n//2)-.5) for j in range(n//2+1)]],ma,loc,pa,n);o.scale=scale;return o
def wire(points,w,ma,pa=None,radii=None):
 d=b.data.curves.new('cast','CURVE');d.dimensions='3D';d.bevel_depth=w;d.bevel_resolution=2;d.resolution_u=5
 sp=d.splines.new('BEZIER');sp.bezier_points.add(len(points)-1)
 for j,(pt,co) in enumerate(zip(sp.bezier_points,points)):
  pt.co=co;pt.handle_left_type=pt.handle_right_type='AUTO'
  if radii:pt.radius=radii[j]
 return obj('cast',d,(0,0,0),ma,pa)
def polar(r,t,z):return (r*cos(t),r*sin(t),z)
lat([(0,.01),(1,.01),(1.01,.08),(.96,.145),(.8,.18),(.65,.28),(.34,.375),(.19,.49),(.16,.69),(.33,.795),(.63,.85),(.81,.975),(0,.97)],bronze,n=192,flute=.012)
for r,z,w in [(.984,.097,.033),(.84,.191,.021),(.67,.266,.027),(.26,.43,.032),(.217,.512,.038),(.2,.681,.033),(.36,.79,.039),(.64,.864,.036),(.787,.97,.028),(1.437,1.95,.037),(1.442,1.85,.023),(1.431,1.808,.012)]:
 ring(r,z,w,light if w<.03 else gold)
ball((0,0,.592),(.24,.24,.123),gem)
lat([(0,.895),(.55,.895),(.86,.982),(1.09,1.123),(1.29,1.35),(1.397,1.58),(1.437,1.8),(1.44,1.95),(1.417,1.973),(1.36,1.972),(1.334,1.939),(1.327,1.79),(1.287,1.61),(1.188,1.399),(1.027,1.249),(.808,1.11),(.5,1.034),(0,1.034)],glass,n=144)
lat([(1.42,1.846),(1.447,1.86),(1.447,1.94),(1.415,1.953)],bronze)
for i in range(24):
 t=i*tau/24
 # tiny cathedral leaves in rim
 for s in [-1,1]:
  wire([polar(r,t+s*a,z) for r,a,z in [(1.455,0,1.861),(1.455,.035,1.915),(1.447,.069,1.933),(1.447,.122,1.869)]],.009,light)
 for j in range(4):
  a=t+j*tau/96;ball(polar(1.45,a,1.9),(.036,.036,.036),light if j else gem,n=10)
 for s in [-1,1]:
  wire([polar(r,t+s*a,z) for r,a,z in [(.33,0,.8),(.77,.088,.92),(1,.081,1.07),(1.19,0,1.21+.08*(i%2))]],.023,gold,None,[.5,1.4,.85,.17])
  wire([polar(r,t+s*a,z) for r,a,z in [(.32,0,.391),(.62,.09,.284),(.76,0,.218)]],.018,light)
 if i%2:continue
 for j in range(2):
  wire([polar(1.45-.029*sin(pi*k/8),t+k*tau/96,1.838-(.179+j*.068)*sin(pi*k/8)) for k in range(9)],.012,light if j else gold)
 ball(polar(1.45,t,1.78),(.076,.076,.127),gold);ball(polar(1.496,t,1.78),(.047,.047,.087),gem)
 ball(polar(1.43,t+pi/12,1.57),(.038,.038,.067),light)

# Apply flared upper profile in local z, preserving all coordinates below the stem.
def flare(z):
 u=max(0,min(1,(z-.975)/.575))
 return 1+.3*u*u*(3-2*u)
for ob in list(S.objects):
 if ob.type=='MESH':
  g=flare(ob.location.z)
  if g>1:
   ob.location.x*=g;ob.location.y*=g;ob.scale.x*=g;ob.scale.y*=g
  else:
   for v in ob.data.vertices:
    k=flare(v.co.z);v.co.x*=k;v.co.y*=k
 elif ob.type=='CURVE':
  for spline in ob.data.splines:
   for pt in spline.bezier_points:
    k=flare(pt.co.z);pt.co.x*=k;pt.co.y*=k
# living relic
# mottled myocardium
for ma in [flesh,vein]:
 n=ma.node_tree.nodes;l=ma.node_tree.links.new;t=n.get('Noise Texture')
 ramp=n.new('ShaderNodeValToRGB');a,z=ramp.color_ramp.elements
 a.position=.31;a.color=(.075,.002,.011,1);z.position=.744;z.color=(.268,.017,.024,1)
 l(t.outputs['Fac'],ramp.inputs[0]);l(ramp.outputs[0],n.get('Principled BSDF').inputs['Base Color'])
h=obj('heart',None,(0,0,3.31))
def contour(u,t,extra=0):
 r=(.715+.185*(u-.6))*max(0,sin(pi*u**1.31))**.54
 r*=1+.056*sin(3*t+u*4)+.031*sin(6*t-u*2)-.15*exp(-((u-.8-.09*cos(t))/.042)**2)
 r+=extra
 return (-.197*u+.069*sin(tau*u)+r*cos(t),r*.766*sin(t),u*1.656)
grid([[contour(i/84,tau*j/96) for j in range(96)] for i in range(85)],flesh,pa=h)
atria=ball((-.53,-.156,1.37),(.351,.364,.278),flesh,h,42)
ventricle=ball((.176,-.111,1.467),(.385,.392,.299),flesh,h,42)
# artery arch
wire([(-.138,-.208,1.361),(-.175,-.264,1.68),(-.023,-.145,1.94),(.27,.055,1.97),(.366,.273,1.58)],.171,vein,h,[1.17,1,.92,.87,.68])
wire([(-.41,.037,1.23),(-.512,-.006,1.75),(-.58,.049,2.14),(-.722,.1,2.65),(-.632,.122,3.66)],.137,dark,h,[1.35,1,.87,.72,.64])
wire([(.093,-.375,1.328),(.01,-.4,1.6),(.254,-.319,1.75),(.556,-.072,1.88),(.64,.01,2.29),(.971,.02,3.44)],.105,vein,h,[1.287,1.2,1,.8,.68,.56])
for i in range(3):
 x=-.137+i*.154
 wire([(x,0,1.904),(x-.043,-.04,2.16),(x*1.7-.013,.03,2.61),(x*1.5-.1,0,3.5)],.063,vein if i!=1 else dark,h,[1.3,1,.74,.75])
for j,t in enumerate([-2.95,-2.41,-1.57,-1.436,-.44,.15]):
 def path(u):return t+.445*sin(u*3.4+.55*j)-.417*u
 w=.036 if j==2 else .024
 ma=vein if j%2==0 else dark
 wire([contour(u,path(u),.008) for u in [.844-i*.049 for i in range(17)]],w,ma,h,[1.2-i*.063 for i in range(17)])
 for k in range(6):
  u=.76-k*.088
  s=(-1)**k
  wire([contour(u-.028*i,path(u)+s*(.109*i+.034*sin(i)),.007) for i in range(6)],w*.56,ma,h,[.95,.76,.64,.49,.29,.02])
for j in range(2):
 wire([contour(.803+.09*cos(t)+j*.035,t,.023) for t in [-3.5+i*.1 for i in range(42)]],.041 if not j else .027,dark if not j else vein,h)
# brass ligatures
for x,y,z,r in [(-.56,.032,2.057,.141),(.616,.008,2.1,.094),(-.15,-.03,2.127,.083),(.163,-.03,2.148,.082)]:
 for k in range(3):ring(r,z+k*.042,.023,light,(x,y,0),h,32)
for s in [-1,1]:
 for k in range(18):
  o=ring(.058,0,.014,light,(s*(.568+k*.061),.032,2.09+.092*k),h,18);o.scale=(.66,1.26,1);o.rotation_euler=(pi/2,.57*s,(k%2)*1.25)
# celestial dial in distant apse
halo=obj('orrey',None,(-.15,1.61,4.921));halo.rotation_euler.x=pi/2
for r,w,ma in [(1.13,.021,gold),(1.19,.012,light),(1.317,.033,bronze),(1.34,.015,light),(1.68,.012,gold)]:
 ring(r,0,w,ma,pa=halo,n=128)
for i in range(80):
 a=tau*i/80;length=.65 if i%10==0 else .441 if i%5==0 else .231 if i%2==0 else .127
 wire([polar(1.185,a,0),polar(1.315,a,0),polar(1.315+length,a,0)],.022,light if i%2==0 else gold,halo,[.32,1.33 if i%5==0 else .68,.024])
 if i%5==0:ball(polar(1.253,a,0),(.052,.052,.053),gem,halo,12)
# architectural space
lat([(0,-.35),(14,-.35),(14,-.011),(0,-.011)],stone)
lat([(13,-.08),(13,11)],wall,n=120,flute=.35)
for r in [1.228,1.31,1.37,2.53,2.625,3.91]:
 ring(r,-.014,.013,gold,n=180)
for i in range(48):
 a=tau*i/48
 wire([polar(1.384,a,-.011),polar(1.774 if i%2 else 2.5,a,-.011)],.014,gold,None,[1,.018])
for sign in [-1,1]:
 for i in range(10):
  x=sign*(3.43+.75*i);y=2.1+i*.648
  lat([(0,0),(.646,0),(.646,.438),(.493,.617),(.456,1),(.364,1.137),(.364,10)],wall,(x,y,0),n=64,flute=.033)
  for z in [.538,1.011,1.151,4.17,4.36,5.86]:ring(.43,z,.044,gold,(x,y,0))
 for i in range(12):
  x=sign*(.191+.414*i);y=7+.125*i
  lat([(.154,0),(.154,9)],wall,(x,y,0),n=14)
  wire([(x,y+.24,1),(x,y+.24,8)],.057,ice)
 for i in range(24):
  x=sign*random.uniform(1.63,5.179);y=random.uniform(.65,5.91);z=random.uniform(.244,1.656)
  if i<6:x=sign*random.uniform(3.05,5.11);y=random.uniform(-2.816,-1);z=random.uniform(.129,.64)
  lat([(0,0),(.079,0),(.065,z),(0,z)],bronze,(x,y,0),n=14)
  ball((x,y,z+.103),(.032,.032,.096),fire,n=12)
def lamp(pos,color,power,size,target=None,width=None):
 d=b.data.lights.new('shine','AREA' if target else 'POINT');d.energy=power;d.color=color
 o=obj('lamp',d,pos)
 if target:
  o.rotation_euler=(Vector(target)-o.location).to_track_quat('-Z','Y').to_euler();d.shape='RECTANGLE';d.size=size;d.size_y=width or size
 else:d.shadow_soft_size=size
 return o
lamp((3,-3.8,6.9),(1,.727,.526),384,2,(0,0,3),3.3)
lamp((-3.314,.23,5.17),(.345,.695,1),531,.57,(0,0,3),3.84)
lamp((-.891,2.597,4.125),(1,.195,.077),189,1.847,(0,0,2.4))
lamp((.273,-4.823,3.45),(.58,.728,1),72,.411,(0,0,2.6),2.8)
lamp((0,4,4.66),(.114,.351,.595),256,3,(0,8,4))
for s in [-1,1]:
 lamp((s*3.25,1.2,1.44),(1,.322,.065),39,.52)
 lamp((s*3.37,-2,.947),(1,.314,.054),14,.33)
ruby=lamp((0,.52,1.168),(1,.002,.007),29,.27)
lamp((-.17,.281,2.88),(1,.011,.016),4,.12)
for s in [-1,1]:
 lamp((s*1.17,-.32,.217),(1,.002,.003),9,.198)
 lamp((s*.67,-.88,.167),(1,.002,.003),3,.164)
# airy flecks, dim blue above the altar
lamp((0,3,2.8),(.125,.414,.651),398,1.5,(0,7,3),2.5)
lamp((1.1,.94,2.49),(.794,.89,1),28,.172,(0,0,2.3),1.71)
lamp((-.88,1.413,1.59),(.356,.698,1),32,.126,(0,0,1.5),1.16)
motes=[]
for j in range(135):
 x=random.uniform(-6.8,6.8);y=random.uniform(-2.94,5.4);z=random.uniform(.2,6.41)
 if abs(x)<1.341:continue
 r=random.uniform(.003,.013)
 o=ball((x,y,z),(r,)*3,fire if j%6==0 else light,n=8)
 motes.append((o,x,z,random.random()))
# counter rim
lamp((-.5,1.75,4.326),(1,.091,.03),128,.33,(0,0,4.311),1.337)
cam=obj('dolly',b.data.cameras.new('55mm'),(0,-11,5.34));S.camera=cam;cam.data.lens=36;cam.data.dof.use_dof=True;cam.data.dof.aperture_fstop=.167;cam.data.dof.focus_distance=11.28
# liquid
N=112;M=60
water=lat([(0,1.032),(.49,1.032),(.818,1.11),(1.03,1.243),(1.191,1.399),(1.266,1.543)]+[(1.263*(1-j/M),1.678) for j in range(M+1)],red,n=N)
for v in water.data.vertices:
 k=flare(v.co.z);v.co.x*=k;v.co.y*=k
drops=mat('living blood',(.416,.001,.004),.041,.079,.46,0,.148,1.374)
drop=lat([(0,0)]*25,drops,n=36)
crown=lat([(0,0)]*9,drops,n=72)
spray=[(ball((0,0,0),(.01,)*3,drops,n=14),random.uniform(.33,1.11),random.uniform(.546,1.237),random.uniform(.023,.055),random.random()) for j in range(27)]
def update(f):
 t=(f-24)%48
 for o,x,z,k in motes:
  o.location.z=z+f*.003*(1+k);o.location.x=x+.17*sin(f*.014+k*9)
 base=(f-72)/144*.442
 a=base+pi/4*(f-1)/143
 cam.location=(11*sin(a),-11*cos(a),5.431-.59*base)
 cam.rotation_euler=(Vector((0,0,2.819))-cam.location).to_track_quat('-Z','Y').to_euler()
 pulse=exp(-((t-29)/3.6)**2)+.674*exp(-((t-37)/2.9)**2)+.417*exp(-((t-11)/3.1)**2)
 intensity.default_value=.465+.424*exp(-((t-6)/4.75)**2)+.156*pulse
 h.scale=(1-.175*pulse,1-.161*pulse,1-.09*pulse);h.location.z=3.31+.132*pulse+.021*sin(t*tau/48);h.rotation_euler.y=.033*sin(t*tau/48)+.052*pulse
 atria.scale=(.351,.364,.278*(1-.222*exp(-((t-26)/3)**2)))
 ventricle.scale=(.385*(1-.237*exp(-((t-35)/2.3)**2)),.392,.299)
 ruby.data.energy=2.23+1.498*pulse
 age=t if t<26 else t-48
 fall=max(0,min(1,(age+13)/13))
 growth=min(1,((t-2)%48)/28)
 high=h.location.z if t>2 else 3.31
 if age>=-13 and age<=2:
  z=3.123-1.564*fall**2-.152*max(0,age)
  height=.126+.111*exp(-fall*7)+.028*sin(12*fall)+.032*fall
  radius=.109*sqrt(.13/height)
  skew=.49*(1-fall)
 else:
  height=.019+.208*growth**2;radius=.013+.088*growth;z=high-height*.645;skew=.41
 vert=[]
 for j in range(25):
  v=-cos(pi*j/24);r=radius*sqrt(max(0,1-v*v))*(1-skew*v)
  vert.extend([polar(r,i*tau/36,z+v*height) for i in range(36)])
 drop.data.vertices.foreach_set('co',[c for p in vert for c in p]);drop.data.update()
 vert=[]
 for j in range(M+1):
  r=1.3*(1-j/M);z=1.559+.041*exp(-j*.74)
  q=r-.092*t
  z+=.117*sin(15*q-.62)*exp(-q*q*3.4-.057*t)+.078*sin(17*(3.2838-r-.09*t))*exp(-3*(3.2838-r-.09*t)**2-.036*t)+.031*sin(17*(r+3.2838-.09*t))*exp(-3*(r+3.2838-.09*t)**2-.018*t)
  z+=.732*exp(-((t-8)/2.75)**2-65*r*r)-.102*exp(-t*.83-21*r*r)
  vert.extend([polar(r,i*tau/N,z) for i in range(N)])
 water.data.vertices.foreach_set('co',[c for p in ([tuple(v.co) for v in water.data.vertices[:6*N]]+vert) for c in p]);water.data.update()
 vert=[];amp=.368*sin(pi*min(t/12,1))**.81
 for j in range(9):
  u=sin(pi*j/8)
  for i in range(72):
   w=i*tau/72;z=1.394+u*(amp*(1+.317*cos(9*w+t*.063)+.236*cos(5*w)+.081*sin(19*w))+.124)
   r=.074+.043*min(t,13)+(.126+.049*sin(7*w))*u*u+.044*cos(pi*j/8)
   vert.append(polar(r,w,z))
 crown.data.vertices.foreach_set('co',[c for p in vert for c in p]);crown.data.update()
 for j,(o,d,y,r,s) in enumerate(spray):
  u=(t-1-s*3)/(12+7*s);o.hide_render=not 0<u<1
  o.location=polar(.179+u*d,j*2.399,1.533+4*y*u*(1-u));o.scale=(r*.81,r*.81,r*(1+abs(u-.5)*1.9));o.rotation_euler.y=(j%5-2)*u
args=sys.argv[sys.argv.index('--')+1:]
for f in map(int,args):
 update(f);R.filepath=os.path.join(D,'C%03d.png'%f);b.ops.render.render(write_still=True)
 print('FRAME',f,round(time.time()-start,2),flush=True)








