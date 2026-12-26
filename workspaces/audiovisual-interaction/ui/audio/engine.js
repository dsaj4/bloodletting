// One user-activated context in the top document. The reserved combat frame is silent.
'use strict';
const ActAudio = window.ActAudio = (() => {
  const key = 'bloodletting.first-act.mix.v1';
  const defaults = {music: 65, fx: 84, beds: 46, muted: false};
  const levels = {...defaults};
  const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (saved) {
      for (const id of ['music','fx','beds'])
        if (Number.isFinite(saved[id])) levels[id] = clamp(saved[id], 0, 100);
      levels.muted = saved.muted === true;
    }
  } catch {} // File origins and private windows may prohibit storage.
  function save() {
    try { localStorage.setItem(key, JSON.stringify(levels)); } catch {}
  }

  let ctx, master, shade, duck, limiter, failed = false, hidden = document.hidden;
  let bellState, display, planned = {}, serial = 0;
  const cache = new Map(), shots = new Set(), locked = new Map(), memo = new Map();
  const buses = {}, loops = {music: null, beds: null}, pending = {};
  const now = () => ctx.currentTime;
  const enabled = () => !!ctx && !levels.muted && !failed;
  const audible = () => enabled() && !hidden;
  const level = bus => (levels[bus] / 100) ** 1.45;
  const bufferKind = name => ActBank[name][0];
  function reflect() {
    bellState?.(enabled());
    display?.();
    document.getElementById('duel')?.contentWindow?.updateSoundButton?.();
  }
  function fail(err) {
    if (failed) return;
    failed = true;
    console.warn('声音不可用，游戏可继续。', err);
    reflect();
  }
  function gain(target, value) {
    const node = ctx.createGain();
    node.gain.value = value;
    node.connect(target);
    return node;
  }
  function glide(param, value, length = .04) {
    const t = now();
    if (typeof param.cancelAndHoldAtTime === 'function') param.cancelAndHoldAtTime(t);
    else {
      const cur = param.value;
      param.cancelScheduledValues(t);
      param.setValueAtTime(cur, t);
    }
    param.linearRampToValueAtTime(value, t + length);
  }
  function protectPeaks(input) {
    // A compressor has a finite attack. Keep a linear pass band, then round
    // the tops of coincident hits. Scale before lookup to retain +/-4 headroom.
    const ceiling = ctx.createWaveShaper();
    const curve = new Float32Array(16385);
    const knee = .54, margin = .265;
    for (let i=0;i<curve.length;i++) {
      const x = 8 * i / (curve.length-1) - 4;
      const excess = Math.abs(x) - knee;
      curve[i] = excess <= 0 ? x : Math.sign(x) * (knee + margin*Math.tanh(excess/margin));
    }
    ceiling.curve = curve;
    ceiling.oversample = '2x';
    input.connect(gain(ceiling, .25));
    ceiling.connect(ctx.destination);
  }
  function setup() {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) throw Error('此浏览器未提供 Web Audio');
    ctx = new Audio({latencyHint: 'interactive'});
    limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -9;
    limiter.knee.value = 7;
    limiter.ratio.value = 9;
    limiter.attack.value = .0025;
    limiter.release.value = .115;
    protectPeaks(limiter);
    master = gain(limiter, .93);
    duck = gain(master, 1);
    shade = ctx.createBiquadFilter();
    shade.type = 'lowpass';
    shade.frequency.value = 16600;
    shade.Q.value = -.8;
    shade.connect(duck);
    buses.music = gain(shade, level('music'));
    buses.fx = gain(master, level('fx'));
    buses.beds = gain(master, level('beds'));
    ctx.onstatechange = () => { if (ctx.state === 'closed') fail('音频输出已关闭'); };
  }
  function load(name) {
    if (!name || !ctx || failed) return Promise.resolve(null);
    if (cache.has(name)) {
      const entry = cache.get(name);
      cache.delete(name);
      cache.set(name, entry);
      return entry;
    }
    const [kind, encoded] = ActBank[name];
    const bytes = typeof Uint8Array.fromBase64 === 'function'
      ? Uint8Array.fromBase64(encoded) : Uint8Array.from(atob(encoded), c => c.charCodeAt(0));
    const decoded = ctx.decodeAudioData(bytes.buffer).catch(err => {
      console.warn('声音未能解码', name, err);
      return null;
    });
    cache.set(name, decoded);
    // Long scores are evicted in playback order. Buffer sources keep their own refs.
    if (kind !== 'fx') {
      const ofKind = [...cache.keys()].filter(k => bufferKind(k) === kind);
      if (ofKind.length > 2) cache.delete(ofKind[0]);
    }
    return decoded;
  }
  function unlock() {
    if (levels.muted || failed || hidden) return false;
    const first = !ctx;
    try {
      if (first) setup();
      if (ctx.state === 'suspended' || ctx.state === 'interrupted')
        ctx.resume().catch(err => { if (err.name !== 'NotAllowedError') fail(err); });
      if (first) {
        // Decode short, interactive sounds ahead of the first two long loops.
        for (const cue of ['bell','page','gate','seat','touch']) load(cue);
        reflect();
        applyScene();
      }
      return true;
    } catch (err) {
      fail(err);
      return false;
    }
  }
  const fadeOut = (voice, seconds) => {
    if (!voice?.source || voice.ending) return;
    voice.ending = true;
    glide(voice.env.gain, 0, seconds);
    voice.source.stop(now() + seconds + .006);
  };
  function cancel(tag, seconds = .038) {
    for (const v of shots) {
      if (tag && v.tag !== tag) continue;
      shots.delete(v);
      fadeOut(v, seconds);
    }
  }
  function dip(amount = .71, hold = .21) {
    if (!audible() || !levels.fx) return;
    const t = now();
    glide(duck.gain, Math.min(duck.gain.value, amount), .031);
    duck.gain.setValueAtTime(amount, t + hold);
    duck.gain.linearRampToValueAtTime(1, t + hold + .324);
  }

  // No raw pointer hover sounds. Batch multiple same-frame impacts and keep attacks bounded.
  function fx(name, options = {}) {
    if (!audible() || !levels.fx || !name) return;
    const {pan=0, volume=1, rate=1, delay=0, gap=.055, tag='', key=name, priority=0} = options;
    const at = now();
    if (at - (locked.get(key) ?? -10) < gap) return;
    locked.set(key, at);
    if (shots.size >= 18) {
      const victim = [...shots].find(v => v.priority <= priority);
      if (!victim) return;
      shots.delete(victim);
      fadeOut(victim, .018);
    }
    const v = {name, tag, priority};
    shots.add(v);
    load(name).then(buf => {
      if (!buf || !shots.has(v) || !audible() || now() > at+delay+.34) {
        shots.delete(v);
        return;
      }
      const src = v.source = ctx.createBufferSource();
      src.buffer = buf;
      src.playbackRate.value = rate;
      const env = v.env = gain(buses.fx, volume);
      const position = ctx.createStereoPanner?.();
      if (position) {
        position.pan.value = clamp(pan, -.86, .86);
        src.connect(position).connect(env);
      } else src.connect(env);
      src.onended = () => {
        shots.delete(v);
        src.disconnect();
        position?.disconnect();
        env.disconnect();
      };
      src.start(Math.max(now(), at+delay));
    });
  }
  function stopLoop(bus, seconds) {
    const old = loops[bus];
    if (!old) return;
    const offset = (now() - old.start + old.offset) % old.span;
    memo.set(old.name, Math.max(0, offset));
    fadeOut(old, seconds);
    loops[bus] = null;
  }
  function stream(bus, name, volume, fade, startAt) {
    const old = loops[bus];
    const ticket = ++serial;
    pending[bus] = ticket;
    if (!name || !levels[bus]) {
      stopLoop(bus, fade);
      return;
    }
    if (old?.name === name && startAt == null) {
      glide(old.env.gain, volume, fade);
      return;
    }
    load(name).then(buf => {
      if (pending[bus] !== ticket || !audible()) return;
      stopLoop(bus, fade);
      if (!buf) return;
      const src = ctx.createBufferSource();
      const env = gain(buses[bus], 0);
      src.buffer = buf;
      // The encoder carries the last and first eighth-second on either side of the loop.
      const guard = .125, span = buf.duration - 2*guard;
      src.loop = true;
      src.loopStart = guard;
      src.loopEnd = guard + span;
      const start = now();
      const offset = (startAt ?? memo.get(name) ?? 0) % span;
      src.connect(env);
      src.onended = () => { src.disconnect(); env.disconnect(); };
      src.start(start, guard + offset);
      env.gain.setValueAtTime(0, start);
      env.gain.linearRampToValueAtTime(volume, start + fade);
      loops[bus] = {name, source:src, env, span, start, offset};
    });
  }
  function applyScene() {
    if (!audible()) return;
    const {music, bed, score=1, air=1, fade=.78, cutoff=16600, start} = planned;
    glide(shade.frequency, cutoff, Math.min(.39,fade));
    stream('music',music,score,fade,start);
    stream('beds',bed,air,Math.min(fade,.65));
    delete planned.start;
  }
  function scene(config) {
    planned = {...config};
    applyScene();
    display?.();
  }
  function silence() {
    if (!ctx) return;
    cancel();
    locked.clear();
    for (const bus of ['music','beds']) {
      pending[bus] = ++serial;
      stopLoop(bus, .052);
    }
    glide(duck.gain, 1);
    glide(master.gain, 0, .043);
  }
  function mute(value) {
    levels.muted = value;
    save();
    if (value) silence();
    else {
      const warm = !!ctx;
      if (unlock() && warm) {
        glide(master.gain, .93);
        applyScene();
      }
    }
    reflect();
    return !enabled();
  }
  function toggle() {
    const muted = mute(enabled());
    if (!muted) fx('bell',{volume:.71,priority:1});
    return muted;
  }
  function set(bus, n) {
    if (!Object.hasOwn(defaults,bus) || bus==='muted' || !Number.isFinite(n)) return;
    const before = levels[bus];
    levels[bus] = clamp(n,0,100);
    save();
    if (ctx && !failed) {
      glide(buses[bus].gain,level(bus));
      if (bus==='fx' && !levels.fx) cancel();
      if (bus!=='fx' && (!levels[bus] || !before)) applyScene();
    }
    display?.();
  }
  function visibility(off) {
    if (off === hidden) return;
    hidden = off;
    if (!ctx || failed) return;
    if (hidden) {
      cancel();
      locked.clear();
      ctx.suspend().catch(()=>{});
    } else if (enabled()) {
      unlock();
      applyScene();
    }
  }
  document.addEventListener('visibilitychange', () => visibility(document.hidden));
  window.addEventListener('pagehide', () => visibility(true));
  window.addEventListener('pageshow', () => visibility(document.hidden));
  return {unlock, scene, fx, dip, cancel, toggle, set,
    warm(...names) { if (audible()) names.forEach(load); },
    subscribe(fn) { bellState = fn; },
    panel(fn) { display = fn; reflect(); },
    restore() { for (const id of ['music','fx','beds']) set(id,defaults[id]); },
    get levels() { return {...levels}; },
    get enabled() { return enabled(); },
    get failed() { return failed; },
    get current() { return planned.music || ''; }
  };
})();
