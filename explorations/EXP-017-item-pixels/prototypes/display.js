'use strict';
// Independent, static study. Only the original plate and worn glass are sampled
// from the fixed build. No network, simulation, node imports or game globals.
const items = {
  bell: {
    name: '小丧钟', id: '0034', w: 1, h: 1, u: 0, x: 1, y: 1,
    forms: ['阔口', '悬架'], cue: '看钟舌是否露出钟口，支架是否贴住钟身。'
  },
  axe: {
    name: '断桅斧', id: '0028', w: 2, h: 1, u: 54, x: 0, y: 0,
    forms: ['弧刃', '钩刃'], cue: '切到剪影，看哪一版的斧头更沉。'
  },
  bird: {
    name: '母鹈鹕', id: '0021', w: 1, h: 2, u: 162, x: 2, y: 0,
    forms: ['收颈', '探喙'], cue: '留意喙尖与喉囊之间的空隙。'
  },
  whale: {
    name: '鲸落', id: '0053', w: 3, h: 1, u: 216, x: 0, y: 2,
    forms: ['七肋', '五肋'], cue: '留意肋骨间的空隙和下颌的开合。'
  }
};

const $ = selector => document.querySelector(selector);
const all = selector => document.querySelectorAll(selector);
const state = {
  item: 'axe', mode: 'form', form: 0, res: 54, fill: .5,
  size: innerWidth < 1106 || innerHeight < 856 ? 62 : 86, water: 'dry', shadow: false, grid: false, detail: 0, version: 1
};

function columns() {
  const { mode, form, res } = state;
  const names = items[state.item].forms;
  const result = [{ title: '原版', density: 54, original: true }];
  for (let i = 0; i < 2; i++) {
    const shape = mode === 'form' ? i : form;
    const title = (shape ? '乙' : '甲') + ' · ' +
      (mode === 'finish' ? ['块面', '木刻'][i] : names[shape]);
    result.push({
      title, shape, density: mode === 'density' ? [27,54][i] : res,
      engraving: mode !== 'finish' || i === 1
    });
  }
  return result;
}

function surface(width, height) {
  const out = document.createElement('canvas');
  out.width = width;
  out.height = height;
  out.getContext('2d').imageSmoothingEnabled = false;
  return out;
}

function stamp(id, spec, fill, shadow = false) {
  const { w, h, u } = items[id];
  let out;
  if (spec.original) {
    out = surface(w * 54, h * 54);
    out.getContext('2d').drawImage($('#source'), u, fill * 216, out.width, out.height,
      0, 0, out.width, out.height);
  } else {
    out = Woodcut.plate(w, h, spec.density, fill, spec.engraving,
      pen => Plates[id](pen, spec.shape === 1));
  }
  if (shadow) {
    const ctx = out.getContext('2d');
    ctx.globalCompositeOperation = 'source-in';
    ctx.fillStyle = '#ecd4a5';
    ctx.fillRect(0,0,out.width,out.height);
  }
  return out;
}

// Equal footprint in every column, with an integer step even on the coarse plate.
function enlarge(box, img, density) {
  const perCell = Math.min(box.clientWidth * density / img.width, box.clientHeight * density / img.height);
  const step = Math.max(1, Math.floor(perCell / 54)) * (54 / density);
  const out = surface(img.width * step, img.height * step), ctx = out.getContext('2d');
  ctx.drawImage(img, 0,0,out.width,out.height);
  if (state.grid) {
    ctx.fillStyle = step < 4 ? '#ffe1b515' : '#ffe1b528';
    for (let x = 0; x < out.width; x += step) ctx.fillRect(x,0,1,out.height);
    for (let y = 0; y < out.height; y += step) ctx.fillRect(0,y,out.width,1);
  }
  box.replaceChildren(out);
  return step;
}

function renderDetail() {
  const spec = columns()[state.detail];
  $('#detailTitle').textContent = items[state.item].name + ' · ' + spec.title;
  const step = enlarge($('.lens'),stamp(state.item,spec,state.fill,state.shadow),spec.density);
  $('#zoom').textContent = spec.density + ' px / 格　× ' + step;
}

function drawProof(i, spec, img) {
  const panel = $('#proofs').children[i];
  const step = enlarge(panel.querySelector('.drawing'), img, spec.density);
  panel.querySelector('strong').textContent = spec.title;
  panel.querySelector('.legend span').textContent = spec.density + ' px / 格　× ' + step;
  panel.setAttribute('aria-label', '放大查看' + items[state.item].name + '，' + spec.title + '，每格' + spec.density + '像素');
}

// Reframe the shared glass around a square 3×3 test arrangement. One native
// canvas unit equals one CSS px. The liquid mask never changes the item fill.
function drawRack(rack, spec, sprites) {
  const d = state.size, grid = 3 * d, width = 4 * d + 10;
  const left = (width - grid) / 2, top = left + 3;
  const frame = rack.querySelector('.glass'), canvas = rack.querySelector('canvas');
  canvas.width = canvas.height = width;
  frame.style.width = width + 'px';
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  const scale = d / 99, jar = $('#jar');
  const glass = () => ctx.drawImage(jar, Math.round(width/2 - 225*scale), Math.round(width/2 - 237*scale),
    Math.round(448*scale), Math.round(464*scale));
  glass();
  ctx.save();
  ctx.translate(left, top);
  ctx.fillStyle = '#09070ead';
  ctx.fillRect(-1,-1,grid+2,grid+2);
  for (let j = 0; j <= 3; j++) {
    ctx.fillStyle = '#05040a';
    ctx.fillRect(j*d-1,0,3,grid);
    ctx.fillRect(0,j*d-1,grid,3);
    ctx.fillStyle = '#ba948643';
    ctx.fillRect(j*d+1,0,1,grid);
    ctx.fillRect(0,j*d+1,grid,1);
    for (let k = 0; k <= 3; k++) ctx.fillRect(j*d-1,k*d-1,3,3);
  }

  for (const [key, item] of Object.entries(items)) {
    const x = item.x * d, y = item.y * d, w = item.w * d, h = item.h * d;
    const hit = rack.querySelector('[data-pick="' + key + '"]');
    Object.assign(hit.style, {
      left: left+x+'px', top: top+y+'px', width: w+'px', height: h+'px'
    });
    hit.setAttribute('aria-pressed', String(key === state.item));
    hit.setAttribute('aria-label', '查看' + item.name + '放大图');
    const img = sprites[key];
    ctx.shadowBlur = 5;
    ctx.shadowOffsetY = 3;
    ctx.shadowColor = '#050309';
    ctx.drawImage(img,x,y,w,h);
    ctx.shadowColor = 'transparent';
  }

  const target = items[state.item];
  if (state.water !== 'dry') {
    const y = state.water === 'full' ? -3 : d*(target.y + target.h/2);
    const base = grid + 9;
    ctx.beginPath();
    ctx.roundRect(-5, -10, grid + 10, grid + 19, d * .18);
    ctx.clip();
    const colour = ctx.createLinearGradient(0,y,0,base);
    colour.addColorStop(0,'#d51c2c65');
    colour.addColorStop(.11,'#a7072280');
    colour.addColorStop(.92,'#60051899');
    colour.addColorStop(1,'#320210c4');
    ctx.fillStyle = colour;
    ctx.fillRect(-5,y,grid+10,base-y);
    // Static meniscus with small broken reflections at the glass.
    for (let x = -5; x < grid+5; x += 2) {
      const rise = Math.max(0, 3 - Math.floor(Math.min(x+5,grid+5-x)/3));
      const shine = (x * 7 + 91) % 43;
      ctx.fillStyle = '#c82432bb';
      ctx.fillRect(x,y-rise,2,3+rise);
      ctx.fillStyle = shine < 10 ? '#ff9c6bb3' : '#ef4b38b0';
      ctx.fillRect(x,y-rise,2,1);
      if (shine < 4) ctx.fillRect(x,y+4,3,1);
    }
  }
  ctx.restore();
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  ctx.globalAlpha = .29;
  glass();
  ctx.restore();

  // Selection marks stay above the static waterline.
  ctx.fillStyle = '#f6c377';
  for (const dx of [0,1]) for (const dy of [0,1]) {
    const x = left + d * (target.x + dx * target.w);
    const y = top + d * (target.y + dy * target.h);
    ctx.fillRect(x,y,dx ? -8 : 8,dy ? -1 : 1);
    ctx.fillRect(x,y,dx ? -1 : 1,dy ? -8 : 8);
  }
  rack.querySelector('.rackName').textContent = (spec.original ? '原版' : (spec.shape ? '乙' : '甲') +
    (state.mode === 'finish' ? spec.engraving ? ' · 木刻' : ' · 块面' : '')) + '　' + spec.density + ' px / 格';
}

function select(id) {
  state.item = id;
  paint();
}
const choices = ['mode','fill','form','res','water','size','version'];

function paint() {
  const item = items[state.item];
  document.body.dataset.itemView = state.item;
  const compact = innerWidth < 815 || (state.size === 86 && innerWidth < 1106);
  $('#versions').hidden = !compact;
  document.body.classList.toggle('compact', compact);
  $('#formChoice').hidden = state.mode === 'form';
  $('#resolution').hidden = state.mode === 'density';
  for (const [i, button] of all('[data-form]').entries()) {
    button.textContent = (i ? '乙 · ' : '甲 · ') + item.forms[i];
  }
  for (const button of all('[data-item]')) {
    button.setAttribute('aria-pressed', String(button.dataset.item === state.item));
  }
  for (const key of choices) {
    for (const button of all('[data-' + key + ']')) {
      button.setAttribute('aria-pressed', String(button.dataset[key] === String(state[key])));
    }
  }
  for (const flag of ['grid','shadow']) $('#' + flag).setAttribute('aria-pressed', String(state[flag]));
  for (const button of all('[data-fill]')) button.disabled = state.shadow;
  $('#caption').textContent = state.mode === 'form' ? item.cue :
    state.mode === 'density' ? '固定器形和刻法，对照每格 27 与 54 像素。' :
    '固定器形和密度，比较整块明暗与木刻排线。';
  $('#footnote').textContent = '1600 × 900 背包基准　·　' + (state.size === 86 ? '标准透明瓶' : '细颈血漏瓶')
    + '格宽　·　3 × 3 试排';
  columns().forEach((spec,i) => {
    const proof = $('#proofs').children[i], rack = $('#racks').children[i];
    $('#versions').children[i].textContent = spec.title + '　' + spec.density;
    proof.hidden = rack.hidden = compact && state.version !== i;
    if (proof.hidden) return;
    const sprites = {};
    for (const key in items) sprites[key] = stamp(key,spec,state.fill,state.shadow);
    drawProof(i,spec,sprites[state.item]);
    drawRack(rack,spec,sprites);
  });
  if ($('dialog').open) renderDetail();
}

function setup() {
  for (const [key, item] of Object.entries(items)) {
    const button = document.createElement('button');
    button.className = 'item';
    button.dataset.item = key;
    button.onclick = () => select(key);
    const art = stamp(key,{shape:0,density:54,engraving:true},.5);
    const w = item.w * 44 / item.h, icon = surface(w,44);
    icon.getContext('2d').drawImage(art,0,0,w,44);
    const label = document.createElement('span');
    label.textContent = item.name;
    const small = document.createElement('small');
    small.textContent = 'VSL-' + item.id + '　' + item.w + '×' + item.h;
    label.append(small);
    button.append(icon,label);
    $('#items').append(button);
  }
  const dialog = $('dialog');
  for (let i = 0; i < 3; i++) {
    const proof = $('#proof').content.firstElementChild.cloneNode(true);
    proof.onclick = () => {
      state.detail = i;
      dialog.showModal();
      renderDetail();
    };
    $('#proofs').append(proof);
    const rack = $('#rack').content.firstElementChild.cloneNode(true);
    for (const key in items) {
      const button = document.createElement('button');
      button.dataset.pick = key;
      button.onclick = () => select(key);
      rack.querySelector('.glass').append(button);
    }
    $('#racks').append(rack);
  }
  function page(direction) {
    state.detail = (state.detail + direction + 3) % 3;
    renderDetail();
  }
  $('#prev').onclick = () => page(-1);
  $('#next').onclick = () => page(1);
  $('#close').onclick = () => dialog.close();
  dialog.onkeydown = e => {
    if (e.key === 'ArrowLeft') page(-1);
    if (e.key === 'ArrowRight') page(1);
  };
  for (const flag of ['shadow','grid']) {
    $('#' + flag).onclick = () => {
      state[flag] = !state[flag];
      if (state.shadow && state.mode === 'finish') state.mode = 'form';
      paint();
    };
  }
  for (const key of choices) {
    for (const button of all('[data-' + key + ']')) {
      button.onclick = () => {
        const value = button.dataset[key];
        state[key] = typeof state[key] === 'number' ? Number(value) : value;
        if (key === 'mode' && state.mode === 'finish') state.shadow = false;
        paint();
      };
    }
  }
  let pending;
  window.addEventListener('resize', () => {
    cancelAnimationFrame(pending);
    pending = requestAnimationFrame(paint);
  });
  paint();
}
window.addEventListener('load', setup);
