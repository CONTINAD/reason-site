import { ART, REASONS } from './data.js';

const EASE = 'cubic-bezier(.22,1,.36,1)';
const reduce = matchMedia('(prefers-reduced-motion: reduce)');

export function initDial({ onChange }) {
  const stage = document.getElementById('stage');
  const knob = document.getElementById('knob');
  const turn = document.getElementById('knobTurn');
  const select_ = document.getElementById('reasonSelect');

  stage.style.setProperty('--ar', ART.ar);
  stage.style.setProperty('--kx', ART.kx * 100 + '%');
  stage.style.setProperty('--ky', ART.ky * 100 + '%');
  stage.style.setProperty('--ks', ART.ks * 100 + '%');

  // place the photo so the dial sits where the layout wants it
  const box = document.getElementById('dialwrap');
  const labelsEl = document.getElementById('dialLabels');
  const phone = matchMedia('(max-width: 1080px)');
  const GAP = 26;
  function layout() {
    const bw = box.clientWidth, bh = box.clientHeight;
    let H, cx, cy;
    if (phone.matches) {
      H = Math.min(bh * 0.33, (bw / 2 - 80) / 0.866 - 14) / ART.pr;   // plate radius; the side names keep 12px+ from the edge
      cx = bw / 2; cy = bh * 0.5;
    } else {
      // right column of the hero grid; the plate plus its names stays inside the 1120 column
      const col = Math.min(1120, bw - 48), colL = (bw - col) / 2;
      const lw = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--hero-left')) || 460;
      const rStart = colL + lw + 40, rW = col - lw - 40;
      const R = Math.max(150, Math.min(260, (rW / 2 - 84) / 0.866 - GAP, bh / 2 - GAP - 40));
      H = R / ART.pr;
      cx = rStart + rW / 2; cy = bh / 2;
    }
    const W = H * ART.ar;
    stage.style.width = W + 'px';
    stage.style.left = (cx - ART.kx * W) + 'px';
    stage.style.top = (cy - ART.ky * H) + 'px';
    // reason names ring the plate on the cobalt, just outside the rim, one per tick
    const L = cx - ART.kx * W, T = cy - ART.ky * H;
    const px = L + ART.pcx * W, py = T + ART.pcy * H;
    const rr = ART.pr * H + (phone.matches ? 14 : GAP);
    labels.forEach((b, i) => {
      const a = ART.angles[i] * Math.PI / 180, sn = Math.sin(a), cs = Math.cos(a);
      b.style.left = (px + rr * sn) + 'px';
      b.style.top = (py - rr * cs) + 'px';
      b.style.transform = `translate(${-50 + 50 * Math.sign(Math.round(sn * 10) / 10) * Math.min(1, Math.abs(sn) * 1.6)}%, ${-50 - 50 * cs}%)`;
    });
  }
  const labels = REASONS.map((r, i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.tabIndex = -1; b.className = 'dial-label'; b.textContent = r.name;
    b.addEventListener('click', () => select(i));
    labelsEl.appendChild(b);
    return b;
  });
  layout();
  addEventListener('resize', layout);

  let index = 0;
  let angle = ART.off;           // visual angle of the knob right now (without knobRot)
  let anim = null;
  const paint = (a) => { turn.style.transform = `rotate(${a + ART.knobRot}deg)`; };
  paint(angle);

  // read the knob's live angle so an interrupted turn continues from where it is
  function liveAngle() {
    const m = getComputedStyle(turn).transform;
    if (!m || m === 'none') return angle;
    const [a, b] = m.slice(7, -1).split(',').map(Number);
    let deg = Math.atan2(b, a) * 180 / Math.PI - ART.knobRot;
    while (deg - angle > 180) deg -= 360;
    while (angle - deg > 180) deg += 360;
    return deg;
  }

  function turnTo(target, { dur = 260, abs = false } = {}) {
    const from = anim ? liveAngle() : angle;
    // on a full-circle dial, take the short way round
    if (ART.wrap && !abs) target += 360 * Math.round((from - target) / 360);
    if (anim) anim.cancel();
    angle = target;
    paint(target);
    if (reduce.matches || Math.abs(target - from) < .01) { anim = null; return Promise.resolve(); }
    const dir = Math.sign(target - from);
    const over = target + dir * Math.min(5, Math.abs(target - from) * .14);
    anim = turn.animate([
      { transform: `rotate(${from + ART.knobRot}deg)` },
      { transform: `rotate(${over + ART.knobRot}deg)`, offset: .62 },
      { transform: `rotate(${target + ART.knobRot}deg)` },
    ], { duration: dur, easing: EASE });
    const a = anim;
    return a.finished.then(() => { if (anim === a) anim = null; }).catch(() => {});
  }

  function paintSeg() {
    labels.forEach((l, i) => l.classList.toggle('is-on', i === index));
    if (select_ && select_.value !== REASONS[index].id) select_.value = REASONS[index].id;
  }
  document.fonts?.ready.then(layout);

  function select(i, { silent = false, dur } = {}) {
    const n = REASONS.length;
    i = ART.wrap ? ((i % n) + n) % n : Math.max(0, Math.min(n - 1, i));
    index = i;
    paintSeg();
    turnTo(ART.angles[i], { dur });
    if (!silent) onChange(REASONS[i].id);
  }

  // drag to turn: the knob clicks into the nearest detent as you pass it
  let drag = null;
  const center = () => { const r = knob.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
  const pAngle = (e, c) => Math.atan2(e.clientX - c[0], -(e.clientY - c[1])) * 180 / Math.PI;
  knob.addEventListener('pointerdown', (e) => {
    const c = center();
    drag = { c, base: angle, last: pAngle(e, c), acc: 0 };
    knob.setPointerCapture(e.pointerId); knob.classList.add('is-grab');
  });
  knob.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const a = pAngle(e, drag.c);
    let d = a - drag.last; if (d > 180) d -= 360; if (d < -180) d += 360;
    drag.last = a; drag.acc += d;
    const raw = drag.base + drag.acc;
    const dist = (t) => { let d = Math.abs(t - raw); if (ART.wrap) { d %= 360; d = Math.min(d, 360 - d); } return d; };
    let best = 0;
    ART.angles.forEach((t, i) => { if (dist(t) < dist(ART.angles[best])) best = i; });
    if (best !== index) select(best, { dur: 200 });
  });
  const end = () => { drag = null; knob.classList.remove('is-grab'); };
  knob.addEventListener('pointerup', end);
  knob.addEventListener('pointercancel', end);

  // scroll wheel on the knob steps one detent at a time
  let wheelAcc = 0, wheelT = 0;
  knob.addEventListener('wheel', (e) => {
    e.preventDefault();
    wheelAcc += e.deltaY || e.deltaX;
    const now = performance.now();
    if (Math.abs(wheelAcc) > 30 && now - wheelT > 140) {
      select(index + Math.sign(wheelAcc)); wheelAcc = 0; wheelT = now;
    }
  }, { passive: false });

  // entrance: from the off position, click through detents to the first reason
  async function enter() {
    paintSeg();
    const home = ART.angles[0];
    if (reduce.matches) { angle = home; paint(angle); return; }
    // one full turn, clicking through every detent, landing on the first reason
    const steps = [];
    if (ART.wrap) {
      const gaps = ART.angles.map((a, i) => (ART.angles[(i + 1) % ART.angles.length] - a + 360) % 360);
      let a = home - 360; steps.push(a);
      for (let i = 0; i < ART.angles.length; i++) { a += gaps[i]; steps.push(a); }
    } else {
      for (let a = ART.off; a < home; a += 30) steps.push(a);
      steps.push(home);
    }
    angle = steps.shift(); paint(angle);
    await new Promise((r) => setTimeout(r, 500));
    for (let k = 0; k < steps.length; k++) {
      const last = k === steps.length - 1;
      await turnTo(steps[k], { dur: last ? 320 : 150, abs: true });
      if (!last) await new Promise((r) => setTimeout(r, 45));
    }
  }

  return { select: (id, o) => select(REASONS.findIndex((r) => r.id === id), o), enter, get index() { return index; } };
}
