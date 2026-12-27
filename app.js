'use strict';
{
const $ = (s, e = document) => e.querySelector(s);
const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const app = $('#app'), play = $('#play'), tabs = $('#tabs');
const svg = (d, s = 22) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const I = {
  sun: '<circle cx="12" cy="12" r="4.2" fill="currentColor"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M18.7 5.3l-1.4 1.4M6.7 17.3l-1.4 1.4"/>', moon: '<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z" fill="currentColor"/>',
  face: '<path d="M5 9c0-4 3-6 7-6s7 2 7 6c0 6-3.5 12-7 12S5 15 5 9z"/><path d="M9 10h.01M15 10h.01" stroke-width="3"/><path d="M9.5 15q2.5 2 5 0"/>', shelf: '<path d="M3 20h18M6 20v-8h5v8M7 12V9h3v3M14.5 20v-5.5h5V20M14.5 14.5V12.5h5v2"/>', prog: '<path d="M5 20v-6M12 20V9M19 20V4"/>',
  play: '<path d="M8 5l11 7-11 7z" fill="currentColor"/>', pause: '<path d="M8.5 5.5v13M15.5 5.5v13" stroke-width="4"/>', close: '<path d="M6 6l12 12M18 6L6 18"/>', check: '<path d="M5 12.5l4.5 4.5L19 7.5" stroke-width="3"/>', plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>', back: '<path d="M14 6l-6 6 6 6"/>', next: '<path d="M6 5l9 7-9 7zM19 5v14" fill="currentColor"/>', prev: '<path d="M18 5l-9 7 9 7zM5 5v14" fill="currentColor"/>',
  up: '<path d="M6 14l6-6 6 6"/>', down: '<path d="M6 10l6 6 6-6"/>', fire: '<path d="M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-2 1-3.5 2-4.5 0 2 1 3 2 3 1.5-2 .5-6 2-9.5z" fill="currentColor"/>', clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>', cam: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.4"/>', bin: '<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>'
};

/* ---------- Dates. A day ends at 4 in the morning, so a late night routine still counts for that evening. ---------- */
// Saves keep the app's first working name, so nothing already entered is lost
const KEY = 'rituel1', DAY = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], WEEK = [1, 2, 3, 4, 5, 6, 0];
const dayKey = (d = shift(0)) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
function shift(n) { const d = new Date(Date.now() - 4 * 36e5); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + n); return d; }
const slotNow = () => { const h = new Date().getHours(); return h >= 4 && h < 15 ? 'am' : 'pm'; };
const clock = t => { const [h, m] = t.split(':'); return new Date(2020, 0, 1, h, m).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }); };
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const mins = s => s < 50 ? 'under a minute' : `about ${Math.max(1, Math.round(s / 60))} min`;
const isDay = t => typeof t === 'string' && /^\d{4}-\d\d-\d\d$/.test(t) && !isNaN(Date.parse(t));
const dateOf = k => { const [y, m, d] = k.split('-'); return new Date(y, m - 1, d, 12); };
const gap = (a, b) => Math.round((dateOf(b) - dateOf(a)) / 864e5);
const short = d => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
const isTime = t => typeof t === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(t);
const newId = () => { let s; do s = Math.random().toString(36).slice(2, 9); while (!s || S.prods.some(p => p.id === s) || S.ros.some(r => r.id === s)); return s; };

/* ---------- Saving ---------- */
const n0 = (v, lo, hi, d) => Number.isFinite(+v) && v !== null && v !== '' ? Math.min(hi, Math.max(lo, +v)) : d;
const words = (v, n) => typeof v === 'string' ? v.slice(0, n) : '';
const ex = (id, v, m) => { const x = MOVES.by[id], k = m || (x.secs ? 'secs' : 'reps'); return { id, m: k, v: v || x[k] || (k === 'secs' ? 30 : 10) }; };
const START = () => [
  { id: 'depuff', n: 'Morning de-puff', am: 1, pm: 0, x: [], days: [0, 1, 2, 3, 4, 5, 6], ex: [ex('hcollar'), ex('gneck', 5), ex('geye'), ex('gcheek', 5), ex('gend', 3)] },
  { id: 'guasha', n: 'Gua sha sculpt', am: 0, pm: 1, x: [], days: [1, 3, 5, 6], ex: ['gneck', 'gjaw', 'gcheek', 'geye', 'gbrow', 'gfore', 'gend'].map(i => ex(i)) },
  { id: 'facelift', n: 'Face lift workout', am: 0, pm: 1, x: [], days: [0, 2, 4], ex: ['hjaw', 'xcheek', 'xhappy', 'xbrow', 'xeye', 'xfish', 'xsky', 'xjaw'].map(i => ex(i)) }];
const SKIN = { calm: 'Calm', glow: 'Glowing', dry: 'Dry', tight: 'Tight', oily: 'Oily', spots: 'Breakout', red: 'Red or irritated', puffy: 'Puffy' };
function clean(s) { // anything coming from a save is checked again
  s = s && typeof s === 'object' ? s : {}; const old = s.v === 1, ok = i => typeof i === 'string' && /^[a-z0-9]{1,12}$/.test(i);
  const when = o => ({ am: o.am ? 1 : 0, pm: o.pm ? 1 : 0, x: (Array.isArray(o.x) ? [...new Set(o.x.filter(isTime))] : []).sort().slice(0, 8), days: Array.isArray(o.days) ? [0, 1, 2, 3, 4, 5, 6].filter(d => o.days.includes(d)) : [0, 1, 2, 3, 4, 5, 6], ev: Math.round(n0(o.ev, 0, 30, 0)) > 1 ? Math.round(+o.ev) : 0, st: isDay(o.st) ? o.st : dayKey() });
  const moves = a => (Array.isArray(a) ? a : []).filter(e => MOVES.by[e?.id]).slice(0, 40).map(e => { const m = e.m === 'secs' ? 'secs' : 'reps'; return { id: e.id, m, v: Math.round(n0(e.v, m === 'secs' ? 5 : 1, m === 'secs' ? 600 : 100, 10)) }; });
  const list = (a, f) => { const seen = new Set(); return (Array.isArray(a) ? a : []).filter(o => ok(o?.id) && !seen.has(o.id) && seen.add(o.id)).slice(0, 200).map(f); };
  const o = { v: 1, at: n0(s.at, 0, 1e14, 0), days: {}, ord: { am: [], pm: [] }, times: { am: isTime(s.times?.am) ? s.times.am : '07:30', pm: isTime(s.times?.pm) ? s.times.pm : '22:00' }, snd: ['off', 'bell', 'voice'].includes(s.snd) ? s.snd : 'bell', skin: Math.round(n0(s.skin, 0, 4, 1)), goal: { g: (Array.isArray(s.goal?.g) ? s.goal.g : ['puffy']).filter(i => GOALS[i]), t: [3, 5, 10, 15].includes(s.goal?.t) ? s.goal.t : 5, st: s.goal?.st === 0 ? 0 : 1 }, pick: old && Array.isArray(s.pick) ? [...new Set(s.pick.filter(i => MOVES.by[i]))] : [] };
  o.prods = list(s.prods, p => ({ id: p.id, n: words(p.n, 60), t: TYPES[p.t] ? p.t : 'other', c: Math.round(n0(p.c, 0, COLORS.length - 1, 0)), note: words(p.note, 200), wait: Math.round(n0(p.wait, 0, 3600, 0)), off: p.off ? 1 : 0, op: isDay(p.op) ? p.op : '', mo: Math.round(n0(p.mo, 1, 60, 12)), low: p.low ? 1 : 0, ...when(p) }));
  o.ros = old ? list(s.ros, r => ({ id: r.id, n: words(r.n, 60) || 'My routine', ex: moves(r.ex), ...when(r) })) : START();
  for (const k of ['am', 'pm']) if (Array.isArray(s.ord?.[k])) o.ord[k] = s.ord[k].filter(i => typeof i === 'string' && /^[pr]:[a-z0-9]{1,12}$/.test(i)).slice(0, 400);
  for (const [k, d] of Object.entries(s.days || {}).sort().slice(-500)) if (/^\d{4}-\d\d-\d\d$/.test(k)) o.days[k] = { d: (Array.isArray(d?.d) ? d.d : []).filter(i => typeof i === 'string' && /^(am|pm|\d\d:\d\d)\|[pr]:[a-z0-9]{1,12}$/.test(i)).slice(0, 300), k: n0(d?.k, 0, 999, 0), n: n0(d?.n, 0, 999, 0), s: n0(d?.s, 0, 86400, 0), f: (Array.isArray(d?.f) ? d.f : []).filter(t => SKIN[t]), no: words(d?.no, 300) };
  return o;
}
let S; try { S = clean(JSON.parse(localStorage.getItem(KEY))); } catch { S = clean(); }
const bootAt = S.at;
let cloud = null, busy = false, dirty = false;
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };
function save() { S.at = Date.now(); keep(); dirty = true; clearTimeout(save.t); save.t = setTimeout(push, 1200); }
async function push() { if (!cloud || busy || !dirty) return; busy = true; dirty = false; let ok = true; try { await cloud.set({ json: JSON.stringify(S) }); } catch { ok = false; dirty = true; } busy = false; if (dirty) setTimeout(push, ok ? 1200 : 15000); }
(async () => { // on claude.ai the routines follow the account; elsewhere they stay in the browser
  try {
    if (!window.claude?.use) return;
    const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]);
    const id = await user?.id(); if (!db || !id) return;
    const ref = db.doc(`data/users/${id}/rituel`), snap = await ref.get();
    if (!snap.exists && snap.metadata?.fromCache) return;
    // the account's copy wins if it is newer than what this browser had when the page opened
    if (snap.exists) { const o = clean(JSON.parse(snap.data().json)); if (o.at > bootAt) { S = o; keep(); dirty = false; if (!G && !D) draw(); } }
    cloud = ref; if (S.at > bootAt || (S.at && !snap.exists)) { dirty = true; push(); }
  } catch {}
})();

/* ---------- What is planned ---------- */
const prod = id => S.prods.find(p => p.id === id), ro = id => S.ros.find(r => r.id === id);
const thing = k => k[0] === 'p' ? prod(k.slice(2)) : ro(k.slice(2));
const title = p => p.n || TYPES[p.t].n;
const weight = k => k[0] === 'p' ? TYPES[prod(k.slice(2)).t].w : FACE_AT;
const inSlot = (o, s) => s === 'am' || s === 'pm' ? !!o[s] : o.x.includes(s);
const all = () => [...S.prods.filter(p => !p.off).map(p => 'p:' + p.id), ...S.ros.filter(r => r.ex.length).map(r => 'r:' + r.id)];
function ordered(s) { // the usual order by type, unless steps were moved by hand
  const keys = all().filter(k => inSlot(thing(k), s)).sort((a, b) => weight(a) - weight(b)), mine = (S.ord[s] || []).filter(k => keys.includes(k));
  for (const k of keys) if (!mine.includes(k)) { const i = mine.findIndex(m => weight(m) > weight(k)); mine.splice(i < 0 ? mine.length : i, 0, k); }
  return mine;
}
const falls = (o, d) => o.ev ? gap(o.st, dayKey(d)) % o.ev === 0 : o.days.includes(d.getDay());
const due = (s, d = shift(0)) => ordered(s).filter(k => falls(thing(k), d));
const extras = (d = shift(0)) => [...new Set(all().flatMap(k => thing(k).x))].sort().filter(t => due(t, d).length);
const today = (k = dayKey()) => S.days[k] ||= { d: [], k: 0, n: 0, s: 0, f: [], no: '' };
const isDone = (s, k, day = dayKey()) => !!S.days[day]?.d.includes(s + '|' + k);
function mark(s, k, on, day = dayKey()) { on ??= !isDone(s, k, day); const t = today(day), id = s + '|' + k; t.d = t.d.filter(x => x !== id); if (on) t.d.push(id); tally(day); save(); }
function tally(day = dayKey()) { const t = S.days[day]; if (!t) return; const d = dateOf(day), plan = ['am', 'pm', ...extras(d)].flatMap(s => due(s, d).map(k => s + '|' + k)); t.n = plan.length; t.k = plan.filter(i => t.d.includes(i)).length; }
// When a product should be replaced, and what to buy again
const useBy = p => { if (!p.op) return null; const d = dateOf(p.op), day = d.getDate(); d.setDate(1); d.setMonth(d.getMonth() + p.mo); d.setDate(Math.min(day, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate())); return d; };
const daysLeft = p => { const d = useBy(p); return d ? gap(dayKey(), dayKey(d)) : Infinity; };
const ageText = p => { const l = daysLeft(p); return l === Infinity ? '' : l < 0 ? `Past its date since ${short(useBy(p))}` : l <= 30 ? `Use by ${short(useBy(p))}` : ''; };
// Skin cycling: acid on night 1, retinoid on night 2, then two nights of rest
const actives = t => S.prods.filter(p => p.t === t && !p.off);
const cycling = () => { const a = actives('acid')[0], b = actives('retin')[0]; return a?.ev === 4 && b?.ev === 4 && a.pm && b.pm && ((gap(a.st, b.st) % 4) + 4) % 4 === 1 ? ((gap(a.st, dayKey()) % 4) + 4) % 4 + 1 : 0; };
const streak = () => { let n = 0, i = S.days[dayKey()]?.k ? 0 : -1; while (S.days[dayKey(shift(i))]?.k) { n++; i--; } return n; };
const exSecs = e => (e.m === 'secs' ? e.v : e.v * MOVES.by[e.id].per) * (MOVES.by[e.id].sides ? 2 : 1) + 6 + (MOVES.by[e.id].sides ? 3 : 0);
const roSecs = l => l.reduce((a, e) => a + exSecs(e), 0);
const keySecs = k => k[0] === 'r' ? roSecs(thing(k).ex) : 45 + thing(k).wait;
const amount = e => (e.m === 'secs' ? `${e.v} s` : plural(e.v, 'time')) + (MOVES.by[e.id].sides ? ' each side' : '');
const listed = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a.at(-1);
function whenText(o) {
  const w = [o.am && 'morning', o.pm && 'night', ...o.x.map(clock)].filter(Boolean); if (!w.length || (!o.ev && !o.days.length)) return 'Not scheduled';
  const t = listed(w), d = o.ev ? `every ${o.ev} days` : o.days.length === 7 ? 'every day' : WEEK.filter(i => o.days.includes(i)).map(i => DAY[i]).join(', ');
  return t[0].toUpperCase() + t.slice(1) + ', ' + d;
}

let actx;
function bell(f, d = .5, v = .13) { if (S.snd === 'off') return; try { actx ||= new (window.AudioContext || webkitAudioContext)(); if (actx.state === 'suspended') actx.resume(); [1, 2.76].forEach((m, i) => { const o = actx.createOscillator(), g = actx.createGain(); o.frequency.value = f * m; g.gain.setValueAtTime(v / (1 + i * 4), actx.currentTime); g.gain.exponentialRampToValueAtTime(.001, actx.currentTime + d / (1 + i)); o.connect(g).connect(actx.destination); o.start(); o.stop(actx.currentTime + d); }); } catch {} }
function speak(t) { if (S.snd !== 'voice' || !window.speechSynthesis) return; try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = 'en-US'; u.rate = .95; speechSynthesis.speak(u); } catch {} }

/* ---------- Tabs ---------- */
let view = 'today', sub = null, slot = slotNow(), sorting = false, D = null, off = new Set(), G = null;
const TABS = [['today', 'Today', 'sun'], ['face', 'Face', 'face'], ['products', 'Products', 'shelf'], ['progress', 'Progress', 'prog']];
const tabFace = ([, n, ic]) => `${svg(I[ic])}<span>${n}</span>`;
tabs.innerHTML = `<div class="row4">${TABS.map(t => `<button data-a="tab:${t[0]}">${tabFace(t)}</button>`).join('')}</div><div class="lens" aria-hidden="true"><div class="row4">${TABS.map(t => `<span>${tabFace(t)}</span>`).join('')}</div></div>`;
const tabRow = tabs.firstElementChild, lensEl = tabs.lastElementChild;
// The glass lens: it springs between tabs, follows a dragging finger, stretches with speed
// and shows its own enlarged copy of the icons under it.
const lens = (() => {
  const still = matchMedia('(prefers-reduced-motion:reduce)');
  let x = 0, v = 0, aim = 0, lift = 0, lv = 0, held = false, idx = 0, raf = 0, last = 0, from = null;
  const w = () => tabRow.clientWidth / TABS.length, lim = () => w() * (TABS.length - 1);
  const near = p => Math.max(0, Math.min(TABS.length - 1, Math.round(p / w())));
  const paint = () => {
    const st = Math.min(.22, Math.abs(v) / 5200), k = 1 + lift * .24, out = x < 0 ? x : x > lim() ? x - lim() : 0;
    lensEl.style.transform = `translate3d(${x.toFixed(2)}px,0,0) scale(${(k + st).toFixed(4)},${(k - st * .55).toFixed(4)})`;
    lensEl.firstElementChild.style.transform = `translate3d(${(-x).toFixed(2)}px,0,0)`;
    lensEl.style.setProperty('--lift', Math.max(0, Math.min(1, lift)).toFixed(3));
    const g = w() * (k + st - 1) / 2; tabRow.style.setProperty('--a', (x - g).toFixed(1) + 'px'); tabRow.style.setProperty('--b', (x + w() + g).toFixed(1) + 'px');
    tabs.style.setProperty('--pull', (out * .5).toFixed(2) + 'px'); tabs.style.setProperty('--press', (1 + lift * .025).toFixed(4));
  };
  const step = t => {
    let dt = Math.min(.04, (t - last) / 1000 || .016); last = t;
    const K = held ? 900 : 330, C = held ? 52 : 25;
    for (; dt > 0; dt -= .004) { const h = Math.min(.004, dt); v += ((aim - x) * K - v * C) * h; x += v * h; lv += (((held ? 1 : 0) - lift) * 420 - lv * 27) * h; lift += lv * h; }
    if (!held && Math.abs(aim - x) < .1 && Math.abs(v) < 2 && Math.abs(lift) < .002 && Math.abs(lv) < .02) { x = aim; v = lift = lv = 0; raf = 0; return paint(); }
    paint(); raf = requestAnimationFrame(step);
  };
  const run = () => { if (still.matches) { x = aim; v = lv = 0; lift = 0; return paint(); } if (!raf) { last = performance.now(); raf = requestAnimationFrame(step); } };
  const size = () => { lensEl.style.width = w() + 'px'; lensEl.firstElementChild.style.width = tabRow.clientWidth + 'px'; };
  const snap = () => { if (!tabRow.clientWidth) return; size(); if (held) return; cancelAnimationFrame(raf); raf = 0; aim = x = idx * w(); v = lift = lv = 0; paint(); };
  const place = e => { const b = tabs.getBoundingClientRect(), p = e.clientX - b.left - tabRow.offsetLeft - w() / 2, m = lim(); const soft = d => 9 * (1 - Math.exp(-d / 60)); aim = p < 0 ? -soft(-p) : p > m ? m + soft(p - m) : p; };
  // Presses are read from the whole page and matched by position: iOS sometimes hands a touch on the bar to what is behind it,
  // cancels a still tap, or never sends its end. None of that may leave the bar dead.
  let down = null, used = -1e4;
  const under = e => { if (G || tabs.hidden) return false; const b = tabs.getBoundingClientRect(); return e.clientX >= b.left && e.clientX <= b.right && e.clientY >= b.top && (e.clientY <= b.bottom || innerWidth < 760); };
  const tabAt = x => Math.max(0, Math.min(TABS.length - 1, Math.floor((x - tabs.getBoundingClientRect().left - tabRow.offsetLeft) / w())));
  const choose = i => { used = performance.now(); idx = i; aim = i * w(); run(); if (TABS[i][0] !== view || sub) show(TABS[i][0]); else scrollTo({ top: 0, behavior: still.matches ? 'auto' : 'smooth' }); };
  const on = (t, f) => document.addEventListener(t, f, true);
  on('pointerdown', e => { if (e.button || !under(e)) return; from = e.pointerId; down = { x: e.clientX, y: e.clientY, far: 0, t: performance.now() }; held = true; try { tabs.setPointerCapture(from); } catch {} place(e); run(); });
  on('pointermove', e => { if (e.pointerId !== from) return; down.far = Math.max(down.far, Math.hypot(e.clientX - down.x, e.clientY - down.y)); place(e); run(); });
  const drop = ok => e => {
    if (e.pointerId !== from) return; const d = down; from = down = null; held = false;
    if (d.far < 10 && (ok || (performance.now() - d.t < 700 && d.y <= tabs.getBoundingClientRect().bottom))) return choose(tabAt(d.x));
    if (ok) return choose(near(aim)); aim = idx * w(); run();
  };
  on('pointerup', drop(true)); on('pointercancel', drop(false));
  on('click', e => { if (!e.detail || !under(e)) return; e.preventDefault(); e.stopPropagation(); if (performance.now() - used > 600) { from = down = null; held = false; choose(tabAt(e.clientX)); } });
  new ResizeObserver(snap).observe(tabRow); document.fonts?.ready.then(() => { if (!raf) snap(); });
  return { to(i) { idx = i; if (held) return; aim = i * w(); run(); } };
})();
// Recent iOS versions lay out installed web apps a status bar too short: measure what is missing at the bottom.
const probe = document.createElement('div'); probe.style.cssText = 'position:fixed;inset:0;visibility:hidden;pointer-events:none'; document.body.append(probe);
function fit() { let g = 0; if (navigator.standalone) { const H = innerWidth > innerHeight ? Math.min(screen.width, screen.height) : Math.max(screen.width, screen.height); g = H - probe.getBoundingClientRect().height; if (g < 1 || g > 120) g = 0; } document.documentElement.style.setProperty('--gap', g + 'px'); }
new ResizeObserver(fit).observe(probe); fit();
// After the keyboard closes, iOS can leave fixed elements a little off: a tiny scroll puts them back.
addEventListener('focusout', () => setTimeout(() => { if (!/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName)) { scrollBy(0, 1); scrollBy(0, -1); } }, 120));

/* ---------- Pieces ---------- */
const jade = '#6fc49e';
const ves = (k, gone) => k[0] === 'r' ? vessel('stone', jade, gone) : vessel(TYPES[thing(k).t].s, COLORS[thing(k).c][1], gone);
const btn = (a, t, c = '') => `<button class="go ${c}" data-a="${a}">${t}</button>`;
const icon = (a, i, label, c = '') => `<button class="ib ${c}" data-a="${a}" aria-label="${esc(label)}">${svg(I[i])}</button>`;
const cta = (a, t, d) => `<button class="cta" data-a="${a}"><span><b>${t}</b><small>${d}</small></span><i>${svg(I.play)}</i></button>`;
const back = (a, t) => `<button class="back" data-a="${a}">${svg(I.back)}${t}</button>`;
const seg = (list, val, a, c = '') => `<div class="seg ${c}">${list.map(([v, t]) => `<button data-a="${a}:${v}" aria-pressed="${val === v}">${t}</button>`).join('')}</div>`;
const name = k => k[0] === 'p' ? title(thing(k)) : thing(k).n;
const under = k => { const o = thing(k); return k[0] === 'r' ? `${plural(o.ex.length, 'move')}, ${mins(roSecs(o.ex))}` : [o.n ? TYPES[o.t].n : '', o.note].filter(Boolean).join('. ') || TYPES[o.t].tip; };
function shelf(s, keys) {
  if (!keys.length) return `<div class="shelf"><div class="rod">${[0, 1, 2].map(() => `<button data-a="new" aria-label="Add a product">${vessel('plus', '#fff', true)}</button>`).join('')}</div></div>`;
  const per = keys.length < 7 ? keys.length : keys.length < 13 ? Math.ceil(keys.length / 2) : 6, rows = []; for (let i = 0; i < keys.length; i += per) rows.push(keys.slice(i, i + per));
  return `<div class="shelf${rows.length > 2 ? ' many' : ''}">${rows.map(r => `<div class="rod" style="--n:${per}">${r.map(k => `<button data-a="tick:${s}:${k}" aria-pressed="${isDone(s, k)}" aria-label="${esc(name(k))}">${ves(k, !isDone(s, k))}</button>`).join('')}</div>`).join('')}</div>`;
}
const step = (s, k, i, n) => { const on = isDone(s, k), o = k[0] === 'r' ? `open:${k.slice(2)}` : `tick:${s}:${k}`;
  return `<div class="step${on ? ' on' : ''}"><button class="main" data-a="${o}"${k[0] === 'p' ? ` aria-pressed="${on}"` : ''}><span class="pic">${ves(k)}</span><span><h3>${esc(name(k))}</h3><p>${esc(under(k))}</p></span></button>` +
    (sorting && s.length === 2 ? `<span class="pairs">${icon(`move:${s}:${k}:-1`, 'up', `Move ${name(k)} up`, i ? '' : 'none')}${icon(`move:${s}:${k}:1`, 'down', `Move ${name(k)} down`, i < n - 1 ? '' : 'none')}</span>` : `<button class="tick" data-a="tick:${s}:${k}" aria-pressed="${on}" aria-label="${esc(name(k))} done">${on ? svg(I.check) : ''}</button>`) + '</div>'; };
function week() {
  const mon = -((shift(0).getDay() + 6) % 7);
  return '<div class="week">' + WEEK.map((d, i) => { const k = dayKey(shift(mon + i)), t = S.days[k], p = t?.n ? Math.round(t.k / t.n * 100) : 0; return `<div class="${p >= 100 ? 'full ' : ''}${mon + i === 0 ? 'today' : ''}" style="--p:${p}" aria-label="${DAY[d]}, ${p}% done"><i></i>${DAY[d][0]}</div>`; }).join('') + '</div>';
}
const whenForm = (o, face) => `<h2>When</h2><div class="seg wide three"><button data-a="when:am" aria-pressed="${!!o.am}">Morning</button><button data-a="when:pm" aria-pressed="${!!o.pm}">Night</button><button data-a="when:x" aria-pressed="${o.x.length > 0}">Other time</button></div>` +
  o.x.map((t, i) => `<div class="time"><label for="x${i}">At</label><input type="time" id="x${i}" value="${t}" data-x="${i}">${icon('untime:' + i, 'close', 'Remove this time')}</div>`).join('') + (o.x.length && o.x.length < 8 ? `<button class="text" data-a="addtime">Add another time</button>` : '') +
  (face && !o.am && !o.pm && !o.x.length ? '<p class="soft">No time chosen: it stays in Face, ready whenever you want it.</p>' : `<div class="seg wide two2"><button data-a="rhythm:0" aria-pressed="${!o.ev}">Days of the week</button><button data-a="rhythm:1" aria-pressed="${!!o.ev}">Every few days</button></div>` + (o.ev ? `<div class="amt every">Every ${icon('every:-1', 'minus', 'Fewer days')}<b>${o.ev}</b>${icon('every:1', 'plus', 'More days')} days, from</div><div class="chips">${[0, 1, 2, 3].map(i => { const d = shift(i), k = dayKey(d); return `<button data-a="from:${k}" aria-pressed="${((gap(o.st, k) % o.ev) + o.ev) % o.ev === 0}"${i >= o.ev ? ' hidden' : ''}>${i ? DAY[d.getDay()] : 'Today'}</button>`; }).join('')}</div><p class="soft">Next: ${upcoming(o).join(', ')}</p>` : `<div class="days" role="group" aria-label="Days">${WEEK.map(d => `<button data-a="day:${d}" aria-pressed="${o.days.includes(d)}" aria-label="${DAY[d]}">${DAY[d][0]}</button>`).join('')}</div><p class="soft">${o.days.length ? whenText(o) : 'Choose at least one day.'}</p>`));
const upcoming = o => { const out = []; for (let i = 0; out.length < 4 && i < 130; i++) { const d = shift(i); if (falls(o, d)) out.push(i ? i < 7 ? DAY[d.getDay()] : short(d) : 'today'); } return out; };
const moveRow = (m, right, d = m.d) => `<div class="step"><button class="main" data-a="see:${m.id}"><span class="mug">${MOVES.still(m)}</span><span><h3>${m.n}</h3><p>${d}</p></span></button>${right}</div>`;

/* ---------- Screens ---------- */
const screens = {
  today() {
    const keys = due(slot), left = keys.filter(k => !isDone(slot, k)), am = slot === 'am', part = am ? 'morning' : 'night', st = streak(), more = extras(), none = !S.prods.length;
    const h = !keys.length ? `Nothing planned this ${part}` : !left.length ? (am ? 'Morning done' : 'Night done') : left.length === keys.length ? `${plural(keys.length, 'step')} ${am ? 'this morning' : 'tonight'}` : `${plural(left.length, 'step')} left`;
    const p = none ? 'Add the products you own and they take their place on your shelf, in the right order.' : !keys.length ? 'Enjoy the break, or pick a face routine.' : !left.length ? 'Your shelf is full. See you ' + (am ? 'tonight.' : 'tomorrow.') : 'Tap a bottle when it’s done, or let the app guide you.';
    const cyc = am ? 0 : cycling(), clash = !am && ['acid', 'retin'].every(t => keys.some(k => k[0] === 'p' && thing(k).t === t));
    return `<div class="field ${slot}"><div class="stats"><span>${svg(I.fire, 18)}${plural(st, 'day')}</span><span>${svg(I.clock, 18)}${clock(S.times[slot])}</span></div>
    <div class="slots">${seg([['am', svg(I.sun, 19) + 'Morning'], ['pm', svg(I.moon, 19) + 'Night']], slot, 'slot')}</div>
    <div class="hero"><div><h1>${h}</h1><p>${p}</p>${left.length ? cta('run:' + slot, `Start my ${part} routine`, mins(left.reduce((a, k) => a + keySecs(k), 0))) : ''}${none ? btn('new', 'Add a product', left.length ? 'glass' : 'white') : !keys.length ? btn('tab:face', 'See face routines', 'white') : ''}</div>${shelf(slot, keys)}</div></div>
    ${keys.length ? `<section><div class="head"><h2>Steps</h2>${keys.length > 1 ? `<button class="text" data-a="sort">${sorting ? 'Done' : 'Change order'}</button>` : ''}</div>${cyc ? `<p class="note"><b>Skin cycling, night ${cyc} of 4.</b> ${['Exfoliating acid tonight, no retinoid.', 'Retinoid tonight, no acid.', 'Rest night: only gentle, hydrating products.', 'Rest night: only gentle, hydrating products.'][cyc - 1]}</p>` : ''}${clash ? '<p class="note">An exfoliating acid and a retinoid on the same night can irritate your skin. Most people put them on different nights. ' + (actives('acid').length === 1 && actives('retin').length === 1 ? 'Skin cycling, in Products, does it for you.' : '') + '</p>' : ''}<div class="steps">${keys.map((k, i) => step(slot, k, i, keys.length)).join('')}</div></section>` : ''}
    ${more.length ? `<section><div class="head"><h2>During the day</h2></div>${more.map(t => `<h3 class="at">${clock(t)}</h3><div class="steps">${due(t).map(k => step(t, k)).join('')}</div>`).join('')}</section>` : ''}
    <section>${skinCheck(dayKey())}</section>
    <section><div class="head"><h2>Your week</h2></div>${week()}</section>`;
  },
  face() {
    const [a, id] = (sub || '').split(':');
    if (a === 'm' && MOVES.by[id]) return movePage(MOVES.by[id]);
    if (a === 'r' && ro(id)) return routinePage(ro(id));
    if (a === 'e' && D) return routineForm();
    const top = t => `<div class="page"><h1>Face</h1><div class="seg wide"><button data-a="tab:face" aria-pressed="${t}">Sessions</button><button data-a="moves" aria-pressed="${!t}">Choose moves</button></div>`, seen = m => area === 'all' || AREAS[area].includes(m.area);
    if (sub === 'moves') return top(false) + `<p>Tick the ones you feel like doing, then press Start. Tap a move to see how it’s done.</p><div class="chips">${Object.entries(AREAS).map(([k, [n]]) => `<button data-a="area:${k}" aria-pressed="${area === k}">${n}</button>`).join('')}</div></div>` + MOVES.groups.filter(([g]) => MOVES.list.some(m => m.g === g && seen(m))).map(([g, n, d]) => `<section><div class="head"><h2>${n}</h2></div><p class="soft sub">${d}</p><div class="steps two">${MOVES.list.filter(m => m.g === g && seen(m)).map(m => { const on = S.pick.includes(m.id); return moveRow(m, `<button class="tick" data-a="pick:${m.id}" aria-pressed="${on}" aria-label="Choose ${m.n}">${on ? svg(I.check) : ''}</button>`); }).join('')}</div></section>`).join('') + care() +
      (S.pick.length ? `<div class="dock">${btn('go', `${svg(I.play, 20)}Start ${plural(S.pick.length, 'move')}<small>${mins(roSecs(picks()))}</small>`, 'main')}${btn('keep', 'Save', 'quiet')}${icon('unpick', 'close', 'Clear my choice')}</div>` : '');
    return top(true) + `</div>${builder()}<section><div class="head"><h2>My routines</h2></div><div class="cards">${S.ros.map(r => `<button class="card" data-a="open:${r.id}"><span class="mugs">${r.ex.slice(0, 2).map(e => MOVES.still(MOVES.by[e.id])).join('')}</span><span><h3>${esc(r.n)}</h3><p>${plural(r.ex.length, 'move')}, ${mins(roSecs(r.ex))}</p><p>${whenText(r)}</p></span></button>`).join('')}</div>${btn('newro', 'Make a routine myself', 'quiet')}</section>`;
  },
  products() {
    if (D && sub === 'many') return manyForm(); if (D && sub) return productForm();
    const L = [...S.prods].sort((a, b) => a.off - b.off || TYPES[a.t].w - TYPES[b.t].w);
    if (!L.length) return `<div class="page"><h1>Products</h1><p>Put everything on your bathroom shelf in here. Type the names and Galet works out what each one is, when to use it and in what order.</p></div><section class="slim">${btn('many', 'Add everything at once', 'main')}${btn('new', 'Add one product', 'quiet')}</section>`;
    const buy = L.filter(p => !p.off && (p.low || daysLeft(p) <= 30)), A1 = actives('acid'), R1 = actives('retin'), ask = A1.length === 1 && R1.length === 1 && !cycling();
    return `<div class="page"><h1>Products</h1><p>${plural(L.length, 'product')}, in the order you’d usually put them on.</p></div><section><div class="pair">${btn('new', 'Add one', 'main')}${btn('many', 'Add several', 'quiet')}</div>
    ${buy.length ? `<h2 class="gaptop">To replace</h2><div class="steps two">${buy.map(p => `<div class="step"><button class="main" data-a="edit:${p.id}"><span class="pic">${ves('p:' + p.id)}</span><span><h3>${esc(title(p))}</h3><p>${[p.low ? 'Running low' : '', ageText(p)].filter(Boolean).join('. ')}</p></span></button><button class="mini" data-a="fresh:${p.id}">Got a new one</button></div>`).join('')}</div><h2 class="gaptop">On my shelf</h2>` : ''}
    ${ask ? `<div class="offer"><h3>Try skin cycling</h3><p>You have an exfoliating acid and a retinoid. A gentle rhythm is one night of acid, one night of retinoid, then two nights of rest. Galet can keep track of which night it is.</p>${btn('cycle', 'Start tonight', 'main')}</div>` : ''}
    <div class="steps two">${L.map(p => `<div class="step${p.off ? ' away' : ''}"><button class="main" data-a="edit:${p.id}"><span class="pic">${ves('p:' + p.id)}</span><span><h3>${esc(title(p))}</h3><p>${p.off ? 'Paused' : whenText(p) + (p.low ? '. Running low' : '')}</p></span></button></div>`).join('')}</div></section>`;
  },
  progress() {
    const [pa, pk] = (sub || '').split(':'); if (pa === 'd' && isDay(pk)) return dayPage(pk); if (sub === 'photos') return photoPage();
    const st = streak(), D7 = Array.from({ length: 28 }, (_, i) => shift(i - 27 + (6 - (shift(0).getDay() + 6) % 7))), days = Object.values(S.days), face = days.reduce((a, d) => a + d.s, 0), wk = Array.from({ length: 7 }, (_, i) => S.days[dayKey(shift(-i))]?.s || 0).reduce((a, b) => a + b, 0), tk = dayKey();
    const best = (() => { let m = 0, c = 0, p = null; for (const k of Object.keys(S.days).filter(k => S.days[k].k).sort()) { const t = Date.UTC(...k.split('-').map((v, i) => i === 1 ? v - 1 : +v)); c = p !== null && t - p === 864e5 ? c + 1 : 1; p = t; m = Math.max(m, c); } return m; })();
    const fact = (a, b) => `<div><b>${a}</b>${b}</div>`, tone = ['Fair', 'Light', 'Medium', 'Tan', 'Deep'];
    return `<div class="page"><h1>${st ? plural(st, 'day') + ' in a row' : 'Progress'}</h1><p>${st ? 'Any day with at least one step done counts.' : 'Do one step today and your streak begins.'}</p></div>
    <div class="duo"><section><div class="head"><h2>Last 4 weeks</h2></div><div class="week month">${WEEK.map(d => `<span>${DAY[d][0]}</span>`).join('')}${D7.map(d => { const k = dayKey(d), t = S.days[k], p = t?.n ? Math.round(t.k / t.n * 100) : 0; return `<button data-a="day1:${k}"${k > tk ? ' disabled' : ''} class="${p >= 100 ? 'full ' : ''}${k === tk ? 'today' : ''}${k > tk ? ' later' : ''}${t?.f?.length || t?.no ? ' noted' : ''}" style="--p:${p}" aria-label="${short(d)}, ${p}% done"><i></i>${d.getDate()}</button>`; }).join('')}</div><p class="soft sub2">Tap a day to see it or to fix something you forgot to tick.</p></section>
    <section><div class="head"><h2>Photos</h2>${PH.length > 1 ? '<button class="text" data-a="photos">Compare</button>' : ''}</div>${photoStrip()}<div class="head" style="margin-top:22px"><h2>So far</h2></div><div class="facts">${fact(best, 'longest streak')}${fact(Math.round(wk / 60), 'face min this week')}${fact(Math.round(face / 60), 'face min in total')}</div></section></div>
    <section><div class="head"><h2>Settings</h2></div><div class="rows">
    <div class="row"><label for="tam"><h3>Morning routine</h3><p>The time shown on Today</p></label><input type="time" id="tam" data-t="am" value="${S.times.am}"></div>
    <div class="row"><label for="tpm"><h3>Night routine</h3><p>A day ends at 4 AM, so late nights still count</p></label><input type="time" id="tpm" data-t="pm" value="${S.times.pm}"></div>
    <div class="row wrap"><div><h3>Guidance</h3><p>Voice reads each move aloud, handy with your eyes closed</p></div>${seg([['off', 'Off'], ['bell', 'Chimes'], ['voice', 'Voice']], S.snd, 'snd')}</div>
    <div class="row wrap"><div><h3>Skin tone of the drawings</h3></div><div class="tones">${tone.map((t, i) => `<button data-a="skin:${i}" class="t${i}" aria-pressed="${S.skin === i}" aria-label="${t}"></button>`).join('')}</div></div>
    <div class="row one"><div><h3>Backup</h3><p>Copy this code to keep your routines or move them to another device. Photos aren’t in it. To get them back, paste your code here and press Restore.</p><textarea id="bak" aria-label="Backup code" spellcheck="false" autocapitalize="off"></textarea><div class="pair">${btn('bak:copy', 'Copy my code', 'main')}${btn('bak:load', 'Restore', 'quiet')}</div><p id="bakmsg" role="status"></p></div></div>
    <div class="row"><div><h3>Erase everything</h3><p>Products, routines, history and photos</p></div>${btn('wipe', 'Erase', 'quiet')}</div></div></section>${care()}`;
  }
};
const care = () => `<section><div class="head"><h2>Good to know</h2></div><ul class="tips"><li>Keep the pressure light and always use oil or cream with a stone. Skin that turns pink is fine; bruises mean it’s too hard.</li><li>Skip areas with active acne, a rash, sunburn or broken skin. After injectables or surgery, ask your practitioner first.</li><li>Gua sha can bring down puffiness for a few hours. For face exercises, one small 2018 study saw slightly fuller cheeks after 20 weeks of regular practice, so expect subtle changes.</li></ul></section>`;
let area = 'all', made = null;
const session = () => made ||= buildSession(S.goal);
function builder() {
  const g = S.goal, l = session();
  return `<section><div class="build"><h2>What do you want to work on?</h2><div class="chips">${Object.entries(GOALS).map(([k, [n]]) => `<button data-a="goal:${k}" aria-pressed="${g.g.includes(k)}">${n}</button>`).join('')}</div>
  <div class="opts">${seg([3, 5, 10, 15].map(t => [t, t + ' min']), g.t, 'mins')}${seg([[1, 'With my stone'], [0, 'Hands only']], g.st, 'stone')}</div>
  <div class="reel">${l.map(e => `<button data-a="see:${e.id}"><span class="mug">${MOVES.still(MOVES.by[e.id])}</span>${MOVES.by[e.id].n}</button>`).join('')}</div>
  ${btn('gosession', `${svg(I.play, 20)}Start, ${mins(roSecs(l))}`, 'main')}${btn('savesession', 'Save as a routine', 'plain')}</div></section>`;
}
const skinCheck = k => { const f = S.days[k]?.f || []; return `<div class="head"><h2>${k === dayKey() ? 'How’s your skin today?' : 'How your skin was'}</h2></div><div class="chips">${Object.entries(SKIN).map(([t, n]) => `<button data-a="skin2:${k}:${t}" aria-pressed="${f.includes(t)}">${n}</button>`).join('')}</div>`; };
function dayPage(k) {
  const d = dateOf(k), slots = ['am', 'pm', ...extras(d)], done = S.days[k]?.d || [];
  const rows = s => [...new Set([...due(s, d), ...done.filter(i => i.startsWith(s + '|')).map(i => i.slice(s.length + 1)).filter(thing)])];
  return `<div class="page">${back('tab:progress', 'Progress')}<h1>${k === dayKey() ? 'Today' : d.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}</h1></div>${slots.map(s => { const l = rows(s); return l.length ? `<section><div class="head"><h2>${s === 'am' ? 'Morning' : s === 'pm' ? 'Night' : clock(s)}</h2></div><div class="steps">${l.map(x => { const on = isDone(s, x, k); return `<div class="step"><button class="main" data-a="past:${k}:${s}:${x}" aria-pressed="${on}"><span class="pic">${ves(x)}</span><span><h3>${esc(name(x))}</h3></span></button><button class="tick" data-a="past:${k}:${s}:${x}" aria-pressed="${on}" aria-label="${esc(name(x))} done">${on ? svg(I.check) : ''}</button></div>`; }).join('')}</div></section>` : ''; }).join('')}
  <section>${skinCheck(k)}<label class="lab" for="dn">Note</label><input id="dn" class="inp" data-n="${k}" maxlength="300" value="${esc(S.days[k]?.no || '')}" placeholder="New serum, slept badly" autocomplete="off"></section>`;
}
/* Photos stay in this browser's own storage: they are never sent, and never in the backup */
let PH = [], cmp = [0, 0];
const store = (mode, f) => new Promise((ok, no) => { const o = indexedDB.open('galet', 1); o.onupgradeneeded = () => o.result.createObjectStore('photos', { keyPath: 'id' }); o.onerror = () => no(o.error); o.onsuccess = () => { const t = o.result.transaction('photos', mode), q = f(t.objectStore('photos')); t.oncomplete = () => { o.result.close(); ok(q.result); }; t.onerror = t.onabort = () => { o.result.close(); no(t.error); }; }; });
async function loadPhotos() { try { const l = await store('readonly', s => s.getAll()); PH.forEach(p => URL.revokeObjectURL(p.u)); PH = l.sort((a, b) => a.id - b.id).map(p => ({ id: p.id, d: p.d, u: URL.createObjectURL(new Blob([p.b], { type: 'image/jpeg' })) })); cmp = [0, PH.length - 1]; if (view === 'progress' && !G) draw(); } catch {} }
async function addPhoto(file) {
  const u = URL.createObjectURL(file);
  try {
    const im = new Image(); im.src = u; await im.decode(); const k = Math.min(1, 1100 / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas'); c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
    const b = await (await new Promise(ok => c.toBlob(ok, 'image/jpeg', .85))).arrayBuffer(); await store('readwrite', s => s.put({ id: Date.now(), d: dayKey(), b })); navigator.storage?.persist?.().catch(() => {}); await loadPhotos();
  } catch { const m = $('#phmsg'); if (m) m.textContent = 'This photo couldn’t be saved. Try another one.'; }
  URL.revokeObjectURL(u);
}
const photoStrip = () => `<div class="strip"><label class="shot">${svg(I.cam, 26)}<span>Take a photo</span><input type="file" id="cam" accept="image/*"></label>${[...PH].reverse().map(p => `<button data-a="photo:${p.id}"><img src="${p.u}" alt="Photo from ${short(dateOf(p.d))}">${short(dateOf(p.d))}</button>`).join('')}</div><p class="soft sub2" id="phmsg" role="status">${PH.length ? 'Photos stay on this device only.' : 'One a week is enough: same light, same distance, relaxed face. Photos stay on this device only.'}</p>`;
function photoPage() {
  const a = PH[cmp[0]], b = PH[cmp[1]]; if (!a || !b) return `<div class="page">${back('tab:progress', 'Progress')}<h1>Photos</h1><p>No photos yet.</p></div>`;
  const n = gap(a.d, b.d), pick = (i, t) => `<div class="pickp"><h3>${t}</h3><div class="strip small">${PH.map((p, j) => `<button data-a="cmp:${i}:${j}" aria-pressed="${cmp[i] === j}"><img src="${p.u}" alt="">${short(dateOf(p.d))}</button>`).join('')}</div></div>`;
  return `<div class="page">${back('tab:progress', 'Progress')}<h1>${PH.length > 1 ? n ? `${plural(Math.abs(n), 'day')} apart` : 'Same day' : 'Photo'}</h1></div><section class="slim">${PH.length > 1 ? `<div class="versus" style="--cut:50%"><img src="${b.u}" alt="${short(dateOf(b.d))}"><img class="over" src="${a.u}" alt="${short(dateOf(a.d))}"><span>${short(dateOf(a.d))}</span><span>${short(dateOf(b.d))}</span><i></i><input type="range" id="cut" min="0" max="100" value="50" aria-label="Slide to compare"></div>${pick(0, 'Before')}${pick(1, 'After')}` : `<img class="solo" src="${b.u}" alt="">`}${btn('delphoto', `Delete the photo from ${short(dateOf(b.d))}`, 'quiet')}</section>`;
}
const picks = () => S.pick.map(i => ex(i));
const stage = (m, c = '') => `<svg class="fig live ${c}" viewBox="0 0 300 330" data-m="${m.id}" role="img" aria-label="${esc(m.n)}: ${esc(m.how.join(' '))}">${MOVES.picture(m, m.peak ?? .5)}</svg>`;
const howTo = m => `<ol class="how">${m.how.map(h => `<li>${h}</li>`).join('')}</ol>`;
let from = 'moves';
function movePage(m) {
  const on = S.pick.includes(m.id);
  return `<div class="field ${slotNow()} show"><div class="split"><div>${back('back', 'Back')}${stage(m)}</div><div><h1>${m.n}</h1><p>${m.area}. ${m.d}</p>${howTo(m)}</div></div></div><section class="slim">${btn('try:' + m.id, `Do it now, ${amount(ex(m.id))}`, 'main')}${btn('pick:' + m.id, on ? 'Remove from my choice' : 'Add to my choice', 'quiet')}</section>`;
}
function routinePage(r) {
  const on = r.ex.filter((e, i) => !off.has(i)), stoneToo = r.ex.some(e => MOVES.by[e.id].g === 'stone');
  return `<div class="page"><div class="head">${back('tab:face', 'Face')}<button class="text" data-a="editro:${r.id}">Edit</button></div><h1>${esc(r.n)}</h1><p>${whenText(r)}.${stoneToo ? ' You’ll need your stone and a few drops of oil.' : ''}</p></div><section>${on.length ? `<div class="startbox">${btn('startro:' + r.id, `${svg(I.play, 20)}Start ${plural(on.length, 'move')}, ${mins(roSecs(on))}`, 'main')}</div>` : ''}<p class="soft sub">Untick any move you want to skip this time.</p><div class="steps">${r.ex.map((e, i) => moveRow(MOVES.by[e.id], `<button class="tick" data-a="skipx:${i}" aria-pressed="${!off.has(i)}" aria-label="Include ${MOVES.by[e.id].n}">${off.has(i) ? '' : svg(I.check)}</button>`, amount(e))).join('')}</div></section>`;
}
function routineForm() {
  const r = D, has = new Set(r.ex.map(e => e.id));
  return `<div class="page form"><div class="head">${back('leave', 'Cancel')}</div><h1>${r.id ? 'Edit routine' : 'New routine'}</h1><label for="fn">Name</label><input id="fn" data-f="n" maxlength="60" value="${esc(r.n)}" placeholder="Evening gua sha" autocomplete="off">
  ${whenForm(r, true)}<h2>Moves${r.ex.length ? `<span class="soft">${mins(roSecs(r.ex))}</span>` : ''}</h2>
  <div class="steps">${r.ex.map((e, i) => { const m = MOVES.by[e.id]; return `<div class="exe"><span class="mug">${MOVES.still(m)}</span><h3>${m.n}</h3><span class="pairs">${icon(`exmove:${i}:-1`, 'up', `Move ${m.n} up`, i ? '' : 'none')}${icon(`exmove:${i}:1`, 'down', `Move ${m.n} down`, i < r.ex.length - 1 ? '' : 'none')}${icon(`exdel:${i}`, 'close', `Remove ${m.n}`)}</span><div class="amt">${icon(`less:${i}`, 'minus', 'Less')}<b>${e.m === 'secs' ? e.v + ' s' : e.v + ' ×'}</b>${icon(`more:${i}`, 'plus', 'More')}${seg([['reps', 'Count'], ['secs', 'Timer']], e.m, 'mode:' + i)}${m.sides ? '<small>each side</small>' : ''}</div></div>`; }).join('') || '<p class="soft">Add your first move below.</p>'}</div>
  <h2>Add moves</h2><div class="adds">${MOVES.list.filter(m => !has.has(m.id)).map(m => `<button data-a="exadd:${m.id}"><span class="mug">${MOVES.still(m)}</span>${m.n}</button>`).join('')}</div>
  ${r.id ? btn('delro', 'Delete routine', 'quiet') : ''}<div class="ends"><p id="msg" role="status"></p>${btn('savero', 'Save routine', 'main')}</div></div>`;
}
const typeGrid = (a, v) => Object.entries(TYPES).map(([id, t]) => `<button data-a="${a}:${id}" aria-pressed="${v === id}">${vessel(t.s, COLORS[t.c][1])}${t.n}</button>`).join('');
const WAITS = [[0, 'None'], [30, '30 s'], [60, '1 min'], [300, '5 min'], [600, '10 min']], LASTS = [3, 6, 12, 18, 24];
const allDays = () => [0, 1, 2, 3, 4, 5, 6];
const usual = (t, n = '') => { const T = TYPES[t], N = /\b(night|nuit|overnight|pm)\b/i.test(n), J = /\b(day|jour|morning|matin|am)\b/i.test(n) && !N; return { t, c: T.c, am: N ? 0 : J ? 1 : T.am || 0, pm: J ? 0 : N ? 1 : T.pm || 0, x: [], days: T.days ? [...T.days] : allDays(), ev: 0, st: dayKey() }; };
function productForm() {
  const p = D;
  return `<div class="page form"><div class="head">${back('leave', 'Cancel')}</div><h1>${p.id ? 'Edit product' : 'New product'}</h1>
  <label for="fn">Name</label><input id="fn" data-f="n" maxlength="60" value="${esc(p.n)}" placeholder="CeraVe hydrating cleanser" autocomplete="off" enterkeyhint="done"><div id="fbody">${productBody()}</div>
  <div class="ends"><p id="msg" role="status"></p>${btn('savep', p.id ? 'Save' : 'Add to my shelf', 'main')}</div>${p.id ? `<div class="pair">${btn('pausep', p.off ? 'Use it again' : 'Pause it', 'quiet')}${btn('delp', 'Delete', 'quiet')}</div>` : ''}</div>`;
}
function productBody() {
  const p = D, t = TYPES[p.t], u = useBy(p);
  return `<div class="typeline"><span class="pic big">${vessel(t.s, COLORS[p.c][1])}</span><div><h3>${t.n}</h3><p class="soft">${p.auto ? 'Worked out from the name' : 'Type of product'}</p><button class="mini" data-a="grid">${p.grid ? 'Close the list' : 'Change'}</button></div></div>${p.grid ? `<div class="types">${typeGrid('type', p.t)}</div>` : ''}<p class="note">${t.tip}</p>${p.id ? `<div class="chips"><button data-a="low" aria-pressed="${!!p.low}">Running low, remind me to buy it</button></div>` : ''}
  ${whenForm(p)}
  ${p.more ? `<h2>Wait before the next step</h2><div class="seg wide">${WAITS.map(([v, n]) => `<button data-a="wait:${v}" aria-pressed="${p.wait === v}">${n}</button>`).join('')}</div>
  <h2>Opened on</h2>${p.op ? `<div class="time"><input type="date" id="fd" data-d="op" value="${p.op}" max="${dayKey()}" aria-label="Opened on">${icon('noop', 'close', 'Remove the date')}</div><p class="soft">Lasts, in months (look for the open jar on the label)</p><div class="seg wide">${LASTS.map(v => `<button data-a="lasts:${v}" aria-pressed="${p.mo === v}">${v}</button>`).join('')}</div><p class="soft">Use by ${u.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}. It moves to “To replace” a month before.</p>` : `<div class="chips"><button data-a="opened">I opened it today</button><button data-a="opened:30">About a month ago</button><button data-a="opened:90">3 months ago</button></div>`}
  <h2>Colour of the packaging</h2><div class="tones">${COLORS.map(([n, c], i) => `<button data-a="color:${i}" style="background:${c}" aria-pressed="${p.c === i}" aria-label="${n}"></button>`).join('')}</div>
  <label class="lab" for="fo">Note to yourself</label><input id="fo" class="inp" data-f="note" maxlength="200" value="${esc(p.note)}" placeholder="2 pumps, avoid the eyes" autocomplete="off">` : `<button class="text more" data-a="more">More: opening date, waiting time, colour, note</button>`}`;
}
const redo = () => { const b = $('#fbody'); if (b) b.innerHTML = productBody(); };
// Several products at once, one per line
const lines = () => [...new Set(D.txt.split(/[\n;]+/).map(l => l.replace(/^[\s\-•*\d.)]+(?=\D)/, '').trim().slice(0, 60)).filter(Boolean))].slice(0, 40);
function manyForm() {
  return `<div class="page form"><div class="head">${back('leave', 'Cancel')}</div><h1>Add several</h1><p class="soft">One product per line. The microphone on your keyboard works well for this.</p><label class="lab" for="fm">Your products</label><textarea id="fm" class="tall" data-f="txt" placeholder="CeraVe hydrating cleanser&#10;Vitamin C serum&#10;Night cream&#10;SPF 50" autocapitalize="sentences">${esc(D.txt)}</textarea><div id="mlist">${manyList()}</div><div class="ends"><p id="msg" role="status"></p>${btn('savemany', 'Add to my shelf', 'main')}</div></div>`;
}
const typeOf = n => D.ts[n] || guess(n) || 'other';
const manyList = () => lines().map((n, i) => { const t = typeOf(n), u = usual(t, n); return `<div class="step"><div class="main"><span class="pic">${vessel(TYPES[t].s, COLORS[TYPES[t].c][1])}</span><span><h3>${esc(n)}</h3><p>${whenText(u)}</p><select data-line="${i}" id="ty${i}" aria-label="Type of ${esc(n)}">${Object.entries(TYPES).map(([k, v]) => `<option value="${k}"${k === t ? ' selected' : ''}>${v.n}</option>`).join('')}</select></span></div></div>`; }).join('') + (lines().length ? '<p class="soft">You can change the days and times of each one afterwards.</p>' : '');

/* ---------- Drawing the page ---------- */
let raf = 0;
function draw() {
  const a = document.activeElement?.dataset?.a, id = document.activeElement?.id;
  app.innerHTML = screens[view](); tabs.hidden = !!(D && sub); document.body.classList.toggle('editing', tabs.hidden); document.documentElement.dataset.skin = S.skin;
  const f = id ? document.getElementById(id) : a && [...app.querySelectorAll('[data-a]')].find(b => b.dataset.a === a); f?.focus({ preventScroll: true });
  tabRow.querySelectorAll('button').forEach((b, i) => TABS[i][0] === view ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
  lens.to(TABS.findIndex(t => t[0] === view)); bar(slot === 'am' && view === 'today' ? '#ef7fa0' : ''); alive();
}
const bar = c => { $('meta[name=theme-color]').content = c || getComputedStyle(document.body).backgroundColor; };
function show(v, s = null) {
  const at = k => TABS.findIndex(t => t[0] === k), d = at(v) - at(view); app.style.setProperty('--dx', (s ? 1 : Math.sign(d)) * 26 + 'px');
  view = v; sub = s; sorting = false; if (!s || !/^(e:|new|many|p:)/.test(s)) D = null; draw(); app.style.animation = 'none'; app.offsetWidth; app.style.animation = ''; scrollTo(0, 0);
  const h = '#' + (s === 'moves' ? 'moves' : v); if (location.hash !== h) try { history.replaceState(null, '', h); } catch {}
}
function route() { const h = location.hash.slice(1); h === 'moves' ? show('face', 'moves') : show(screens[h] ? h : 'today'); }
function alive() { // the moving figure on a move's page
  cancelAnimationFrame(raf); const e = $('.live', app); if (!e) return; const m = MOVES.by[e.dataset.m]; let t0 = 0, last = 0;
  const f = t => { if (!e.isConnected || G) return; raf = requestAnimationFrame(f); if (t - last < 28) return; last = t; t0 ||= t; const n = (t - t0) / 1000 / m.per, i = Math.floor(n); e.innerHTML = MOVES.picture(m, n - i, i, !!m.sides && i % 6 > 2); };
  raf = requestAnimationFrame(f);
}

/* ---------- Guided routine ---------- */
let lock = null;
async function awake(on) { try { if (on && !lock) { lock = await navigator.wakeLock?.request('screen'); lock?.addEventListener('release', () => lock = null); if (!G) { lock?.release(); } } else if (!on) { await lock?.release(); lock = null; } } catch {} }
const expand = (list, extra = {}) => list.flatMap((e, i) => { const m = MOVES.by[e.id], one = { k: 'x', m, e, ...extra }; const two = m.sides ? [{ ...one, side: 'Right side' }, { ...one, side: 'Left side', left: true, again: true }] : [one]; if (i === list.length - 1) two[two.length - 1].end = true; return two; });
function begin(steps, info) {
  if (!steps.length) return;
  G = { steps, i: 0, ph: '', t: 0, paused: false, secs: 0, did: 0, skipped: 0, last: 0, ...info }; awake(true); try { actx ||= new (window.AudioContext || webkitAudioContext)(); actx.resume(); } catch {}
  G.focus = document.activeElement?.dataset?.a; play.className = G.slot || slotNow(); play.hidden = false; document.body.style.overflow = 'hidden'; app.inert = tabs.inert = true; bar(play.className === 'am' ? '#ef7fa0' : '#3d1450'); enter(); G.raf = requestAnimationFrame(tick);
}
function runSlot(s) { begin(due(s).filter(k => !isDone(s, k)).flatMap(k => k[0] === 'p' ? [{ k: 'p', key: k, slot: s }] : expand(thing(k).ex, { key: k, slot: s })), { slot: s, whole: true }); }
function runMoves(list, r) { const k = r && 'r:' + r.id, s = k && [slotNow(), 'am', 'pm', ...extras()].find(s => due(s).includes(k) && !isDone(s, k)); begin(expand(list, s ? { key: k, slot: s } : {}), { name: r?.n }); }
function close() { if (!G) return; cancelAnimationFrame(G.raf); bank(); const a = G.focus; G = null; awake(false); try { speechSynthesis?.cancel(); } catch {} play.hidden = true; play.innerHTML = ''; document.body.style.overflow = ''; app.inert = tabs.inert = false; draw(); [...app.querySelectorAll('[data-a]')].find(b => b.dataset.a === a)?.focus({ preventScroll: true }); }
function bank() { if (G.secs >= 1) { today().s += Math.round(G.secs); G.secs = 0; tally(); save(); } }
const head = () => `<div class="topbar"><button class="x" data-a="quit" aria-label="Close">${svg(I.close)}</button><div class="bar" style="--w:${G.i / G.steps.length * 100}%"><i></i></div><span class="num">${G.i + 1} / ${G.steps.length}</span></div>`;
function enter() {
  const s = G.steps[G.i]; if (!s) return finish(); G.t = 0; G.rep = -1; G.cue = ''; G.paused = false;
  if (s.k === 'p') {
    const p = thing(s.key), t = TYPES[p.t]; G.ph = 'prod'; speak(title(p));
    play.innerHTML = `<div class="stage">${head()}<div class="mid pop"><div class="bottle">${ves(s.key)}</div><h2>${esc(title(p))}</h2>${p.n ? `<p>${t.n}</p>` : ''}${p.note ? `<p class="memo">${esc(p.note)}</p>` : `<p class="soft">${t.tip}</p>`}</div><div>${btn('did', 'Done', 'white')}${btn('skip', 'Skip today', 'glass')}</div></div>`;
  } else {
    G.ph = 'ready'; G.need = s.again ? 4 : 7; const m = s.m;
    play.innerHTML = `<div class="stage">${head()}<div class="show"><svg class="fig" id="fig" viewBox="0 0 300 342" role="img" aria-label="${esc(m.n)}"></svg></div>
    <div class="info"><h2>${m.n}</h2><p id="side">${s.side || m.area}</p><div id="count" class="num" role="timer"></div><p id="cue"></p><div id="how">${howTo(m)}</div></div>
    <div class="ctl"><button data-a="prev" aria-label="Previous move">${svg(I.prev, 26)}</button><button class="big" id="pp" data-a="pause"></button><button data-a="next" aria-label="Next move">${svg(I.next, 26)}</button></div></div>`;
    speak(s.again ? 'Now the left side' : m.n + (s.side ? '. Right side' : '')); paint(); frame();
  }
  $('.go.white,#pp', play)?.focus({ preventScroll: true });
}
const len = s => s.e.m === 'secs' ? s.e.v : s.e.v * s.m.per;
const put = (id, t) => { const e = $(id, play); if (e && e.textContent !== t) e.textContent = t; };
function frame() { const s = G.steps[G.i], n = G.t / s.m.per, i = Math.floor(n + 1e-6); $('#fig', play).innerHTML = MOVES.picture(s.m, Math.max(0, n - i), i, s.left); }
function paint() { // what changes with each phase
  const run = G.ph === 'go' && !G.paused, b = $('#pp', play); $('.stage', play).classList.toggle('running', run);
  b.innerHTML = svg(I[run || (G.ph === 'ready' && !G.paused) ? 'pause' : 'play'], 32); b.setAttribute('aria-label', G.paused ? 'Resume' : 'Pause');
}
function tick(t) {
  if (!G) return; G.raf = requestAnimationFrame(tick); if (t - G.last < 28) return; const dt = G.last ? Math.min(.12, (t - G.last) / 1000) : 0; G.last = t;
  const s = G.steps[G.i]; if (!s) return;
  if (G.ph === 'wait') { const l = Math.max(0, G.until - Date.now()); put('#count', l >= 6e4 ? `${Math.floor(Math.ceil(l / 1000) / 60)}:${String(Math.ceil(l / 1000) % 60).padStart(2, '0')}` : Math.ceil(l / 1000) + ''); if (!l) { bell(784); go(1); } return; }
  if (s.k !== 'x' || G.paused) return;
  G.t += dt; const ring = $('#pp', play);
  if (G.ph === 'ready') { const l = Math.ceil(G.need - G.t); put('#count', l > 0 ? `${l}` : ''); put('#cue', s.again ? 'Switch sides' : 'Get ready'); if (G.t >= G.need) { G.ph = 'go'; G.t = 0; G.rep = 0; bell(660); paint(); } return frame(); }
  G.secs += dt; const L = len(s), u = G.t % s.m.per / s.m.per, n = Math.floor(G.t / s.m.per);
  if (G.t >= L) { bell(784, .7); return go(1); }
  if (n !== G.rep) { G.rep = n; if (s.e.m === 'reps') bell(523, .3, .07); }
  if (s.e.m === 'secs') { const l = Math.ceil(L - G.t); put('#count', l + ' s'); } else { const c = `${n + 1} of ${s.e.v}`; put('#count', c); }
  const C = s.m.cue, i = C.findLastIndex ? C.findLastIndex(c => u >= c[0]) : C.length - 1 - [...C].reverse().findIndex(c => u >= c[0]), c = C[i], end = C[i + 1]?.[0] ?? 1;
  put('#cue', c[1] + (c[2] ? ` ${Math.max(1, Math.ceil(c[2] * (end - u) / (end - c[0])))}` : ''));
  ring.style.setProperty('--w', (G.t / L * 100).toFixed(1)); frame();
}
function go(d) { // to the next or previous step
  const s = G.steps[G.i]; bank();
  if (d > 0) { if (s.k === 'x') G.did++; if (s.end && s.key && !isDone(s.slot, s.key)) mark(s.slot, s.key, true); }
  G.i = Math.max(0, G.i + d); enter();
}
function did() {
  const s = G.steps[G.i], p = thing(s.key); mark(s.slot, s.key, true); G.did++; bell(660);
  if (!p.wait || G.i === G.steps.length - 1) return go(1);
  G.ph = 'wait'; G.until = Date.now() + p.wait * 1000; const n = G.steps[G.i + 1];
  play.innerHTML = `<div class="stage">${head()}<div class="mid"><div class="bottle small">${ves(s.key)}</div><h2>Let it sink in</h2><div id="count" class="num" role="timer"></div><p>Next: ${esc(n.k === 'p' ? title(thing(n.key)) : n.m.n)}</p></div><div>${btn('nowait', 'Continue now', 'white')}</div></div>`; $('.go.white', play).focus({ preventScroll: true });
}
function finish() {
  G.ph = 'end'; bell(523, 1.2); setTimeout(() => bell(784, 1.4), 180); const s = G.slot, keys = s ? due(s) : [], left = keys.filter(k => !isDone(s, k)).length, m = Math.round((today().s || 0) / 60);
  const h = !s ? 'Well done' : left ? 'Routine finished' : s === 'am' ? 'Morning done' : 'Night done'; speak(h);
  play.innerHTML = `<div class="stage"><div class="mid pop">${s ? shelf(s, keys).replace(/data-a="[^"]*"/g, 'tabindex="-1" disabled') : `<div class="bottle">${vessel('stone', jade)}</div>`}<h2 class="end">${h}</h2><p>${s && left ? `${plural(left, 'step')} skipped. Tomorrow is another day.` : s === 'am' ? 'Have a good day.' : s ? 'Sleep well.' : `${esc(G.name || 'Your moves')}: finished.`}</p>${m ? `<p class="soft">${plural(m, 'minute')} of face care today</p>` : ''}</div>${btn('quit', 'Close', 'white')}</div>`; $('.go', play).focus({ preventScroll: true });
}
function pause(on = !G.paused) { if (G.steps[G.i]?.k !== 'x' || G.ph === 'end' || G.paused === on) return; G.paused = on; paint(); put('#cue', on ? 'Paused' : ''); }

/* ---------- Controls ---------- */
const say = t => { const m = $('#msg'); if (m) { m.textContent = t; m.scrollIntoView({ block: 'nearest' }); } };
const sure = (b, f) => { if (b.dataset.sure) return f(); const t = b.textContent; b.dataset.sure = 1; b.textContent = 'Press again to confirm'; setTimeout(() => { if (b.isConnected) { delete b.dataset.sure; b.textContent = t; } }, 3500); };
const fresh = t => { D = { kind: 'p', id: null, n: '', note: '', wait: 0, off: 0, op: '', mo: 12, low: 0, own: {}, ...usual(t), grid: 0, more: 0 }; show('products', 'new'); };
const retype = t => { const u = usual(t, D.n); D.t = t; if (!D.own.c) D.c = u.c; if (!D.own.when) { D.am = u.am; D.pm = u.pm; } if (!D.own.days) D.days = u.days; };
const planned = () => D.kind === 'r' && !D.am && !D.pm && !D.x.length || ((D.ev || D.days.length) && (D.am || D.pm || D.x.length));
const record = () => { const { kind, own, grid, more, auto, ...o } = D; o.x = [...new Set(o.x)].sort(); o.n = o.n.trim(); if ('note' in o) o.note = o.note.trim(); return o; };
const A = {
  tab: v => show(v), moves: () => show('face', 'moves'), slot(v) { slot = v; draw(); }, sort() { sorting = !sorting; draw(); },
  tick(...a) { a.pop(); const k = a.splice(-2).join(':'), s = a.join(':'); mark(s, k); if (isDone(s, k)) bell(660, .4, .08); draw(); },
  move(s, p, id, d) { const k = p + ':' + id, vis = due(s), full = ordered(s), to = vis[vis.indexOf(k) + +d]; if (!to) return; const i = full.indexOf(to); full.splice(full.indexOf(k), 1); full.splice(i, 0, k); S.ord[s] = full; save(); draw(); },
  run: runSlot, open(id) { off = new Set(); show('face', 'r:' + id); }, see(id) { from = [view, sub, scrollY]; show('face', 'm:' + id); }, back() { const [v, s, y] = Array.isArray(from) ? from : ['face', 'moves', 0]; show(v, s); scrollTo(0, y); },
  pick(id) { S.pick = S.pick.includes(id) ? S.pick.filter(x => x !== id) : [...S.pick, id]; save(); draw(); }, unpick() { S.pick = []; save(); draw(); }, go: () => runMoves(picks()), try: id => runMoves([ex(id)]),
  keep() { D = { kind: 'r', id: null, n: '', ex: picks(), am: 0, pm: 0, x: [], days: allDays(), ev: 0, st: dayKey(), picked: 1 }; show('face', 'e:new'); },
  newro() { D = { kind: 'r', id: null, n: '', ex: [], am: 0, pm: 0, x: [], days: allDays(), ev: 0, st: dayKey() }; show('face', 'e:new'); }, editro(id) { D = { kind: 'r', ...structuredClone(ro(id)) }; show('face', 'e:' + id); },
  startro(id) { runMoves(ro(id).ex.filter((e, i) => !off.has(i)), ro(id)); }, skipx(i) { off.has(+i) ? off.delete(+i) : off.add(+i); draw(); },
  leave() { D.kind === 'p' ? show('products') : D.id ? show('face', 'r:' + D.id) : show('face', D.picked ? 'moves' : null); },
  exadd(id) { D.ex.push(ex(id)); draw(); }, exdel(i) { D.ex.splice(i, 1); draw(); }, exmove(i, d) { const [e] = D.ex.splice(i, 1); D.ex.splice(+i + +d, 0, e); draw(); },
  less(i) { bump(D.ex[i], -1); }, more(i) { bump(D.ex[i], 1); }, mode(i, m) { const e = D.ex[i], per = MOVES.by[e.id].per; if (e.m === m) return; e.v = m === 'secs' ? Math.max(10, Math.min(600, Math.round(e.v * per / 5) * 5)) : Math.max(1, Math.min(100, Math.round(e.v / per))); e.m = m; draw(); },
  savero() { if (!D.ex.length) return say('Add at least one move first.'); if (!planned()) return say('Choose at least one day.'); const p = D.picked, o = record(); delete o.picked; o.n ||= 'My routine'; if (o.id) S.ros[S.ros.findIndex(r => r.id === o.id)] = o; else { o.id = newId(); S.ros.push(o); if (p) S.pick = []; } tally(); save(); off = new Set(); show('face', 'r:' + o.id); },
  delro: (_, b) => sure(b, () => { S.ros = S.ros.filter(r => r.id !== D.id); tally(); save(); show('face'); }),
  new: () => fresh('clean'), many() { D = { kind: 'p', id: null, txt: '', ts: {} }; show('products', 'many'); }, edit(id) { D = { kind: 'p', own: { t: 1, c: 1, days: 1, when: 1 }, more: 1, ...structuredClone(prod(id)) }; show('products', 'p:' + id); },
  type(t) { D.own.t = 1; D.auto = 0; D.grid = 0; retype(t); redo(); }, grid() { D.grid = !D.grid; redo(); }, more() { D.more = 1; redo(); },
  opened(d) { D.op = dayKey(shift(-(+d || 0))); redo(); }, noop() { D.op = ''; redo(); }, lasts(v) { D.mo = +v; redo(); },
  savemany() { const l = lines(); if (!l.length) return say('Type at least one product first.'); for (const n of l) S.prods.push({ id: newId(), n, note: '', wait: 0, off: 0, op: '', mo: 12, low: 0, ...usual(typeOf(n), n) }); tally(); save(); show('products'); },
  low() { D.low = D.low ? 0 : 1; redo(); }, fresh(id) { const p = prod(id); p.low = 0; p.op = dayKey(); save(); draw(); },
  cycle() { const go = (l, n) => l.forEach(p => Object.assign(p, { am: 0, pm: 1, x: [], ev: 4, st: dayKey(shift(n)) })); go(actives('acid'), 0); go(actives('retin'), 1); tally(); save(); slot = 'pm'; show('today'); },
  rhythm(v) { if (D.own) D.own.days = 1; D.ev = +v ? 3 : 0; D.st = dayKey(); part(); }, every(d) { D.ev = Math.max(2, Math.min(30, D.ev + +d)); part(); }, from(k) { D.st = k; part(); },
  area(k) { area = k; draw(); }, goal(k) { const g = S.goal.g; S.goal.g = g.includes(k) ? g.filter(x => x !== k) : [...g, k]; made = null; save(); draw(); }, mins(t) { S.goal.t = +t; made = null; save(); draw(); }, stone(v) { S.goal.st = +v; made = null; save(); draw(); },
  gosession: () => runMoves(session()), savesession() { D = { kind: 'r', id: null, n: S.goal.g.length ? listed(S.goal.g.map(k => GOALS[k][0].toLowerCase())).replace(/^./, c => c.toUpperCase()) : '', ex: structuredClone(session()), am: 0, pm: 0, x: [], days: allDays(), ev: 0, st: dayKey() }; show('face', 'e:new'); },
  skin2(k, t) { const d = today(k); d.f = d.f.includes(t) ? d.f.filter(x => x !== t) : [...d.f, t]; save(); draw(); }, day1(k) { show('progress', 'd:' + k); },
  past(k, ...a) { a.pop(); const x = a.splice(-2).join(':'); mark(a.join(':'), x, undefined, k); draw(); },
  photos() { cmp = [0, PH.length - 1]; show('progress', 'photos'); }, photo(id) { cmp = [0, PH.findIndex(p => p.id === +id)]; show('progress', 'photos'); }, cmp(i, j) { cmp[i] = +j; draw(); },
  delphoto: (_, b) => sure(b, async () => { try { await store('readwrite', s => s.delete(PH[cmp[1]].id)); } catch {} view = 'progress'; await loadPhotos(); show('progress', PH.length ? 'photos' : null); }),
  color(i) { D.c = +i; D.own.c = 1; redo(); }, wait(v) { D.wait = +v; redo(); },
  when(k) { if (D.own) D.own.when = 1; if (k === 'x') D.x = D.x.length ? [] : ['13:00']; else D[k] = D[k] ? 0 : 1; part(); }, addtime() { const h = (+D.x.at(-1).slice(0, 2) + 2) % 24; D.x.push(String(h).padStart(2, '0') + ':00'); part(); }, untime(i) { D.x.splice(i, 1); part(); },
  day(d) { d = +d; if (D.own) D.own.days = 1; D.days = D.days.includes(d) ? D.days.filter(x => x !== d) : [...D.days, d].sort(); part(); },
  savep() { if (!planned()) return say(D.ev || D.days.length ? 'Choose when you use it: morning, night or another time.' : 'Choose at least one day.'); const o = record(); if (o.id) S.prods[S.prods.findIndex(p => p.id === o.id)] = o; else { o.id = newId(); S.prods.push(o); } tally(); save(); show('products'); },
  pausep() { D.off = D.off ? 0 : 1; if (planned()) A.savep(); else { prod(D.id).off = D.off; tally(); save(); show('products'); } }, delp: (_, b) => sure(b, () => { S.prods = S.prods.filter(p => p.id !== D.id); tally(); save(); show('products'); }),
  snd(v) { S.snd = v; save(); draw(); v === 'voice' ? speak('Voice guidance is on') : bell(660); }, skin(i) { S.skin = +i; save(); draw(); },
  bak(a) { const t = $('#bak'), m = $('#bakmsg');
    if (a === 'copy') { t.value = btoa(unescape(encodeURIComponent(JSON.stringify(S)))); t.select(); (navigator.clipboard?.writeText(t.value) || Promise.reject()).then(() => m.textContent = 'Code copied.', () => m.textContent = 'Select the code above and copy it.'); }
    else try { const o = JSON.parse(decodeURIComponent(escape(atob(t.value.trim())))); if (o?.v !== 1 || !Array.isArray(o.ros)) throw 0; S = clean(o); save(); draw(); $('#bakmsg').textContent = 'Everything is back.'; } catch { m.textContent = 'This code isn’t complete. Copy it again from the start.'; } },
  wipe: (_, b) => sure(b, () => { store('readwrite', s => s.clear()).then(loadPhotos, () => {}); made = null; S = clean(); save(); show('today'); }),
  quit: close, did, skip() { G.skipped++; G.i++; enter(); }, nowait: () => go(1), pause: () => { if (G.ph === 'ready' && !G.paused && G.t > .3) return pause(true); pause(); }, next() { if (G.steps[G.i].k === 'x') go(1); }, prev() { if (G.t > 3 || !G.i) enter(); else { G.i--; enter(); } }
};
const part = () => D.kind === 'p' ? redo() : draw();
function bump(e, d) { const s = e.m === 'secs'; e.v = Math.max(s ? 5 : 1, Math.min(s ? 600 : 100, e.v + d * (s ? 5 : 1))); draw(); }
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || b.disabled) return; const [f, ...p] = (b.dataset.a || '').split(':'); if (A[f]) p.length ? A[f](...p, b) : A[f](undefined, b);
});
document.addEventListener('change', e => {
  if (e.target.id === 'cam' && e.target.files[0]) { addPhoto(e.target.files[0]); e.target.value = ''; }
  if (e.target.dataset.line && D?.ts) { D.ts[lines()[e.target.dataset.line]] = e.target.value; $('#mlist').innerHTML = manyList(); }
});
document.addEventListener('input', e => { const d = e.target.dataset;
  if (d.f && D) { D[d.f] = e.target.value; if (d.f === 'txt') $('#mlist').innerHTML = manyList(); if (d.f === 'n' && D.kind === 'p' && !D.own.t) { const t = guess(D.n); if (t) { D.auto = 1; retype(t); redo(); } } }
  else if (d.n) { today(d.n).no = e.target.value; save(); } else if (d.d && D && isDay(e.target.value) && e.target.value <= dayKey()) { D[d.d] = e.target.value; } else if (e.target.id === 'cut') e.target.parentNode.style.setProperty('--cut', e.target.value + '%'); else if (d.x && D && isTime(e.target.value)) { D.x[d.x] = e.target.value; if (D.own) D.own.when = 1; } else if (d.t && isTime(e.target.value)) { S.times[d.t] = e.target.value; save(); } });
document.addEventListener('keydown', e => {
  if (!G || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key === 'Escape') close(); else if (e.key === ' ' && G.steps[G.i]?.k === 'x' && document.activeElement?.tagName !== 'BUTTON') { e.preventDefault(); pause(); } else if (e.key === 'ArrowRight') A.next(); else if (e.key === 'ArrowLeft' && G.steps[G.i]?.k === 'x') A.prev();
});
let seen = dayKey() + slotNow();
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { if (G) { pause(true); bank(); } clearTimeout(save.t); push(); return; }
  if (G) awake(true); const k = dayKey() + slotNow(); if (k !== seen) { seen = k; slot = slotNow(); } if (!G && !D) draw();
});
addEventListener('hashchange', () => { if (!G) route(); });
const boot = d => { route(); loadPhotos(); if (d?.D && screens[d.view]) { D = d.D; show(d.view, d.sub); } };
window.claude?.hot?.snapshot?.(() => ({ view, sub, D })); window.claude?.hot?.ready ? claude.hot.ready(boot) : boot();
if ('serviceWorker' in navigator && isSecureContext && self === top) navigator.serviceWorker.register('sw.js').catch(() => {});
}
