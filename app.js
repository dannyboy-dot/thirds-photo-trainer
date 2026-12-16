'use strict';

/* ================= helpers ================= */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const pick = (arr, r = Math.random) => arr[Math.floor(r() * arr.length)];
function shuffle(a, r = Math.random) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function hash(str) { let h = 2166136261; for (const ch of str) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
function rng(seed) { return () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function dayKey(d = new Date()) { return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('on'), 2600); }

/* ================= state ================= */
const KEY = 'thirds.v1';
let saved = {};
try { saved = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch { saved = {}; }
const S = Object.assign({ read: {}, done: {}, xp: 0, rounds: 0, best: {}, list: [], place: 'walk' }, saved);
if (!IDEAS[S.place]) S.place = 'walk';
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* storage full or private mode */ } }

function streak() {
  let n = 0; const d = new Date();
  if (!S.done[dayKey(d)]) d.setDate(d.getDate() - 1);
  while (S.done[dayKey(d)]) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
const LEVELS = [[0, 'Snapshot'], [150, 'Framer'], [400, 'Composer'], [900, 'Storyteller'], [1800, 'Master of light']];
function levelInfo(xp = S.xp) {
  let i = 0; while (i < LEVELS.length - 1 && xp >= LEVELS[i + 1][0]) i++;
  const cur = LEVELS[i], next = LEVELS[i + 1];
  return { name: cur[1], next: next ? next[1] : null, pct: next ? (xp - cur[0]) / (next[0] - cur[0]) : 1, toGo: next ? next[0] - xp : 0 };
}

const ALL_ITEMS = SECTIONS.flatMap((s) => s.items.map((it) => Object.assign(it, { sec: s.id })));
const byId = (id) => ALL_ITEMS.find((i) => i.id === id);
const ideaObj = (k, i) => { const [t, how, ex, pic] = IDEAS[k][i]; return { id: `${k}:${i}`, t, how, ex, pic, place: k }; };
const allIdeas = () => Object.keys(IDEAS).flatMap((k) => IDEAS[k].map((_, i) => ideaObj(k, i)));
const vbOf = (spec) => (spec && spec.opts && spec.opts.vb) || [0, 0, 300, 200];

function specScene(spec, ov = false, label = 'Illustration') {
  if (!spec) return '';
  if (spec.expo) return expoSVG(Object.assign({ N: 5.6, t: 1 / 250, iso: 100 }, spec.expo), 0);
  return scene(spec.els, Object.assign({}, spec.opts, { ov: ov ? spec.ov : null, label }));
}
function itemScene(it, { ov = false, bad = false } = {}) {
  return specScene(bad ? it.bad : it.scene, ov, it.name);
}
/* draw thumbnails only when they come near the screen */
let LAZY_IO = {};
function lazyThumbs(root, make) {
  const key = root.id;
  if (LAZY_IO[key]) LAZY_IO[key].disconnect();
  const fill = (el) => { el.innerHTML = make(el.dataset.lazy); el.removeAttribute('data-lazy'); };
  const els = [...root.querySelectorAll('[data-lazy]')];
  if (!('IntersectionObserver' in window)) { els.forEach(fill); return; }
  const io = new IntersectionObserver((entries) => {
    for (const en of entries) if (en.isIntersecting) { io.unobserve(en.target); fill(en.target); }
  }, { root, rootMargin: '400px 0px' });
  els.forEach((el) => io.observe(el));
  LAZY_IO[key] = io;
}
function sceneBox(spec, inner, cls = '') {
  const vb = vbOf(spec);
  return `<div class="pic ${cls}" style="aspect-ratio:${vb[2]}/${vb[3]}">${inner}</div>`;
}

function daily() {
  const r = rng(hash('thirds' + dayKey()));
  const tech = pick(COMPOSITION, r), all = allIdeas(), match = all.filter((i) => i.ex === tech.id);
  return { tech, idea: pick(match.length ? match : all, r), twist: pick(TWISTS, r) };
}
function weekTheme(d = new Date()) {
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  t.setUTCDate(t.getUTCDate() + 4 - (t.getUTCDay() || 7));
  const wk = Math.ceil(((t - Date.UTC(t.getUTCFullYear(), 0, 1)) / 864e5 + 1) / 7);
  return { wk, theme: WEEKS[(wk - 1) % WEEKS.length] };
}
const secOf = (id) => SECTIONS.find((s) => s.id === id);
const secCover = (s) => (s.items.find((it) => it.scene) || byId('thirds')).scene;
const secRead = (s) => s.items.filter((it) => S.read[it.id]).length;
const galSpec = (g) => g[1] || (byId(g[2]) || byId('thirds')).scene;

/* ================= pages (pushed screens) ================= */
function pushPage(html, { replace = false, cls = '' } = {}) {
  const host = $('#pages');
  const pg = document.createElement('div');
  pg.className = 'page ' + cls;
  pg.innerHTML = html;
  if (replace && host.lastElementChild) {
    const old = host.lastElementChild;
    if (old._onclose) old._onclose();
    old.remove();
    pg.classList.add('in', 'no-anim');
  }
  host.appendChild(pg);
  if (!pg.classList.contains('in')) requestAnimationFrame(() => requestAnimationFrame(() => pg.classList.add('in')));
  return pg;
}
function popPage() {
  const pg = $('#pages').lastElementChild;
  if (!pg || pg._closing) return;
  pg._closing = true;
  if (pg._onclose) pg._onclose();
  pg.classList.remove('in', 'no-anim');
  const done = () => pg.remove();
  const under = pg.previousElementSibling;
  if (under && under.dataset.sec) $$('[data-open]', under).forEach((b) => b.classList.toggle('read', !!S.read[b.dataset.open]));
  pg.addEventListener('transitionend', done, { once: true });
  setTimeout(done, 450);
  refreshTab();
}
function closeAllPages() { $$('#pages .page').forEach((p) => { if (p._onclose) p._onclose(); p.remove(); }); }

/* ================= tabs ================= */
let TAB = 'today';
function showTab(t) {
  TAB = t;
  closeAllPages();
  $$('.view').forEach((v) => v.classList.toggle('on', v.id === 'v-' + t));
  $$('#tabs button').forEach((b) => b.classList.toggle('on', b.dataset.tab === t));
  if (t === 'camera') camEnter(); else camLeave();
  refreshTab();
  const v = $('#v-' + t); if (v) v.scrollTop = 0;
}
function refreshTab() {
  if (TAB === 'today') renderToday();
  else if (TAB === 'learn') renderLearn();
  else if (TAB === 'train') renderTrain();
}

/* ================= Today ================= */
function openIdea(id) {
  const [k, n] = id.split(':'), idea = ideaObj(k, +n), ex = byId(idea.ex) || byId('thirds');
  const twist = pick(TWISTS), place = PLACES.find((p) => p.id === k);
  const html = `
    <div class="pagebar"><button class="back" data-act="back">‹ Today</button></div>
    <div class="page-body lesson idea-page">
      <figure class="hero focus">${sceneBox(idea.pic, specScene(idea.pic, true, idea.t))}</figure>
      ${idea.pic.ov ? `<button class="toggle" data-act="toggle-ov" aria-pressed="true">Hide guide</button>` : ''}
      <p class="meta">${place.name}</p>
      <h1>${idea.t}</h1>
      <h3 class="ex-h">Example</h3>
      <p class="sum">${idea.how}</p>
      <p class="twist"><span>Frame it with:</span> <button class="link inline" data-open="${ex.id}">${ex.name}</button></p>
      <p class="twist"><span>Twist, if you want one:</span> ${twist}.</p>
      <div class="row">
        <button class="btn primary" data-act="shoot-idea" data-id="${id}">Open camera</button>
        <button class="btn" data-act="save-idea" data-id="${id}" data-twist="${twist}">Add to shot list</button>
      </div>
    </div>`;
  pushPage(html).scrollTop = 0;
}
function renderToday() {
  const d = daily(), done = !!S.done[dayKey()], st = streak();
  const dateStr = new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });
  const readN = ALL_ITEMS.filter((i) => S.read[i.id]).length;
  const lv = levelInfo();
  $('#v-today').innerHTML = `
  <header class="top">
    <div><p class="date">${dateStr}</p><h1>Today</h1></div>
    <div class="streak ${st ? 'on' : ''}" aria-label="${st} day streak"><b>${st}</b><span>${st === 1 ? 'day' : 'days'} in a row</span></div>
  </header>
  <article class="assign">
    <div class="assign-art focus">${sceneBox(d.tech.scene, itemScene(d.tech, { ov: true }))}</div>
    <p class="meta">Today’s assignment</p>
    <h2 class="assign-title">${d.tech.name}</h2>
    <p class="idea">${d.idea.t}.</p>
    <p class="twist"><span>Twist:</span> ${d.twist}.</p>
    <div class="row">
      <button class="btn primary" data-act="shoot-daily">Open camera</button>
      <button class="btn ${done ? 'is-done' : ''}" data-act="mark-daily" aria-pressed="${done}">${done ? 'Shot today ✓' : 'I shot it'}</button>
    </div>
    <button class="link" data-open="${d.tech.id}">How ${d.tech.name.toLowerCase()} works</button>
  </article>

  <button class="theme-card" data-open="weeks">
    <span class="meta">Week ${weekTheme().wk} theme</span>
    <b>${weekTheme().theme}</b>
    <span class="muted">Shoot it any time this week. See all 52 themes</span>
  </button>

  <section class="block" id="ideas">
    <h2 class="h2">Shot ideas</h2>
    <p class="blurb">Pick where you are. Tap an idea to see an example.</p>
    <div class="chips" role="group" aria-label="Where are you">
      ${PLACES.map((p) => `<button class="chip ${S.place === p.id ? 'on' : ''}" data-act="place" data-id="${p.id}">${p.name}</button>`).join('')}
    </div>
    <div class="idealist">${IDEAS[S.place].map((_, i) => {
      const it = ideaObj(S.place, i), ex = byId(it.ex) || byId('thirds');
      const saved = S.list.some((x) => x.t === it.t);
      return `<button class="idearow ${saved ? 'saved' : ''}" data-act="idea" data-id="${it.id}">
        <div class="ithumb" data-lazy="${it.id}"></div>
        <div><b>${it.t}</b><span>${ex.name}</span></div>
      </button>`;
    }).join('')}</div>
  </section>

  <section class="block">
    <h2 class="h2">Shot list</h2>
    ${S.list.length ? `<ul class="shotlist">${S.list.map((s) => `
      <li class="${s.done ? 'done' : ''}">
        <button class="check" data-act="shot-toggle" data-id="${s.id}" aria-pressed="${!!s.done}" aria-label="Mark as shot"></button>
        <div><p>${s.t}</p><span>${s.twist}</span></div>
        <button class="x" data-act="shot-remove" data-id="${s.id}" aria-label="Remove">×</button>
      </li>`).join('')}</ul>` : '<p class="empty">Ideas you save show up here, so you have a list ready next time you’re out.</p>'}
  </section>

  <section class="block progress">
    <h2 class="h2">Progress</h2>
    <div class="stats">
      <div><b>${readN}<small>/${ALL_ITEMS.length}</small></b><span>lessons read</span></div>
      <div><b>${S.rounds}</b><span>drill rounds</span></div>
      <div><b>${Object.keys(S.done).length}</b><span>assignments shot</span></div>
    </div>
    <div class="lvl"><div class="lvl-head"><b>${lv.name}</b><span>${lv.next ? `${lv.toGo} XP to ${lv.next}` : `${S.xp} XP`}</span></div><div class="bar"><i style="width:${Math.round(lv.pct * 100)}%"></i></div></div>
  </section>`;
  lazyThumbs($('#v-today'), (id) => { const [k, n] = id.split(':'), it = ideaObj(k, +n); return specScene(it.pic, false, it.t); });
}

/* ================= Learn ================= */
let LQ = '';
function renderLearn() {
  const readN = ALL_ITEMS.filter((i) => S.read[i.id]).length;
  $('#v-learn').innerHTML = `<header class="top"><div><h1>Learn</h1><p class="sub">${readN} of ${ALL_ITEMS.length} lessons read</p></div></header>
    <label class="search"><span class="sr">Search lessons</span><input id="lq" type="search" placeholder="Search ${ALL_ITEMS.length} lessons" autocomplete="off" value="${LQ.replace(/"/g, '&quot;')}"></label>
    <div id="lres"></div>
    <div class="secgrid" id="lsecs">${SECTIONS.map((s) => {
      const n = secRead(s), cover = secCover(s);
      return `<button class="sectile ${n === s.items.length ? 'complete' : ''}" data-act="section" data-id="${s.id}">
        <div class="sthumb" data-lazy="${s.id}"></div>
        <div class="stext"><b>${s.title}</b><span>${s.items.length} lessons${n ? `, ${n} read` : ''}</span></div>
        <i class="sbar"><i style="width:${Math.round(100 * n / s.items.length)}%"></i></i>
      </button>`;
    }).join('')}</div>`;
  lazyThumbs($('#v-learn'), (id) => specScene(secCover(secOf(id)), false, secOf(id).title));
  const q = $('#lq');
  q.oninput = () => { LQ = q.value; learnResults(); };
  learnResults();
}
const strip = (h) => h.replace(/<[^>]+>/g, '');
function learnResults() {
  const q = LQ.trim().toLowerCase(), res = $('#lres'), grid = $('#lsecs');
  if (!q) { res.innerHTML = ''; grid.hidden = false; return; }
  const words = q.split(/\s+/);
  const hits = ALL_ITEMS.map((it) => {
    const name = it.name.toLowerCase(), text = strip([it.sum, ...(it.body || []), ...(it.steps || []), it.try || ''].join(' ')).toLowerCase();
    if (!words.every((w) => name.includes(w) || text.includes(w))) return null;
    return [words.reduce((a, w) => a + (name.includes(w) ? 3 : 1), 0), it];
  }).filter(Boolean).sort((a, b) => b[0] - a[0]).map((x) => x[1]);
  grid.hidden = true;
  res.innerHTML = hits.length ? `<p class="muted">${hits.length} ${hits.length === 1 ? 'lesson' : 'lessons'}</p><div class="rows">${hits.map((it) => `
    <button class="rowitem ${S.read[it.id] ? 'read' : ''}" data-open="${it.id}"><small>${secOf(it.sec).title}</small><b>${it.name}</b><span>${it.sum}</span></button>`).join('')}</div>`
    : '<p class="empty">No lessons match. Try a shorter word, like “light” or “night”.</p>';
}
function openSection(id, replace = false) {
  const s = secOf(id); if (!s) return;
  const pics = s.items.filter((it) => it.scene), plain = s.items.filter((it) => !it.scene), n = secRead(s);
  const pg = pushPage(`
    <div class="pagebar"><button class="back" data-act="back">‹ Learn</button></div>
    <div class="page-body secpage">
      <h1>${s.title}</h1>
      <p class="sum">${s.blurb}</p>
      <p class="muted">${n} of ${s.items.length} read</p>
      ${pics.length ? `<div class="cards">${pics.map((it) => `
        <button class="card ${S.read[it.id] ? 'read' : ''}" data-open="${it.id}">
          <div class="thumb" data-lazy="${it.id}"></div>
          <span>${it.name}</span>
        </button>`).join('')}</div>` : ''}
      ${plain.length ? `<div class="rows ${pics.length ? 'after-cards' : ''}">${plain.map((it) => `
        <button class="rowitem ${S.read[it.id] ? 'read' : ''}" data-open="${it.id}"><b>${it.name}</b><span>${it.sum}</span></button>`).join('')}</div>` : ''}
    </div>`, { replace });
  pg.id = 'sp-' + id;
  pg.dataset.sec = id;
  pg.scrollTop = 0;
  lazyThumbs(pg, (iid) => itemScene(byId(iid)));
}

function openItem(id, replace = false) {
  const it = byId(id); if (!it) return;
  S.read[id] = 1; save();
  const sec = SECTIONS.find((s) => s.id === it.sec);
  const idx = sec.items.indexOf(it), prev = sec.items[idx - 1], next = sec.items[idx + 1];
  let hero = '';
  if (it.scene) {
    const vb = vbOf(it.scene), ratio = vb[2] / vb[3];
    hero = `<figure class="hero focus" style="aspect-ratio:${vb[2]}/${vb[3]};width:min(100%, calc(52vh * ${ratio.toFixed(3)}))">${itemScene(it, { ov: true })}</figure>`;
    if (it.scene.ov) hero += `<button class="toggle" data-act="toggle-ov" aria-pressed="true">Hide guide</button>`;
  }
  const compare = it.bad ? `
    <section class="compare">
      <h3>Compare</h3>
      <div class="pair">
        <figure>${sceneBox(it.bad, itemScene(it, { bad: true }))}<figcaption class="weak">Weaker</figcaption></figure>
        <figure>${sceneBox(it.scene, itemScene(it))}<figcaption class="strong">Stronger</figcaption></figure>
      </div>
      <p>${it.bad.why}</p>
    </section>` : it.pair ? `
    <section class="compare">
      <h3>Compare</h3>
      <div class="pair">
        <figure>${sceneBox(it.pair.a, specScene(it.pair.a))}<figcaption>${it.pair.al}</figcaption></figure>
        <figure>${sceneBox(it.pair.b, specScene(it.pair.b))}<figcaption>${it.pair.bl}</figcaption></figure>
      </div>
      ${it.pair.note ? `<p>${it.pair.note}</p>` : ''}
    </section>` : '';
  const steps = it.steps ? `<ol class="steps">${it.steps.map((t) => `<li>${t}</li>`).join('')}</ol>` : '';
  const gallery = it.gallery ? `
    <section class="gallery">
      <h3>${it.gallery.length} examples</h3>
      <div class="gal">${it.gallery.map((g) => `<figure>${sceneBox(galSpec(g), specScene(galSpec(g), false, g[0]))}<figcaption>${g[0]}</figcaption></figure>`).join('')}</div>
    </section>` : '';
  const research = it.research ? `
    <aside class="research"><h3>What the research says</h3><p>${it.research.text}</p>
      <p class="refs">${it.research.src.map(([t, u]) => `<a href="${u}" target="_blank" rel="noopener">${t}</a>`).join('')}</p></aside>` : '';
  const sources = it.src ? `<footer class="sources"><h3>Further reading</h3>${it.src.map(([t, u]) => `<a href="${u}" target="_blank" rel="noopener">${t}</a>`).join('')}</footer>` : '';
  const widget = it.widget === 'expo' ? `
    <section class="widget">
      <h3>Exposure simulator</h3>
      <p class="muted">Pick the light, then move the sliders until the meter reads zero. Watch the background, the cyclist and the grain.</p>
      <div class="expo-host"></div>
    </section>` : '';
  const html = `
    <div class="pagebar"><button class="back" data-act="back">‹ ${sec.title}</button></div>
    <div class="page-body lesson">
      ${hero}
      <h1>${it.name}</h1>
      <p class="sum">${it.sum}</p>
      ${it.body.map((p) => `<p>${p}</p>`).join('')}
      ${steps}
      ${it.try ? `<aside class="try"><h3>Try this</h3><p>${it.try}</p></aside>` : ''}
      ${widget}
      ${gallery}
      ${compare}
      ${research}
      ${it.sec === 'comp' ? `<button class="btn primary wide" data-act="practice" data-id="${it.id}">Practice in camera</button>` : ''}
      <nav class="pn">
        ${prev ? `<button data-open="${prev.id}" data-replace="1"><small>Previous</small>${prev.name}</button>` : '<span></span>'}
        ${next ? `<button class="nx" data-open="${next.id}" data-replace="1"><small>Next</small>${next.name}</button>` : '<span></span>'}
      </nav>
      ${sources}
    </div>`;
  const pg = pushPage(html, { replace });
  pg.scrollTop = 0;
  const host = $('.expo-host', pg);
  if (host) mountExpo(host, { L: 12, start: { N: 5.6, t: 1 / 60, iso: 100 }, lights: true });
}

/* ================= Exposure simulator ================= */
const AP = [1.8, 2, 2.8, 4, 5.6, 8, 11, 16, 22];
const SH = [1 / 4000, 1 / 2000, 1 / 1000, 1 / 500, 1 / 250, 1 / 125, 1 / 60, 1 / 30, 1 / 15, 1 / 8, 1 / 4, 1 / 2, 1];
const IS = [100, 200, 400, 800, 1600, 3200, 6400, 12800];
const LIGHTS = [['Bright sun', 15], ['Cloudy', 12], ['Shade', 11], ['Indoors', 7], ['Night street', 4]];
const fmtT = (t) => (t >= 1 ? `${t} s` : `1/${Math.round(1 / t)} s`);
const nearestIdx = (arr, v) => arr.reduce((bi, x, i) => (Math.abs(Math.log(x / v)) < Math.abs(Math.log(arr[bi] / v)) ? i : bi), 0);
function expoErr(L, st) { return L - (Math.log2(st.N * st.N / st.t) - Math.log2(st.iso / 100)); }
function errText(err) {
  const a = Math.abs(err);
  if (a < .35) return 'Correct exposure';
  if (a > 3) return err > 0 ? 'Far too bright' : 'Far too dark';
  return `Too ${err > 0 ? 'bright' : 'dark'} by ${a.toFixed(1)} stop${a >= 1.05 ? 's' : ''}`;
}
function mountExpo(host, { L = 12, start, lights = false, onChange } = {}) {
  const st = { L, N: AP[nearestIdx(AP, start.N)], t: SH[nearestIdx(SH, start.t)], iso: IS[nearestIdx(IS, start.iso)] };
  const err = () => expoErr(st.L, st);
  host.innerHTML = `
    ${lights ? `<div class="chips expo-lights">${LIGHTS.map(([n, v]) => `<button class="chip ${v === st.L ? 'on' : ''}" data-l="${v}">${n}</button>`).join('')}</div>` : ''}
    <div class="pic expo-pic">${expoSVG(st, err())}</div>
    <div class="meter" aria-hidden="true">
      <div class="scale">${[-3, -2, -1, 0, 1, 2, 3].map((n) => `<span>${n > 0 ? '+' + n : n === 0 ? '0' : '−' + Math.abs(n)}</span>`).join('')}</div>
      <div class="ticks"><i class="needle"></i></div>
    </div>
    <p class="meter-text" aria-live="polite"></p>
    <div class="dials">
      <label class="dialrow"><span>Aperture</span><input type="range" data-k="N" min="0" max="${AP.length - 1}" step="1" value="${AP.indexOf(st.N)}"><b></b></label>
      <label class="dialrow"><span>Shutter</span><input type="range" data-k="t" min="0" max="${SH.length - 1}" step="1" value="${SH.indexOf(st.t)}"><b></b></label>
      <label class="dialrow"><span>ISO</span><input type="range" data-k="iso" min="0" max="${IS.length - 1}" step="1" value="${IS.indexOf(st.iso)}"><b></b></label>
    </div>
    <div class="effects"></div>`;
  const svg = $('.expo-svg', host);
  const update = () => {
    const e = err();
    expoApply(svg, st, e);
    $('.needle', host).style.left = `${((Math.max(-3.2, Math.min(3.2, e)) + 3) / 6) * 100}%`;
    $('.meter', host).classList.toggle('ok', Math.abs(e) < .35);
    $('.meter-text', host).textContent = errText(e);
    const vals = $$('.dialrow b', host);
    vals[0].textContent = `f/${st.N}`; vals[1].textContent = fmtT(st.t); vals[2].textContent = `ISO ${st.iso}`;
    const depth = st.N <= 2.8 ? 'Soft background' : st.N <= 8 ? 'Background fairly sharp' : 'Everything sharp';
    const motion = st.t <= 1 / 500 ? 'Motion frozen' : st.t <= 1 / 125 ? 'Slight motion blur' : 'Strong motion blur';
    const grain = st.iso <= 400 ? 'Clean' : st.iso <= 3200 ? 'Some grain' : 'Heavy grain';
    $('.effects', host).innerHTML = [depth, motion, grain].map((x) => `<span>${x}</span>`).join('');
    if (onChange) onChange(st, e);
  };
  host.addEventListener('input', (ev) => {
    const k = ev.target.dataset.k; if (!k) return;
    const i = +ev.target.value;
    st[k] = k === 'N' ? AP[i] : k === 't' ? SH[i] : IS[i];
    update();
  });
  host.addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-l]'); if (!b) return;
    st.L = +b.dataset.l;
    $$('[data-l]', host).forEach((x) => x.classList.toggle('on', x === b));
    update();
  });
  update();
  return { st, err, lock() { $$('input', host).forEach((i) => { i.disabled = true; }); } };
}

/* ================= Train ================= */
const DRILL_LIST = [
  { id: 'mixed', name: 'Mixed practice', desc: 'Eight rounds that mix every drill.' },
  { id: 'place', name: 'Place the subject', desc: 'Drag the subject to the strongest spot.' },
  { id: 'horizon', name: 'Set the horizon', desc: 'Decide how much sky the scene deserves.' },
  { id: 'level', name: 'Level it', desc: 'Straighten a tilted horizon.' },
  { id: 'name', name: 'Name the technique', desc: 'Spot which idea a frame is using.' },
  { id: 'ab', name: 'Which is stronger?', desc: 'Pick the better of two frames.' },
  { id: 'light', name: 'Read the light', desc: 'Name the lighting pattern, its quality, or its key.' },
  { id: 'expo', name: 'Nail the exposure', desc: 'Set aperture, shutter and ISO for the shot. For digital cameras.' },
];
function drillThumb(id) {
  const t = byId('thirds');
  switch (id) {
    case 'mixed': return scene(t.scene.els, { ov: 'thirds' });
    case 'place': return scene([SKY, { t: 'hills', y: 128, amp: 7, f: .025 }, { t: 'ground', y: 140 }, { t: 'tree', x: 200, y: 141, h: 70 }], { ov: [{ t: 'target', x: 200, y: 140 }] });
    case 'horizon': return scene(horizonEls('sea', 133), { ov: { t: 'hline', y: 133.3 } });
    case 'level': return scene(LEVEL_SCENES[0].els, { rot: -8, ov: { t: 'thirds', dots: false } });
    case 'name': return itemScene(byId('spiral'), { ov: true });
    case 'ab': return itemScene(byId('leadroom'), { bad: true });
    case 'expo': return expoSVG({ N: 2, t: 1 / 30, iso: 400 }, 0);
    case 'light': return specScene(LIGHT_QUIZ[1].spec);
  }
  return '';
}
function renderTrain() {
  const lv = levelInfo();
  $('#v-train').innerHTML = `
  <header class="top"><div><h1>Train</h1><p class="sub">${lv.name}, ${S.xp} XP</p></div></header>
  <div class="lvl solo"><div class="bar"><i style="width:${Math.round(lv.pct * 100)}%"></i></div><span>${lv.next ? `${lv.toGo} XP to ${lv.next}` : 'Top level reached'}</span></div>
  <div class="drills">
    ${DRILL_LIST.map((d, i) => `
      <button class="drill-card ${i === 0 ? 'lead' : ''}" data-act="drill" data-id="${d.id}">
        <div class="dthumb">${drillThumb(d.id)}</div>
        <div class="dtext"><b>${d.name}</b><span>${d.desc}</span>${S.best[d.id] != null ? `<em>Best average ${S.best[d.id]}</em>` : ''}</div>
      </button>`).join('')}
  </div>`;
}

function distScore(d, full, zero) { return d <= full ? 100 : d >= zero ? 0 : Math.round(100 * (zero - d) / (zero - full)); }
function svgPoint(svg, e) { const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); }
function verdict(score, binary) {
  if (binary) return score ? 'Correct' : 'Not quite';
  return score >= 90 ? 'Spot on' : score >= 70 ? 'Nice' : score >= 40 ? 'Close' : 'Not quite';
}

/* ---- drill data ---- */
const avenueTrees = [];
for (const u of [.08, .32, .52, .67, .78, .86, .91]) {
  const y = 210 + (100 - 210) * u, h = 74 * (1 - u) + 5, off = 26 * (1 - u) + 2;
  avenueTrees.push({ t: 'tree', x: 10 + (150 - 10) * u - off, y, h }, { t: 'tree', x: 290 + (150 - 290) * u + off, y, h });
}
avenueTrees.sort((a, b) => a.y - b.y);
const PLACE = [
  { prompt: 'Place the tree on a third.', bg: [SKY, { t: 'sun', x: 60, y: 50, r: 10 }, { t: 'hills', y: 128, amp: 7, f: .025 }, { t: 'ground', y: 140 }], subj: { t: 'tree', y: 141, h: 72 }, axis: 'x', tx: [100, 200], ov: 'thirds',
    why: 'Either vertical third line works. Off center, the tree leaves room for the sky and land to breathe.' },
  { prompt: 'This walker is heading right. Where should they go?', bg: [{ t: 'sky', pal: 'day' }, { t: 'hills', y: 140, amp: 5, c: '#7a8ea3' }, { t: 'ground', y: 150, c: '#2f4038' }], opts: DAY, subj: { t: 'person', y: 151, h: 58, f: 1 }, axis: 'x', tx: [100], ov: { t: 'thirds', dots: false },
    why: 'The left third, so there’s open space ahead for them to walk into.' },
  { prompt: 'This walker is heading left. Where should they go?', bg: [{ t: 'sky', pal: 'day' }, { t: 'hills', y: 140, amp: 5, c: '#7a8ea3', ph: 2 }, { t: 'ground', y: 150, c: '#2f4038' }], opts: DAY, subj: { t: 'person', y: 151, h: 58, f: -1 }, axis: 'x', tx: [200], ov: { t: 'thirds', dots: false },
    why: 'The right third, so the space is in front of them, not behind.' },
  { prompt: 'Put the moon on a strong point.', bg: [SKY, { t: 'mountains', y: 200, pts: [[0, 150], [60, 120], [120, 142], [190, 112], [300, 146]], c: '#3b3a52' }, { t: 'ground', y: 166 }], subj: { t: 'moon', r: 9 }, axis: 'xy', tx: [[100, 66.7], [200, 66.7]], yr: [20, 100], ov: 'thirds',
    why: 'One of the upper crossings. The moon draws the eye and the mountains anchor the bottom.' },
  { prompt: 'A perfectly symmetric avenue. Where does the walker go?', bg: [{ t: 'sky', pal: 'day' }, { t: 'ground', y: 100, c: '#33463b' }, { t: 'road', vx: 150, vy: 100, wd: 120 }, ...avenueTrees], opts: DAY, subj: { t: 'person', y: 168, h: 34, f: 1 }, axis: 'x', tx: [150], ov: 'center',
    why: 'Dead center, where the lines meet. In a symmetric scene, commit to the middle.' },
  { prompt: 'Lots of empty sky. Put the bird on a strong point.', bg: [SKY, { t: 'ground', y: 180 }, { t: 'tree', x: 40, y: 181, h: 20, k: 'pine' }], subj: { t: 'birds', s: 1.8 }, axis: 'xy', tx: [[100, 66.7], [200, 66.7], [100, 133.3], [200, 133.3]], yr: [20, 165], ov: 'thirds',
    why: 'Any of the four crossings. The empty sky around the bird is what makes the picture.' },
  { prompt: 'Put the tree where the road leads.', bg: [{ t: 'sky', pal: 'day' }, { t: 'hills', y: 92, amp: 5, c: '#6c7f92' }, { t: 'ground', y: 95, c: '#33463b' }, { t: 'road', vx: 205, vy: 95, bx: 110, wd: 150 }], opts: DAY, subj: { t: 'tree', y: 96, h: 24, k: 'pine' }, axis: 'x', tx: [205], ov: { t: 'lines', pts: [[-40, 200, 205, 95], [260, 200, 205, 95]] },
    why: 'At the end of the road, where its edges meet. The line does the pointing for you.' },
];
const HORIZON = [
  { prompt: 'A big, dramatic sky. Drag the horizon to give it the frame.', k: 'sky', target: 133.3, why: 'Lower third: two-thirds sky, because the sky is the subject.' },
  { prompt: 'The flowers in front are the star. Drag the horizon.', k: 'meadow', target: 66.7, why: 'Upper third, so the foreground gets most of the frame.' },
  { prompt: 'A mirror-calm lake. Drag the horizon to show the reflection in full.', k: 'lake', target: 100, why: 'Dead center. A perfect reflection is symmetry, so split the frame evenly.' },
  { prompt: 'Sunset over the sea. Drag the horizon.', k: 'sea', target: 133.3, why: 'Lower third: the glowing sky deserves two-thirds of the frame.' },
];
function horizonEls(k, y) {
  switch (k) {
    case 'sky': return [SKY, { t: 'clouds', list: [[70, y * .28, 120], [215, y * .52, 140], [130, y * .78, 90]], o: .3 }, { t: 'hills', y: y - 4, amp: 3, c: '#3b3a52' }, { t: 'ground', y }, { t: 'tree', x: 232, y: y + 1, h: 18, k: 'pine' }];
    case 'meadow': {
      const fl = [[30, .55], [80, .82], [130, .45], [175, .9], [225, .62], [270, .85], [110, .98], [250, .4], [55, .3]];
      return [{ t: 'sky', pal: 'day' }, { t: 'hills', y: y - 5, amp: 4, c: '#7a8ea3' }, { t: 'ground', y, c: '#3b5240' },
        ...fl.map(([x, f]) => ({ t: 'flower', x, y: y + (205 - y) * f, r: 3 + 15 * f * (200 - y) / 140, n: 12, rot: x }))];
    }
    case 'lake': return [{ t: 'reflect', y, els: [SKY, { t: 'mountains', y, pts: [[20, y - 22], [80, y - 56], [140, y - 30], [200, y - 62], [270, y - 24]], c: '#4d4866' }, { t: 'tree', x: 60, y, h: 20, k: 'pine' }, { t: 'tree', x: 73, y, h: 14, k: 'pine' }] }];
    case 'sea': return [SKY, { t: 'sun', x: 200, y: y - 16, r: 11 }, { t: 'sea', y, gx: 200 }];
  }
  return [];
}
const LEVEL_SCENES = [
  { els: [SKY, { t: 'sun', x: 110, y: 96, r: 10 }, { t: 'sea', y: 110, gx: 110 }] },
  { els: [{ t: 'sky', pal: 'day' }, { t: 'hills', y: 118, amp: 4, c: '#7a8ea3' }, { t: 'ground', y: 126, c: '#2f4038' }, { t: 'house', x: 190, y: 127, s: 1.2 }, { t: 'tree', x: 222, y: 127, h: 30 }], opts: DAY },
  { els: [{ t: 'reflect', y: 118, els: [SKY, { t: 'mountains', y: 118, pts: [[30, 100], [90, 70], [150, 92], [210, 62], [280, 98]], c: '#4d4866' }] }] },
  { els: [SKY, { t: 'hills', y: 132, amp: 3, c: '#3b3a52' }, { t: 'ground', y: 138 }, { t: 'person', x: 120, y: 139, h: 30, f: 1 }, { t: 'tree', x: 240, y: 139, h: 40 }] },
];

/* ---- drill makers: each returns { prompt, mount(ctx) } ---- */
function unusedIndex(sess, key, n) {
  const used = sess.used[key] || (sess.used[key] = []);
  if (used.length >= n) used.length = 0;
  let i; do { i = Math.floor(Math.random() * n); } while (used.includes(i));
  used.push(i); return i;
}

function makePlace(sess) {
  const sc = PLACE[unusedIndex(sess, 'place', PLACE.length)];
  const targets = sc.tx.map((t) => (Array.isArray(t) ? t : [t, sc.subj.y]));
  // start somewhere clearly wrong: sample spots and keep ones far from every target
  const cands = [];
  for (let k = 0; k < 60; k++) {
    const x = 18 + Math.random() * 264;
    const y = sc.axis === 'xy' ? sc.yr[0] + Math.random() * (sc.yr[1] - sc.yr[0]) : sc.subj.y;
    const md = Math.min(...targets.map(([tx, ty]) => Math.hypot(tx - x, sc.axis === 'xy' ? ty - y : 0)));
    cands.push({ x, y, md });
  }
  const far = cands.filter((c) => c.md >= 48);
  const startPt = far.length ? pick(far) : cands.sort((a, b) => b.md - a.md)[0];
  const sx = startPt.x, sy = startPt.y;
  return {
    prompt: sc.prompt,
    mount({ stage, controls, finish }) {
      const els = [...sc.bg, Object.assign({}, sc.subj, { x: sx, y: sy, id: 'subj' })];
      stage.innerHTML = scene(els, Object.assign({}, sc.opts, { cls: 'drag' }));
      stage.insertAdjacentHTML('beforeend', '<p class="hint">Drag anywhere in the frame</p>');
      const svg = $('svg', stage), g = $('.subj', svg);
      const cur = { x: sx, y: sy };
      let down = false, locked = false;
      const move = (e) => {
        const p = svgPoint(svg, e);
        cur.x = clamp(p.x, 8, 292);
        if (sc.axis === 'xy') cur.y = clamp(p.y, 10, 190);
        g.setAttribute('transform', `translate(${(cur.x - sx).toFixed(1)},${(cur.y - sy).toFixed(1)})`);
        const h = $('.hint', stage); if (h) h.remove();
      };
      svg.addEventListener('pointerdown', (e) => { if (locked) return; down = true; svg.setPointerCapture(e.pointerId); move(e); });
      svg.addEventListener('pointermove', (e) => { if (down && !locked) move(e); });
      svg.addEventListener('pointerup', () => { down = false; });
      svg.addEventListener('pointercancel', () => { down = false; });
      controls.innerHTML = '<button class="btn primary wide" data-role="check">Check</button>';
      $('[data-role=check]', controls).onclick = () => {
        locked = true;
        let best = null, bd = Infinity;
        for (const t of targets) {
          const d = sc.axis === 'xy' ? Math.hypot(t[0] - cur.x, t[1] - cur.y) : Math.abs(t[0] - cur.x);
          if (d < bd) { bd = d; best = t; }
        }
        const score = distScore(bd, 7, 85);
        const ty = sc.axis === 'xy' ? best[1] : cur.y - sc.subj.h * .45;
        const curY = sc.axis === 'xy' ? cur.y : cur.y - sc.subj.h * .45;
        svg.insertAdjacentHTML('beforeend', `<g class="ov reveal">${overlay([...[].concat(sc.ov), { t: 'target', x: best[0], y: ty }, { t: 'mark', x: cur.x, y: curY }], 300, 200)}</g>`);
        finish(score, sc.why);
      };
    },
  };
}

function makeHorizon(sess) {
  const sc = HORIZON[unusedIndex(sess, 'horizon', HORIZON.length)];
  let y; do { y = 40 + Math.random() * 120; } while (Math.abs(y - sc.target) < 30);
  return {
    prompt: sc.prompt,
    mount({ stage, controls, finish }) {
      let locked = false, down = false;
      const handle = () => `<g class="hz-handle"><line x1="0" y1="${y.toFixed(1)}" x2="300" y2="${y.toFixed(1)}" stroke="#fff" stroke-opacity=".35" stroke-dasharray="3 4" vector-effect="non-scaling-stroke"/><rect x="281" y="${(y - 11).toFixed(1)}" width="12" height="22" rx="6" fill="${ACC}"/><path d="M284.5,${(y - 3).toFixed(1)} h5 M284.5,${y.toFixed(1)} h5 M284.5,${(y + 3).toFixed(1)} h5" stroke="#2a2a26" stroke-width="1"/></g>`;
      const draw = () => { stage.innerHTML = scene(horizonEls(sc.k, y), { pal: sc.k === 'meadow' ? 'day' : 'dusk', cls: 'drag', extra: locked ? '' : handle() }); };
      draw();
      const move = (e) => { const svg = $('svg', stage); const p = svgPoint(svg, e); y = clamp(p.y, 18, 182); draw(); };
      stage.onpointerdown = (e) => { if (locked) return; down = true; stage.setPointerCapture(e.pointerId); move(e); };
      stage.onpointermove = (e) => { if (down && !locked) move(e); };
      stage.onpointerup = stage.onpointercancel = () => { down = false; };
      controls.innerHTML = '<button class="btn primary wide" data-role="check">Check</button>';
      $('[data-role=check]', controls).onclick = () => {
        locked = true; draw();
        const score = distScore(Math.abs(y - sc.target), 5, 50);
        $('svg', stage).insertAdjacentHTML('beforeend', `<g class="ov reveal">${overlay([{ t: 'thirds', dots: false }, { t: 'hline', y: sc.target }], 300, 200)}</g>`);
        finish(score, sc.why);
      };
    },
  };
}

function makeLevel(sess) {
  const sc = LEVEL_SCENES[unusedIndex(sess, 'level', LEVEL_SCENES.length)];
  const tilt = (3 + Math.random() * 7) * (Math.random() < .5 ? -1 : 1);
  return {
    prompt: 'This horizon is crooked. Use the slider to straighten it.',
    mount({ stage, controls, finish }) {
      let adj = 0;
      const draw = (reveal) => { stage.innerHTML = scene(sc.els, Object.assign({}, sc.opts, { rot: tilt + adj, ov: reveal ? 'center' : { t: 'thirds', dots: false } })); };
      draw();
      controls.innerHTML = `<label class="slider"><span>Rotate</span><input type="range" min="-15" max="15" step="0.1" value="0" aria-label="Rotate the photo"></label><button class="btn primary wide" data-role="check">Check</button>`;
      const inp = $('input', controls);
      inp.oninput = () => { adj = parseFloat(inp.value); draw(); };
      $('[data-role=check]', controls).onclick = () => {
        inp.disabled = true;
        const off = Math.abs(tilt + adj);
        const score = distScore(off, .4, 6);
        draw(true);
        finish(score, `You were ${off.toFixed(1)}° off. Lining the horizon up with a grid line is the quickest way to get it straight.`);
      };
    },
  };
}

function makeName(sess) {
  const it = COMPOSITION[unusedIndex(sess, 'name', COMPOSITION.length)];
  const opts = shuffle([it, ...shuffle(COMPOSITION.filter((c) => c.id !== it.id)).slice(0, 3)]);
  return {
    prompt: 'Which technique is this frame using?',
    mount({ stage, controls, finish }) {
      stage.innerHTML = itemScene(it);
      controls.innerHTML = `<div class="options">${opts.map((o) => `<button class="opt" data-id="${o.id}">${o.name}</button>`).join('')}</div>`;
      $$('.opt', controls).forEach((b) => {
        b.onclick = () => {
          const ok = b.dataset.id === it.id;
          $$('.opt', controls).forEach((x) => { x.disabled = true; if (x.dataset.id === it.id) x.classList.add('right'); });
          if (!ok) b.classList.add('wrong');
          stage.innerHTML = itemScene(it, { ov: true });
          finish(ok ? 100 : 0, `<b>${it.name}.</b> ${it.sum}`, true);
        };
      });
    },
  };
}

const AB_POOL = ALL_ITEMS.filter((i) => i.bad);
function makeAB(sess) {
  const it = AB_POOL[unusedIndex(sess, 'ab', AB_POOL.length)];
  const goodFirst = Math.random() < .5;
  return {
    prompt: 'Which frame is stronger?',
    mount({ stage, controls, finish }) {
      const tile = (good, label) => `<button class="ab-tile" data-good="${good ? 1 : 0}">${sceneBox(good ? it.scene : it.bad, itemScene(it, { bad: !good }))}<span>${label}</span></button>`;
      stage.innerHTML = `<div class="ab">${goodFirst ? tile(true, 'A') + tile(false, 'B') : tile(false, 'A') + tile(true, 'B')}</div>`;
      stage.classList.add('ab-stage');
      controls.innerHTML = '<p class="muted center">Tap the one you’d keep.</p>';
      $$('.ab-tile', stage).forEach((b) => {
        b.onclick = () => {
          if (stage.dataset.locked) return; stage.dataset.locked = '1';
          const ok = b.dataset.good === '1';
          $$('.ab-tile', stage).forEach((x) => { x.classList.add(x.dataset.good === '1' ? 'right' : 'wrong-one'); $('span', x).textContent = x.dataset.good === '1' ? 'Stronger' : 'Weaker'; });
          controls.innerHTML = '';
          finish(ok ? 100 : 0, `<b>${it.name}.</b> ${it.bad.why}`, true);
        };
      });
    },
  };
}
const EXPO = [
  { prompt: 'A cyclist speeds past in bright sun. Freeze the motion and get the exposure right.', L: 15, ok: (s) => s.t <= 1 / 500, goal: 'Freeze the motion: 1/500 s or faster.', ans: 'f/8, 1/500 s, ISO 100' },
  { prompt: 'A portrait on a cloudy day. Blur the background and get the exposure right.', L: 12, ok: (s) => s.N <= 2.8, goal: 'Soft background: f/2.8 or wider.', ans: 'f/2.8, 1/500 s, ISO 100' },
  { prompt: 'A waterfall in the shade, camera on a tripod. Make the water silky.', L: 11, ok: (s) => s.t >= 1 / 4, goal: 'Silky water: 1/4 s or slower.', ans: 'f/22, 1/4 s, ISO 100' },
  { prompt: 'A birthday party indoors, handheld, no flash. Keep faces sharp.', L: 7, ok: (s) => s.t <= 1 / 60, goal: 'Sharp handheld people: 1/60 s or faster.', ans: 'f/2, 1/60 s, ISO 200' },
  { prompt: 'A mountain view at midday. Keep everything sharp, front to back, with clean files.', L: 14, ok: (s) => s.N >= 8 && s.iso <= 400, goal: 'Deep focus and low noise: f/8 or smaller, ISO 400 or lower.', ans: 'f/11, 1/125 s, ISO 100' },
  { prompt: 'A city street at night, handheld. Keep it sharp.', L: 4, ok: (s) => s.t <= 1 / 30, goal: 'Handheld at night: 1/30 s or faster.', ans: 'f/2, 1/30 s, ISO 800' },
  { prompt: 'A runner on a cloudy afternoon. Show their speed with motion blur.', L: 12, ok: (s) => s.t >= 1 / 60 && s.t <= 1 / 8, goal: 'Motion blur: between 1/60 s and 1/8 s.', ans: 'f/11, 1/30 s, ISO 100' },
];
function makeExpo(sess) {
  const sc = EXPO[unusedIndex(sess, 'expo', EXPO.length)];
  return {
    prompt: sc.prompt,
    mount({ stage, controls, finish }) {
      stage.classList.add('ab-stage');
      stage.innerHTML = `<p class="goal">${sc.goal}</p><div class="expo-host"></div>`;
      let st;
      do { st = { N: pick(AP), t: pick(SH), iso: pick(IS) }; } while (Math.abs(expoErr(sc.L, st)) < 1.5 || Math.abs(expoErr(sc.L, st)) > 2.6);
      const w = mountExpo($('.expo-host', stage), { L: sc.L, start: st });
      controls.innerHTML = '<button class="btn primary wide" data-role="check">Check</button>';
      $('[data-role=check]', controls).onclick = () => {
        w.lock();
        const e = w.err(), met = sc.ok(w.st);
        const score = Math.round(distScore(Math.abs(e), .35, 2.5) / 2 + (met ? 50 : 0));
        finish(score, `<b>${met ? 'Goal met.' : 'Goal missed.'}</b> ${sc.goal} <b>Exposure:</b> ${errText(e).toLowerCase()}. One good answer: ${sc.ans}.`);
      };
    },
  };
}
function makeLight(sess) {
  const q = LIGHT_QUIZ[unusedIndex(sess, 'light', LIGHT_QUIZ.length)];
  const [prompt, opts] = LIGHT_CATS[q.cat];
  return {
    prompt,
    mount({ stage, controls, finish }) {
      stage.innerHTML = sceneBox(q.spec, specScene(q.spec));
      controls.innerHTML = `<div class="options">${opts.map((o) => `<button class="opt" data-a="${o}">${o}</button>`).join('')}</div>`;
      $$('.opt', controls).forEach((b) => {
        b.onclick = () => {
          const ok = b.dataset.a === q.a;
          $$('.opt', controls).forEach((x) => { x.disabled = true; if (x.dataset.a === q.a) x.classList.add('right'); });
          if (!ok) b.classList.add('wrong');
          finish(ok ? 100 : 0, `<b>${q.a}.</b> ${q.why}`, true);
        };
      });
    },
  };
}
const DRILLS = { place: makePlace, horizon: makeHorizon, level: makeLevel, name: makeName, ab: makeAB, expo: makeExpo, light: makeLight };

/* ---- sessions ---- */
let SESSION = null;
function startSession(kind) {
  const N = 8;
  const kinds = kind === 'mixed' ? shuffle(['place', 'place', 'horizon', 'level', 'name', 'ab', 'light', 'expo']) : Array(N).fill(kind);
  SESSION = { kind, i: 0, scores: [], used: {}, rounds: kinds };
  const pg = pushPage(`
    <div class="pagebar"><button class="back" data-act="end-session">Close</button><div class="prog" aria-hidden="true">${kinds.map(() => '<i></i>').join('')}</div></div>
    <div class="page-body drill"><p class="prompt"></p><div class="stage"></div><div class="controls"></div><div class="feedback" hidden></div></div>`, { cls: 'session' });
  SESSION.pg = pg;
  pg._onclose = () => { SESSION = null; };
  runRound();
}
function runRound() {
  const s = SESSION, pg = s.pg;
  const round = DRILLS[s.rounds[s.i]](s);
  $$('.prog i', pg).forEach((d, j) => { d.className = j < s.i ? 'done' : j === s.i ? 'cur' : ''; });
  $('.prompt', pg).textContent = round.prompt;
  const stage = $('.stage', pg), controls = $('.controls', pg), fb = $('.feedback', pg);
  stage.className = 'stage'; stage.innerHTML = ''; delete stage.dataset.locked;
  stage.onpointerdown = stage.onpointermove = stage.onpointerup = stage.onpointercancel = null;
  controls.innerHTML = ''; fb.hidden = true; fb.innerHTML = '';
  round.mount({
    stage, controls,
    finish: (score, why, binary) => {
      s.scores.push(score);
      $$('button[data-role=check]', controls).forEach((b) => b.remove());
      const last = s.i === s.rounds.length - 1;
      const tier = score >= 70 ? 'good' : score >= 40 ? 'mid' : 'low';
      fb.innerHTML = `<div class="score ${tier}">${binary ? '' : `<b>${score}</b>`}<span>${verdict(score, binary)}</span></div><p>${why}</p><button class="btn primary wide" data-act="next-round">${last ? 'See results' : 'Next'}</button>`;
      fb.hidden = false;
      requestAnimationFrame(() => fb.scrollIntoView({ behavior: 'smooth', block: 'nearest' }));
    },
  });
  pg.scrollTop = 0;
}
function nextRound() {
  const s = SESSION; if (!s) return;
  if (s.i < s.rounds.length - 1) { s.i++; runRound(); return; }
  const avg = Math.round(s.scores.reduce((a, b) => a + b, 0) / s.scores.length);
  const xp = s.scores.reduce((a, b) => a + Math.round(b / 10), 0);
  const before = levelInfo().name;
  S.xp += xp; S.rounds += s.rounds.length;
  const isBest = S.best[s.kind] == null || avg > S.best[s.kind];
  if (isBest) S.best[s.kind] = avg;
  save();
  const lv = levelInfo();
  const name = DRILL_LIST.find((d) => d.id === s.kind).name;
  $$('.prog i', s.pg).forEach((d) => { d.className = 'done'; });
  $('.drill', s.pg).innerHTML = `
    <div class="results">
      <p class="meta">${name}</p>
      <div class="big focus"><b>${avg}</b><span>average score</span></div>
      <p class="res-line">+${xp} XP</p>${isBest ? '<p class="muted">Your best average yet.</p>' : ''}
      ${lv.name !== before ? `<p class="res-up">You reached <b>${lv.name}</b>.</p>` : ''}
      <div class="lvl"><div class="lvl-head"><b>${lv.name}</b><span>${lv.next ? `${lv.toGo} XP to ${lv.next}` : `${S.xp} XP`}</span></div><div class="bar"><i style="width:${Math.round(lv.pct * 100)}%"></i></div></div>
      <div class="row"><button class="btn" data-act="end-session">Done</button><button class="btn primary" data-act="drill" data-id="${s.kind}" data-replace="1">Play again</button></div>
    </div>`;
}

/* ================= Camera ================= */
const GUIDES = [['off', 'Off'], ['thirds', 'Thirds'], ['phi', 'Phi grid'], ['spiral', 'Spiral'], ['diagonals', 'Golden triangle'], ['armature', 'Armature'], ['rabatment', 'Rabatment'], ['center', 'Center'], ['crop', 'Crop']];
const CROPS = [['1:1', 1], ['4:5', .8], ['16:9', 16 / 9], ['2.39:1', 2.39]];
const cropSpec = (i) => ({ t: 'crop', r: CROPS[i][1], thirds: true, o: .55 });
const cropLabel = (i) => `Crop ${CROPS[i][0]} ↻`;
const Cam = { stream: null, facing: 'environment', ov: 'thirds', spiralO: 0, cropI: 1, diagFlip: false, level: false, want: false, challenge: null, roll: 0 };
const video = $('#video');

function camGuideSpec() {
  if (Cam.ov === 'off') return null;
  if (Cam.ov === 'spiral') return { t: 'spiral', o: Cam.spiralO };
  if (Cam.ov === 'diagonals') return { t: 'diagonals', flip: Cam.diagFlip };
  if (Cam.ov === 'crop') return cropSpec(Cam.cropI);
  return Cam.ov;
}
function renderGuides() {
  $('#guides').innerHTML = GUIDES.map(([id, label]) => {
    let l = label;
    if (id === 'spiral' && Cam.ov === 'spiral') l = 'Spiral ↻';
    if (id === 'diagonals' && Cam.ov === 'diagonals') l = 'Golden triangle ↔';
    if (id === 'crop' && Cam.ov === 'crop') l = cropLabel(Cam.cropI);
    return `<button class="chip ${Cam.ov === id ? 'on' : ''}" data-act="guide" data-id="${id}">${l}</button>`;
  }).join('');
  const ch = $('#camChallenge');
  if (Cam.challenge) {
    ch.hidden = false;
    ch.innerHTML = `<div><b>${Cam.challenge.title}</b><span>${Cam.challenge.text}</span></div><button class="x" data-act="clear-challenge" aria-label="Dismiss">×</button>`;
  } else ch.hidden = true;
  $('#levelBtn').classList.toggle('on', Cam.level);
  $('#levelBtn').setAttribute('aria-pressed', Cam.level);
}
function drawCamOverlay() {
  const vw = video.videoWidth, vh = video.videoHeight;
  if (!vw) return;
  const svg = $('#covl');
  svg.setAttribute('viewBox', `0 0 ${vw} ${vh}`);
  const spec = camGuideSpec();
  svg.innerHTML = spec ? overlay(spec, vw, vh) : '';
}
function camLayout() {
  const vw = video.videoWidth, vh = video.videoHeight;
  if (!vw) return;
  const stage = $('#stage'), fr = $('#cframe');
  const sw = stage.clientWidth, sh = stage.clientHeight;
  const k = Math.min(sw / vw, sh / vh);
  fr.style.width = Math.floor(vw * k) + 'px';
  fr.style.height = Math.floor(vh * k) + 'px';
  drawCamOverlay();
}
async function camStart() {
  const err = $('#camErr');
  err.hidden = true;
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    err.textContent = 'This browser can’t open the camera. Open the page in Safari over https.';
    err.hidden = false; return;
  }
  try {
    camStop();
    Cam.stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: Cam.facing, width: { ideal: 1920 }, height: { ideal: 1440 } } });
    video.srcObject = Cam.stream;
    video.classList.toggle('mirror', Cam.facing === 'user');
    await video.play().catch(() => {});
    Cam.want = true;
    $('#camStart').hidden = true;
    $('#cframe').hidden = false;
    camLayout();
  } catch (e) {
    Cam.want = false;
    err.textContent = e && e.name === 'NotAllowedError'
      ? 'Camera access is blocked. Allow camera access for this site in Settings › Apps › Safari › Camera, then tap Start camera again.'
      : 'The camera couldn’t start. Close other apps using the camera and try again.';
    err.hidden = false;
  }
}
function camStop() {
  if (Cam.stream) { Cam.stream.getTracks().forEach((t) => t.stop()); Cam.stream = null; }
  video.srcObject = null;
}
function camEnter() {
  renderGuides();
  refreshRollThumb();
  if (Cam.want && !Cam.stream) camStart();
  else if (!Cam.stream) { $('#camStart').hidden = false; $('#cframe').hidden = true; }
}
function camLeave() { camStop(); }
video.addEventListener('loadedmetadata', camLayout);
video.addEventListener('resize', camLayout);
window.addEventListener('resize', () => { if (TAB === 'camera') camLayout(); });
document.addEventListener('visibilitychange', () => {
  if (document.hidden) camStop();
  else if (TAB === 'camera' && Cam.want && !$('#pages').lastElementChild) camStart();
});

async function shutter() {
  if (!Cam.stream || !video.videoWidth) { toast('Start the camera first.'); return; }
  const vw = video.videoWidth, vh = video.videoHeight;
  const cv = document.createElement('canvas'); cv.width = vw; cv.height = vh;
  const g = cv.getContext('2d');
  if (Cam.facing === 'user') { g.translate(vw, 0); g.scale(-1, 1); }
  g.drawImage(video, 0, 0, vw, vh);
  const f = $('#flash'); f.classList.remove('go'); void f.offsetWidth; f.classList.add('go');
  if (navigator.vibrate) navigator.vibrate(10);
  cv.toBlob(async (blob) => {
    if (!blob) return;
    try {
      await DB.put({ id: Date.now(), blob, note: Cam.challenge ? Cam.challenge.title : '' });
      refreshRollThumb();
    } catch { toast('Couldn’t save to the practice roll. Storage may be full.'); }
  }, 'image/jpeg', .9);
}

/* level */
const IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
let roll = 0, rollInit = false;
function onMotion(e) {
  const a = e.accelerationIncludingGravity;
  if (!a || a.x == null) return;
  let x = a.x, y = a.y;
  if (!IOS) { x = -x; y = -y; }
  const lv = $('#level');
  if (Math.abs(a.z) > 8.6) { lv.classList.add('flat'); $('span', lv).textContent = 'Hold the phone upright'; return; }
  lv.classList.remove('flat');
  const g = Math.atan2(x, -y) * 180 / Math.PI;
  const ang = typeof window.orientation === 'number' ? window.orientation : ((screen.orientation && screen.orientation.angle) || 0);
  let r = g + (ang > 180 ? ang - 360 : ang);
  r = ((r + 540) % 360) - 180;
  if (!rollInit) { roll = r; rollInit = true; } else roll += (r - roll) * .25;
  const isLevel = Math.abs(roll) < 1;
  $('i', lv).style.transform = `translate(-50%,-50%) rotate(${(-roll).toFixed(2)}deg)`;
  lv.classList.toggle('ok', isLevel);
  $('span', lv).textContent = isLevel ? 'Level' : `${Math.abs(roll).toFixed(0)}°`;
}
async function toggleLevel() {
  if (!Cam.level) {
    try {
      if (typeof DeviceMotionEvent !== 'undefined' && typeof DeviceMotionEvent.requestPermission === 'function') {
        const res = await DeviceMotionEvent.requestPermission();
        if (res !== 'granted') { toast('Motion access is needed for the level.'); return; }
      }
    } catch { toast('Motion access is needed for the level.'); return; }
    window.addEventListener('devicemotion', onMotion);
    Cam.level = true; rollInit = false;
    $('#level').hidden = false;
  } else {
    window.removeEventListener('devicemotion', onMotion);
    Cam.level = false;
    $('#level').hidden = true;
  }
  renderGuides();
}

/* practice roll storage */
const DB = {
  db: null,
  open() {
    if (this.db) return Promise.resolve(this.db);
    return new Promise((res, rej) => {
      const r = indexedDB.open('thirds', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('roll', { keyPath: 'id' });
      r.onsuccess = () => { this.db = r.result; res(this.db); };
      r.onerror = () => rej(r.error);
    });
  },
  async run(mode, fn) {
    const db = await this.open();
    return new Promise((res, rej) => {
      const t = db.transaction('roll', mode);
      const req = fn(t.objectStore('roll'));
      t.oncomplete = () => res(req ? req.result : undefined);
      t.onerror = () => rej(t.error);
    });
  },
  put(rec) { return this.run('readwrite', (s) => s.put(rec)); },
  del(id) { return this.run('readwrite', (s) => s.delete(id)); },
  all() { return this.run('readonly', (s) => s.getAll()); },
};
let thumbURL = null;
async function refreshRollThumb() {
  try {
    const all = await DB.all();
    const img = $('#rollThumb');
    if (thumbURL) { URL.revokeObjectURL(thumbURL); thumbURL = null; }
    if (all.length) { thumbURL = URL.createObjectURL(all[all.length - 1].blob); img.src = thumbURL; img.parentElement.classList.add('has'); }
    else { img.removeAttribute('src'); img.parentElement.classList.remove('has'); }
  } catch { /* IndexedDB unavailable */ }
}
async function openRoll(replace = false) {
  let all = [];
  try { all = (await DB.all()).reverse(); } catch { /* ignore */ }
  const urls = all.map((r) => URL.createObjectURL(r.blob));
  const pg = pushPage(`
    <div class="pagebar"><button class="back" data-act="back">‹ Camera</button><span class="pb-title">Practice roll</span></div>
    <div class="page-body">
      ${all.length ? `<div class="roll">${all.map((r, i) => `<button data-act="review" data-id="${r.id}"><img src="${urls[i]}" alt="Practice photo"></button>`).join('')}</div>
      <p class="muted">Photos stay on this phone, inside the app. Open one to check its composition or save it to your library.</p>`
      : '<p class="empty">Nothing here yet. Photos you take in the Camera tab land here so you can check their framing.</p>'}
      <button class="btn wide" data-act="import">Review a photo from your library</button>
    </div>`, { replace });
  pg._onclose = () => urls.forEach((u) => URL.revokeObjectURL(u));
}

const CHECKS = [
  'I can say what the photo is of in three words.',
  'The horizon is level, or tilted on purpose.',
  'The subject sits on a third, or is centered on purpose.',
  'The edges are clean. Nothing important is cut in half.',
  'The background doesn’t fight the subject.',
  'There’s room in the direction the subject faces.',
];
const CRITIQUE = [
  ['Describe', 'What’s in the frame? Subject, setting, light, colors. Facts only.'],
  ['Analyze', 'How is it built? Where does your eye go first, and what leads it there?'],
  ['Interpret', 'What is it about? What mood does it have, and which choices create it?'],
  ['Judge', 'Does it work? Name one change that would make it stronger next time.'],
];
function openReview(blob, rec) {
  const url = URL.createObjectURL(blob);
  let ov = 'thirds', spO = 0, crI = 1;
  const pg = pushPage(`
    <div class="pagebar"><button class="back" data-act="back">‹ Back</button><span class="pb-title">Review</span></div>
    <div class="page-body review">
      <div class="rv"><div class="rv-img focus"><img alt="Photo under review"><svg class="rv-ov" preserveAspectRatio="none"></svg></div></div>
      <div class="chips rv-guides"></div>
      ${rec && rec.note ? `<p class="muted">Shot for: ${rec.note}</p>` : ''}
      <h3 class="h3">Check your frame</h3>
      <ul class="checks">${CHECKS.map((c, i) => `<li><button class="check" data-i="${i}" aria-pressed="false"></button><span>${c}</span></li>`).join('')}</ul>
      <h3 class="h3">Critique it</h3>
      <p class="muted">Answer each step out loud, in order. Don’t skip ahead to judging.</p>
      <ol class="steps critique">${CRITIQUE.map(([h, q]) => `<li><b>${h}.</b> ${q}</li>`).join('')}</ol>
      <div class="row">
        <button class="btn primary" data-role="share">Save or share</button>
        ${rec ? '<button class="btn danger" data-role="delete">Delete</button>' : ''}
      </div>
    </div>`);
  pg._onclose = () => URL.revokeObjectURL(url);
  const img = $('img', pg), svg = $('.rv-ov', pg), chips = $('.rv-guides', pg);
  const draw = () => {
    if (!img.naturalWidth) return;
    svg.setAttribute('viewBox', `0 0 ${img.naturalWidth} ${img.naturalHeight}`);
    const spec = ov === 'off' ? null : ov === 'spiral' ? { t: 'spiral', o: spO } : ov === 'crop' ? cropSpec(crI) : ov;
    svg.innerHTML = spec ? overlay(spec, img.naturalWidth, img.naturalHeight) : '';
    chips.innerHTML = GUIDES.map(([id, l]) => `<button class="chip ${ov === id ? 'on' : ''}" data-g="${id}">${id === 'spiral' && ov === 'spiral' ? 'Spiral ↻' : id === 'crop' && ov === 'crop' ? cropLabel(crI) : l}</button>`).join('');
  };
  img.onload = draw;
  img.src = url;
  chips.onclick = (e) => {
    const b = e.target.closest('[data-g]'); if (!b) return;
    if (b.dataset.g === 'spiral' && ov === 'spiral') spO = (spO + 1) % 4;
    if (b.dataset.g === 'crop' && ov === 'crop') crI = (crI + 1) % CROPS.length;
    ov = b.dataset.g; draw();
  };
  $('.checks', pg).onclick = (e) => {
    const b = e.target.closest('.check'); if (!b) return;
    const on = b.getAttribute('aria-pressed') !== 'true';
    b.setAttribute('aria-pressed', on);
    if ($$('.checks .check[aria-pressed=true]', pg).length === CHECKS.length && !pg._praised) { pg._praised = true; toast('Every box ticked. That’s a keeper.'); }
  };
  $('[data-role=share]', pg).onclick = async () => {
    const file = new File([blob], `thirds-${rec ? rec.id : Date.now()}.jpg`, { type: blob.type || 'image/jpeg' });
    try {
      if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file] }); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    const a = document.createElement('a'); a.href = url; a.download = file.name; a.click();
  };
  const del = $('[data-role=delete]', pg);
  if (del) del.onclick = async () => {
    if (!confirm('Delete this photo from the practice roll? This can’t be undone.')) return;
    await DB.del(rec.id);
    refreshRollThumb();
    closeAllPages();
    openRoll();
  };
}

/* ================= events ================= */
document.addEventListener('click', async (e) => {
  const tab = e.target.closest('[data-tab]');
  if (tab) { showTab(tab.dataset.tab); return; }
  const open = e.target.closest('[data-open]');
  if (open) { openItem(open.dataset.open, !!open.dataset.replace && !!$('#pages').lastElementChild); return; }
  const el = e.target.closest('[data-act]');
  if (!el) return;
  const act = el.dataset.act, id = el.dataset.id;
  switch (act) {
    case 'jump': { const sec = $('#sec-' + id); if (sec) sec.scrollIntoView({ behavior: 'smooth', block: 'start' }); break; }
    case 'back': popPage(); break;
    case 'section': openSection(id); break;
    case 'mark-daily': {
      const k = dayKey();
      if (S.done[k]) delete S.done[k]; else { S.done[k] = 1; toast(streak() > 1 ? `${streak()} days in a row.` : 'Assignment done. See you tomorrow.'); }
      save(); renderToday(); break;
    }
    case 'shoot-daily': {
      const d = daily();
      Cam.challenge = { title: d.tech.name, text: `${d.idea.t}. ${d.twist}.` };
      Cam.ov = d.tech.cam; showTab('camera'); break;
    }
    case 'practice': {
      const it = byId(id);
      Cam.challenge = { title: it.name, text: it.try };
      Cam.ov = it.cam || 'thirds'; showTab('camera'); break;
    }
    case 'place': {
      S.place = id; save();
      const v = $('#v-today'), top = v.scrollTop; renderToday(); v.scrollTop = top; break;
    }
    case 'idea': openIdea(id); break;
    case 'shoot-idea': {
      const it = ideaObj(...id.split(':').map((x, i) => (i ? +x : x))), ex = byId(it.ex);
      Cam.challenge = { title: it.t, text: it.how };
      Cam.ov = (ex && ex.cam) || 'thirds'; closeAllPages(); showTab('camera'); break;
    }
    case 'save-idea':
    {
      const it = ideaObj(...id.split(':').map((x, i) => (i ? +x : x)));
      if (S.list.some((s) => s.t === it.t)) { toast('Already on your shot list.'); break; }
      S.list.unshift({ id: Date.now().toString(36), t: it.t, twist: el.dataset.twist, done: false });
      save(); toast('Added to your shot list.'); renderToday(); break;
    }
    case 'shot-toggle': { const s = S.list.find((x) => x.id === id); if (s) { s.done = !s.done; save(); renderToday(); } break; }
    case 'shot-remove': S.list = S.list.filter((x) => x.id !== id); save(); renderToday(); break;
    case 'toggle-ov': {
      const fig = el.parentElement.querySelector('.hero');
      const hidden = fig.classList.toggle('hide-ov');
      el.textContent = hidden ? 'Show guide' : 'Hide guide';
      el.setAttribute('aria-pressed', !hidden);
      break;
    }
    case 'drill':
      if (el.dataset.replace) { closeAllPages(); }
      startSession(id); break;
    case 'next-round': nextRound(); break;
    case 'end-session': popPage(); break;
    case 'cam-start': camStart(); break;
    case 'guide':
      if (id === 'spiral' && Cam.ov === 'spiral') Cam.spiralO = (Cam.spiralO + 1) % 4;
      else if (id === 'diagonals' && Cam.ov === 'diagonals') Cam.diagFlip = !Cam.diagFlip;
      else if (id === 'crop' && Cam.ov === 'crop') Cam.cropI = (Cam.cropI + 1) % CROPS.length;
      Cam.ov = id; renderGuides(); drawCamOverlay(); break;
    case 'clear-challenge': Cam.challenge = null; renderGuides(); requestAnimationFrame(camLayout); break;
    case 'shutter': shutter(); break;
    case 'level': toggleLevel(); break;
    case 'flip': Cam.facing = Cam.facing === 'user' ? 'environment' : 'user'; if (Cam.stream) camStart(); break;
    case 'roll': camStop(); openRoll(); break;
    case 'import': $('#file').click(); break;
    case 'review': {
      const all = await DB.all();
      const rec = all.find((r) => String(r.id) === String(id));
      if (rec) openReview(rec.blob, rec);
      break;
    }
  }
});
$('#file').addEventListener('change', (e) => {
  const f = e.target.files && e.target.files[0];
  if (f) { camStop(); openReview(f, null); }
  e.target.value = '';
});
// restart camera when leaving roll/review back to the camera tab
const pagesObserver = new MutationObserver(() => {
  if (TAB === 'camera' && !$('#pages').lastElementChild && Cam.want && !Cam.stream && !document.hidden) camStart();
});
pagesObserver.observe($('#pages'), { childList: true });

/* ================= boot ================= */
renderToday();
if ('serviceWorker' in navigator && location.protocol === 'https:') {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
