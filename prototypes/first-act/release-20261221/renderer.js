// Inside the main page, just before Voyage.prime(). Keep legacy and enemy art.
const original = Voyage.forms.render;
const cache = new Map();
const pending = [];
function loadPlate(data) {
  const img = new Image();
  img.src = 'data:image/webp;base64,' + data;
  pending.push(img.decode());
  return img;
}
const plates = new Map(Object.entries(atlas).map(([id, item]) =>
  [Number(id), {rack: item.rack.map(loadPlate), orbit: loadPlate(item.orbit)}]));
Voyage.forms.render = function(n, cell=100, yaw=.05, turn=false) {
  const card = BL.cards[n];
  const set = plates.get(card?.tide);
  if (!set) return original.apply(this, arguments);
  const rotated = !!(turn && card.wide);
  const frame = yaw === .05 || yaw === .067 ? null : 9 + Math.round(Math.sin(yaw) * 9);
  const image = frame == null ? set.rack[Number(rotated)] : set.orbit;
  if (!image.complete || !image.naturalWidth) return original.apply(this, arguments);
  const key = [n, cell, +rotated, frame].join('/');
  if (!cache.has(key)) {
    if (cache.size >= 128) cache.delete(cache.keys().next().value);
    cache.set(key, view(image, Math.max(card.w, card.h), cell, frame));
  }
  return cache.get(key);
};
Promise.all(pending).then(() => {
  document.querySelector('#ebbShelf[open] button[aria-pressed=true]')?.click();
}).catch(error => {
  Voyage.forms.render = original;
  console.warn('墨绘图集读取失败，保留原画', error);
});
