"""Whale-oil lamp. The ribs follow the pear-shaped glass without hiding its centre."""
def build(fill):
    section('01 | Blown blood chamber')
    profile=[(-1.15,.22),(-1.07,.41),(-.98,.497),(-.83,.556),(-.57,.58),
             (-.27,.564),(.05,.524),(.45,.459),(.68,.45),(.84,.43),(1,.29)]
    shell=lathe('Hand-blown reservoir',glass,profile,n=96)
    level={0:-1.5,.5:.04,1:.83}[fill]
    charge(shell,level,(.955,.98,.955))
    if fill:
        r=.5 if fill==.5 else .411
        ring(lip,(0,level,0),r,.012,n=96)
        for i in range(21):
            a=rng.uniform(0,tau)
            radius=rng.uniform(.004,.028)
            ball(glass,((r-radius)*cos(a),level+.45*radius,(r-radius)*sin(a)),radius,12,'Bead')
    section('02 | Fluted crown and pierced wick collar')
    lathe('Crown',iron,[(.746,.386),(.813,.48),(.897,.53),(.94,.511),(1.04,.56),(1.1,.57),
                         (1.16,.535),(1.22,.44),(1.32,.295),(1.43,.212),(1.49,.207)],n=96,flute=.025)
    lathe('Chimney',bronze,[(1.38,.197),(1.54,.186),(1.61,.109),(1.73,.11),(1.75,.14),(1.81,.135)])
    lathe('Wick',dark,[(1.8,.09),(1.835,.08)])
    for y,r,w,m in [(.75,.42,.024,gold),(.84,.49,.029,bronze),(.927,.519,.022,gold),
                    (1.04,.552,.019,gold),(1.1,.57,.035,bronze),(1.13,.55,.017,gold),
                    (1.424,.217,.019,gold),(1.5,.196,.026,iron),(1.735,.129,.018,gold),(1.804,.125,.016,gold)]:
        ring(m,(0,y,0),r,w)
    for i in range(12):
        a=tau*(i+.5)/12
        def p(r,y,w):return (r*cos(a),y,r*sin(a),w)
        tube(bronze,[p(.205,1.446,.016),p(.327,1.314,.045),p(.514,1.198,.042),p(.56,1.125,.024)],n=12,steps=6)
        tube(gold,[p(.233,1.445,.006),p(.36,1.327,.012),p(.54,1.215,.009),p(.58,1.125,.008)],steps=5)
        ball(gold,p(.543,.98,0)[:3],.033,16)
    for i in range(24):
        a=tau*i/24
        tube(iron,[(.193*cos(a),1.49,.193*sin(a)),(.143*cos(a),1.58,.143*sin(a))],.013)
    section('03 | Filigree, feet and cage')
    lathe('Foot',bronze,[(-1.42,.11),(-1.32,.216),(-1.22,.435),(-1.13,.545),(-1.07,.56),(-.991,.532),(-.94,.509)],n=96,flute=.034)
    for y,r,w,m in [(-1.335,.216,.034,gold),(-1.25,.388,.024,iron),(-1.147,.538,.021,gold),
                    (-1.099,.56,.032,iron),(-1.029,.55,.021,gold),(-.96,.53,.022,bronze)]:
        ring(m,(0,y,0),r,w)
    for i in range(10):
        a=tau*i/10
        def thorn(r,y,w,t=0):return (r*cos(a+t),y,r*sin(a+t),w)
        tube(bronze,[thorn(.435,-1.19,.04),thorn(.545,-.99,.096),thorn(.584,-.76,.044),thorn(.59,-.58,.002)],n=12,steps=6)
        tube(gold,[thorn(.61,-1,.021),thorn(.623,-.86,.017),thorn(.595,-.61,.002)],steps=5)
        ball(gold,thorn(.584,-1.09,0)[:3],.027,14)
    for s in (-1,1):
        for t in (-1,1):
            def rib(r,y,w,a=.87):return (s*r*cos(a),y,t*r*sin(a),w)
            tube(iron,[rib(.51,.93,.064),rib(.513,.64,.033),rib(.571,.09,.034),rib(.63,-.59,.036),rib(.571,-.966,.055)],n=12,steps=7)
            tube(gold,[rib(.556,.93,.013),rib(.544,.64,.014),rib(.606,.09,.011),rib(.664,-.59,.012),rib(.61,-.968,.02)],steps=7)
            for y,r in [(.76,.498),(-.75,.62)]:
                ball(bronze,rib(r,y,0)[:3],(.08,.092,.075),20)
        # Ivory arches and their articulated hinges.
        def arm(x,y,w,z=0):return (s*x,y,z,w)
        tube(horn,[arm(.413,1.05,.105),arm(.716,.89,.112),arm(.857,.57,.088),arm(.879,.12,.064),
                   arm(.847,-.53,.075),arm(.722,-.898,.119),arm(.47,-1.15,.137)],n=22,steps=8)
        for y,x,sign in [(.869,.72,1),(-.897,.72,-1)]:
            ring(bronze,(s*x,y,0),.136,.038,(0,0,1),36)
            ball(iron,(s*x,y,0),(.142,.153,.14))
            pin(s*x,y,.117,.081)
            for i in range(3):
                ring(gold if i!=1 else iron,(s*(x+.087+.02*i),y-sign*(.138+.047*i),0),.102-i*.005,.02,(-.42*s*sign,1,0),32)
    # A central, spear-like lamprey clasp. Keep the meniscus entirely exposed.
    for b in (-1,1):
        def tracery(m,pts):tube(m,[(x,y,z*b,r) for x,y,z,r in pts],steps=7)
        plate(bronze,[(-.162,.923),(0,1.103),(.162,.923),(.086,.77),(0,.522),(-.086,.77)],.433*b,.577*b,.025)
        for s in [-1,1]:
            tracery(gold,[(0,1.092,.607,.014),(.146*s,.923,.592,.021),(.075*s,.767,.563,.017),(0,.546,.555,.004)])
            tracery(bronze,[(.09*s,.85,.553,.045),(.187*s,.778,.492,.036),(.273*s,.848,.397,.026),(.302*s,.725,.37,.016),(.225*s,.619,.419,.002)])
            tracery(gold,[(.029*s,.777,.582,.012),(.117*s,.691,.522,.019),(.112*s,.585,.493,.002)])
        ball(enamel,(0,.902,b*.589),(.086,.12,.045),32)
        ball(gold,(0,.717,b*.551),.033)
        ring(iron,(0,-1.066,.552*b),.149,.035,(0,0,1))
        ball(gold,(0,-1.066,.573*b),(.12,.12,.066),24)
        ring(bronze,(0,-1.066,.627*b),.079,.013,(0,0,1))
        ball(eye,(0,-1.066,.631*b),(.062,.062,.032),20)
    section('04 | Jaw and lower hook')
    tube(bronze,[(0,-1.32,0,.142),(0,-1.546,0,.123),(.152,-1.73,0,.131),(.426,-1.746,0,.115),(.683,-1.595,0,.083),(.836,-1.359,0,.004)],n=20,steps=8)
    tube(horn,[(.026,-1.448,.069,.069),(.162,-1.681,.081,.088),(.392,-1.686,.089,.07),(.67,-1.557,.057,.046),(.835,-1.352,0,.004)],n=20,steps=7)
    for i in range(4):
        x=.258+i*.115
        y=-1.652+i*i*.012
        tube(horn,[(x,y,0,.046),(x+.03,y+.093,0,.029),(x+.02,y+.157-i*.014,0,.001)],steps=4)
    for i in range(3):
        ring(iron if i==1 else gold,(0,-1.394-i*.038,0),.152,.018)
    section('05 | Sounding chain and graduation marks')
    for i in range(22):
        # The slack chain passes in front of the left grip, then under the lamp.
        t=i/21
        x=-.87+t*.8-.123*sin(pi*t)
        y=-.54-t*.85-.349*sin(pi*t)
        z=.11+.134*sin(t*pi)
        if i:
            axis=V((x,y,z))-prev
            side=V((-axis.y,axis.x,0)).normalized()
            cross=V((0,0,1))
            a=.12 if i%2 else 1.27
            points=[prev+axis*.5+axis.normalized()*.07*cos(q)+
                    (cos(a)*side+sin(a)*cross)*.038*sin(q) for q in (tau*j/18 for j in range(19))]
            tube(gold if i%4==1 else bronze,points,.012,8)
        prev=V((x,y,z))
    for i in range(11):
        h=.54-i*.097
        radius=.46+(.54-h)*.13
        tick=[(radius*cos(a),h,radius*sin(a)) for a in (2.223-j*.024 for j in range(9 if i%5==0 else 5))]
        tube(gold,tick,.007)
    for s in [-1,1]:
        for i in range(3):
            h=.45-i*.046
            tube(dark,[(s*.781,h+.033,.035),(s*.845,h,.085),(s*.927,h-.056,.045)],.006,6,4)
        for y,m in [(.5,bronze),(.456,gold),(-.41,gold),(-.45,bronze)]:
            ring(m,(.864*s,y,0),.084,.015)
    for i in range(36):
        a=tau*i/36
        points=[(.565*cos(a+t),1.057+.024*sin(36*t),.565*sin(a+t)) for t in [0,.044,.087,.13,.175]]
        tube(gold,points,.01,6)
    return 14,8,4.08,(0,0,0)
