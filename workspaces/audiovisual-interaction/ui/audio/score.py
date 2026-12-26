"""First act score. A falling semitone over an open fifth follows the lantern.

Time is written as bars, with an eight-division grid for melodies. The water and
sanctuary pieces use a compound pulse underneath that grid. Note numbers are MIDI
pitches, not samples. Run python -B score.py [track ...] to print any set of cues.
"""
import sys
import numpy as np

from studio import (F, SR, TAU, Mix, air, bell, clock, drift, ease, export, gate, hz,
                    rng, seed, tap, unit)


def string(note, length, bright=False, damp=1):
    """A pair of plucked gut courses, or a single beaten wire."""
    t = clock(length)
    h = hz(note)
    y = np.zeros_like(t)
    cut = rng.uniform(.127, .235)
    detune = rng.uniform(.0013, .0032)
    for n in range(1, 23):
        if n*h > (11500 if bright else 8100):
            break
        f = h * n * (1 + (.000081 if bright else .000027) * n*n)
        a = np.sin(n * cut * np.pi) * n ** (-.99 if bright else -1.22)
        a *= .83 + .36 * np.exp(-((f-370)/170)**2)
        loss = damp * (1.13 if bright else 1.42) * (1 + n ** .93 * .31)
        phase = TAU * f * (t + .00018 * (1 - np.exp(-28 * t)))
        course = np.sin(phase + n*.26)
        if not bright:
            course += .62 * np.sin(phase * (1 + detune) + n*.3)
        y += course * np.exp(-t * loss) * a
    y += air(t, 470, 6500) * (.125 if bright else .094) * np.exp(-t * 196)
    y += air(t, 130, 520) * .046 * np.exp(-t * 39)
    return gate(t, .00085 if bright else .002, min(.21, length*.24)) * y


def breath(note, length, color, bend=0):
    """Sustained voices with separate bow pressure, grain and slow pitch wander."""
    t = clock(length)
    f = hz(note)
    flute = color == 'flute'
    choir = color == 'choir'
    brass = color == 'horn'
    bass = color == 'bass'
    attack = min(length*.32, {'flute':.14, 'viol':.24, 'bass':.29,
                               'horn':.39, 'choir':.53}[color])
    vib = (.0026 if flute else .0016 if bass else .0038) * ease(t / .57)
    vib *= np.sin(TAU * rng.uniform(4.37, 5.26) * t + drift(t, 2.61) * .4)
    wind = drift(t, 5.9)
    pitch = 1 + vib + .00145 * drift(t, 2.37) + .00037 * wind
    pitch += (2 ** (bend / 12) - 1) * np.exp(-t / .046)
    phase = (np.cumsum(pitch, dtype=np.float64) * (TAU * f / SR)).astype(F)
    y = np.zeros_like(t)
    # Resonance bands of wood, a dark vowel and a stopped horn.
    tones = {
        'choir': [(427, 126, 1.05), (807, 118, .76), (2280, 185, .23)],
        'viol': [(305, 139, .7), (538, 186, .69), (1163, 352, .38), (2600, 542, .31)],
        'horn': [(345, 203, 1.1), (699, 297, .94), (1440, 381, .26)],
        'bass': [(135, 88, .95), (286, 104, .61), (720, 210, .27)],
        'flute': [(531, 284, .5), (1190, 197, .18)]
    }[color]
    shape = gate(t, attack, min(length * .4, .54 if choir else .39))
    swell = .81 + .21 * np.sin(np.pi * t / length) + wind * .043
    texture = .38 + .62 * shape * swell
    for n in range(1, 18 if not flute else 7):
        x = f * n
        if x > 4100:
            break
        body = sum(a * np.exp(-((x - h) / w)**2) for h, w, a in tones)
        amp = (body + (.032 if choir else .135)) * n ** (-.77 if not brass else -.52)
        if n == 1:
            amp += .76 if flute else .44 if not choir else .22
        if flute and n != 1:
            amp *= .52 if n == 2 else .15
        angle = phase*n + rng.uniform(0, TAU)
        v = np.sin(angle)
        if not flute:
            # Independent phase movement within each desk of the ensemble.
            v += (.72 if choir else .47) * np.sin(angle*.9961 + n*1.6 + wind*.11)
        y += v * amp * (texture if n > 2 else 1)
    y += air(t, 660 if not bass else 200, 3420 if flute else 1810) * (
        .063 if flute else .013 if choir else .026) * (.69 + .72*np.exp(-t/.22))
    return unit(y) * shape * swell * (.555 if flute else .42)


def bronze(note, length=4.5):
    return bell(length, hz(note), [(1,.68,1.69), (.5,.53,1.4), (1.202,.24,1.1),
                                  (1.497,.13,1.4), (2.003,.35,.88), (2.73,.1,.78),
                                  (3.061,.12,.37), (4.108,.06,.25), (5.44,.05,.33)],
                .006, .0029, .68)


class Score:
    def __init__(self, bass, bar, room=3.45):
        self.roots = bass
        self.bar = bar
        self.mix = Mix(bar * len(bass), room)

    def voice(self, b, note, bars, level, kind, pan=0, bend=0):
        dur = bars*self.bar
        att = {'flute':.065, 'choir':.23, 'bass':.07, 'viol':.088, 'horn':.12}[kind]
        y = breath(note, dur + att, kind, bend)
        self.mix.put(b*self.bar - att, y, level, pan, .37 if kind == 'bass' else .58)

    def line(self, start, events, kind='flute', level=.32, pan=.12):
        # Entries: onset, sounding length in eighths, pitch, optional dynamic, bend.
        for pos, span, note, *marks in events:
            strength = marks[0] if marks else 1
            bend = marks[1] if len(marks) > 1 else 0
            b = start + pos / 8
            if kind in ('wire', 'lute', 'chime'):
                self.pluck(b, note, level * strength, pan, kind, span*self.bar / 8)
            else:
                self.voice(b, note, span / 8, level * strength, kind, pan, bend)

    def pluck(self, b, note, level=.32, pan=0, kind='lute', life=None, damp=1):
        if kind == 'chime':
            y = bronze(note, life or 4.5)
        else:
            y = string(note, life or min(2.75, 2.5/damp), kind == 'wire', damp)
        at = b*self.bar + rng.uniform(-.015, .015)
        self.mix.put(at, y, level, pan, .51 if kind == 'chime' else .36)

    def ground(self, level=.34, space=1, fifth=.22):
        for i in range(0, len(self.roots), space):
            low = self.roots[i]
            self.voice(i, low, space + .18, level, 'bass', -.075, -.15)
            self.voice(i + .04, low+7, space + .02, level*fifth, 'viol', .37)
            if i % 4 == 0:
                self.pluck(i, low+12, .22, -.197, damp=.7)

    def arch(self, i, chord, span=2, level=.145, kind='choir'):
        for j, note in enumerate(chord):
            pan = [-.48, .43, -.12, .18][j]
            self.voice(i + j*.064, note, span+.14-j*.07, level, kind, pan)

    def drum(self, b, strength=1, band='deep', pan=0):
        f, body, bite, amp = {'deep':(58,.194,.17,.54), 'frame':(102,.12,.43,.33),
                              'rim':(186,.063,.6,.24), 'skin':(82,.139,.3,.4)}[band]
        y = tap(f*rng.uniform(.963,1.027), body, bite)
        self.mix.put(b*self.bar + rng.uniform(-.009,.009), y, amp * strength, pan, .28)

    def struck(self, b, power=1, pan=0, f=68):
        """A wet hide and the open wooden drum below it, slightly out of tune."""
        f *= rng.uniform(.976,1.024)
        shell = bell(.783, f, [(1,.53,.16),(1.59,.45,.1),(2.14,.36,.124),
            (2.31,.27,.062),(2.66,.16,.071),(3.91,.14,.051),(4.45,.18,.032),
            (6.33,.13,.029),(9.13,.072,.021)],.0027,.27)
        t = clock(.24)
        hand = (.25*air(t,380,1900)+.096*air(t,1630,4400))*np.exp(-t/.016)
        hand *= gate(t,.001,.023)
        t0 = b*self.bar + rng.uniform(-.008,.008)
        self.mix.put(t0,shell,power,pan,.43)
        self.mix.put(t0-.003,hand,power,pan,.32)
        self.mix.put(t0+.01,tap(f*.866,.13,.068),power*.51,pan*.36,.39)

    def stroke(self, b, pitch, power=.1, pan=0, length=.22):
        """Strain at the frog of a short bow stroke, followed by a dry release."""
        t=clock(length)
        freq=hz(pitch)
        a=TAU*freq*(t+.00052*(1-np.exp(-35*t))+.000083*drift(t,43))
        y=np.zeros_like(t)
        for n in range(1,21):
            w=freq*n
            if w>5250:
                break
            body=.46+.8*np.exp(-((w-613)/187)**2)+.93*np.exp(-((w-1824)/426)**2)
            phase=a*n+rng.uniform(-2,2)
            y += (np.sin(phase)+.64*np.sin(phase*1.007+n*.41))*body*n**-.739
        y+=air(t,870,4600)*(.096+.25*np.exp(-t/.053))*(.88+.23*drift(t,41))
        y*=gate(t,.013,.061)*np.exp(-t/(length*.57))
        self.mix.put(b*self.bar-.008,y,power,pan,.44)

    def brush(self, b, lvl, pan, dur=.26, reverse=False):
        t = clock(dur)
        y = air(t, 2200, 10640) * (.6 + .4*drift(t,68)) * np.exp(-t*5/dur)
        y *= gate(t, .007, .045)
        self.mix.put(b*self.bar, y[::-1] if reverse else y, lvl, pan, .29)

    def swell(self, end, note, life=1.8, level=.17):
        tone = bronze(note, life)[::-1] * ease(clock(life)/life)
        self.mix.put(end*self.bar-life, tone, level, .18, .55)


# D – A – E-flat – D. The fourth note resolves later and later at sea.
CALL = [(0,5,62,1,-.65),(6,2,57,.74),(8,4,63,.94,.44),(12,4,62,.84),
        (17,3,60,.91),(20,2,57,.78),(22,2,55,.55),(24,7,57,.85,-.46)]
ANSWER = [(0,4,65,1,-.42),(4,2,64,.67),(6,2,62,.65),(8,5,57,.89),
          (14,2,58,.7),(16,5,60,.95,-.58),(22,2,55,.62),(24,6,53,.76)]
HOME = [38,38,34,33,38,36,34,33]
CHORDS = [[50,57,65],[46,53,62],[48,55,60],[45,52,57]]


def vespers():
    s = Score(HOME + [38,38,34,36,31,34,33,33], 4, 4.4)
    s.ground(.27, fifth=.25)
    for i, chord in enumerate([0,1,0,3,0,1,2,3]):
        s.arch(i*2, CHORDS[chord], 1.94, .102 if i < 4 else .157)
    s.line(0, CALL, 'lute', .51, -.23)
    s.line(4, ANSWER, 'flute', .245, .25)
    s.line(8, CALL, 'viol', .255, -.19)
    s.line(12, [(0,5,55),(6,2,58,.8),(9,4,57,.77),(14,1,53,.55),
                (16,6,52,.84),(23,3,51,.52),(27,3,52,.46)], 'flute', .244, .17)
    for i, n in [(0,62),(3,57),(8,74),(11,72),(14,69)]:
        s.pluck(i, n, .235 if i == 0 else .127, .29, 'chime', 5.4)
    for i, n in enumerate(s.roots):
        s.pluck(i+.44, n+19, .095, .51, 'wire')
        if i % 4 != 3:
            s.pluck(i+.73, n+24, .13, -.28)
        if i % 2 == 0:
            s.drum(i+.02, .46)
            s.drum(i+.28, .28, 'skin', .22)
    s.swell(8, 62, 3.1)
    return s


def soundings():
    roots = [38,38,34,36,38,41,36,33,34,36,38,33,31,34,36,33,
             38,38,34,36,31,34,33,33]
    s = Score(roots, 3.25, 3.25)
    s.ground(.28, fifth=.26)
    for i, n in enumerate(roots):
        chord = {38:[50,57,65,69],34:[46,53,62,65],36:[48,55,64,67],
                 41:[53,60,65,69],31:[43,50,58,65],33:[45,52,60,64]}[n]
        for j, k in enumerate([0, 1, 2, 3, 1, (2 if i%2 else 3)]):
            if i%4 == 3 and j in (4,5) or i in (12,13,14,15) and j in (1,2,4):
                continue
            amp = [.34,.153,.169,.216,.137,.088][j] * rng.uniform(.86,1.12)
            s.pluck(i+j/6, chord[k], amp, [-.28,-.21,.17,.28,.36,-.18][j],
                    'wire' if j == 5 else 'lute', damp=1.23)
        s.drum(i,.6,'skin',-.11)
        s.drum(i+.5,.42,'rim',.24)
        if 4<=i<12 or 16<=i<23:
            s.brush(i+.32,.054,-.45)
            s.drum(i+.83,.35,'frame',-.34)
        if i%4 == 0:
            s.arch(i,[chord[1],chord[2]],1.87,.115,'viol')
    tune = [(0,3,69,.95,-.6),(3,1,67,.54),(4,3,65,.89),(9,3,64,.8),
            (12,2,63,.8),(14,4,62),(20,3,57,.64),(24,5,60,.84),(29,2,55,.48)]
    s.line(0, tune, 'flute', .232, .21)
    s.line(4, [(1,5,62),(7,3,65,.68),(11,3,69,.83),(16,3,67),(19,2,64,.61),
               (22,2,60,.53),(24,5,57,.76)], 'viol', .24, -.12)
    s.line(8, ANSWER, 'flute', .25, .16)
    s.line(12, [(0,5,55),(7,4,58),(12,3,62),(16,5,60,.9),(22,2,55,.54),
                (24,6,57,.84)], 'horn', .2, -.19)
    s.swell(16, 69, 2.8, .115)
    s.line(16, tune, 'viol', .223, -.17)
    s.line(20, [(0,5,65),(5,2,62,.84),(8,5,58),(14,2,57,.73),(16,6,52,.9),
                (23,4,57,.6)], 'flute', .205, .13)
    for i in (0,8,16,22):
        s.pluck(i, roots[i]+24, .18, -.34, 'chime')
    return s


def pulse():
    """Two vessels. The eighths are grouped 3+3+2, with a break on the turn."""
    roots = [38,38,34,33,38,41,39,33,38,36,34,33,
             31,34,39,33,38,38,34,33,31,39,33,33]
    s = Score(roots, 2.25, 2.35)
    for i, n in enumerate(roots):
        rest = i in [7,15,23]
        s.voice(i, n, 1.09, .34, 'bass', -.1)
        if i in (0,8,16):
            s.swell(i,62,1.3,.19)
            s.pluck(i, 50, .21, .31, 'chime', 3.4)
        for j in (0,3,6):
            if rest and j == 6:
                continue
            b = i + j/8
            s.drum(b, 1 if j == 0 else .74, 'deep' if not j else 'skin', .11 if j else 0)
            s.voice(b, n+12, .222, .3 if not j else .213, 'viol', -.22, .6)
            s.pluck(b, n+12, .26, .23, damp=2.48)
        for j in (2,4,7):
            if rest or (i%2 == 0 and j == 4):
                continue
            s.pluck(i+j/8, n+19+(5 if j==7 and i%2 else 0), .143, .35, damp=3.4)
            s.drum(i+j/8,.37,'rim',.33)
        if i not in (12,13,14,15):
            s.brush(i+.375,.056,-.47,.15)
            s.brush(i+.744,.05,.26,.18)
            if i%4 == 2:
                s.drum(i+.876,.44,'frame',-.24)
        if i%4 == 3:
            s.brush(i+.69,.079,-.22,.65,True)
    lead = [(0,3,62,.98,-.28),(3,2,57,.64),(6,4,63,.91),(11,3,62,.87),
            (16,3,58),(19,3,53,.78),(22,3,52,.92),(25,4,57,.94,-.81)]
    s.line(0, lead, 'viol', .318, .08)
    s.line(4, [(0,6,57),(8,3,60),(12,4,65,.94),(16,3,63,.96),
               (19,4,58,.76),(24,5,57,.89)], 'horn', .265, .21)
    s.line(8, [(0,5,69),(6,2,65,.68),(8,4,67,.94),(14,2,64,.62),
               (16,5,65),(22,2,62,.72),(24,6,64,.78,-.71)], 'viol', .232, -.21)
    s.arch(12, [43,50,58], 2, .158)
    s.arch(14, [51,58,63], 1, .164)
    s.arch(15, [45,52,57], 1, .146)
    s.line(16, lead, 'viol', .28, .07)
    s.line(16, [(0,6,50),(9,4,51),(16,5,53),(24,6,52)], 'horn', .205, -.22)
    s.line(20, [(0,3,55),(3,3,58),(8,3,63),(11,3,58),
                (14,2,57,.7),(16,6,52),(22,3,55,.62),(25,4,57)], 'viol', .24, .21)
    for i, n in enumerate(roots):
        if i%8==7:
            continue
        for j in (0,3,6):
            s.stroke(i+j/8,n+12,.137 if j==0 else .098,.18 if j==3 else -.33,.204)
            s.struck(i+j/8,.714 if not j else .467,-.07 if j==0 else .29,73 if j==0 else 113)
    return s


def riptide():
    """Elite: two unequal steps in 5/4. A held breath before the bar turns."""
    roots=[38,38,39,33,38,36,34,33,31,39,34,33,38,36,39,33,34,31,39,33]
    s=Score(roots,2.5,2.65)
    s.ground(.32,fifth=.31)
    for i,n in enumerate(roots):
        if i in (0,4,12,16):
            s.pluck(i,n+12,.247,-.17,'chime',3.45)
            s.swell(i,n+24,1.17,.14)
        for j in (0,3,6,8):
            if i%4==3 and j>=6 or i in (8,9) and j==3:
                continue
            at=i+j/10
            s.struck(at,.91 if j==0 else .615, .23 if j in (3,8) else -.23,68 if j in (0,6) else 104)
            s.stroke(at,n+12 if j!=8 else n+19,.134,-.16,.31 if j in (0,3) else .196)
            s.pluck(at,n+12,.243,-.31,damp=2.18)
            if i<8 or i>=12:
                s.voice(at+.021,n+19 if j in (3,8) else n+12,.192,.23,'viol',.31,-.25)
        if i%4==3:
            s.brush(i+.67,.097,.235,.796,True)
            s.drum(i+.637,.58,'rim',-.44)
            continue
        if i in (8,9,10):
            continue
        for j in (1,2,5,7,9):
            if j in (2,7) and i%2==0:
                continue
            s.drum(i+j/10,.55,'rim',-.39 if j in (2,7) else .36)
            s.brush(i+j/10,.056,.32,.116)
            s.pluck(i+j/10,n+19 if j in (2,5) else n+24,.12,.22,'wire',.46,2.94)
    # These phrases use ten eighths per bar.
    for bar in (0,12):
        for tick,span,pitch,v in [(0,5,50,1),(6,2,57,.67),(8,4,51,.94),(13,4,50,.97),
                           (20,4,55,.78),(25,3,58,.93),(28,3,57,.74),(33,5,52,.81)]:
            s.voice(bar+tick/10,pitch,span/10,.42*v,'horn',-.187,-.39)
        s.arch(bar,[50,57,63],1.37,.113)
        s.arch(bar+2,[51,58,67],.97,.145)
        s.arch(bar+3,[45,52,61],.92,.121)
        for tick,span,pitch in [(0,4,62),(6,2,65),(8,3,69),(13,3,67),(16,4,64),
                                (21,4,65),(26,3,62),(30,4,57),(35,3,61)]:
            s.voice(bar+4+tick/10,pitch,span/10,.253,'viol',.17,.31)
    s.arch(8,[43,50,58],1.13,.186)
    s.arch(9,[51,58,63],1.16,.158)
    s.arch(10,[46,53,62],1.04,.167)
    s.arch(11,[45,52,61],1,.163)
    for i,k in enumerate((62,57,63,62)):
        s.pluck(8+i*.83,k,.311,.28,'chime',2.61)
    return s


def leviathan():
    """The last combat. Low brass answers a six-note descending string figure."""
    roots = [38,38,39,39,34,31,33,33,38,36,31,33,
             34,31,39,33,38,38,39,39,34,31,33,33]
    s = Score(roots, 2, 3.13)
    s.ground(.37, fifth=.41)
    for i, n in enumerate(roots):
        if i%4 == 0:
            s.pluck(i, n+12, .364, .29, 'chime', 3.84)
            s.swell(i,n+24,1.74,.135)
        cut = i%8 == 7
        for k in range(8):
            if cut and k>3 or i in (8,10) and k%2:
                continue
            k2 = (k + i%2) % 4
            pitch = n + [12,24,19,12][k2]
            t = i + k/8
            s.pluck(t, pitch, .24 if k2 in (0,3) else .126, -.29 if k%2 else .31, damp=3.04)
            if k in (0,2,5,6):
                s.voice(t, n + (19 if k==5 else 12), .156, .26, 'viol', -.31, .37)
        for q, weight in [(0,1.15),(2,.86),(5,.71),(6,.96)]:
            if q>3 and cut:
                continue
            s.drum(i+q/8, weight, 'deep' if q in (0,6) else 'frame', .13 if q==2 else -.09)
        for q in (1,3,7):
            if not cut:
                s.brush(i+q/8, .062, .47 if q==7 else -.42, .146)
        if i in (3,7,11,15,19,23):
            for j in range(3):
                s.drum(i+.75+j/12, .4+.16*j, 'rim' if j!=2 else 'skin', -.28 + j*.25)
    for start in (0,16):
        s.line(start, [(0,5,50,1.2,-.7),(6,5,45,.81),(12,3,50,.91),(16,6,51,1.13),
                       (24,3,58,.81),(27,4,55,1)], 'horn', .346, -.12)
        s.line(start+4, [(0,4,65),(4,2,62,.92),(6,2,58,.79),(8,4,55,.88),
                         (12,2,53,.69),(14,5,52),(20,2,51,.63),(22,6,52,.9)], 'viol', .29, .21)
        s.arch(start, [50,57,62], 1.85, .134)
        s.arch(start+2, [51,58,67], 1.83, .113)
        s.arch(start+6, [45,52,61], 1.61, .153)
    s.line(8, [(0,5,69),(5,2,65),(8,4,64),(12,3,60),(16,6,62),(24,5,61)], 'viol', .255, -.15)
    s.line(12, [(0,5,58),(6,3,53,.72),(10,5,55),(16,5,51),(22,3,45),(25,5,52)], 'horn', .318, .17)
    for i,n in enumerate(roots):
        for j in (0,2,5,6):
            if i%8==7 and j>3:
                continue
            power=1.069 if not j else .8 if j==6 else .573
            s.struck(i+j/8,power,-.14 if j in (0,5) else .19,69 if j in (0,6) else 119)
            s.stroke(i+j/8,n+12,.164 if not j else .115,.31,.23 if not j else .16)
        if i%4==0:
            s.struck(i+.023,.731,.39,91)
            s.stroke(i,n+19,.198,-.4,.533)
    return s


def crucible():
    s = Score([38,41,36,38,34,31,33,33,38,41,36,38,34,39,33,33], 3, 2.32)
    s.ground(.262, fifth=.31)
    for i,n in enumerate(s.roots):
        for j in (0,2,3,5):
            if i in (7,15) and j>2:
                continue
            s.pluck(i+j/6, n+{0:12,2:19,3:24,5:19}[j], [.33,.21,.18,.2][j%4],
                    -.21 if j in (0,3) else .35, 'lute', damp=1.95)
        for j in (.0,.5):
            s.drum(i+j, .7 if j==0 else .46, 'frame' if j else 'skin', -.21 if j else 0)
            if j == 0 or i%2:
                s.brush(i+j+.161, .064, .31, .195)
        if i%4 != 3:
            alloy = bell(.8,hz(n+24),[(1,.9,.21),(2.011,.29,.17),(3.154,.2,.16),
                                      (4.71,.16,.085),(6.28,.1,.06)],.001,.011)
            s.mix.put((i+.335)*s.bar, alloy, .095, .44, .33)
    pattern = [(0,5,62),(4,2,57,.63),(6,3,62,.78),(8,4,65),
               (11,3,60,.5),(12,4,65,.71),(16,5,64),(20,3,60,.8),
               (22,3,64,.5),(24,6,62,.92),(28,2,57,.71)]
    s.line(0, pattern, 'wire', .294, -.14)
    s.line(4, [(0,5,58),(6,2,53,.6),(8,4,55,.9),(13,2,58,.63),(16,5,57),
               (22,2,52,.8),(25,3,57,.63)], 'viol', .243, .15)
    s.line(8, pattern, 'wire', .25, .13)
    s.line(8, [(0,6,50),(8,6,53),(16,6,52),(24,6,50)], 'horn', .201, -.12)
    s.line(12, [(0,5,65),(6,2,62),(8,6,63),(16,5,64),(21,3,61,.7),
                (24,4,57,.7),(28,3,52,.62)],'wire', .25, -.17)
    return s


def palms():
    """Shelter. A rising sixth replaces the threat of the lowered second."""
    s = Score([41,41,36,36,38,38,34,34,41,41,36,36,31,31,33,33], 4.25, 5)
    s.ground(.263, 2, .3)
    for i, chord in enumerate([[53,60,69],[52,60,67],[50,57,65],[53,58,62],
                               [53,60,69],[52,60,67],[50,55,62],[52,57,64]]):
        s.arch(i*2,chord,2,.157)
        for j,(b,n) in enumerate([(0,0),(.342,1),(.67,2),(1.16,1),(1.52,0)]):
            if i in (1,4,7) and j>2:
                continue
            s.pluck(2*i+b, chord[n], .248 if j==0 else .165, -.37+.34*n, damp=.8)
    s.line(0, [(0,6,60,.82),(8,6,69,1,-.7),(15,4,67,.73),(21,2,64,.6),(24,6,60,.72)],
           'flute', .194, .22)
    s.line(4, [(0,7,62),(9,5,57,.65),(16,7,58),(23,6,53,.68)], 'viol', .254, -.21)
    s.line(8, [(0,5,65),(6,3,69,.76),(10,5,72,.83),(16,6,67,.82),(24,5,64,.69)],
           'flute', .18, .18)
    s.line(12, [(1,6,62),(10,5,55,.72),(17,6,57,.83),(24,6,60,.65)], 'viol', .239, -.19)
    for i,n in ((0,72),(5,69),(8,77),(14,69)):
        s.pluck(i+.17,n,.145,.45,'chime',5.66)
    return s


def eclipse():
    """The two covenants share a submerged tritone, heard from different rooms."""
    s = Score([38,38,39,39,38,38,32,32,31,31,33,33], 4, 4.82)
    s.ground(.255, 2, .12)
    for i, chord in enumerate([[50,57,63],[51,58,67],[50,57,62],
                               [44,51,62],[43,50,58],[45,52,61]]):
        s.arch(i*2, chord, 1.88, .139)
        s.swell(i*2,chord[1],2.81,.145)
        s.voice(i*2+.16,chord[0],1.35,.205,'horn',-.26,-2.5)
        s.pluck(i*2+.78,chord[-1],.134,.43,'chime',4.5)
    for i,n in enumerate(s.roots):
        s.drum(i,.77)
        s.drum(i+.091,.46,'skin',.09)
        if i%2:
            s.drum(i+.67,.31,'rim',-.42)
        s.pluck(i+.466, n+19, .187, -.44, damp=.67)
    s.line(0, [(1,6,62),(9,3,57,.64),(14,6,63,.82),(24,4,58,.8)],
           'flute',.141,.25)
    s.line(4, [(0,6,57),(8,5,53),(16,5,51),(24,4,50,.74)],'viol',.228,.13)
    s.line(8, [(0,6,55),(7,4,58,.57),(13,4,55,.7),(17,5,52),(24,5,57,.8)],
           'flute', .155, .2)
    return s


def flotsam():
    s = Score([34,34,38,38,36,36,33,33,31,31,33,33], 3.5, 3.65)
    s.ground(.255, 2, .25)
    for i, chord in enumerate([[46,53,62],[50,57,65],[48,55,64],
                               [45,52,60],[43,50,58],[45,52,57]]):
        s.arch(i*2, chord[:2], 1.87, .159,'viol')
        for j,n in enumerate(chord):
            s.pluck(i*2 + .168*j, n, .305 - .035*j, -.41+j*.29, damp=.84)
            s.pluck(i*2+1 + .16*j, n+12, .105, .36-.18*j,'wire',damp=.88)
        if i%2==1:
            s.pluck(i*2+.615,chord[2]+12,.093,-.28,'chime',4.01)
    s.line(0,[(7,5,58,.77),(13,2,57,.55),(16,4,53,.7),(21,5,50,.66)],'horn',.228,.19)
    s.line(4,[(2,5,67,.64),(10,5,64,.73),(15,6,60,.85),(23,4,57,.61)],'flute',.147,.22)
    s.line(8,[(0,7,55),(8,5,58,.77),(16,7,57,.85),(22,6,52,.64)],'viol',.2,-.15)
    return s


def beacon():
    s = Score([38,38,34,34,41,41,36,36,31,34,33,33], 3.75, 4.7)
    s.ground(.286, fifth=.25)
    for i,chord in enumerate([[50,57,65],[46,53,62],[53,60,69],
                              [48,55,64],[50,58,62],[45,52,61]]):
        s.arch(2*i,chord,2.03,.186)
        for j,n in enumerate(chord):
            s.pluck(i*2+.092*j,n,.281,-.46+.33*j,damp=.79)
        s.pluck(i*2,chord[2],.235,.19,'chime',5.7)
        s.drum(i*2,.52)
        s.swell(i*2,chord[0]+12,1.94,.116)
    s.line(0,[(0,6,62),(6,2,57,.86),(8,4,64,.87),(12,4,65,.9),(16,5,65),
              (22,2,62,.67),(24,6,58,.88)],'horn',.29,-.12)
    s.line(4,[(0,6,69),(6,2,65,.66),(8,6,72,1,-.64),(16,6,67,.78),
              (22,2,64,.62),(24,6,60,.69)],'flute',.212,.21)
    s.line(8,[(0,6,55),(6,3,58,.87),(9,6,62),(16,6,64,.87),(24,6,61,.78)],
           'viol',.26,-.17)
    return s


def hollow():
    s = Score([38,38,34,34,31,31,33,33], 4.5, 4.95)
    s.ground(.223, 2, .12)
    s.line(0,[(0,6,62,.94,-1),(8,5,57,.76),(15,4,53,.68),(20,5,51,.71),
              (25,5,50,.65)],'viol',.265,.12)
    s.line(4,[(0,6,50),(8,5,46,.91),(14,2,45,.63),(17,5,40,.62),
              (23,5,45,.58)],'horn',.236,-.13)
    for i,chord in enumerate([[50,57,62],[46,53,62],[43,50,58],[45,52,57]]):
        s.arch(i*2,chord,1.98,.126)
        s.pluck(i*2,chord[0],.23,-.33,'chime',6.2)
        for j,n in enumerate(reversed(chord)):
            s.pluck(i*2+.372+j*.349,n,.182-j*.027,.17*j,damp=.85)
    return s


CUES = [vespers, soundings, pulse, leviathan, crucible, palms, eclipse, flotsam,
        beacon, hollow, riptide]


if __name__ == '__main__':
    selected = set(sys.argv[1:])
    if selected - {f.__name__ for f in CUES}:
        raise SystemExit("Unknown cue " + str(selected))
    for number, cue in enumerate(CUES, 1):
        if not selected or cue.__name__ in selected:
            seed(number)
            export('music/' + cue.__name__, cue().mix, rate=108)
