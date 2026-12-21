"""Offline pixel trial. Keep the first A/B study reproducible."""
import base64
import hashlib

import build

OUT = build.HERE / 'pixel'
FONT = next((OUT / 'fonts').glob('*.woff2'))
DIGEST = '16783b4599928e20fff825fdcf93a67782b371e9593640cb171e3a3dcf901f68'


def transform(s, duel):
    # Only the parent carries the font bytes. The preloaded frame reuses that style.
    style = (build.HERE / 'pixel.css').read_text('utf8')
    prefix = '<style>' + style + '</style>'
    if duel:
        prefix += """<script>document.head.append(parent.document.getElementById('pixelFont').cloneNode(true))</script>"""
    else:
        data = FONT.read_bytes()
        assert hashlib.sha256(data).hexdigest() == DIGEST
        licenses = sorted((OUT / 'fonts').rglob('*.txt'))
        notices = '\n'.join(f.read_text('utf8').rstrip() for f in licenses)
        prefix += '<script type="text/plain" id="fontNotices">' + notices + '</script>'
        prefix += ('<style id="pixelFont">@font-face{font-family:EbbPixel;font-weight:100 900;'
                   'src:url(data:font/woff2;base64,' + base64.b64encode(data).decode() +
                   ') format("woff2");font-display:swap}</style>')
    prefix += """<script>document.fonts.load('24px EbbPixel', '引航灯').catch(()=>{})</script>"""
    s = build.once(s, '</head>', prefix + '</head>')
    switch = (build.HERE / 'pixel-switch.js').read_text('utf8')
    s = build.once(s, '<script>// The main document', '<script>' + switch + '</script>\n<script>// The main document')
    s = build.once(s, "'B · 统一'", "(root.hasAttribute('data-full-pixel')?'D · 像素正文':'C · 像素标题')")
    s = s.replace('[AB] · (统一|原版)', '[ACD] · (像素标题|像素正文|原版)').replace('[F2]', '[F2/F3]').replace(r'\[F2\]', r'\[F2\/F3\]')
    s = s.replace(build.NAME, 'EbbPixel, '+build.NAME).replace(build.COPY, 'EbbPixel, '+build.COPY)
    if not duel:
        # Measure and draw with the same face, including after an F3 switch.
        full = "document.documentElement.hasAttribute('data-full-pixel')"
        s = build.once(s, "const key="+build.B+"+':'", "const key="+full+"+':'+ "+build.B+"+':'")
        s = build.once(s, ":'EbbPixel, "+build.COPY+"'", f":role==='copy'&&!{full}?'{build.COPY}':'EbbPixel, {build.COPY}'")
        s = build.once(s, "?'400 ':'600 ')+size+("+build.B+"?'px EbbPixel, ",
                       "?'400 ':'600 ')+size+("+build.B+"&&!"+full+"?'px "+build.COPY+"':"+build.B+"?'px EbbPixel, ")
    return s


if __name__ == '__main__':
    data = build.build(transform)
    (OUT / 'play.html').write_bytes(data)
    print(len(data),hashlib.sha256(data).hexdigest(),flush=True)
