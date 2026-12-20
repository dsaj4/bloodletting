"""Broken mast. A chipped beard, a drop-shaped heart, and three capillary fullers."""
def damask():
    node,ramp,out=shader('Pattern-welded iron')
    coord=node('TexCoord',(-6,0)).outputs['Object']
    wave=node('TexWave',(-4,1),Vector=coord,Scale=6.3,Distortion=11,Detail=5,Detail_Scale=1.8)
    wave.bands_direction='Y'
    col=ramp((-3,1),wave.outputs[0],[(.1,'38383d'),(.39,'56565a'),(.62,'706d6c'),(.91,'44464a')])
    grain=node('TexNoise',(-4,-2),Vector=coord,Scale=47,Detail=7,Roughness=.7)
    pitting=ramp((-2,-1),grain.outputs[0],[(.28,.8),(.55,.34),(.75,.21)])
    n=node('Bump',(-2,-2),Height=wave.outputs[0],Strength=.075,Distance=.009)
    p=node('Bump',(0,-1),Normal=n.outputs[0],Height=grain.outputs[0],Strength=.32,Distance=.024)
    bs=node('BsdfPrincipled',(2,1),Base_Color=col,Metallic=.82,Roughness=pitting,Normal=p.outputs[0])
    return out(bs.outputs[0])

def build(fill):
    section('01 | Forged blade')
    level={0:-3,.5:.135,1:1.21}[fill]
    # cross sections from the cutting toe to the upswept beard. The final strip is a separate honed metal.
    blade=[(-2.457,.591,.588,.002),(-2.41,.543,.122,.066),(-2.339,.473,-.154,.081),
           (-2.297,.443,-.29,.085),(-2.248,.408,-.425,.094),(-2.217,.402,-.357,.097),
           (-2.20,.391,-.496,.102),(-2.144,.372,-.596,.12),(-2.02,.33,-.787,.153),
           (-1.83,.313,-.962,.17),(-1.56,.288,-1.091,.176),(-1.307,.263,-1.159,.18),
           (-1.201,.211,-1.171,.18),(-1.164,.134,-1.139,.178),(-1.13,.039,-1.175,.175),
           (-.993,-.175,-1.166,.169),(-.891,-.329,-1.159,.16),(-.779,-.439,-1.141,.146),
           (-.596,-.493,-1.078,.124),(-.457,-.459,-1.009,.112),(-.334,-.37,-.951,.099),
           (-.24,-.33,-.894,.086),(-.177,-.27,-.828,.075),(-.161,-.25,-.75,.069),
           (-.126,-.229,-.779,.065),(-.06,-.209,-.672,.057),(.01,-.18,-.523,.044),
           (.043,-.16,-.348,.029),(.049,-.153,-.23,.016),(.052,-.147,-.148,.002)]
    def layer(x,top,bot,d):
        w=min(.154,(top-bot)*.255)
        return [(x,y,z) for y,z in [(top,.54*d),(top-.29*w,d),(bot+w*1.29,d),
            (bot+w,.79*d),(bot,.009),(bot,-.009),(bot+w,-.79*d),(bot+w*1.29,-d),
            (top-.29*w,-d),(top,-.54*d)]]
    bevel=loft('Pattern welded head',[layer(*row) for row in blade],damask(),smooth=False)
    bevel.data.materials.append(edge)
    bevel.data.materials.append(steel)
    for k,poly in enumerate(bevel.data.polygons):
        if k>=10*(len(blade)-1):continue
        poly.material_index=1 if k%10 in [3,4,5] else 2 if k%10 in [0,2,6,8,9] else 0
    # A narrow inlaid border follows the lower arc. Keep scratches in groups.
    for s in [-1,1]:
        tube(bronze,[(x,b+min(.214,(t-b)*.41),s*(d+.003),min(.017,d*.27))
                     for x,t,b,d in blade],n=8)
        for xc in [-2.02,-1.56,-1.13,-.596,-.334]:
            j=next(i for i,v in enumerate(blade) if v[0]==xc)
            x,t,b,d=blade[j]
            for k in range(6):
                xx=x+rng.uniform(-.045,.045)
                h=rng.uniform(.066,.253)
                tube(iron if k%2 else edge,[(xx,b+.02,s*.024,.001),
                     (xx+.035,b+.136,s*d*.80,.0035),(xx+.044,b+h,s*d*1.02,.0003)],n=5)
    section('02 | Mast ferrule and hook')
    plate(iron,[(-2.304,.683),(-2.089,.592),(-1.909,.604),(-1.691,.733),(-1.374,.777),
           (-1.124,.718),(-.843,.55),(-.478,.471),(-.607,.301),(-.923,.076),(-1.12,-.217),
           (-1.47,-.397),(-1.959,-.181),(-2.108,.039)],-.221,.221,.046,'Forged cheek')
    for s in [-1,1]:
        tube(bronze,[(-2.372,.641,.042*s,.006),(-2.098,.52,.186*s,.079),
                     (-1.806,.574,.201*s,.063),(-1.256,.625,.187*s,.091),(-.856,.423,.149*s,.087),
                     (-.312,.578,.076*s,.008)],n=14,steps=6)
        tube(gold,[(-2.229,.6,.17*s,.006),(-1.956,.498,.247*s,.021),(-1.58,.602,.259*s,.014),
                   (-1.266,.533,.232*s,.023),(-.796,.377,.23*s,.003)],steps=5)
        for x,y in [(-1.976,.238),(-.998,.293),(-1.8,-.147)]:
            pin(x,y,.23*s,.059)
    for i in range(5):
        x=-1.975+i*.22
        h=.583+.063*sin(i*.8)
        tube(horn,[(x,h,0,.144),(x-.037,h+.164,0,.086),(x+.071,h+.263+.053*(i%2),0,.003)],n=16,steps=6)
    # Intake set into the broken crown of the axe.
    for x,y in [(-1.498,.764),(.917,.25)]:
        lathe('Socket',iron,[(0,.114),(.158,.098),(.179,.138),(.245,.142)],(x,y,0),n=12)
        for j in [.118,.182,.239]:
            ring(gold if j!=.182 else bronze,(x,y+j,0),.115 if j<.16 else .139,.017)
        ball(dark,(x,y+.247,0),(.107,.018,.107))
    section('03 | Drop and branching fullers')
    # Different depths let the channels descend seamlessly onto the taper of the head.
    branches=[
      [(-1.546,.12,.288,.111),(-1.823,-.156,.248,.094),(-1.947,-.311,.18,.069),(-2.045,-.34,.17,.016)],
      [(-1.488,-.04,.28,.142),(-1.481,-.342,.212,.113),(-1.424,-.609,.186,.096),(-1.286,-.854,.187,.017)],
      [(-1.436,.06,.274,.123),(-1.227,-.207,.245,.11),(-1.059,-.439,.183,.08),
       (-.807,-.711,.155,.069),(-.537,-.757,.129,.008)]]
    for line in branches:
        path=catmull(line,9)
        tube(dark,[(x,y,z-.06,r+.02) for x,y,z,r in path],n=16)
        path=[V((x,y,z+.045,r)) for x,y,z,r in path]
        for s in [-1,1]:
            strand=[]
            for i,(x,y,z,r) in enumerate(path):
                u=(path[min(i+1,len(path)-1)]-path[max(i-1,0)]).to_2d().normalized()
                strand.append((x+s*u.y*(r+.009),y-s*u.x*(r+.009),z,.011+r*.066))
            tube(bronze if s<0 else gold,strand,n=8)
        vein(path,level,'Blood fuller')
    for x,y,r in [(-1.813,-.566,.034),(-1.759,-.637,.022),(-1.69,-.68,.014),(-1.149,-.707,.029),
                  (-1.064,-.775,.02),(-.968,-.81,.015)]:
        ball(gold,(x,y,.174),r,16)
    for x,y in [(-1.81,-.498),(-1.217,-.598)]:
        tube(bronze,[(x,y,.167,.042),(x+.028,y+.147,.169,.022),(x+.105,y+.206,.169,.002)],steps=6)
    for m,z,w in [(bronze,.26,.118),(iron,.33,.076),(gold,.398,.026)]:
        ring(m,(-1.493,.135,z),.348,w,(0,0,1),76)
    for i in range(16):
        a=tau*i/16
        x,y=-1.493+.355*cos(a),.135+.355*sin(a)
        if i%2:
            ball(gold,(x,y,.407),.03,16)
        else:
            ball(bronze,(x,y,.372),(.055,.055,.067),16)
    ball(dark,(-1.493,.135,.314),(.316,.329,.118),48)
    lens=ball(glass,(-1.493,.135,.426),(.301,.333,.173),72,'Heart lens')
    charge(lens,level,(.934,.958,.96))
    for i in range(4):
        t=i*pi/2+.785
        tube(bronze,[(-1.493+r*cos(t),.135+r*sin(t),z,w) for r,z,w in
             [(.425,.271,.035),(.338,.437,.061),(.256,.518,.045),(.224,.55,.004)]],n=12,steps=6)
    ring(bronze,(-1.493,.135,-.24),.352,.098,(0,0,1))
    for i in range(12):
        t=i*pi/6
        tube(gold,[(-1.493+.071*cos(t),.135+.071*sin(t),-.28,.047),
                 (-1.493+.341*cos(t),.135+.341*sin(t),-.304,.006)])
    ball(iron,(-1.493,.135,-.286),(.15,.15,.11))
    section('04 | Feed tube, bands and leather winding')
    a=(1,0,0)
    lathe('Split oak haft',oak,[(-1.166,.152),(-.789,.216),(-.321,.148),(.74,.144),
            (1.151,.201),(1.787,.148),(2.129,.184),(2.375,.142)],(0,.145,0),a)
    for s in [-1,1]:
        feed=[(-1.224,.123,.249*s,.082),(-.942,.174,.206*s,.086),
              (-.657,.154,.155*s,.102),(.383,.15,.13*s,.095),(.976,.152,.133*s,.082)]
        conduit=catmull(feed,10)
        vein(conduit,level,'Mast reservoir')
        for t in (-1,1):
            tube(bronze,[(x,y+t*.097,z,.028) for x,y,z,r in conduit])
    for x,r,w in [(-.696,.256,.177),(-.437,.213,.078),(.692,.18,.065),(.913,.224,.164),(2.117,.218,.142)]:
        lathe('Forged collar',iron,[(-w*.67,r-.011),(-w*.5,r+.043),(0,r+.015),
                             (w*.5,r+.043),(w*.67,r-.01)],(x,.145,0),a,24)
        for sign in [-1,1]:
            ring(gold,(x+sign*.5*w,.145,0),r+.034,.016,a)
        for j in range(8):
            t=j*tau/8
            ball(bronze,(x,.145+(r+.014)*cos(t),(r+.014)*sin(t)),.032,14)
    for i in range(9):
        x=1+i*.115
        r=.216-.028*sin(i*pi/9)
        lathe('Leather',leather,[(-.081,r-.031),(-.044,r+.009),(.005,r+.014),(.079,r)],(x,.145,0),a)
        for j in range(2):
            tube(iron if j==0 else cord,[(x+.115*t+.019*j,.145+(r+.011)*cos(tau*t),(r+.011)*sin(tau*t))
                     for t in (k/32 for k in range(33))],.018 if j==0 else .009,n=8)
    lathe('Counterweight',bronze,[(2.163,.168),(2.262,.224),(2.355,.222),(2.477,.128),(2.498,.052)],(0,.145,0),a,10)
    for i in range(8):
        t=tau*i/8
        tube(gold,[(x,.145+r*cos(t),r*sin(t),w) for x,r,w in [(2.181,.176,.022),(2.318,.213,.041),(2.454,.147,.004)]],steps=4)
    ring(bronze,(2.517,.135,0),.096,.025,(0,0,1))
    # Three hanging loops are wound around the grip.
    for i in range(3):
        tube(leather if i<2 else cord,[(2.488,.085,.014*i,.024),(2.404,-.231,-.12+i*.088,.02),
             (2.166,-.336-.07*i,-.07+i*.132,.027),(1.912,-.221-.06*i,.13+i*.032,.024),
             (1.824+i*.053,.128,.19,.016)],n=10,steps=7)
    return -17,11,5.55,(.039,-.016,0)
