'use strict';
// Bråkpizzan: fractions as pizza – serve, compare, equivalent fractions, and a quiz. Lgr22 MA.4-6.1.1, MA.4-6.1.5.
const frac = (n, d) => `<span class="frac"><b>${n}</b><span>${d}</span></span>`;
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
// a pizza in n slices; `on` the slices that are shaded (an array of booleans or a count)
function pizza(svg, n, on, onTap) {
  const NS = 'http://www.w3.org/2000/svg'; svg.innerHTML = '';
  const crust = document.createElementNS(NS, 'circle'); crust.setAttribute('r', '104'); crust.setAttribute('fill', '#d99a4e'); svg.append(crust);
  const sel = Array.isArray(on) ? on : Array.from({ length: n }, (_, i) => i < on);
  for (let i = 0; i < n; i++) {
    const a0 = (i / n) * 2 * Math.PI - Math.PI / 2; const a1 = ((i + 1) / n) * 2 * Math.PI - Math.PI / 2; const r = 94;
    const p = document.createElementNS(NS, 'path');
    p.setAttribute('d', n === 1 ? `M0 -${r}A${r} ${r} 0 1 1 0 ${r}A${r} ${r} 0 1 1 0 -${r}Z` : `M0 0L${r * Math.cos(a0)} ${r * Math.sin(a0)}A${r} ${r} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${r * Math.cos(a1)} ${r * Math.sin(a1)}Z`);
    p.setAttribute('fill', sel[i] ? '#f2c14e' : '#f7e7c6'); p.setAttribute('stroke', '#8a4b1c'); p.setAttribute('stroke-width', '3');
    if (sel[i]) { p.classList.add('on'); }
    if (onTap) { p.setAttribute('role', 'button'); p.setAttribute('aria-label', `Bit ${i + 1}`); p.addEventListener('click', () => onTap(i)); }
    svg.append(p);
    if (sel[i]) for (let k = 0; k < 2; k++) { const m = (a0 + a1) / 2 + (k - 0.5) * (a1 - a0) * 0.35; const rr = 40 + k * 22;
      const c = document.createElementNS(NS, 'circle'); c.setAttribute('cx', rr * Math.cos(m)); c.setAttribute('cy', rr * Math.sin(m)); c.setAttribute('r', n > 10 ? 6 : 9); c.setAttribute('fill', '#c0392b'); c.setAttribute('pointer-events', 'none'); svg.append(c); }
  }
}
const mini = (n, k) => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '-110 -110 220 220'); pizza(s, n, k); return s; };
const GUESTS = ['🧒', '👵', '🧑‍🚒', '👩‍🍳', '🧑‍🚀', '🐻', '🦊', '👨‍🎤'];
const BANK = [
  ['Hur mycket är 1/4 av 20 kronor?', '5 kr', '4 kr', '10 kr', '80 kr', '20 delat i 4 lika delar = 5.'],
  ['Vilket bråk är lika mycket som 0,5?', '1/2', '1/5', '5/1', '2/5', '0,5 = en halv = 50 %.'],
  ['Hur många procent är 3/4?', '75 %', '34 %', '3,4 %', '43 %', '1/4 = 25 %, så 3/4 = 75 %.'],
  ['Vilket är störst?', '2/3', '1/2', '3/5', '5/9', '2/3 ≈ 0,67 – störst av dem.'],
  ['En pizza delas i 8 bitar. Du äter 2. Hur stor del åt du?', '1/4', '1/8', '2/6', '1/2', '2/8 = 1/4 (förkorta med 2).'],
  ['Vad är 1/10 som decimaltal?', '0,1', '0,01', '1,0', '10', 'En tiondel = 0,1.'],
  ['Förkorta 6/9 så långt det går.', '2/3', '3/6', '1/3', '6/9 går inte att förkorta', 'Dela både täljare och nämnare med 3.'],
  ['Vad heter talet under bråkstrecket?', 'Nämnaren', 'Täljaren', 'Kvoten', 'Termen', 'Nämnaren säger i hur många delar det helas delats – täljaren hur många vi har.'],
  ['En tröja kostar 200 kr och har 1/2 rabatt. Vad kostar den?', '100 kr', '150 kr', '50 kr', '198 kr', 'Halva priset av 200 kr = 100 kr.'],
  ['Vilket bråk är lika med 2/5?', '4/10', '2/10', '4/5', '5/2', 'Förläng med 2: 2·2 / 5·2 = 4/10.'],
  ['Hur många femtedelar är en hel?', '5', '1', '10', '50', '5/5 = 1 hel.'],
  ['Vilket är minst?', '1/8', '1/4', '1/3', '1/2', 'Ju fler bitar det helas delats i, desto mindre är varje bit.'],
];
const G = game({ id: 'brakpizzan', stations: [
  { id: 'serve', max: 6, start: startServe },
  { id: 'compare', max: 8, start: startCompare },
  { id: 'equal', max: 6, start: startEqual },
  { id: 'quiz', bank: BANK, n: 8 },
] });
const { feedback, finish, choices, tone } = G;
let tips = 0;

// 1. serve: tap the right number of slices
function startServe() {
  const orders = shuffle([[1, 2], [1, 4], [3, 4], [2, 3], [3, 8], [5, 6], [2, 5], [7, 8], [1, 3], [4, 6]]).slice(0, 6); let i = 0; let got = 0; tips = 0; $('tips').textContent = '💰 0 kr dricks';
  let sel; let missed;
  const draw = () => pizza($('pizza'), orders[i][1], sel, (k) => { sel[k] = !sel[k]; tone(sel[k] ? 700 : 500, 0.08, 0.08); draw(); });
  const show = () => { const [n, d] = orders[i]; sel = Array(d).fill(false); missed = false; $('serve-count').textContent = `${i + 1}/${orders.length}`;
    $('order').innerHTML = `${GUESTS[i % GUESTS.length]} ”Jag vill ha ${frac(n, d)} av pizzan, tack!” – tryck på bitarna.`; $('serve-fb').textContent = ''; $('serve-go').disabled = false; draw(); };
  $('serve-go').onclick = () => { const [n, d] = orders[i]; const k = sel.filter(Boolean).length;
    if (k === n) { if (!missed) got++; const t = missed ? 5 : 10; tips += t; $('tips').textContent = `💰 ${tips} kr dricks`; $('serve-go').disabled = true;
      feedback($('serve-fb'), true, `Perfekt! ${frac(n, d)} = ${n} av ${d} bitar. +${t} kr dricks`);
      setTimeout(() => { i++; if (i < orders.length) show(); else finish('serve', got, orders.length, $('serve-fb'), `beställningar rätt direkt – och ${tips} kr i dricks! 💰`); }, 1800);
    } else { missed = true; G.sk('hint'); feedback($('serve-fb'), false, k < n ? `Du har ${k} bitar – gästen vill ha ${n}.` : `Oj, ${k} bitar – gästen ville bara ha ${n}.`); } };
  show();
}

// 2. which is bigger – with a streak
function startCompare() {
  const pairs = shuffle([[1, 2, 1, 3], [3, 4, 2, 3], [2, 4, 1, 2], [3, 8, 1, 2], [5, 6, 7, 8], [2, 5, 1, 2], [4, 8, 3, 6], [2, 3, 3, 5], [1, 4, 2, 8], [5, 8, 3, 4]]).slice(0, 8);
  let i = 0; let got = 0; let streak = 0;
  const show = () => {
    const [a, b, c, d] = pairs[i]; const swap = Math.random() < 0.5; const L = swap ? [c, d] : [a, b]; const R = swap ? [a, b] : [c, d];
    $('cmp-count').textContent = `${i + 1}/${pairs.length}`; $('cmp-fb').textContent = ''; let missed = false; let done = false;
    const v = (x) => x[0] / x[1]; const right = Math.abs(v(L) - v(R)) < 1e-9 ? 'eq' : v(L) > v(R) ? 'a' : 'b';
    for (const [id, f] of [['cmp-a', L], ['cmp-b', R]]) { const el = $(id); el.className = 'pick'; el.innerHTML = ''; el.append(mini(f[1], f[0])); el.insertAdjacentHTML('beforeend', frac(f[0], f[1])); }
    $('cmp-eq').className = 'pick eq';
    for (const [id, key] of [['cmp-a', 'a'], ['cmp-b', 'b'], ['cmp-eq', 'eq']]) $(id).onclick = () => { if (done) return;
      if (key === right) { done = true; $(id).classList.add('right'); if (!missed) { got++; streak++; } $('streak').textContent = streak >= 2 ? `🔥 ${streak} i rad!` : '';
        feedback($('cmp-fb'), true, right === 'eq' ? 'Rätt – de är lika mycket!' : `Rätt! ${frac(...(right === 'a' ? L : R))} är mer än ${frac(...(right === 'a' ? R : L))}.`);
        setTimeout(() => { i++; if (i < pairs.length) show(); else finish('compare', got, pairs.length, $('cmp-fb'), 'rätt direkt.'); }, 1500);
      } else { missed = true; streak = 0; $('streak').textContent = ''; $(id).classList.add('wrong'); G.sk('hint'); feedback($('cmp-fb'), false, 'Titta på hur mycket gul ost det är på varje pizza.'); } };
  };
  show();
}

// 3. equivalent fractions
function startEqual() {
  const qs = shuffle([[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [2, 5]]); let i = 0; let got = 0;
  const show = () => {
    const [n, d] = qs[i]; const k = 2 + Math.floor(Math.random() * 3); const ok = [n * k, d * k];
    const wrongs = [[n + k, d + k], [n * k, d], [n, d * k], [d, n]].filter(([x, y]) => Math.abs(x / y - n / d) > 1e-9 && x <= y && y <= 16).slice(0, 3);
    $('eq-count').textContent = `${i + 1}/${qs.length}`; $('eq-q').innerHTML = `Vilket bråk är lika mycket som ${frac(n, d)}?`; $('eq-fb').textContent = ''; pizza($('eq-pizza'), d, n);
    choices($('eq-choices'), [frac(...ok), ...wrongs.map((w) => frac(...w))], (first) => { if (first) got++; pizza($('eq-pizza'), ok[1], ok[0]);
      feedback($('eq-fb'), true, `Rätt! Skär varje bit i ${k}: ${frac(n, d)} = ${frac(n * k, d * k)}. Det kallas att <b>förlänga</b>.`);
      setTimeout(() => { i++; if (i < qs.length) show(); else { $('eq-q').textContent = ''; finish('equal', got, qs.length, $('eq-choices'), 'rätt direkt.'); } }, 2200);
    }, () => feedback($('eq-fb'), false, 'Inte riktigt. Tips: multiplicera täljare och nämnare med samma tal.'));
  };
  show();
}
