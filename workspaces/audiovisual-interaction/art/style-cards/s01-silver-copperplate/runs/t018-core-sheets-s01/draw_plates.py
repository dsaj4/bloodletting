"""Render the S01 review plates with the local Windows Edge installation."""

from pathlib import Path
from xml.sax.saxutils import escape

from playwright.sync_api import sync_playwright

OUT = Path(__file__).resolve().parent
INK = "#0d0d0e"
PAPER = "#e5d9c7"
MUTED = "#a99b89"
DIM = "#73685b"
RULE = "#494036"
RED = "#e26e5f"
GOLD = "#e9c897"
VIOLET = "#b391d0"

DEFS = """
<linearGradient id="paper" x2="0" y2="1" gradientUnits="objectBoundingBox">
  <stop stop-color="#171313"/><stop offset=".48" stop-color="#100f10"/>
  <stop offset="1" stop-color="#0a0a0b"/>
</linearGradient>
<radialGradient id="blood" cx=".34" cy=".35" r=".72">
  <stop stop-color="#a94941"/><stop offset=".38" stop-color="#81312d"/>
  <stop offset=".74" stop-color="#3c1418"/><stop offset="1" stop-color="#160d11"/>
</radialGradient>
<linearGradient id="vesselBlood" x1="0" x2="0" y1="0" y2="1">
  <stop stop-color="#a84e47" stop-opacity=".85"/><stop offset="1" stop-color="#361216" stop-opacity=".75"/>
</linearGradient>
<linearGradient id="glass" x1="0" x2="1" y1="0" y2=".10">
  <stop stop-color="#b9a893" stop-opacity=".28"/><stop offset=".12" stop-color="#4f423b" stop-opacity=".12"/>
  <stop offset=".38" stop-color="#181619" stop-opacity=".20"/>
  <stop offset=".7" stop-color="#130f11" stop-opacity=".55"/>
  <stop offset=".94" stop-color="#847365" stop-opacity=".25"/><stop offset="1" stop-color="#cebba3" stop-opacity=".12"/>
</linearGradient>
<linearGradient id="metal" x1="0" x2=".75" y1="0" y2="1">
  <stop stop-color="#d1bfa5"/><stop offset=".28" stop-color="#67574c"/>
  <stop offset=".45" stop-color="#b5a48f"/><stop offset=".64" stop-color="#544238"/><stop offset="1" stop-color="#241d1a"/>
</linearGradient>
<pattern id="hatch" width="5.5" height="5.5" patternUnits="userSpaceOnUse" patternTransform="rotate(23)">
  <path d="M0 0V5.5 M2.2 0v2.5 M3.7 3.5v2" fill="none" stroke="#e0c7a4" stroke-width=".55" opacity=".57"/>
  <path d="M1 0v4" stroke="#09080a" stroke-width=".55" opacity=".6"/>
</pattern>
<pattern id="stipple" width="9" height="7" patternUnits="userSpaceOnUse">
  <path d="M1 1l.9 .8 M6.2 5.8l1 .3 M4 2h.5" fill="none" stroke="#b49675" stroke-width=".55" opacity=".40"/>
</pattern>
<pattern id="grain" width="23" height="19" patternUnits="userSpaceOnUse">
  <path d="M3 4h2 M10 13h1 M17 6l2 -1 M20 14h3 M6 17l1 -1" stroke="#9a7a66" stroke-width=".75" opacity=".14"/>
</pattern>
"""

HEART = ("M145 262 C134 240 95 229 70 199 C45 169 32 137 39 111 "
         "C43 89 55 72 78 71 C96 63 120 71 141 85 C152 71 171 70 185 79 "
         "C212 77 236 91 246 112 C255 132 242 157 231 173 "
         "C214 199 193 214 172 232 Q161 242 150 263 Z")
VESSELS = [
    ("M102 101 C107 77 106 63 96 48 L83 24 Q76 19 71 24 L59 30 "
     "Q56 33 60 42 L75 69 Q78 78 69 92 Q62 110 72 125 Z", "M60 33Q70 40 84 24"),
    ("M113 84 C108 61 110 38 126 23 L124 11 L137 8 L142 17 Q148 11 158 12 "
     "L161 2 L175 4 L173 15 Q188 17 195 26 L202 18 L214 26 L207 39 "
     "Q214 53 204 70 L184 83 Q175 72 178 60 Q191 42 174 38 "
     "C157 34 150 50 157 68 L164 96 Z", "M126 11l11 -3 M161 4l13 1 M202 20l9 6"),
    ("M154 113 C166 83 184 67 202 60 L238 52 Q251 51 253 65 L255 73 "
     "Q256 80 244 81 L217 85 C202 90 196 103 190 121 Z", "M243 52q-5 14 6 28"),
]
BOTTLE = ("M62 18 L62 46 C62 57 41 57 23 66 Q7 74 7 98 V302 "
          "Q7 322 27 324 H293 Q313 322 313 302 V98 Q313 75 295 66 "
          "C275 57 257 57 257 46 V18 Z")
BOTTLE_INNER = (
    "M70 25v23q0 14 -30 21q-24 6 -24 33v195q0 17 17 17h254q17 0 17 -17v-195"
    "q0 -27 -25 -33q-30 -8 -30 -21V25Z"
)

DEFS += (
    f'<clipPath id="heart-clip"><path d="{HEART}"/></clipPath>'
    f'<clipPath id="bottle-clip"><path d="{BOTTLE_INNER}"/></clipPath>'
    '<clipPath id="shield-clip"><path d="M0-29 L35-18V8Q23 33 0 41Q-23 33-35 8V-18Z"/></clipPath>'
)

def path(d, stroke=RULE, w=1, fill="none", extra=""):
    return f'<path d="{d}" fill="{fill}" stroke="{stroke}" stroke-width="{w}" {extra}/>'

def line(x1, y1, x2, y2, color=RULE, w=1, extra=""):
    return f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{color}" stroke-width="{w}" {extra}/>'

def box(x, y, w, h, fill="none", stroke=RULE, r=0, extra=""):
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{fill}" stroke="{stroke}" {extra}/>'

def oval(x, y, rx, ry, fill="none", stroke=RULE, w=1, extra=""):
    return f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" fill="{fill}" stroke="{stroke}" stroke-width="{w}" {extra}/>'

def g(body, transform="", extra=""):
    return f'<g transform="{transform}" {extra}>{body}</g>'

def label(x, y, value, size=18, color=PAPER, anchor="start", family="body", extra=""):
    return (f'<text x="{x}" y="{y}" fill="{color}" text-anchor="{anchor}" font-size="{size}" '
            f'class="{family}" {extra}>{escape(str(value))}</text>')

def diamond(x, y, r, fill=PAPER, stroke="none"):
    return path(f"M{x} {y-r}l{r} {r}l{-r} {r}l{-r} {-r}Z", stroke, 1, fill)

def arrow_down(x, y, color=RED, r=8):
    return path(f"M{x-r} {y-r}l{r} {r}l{r} {-r}", color, 2.5)

def header(number, title, subtitle, h):
    return (box(0, 0, 1600, h, "url(#paper)", "none")
            + box(0, 0, 1600, h, "url(#grain)", "none")
            + box(24, 24, 1552, h-48, "none", RULE)
            + label(64, 78, "BLOODLETTING", 23, GOLD, family="display", extra='letter-spacing="5"')
            + label(1536, 78, f"S01  /  {number}", 20, MUTED, "end", "mono", 'letter-spacing="3"')
            + line(64, 101, 1536, 101)
            + label(64, 167, title, 52, PAPER, family="title")
            + label(67, 205, subtitle, 19, MUTED)
            + line(64, h-64, 1536, h-64)
            + label(67, h-38, "银白铜版蚀刻   /   设计审阅", 14, DIM))
        
def plaque(x, y, w, code, title, detail):
    return (line(x, y, x+w, y)
            + label(x, y+36, code, 16, GOLD, family="mono")
            + label(x+51, y+38, title, 25, PAPER, family="title")
            + label(x, y+72, detail, 17, MUTED))

def registration(x, y, w, h, color=RULE):
    corners = [(x, y, 1, 1), (x+w, y, -1, 1), (x, y+h, 1, -1), (x+w, y+h, -1, -1)]
    return "".join(path(f"M{cx} {cy+16*dy}V{cy}h{16*dx}", color, 1.25)
                   for cx, cy, dx, dy in corners)

def orbit(x, y, rx, ry):
    return (oval(x, y, rx, ry, stroke="#362922")
            + oval(x, y, rx+12, ry+12, stroke="#30261f", extra='stroke-dasharray="1 13"')
            + line(x-rx-23, y, x-rx+14, y)
            + line(x+rx-14, y, x+rx+23, y)
            + diamond(x-rx-23, y, 2, GOLD)
            + diamond(x+rx+23, y, 2, GOLD))

def heart(variant="A", treatment="normal"):
    out = []
    for contour, openings in VESSELS:
        out += [path(contour, "#291318", 5, "url(#blood)"),
                path(contour, "#d18d76", 1.3, "url(#hatch)"),
                path(openings, PAPER, 1.25)]
    out += [path(HEART, "#09080a", 7, "url(#blood)"),
            path(HEART, "#dd9d87", 1.5, "url(#blood)"),
            path(HEART, "none", fill="url(#stipple)")]
    strokes = []
    for i in range(42):
        n = i * 3.1
        d = f"M{9+n*.42:.1f} {119+n:.1f}q{55+n*.36:.1f} {-75+n*.20:.1f} {116+n*.34:.1f} {-57+n*.05:.1f}"
        strokes.append(path(d, "#efb3a5" if i % 4 == 0 else "#d47766",
                            .53 if i % 4 else .98, extra=f'opacity="{.45 if i % 4 else .73}"'))
    for i in range(36):
        n = i * 3.4
        d = f"M{143+n*.18:.1f} {246-n*.06:.1f}q{57+n*.10:.1f} {-32-n*.27:.1f} {95+n*.12:.1f} {-107-n*.48:.1f}"
        strokes.append(path(d, "#ef9b8a", .85, extra=f'opacity="{.45 if i % 3 else .65}"'))
    for i in range(19):
        x, y = 53+i*3.1, 99+i*.95
        strokes.append(path(f"M{x:.1f} {y:.1f}q10 -23 {26+i*.55:.1f} -24", "#f8bc9c", .85, extra='opacity=".66"'))
    for i in range(22):
        x = 182 + i * 3.0
        y = 121 + i * .64
        d = f"M{x:.1f} {y:.1f}q-11 {20+i*.35:.1f} {-38+i*.65:.1f} {56-i*.62:.1f}"
        strokes.append(path(d, "#ca7961", .58, extra='opacity=".55"'))
    out.append(g("".join(strokes), extra='clip-path="url(#heart-clip)"'))
    veins = [
        "M144 90 C140 111 124 124 131 149 S167 175 165 198 Q163 228 150 248",
        "M134 148 Q108 142 95 167 Q90 178 77 184 M115 154 Q107 175 112 187",
        "M147 164 Q175 164 188 139 Q196 126 222 118 M184 147 Q205 155 206 171",
        "M164 196 Q186 195 196 175 M151 232 Q139 212 124 209 Q117 204 111 197",
        "M139 108 Q119 106 109 95 M97 162 Q80 155 67 160 M173 208 Q186 205 189 196",
    ]
    if variant == "B":
        veins[1] = "M136 147 Q100 126 82 143 Q72 155 65 173 M106 139 Q101 164 107 177"
        veins[2] = "M148 164 Q177 155 185 125 Q190 110 218 104 M180 139 Q207 148 213 159"
    elif variant == "C":
        veins[0] = "M146 88 Q153 116 147 136 Q139 148 151 168 Q167 191 154 213 L150 248"
        veins[3] = "M157 203 Q182 210 198 182 M154 222 Q137 211 128 193"
    for vein in veins:
        out += [path(vein, "#240d11", 5, extra='stroke-linecap="round"'),
                path(vein, "#d68a77", 1.35, extra='stroke-linecap="round"')]
    out += [path("M48 122q8 -30 41 -33q27 -4 45 17 M177 92q26 -4 48 16", "#f3bc9d", 1.2,
                 extra='stroke-dasharray="14 4 6 7"'),
            path("M115 224q17 14 29 32l5 10 6-12q8 -14 25 -29", "#814339", 1.1),
            path("M147 258q3 6 3 18q0 -12 4 -18", "#f2a18f", 1.3, "#7c221f")]
    if variant == "B":
        out += [path("M72 62q12 -11 25 -11l4 10q-14 1 -25 12Z", GOLD, 1.3, "url(#metal)"),
                path("M206 60q-3 13 4 27l10 -5q-7 -14 -3 -26Z", PAPER, 1.2, "url(#metal)"),
                path("M86 82q6 -7 15 -7M213 90l12 -4", GOLD, 1)]
    if variant == "C":
        out += [path("M142 228q3 13 7 25l8 -8l-4 18h-8l-8-24Z", GOLD, 1.05, "url(#metal)"),
                path("M144 262Q150 270 157 263", PAPER, 1.2)]
    if treatment == "enemy":
        return g("".join(out), extra='opacity=".76"')
    return "".join(out)

def blood_drops(x, y):
    return (path(f"M{x} {y-9}q7 9 0 13q-7 -4 0 -13Z", "#ff9a7f", .9, "#b54337")
            + path(f"M{x} {y+16}q6 8 0 10q-6 -3 0 -10Z", "#e87a66", .8, "#9d332c"))

def bottle_back(variant="A", grid=False):
    out = [
        path(BOTTLE, "#0a0809", 6, "#151316"),
        path(BOTTLE, "#b9aa9b", 2.4, "url(#glass)"),
        path(BOTTLE_INNER, "#877969", 1.1, "#141218"),
        path(BOTTLE_INNER, "none", fill="url(#grain)"),
        oval(159.5, 19, 101, 19, "#110e11", "#a99984", 1.9),
        oval(159.5, 19, 91, 12, "#080709", "#6d5b50", 1),
    ]
    if grid:
        grid_lines = []
        for i in range(6):
            grid_lines.append(line(30+i*52, 56, 30+i*52, 316, "#594b41" if i in (0,5) else "#413631"))
            grid_lines.append(line(30, 56+i*52, 290, 56+i*52, "#564940"))
        out.append(g("".join(grid_lines), extra='clip-path="url(#bottle-clip)"'))
    shadows = []
    for i in range(21):
        dx = i * 2
        shadows.append(path(f"M{24+dx} 70q{-14+dx*.35:.1f} 21 {-12+dx*.72:.1f} 44l{dx*.33:.1f} 160",
                            "#b09a7d", .62, extra=f'opacity="{.34-i*.010:.2f}"'))
        shadows.append(path(f"M{294-dx} 71q{12-dx*.28:.1f} 21 {13-dx*.69:.1f} 44l{-dx*.32:.1f} 160",
                            "#a79079", .60, extra=f'opacity="{.30-i*.009:.2f}"'))
    out.append(g("".join(shadows), extra='clip-path="url(#bottle-clip)"'))
    if variant == "B":
        out += [path("M45 72L24 100v185 M274 72l21 28v185", "#998573", 1.4),
                path("M23 291l17 18h239l16 -18", "#aa9781", 1.3)]
    return "".join(out)

def bottle_front(variant="A"):
    out = [
        path(BOTTLE, PAPER, 1.75, extra='opacity=".73"'),
        path("M60 16q0 24 56 24h89q53 -3 54 -24", "#715f53", 1.5),
        path("M58 18C92 38 225 38 263 18L262 27C237 45 81 46 60 27Z", PAPER, 1.05, "url(#metal)"),
        path("M61 23Q161 53 260 23", "#eee1cf", .9),
        path("M12 106v183q0 24 18 28h259q17 -2 22 -23V107", "#b89f8a", 1.2, extra='opacity=".63"'),
        path("M22 105q0 -27 29 -35 M16 274v20q0 16 11 18 M307 119v-10q0 -26 -19 -33 M289 318h-94", PAPER, 1.7),
        path("M14 305q10 16 43 15h205q32 1 45 -14", "#887366", 3.3),
        path("M18 315q15 10 47 8h195q32 -1 43 -9", PAPER, 1.10),
    ]
    if variant == "B":
        out += [path("M11 108l17 24 M309 108l-17 24 M14 307l21 -17 M306 307l-21 -17", "#e0c9a8", 1.7),
                path("M26 118l-1 157 M294 118v157", "#6f5b51", 2.1)]
    if variant == "C":
        out += [path("M58 26C90 52 228 51 263 26v14C230 65 92 65 58 40Z", GOLD, 1.2, "url(#metal)"),
                path("M61 37q99 43 200 -2", "#e6c79e", 1.0),
                path("M9 300q14 13 35 13h237q22 -2 31 -15v10q-8 20-30 22H37q-23 -2-28 -20Z", GOLD, 1.2, "url(#metal)"),
                path("M37 321h244", "#e6c79e", 1.3)]
        for x in range(90, 246, 24):
            out.append(diamond(x, 48 if 130 < x < 198 else 45, 2.6, GOLD, "#443323"))
    return "".join(out)

def liquid(y=273, amplitude=4):
    curve = f"M17 {y}q72 {-amplitude} 140 0t147 0V315H17Z"
    return g(path(curve, "none", fill="url(#vesselBlood)")
             + path(f"M17 {y}q72 {-amplitude} 140 0t147 0", "#f79680", 1.35)
             + path(curve, "none", fill="url(#stipple)"), extra='clip-path="url(#bottle-clip)"')

def item_base(contour, mouth, filled, color=PAPER):
    plate = path(contour, "#060608", 4, "#151115") + path(contour, color, 1.5, "url(#glass)")
    if filled:
        plate += path(filled, "#d48170", 1, "url(#vesselBlood)")
    plate += path(contour, "none", fill="url(#hatch)", extra='opacity=".52"') + mouth
    return plate

def item(name, state="dry"):
    active = state in ("full", "charging")
    if name == "tray":
        contour = "M-63 -12Q0 -25 63 -12L53 23Q0 32 -53 23Z"
        mouth = oval(0,-12,63,11,"#1d1317",PAPER,1.3) + oval(0,-12,55,7,"none","#a98b77")
        return item_base(contour,mouth,"") + path("M-50 21q50 9 100 0",PAPER,1)
    if name == "split":
        contour = "M-30-15 L-45-11 L-34 0 L-25 1 L-18 23 Q0 30 18 23 L25 1 L34 0L45-11L30-15Z"
        filled = "M-25 -2Q0 2 25-2L18 20Q0 27 -18 20Z" if active else ""
        return (item_base(contour, oval(0,-13,29,10,"#161218",PAPER,1.6)
                          + oval(0,-12,23,5,"#381e21" if active else "#09080a","#817063"), filled)
                + path("M-31 -12l-9 1l9 8M31 -12l9 1l-9 8M-16 20q16 5 32 -1", GOLD, 1.6))
    if name == "spout":
        contour = "M-30-13Q0-31 28-16 L44-9 L55-17 L45-1 L26 0Q20 24 0 28Q-24 24-29 0Z"
        filled = "M-25 -2Q0 0 24 -1Q19 21 0 25Q-19 21-25 -2Z" if active else ""
        return (item_base(contour, oval(0,-11,28,8,"#110e13",PAPER,1.4), filled)
                + path("M-20 12Q0 30 20 12M19-12l22 7l12 -10", GOLD, 1.4)
                + path("M-4 2l9 4l-9 4", PAPER, 1.2))
    if name == "bone":
        contour = "M-62 -13Q0 -26 62 -13L54 25Q0 35 -54 25Z"
        filled = "M-56 1Q0 11 56 1l-5 20q-51 10-102 0Z" if active else ""
        return (item_base(contour, oval(0,-13,62,11,"#1f1115",PAPER,1.4)
                           + oval(0,-14,54,5,"none","#a19083",.65), filled)
                + path("M-43 1q2 -7 10 -6l13 4v6h43q14 -7 19 1v8q-6 5-17 1h-45q-19 10-23 -1Z",
                       "#ebd6b1", 1.25, "url(#metal)")
                + path("M-54 20q55 11 109 0", PAPER, .9))
    if name == "bone_vertical":
        contour = "M-25-47Q0-58 25-47L23 53Q0 63 -23 53Z"
        filled = "M-21-20Q0-15 21-20l-2 70q-19 8-38 0Z" if active else ""
        mouth = oval(0,-47,25,9,"#21131a",PAPER,1.5) + oval(0,-47,20,5,"none","#a29185",.8)
        return (item_base(contour,mouth,filled)
                + path("M-12-18q-6 -8 2 -12h20q7 5 3 12L6-13v42l7 5q6 9-3 13h-20q-8 -4-4 -13l8-5v-42Z",
                       PAPER,1.4,"url(#metal)")
                + path("M-20 49q20 8 40 0",PAPER,1.1))
    if name == "sigil":
        contour = "M0-37L11-26L13-16L24-12L35 0L24 12L13 16L11 26L0 37L-11 26L-13 16L-24 12L-35 0L-24-12L-13-16L-11-26Z"
        return g(path(contour, "#111012", 5, "url(#metal)")
                 + path(contour, GOLD, 1.15, "url(#hatch)")
                 + diamond(0,0,20,"#745a43",GOLD)
                 + diamond(0,0,10,"#f1e3be","#2b2220")
                 + diamond(0,0,5,INK,GOLD)
                 + path("M0-32V-22M0 22v10M-30 0h10M20 0h10", PAPER, 1.15),
                 extra='opacity=".52"' if state == "wet" else "")
    if name == "claw":
        contour = "M0-28Q25-31 31-8L29 18 15 30 -13 30 -30 14 -31-8Q-26-26 0-28Z"
        filled = "M-26 1Q0 11 26 1l-5 16 -12 8h-19l-14 -10Z" if active else ""
        return (item_base(contour, oval(0,-16,27,11,"#111016","#b7a590",1.3), filled)
                + path("M-14 17q-3 -16 5 -22l3 10q0 -22 7 -23l-1 17q9 -20 15 -15l-6 16q10 -11 14 -10q-3 16 -11 21q-11 13 -26 6Z",
                       GOLD if active else "#b7a28b", 1.4, "url(#metal)")
                + (oval(0,0,40,36,"none",GOLD,2,extra='stroke-dasharray="23 8"') if active else ""))
    if name == "ward":
        contour = "M-35-18L-29-26H29L35-18L29 12Q20 28 0 34Q-20 28-29 12Z"
        filled = "M-28-7Q0 1 28-7l-6 18Q16 23 0 30Q-16 23 -22 11Z" if active else ""
        shield_line = path("M0-11l16 5V7Q9 17 0 20Q-9 17 -16 7V-6Z", GOLD, 1.6, "#392828")
        return (item_base(contour, oval(0,-19,31,9,"#161017",PAPER,1.4), filled)
                + shield_line + path("M-8 5l5 4 10 -10", PAPER, 1.4))
    raise ValueError(name)

def at(asset, x, y, s=1):
    return g(asset, f"translate({x} {y}) scale({s})")

def svg(body, h):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 {h}" width="1600" height="{h}">'
            '<style>text{font-family:"Microsoft YaHei",sans-serif} .title{font-family:SimSun,serif;font-weight:bold}'
            '.display{font-family:Georgia,serif}.mono{font-family:Consolas,monospace}</style>'
            f'<defs>{DEFS}</defs>{body}</svg>')


def heart_plate():
    h = 960
    body = header("01A", "心脏造型  /  常搏凡心", "固定正视、暗红肉面与同一单注水口 · 对照血管、箍件与心尖", h)
    options = [
        ("A", "开放血管", "裸露主动脉 · 放射细刻"),
        ("B", "双束银箍", "血管接口加箍 · 主体保留肉面"),
        ("C", "尖端护环", "收束心尖 · 加强注流锚点"),
    ]
    for i, (key, title, detail) in enumerate(options):
        x = 62+i*504
        body += orbit(x+232, 479, 196, 214)
        body += at(heart(key), x+3, 273, 1.55)
        body += blood_drops(x+235.5, 724)
        body += plaque(x, 780, 466, key, title, detail)
    body += line(548,244,548,860) + line(1052,244,1052,860)
    return svg(body, h)

def bottle_plate():
    h = 960
    body = header("01B", "宽口瓶造型  /  标准透明瓶", "固定瓶高、5×5 有效网格与宽口中心 · 对照厚玻璃、折面和束环", h)
    options = [
        ("A", "圆肩标准壁", "圆肩过渡 · 前口唇最清楚"),
        ("B", "折面加固", "边缘斜切 · 保留相同内腔"),
        ("C", "双箍加重", "口沿与瓶底厚箍 · 适合器材感"),
    ]
    for i, (key, title, detail) in enumerate(options):
        x = 62+i*504
        art = bottle_back(key, grid=True) + liquid(265) + bottle_front(key)
        body += registration(x+32,270,401,480) + at(art, x+20, 295, 1.33)
        body += plaque(x, 780, 466, key, title, detail)
        cap_x, cap_y = x+232, 295+265*1.33
        body += line(x+36,cap_y,x+18,cap_y,RED,1) + diamond(x+12,cap_y,3,RED)
        body += line(cap_x,267,cap_x,283,GOLD,1) + diamond(cap_x,267,3,GOLD)
    body += line(548,250,548,860) + line(1052,250,1052,860)
    return svg(body, h)

def footprint(x, y, cols, rows, tile=52):
    w,h = cols*tile,rows*tile
    return (box(x-w/2, y-h/2, w, h, "#161317", "#6d5b4c")
            + "".join(line(x-w/2+i*tile,y-h/2,x-w/2+i*tile,y+h/2) for i in range(1,cols))
            + "".join(line(x-w/2,y-h/2+i*tile,x+w/2,y-h/2+i*tile) for i in range(1,rows)))

def item_plate():
    h = 1140
    body = header("02", "器物与圣物", "同一占格比例 · 从杯口、斜嘴和空腔辨认功能", h)
    cards = [
        ("0001", "分流血刃杯", "同一单格内试短口与深血槽", "split", "VSL"),
        ("0003", "斜嘴导流皿", "左右款对照 · 一次只向一侧出流", "spout", "VSL"),
        ("0005", "重击骨锤", "横跨两列 / 竖占两行", "bone", "VSL"),
        ("0001", "洁净圣徽", "干态点亮 / 沾血熄灭", "sigil", "RLC"),
        ("0012", "深渊骨爪", "干态 / 浸没充能", "claw", "VSL"),
        ("0002", "凝血护盾杯", "蓄水中 / 满溢可点", "ward", "VSL"),
    ]
    for i, (code,title,description,name,kind) in enumerate(cards):
        x, y = 64+(i%3)*503, 253+(i//3)*395
        body += box(x,y,466,363,"#110f12","#514338")
        body += line(x+20,y+85,x+446,y+85)
        body += label(x+24,y+31,f"{kind}–{code}",14,GOLD,family="mono",extra='letter-spacing="2"')
        body += label(x+24,y+66,title,29,PAPER,family="title")
        body += label(x+24,y+335,description,17,MUTED)
        centers = [(x+126,y+194),(x+337,y+194)]
        options = {
            "split": [("dry", "双溢口", False), ("full", "深槽版", False)],
            "spout": [("dry", "右斜嘴", False), ("dry", "左斜嘴", True)],
            "bone": [("full", "横向 2×1", False), ("full", "纵向 1×2", True)],
            "sigil": [("dry", "干态", False), ("wet", "沾血", False)],
            "claw": [("dry", "干态", False), ("charging", "浸没充能", False)],
            "ward": [("dry", "蓄水中", False), ("full", "满溢待点", False)],
        }
        for j, (state,caption,alternate) in enumerate(options[name]):
            cx, cy = centers[j]
            cols,rows = ((1,2) if alternate else (2,1)) if name=="bone" else (1,1)
            body += footprint(cx,cy,cols,rows,102)
            art = item(name, state)
            if name == "spout" and alternate:
                art = g(art, "scale(-1 1)")
            if name == "bone" and alternate:
                art = item("bone_vertical",state)
            if name == "split" and j == 1:
                art = g(art, "scale(.91 1.22)")
            if name == "sigil" and j == 1:
                art += path("M-16 16q4 -14 18 -11q15 -7 19 7l-12 12Z", "#83453e", 1.2, "#642d2d",
                            extra='opacity=".70"')
            if name == "ward" and j == 1:
                art += path("M-45 -25h12m66 0h12v12m0 32v12H34m-66 0H-45V19m0 -32v-12", GOLD, 1.65)
            body += at(art,cx,cy,1.05)
            body += label(cx,y+314 if name=="bone" else y+270,caption,16,PAPER,"middle")
    return svg(body,h)

def bottle_item(name, col, row, state="dry", s=.46):
    return at(item(name,state), 4+52*col, 30+52*row, s)

def landing_boxes(left=134, y=108, span=2, color=GOLD):
    art = ""
    for i in range(span):
        x = left+i*52
        art += box(x+1,y+2,50,48,"#dfb99016",color,2)
        art += path(f"M{x+4} {y+14}v-8h9 m26 0h8v8 m0 24v8h-8m-26 0h-9v-8",color,1.9)
    return art

def pointer(x,y):
    return path(f"M{x} {y}l19 17l-9 -1l4 9l-5 3l-4 -10l-5 6Z",INK,1.8,PAPER)

def prep_contents(enemy=False):
    if enemy:
        return (liquid(263)
                + bottle_item("sigil",5,1,s=.44)
                + bottle_item("bone",2.5,2,"full",.56)
                + bottle_item("split",1,3,s=.38)
                + bottle_item("ward",2,5)
                + bottle_item("bone_vertical",5,4.5,"dry",.62)
                + bottle_item("claw",4,5,s=.44))
    body = (liquid(264)
            + bottle_item("sigil",1,1,s=.43)
            + bottle_item("ward",1,2)
            + bottle_item("spout",2,3,"full",.43)
            + bottle_item("bone",3.5,4,"full",.65)
            + bottle_item("claw",2,5,s=.42)
            + bottle_item("sigil",4,5,s=.39)
            + landing_boxes()
            + g(bottle_item("tray",3.5,2,s=.67),extra='opacity=".79"'))
    dash = 'stroke-dasharray="6 5" stroke-linecap="round"'
    routes = [
        "M160 11V121",
        "M147 128q-41 -13 -44 42v11",
        "M225 128q39 -16 39 36V265",
        "M123 180q31 4 35 42",
    ]
    for d in routes:
        body += path(d,"#42221e",5,extra=dash) + path(d,RED,2.5,extra=dash)
    body += arrow_down(160,88,RED,5) + arrow_down(104,171,RED,5) + arrow_down(264,228,RED,5)
    body += oval(264,264,13,3,"none",RED,1.4) + pointer(225,140)
    return body

def prep_scene():
    out = box(0,0,1600,900,"#0c0b0e","none") + box(0,0,1600,900,"url(#grain)","none")
    out += line(65,42,721,42) + line(879,42,1535,42) + label(800,47,"战前整备",23,PAPER,"middle","title")
    out += (at(heart(), 346, 45, .86)
            + path("M475 280L472 320",RED,2.8)
            + at(bottle_back(grid=True)+prep_contents()+bottle_front(),238,306,1.46)
            + at(heart(treatment="enemy"),1068,134,.68)
            + path("M1171 315L1171 373","#8d453c",1.8)
            + g(at(bottle_back(grid=True)+prep_contents(True)+bottle_front(),976,360,1.22),extra='opacity=".65"'))
    for x,y,title,stat,rate in [(595,130,"己方","60 / 60","2.0 L/s"),(1283,191,"敌方","60 / 60","1.8 L/s")]:
        out += label(x,y,title,17,MUTED) + box(x,y+13,96,52,"#171519","#60504a",3)
        out += label(x+10,y+35,stat,18,PAPER,family="mono") + label(x+10,y+55,rate,15,MUTED,family="mono")
    for i in range(5):
        y = 306+1.46*(56+i*52)
        out += line(222,y,249,y,DIM)+label(215,y+5,f"{50-i*10}L",12,MUTED,"end","mono")
    out += line(240,789,1357,789) + label(248,818,"暂存仓",16,MUTED)
    for i in range(4):
        x=248+i*66
        out += box(x,827,51,48,"#171318",RULE,4)
        if i < 2:
            out += at(item("split" if not i else "bone"),x+23,850,.32)
            out += box(x+37,865,4,4,GOLD,"none")
            if i: out += box(x+43,865,4,4,GOLD,"none")
    out += label(521,854,"[R]  旋转",17,MUTED)+box(1144,827,211,48,"#171318","#69564b",4)
    out += label(1249,857,"开战",18,PAPER,"middle","title")
    return out

def prep_diagram(x,y,title,mode):
    out = label(x,y,title,18,PAPER,family="title")
    out += box(x,y+15,142,137,"#161317","#56463e",3)
    for i in range(1,4):
        out += line(x+i*35,y+15,x+i*35,y+152)
        out += line(x,y+16+i*34,x+142,y+16+i*34)
    if mode in ("merge","gap"):
        first_x, second_x = x+53, x+(87 if mode=="merge" else 122)
        if mode == "merge":
            out += box(x+37,y+51,66,31,"#c9a38214",GOLD,4, 'stroke-width="2"')
        else:
            out += box(x+37,y+51,32,31,"none",GOLD,3)
            out += box(x+107,y+51,32,31,"none",GOLD,3)
            out += path(f"M{x+86} {y+19}v116",RED,2,extra='stroke-dasharray="6 4"')
            out += arrow_down(x+86,y+137,RED,6)
        out += at(item("split","full"),first_x,y+68,.32)
        out += at(item("ward","full"),second_x,y+68,.33)
    else:
        is_wet=mode=="wet"
        target=x+53 if is_wet else x+88
        out += path(f"M{target} {y+19}v{73 if is_wet else 117}",RED,2,extra='stroke-dasharray="6 4"')
        out += arrow_down(target,y+(94 if is_wet else 137),RED,6)
        if is_wet:
            out += diamond(x+53,y+113,19,"none",RED)
        out += at(item("sigil","wet" if is_wet else "dry"),x+53,y+115,.43)
    return out

def prep_plate():
    h=1020
    body=header("03","战前拖放  /  水路预览","固定双瓶机位 · 悬停时先看懂占格、溢流与圣物风险",h)
    body+=box(64,245,1122,644,"none",RULE)
    body+=at(prep_scene(),65,252,.698)
    body+=label(1220,280,"落位改变水路",24,PAPER,family="title")
    body+=prep_diagram(1220,327,"共边 · 合并","merge")+prep_diagram(1380,327,"留缝 · 泄水","gap")
    body+=label(1220,518,"融框范围跟随共边格位",15,MUTED)
    body+=line(1220,550,1525,550)
    body+=prep_diagram(1220,593,"圣徽 · 安全","safe")+prep_diagram(1380,593,"圣徽 · 淋血","wet")
    body+=label(1220,782,"预警锚定受影响的圣物",15,MUTED)
    body+=label(66,933,"落位高亮只占两格；左侧接续进斜嘴皿，右侧留空泄入底池。",19,MUTED)
    return svg(body,h)

def shield(mode):
    opacity = ".55" if mode == "impact" else ".9"
    contour="M0-29 L35-18V8Q23 33 0 41Q-23 33-35 8V-18Z"
    return g(path(contour, GOLD, 2.0,"#8a72543b")
             + g(box(-38,-30,76,72,"url(#hatch)","none"),extra='clip-path="url(#shield-clip)"')
             + path("M-17 4l11 12 22 -23",GOLD,2.4),extra=f'opacity="{opacity}"')

def ward_click_local(active):
    out=liquid(270 if active else 258)
    out+=bottle_item("split",2,1,"full",.42)
    out+=bottle_item("spout",4,2,"full",.43)
    out+=bottle_item("ward",2,3,"full" if active else "dry",.49)
    out+=bottle_item("bone",2.5,4,"dry",.53)
    out+=bottle_item("claw",5,5,"charging",.40)
    if active:
        out+=landing_boxes(82,160,1)
    else:
        out+=path("M97 198q-22 4 -22 24v39",RED,2.4,extra='stroke-dasharray="7 4"')+arrow_down(75,258,RED,5)
    return out

def enemy_core(active):
    body=liquid(284)+bottle_item("bone",2.5,3,"full" if active else "dry",.64)
    body+=bottle_item("split",4,3,"full" if active else "dry",.40)
    body+=bottle_item("ward",4,1,s=.45)+bottle_item("claw",2,5,s=.42)
    if active:
        body+=box(82,161,156,50,"#8c42372a",RED,3,'stroke-width="3" stroke-dasharray="11 4"')
        body+=diamond(158,155,5,RED)
    return body

def battle_frame(mode):
    out=box(0,0,466,360,"#100e12","#554339",3)
    out+=label(26,33,"己方",13,MUTED)+label(437,33,"敌方",13,MUTED,"end")
    out+=at(heart(),33,40,.42)+at(heart(treatment="enemy"),326,53,.35)
    out+=line(96,155,96,178,"#c05f52",1.7)+line(378,148,378,191,"#8d413a",1.45)
    out+=at(bottle_back(grid=True)+ward_click_local(mode=="warning")+bottle_front(),15,166,.51)
    out+=at(bottle_back(grid=True)+enemy_core(mode!="impact")+bottle_front(),308,185,.43)
    if mode=="warning":
        out+=line(337,253,279,122,RED,1,extra='stroke-dasharray="4 4"')
        out+=label(273,110,"攻心 1.5s",21,RED,"middle","title")+diamond(271,123,4,RED)
        out+=at(shield("normal"),215,231,.52)
        out+=label(216,279,"护盾杯就绪",15,GOLD,"middle")
        out+=line(180,245,75,262,GOLD,.9,extra='stroke-dasharray="3 5"')
    elif mode=="click":
        out+=at(shield("normal"),154,111,.70)
        out+=pointer(80,263)
        out+=oval(69,261,11,11,"none",GOLD,1.3,extra='stroke-dasharray="2 3"')
        out+=label(227,190,"护盾生效",17,GOLD,"middle")
        out+=line(170,145,195,173,GOLD,1,extra='stroke-dasharray="3 4"')
        out+=label(270,111,"攻心起手",17,RED,"middle","title")
    else:
        arc="M371 256C351 83 207 59 132 112"
        out+=path(arc,"#672529",8)+path(arc,RED,2.1)+path("M143 101l-12 12l16 2",RED,2.2)
        out+=at(shield("impact"),145,109,.70)+diamond(132,112,10,"#fa9b7a")
        out+=path("M118 99l-8 -11 M113 110l-12 -1 M116 122l-8 9 M146 97l9 -9",GOLD,1.5)
        out+=label(238,145,"护盾先承伤",17,GOLD,"middle")
    return out

def battle_plate():
    h=1090
    body=header("05","战中决策  /  预警与回应","同一机位的三个时刻 · 金色盾印标己方应对，深红上弧标敌方攻心",h)
    beats=[("01","敌方预警","核心炉进入 1.5s 起手，己方护盾杯已满。","warning"),
           ("02","左键触发","我方护盾先成形，活水蓄量泄入底池。","click"),
           ("03","攻心命中","上轨命中心脏附近，护盾优先承接伤害。","impact")]
    for i,(code,title,description,state) in enumerate(beats):
        x=64+i*503
        body+=at(battle_frame(state),x,252)
        body+=plaque(x,629,466,code,title,description)
    body+=box(64,741,713,251,"#100e12",RULE,4)+box(823,741,713,251,"#100e12",RULE,4)
    body+=label(87,786,"攻瓶轨  /  强灌",26,PAPER,family="title")
    body+=label(845,786,"合并炉  /  逐格回亮",26,PAPER,family="title")
    body+=at(bottle_back()+liquid(205)+bottle_front(),114,818,.43)
    body+=at(bottle_back()+liquid(276)+bottle_front(),500,832,.36)
    wave="M536 898Q476 863 430 905T330 917Q287 896 244 913"
    body+=path(wave,"#624073",8)+path(wave,VIOLET,2)
    body+=path("M257 900l-14 13l17 2",VIOLET,2.3)
    body+=line(121,930,239,930,"#b5a09d",.9,extra='stroke-dasharray="4 4"')
    body+=label(648,899,"命中目标瓶底",15,MUTED)
    body+=label(646,925,"液面抬升",15,VIOLET)
    for i in range(3):
        x=850+i*205
        body+= box(x,841,148,61,"#161218","#8c6a53",4)
        for j in range(3):
            body+=box(x+7+j*46,850,43,43,"#aa695737" if j<=i else "#1a161a",GOLD if j<=i else RULE,2)
            if j<=i:
                body+=diamond(x+29+j*46,873,9,GOLD)
        if i<2:
            body+=label(x+173,878,"→",22,MUTED,"middle")
        body+=label(x+73,935,("第一格","逐格合流","整体释放")[i],15,MUTED,"middle")
    return svg(body,h)

def render():
    plates = {
        "01a-heart-studies": heart_plate(),
        "01b-bottle-studies": bottle_plate(),
        "02-vessel-studies": item_plate(),
        "03-prep-flow": prep_plate(),
        "05-combat-telegraph": battle_plate(),
    }
    edge = Path("C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe")
    with sync_playwright() as pw:
        browser = pw.chromium.launch(
            executable_path=edge, args=["--disable-background-networking", "--no-first-run"]
        )
        page = browser.new_page(viewport={"width": 1600, "height": 1260})
        page.route("**/*", lambda route: route.abort())
        for name, drawing in plates.items():
            page.set_content(
                '<!doctype html><meta charset="utf-8">'
                '<style>html,body{margin:0;background:#0d0d0e}svg{display:block}</style>'
                + drawing
            )
            page.locator("svg").screenshot(path=OUT/f"{name}.png", animations="disabled")
        browser.close()

if __name__ == "__main__":
    render()
