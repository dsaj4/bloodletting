// One clock for the main scene, the nested duel and its post-hit handoff.
const reviewStart = window.reviewStart = parent.desk.start();
const reviewTime = window.reviewTime = (() => {
  let real = performance.now(), stamp = 0, speed = 1, stopped = false;
  let queue = [], timers = [];
  const now = () => stamp;
  function paint(delta) {
    stamp += delta;
    const batch = queue;
    queue = [];
    const due = timers.filter(t => t.at <= stamp);
    timers = timers.filter(t => t.at > stamp);
    for (const task of due) task.fn();
    for (const fn of batch) fn(stamp);
  }
  function loop(ms) {
    const dt = Math.min(100, Math.max(0, ms - real));
    real = ms;
    requestAnimationFrame(loop);
    if (!stopped) paint(dt * speed);
  }
  requestAnimationFrame(loop);
  return {
    now,
    frame(fn) { queue.push(fn); },
    after(fn, delay) { timers.push({fn, at:stamp + delay}); },
    set(paused, rate) {
      real = performance.now();
      speed = rate;
      stopped = paused;
      ActAudio.reviewMute(paused || document.hidden);
    },
    step() { if (stopped) paint(1000 / 60); }
  };
})();
window.addEventListener('keydown', e => parent.desk.key(e), true);
window.addEventListener('error', e => parent.desk.error(window, e.message));
