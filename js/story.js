import { makeOdo, setOdo } from './odo.js';

const STEP_MS = 6000;
const TITLES = ['New coin', 'pump.fun launch', 'Engine', 'Receipts'];
const reduce = matchMedia('(prefers-reduced-motion: reduce)');

export function initStory() {
  const steps = [...document.querySelectorAll('#steps button')];
  const scenes = [...document.querySelectorAll('.scene')];
  const btn = document.getElementById('playPause');
  const title = document.getElementById('winTitle');
  const cd = document.getElementById('cd');
  const checks = [...document.querySelectorAll('#checks li')];
  const lock = document.querySelector('[data-lock]');
  const stamp = document.querySelector('.stamp');
  makeOdo(cd, '05:00');

  let cur = 0, bar = null, paused = reduce.matches, inView = false, timers = [];
  const clear = () => { timers.forEach(clearTimeout); timers.forEach(clearInterval); timers = []; };
  const later = (fn, ms) => timers.push(setTimeout(fn, ms));

  function run(i) {
    clear();
    if (i === 1) { lock.classList.remove('is-shut'); later(() => lock.classList.add('is-shut'), 700); }
    if (i === 2) {
      let s = 300; setOdo(cd, '05:00');
      checks.forEach((c) => c.classList.remove('is-done', 'is-now'));
      timers.push(setInterval(() => { s = s > 1 ? s - 1 : 300; setOdo(cd, `0${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`); }, 1000));
      checks.forEach((c, k) => {
        later(() => c.classList.add('is-now'), 500 + k * 1100);
        later(() => { c.classList.remove('is-now'); c.classList.add('is-done'); }, 1050 + k * 1100);
      });
    }
    if (i === 3) {
      const t = new Date();
      document.querySelector('[data-now]').textContent = `${String(t.getHours()).padStart(2, '0')}:${String(t.getMinutes()).padStart(2, '0')}`;
      const rc = document.getElementById('receipt'); rc.classList.remove('is-in'); rc.offsetWidth; rc.classList.add('is-in');
      stamp.classList.remove('is-hit'); stamp.classList.add('is-arm');
      later(() => { stamp.classList.remove('is-arm'); stamp.offsetWidth; stamp.classList.add('is-hit'); }, 820);
    }
  }

  function go(i, { user = false } = {}) {
    cur = (i + steps.length) % steps.length;
    steps.forEach((s, k) => { if (k === cur) s.setAttribute('aria-current', 'step'); else s.removeAttribute('aria-current'); });
    scenes.forEach((s, k) => s.classList.toggle('is-on', k === cur));
    title.textContent = TITLES[cur];
    run(cur);
    if (bar) bar.cancel();
    steps.forEach((s) => { s.querySelector('.story__bar i').style.transform = 'scaleX(0)'; });
    const fill = steps[cur].querySelector('.story__bar i');
    bar = fill.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: STEP_MS, easing: 'linear', fill: 'forwards' });
    bar.onfinish = () => go(cur + 1);
    sync();
  }

  function sync() {
    if (!bar) return;
    if (!paused && inView) bar.play(); else bar.pause();
    btn.setAttribute('aria-pressed', paused ? 'true' : 'false');
    btn.querySelector('.pp__t').textContent = paused ? 'Play' : 'Pause';
  }

  steps.forEach((s, k) => s.addEventListener('click', () => go(k, { user: true })));
  btn.addEventListener('click', () => { paused = !paused; sync(); });

  new IntersectionObserver(([e]) => { inView = e.isIntersecting; sync(); }, { threshold: .35 }).observe(document.querySelector('.story'));
  go(0);
  // the story is paused while off screen, so step 1 always starts when it's seen
  return { go };
}
