function installLegacy(sheets) {
  // Never set card.tide. The engine uses it for different rules and dimensions.
  const forms = Voyage.forms, byNumber = new Map(), ready = [];
  const has = forms.has, cast = Voyage.engraved;
  function load(data, width, height) {
    const img = new Image();
    img.src = 'data:image/webp;base64,' + data;
    ready.push(img.decode().then(() => {
      if (img.naturalWidth !== width || img.naturalHeight !== height)
        throw Error('Unexpected sheet dimensions ' + img.naturalWidth + 'x' + img.naturalHeight);
    }));
    return img;
  }
  forms.legacy = n => byNumber.has(n);
  const feet = new Map();
  // Match the waterline and shop hanger to the bottom of the new cast.
  forms.legacyFoot = n => {
    if (!feet.has(n)) {
      const image = Voyage.cast(BL.cards[n].id, 0);
      const w = image.width, ctx = image.getContext('2d');
      const rgba = ctx.getImageData(0, 0, w, w).data;
      for (let i = w*w-1; i >= 0; i--) {
        if (rgba[4*i+3] < 128) continue;
        feet.set(n, (Math.floor(i/w)+1)/w - .5);
        break;
      }
    }
    return feet.get(n);
  };
  const entries = [];
  for (const card of BL.cards.slice(1)) {
    const item = sheets[card.id];
    if (!item || card.tide) continue;
    const span = card.wide ? 2 : 1, px = card.wide ? 136 : 108;
    const rack = item.rack.map((data, turn) =>
      load(data, 54 * (turn ? 1 : span), 108 * (turn ? span : 1)));
    const orbit = load(item.orbit, px, 19 * px);
    const full = item.full && load(item.full, px, 19 * px);
    entries.push([card.n, {span, rack, orbit, full}]);
  }
  function plate(n, cell, yaw, turn, paid = false) {
    const set = byNumber.get(n);
    const frame = !paid && (yaw === .05 || yaw === .067) ? null : 9 + Math.round(Math.sin(yaw) * 9);
    const key = ['legacy', n, cell, +turn, frame, +paid].join('/');
    if (!cache.has(key)) {
      const img = frame == null ? set.rack[+turn] : paid ? set.full : set.orbit;
      if (cache.size >= 128) cache.delete(cache.keys().next().value);
      cache.set(key, view(img, set.span, cell, frame));
    }
    return cache.get(key);
  }
  // Switch every consumer at once. Until then r2 provides all fallback art.
  Promise.all([...pending, ...ready]).then(() => {
    if (entries.length !== 17) throw Error('Card IDs no longer match');
    for (const [n, set] of entries) byNumber.set(n, set);
    const render = forms.render;
    forms.has = n => byNumber.has(n) || has(n);
    forms.render = function(n, cell = 100, yaw = .05, turn = false) {
      if (!byNumber.has(n)) return render.apply(this, arguments);
      return plate(n, cell, yaw, !!(turn && BL.cards[n].wide));
    };
    Voyage.engraved = function(id, yaw = 0) {
      if (id === 'filled') return plate(9, 108, yaw, false, true).paint(1);
      return cast.apply(this, arguments);
    };
  }).catch(error => console.warn('旧卡图集读取失败，沿用上一版', error));
}
