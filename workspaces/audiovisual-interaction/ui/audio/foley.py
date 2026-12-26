"""Material studies for the altar, from individual resonances to whole gestures."""
import sys
import numpy as np

from studio import (F, TAU, Mix, air, band, bell, clock, drift, ease, export, gate,
                    hz, rng, seed, sweep, tap)
from score import bronze, string


# Relative frequency, amplitude, decay. No recordings, no random audio at runtime.
MATERIALS = {
    'oak': [(1,1,.056),(1.67,.71,.044),(2.89,.39,.038),(4.42,.32,.023),
            (6.76,.2,.023),(8.74,.13,.017),(12.48,.12,.011)],
    'bone': [(1,.7,.046),(1.48,1,.038),(2.29,.52,.031),(2.86,.27,.052),
             (3.71,.22,.017),(4.76,.14,.023),(6.11,.13,.017)],
    'jar': [(1,.63,.27),(1.02,.37,.14),(1.893,.44,.25),(2.43,.28,.34),
            (3.659,.22,.18),(4.59,.13,.13),(5.73,.12,.078),(8.94,.062,.053)],
    'glass': [(1,.78,.345),(1.004,.27,.39),(1.77,.22,.239),(2.58,.132,.186),
              (3.55,.12,.11),(4.81,.069,.081),(5.31,.054,.04)],
    'tin': [(1,.67,.112),(1.39,.45,.145),(1.76,.63,.095),(2.613,.24,.073),
            (3.89,.32,.064),(4.13,.153,.119),(4.72,.2,.046),(6.33,.19,.047)],
    'steel': [(1,.44,.24),(1.62,.62,.32),(2.104,.51,.121),(2.53,.383,.191),
              (3.14,.21,.27),(4.125,.24,.089),(5.48,.159,.097),(7.89,.125,.064)],
}


def rub(d, lo, hi, up=.015, tail=.09, grain=25, spike=0):
    """Noise with independently moving grain and smooth attack."""
    t = clock(d)
    body = .67 + drift(t, grain)*.29 + drift(t, grain*3.26)*.12
    body *= gate(t, min(d*.76,up), min(d*.78,tail))
    if spike:
        body *= np.exp(-t / spike)
    return body * air(t,lo,hi)


def flick(d, f0, f1, loudness=.72, reverse=False):
    """An air displacement moving between two different resonating cavities."""
    t = clock(d)
    u = t / d
    y = air(t, f0*.54, f0) * (1-u) ** 1.26 + air(t, f1*.54, f1) * u
    y += .31 * air(t, f0*.15, f0*.54)
    y *= np.sin(np.pi*u)**1.87 * (.84 + drift(t,46)*.1)
    if reverse:
        y = y[::-1]
    return y * loudness


def bubble(freq, length, size=1.62):
    t = clock(length)
    k = rng.uniform(.18,.35)*length
    phase = sweep(t, freq, freq*size, .61*k)
    y = (np.sin(phase) + .26*np.sin(phase*2.043+.47) + .19*air(t,180,3600))
    return y * np.exp(-t / k) * gate(t,.00098,length*.17)


class Scene(Mix):
    def __init__(self,d,room=1.41,loop=False):
        super().__init__(d,room,loop)

    def hit(self, at, material, f, amp=1, p=0, wet=.18, ring=1):
        ring *= {'oak':.62,'bone':.65,'tin':.51,'steel':.78,'jar':.67}.get(material,1)
        modes = [(n*rng.uniform(.986,1.014),a,loss*ring) for n,a,loss in MATERIALS[material]]
        d = max(v[2] for v in modes)*5.8
        note = bell(d,f,modes,.00061,.009 if material in ('oak','bone') else .002)
        self.put(at, note, amp, p, wet)
        # High frequency edge and lower contact patch arrive at slightly different times.
        self.put(at, rub(.054,1130,9600,.0004,.023,112,.008),amp*.79,p,.135)
        if material in ('oak', 'bone', 'jar'):
            self.put(at+.001, rub(.096,136,1170,.00087,.043,188,.018),amp*.83,p,.134)
        if material in ('steel', 'tin'):
            self.put(at+.001, rub(.083,2350,10530,.00066,.032,152,.016),amp*.39,p,.21)

    def links(self, at, count=6, amp=.26, p=0, f=880):
        t = at
        for i in range(count):
            k = rng.choice([1,1.46,1.13,1.826])*rng.uniform(.948,1.041)
            self.hit(t,'tin',f*k,amp*rng.uniform(.41,1)*(.94**i),p+rng.uniform(-.08,.08),.21,.47)
            t += rng.uniform(.009,.046) + i*.0016

    def water(self, at, d, amp=1, p=0, freq=455, density=91, spread=.17):
        t = clock(d)
        form = gate(t,min(.092,d*.31),.37*d)
        wobble = .76 + .28*drift(t,13) + .17*drift(t,43)
        base = (air(t,92,460)*.36 + air(t,521,1930)*.22 + air(t,1750,6240)*.134)
        self.put(at,base*form*wobble,amp*.43,p,.18)
        for _ in range(round(d*density)):
            q = rng.uniform(.0,.96)
            f = min(3170, freq*2**rng.uniform(-1.12,1.93))
            z = rng.uniform(.034,.126)*min(2.0,640/f)
            b = bubble(f,z,rng.uniform(1.21,1.83))
            self.put(at+q*d,b,amp*rng.uniform(.097,.41)*(1-q**2.4),p+rng.uniform(-spread,spread),.162)

    def pulse(self, at, power=1, pitch=1, p=0):
        # Two valve closures have different weights and skin textures.
        t = clock(.264)
        v = sweep(t,118*pitch,52*pitch,.027)
        y = (.75*np.sin(v) + .41*np.sin(1.978*v) + .23*air(t,58,175))
        y += .049*air(t,190,504)
        y *= gate(t,.014,.095)*np.exp(-t/.069)
        self.put(at, y, power, p, .081)
        self.put(at+.014, rub(.122,130,366,.021,.073,52),power*.093,p,.053)

    def grit(self, at, d, amp, p=0, count=17, root=734, kind='bone'):
        for _ in range(count):
            t = rng.uniform(0,d)
            self.hit(at+t,kind,root*rng.uniform(.45,2.16),
                     amp*rng.uniform(.16,1)*(1-.83*t/d),p+rng.uniform(-.15,.15),.11,.19)


def make(name, s, db=-19):
    if len(sys.argv)==1 or name in sys.argv[1:]:
        export(('beds/' if s.loop else 'fx/')+name,s,db,rate=74 if s.loop else 86,
               short=not s.loop)


def resonant_pair(d, f, modes, drift_hz):
    """Two slightly unequal axes of a hanging bell or a blown glass lip."""
    t = clock(d)
    y = np.zeros_like(t)
    for i, (ratio, amplitude, decay) in enumerate(modes):
        phase = TAU * f * ratio * t + i * 1.317
        v = np.sin(phase) + .68*np.sin(phase + TAU*drift_hz*(ratio**.69)*t + .31*i)
        y += amplitude*v*np.exp(-t/decay)
    return y * gate(t,.00079,.085)


def hands():
    seed(101)
    s = Scene(3.38,2.45)
    # Sharp clapper followed by a softer return on the opposite side of the cup.
    s.put(0, bronze(74,3.33), .37, 0, .46)
    rim = resonant_pair(3.13,hz(74),[(1,.24,1.19),(1.187,.15,1.26),(1.988,.53,.72),
        (2.698,.39,.37),(3.017,.17,.58),(4.141,.23,.34),(5.437,.09,.16),
        (6.21,.043,.11),(7.844,.051,.074),(9.029,.059,.047)],1.49)
    s.put(.002,rim,.7,-.096,.53)
    s.put(.191,rim,.244,.13,.47)
    s.hit(.008,'tin',1121,.35,.21)
    s.links(.253,4,.085,-.15)
    make('bell',s,-19)

    s = Scene(1.69)
    s.hit(0,'oak',153,.76)
    s.hit(.087,'steel',386,.24,-.17,.24,.58)
    s.put(.088,rub(.34,70,770,.055,.19,38),.36)
    s.links(.236,6,.2,-.18,629)
    s.put(.18, flick(.56,450,105),.72)
    s.hit(.473,'oak',98,1.05)
    s.put(.48,tap(54,.195,.19),.81,0,.37)
    s.put(.48,bronze(57,1.17),.36,0,.49)
    make('gate',s,-18)

    s = Scene(.612,.64)
    s.put(.001, rub(.144,973,7600,.004,.1,126),.32,-.23,.09)
    s.put(.048,flick(.283,5400,917),.61,.17,.095)
    s.put(.146,rub(.247,480,4205,.078,.154,66),.36,.29,.096)
    s.put(.218,rub(.189,133,726,.013,.132,50),.72,.17,.09)
    s.grit(.21,.08,.056,.18,14,965)
    make('page',s,-24)

    s = Scene(.41,.52)
    s.hit(0,'bone',413,.74)
    s.hit(.034,'oak',321,.53)
    s.hit(.036,'tin',1237,.094,.08,.21,.32)
    make('touch',s,-25)

    s = Scene(.53,.61)
    s.hit(.0,'oak',189,.79)
    s.hit(.085,'oak',136,.84)
    s.put(.015,rub(.12,107,445,.015,.075,69),.46)
    make('deny',s,-21)

    s = Scene(.87,.8)
    s.put(0,rub(.355,156,1187,.038,.186,42),.65,-.22)
    s.put(.038,rub(.27,785,6230,.031,.18,104),.19,.27)
    s.hit(.02,'oak',216,.72,-.1)
    s.hit(.24,'bone',406,.64,.16)
    s.links(.217,5,.23,.16)
    make('satchel',s,-22)

    s = Scene(.57)
    s.hit(0,'bone',658,.67)
    s.links(.035,4,.242,.06)
    s.put(.015,flick(.202,1515,4500),.36,0,.15)
    make('lift',s,-24)

    s = Scene(.625,.78)
    for i,f in enumerate((426,492,613,751)):
        s.hit(i*.032,'bone',f,.39+i*.081,-.1+i*.064,.12,.58)
    s.hit(.139,'tin',779,.16,.1,.12,.56)
    make('turn',s,-23)

    s = Scene(.81,.98)
    s.hit(.0,'oak',202,.86)
    s.hit(.012,'bone',583,.6)
    s.hit(.018,'jar',701,.236,.1,.29,.48)
    make('seat',s,-20)

    s = Scene(1.06)
    s.hit(0,'bone',462,.51,-.18)
    s.hit(.058,'bone',323,.63,.22)
    s.hit(.079,'oak',151,1.1)
    s.hit(.09,'glass',587,.343,0,.32,.67)
    s.hit(.132,'glass',880,.165,.2,.35,.55)
    make('join',s,-19)

    s = Scene(1.32,1.14)
    for i,p in enumerate((-.23,.21,-.069,.13)):
        s.hit(i*.058,'tin',[1211,1062,1476,987][i],.51-i*.043,p,.26)
    s.hit(.177,'glass',1173,.23,.02,.36,.56)
    s.hit(.21,'oak',222,.53)
    make('coin',s,-22)

    s = Scene(1.55)
    s.links(0,11,.55,-.11,645)
    s.put(.087, rub(.38,74,490,.084,.174,54),.42)
    s.hit(.363,'oak',197,1.05)
    s.hit(.378,'tin',436,.37,.16)
    s.hit(.421,'jar',525,.31,-.16,.25,.58)
    make('rack',s,-20)

    s = Scene(.882)
    s.put(.0, flick(.6,265,827), .81,.14,.26)
    s.put(.46,rub(.16,286,1900,.025,.096,64),.22)
    s.links(.39,4,.141,-.17,670)
    make('sleeve',s,-24)

    s = Scene(1.84,1.8)
    s.hit(.0,'oak',103,1.13)
    s.put(.001,rub(.17,58,253,.002,.085,93,.037),.98)
    s.hit(.004,'jar',319,.38,.028,.22,.81)
    s.hit(.009,'glass',1487,.18,.072,.22,.64)
    rim = resonant_pair(1.63,724,[(1,.54,.32),(1.902,.34,.23),(2.515,.23,.16),
        (3.814,.12,.104),(5.733,.11,.061)],4.7)
    s.put(.004,rim,.294,.03,.28)
    s.put(.111,rim,.174,-.04,.25)
    s.hit(.029,'jar',514,.17,-.046,.24,.67)
    s.put(.014,rub(.125,470,1420,.016,.081,77),.154)
    s.hit(.109,'oak',163,.37)
    s.hit(.115,'jar',413,.25,-.045,.15,.49)
    s.hit(.147,'glass',1281,.072,.09,.18,.32)
    s.grit(.112,.092,.033,0,10)
    make('bottle',s,-17)

    s = Scene(1.165,1.23)
    s.hit(0,'steel',568,.47,-.052,.21,.62)
    s.links(.007,5,.38,.12,1421)
    s.hit(.15,'tin',409,.36)
    s.hit(.169,'oak',221,.38)
    s.links(.17,7,.21,-.14,1667)
    for i,offset in enumerate([0,.023,.038,.083,.117,.154,.183,.23,.267,.33]):
        y=resonant_pair(.26,1255+(i*439)%1433,[(1,.4,.034),(1.316,.33,.03),
            (1.982,.3,.02),(2.67,.26,.016),(3.926,.23,.012)],13.45)
        s.put(offset,y,.39*(1-.066*i),.081*np.sin(i),.18)
    make('hook',s,-19)

    # Pin the selected noise take at its PCG stream position, independent of
    # the number and pitch of links above. One pending half-word precedes
    # the last spacing draw in the original take.
    seed(101)
    rng.bit_generator.advance(408_341)
    rng.integers(1<<32,dtype=np.uint32)
    rng.random()
    s = Scene(1.071)
    s.put(.0, flick(.576,270,131),.47)
    s.put(.058,rub(.364,112,822,.136,.154,102),.315)
    s.water(.107,.426,.53,.12,348,69)
    s.pulse(.268,.84)
    make('grip',s,-22)


def duel():
    seed(102)
    for name, octave, gap, weight in [('heart',1,.23,1),('twins',1.16,.148,.85),('slow',.867,.361,1.1)]:
        s = Scene(gap+.32,.58)
        s.pulse(.0,weight,octave)
        s.pulse(gap,.63 if name!='twins' else .84,octave*1.12,.07)
        if name=='slow':
            s.put(.005,bronze(38,.64),.104,0,.095)
        make(name,s,-26)
    s = Scene(.94,1.05)
    s.put(.0,rub(.4,53,284,.072,.18,48),.36)
    s.pulse(.014,1.2,.86)
    s.pulse(.292,.86,.94)
    s.put(.014,bronze(45,.88),.27,0,.19)
    s.water(.082,.59,.31,.08,277,41)
    make('surge',s,-21)

    s = Scene(1.41)
    s.hit(.0,'steel',312,.33,.1,.2,.53)
    s.put(0,flick(.31,1310,177),.62)
    s.water(.058,1.018,.95,.046,541,124,.37)
    s.put(.085,tap(61,.16,.13),.51,0,.27)
    make('sluice',s,-20)

    s = Scene(.79)
    s.put(.0,bubble(441,.082),.43)
    s.put(.018,bell(.69,hz(79),[(1,.74,.128),(2.35,.15,.05),(3.76,.051,.042)],
                    .003, .01, 1.4),.43,.11,.3)
    s.hit(.065,'glass',hz(86),.33,.08,.29,.38)
    make('ready',s,-22)

    s = Scene(.357,.67)
    s.hit(.0,'bone',224,.69,0,.1,.89)
    s.hit(.031,'jar',318,.33,.06,.16,.31)
    make('empty',s,-26)

    # A drawn bow of metal. The runtime fits the rasp to the real warning interval.
    s = Scene(1.5,.91)
    s.hit(.0,'steel',213,.54,0,.23,.68)
    s.hit(.132,'steel',204,.33,0,.22,.79)
    t = clock(1.5)
    phase = TAU * (96*t + 31*t*t + .027*drift(t,15))
    scrape = np.sin(phase) + .61*np.sin(1.443*phase)+.29*np.sin(2.906*phase)
    scrape += air(t,476,1620)*(.245+.1*drift(t,55))
    scrape *= (.17 + .37*(t/1.5)**2) * gate(t,.17,.086)
    s.put(.0,scrape,.83,.0,.124)
    for n in (.405,.763,1.081,1.303):
        s.hit(n,'tin',513+89*n,.134+n*.063,0,.06,.28)
    make('warn',s,-19)

    s = Scene(.716)
    s.put(.0,flick(.216,2130,408,.94),.71)
    s.put(.072,flick(.191,860,184),.54)
    s.hit(.074,'bone',576,.66)
    s.hit(.059,'steel',1023,.232,.14,.23,.42)
    s.grit(.088,.13,.112,.09,9,814)
    make('blade',s,-21)

    s = Scene(1.01)
    s.put(.0,flick(.249,1263,205),.96,-.22)
    s.put(.056,flick(.176,3254,754),.63,.26)
    s.hit(.061,'steel',1013,.43,.13,.3,.72)
    s.hit(.131,'bone',359,.82)
    s.grit(.129,.151,.26,.16,16,1078,'tin')
    make('pierce',s,-20)

    s = Scene(1.166)
    s.put(.0,flick(.214,870,112),.7)
    s.put(.094,tap(51,.197,.24),.85)
    s.hit(.107,'oak',126,1)
    s.hit(.115,'bone',329,.82,.13)
    s.hit(.097,'steel',187,.61,-.08,.26,.75)
    s.grit(.12,.33,.19,.14,24)
    make('hammer',s,-17)

    s = Scene(.736,.92)
    s.put(.0,rub(.134,61,460,.002,.111,149),.49)
    s.put(.0,tap(58,.102,.185),.75)
    s.hit(.003,'bone',234,.66)
    s.water(.009,.201,.94,-.07,303,217)
    s.hit(.04,'oak',210,.27,.06)
    s.grit(.032,.12,.148,.06,9,772)
    make('wound',s,-18)

    s = Scene(1.28)
    s.put(.0,flick(.34,319,2255),.55)
    for i,f in enumerate((369.99,554.36,739.99)):
        s.hit(.049*i,'glass',f,.36-i*.055,.2*i-.2,.33,.77)
    s.put(0,tap(93,.093,.09),.47)
    make('shield',s,-21)

    s = Scene(.908)
    s.hit(0,'steel',531,.88,0,.24,.72)
    s.hit(.018,'tin',886,.76,.11)
    s.hit(.009,'jar',705,.34,-.06)
    s.put(.003,rub(.201,91,628,.0019,.17,62),.39)
    s.put(.08,flick(.176,3105,571),.27)
    make('block',s,-19)

    s = Scene(1.46,1.43)
    for i,f in enumerate((659,783,988)):
        s.hit(.044*i,'steel',f,.56-i*.075,.24*i-.24,.26,1.03)
    s.links(.10,8,.21,0,1534)
    s.put(.0,flick(.234,688,3147),.334)
    make('chime',s,-20)

    s = Scene(1.069)
    s.put(.0,tap(69,.149,.16),.78)
    s.put(.03,rub(.38,86,530,.042,.29,72),.41)
    s.grit(.005,.449,.37,.06,27,544,'jar')
    s.water(.02,.491,.731,-.18,316,87)
    make('quake',s,-19)

    s = Scene(1.23,1.42)
    s.hit(.0,'steel',669,.61,.08,.43,.67)
    s.put(.0,rub(.094,1532,8036,.002,.073,202),.61,-.06)
    for j, f in enumerate((1434,1090,951,737,584)):
        s.hit(.024+j**1.47*.032,'glass',f,.345-.039*j,.14*j-.32,.29,.39)
    s.grit(.026,.392,.202,.12,22,1460,'tin')
    make('break',s,-19)

    s = Scene(1.384)
    s.put(.0,flick(.40,571,110),.71)
    s.put(.072,rub(.574,56,463,.033,.425,67),.416)
    s.water(.066,.901,1,.08,354,162,.35)
    s.water(.286,.722,.562,-.24,983,105)
    make('flood',s,-19)

    s = Scene(.877)
    s.put(.0,flick(.42,1730,121),.56)
    s.water(.008,.508,.59,.11,265,78)
    s.put(.357,bubble(301,.142,.42),.82,-.082)
    s.put(.375,bubble(179,.137,.61),.44,.046)
    make('drain',s,-22)

    s = Scene(1.61)
    for i,n in enumerate((62,69,74)):
        s.put(i*.093,bronze(n,1.47),.22,.17*i-.17,.37)
        s.put(i*.079,bubble(311+i*176,.11),.38,0,.18)
    s.pulse(.29,.53)
    make('heal',s,-22)

    s = Scene(.76)
    s.water(0,.326,.63,.05,352,76)
    s.put(.009,bubble(201,.126),.41,-.067)
    s.put(.093,bubble(495,.092),.33,.06)
    s.hit(.027,'jar',606,.108,.02,.26,.48)
    make('bubble',s,-24)

    s = Scene(1.23)
    s.put(0,flick(.468,351,1744),.56)
    s.put(.0,bronze(45,1.21),.26,.07,.17)
    s.grit(.18,.441,.11,-.05,27,1635)
    make('heat',s,-22)

    s = Scene(1.998,1.87)
    s.put(.0,tap(61,.186,.17),.62,0,.41)
    for i,n in enumerate((50,57,65)):
        s.put(.124*i,string(n,1.72,False,.58),.43,-.17+i*.16,.57)
    s.put(.121,bronze(74,1.76),.18,.09,.49)
    make('win',s,-20)

    s = Scene(2.58,2.24)
    s.pulse(0,1)
    s.pulse(.312,.79,.93)
    s.put(.23,tap(47,.16,.08),.59,0,.47)
    s.put(.18,bronze(46,2.39),.27,.13,.45)
    s.put(.369,bronze(45,2.16),.25,-.15,.46)
    s.put(.159,flick(1.38,685,146),.118)
    make('loss',s,-20)


def signs():
    seed(104)
    # The falling, evaporating answer to the three rising notes of the shield.
    s = Scene(.913,1.02)
    for i, f in enumerate((739.99,554.36,369.99)):
        v=resonant_pair(.62,f,[(1,.61,.087),(2.56,.28,.036),(4.13,.093,.022)],4)
        s.put(i*.049,v,.51-i*.085,.12-.108*i,.35)
    s.put(0,flick(.251,1511,295),.27)
    s.grit(.007,.29,.047,-.03,13,1220,'glass')
    make('unshield',s,-25)

    s = Scene(1.16,1.32)
    s.hit(.0,'bone',506,.24,.1,.13,.76)
    s.put(.016,string(74,.77,True,1.35),.48,.08,.39)
    s.put(.077,string(81,.91,True,1.72),.3,-.1,.33)
    s.put(.026,rub(.314,720,4260,.065,.24,71),.038,.04,.39)
    make('relic',s,-25)

    s = Scene(.893,.77)
    s.put(.0,flick(.355,348,1681),.4)
    s.hit(.017,'tin',644,.19,-.064,.22,.46)
    s.put(.087,rub(.255,81,347,.05,.14,41),.28,-.04,.22)
    s.water(.077,.48,.61,.08,643,73)
    s.put(.208,bubble(434,.134,1.83),.41,-.093)
    make('current',s,-22)


def passage():
    seed(103)
    s = Scene(1.44,1.12)
    s.hit(.0,'oak',156,.69,-.09)
    s.hit(.105,'bone',276,.38,.16)
    s.links(.016,4,.17,.07)
    s.put(.089,rub(.61,93,617,.046,.241,36),.31,-.14)
    s.water(.122,.82,.72,.18,421,114,.41)
    s.water(.47,.53,.39,-.32,443,51)
    make('oar',s,-21)

    s = Scene(1.32,1.13)
    s.hit(.0,'steel',341,.55,.076,.22,.63)
    s.hit(.006,'oak',136,.86)
    s.hit(.069,'tin',711,.31,.14)
    s.put(.127,rub(.634,1033,6147,.023,.538,97),.125,-.13,.27)
    s.grit(.15,.47,.092,-.06,22,1412,'steel')
    make('anvil',s,-19)

    s = Scene(1.77)
    s.put(.0,flick(.672,315,1841),.49)
    s.put(.071,rub(1.26,249,1707,.246,.87,17),.371,.05)
    s.put(.071,rub(1.39,1476,5792,.154,.94,54),.18,-.19)
    s.grit(.164,.94,.231,.16,31,808)
    s.grit(.326,.548,.163,-.28,22,1614,'tin')
    make('kiln',s,-21)

    s = Scene(1.924,1.9)
    s.pulse(0,.77,.95)
    s.put(.053,flick(.352,220,830),.29)
    s.water(.083,.838,.73,.01,297,84)
    s.hit(.324,'jar',422,.132,.14)
    s.put(.107,bronze(51,1.798),.246,-.17,.37)
    s.put(.308,bronze(50,1.586),.228,.21,.39)
    make('oath',s,-20)

    s = Scene(2.38,2.32)
    s.put(.0,flick(1.17,276,1210),.32)
    for i,n in enumerate((50,57,62,65,69)):
        s.put(i*.116,bronze(n,1.9),.43-.036*i,.21*i-.42,.44)
    s.pulse(.67,.64)
    make('anoint',s,-21)

    s = Scene(1.41)
    s.put(.0,rub(.575,173,774,.137,.284,22),.52)
    s.grit(.081,.412,.15,.06,26,418)
    s.put(.12,flick(.67,660,110),.4)
    s.hit(.11,'jar',232,.28,-.13,.22,.83)
    make('tilt',s,-23)

    s = Scene(1.792)
    s.hit(.0,'oak',104,.91)
    s.hit(.012,'jar',287,.71,.14,.23)
    s.hit(.038,'jar',415,.34,-.08)
    s.put(.0,tap(53,.138,.14),.58)
    s.grit(.057,.433,.23,.13,23,494,'jar')
    s.hit(.169,'oak',126,.37)
    s.hit(.172,'jar',312,.26)
    s.hit(.27,'jar',348,.15)
    make('topple',s,-17)

    s = Scene(2.689,1.25)
    s.water(0,1.672,.89,-.18,327,115,.38)
    s.water(.003,.622,.82,.23,596,179,.4)
    s.water(.91,1.15,.53,-.049,539,81,.39)
    s.put(.0,rub(1.45,83,288,.046,.881,23),.16)
    for time,f in [(1.69,413),(1.92,521),(2.221,419)]:
        s.put(time,bubble(f,.102),.463,rng.uniform(-.25,.25))
    make('spill',s,-22)

    s = Scene(1.258)
    s.water(0,.444,.56,-.13,441,96)
    s.put(.132,bubble(292,.21),.52,.06)
    s.put(.221,bubble(654,.102),.401,.091)
    s.hit(.278,'glass',885,.125,.09,.3,.57)
    make('rise',s,-22)

    s = Scene(1.229)
    s.put(.0,flick(.389,613,187),.76)
    s.hit(.218,'oak',139,.85)
    s.hit(.235,'bone',284,.56)
    s.links(.269,5,.19,.07)
    s.hit(.33,'tin',498,.28)
    make('chest',s,-20)

    s = Scene(1.611)
    for i,f in enumerate([382,523,665]):
        s.put(i*.116,bubble(f,.135),.413,-.17+i*.17)
        s.put(.05+i*.116,bronze([62,65,69][i],1.24),.159,.06,.26)
    s.pulse(.279,.61,.93)
    s.pulse(.518,.37)
    make('return',s,-22)

    s = Scene(.81)
    s.hit(.0,'jar',265,.26,.05,.23,.51)
    s.hit(.0,'bone',417,.59)
    s.put(.006,bubble(259,.118,1.28),.42)
    make('tap',s,-24)


def bed(name, seconds, tag):
    """Narrow, intermittent fields. Noise is overlapped across the loop boundary."""
    seed(tag)
    s = Scene(seconds,1.8,True)
    for j in range(2):
        p = -.76 if not j else .76
        for i in range(4):
            t = clock(seconds*.5)
            amp = np.sin(np.pi*t/(seconds*.5))**2
            t0 = seconds*i*.25
            if name=='coals':
                x = air(t,58,265)*.37+air(t,313,1420)*.123+air(t,3021,7333)*.045
                x *= 1+.21*drift(t,4.35)+.09*drift(t,19.6)
            elif name=='strait':
                x = (air(t,75,284)*.45+air(t,316,1373)*.25+air(t,1203,7300)*.094)
                x *= .72+.24*drift(t,1.29)+.075*drift(t,11)
            elif name=='vault':
                x = .47*air(t,65,223)+.072*air(t,386,453)+.067*air(t,754,2349)
                x *= .67+.24*drift(t,.75)
            elif name=='vein':
                x = .181*air(t,137,374)+.12*air(t,408,1294)+.056*air(t,1777,3324)
                x *= 1+.25*drift(t,11.7)+.1*drift(t,39)
            else:
                x = air(t,56,168)*.34+air(t,208,450)*.115+air(t,590,720)*.049
                x *= .71+.29*drift(t,.974)
            s.put(t0, x*amp,.52,p,.173)
    if name=='coals':
        for _ in range(139):
            f = rng.uniform(111,1397)
            at = rng.uniform(0,seconds)
            pop = rub(rng.uniform(.046,.122),f,f*4,.00069,.034,130,.011)
            s.put(at,pop,rng.uniform(.11,1.26),rng.uniform(-.64,.64))
        for at in (2.368,10.5,16.17):
            s.grit(at,.34,.41,.27,12,1231)
            s.put(at,rub(1.11,1131,6403,.074,.92,31),.065,.24)
    if name=='strait':
        for i in range(8):
            at = i*seconds/8 + rng.uniform(-.69,.64)
            p = rng.uniform(-.51,.57)
            s.put(at,flick(3.65,1338,3785),.119,p,.16)
            s.water(at+.28,1.51,.345,p,437,43,.39)
        for i in (.48,9.61,17.41):
            s.put(i,rub(.61,153,549,.15,.35,42),.205,-.41)
            s.grit(i,.36,.262,-.31,8,186,'oak')
    if name=='vault':
        for at,f in ((2.47,388),(6.94,433),(7.48,384),(15.09,332),(20.25,291)):
            p = rng.uniform(-.6,.6)
            s.put(at,bubble(f,.144),.596,p,.69)
            s.hit(at+.046,'jar',f,.135,p,.61,.96)
        s.links(11.527,5,.203,-.53,587)
        s.put(11.364,rub(1.447,63,393,.256,.727,13),.18,-.42,.37)
    if name=='vein':
        for i in range(24):
            s.water(i*seconds/24,1.25,.205,rng.uniform(-.5,.5),587,67)
    if name=='deep':
        for at in (0,7.6,14.25):
            t = clock(4.2)
            v = sweep(t,113,67,.95) + .4*drift(t,3)
            s.put(at,(np.sin(v)+.41*np.sin(2.07*v))*gate(t,1.48,2.48),.167,.41,.32)
            s.water(at+.51,2.35,.197,-.22,167,19)
    make(name,s,-29 if name=='vein' else -28)


if __name__ == '__main__':
    hands()
    duel()
    signs()
    passage()
    for i, (name, length) in enumerate([('vault',23),('strait',26),('coals',19),
                                        ('vein',14),('deep',21)],201):
        if len(sys.argv)==1 or name in sys.argv[1:]:
            bed(name,length,i)
