(() => {
const D = window.BIRDNET, $ = (s) => document.querySelector(s), fmt = (n) => n.toLocaleString('en-US');
const el = (t, p = {}, ...k) => { const e = Object.assign(document.createElement(t), p); e.append(...k); return e; };
const by = Object.fromEntries(D.species.map((s) => [s.n, s]));
const date = (i) => new Date(Date.parse(D.from + 'T12:00:00Z') + i * 864e5);
const long = (d) => d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', timeZone: 'UTC' });
const times = (n) => `${fmt(n)} ${n === 1 ? 'time' : 'times'}`;
const hour = (h) => `${h % 12 || 12} ${h < 12 ? 'am' : 'pm'}`;
const ph = (f) => `/birding-year/photos/${f}.jpg`;

/* ---------- photo album. cap = Ryan's own Lightroom caption; guess = ID not confirmed by Ryan ---------- */
const A = window.ALBUM; let cur = 0;
const Y0 = Date.UTC(2026, 0, 1), YL = 365 * 864e5, pos = (d) => (Date.parse(d + 'T12:00:00Z') - Y0) / YL * 100;
const year = $('#year'), lanes = [];
const dots = A.map((p, i) => {
  const x = pos(p.d); let l = 0; while (lanes[l] !== undefined && x - lanes[l] < 2.1) l++; lanes[l] = x;
  const b = el('button', { type: 'button', title: `${p.n}, ${long(new Date(p.d + 'T12:00:00Z'))}`, onclick: () => show(i) });
  b.setAttribute('aria-label', b.title); b.style.left = x + '%'; b.dataset.lane = l; b.dataset.x = x; year.append(b); return b;
});
const stack = () => { // restack dots when the strip is narrow, so none overlap
  const gap = 20 / year.clientWidth * 100, lane = []; let top = 0;
  dots.forEach((b) => { const x = +b.dataset.x; let l = 0; while (lane[l] !== undefined && x - lane[l] < gap) l++; lane[l] = x; b.style.bottom = 6 + l * 20 + 'px'; top = Math.max(top, l); });
  year.style.height = 20 * (top + 1) + 14 + 'px';
};
addEventListener('resize', stack); stack();
const cams = window.CAMS, camOf = (g) => cams.find((c) => g.split(', ')[0].replace(' with teleconverter', '') === c.k);
const gear = (g) => { // the camera's name links to its page; the lens stays plain text
  const c = camOf(g), line = el('p', { className: 'gear' });
  c ? line.append(el('a', { href: c.review || c.prices, textContent: c.k }), g.slice(c.k.length)) : line.append(g);
  return line;
};
cams.forEach((c) => {
  const n = A.filter((p) => camOf(p.g) === c).length, count = (k, w) => `${k} ${w}${k === 1 ? '' : 's'}`;
  const links = [['Review', c.review], ['Prices', c.prices]].filter((l) => l[1]).map(([t, href]) => {
    const a = el('a', { href, textContent: t }); a.setAttribute('aria-label', `${c.n}: ${t.toLowerCase()}`); return a;
  });
  $('#cams').append(el('li', {}, el('strong', { textContent: c.n }), el('span', { textContent: count(n, 'photo') + (c.clips ? `, ${count(c.clips, 'video')}` : '') }), el('span', { className: 'lk' }, ...links)));
});
function show(i) {
  cur = (i + A.length) % A.length; const p = A[cur];
  const im = $('#big'); im.src = ph(p.f); im.alt = p.n;
  const side = $('#side'); side.replaceChildren(
    el('p', { className: 'date', textContent: long(new Date(p.d + 'T12:00:00Z')) + ', 2026' }),
    el('h3', { textContent: p.n }), gear(p.g));
  if (p.cap) side.append(el('blockquote', { textContent: p.cap }));
  else side.append(el('div', { className: 'bx-slot' }, el('b', { textContent: 'Your caption' }), p.guess ? 'Species name is my guess. Please confirm.' : 'No caption in Lightroom yet.'));
  if (by[p.sp]) side.append(el('p', { className: 'gear', textContent: `The yard microphone heard this species on ${by[p.sp].k} of ${D.days} days.` }));
  dots.forEach((b, j) => b.setAttribute('aria-current', j === cur));
  new Image().src = ph(A[(cur + 1) % A.length].f);
}
$('#prev').onclick = () => show(cur - 1); $('#next').onclick = () => show(cur + 1); show(A.findIndex((p) => p.f === 'chickadee-sky'));

/* ---------- eBird life list: species, first date, broad region only ---------- */
const E = window.EBIRD, day0 = Date.parse('2026-05-25T12:00:00Z'), span = (Date.parse('2026-12-31T12:00:00Z') - day0) / 864e5;
const noon = (d) => Date.parse(d + 'T12:00:00Z'), px = (d) => (noon(d) - day0) / 864e5 / span * 100, short = (d) => new Date(noon(d)).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
const days = []; E.forEach(([n, d, w], i) => { let g = days.at(-1); if (g?.d !== d) days.push(g = { d, b: [] }); g.b.push([n, w]); g.c = i + 1; });
const lifeBox = $('#life'), lr = $('#liferead'), step = days.reduce((s, g) => `${s}H${px(g.d)}V${100 - g.c / E.length * 96}`, 'M0 100') + 'H100';
lifeBox.querySelector('.line').setAttribute('d', step); lifeBox.querySelector('.fill').setAttribute('d', step + 'V100H0Z');
let place = '';
const pts = days.map((g) => { const p = el('i'); p.style.left = px(g.d) + '%'; p.style.bottom = g.c / E.length * 96 + '%'; lifeBox.append(p); return p; });
const hits = (g) => !place || g.b.some((b) => b[1] === place);
const near = (e) => { const x = (e.clientX - lifeBox.getBoundingClientRect().left) / lifeBox.clientWidth * 100; let k = -1, m = 1e9; days.forEach((g, i) => { const q = Math.abs(px(g.d) - x); if (hits(g) && q < m) { m = q; k = i; } });
  pts.forEach((p, i) => p.classList.toggle('on', i === k)); const g = days[k], b = g.b.filter((v) => !place || v[1] === place); lr.textContent = `${long(new Date(noon(g.d)))}, ${g.c} species so far. ${k ? 'New' : 'Seen by then'}: ${b.map((v) => v[0]).join(', ')}.`; };
lifeBox.onpointermove = near; lifeBox.onpointerdown = near;
for (let m = 5; m < 12; m++) { const t = el('span', { textContent: new Date(Date.UTC(2026, m, 1, 12)).toLocaleDateString('en-US', { month: 'short', timeZone: 'UTC' }) }); t.style.left = (Date.UTC(2026, m, 1, 12) - day0) / 864e5 / span * 100 + '%'; $('#lifeticks').append(t); }
const chips = ['', ...new Set(E.map((e) => e[2]))].map((w) => { const b = el('button', { type: 'button', textContent: w || 'Everywhere' }); b.onclick = () => { place = w; life(); }; b.dataset.w = w; $('#places').append(b); return b; });
function life() {
  const L = E.filter((e) => !place || e[2] === place); chips.forEach((b) => b.setAttribute('aria-pressed', b.dataset.w === place));
  pts.forEach((p, i) => { p.classList.remove('on'); p.classList.toggle('off', !hits(days[i])); });
  lr.textContent = place ? `${place}: ${L.length} species seen for the first time here.` : `${E.length} species by ${long(new Date(noon(days.at(-1).d)))}.`;
  $('#lifetb').replaceChildren(...L.map(([n, d, w]) => el('tr', {}, el('td', { textContent: n }), el('td', { textContent: (d === E[0][1] ? 'By ' : '') + short(d), className: 'nw' }), el('td', { textContent: w }))));
}
life();

/* ---------- eBird list against microphone list ---------- */
const mine = new Set(E.map((e) => e[0])), G = [['Only seen', E.map((e) => e[0]).filter((n) => !by[n])], ['Seen and heard', E.map((e) => e[0]).filter((n) => by[n])], ['Only heard', D.species.map((s) => s.n).filter((n) => !mine.has(n))]];
const gb = G.map(([t, l], i) => { const b = el('button', { type: 'button' }, el('strong', { textContent: l.length }), t); b.onclick = () => pick(i); $('#groups').append(b); return b; });
function pick(i) { gb.forEach((b, j) => b.setAttribute('aria-pressed', i === j)); $('#names').textContent = [...G[i][1]].sort().join(', ') + (i === 2 ? '. Some of these are probably the software guessing wrong.' : '.'); }
pick(0);

/* ---------- hour-by-hour heatmap: each row scaled to its own busiest hour ---------- */
const rows = window.HEAT.map((n) => by[n]).sort((a, b) => mid(a) - mid(b));
function mid(s) { let t = 0; for (let h = 0; h < 24; h++) { t += s.h[h]; if (t >= s.t / 2) return h + 1 - (t - s.t / 2) / s.h[h]; } }
const heat = $('#heat'), hr = $('#heatread'); let lit;
rows.forEach((s) => {
  const m = Math.max(...s.h); heat.append(el('span', { className: 'nm', textContent: s.n }));
  s.h.forEach((v, h) => { const c = el('i'); c.style.background = v ? `color-mix(in srgb, var(--color-accent) ${8 + 92 * v / m}%, var(--color-card))` : 'var(--color-border)'; if (!v) c.style.opacity = .35;
    const on = () => { lit?.classList.remove('on'); lit = c; c.classList.add('on'); hr.textContent = `${s.n}, ${hour(h)} to ${hour((h + 1) % 24)}: detected ${times(v)} over ${D.days} days`; };
    c.onpointerenter = on; c.onclick = on; heat.append(c); });
});
heat.append(el('span', { className: 'nm pad' })); for (let h = 0; h < 24; h++) heat.append(el('span', { className: 'hr', textContent: h % 6 ? '' : hour(h) }));
hr.textContent = 'Point at or tap a square for the count.';

/* ---------- day-by-day bars ---------- */
const sel = $('#sp'), bars = $('#bars'), br = $('#barread');
sel.append(el('option', { value: '', textContent: 'All species' }), ...D.species.filter((s) => s.k >= 5).map((s) => el('option', { value: s.n, textContent: s.n })));
const all = D.species.reduce((a, s) => a.map((v, i) => v + s.d[i]), Array(D.days).fill(0));
const cells = all.map((_, i) => { const c = el('div'); const on = () => { bars.querySelector('.on')?.classList.remove('on'); c.classList.add('on'); br.textContent = `${long(date(i))}: ${fmt(series[i])} ${series[i] === 1 ? 'detection' : 'detections'}`; }; c.onpointerenter = on; c.onclick = on; return c; });
bars.append(...cells); let series = all;
const tick = $('#ticks'); all.forEach((_, i) => { const d = date(i); if (d.getUTCDate() === 1) { const t = el('span', { textContent: d.toLocaleDateString('en-US', { month: 'short', timeZone: 'UTC' }) }); t.style.left = i / D.days * 100 + '%'; tick.append(t); } });
function draw() { series = sel.value ? by[sel.value].d : all; const m = Math.max(...series), at = series.indexOf(m); cells.forEach((c, i) => c.style.setProperty('--v', series[i] / m * 100 + '%')); bars.querySelector('.on')?.classList.remove('on');
  br.textContent = `${sel.value || 'All species'}: ${fmt(series.reduce((a, b) => a + b))} detections. Busiest day ${long(date(at))}, with ${fmt(m)}.`; }
sel.onchange = draw; draw();
document.querySelectorAll('[data-sp]').forEach((b) => b.onclick = () => { sel.value = b.dataset.sp; draw(); });

/* ---------- sounds ---------- */
// A file plays through <audio>. Sound stored inside a single-file page (data:) is decoded in the page instead,
// because locked-down previews refuse to play audio stored that way.
let ctx;
function sound(src) {
  if (!src.startsWith('data:')) { const a = new Audio(); a.preload = 'none'; a.src = src; return { play: () => a.play(), pause: () => a.pause(), get paused() { return a.paused; }, get at() { return a.currentTime / (a.duration || 15); }, set ended(f) { a.onended = f; } }; }
  let buf, node, t0 = 0, off = 0, on = false, done;
  return {
    async play() {
      on = true; ctx ||= new (window.AudioContext || window.webkitAudioContext)(); const wake = ctx.resume();
      buf ||= await ctx.decodeAudioData(Uint8Array.from(atob(src.split(',')[1]), (c) => c.charCodeAt(0)).buffer); await wake; if (!on) return;
      node = ctx.createBufferSource(); node.buffer = buf; node.connect(ctx.destination); t0 = ctx.currentTime - off; const me = node;
      node.onended = () => { if (me === node && on) { on = false; off = 0; done?.(); } }; node.start(0, off);
    },
    pause() { if (on && node) { off = ctx.currentTime - t0; const n = node; node = null; n.stop(); } on = false; },
    get paused() { return !on; }, get at() { return buf ? (ctx.currentTime - t0) / buf.duration : 0; }, set ended(f) { done = f; },
  };
}
let playing; const grid = $('#sounds');
window.SOUNDS.forEach((s) => {
  const a = sound(`/birding-year/sounds/${s.f}.m4a`);
  const line = el('i'), spec = el('button', { type: 'button', className: 'spec' }, el('img', { src: `/birding-year/sounds/${s.f}.jpg`, alt: '', loading: 'lazy' }), line), btn = el('button', { type: 'button', textContent: 'Play' });
  spec.setAttribute('aria-label', `Play or pause ${s.n}`); btn.setAttribute('aria-label', `Play ${s.n}`);
  const stop = () => { a.pause(); btn.textContent = 'Play'; btn.setAttribute('aria-label', `Play ${s.n}`); };
  const go = () => { if (!a.paused) return stop(); playing?.(); playing = stop; a.play().then(() => { btn.textContent = 'Pause'; btn.setAttribute('aria-label', `Pause ${s.n}`); tickr(); }).catch(() => { btn.textContent = 'Cannot play'; }); };
  const tickr = () => { if (a.paused) return; line.style.opacity = 1; line.style.left = Math.min(1, a.at) * 100 + '%'; requestAnimationFrame(tickr); };
  a.ended = () => { stop(); line.style.opacity = 0; }; btn.onclick = spec.onclick = go;
  const pic = el('div', { className: 'pic' }); pic.append(s.p ? el('img', { src: ph(s.p), alt: s.n, loading: 'lazy' }) : 'Heard, no photo picked');
  const b = by[s.n]; grid.append(el('div', { className: 'bx-snd' }, pic, spec, el('div', { className: 'ln' }, el('div', {}, el('strong', { textContent: s.n }), el('br'), el('small', { textContent: `Heard on ${b.k} of ${D.days} days` })), btn)));
});

/* ---------- certainty slider + table ---------- */
const r = $('#min'), tb = $('#tb'); let key = 'k', dir = -1; const shot = new Set(A.map((p) => p.sp));
function table() {
  const min = +r.value, L = D.species.filter((s) => s.k >= min).sort((a, b) => dir * (key === 'n' ? a.n.localeCompare(b.n) : a[key] - b[key]) || b.t - a.t);
  $('#count').textContent = L.length; $('#minlab').textContent = min === 1 ? 'on at least 1 day' : `on at least ${min} different days`;
  tb.replaceChildren(...L.map((s) => el('tr', {}, el('td', { textContent: s.n }), el('td', { className: 'n', textContent: s.k }), el('td', { className: 'n', textContent: fmt(s.t) }), el('td', { textContent: shot.has(s.n) ? 'Yes' : '' }))));
  document.querySelectorAll('th[data-k]').forEach((t) => t.setAttribute('aria-sort', t.dataset.k === key ? (dir < 0 ? 'descending' : 'ascending') : 'none'));
}
r.oninput = table; document.querySelectorAll('th[data-k] button').forEach((b) => b.onclick = () => { const k = b.parentNode.dataset.k; dir = k === key ? -dir : k === 'n' ? 1 : -1; key = k; table(); }); table();
})();
