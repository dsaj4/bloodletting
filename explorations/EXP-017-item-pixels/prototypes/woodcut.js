// Indexed, hard-edged drawing. Geometry is in 54 units per cell. Each plate is
// rasterised at its chosen resolution before the one-pixel cuts are struck.
const Woodcut = (() => {
  const ramps = {
    b: '24161a 432f29 73503b 9e7757 cfaa7a eacc9d ffe6b9 fff6da', // bone
    m: '100d15 251b24 41303a 604649 876860 ae9179 d7c09f f8e8c4', // iron
    g: '260f13 47271d 744124 a16235 c88b4b edb771 ffdd91 fff1c5', // brass
    v: '130e17 221524 3e2330 58313b 805052 ab7971 e4af8d ffe2ac', // hollow
    r: '300715 560a1a 810d20 b41223 d92128 f33a2f ff6744 ffaa70'  // blood
  };
  const swatch = { k: '#0b070e' };
  for (const [key, shades] of Object.entries(ramps)) {
    shades.split(' ').forEach((rgb, i) => swatch[key + i] = '#' + rgb);
  }

  function plate(width, height, density, level, engraved, draw) {
    const scale = density / 54, w = width * density, h = height * density;
    const cells = new Array(w * h);
    const fine = density === 54;
    let inside = false;
    const put = (x, y, col) => {
      if (x >= 0 && x < w && y >= 0 && y < h && (!inside || cells[y * w + x])) cells[y * w + x] = col;
    };
    // Scan pixel centres. Even/odd crossings allow pointed and concave planes.
    function polygon(col, ...xy) {
      const points = xy.map(q => q * scale);
      const ys = points.filter((_, i) => i % 2);
      for (let y = Math.floor(Math.min(...ys)); y < Math.max(...ys); y++) {
        const cuts = [];
        for (let i = 0, j = points.length - 2; i < points.length; j = i, i += 2) {
          const a = points[j + 1], b = points[i + 1];
          if ((a > y + .5) !== (b > y + .5)) {
            cuts.push(points[j] + (points[i] - points[j]) * (y + .5 - a) / (b - a));
          }
        }
        cuts.sort((a, b) => a - b);
        for (let j = 0; j < cuts.length; j += 2) {
          for (let x = Math.ceil(cuts[j] - .5); x + .5 < cuts[j + 1]; x++) put(x, y, col);
        }
      }
    }
    function oval(col, cx, cy, rx, ry = rx) {
      const a = Math.max(.66, rx * scale), b = Math.max(.66, ry * scale);
      const u = cx * scale, v = cy * scale;
      for (let y = Math.floor(v - b); y < v + b; y++) {
        const t = (y + .5 - v) / b;
        if (Math.abs(t) >= 1) continue;
        const dx = a * Math.sqrt(1 - t * t);
        for (let x = Math.ceil(u - dx - .5); x + .5 < u + dx; x++) put(x, y, col);
      }
    }
    function line(col, size, ...xy) {
      const d = Math.max(1, Math.round(size * scale));
      const snap = a => Math.round(a * scale - (d % 2) * .5);
      for (let i = 2; i < xy.length; i += 2) {
        const x = snap(xy[i - 2]), y = snap(xy[i - 1]);
        const dx = snap(xy[i]) - x, dy = snap(xy[i + 1]) - y;
        const n = Math.max(1, Math.abs(dx), Math.abs(dy));
        for (let j = 0; j <= n; j++) {
          const u = x + Math.round(dx * j / n), v = y + Math.round(dy * j / n);
          if (d === 1) put(u, v, col);
          else oval(col, (u + d % 2 * .5) / scale, (v + d % 2 * .5) / scale, d / scale / 2);
        }
      }
    }
    const stroke = (c, ...xy) => line(c, 1, ...xy);
    const burin = (c, ...xy) => {
      if (!engraved || !fine) return;
      inside = true;
      stroke(c, ...xy);
      inside = false;
    };
    // An inset is painted first as dark glass. Only its interior is liquid.
    function chamber(y0, y1, contour, highlight) {
      polygon('glass', ...contour);
      const lip = Math.round((y1 - (y1 - y0) * level) * scale);
      const xs = contour.filter((_, i) => !(i % 2));
      const min = Math.floor(Math.min(...xs) * scale), max = Math.ceil(Math.max(...xs) * scale);
      const ys = contour.filter((_, i) => i % 2);
      for (let y = Math.floor(Math.min(...ys) * scale); y < Math.max(...ys) * scale; y++) {
        for (let x = min; x < max; x++) {
          if (cells[y * w + x] !== 'glass') continue;
          const u = (x - min) / (max - min), v = (y / scale - y0) / (y1 - y0);
          const lit = .68 - Math.abs(u + v * .17 - .39) * 1.05;
          const tone = Math.max(1, Math.floor(2.6 + lit * 4 - 1.45 * v));
          const wet = level && y >= lip;
          let col = wet ? 'r' + (y === lip ? 6 : tone) : 'v' + Math.max(1, tone - 1);
          if (u < .08 || u > .89 || v > .91) col = wet ? 'r1' : 'v0';
          put(x, y, col);
        }
      }
      if (highlight) stroke('v6', ...highlight);
    }
    // The lip, collar and bolt are shared. Leave the cup hollow at every level.
    function intake(x, base, radius = 6) {
      const y = base - 5, r = radius;
      polygon('k', x-r,y, x+r,y, x+r-2,base+2, x-r+2,base+2);
      polygon('g2', x-r+1,y, x+r-1,y, x+r-3,base, x-r+3,base);
      stroke('g5', x-r+2,y, x-r+3,base-1);
      if (!fine) {
        const y0 = y + 2;
        line('k',3,x-r+2,y0,x+r-2,y0);
        stroke('g4', x-r+1,y0-2, x+r-2,y0-2);
        stroke('g3', x-r,y0, x-r+1,y0+2, x+r-2,y0+2, x+r-1,y0);
        stroke('b6', x-r+2,y0+2, x,y0+2);
        return;
      }
      oval('k', x,y, r+1,2.5);
      oval('g4', x,y, r,2);
      oval('k', x,y-.4, r-1,1.1);
      stroke('b6', x-r+1,y+1, x-1,y+1);
      burin('g6', x+1,y+1, x+r-2,y+1);
    }
    function bolt(x, y, r = 3) {
      oval('k',x,y,r+1);
      oval('g2',x,y,r);
      oval('g5',x-.5,y-.5,r*.74);
      if (fine) oval('b0',x+.25,y+.25,r*.42);
      stroke('b7', x-r*.55,y-r*.55, x,y-r*.72);
    }
    draw({p: polygon, o: oval, l: line, s: stroke, cut: burin, chamber, intake, bolt, fine});

    // One dark keyline. Etching only changes interior values, never the mask.
    const canvas = document.createElement('canvas');
    canvas.width = w; canvas.height = h;
    const g = canvas.getContext('2d');
    for (let i = 0; i < cells.length; i++) {
      const x = i % w, y = Math.floor(i / w);
      let col = cells[i];
      if (!col) {
        // Do not let the ink join two neighbouring items at a cell boundary.
        if (!x || !y || x === w-1 || y === h-1) continue;
        if (!(cells[i-1] || cells[i+1] || cells[i-w] || cells[i+w])) continue;
        col = 'k';
      } else if (engraved && col !== 'k') {
        const key = col[0], v = +col[1];
        const n = ((x * 91 + y * 37) ^ (x * y * 17 + 19)) & 31;
        // Interrupted parallel incisions in the half-tones, broken cross cuts
        // only in dark iron. The coarse block keeps its bright planes intact.
        const slash = (x + Math.floor(y * .82)) % (fine ? 3 : 5) === 0;
        const cross = (x - y) % 4 === 0;
        if (key === 'b' || key === 'm' || key === 'g') {
          if (v > 1 && v <= 6 && slash && n < (fine ? 24 : 14)) col = key + (v - (fine && v < 6 ? 2 : 1));
          else if (v < 4 && fine && cross && n < 21) col = key + Math.max(0,v - 1);
          else if (n === 2 && v > 1 && v < 6) col = key + (v + 1);
        }
      }
      g.fillStyle = swatch[col];
      g.fillRect(x, y, 1, 1);
    }
    return canvas;
  }
  return { plate, swatch: Object.freeze(swatch) };
})();
