"""Hermit reliquary. Crazed porcelain, bronze hinge sockets, a hollow sutural spiral."""
def build(fill):
    section('01 | Porcelain whorls')
    x0,y0,z0=.054,.343,-.305
    level={0:-3,.5:.275,1:1.312}[fill]
    def shell(a,r,offset=0):
        return V((x0+r*cos(a),y0+r*sin(a),z0+.807*sqrt(max(.001,1-r*r))+offset))
    ball(china,(x0,y0,z0),(1,1,.811),112,'Carapace')
    # Inlaid riblets radiate from the apex like the sutures of a nautilus.
    for i in range(44):
        a=tau*i/44
        pts=[(*shell(a+.16*sin(pi*t),.69+.308*t,.002),.006+.018*sin(pi*t)) for t in [j/16 for j in range(17)]]
        tube(china,pts,n=10)
        if i%4==1:
            tube(bronze,[(*shell(a+.07+.166*sin(pi*t),.793+.205*t,.003),.003+.006*t) for t in (j/16 for j in range(17))])
        if i%4==0:
            ball(gold,shell(a,.974,.032),.038,16)
    for r,w,m in [(.996,.027,bronze),(.972,.017,gold),(.886,.022,bronze)]:
        ring(m,(x0,y0,z0-.803*sqrt(1-r*r)),r,w,(0,0,1),96)
    for i in range(16):
        a=(i+.1)*tau/16
        ca,sa=cos(a),sin(a)
        def p(r,z,w):return (x0+r*ca,y0+r*sa,z0+z,w)
        tube(china,[p(.214,-.765,.022),p(.542,-.665,.051),p(.852,-.415,.082),
                    p(.981,-.134,.098),p(.982,.01,.05)],steps=7,n=14)
        if i<8:
            tube(horn,[p(.93,-.2,.089),p(1.02,-.235,.068),p(1.106,-.329,.004)],steps=5,n=12)
    lathe('Drain plug',bronze,[(-.044,.219),(.019,.207),(.097,.18)],(x0,y0,z0-.8),(0,0,-1),16)
    ring(gold,(x0,y0,z0-.876),.18,.024,(0,0,1))
    section('02 | Spiral reservoir')
    spiral=[]
    def whorl(t,lateral=0,offset=0):
        a=-1.31+(t-1)*tau*1.64
        r=.058+.791*t+lateral
        return shell(a,r,.076+offset)
    for i in range(221):
        t=i/220
        spiral.append((*whorl(t),.047+.088*t))
    tube(iron,[(x,y,z-.073,r+.034) for x,y,z,r in spiral],n=24)
    vein(spiral,level,'Spiral | glass',28)
    for side in [-1,1]:
        tube(gold if side<0 else bronze,[(*whorl(t,side*(.054+.087*t),.001),.012+.015*t)
             for t in [i/200 for i in range(201)]],n=10)
    for t in [.32,.61,.783,.94]:
        ring(gold,whorl(t),.049+.088*t,.014,whorl(t+.01)-whorl(t-.01),28)
    ball(bronze,whorl(.009),.089,24)
    ball(enamel,whorl(.009,0,.055),.049,20)
    # One curling pipe joins the lower end to the intake behind the eyes.
    tube(bronze,[(*whorl(1),.145),(.31,-.54,.221,.152),(.176,-.652,.374,.137),
                 (0,-.801,.468,.108)],steps=7,n=22)
    lathe('Funnel',bronze,[(1.211,.169),(1.362,.141),(1.411,.112),(1.483,.155),(1.531,.151)],(.012,0,-.31))
    for h in [1.364,1.485,1.527]:
        ring(gold,(.012,h,-.31),.146,.014)
    ball(dark,(.012,1.53,-.31),(.115,.012,.115))
    section('03 | Thorax and lantern eyes')
    ball(iron,(0,-.59,.174),(.737,.42,.61),48,'Cephalothorax')
    ball(bronze,(0,-.727,.416),(.566,.422,.471),40)
    for i in range(4):
        y=-1.109+i*.106
        ball(enamel,(0,y,.728),(.22+.037*i,.115,.12),28)
        tube(gold,[(-.21-i*.037,y,.748,.014),(0,y-.078,.846,.016),(.21+i*.037,y,.748,.014)],steps=8)
    for s in (-1,1):
        def q(x,y,z,r):return (x*s,y,z,r)
        tube(bronze,[q(.366,-.621,.396,.14),q(.422,-.431,.61,.092),q(.471,-.311,.718,.074)],steps=5,n=18)
        ball(iron,(.473*s,-.306,.738),.175)
        ring(gold,(.476*s,-.28,.808),.141,.022,(s*.2,.24,1))
        ball(eye,(.483*s,-.26,.845),.135,40)
        for i in range(2):
            tube(horn,[q(.08+i*.093,-.658,.787,.065),q(.11+i*.104,-.749,.90,.049),
                      q(.066+i*.071,-.956+i*.054,.95,.002)],n=12,steps=6)
        tube(bronze,[q(.235,-.648,.715,.035),q(.543,-.512,.97,.028),q(.853,-.242,1.038,.018),
                   q(1.102,.275,.965,.002)],steps=9)
    section('04 | Walking legs')
    for s in [-1,1]:
        def q(x,y,z,r):return (x*s,y,z,r)
        for i in range(3):
            z=-.453+.51*i
            x=1.314-.195*i
            y=-.599-.245*i
            a=q(.472,-.62,z,.143)
            b=q(x,y,z+.15,.111)
            c=q(x-.072,y-.447,z+.424,.091)
            d=q(x-.215,y-.921+.13*i,z+.645,.003)
            tube(steel,[a,q(x-.297,y+.083,z+.084,.114),b],steps=5,n=12)
            ball(bronze,b[:3],.143)
            tube(enamel,[b,q(x+.035,y-.191,z+.275,.142),c],steps=5,n=12)
            ball(gold,c[:3],.095)
            tube(china,[c,q(x-.072,y-.582,z+.501,.086),d],steps=5,n=14)
            tube(iron,[q(x-.121,y-.736+.084*i,z+.563,.056),d],n=12)
            pin(b[0],b[1],b[2]+.117,.08)
    section('05 | Articulated chelae')
    for s in (-1,1):
        # Offset the two chelae in height and space. Each lower finger bites against a fixed hook.
        def q(x,y,z,r):
            return (s*x,y+(.108 if s==1 else -.027),z+.07*s,r*(1 if s==1 else 1.08))
        tube(iron,[q(.455,-.754,.41,.137),q(.87,-.684,.828,.148),q(1.19,-.504,.847,.145)],steps=6,n=16)
        ball(bronze,q(1.011,-.604,.857,0)[:3],.193)
        pin(*q(1.011,-.61,1.004,.10))
        tube(enamel,[q(1.066,-.568,.856,.156),q(1.354,-.231,.905,.252),
                     q(1.56,-.139,.819,.127)],steps=6,n=24)
        ring(gold,q(1.279,-.322,.845,0)[:3],.237,.031,(s*.62,.7,0))
        tube(china,[q(1.296,-.39,.874,.204),q(1.542,-.247,.925,.297),
                    q(1.743,.045,.937,.223),q(1.838,.427,.83,.13),q(1.747,.71,.727,.017)],steps=9,n=32,flat=.79)
        tube(iron,[q(1.836,.429,.833,.129),q(1.816,.596,.779,.083),q(1.714,.768,.702,.002)],steps=6,n=18)
        tube(china,[q(1.484,-.21,1.004,.186),q(1.385,.027,1.071,.147),q(1.365,.264,1.014,.101),
                    q(1.46,.461,.913,.006)],n=22,steps=7)
        tube(iron,[q(1.373,.232,1.034,.101),q(1.398,.369,.982,.062),q(1.475,.491,.896,.002)],n=16,steps=5)
        for i in range(3):
            tube(horn,[q(1.604+.052*i,.103+i*.099,.926,.054),q(1.494+.069*i,.154+i*.115,.926,.002)],n=12)
            tube(china,[q(1.76+i*.075,-.218+i*.164,.89,.087),q(1.911+i*.065,-.124+i*.17,.775,.002)],n=12)
        pin(*q(1.516,-.201,1.169,.097))
        tube(bronze,[q(1.498,-.327,1.131,.025),q(1.698,-.145,1.096,.035),
                  q(1.8,.114,1.074,.023),q(1.854,.403,.932,.003)],steps=7)
    return -16,8,4.78,(0,.018,.19)
