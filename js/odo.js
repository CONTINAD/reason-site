// Odometer digits: each digit is a column of 0-9 x3 that rolls to the nearest copy.
const CELLS = 30;

export function makeOdo(el, value) {
  el.textContent = '';
  el._cols = [];
  el.setAttribute('role', el.getAttribute('role') || 'text');
  for (const ch of String(value)) {
    if (/\d/.test(ch)) {
      const d = document.createElement('span'); d.className = 'odo__d';
      const col = document.createElement('span');
      for (let i = 0; i < CELLS; i++) { const c = document.createElement('span'); c.textContent = i % 10; col.appendChild(c); }
      const w = document.createElement('span'); w.className = 'odo__w'; w.textContent = ch;
      d.append(w, col); el.appendChild(d); col._w = w;
      const idx = 10 + Number(ch);
      col.style.transform = `translateY(${-idx}em)`;
      col._idx = idx;
      col.addEventListener('transitionend', () => {
        // settle back into the middle copy without animating
        const n = col._idx % 10 + 10;
        if (n !== col._idx) { col.style.transition = 'none'; col._idx = n; col.style.transform = `translateY(${-n}em)`; col.offsetHeight; col.style.transition = ''; }
      });
      el._cols.push(col);
    } else {
      const s = document.createElement('span'); s.className = 'odo__sep'; s.textContent = ch; el.appendChild(s);
    }
  }
  el.setAttribute('aria-label', String(value));
}

export function setOdo(el, value) {
  const digits = String(value).replace(/\D/g, '');
  el._cols.forEach((col, i) => {
    const d = Number(digits[i]);
    const cands = [d, d + 10, d + 20];
    let best = cands[0];
    for (const c of cands) if (Math.abs(c - col._idx) < Math.abs(best - col._idx)) best = c;
    col._idx = best;
    if (col._w) col._w.textContent = d;
    col.style.transform = `translateY(${-best}em)`;
  });
  el.setAttribute('aria-label', String(value));
}

// Spin every digit through a full turn and land on its value.
export function rollOdo(el, { delay = 0, dur = 1100 } = {}) {
  el._cols.forEach((col, i) => {
    const d = col._idx % 10;
    col.style.transition = 'none';
    col._idx = d + 20; col.style.transform = `translateY(${-col._idx}em)`;
    col.offsetHeight;
    col.style.transition = `transform ${dur}ms cubic-bezier(.22,1,.36,1) ${delay + i * 90}ms`;
    col._idx = d + 10; col.style.transform = `translateY(${-col._idx}em)`;
    setTimeout(() => { col.style.transition = ''; }, delay + dur + i * 90 + 50);
  });
}
