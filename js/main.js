import { REASONS, EXAMPLE } from './data.js';
import { initDial } from './dial.js';
import { initStory } from './story.js';
import { makeOdo, rollOdo } from './odo.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const money = (n) => '$' + (n >= 100 ? Math.round(n).toLocaleString('en-US') : n.toFixed(2));

const state = { name: '', ticker: '', img: '', reason: 'pays', share: 20 };
const reasonOf = () => REASONS.find((r) => r.id === state.reason);

/* ---------- reasons bento ---------- */
const ORDER = ['pays', 'bitcoin', 'defends', 'computes', 'trains', 'burns'];
const bento = $('#bento');
for (const id of ORDER) {
  const r = REASONS.find((x) => x.id === id);
  const el = document.createElement('article');
  el.className = 'rcard';
  el.dataset.r = id;
  const sizes = '(max-width: 760px) 112px, (max-width: 1080px) 46vw, 350px';
  el.innerHTML = `
    <div class="rcard__img"><img src="img/${id}-800.webp" srcset="img/${id}-480.webp 480w, img/${id}-800.webp 800w, img/${id}-1024.webp 1024w" sizes="${sizes}" alt="" loading="lazy" width="1024" height="1024"></div>
    <div class="rcard__txt">
      <h3 class="rcard__name">${r.name}<button type="button" class="rcard__use" data-pick="${id}">Pick ${r.name}</button></h3>
      <p class="rcard__line">${r.line}</p>
      <div class="rcard__rx">
        <span class="rcard__rxh">Last receipt</span>
        <div class="rrow" role="group" aria-label="${r.rx} receipt: waiting for the first run, no transaction yet">
          <span class="rrow__k">${r.rx}</span><span class="rrow__s"><i aria-hidden="true"></i>Waiting for first run</span><span class="rrow__tx">No tx yet</span>
        </div>
      </div>
    </div>`;
  el.addEventListener('click', (e) => {
    if (e.target.closest('a')) return;
    pick(id);
  });
  bento.appendChild(el);
}
function pick(id) {
  setReason(id);
  document.getElementById('top').scrollIntoView({ behavior: reduce.matches ? 'auto' : 'smooth', block: 'start' });
}

/* ---------- dial ---------- */
const dial = initDial({ onChange: (id) => { state.reason = id; render(); } });

/* ---------- composer ---------- */
const sel = $('#reasonSelect');
sel.innerHTML = REASONS.map((r) => `<option value="${r.id}">${r.name}</option>`).join('');
sel.addEventListener('change', () => setReason(sel.value));
function setReason(id) { state.reason = id; dial.select(id, { silent: true }); render(); }

const name = $('#name'), ticker = $('#ticker'), share = $('#share');
name.addEventListener('input', () => { state.name = name.value.trim(); render(); });
ticker.addEventListener('input', () => {
  const v = ticker.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10);
  if (v !== ticker.value) { const p = ticker.selectionStart; ticker.value = v; ticker.setSelectionRange(p, p); }
  state.ticker = v; render();
});
share.addEventListener('input', () => { state.share = Number(share.value); render(); });

// image: square centre crop onto a canvas, reused across the page
const drop = $('#drop'), file = $('#file'), cv = $('#avatar');
function loadFile(f) {
  if (!f || !f.type.startsWith('image/')) return;
  const url = URL.createObjectURL(f);
  const im = new Image();
  im.onload = () => {
    const s = Math.min(im.naturalWidth, im.naturalHeight);
    const ctx = cv.getContext('2d');
    ctx.clearRect(0, 0, cv.width, cv.height);
    ctx.drawImage(im, (im.naturalWidth - s) / 2, (im.naturalHeight - s) / 2, s, s, 0, 0, cv.width, cv.height);
    state.img = cv.toDataURL('image/jpeg', .88);
    drop.classList.add('has-img');
    URL.revokeObjectURL(url);
    render();
  };
  im.src = url;
}
file.addEventListener('change', () => loadFile(file.files[0]));
['dragenter', 'dragover'].forEach((t) => drop.addEventListener(t, (e) => { e.preventDefault(); drop.classList.add('is-over'); }));
['dragleave', 'drop'].forEach((t) => drop.addEventListener(t, (e) => { e.preventDefault(); drop.classList.remove('is-over'); }));
drop.addEventListener('drop', (e) => loadFile(e.dataTransfer.files[0]));

function planSentence() {
  const r = reasonOf();
  const t = state.ticker ? '$' + state.ticker : '';
  const who = t ? `${t}'s` : "your coin's";
  const keep = state.share === 0 ? 'You keep 0%. All of it runs the engine.' : `You keep ${state.share}%.`;
  return `Every 5 minutes, ${who} creator fees ${r.does(t)}. ${keep}`;
}
function perDay() { return EXAMPLE.volume * EXAMPLE.fee * (1 - state.share / 100); }

function render() {
  const r = reasonOf();
  const eng = 100 - state.share;
  const t = state.ticker ? '$' + state.ticker : '$TICKER';
  sel.value = state.reason;
  $('#shareOut').textContent = state.share + '%';
  share.style.setProperty('--p', (state.share / 50) * 100 + '%');
  share.setAttribute('aria-valuetext', `${state.share}% to the dev, ${eng}% to the engine`);
  $('#engPct').textContent = eng + '%';
  $('#devPct').textContent = state.share + '%';
  $('#planText').textContent = planSentence();
  $('#planEx').innerHTML = `Example at $100K daily volume and a 0.30% creator fee: about <b class="num">${money(perDay())} a day</b> ${r.dest}.`;

  // echo into the story
  $$('[data-name]').forEach((e) => { e.textContent = state.name || 'Your coin'; });
  $$('[data-tick]').forEach((e) => { e.textContent = t; });
  $$('[data-reason]').forEach((e) => { e.textContent = r.name; });
  $$('[data-plan]').forEach((e) => { e.textContent = planSentence(); });
  $$('[data-rimg-lg]').forEach((e) => { const src = `img/${r.id}-800.webp`; if (!e.src.endsWith(src)) { e.srcset = `img/${r.id}-480.webp 480w, img/${r.id}-800.webp 800w`; e.src = src; } });
  $$('[data-rimg]').forEach((e) => { const src = `img/${r.id}-480.webp`; if (!e.src.endsWith(src)) e.src = src; });
  $$('[data-eng]').forEach((e) => { e.textContent = eng + '%'; });
  $$('[data-dev]').forEach((e) => { e.textContent = state.share + '%'; });
  $$('[data-eng-bar]').forEach((e) => { e.style.width = eng + '%'; });
  $$('[data-job]').forEach((e) => { e.textContent = r.job; });
  $$('[data-job-done]').forEach((e) => { e.textContent = r.done; });
  const claim = EXAMPLE.volume * EXAMPLE.fee / EXAMPLE.runsPerDay;
  $$('[data-run-claim]').forEach((e) => { e.textContent = money(claim); });
  $$('[data-run-spend]').forEach((e) => { e.textContent = money(claim * eng / 100); });
  $('#perRun').textContent = money(claim * eng / 100);
  const letter = (state.ticker || state.name || 'R').charAt(0).toUpperCase();
  $$('[data-av]').forEach((e) => {
    e.style.backgroundImage = state.img ? `url(${state.img})` : '';
    e.textContent = state.img ? '' : letter;
  });
}

/* copy turns into a check */
const copy = $('#copyPlan');
copy.addEventListener('click', async () => {
  const txt = planSentence() + ' ' + $('#planEx').textContent;
  try { await navigator.clipboard.writeText(txt); } catch { /* clipboard blocked: still confirm the action visually */ }
  copy.classList.add('is-done'); copy.querySelector('.copy__t').textContent = 'Copied';
  clearTimeout(copy._t);
  copy._t = setTimeout(() => { copy.classList.remove('is-done'); copy.querySelector('.copy__t').textContent = 'Copy'; }, 1600);
});

/* "Start a coin" lands on the composer and focuses the first field */
$$('[data-to-composer]').forEach((a) => a.addEventListener('click', (e) => {
  e.preventDefault();
  $('#start').scrollIntoView({ behavior: reduce.matches ? 'auto' : 'smooth', block: 'start' });
  setTimeout(() => name.focus({ preventScroll: true }), reduce.matches ? 0 : 500);
}));

/* ---------- nav tone follows the section under it ---------- */
const nav = $('.nav');
const toned = $$('main > section, .foot');
let raf = 0;
function tone() {
  raf = 0;
  const y = nav.offsetHeight;
  const s = toned.find((el) => { const r = el.getBoundingClientRect(); return r.top <= y && r.bottom > y; });
  nav.classList.toggle('is-paper', !!s && s.dataset.tone === 'paper');
}
addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(tone); }, { passive: true });
tone();

/* ---------- rules odometers ---------- */
const odos = $$('[data-odo]');
odos.forEach((o) => makeOdo(o, o.dataset.odo));
new IntersectionObserver((entries, io) => {
  if (entries.some((e) => e.isIntersecting)) {
    if (!reduce.matches) odos.forEach((o, i) => rollOdo(o, { delay: i * 120, dur: 1300 }));
    io.disconnect();
  }
}, { threshold: .5 }).observe($('.rules__strip'));

/* ---------- board tabs ---------- */
const tabs = $('#boardTabs');
const tabList = [{ id: 'all', name: 'All' }, ...REASONS];
tabs.innerHTML = tabList.map((r, i) => `<button type="button" role="tab" aria-selected="${i === 0}" data-tab="${r.id}" tabindex="${i === 0 ? 0 : -1}">${r.name}</button>`).join('');
tabs.addEventListener('click', (e) => {
  const b = e.target.closest('[data-tab]'); if (!b) return;
  $$('[data-tab]', tabs).forEach((x) => { x.setAttribute('aria-selected', x === b); x.tabIndex = x === b ? 0 : -1; });
  const r = REASONS.find((x) => x.id === b.dataset.tab);
  $('#emptyT').textContent = r ? `No ${r.name} coins yet. First launches open soon.` : 'First launches open soon.';
});
tabs.addEventListener('keydown', (e) => {
  const bs = $$('[data-tab]', tabs); const i = bs.indexOf(document.activeElement);
  if (i < 0) return;
  const n = e.key === 'ArrowRight' ? (i + 1) % bs.length : e.key === 'ArrowLeft' ? (i - 1 + bs.length) % bs.length : -1;
  if (n >= 0) { e.preventDefault(); bs[n].focus(); bs[n].click(); }
});

/* ---------- go ---------- */
render();
initStory();
dial.enter();
