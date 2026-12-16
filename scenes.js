'use strict';
/* Tiny illustration kit. Every picture in the app is drawn here as an SVG string,
   so the whole thing works offline with no image files. Base canvas is 300×200. */

const PHI = (1 + Math.sqrt(5)) / 2;
const ACC = '#ffd23f';

const PAL = {
  dusk: { top: '#25304a', mid: '#6f6888', low: '#e8ad87', far: '#5d5675', mid2: '#3b3a52', near: '#1c1d26', sil: '#121318', water: '#46516e' },
  day:  { top: '#4d74a0', mid: '#8fb0c9', low: '#dde6e8', far: '#7a8ea3', mid2: '#4f6470', near: '#2f4038', sil: '#1d2a30', water: '#5b7a95' },
};

let UID = 0;
const r1 = (n) => Math.round(n * 10) / 10;
const DRAW = {};

function drawEls(els, c) {
  return els.map((e) => {
    if (!e) return '';
    const fn = DRAW[e.t];
    if (!fn) return '';
    const out = fn(e, c);
    return e.id ? `<g class="${e.id}">${out}</g>` : out;
  }).join('');
}

/* scene(els, { vb:[x,y,w,h], pal:'dusk'|'day', ov: overlay spec, rot: degrees, cls }) */
function scene(els, opts = {}) {
  const w = 300, h = 200;
  const vb = opts.vb || [0, 0, w, h];
  const c = { id: 'sc' + (++UID), w, h, pal: PAL[opts.pal || 'dusk'], defs: [], n: 0 };
  let body = drawEls(els, c);
  if (opts.tint || opts.bright) {
    const fid = c.id + 'fx', [r, g, b] = opts.tint || [1, 1, 1], k = opts.bright || 1;
    c.defs.push(`<filter id="${fid}" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="${r * k} 0 0 0 0 0 ${g * k} 0 0 0 0 0 ${b * k} 0 0 0 0 0 1 0"/></filter>`);
    body = `<g filter="url(#${fid})">${body}</g>`;
  }
  if (opts.rot) {
    body = `<g transform="rotate(${r1(opts.rot)} 150 100) translate(150 100) scale(1.38) translate(-150 -100)">${body}</g>`;
  }
  const ov = opts.ov ? `<g class="ov">${overlay(opts.ov, vb[2], vb[3], vb[0], vb[1])}</g>` : '';
  const extra = opts.extra || '';
  return `<svg class="scene ${opts.cls || ''}" viewBox="${vb.join(' ')}" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="${opts.par || 'xMidYMid meet'}" role="img" aria-label="${opts.label || 'Illustration'}"><defs>${c.defs.join('')}</defs>${body}${ov}${extra}</svg>`;
}

/* ---------- landscape pieces ---------- */
DRAW.sky = (e, c) => {
  const id = c.id + 'k' + (c.n++);
  const p = e.pal ? PAL[e.pal] : c.pal;
  c.defs.push(`<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${e.top || p.top}"/><stop offset=".6" stop-color="${e.mid || p.mid}"/><stop offset="1" stop-color="${e.low || p.low}"/></linearGradient>`);
  return `<rect x="-400" y="${e.y0 ?? 0}" width="1100" height="${e.y1 ?? c.h}" fill="url(#${id})"/><rect x="-400" y="-600" width="1100" height="${600 + (e.y0 ?? 0)}" fill="${e.top || p.top}"/>`;
};
DRAW.bg = (e) => `<rect x="-400" y="-400" width="1100" height="1100" fill="${e.c}"/>`;
DRAW.sun = (e, c) => {
  const id = c.id + 'g' + (c.n++);
  c.defs.push(`<radialGradient id="${id}"><stop offset="0" stop-color="#ffe6b0" stop-opacity=".6"/><stop offset="1" stop-color="#ffe6b0" stop-opacity="0"/></radialGradient>`);
  return `<circle cx="${r1(e.x)}" cy="${r1(e.y)}" r="${r1(e.r * 3.4)}" fill="url(#${id})"/><circle cx="${r1(e.x)}" cy="${r1(e.y)}" r="${e.r}" fill="${e.c || '#fde3a8'}"/>`;
};
DRAW.moon = (e) => `<circle cx="${r1(e.x)}" cy="${r1(e.y)}" r="${e.r}" fill="#f1eee4"/><circle cx="${r1(e.x - e.r * .3)}" cy="${r1(e.y - e.r * .2)}" r="${r1(e.r * .22)}" fill="#000" opacity=".08"/><circle cx="${r1(e.x + e.r * .25)}" cy="${r1(e.y + e.r * .3)}" r="${r1(e.r * .15)}" fill="#000" opacity=".08"/>`;
DRAW.hills = (e, c) => {
  const amp = e.amp ?? 8, f = e.f ?? .02, ph = e.ph ?? 0;
  let d = `M-400,${c.h + 400} L-400,${e.y}`;
  for (let x = -400; x <= 700; x += 8) {
    const y = e.y + amp * Math.sin(x * f + ph) + amp * .45 * Math.sin(x * f * 2.3 + ph * 1.7);
    d += ` L${x},${r1(y)}`;
  }
  return `<path d="${d} L700,${c.h + 400} Z" fill="${e.c || c.pal.far}"/>`;
};
DRAW.ground = (e, c) => `<rect x="-400" y="${r1(e.y)}" width="1100" height="${r1(c.h + 400 - e.y)}" fill="${e.c || c.pal.near}"/>`;
DRAW.poly = (e, c) => `<path d="M${e.pts.map((p) => p.map(r1).join(',')).join(' L')} Z" fill="${e.c || c.pal.near}"/>`;
DRAW.mountains = (e, c) => `<path d="M-400,${e.y} L${e.pts.map((p) => p.map(r1).join(',')).join(' L')} L700,${e.y} L700,${c.h + 400} L-400,${c.h + 400} Z" fill="${e.c || c.pal.far}"/>`;
DRAW.tree = (e, c) => {
  const { x, y, h } = e, col = e.c || c.pal.sil;
  if (e.k === 'pine') {
    const w = h * .42;
    return `<rect x="${r1(x - h * .035)}" y="${r1(y - h * .2)}" width="${r1(h * .07)}" height="${r1(h * .2)}" fill="${col}"/><path d="M${r1(x)},${r1(y - h)} L${r1(x + w * .5)},${r1(y - h * .58)} L${r1(x + w * .28)},${r1(y - h * .58)} L${r1(x + w * .75)},${r1(y - h * .16)} L${r1(x - w * .75)},${r1(y - h * .16)} L${r1(x - w * .28)},${r1(y - h * .58)} L${r1(x - w * .5)},${r1(y - h * .58)} Z" fill="${col}"/>`;
  }
  return `<path d="M${r1(x - h * .05)},${r1(y)} L${r1(x - h * .03)},${r1(y - h * .55)} L${r1(x + h * .03)},${r1(y - h * .55)} L${r1(x + h * .05)},${r1(y)} Z" fill="${col}"/>` +
    `<circle cx="${r1(x)}" cy="${r1(y - h * .73)}" r="${r1(h * .27)}" fill="${col}"/>` +
    `<circle cx="${r1(x - h * .2)}" cy="${r1(y - h * .57)}" r="${r1(h * .2)}" fill="${col}"/>` +
    `<circle cx="${r1(x + h * .21)}" cy="${r1(y - h * .59)}" r="${r1(h * .21)}" fill="${col}"/>` +
    `<circle cx="${r1(x)}" cy="${r1(y - h * .5)}" r="${r1(h * .18)}" fill="${col}"/>`;
};
/* walking pictogram, feet at (x,y), f = 1 faces right, -1 faces left */
DRAW.person = (e, c) => {
  const s = e.h, f = e.f || 1, col = e.c || c.pal.sil;
  return `<g transform="translate(${r1(e.x)},${r1(e.y)}) scale(${r1(f * s)},${r1(s)})" stroke="${col}" stroke-width=".11" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="M.06,-.74 L0,-.44 M0,-.44 L.14,-.24 L.15,-.04 M0,-.44 L-.07,-.23 L-.18,-.07 M.06,-.68 L.16,-.53 L.24,-.46 M.06,-.68 L-.03,-.54 L-.08,-.42"/><rect x="-.14" y="-.74" width=".12" height=".24" rx=".04" fill="${col}" stroke="none" transform="rotate(10 -.08 -.62)"/><circle cx=".1" cy="-.87" r=".09" fill="${col}" stroke="none"/><path d="M.04,-.93 L.23,-.92" stroke-width=".05"/></g>`;
};
DRAW.birds = (e) => {
  const s = e.s || 1;
  const list = e.list || [[0, 0]];
  return list.map(([dx, dy]) => {
    const x = e.x + dx * s, y = e.y + dy * s;
    return `<path d="M${r1(x - 6 * s)},${r1(y - 2 * s)} Q${r1(x - 3 * s)},${r1(y - 4 * s)} ${r1(x)},${r1(y)} Q${r1(x + 3 * s)},${r1(y - 4 * s)} ${r1(x + 6 * s)},${r1(y - 2 * s)}" stroke="${e.c || '#15161b'}" stroke-width="${r1(1.4 * s)}" fill="none" stroke-linecap="round"/>`;
  }).join('');
};
DRAW.clouds = (e) => (e.list || []).map(([x, y, w]) => {
  const col = e.c || '#f4e9dc', o = e.o ?? .22;
  return `<g fill="${col}" opacity="${o}"><ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${r1(w * .5)}" ry="${r1(w * .13)}"/><ellipse cx="${r1(x - w * .12)}" cy="${r1(y - w * .08)}" rx="${r1(w * .22)}" ry="${r1(w * .12)}"/><ellipse cx="${r1(x + w * .12)}" cy="${r1(y - w * .1)}" rx="${r1(w * .18)}" ry="${r1(w * .13)}"/></g>`;
}).join('');
DRAW.road = (e, c) => {
  const vx = e.vx, vy = e.vy, bx = e.bx ?? vx, wd = e.wd ?? 140, H = c.h + 10;
  let s = `<path d="M${bx - wd},${H} L${vx - 1},${vy} L${vx + 1},${vy} L${bx + wd},${H} Z" fill="${e.c || '#2a2c33'}"/>`;
  const pt = (u) => [bx + (vx - bx) * u, H + (vy - H) * u];
  const wid = (u) => (1 - u) * wd * .035;
  for (let k = 0; k < 9; k++) {
    const a = 1 - Math.pow(.8, 2 * k), b = 1 - Math.pow(.8, 2 * k + 1);
    const [ax, ay] = pt(a), [bx2, by] = pt(b), wa = wid(a), wb = wid(b);
    s += `<path d="M${r1(ax - wa)},${r1(ay)} L${r1(bx2 - wb)},${r1(by)} L${r1(bx2 + wb)},${r1(by)} L${r1(ax + wa)},${r1(ay)} Z" fill="#ded6b6" opacity=".75"/>`;
  }
  return s;
};
DRAW.sea = (e, c) => {
  let s = `<rect x="-400" y="${r1(e.y)}" width="1100" height="${r1(c.h + 400 - e.y)}" fill="${e.c || c.pal.water}"/>`;
  const gx = e.gx ?? 150;
  for (let i = 1; i < 7; i++) {
    const y = e.y + (c.h - e.y) * (i * i) / 40;
    const w = 10 + i * 9;
    s += `<rect x="${r1(gx - w / 2 + ((i * 37) % 23) - 11)}" y="${r1(y)}" width="${r1(w)}" height="${r1(.6 + i * .25)}" fill="#ffe2b8" opacity="${r1(.5 - i * .05)}" rx="1"/>`;
  }
  return s;
};
DRAW.reflect = (e, c) => {
  const inner = drawEls(e.els, c);
  const cid = c.id + 'c' + (c.n++);
  c.defs.push(`<clipPath id="${cid}"><rect x="-400" y="${r1(e.y)}" width="1100" height="${c.h + 400}"/></clipPath>`);
  return `${inner}<g clip-path="url(#${cid})"><rect x="-400" y="${r1(e.y)}" width="1100" height="${c.h + 400}" fill="${e.c || c.pal.water}"/><g transform="translate(0,${r1(2 * e.y)}) scale(1,-1)" opacity=".62">${inner}</g><rect x="-400" y="${r1(e.y)}" width="1100" height="${c.h + 400}" fill="${e.c || c.pal.water}" opacity=".22"/><rect x="-400" y="${r1(e.y)}" width="1100" height="1" fill="#fff" opacity=".18"/></g>`;
};
DRAW.temple = (e, c) => {
  const { x, y } = e, s = e.s || 1, col = e.c || c.pal.sil;
  const W = 90 * s, ch = 40 * s, ys = y - 10 * s, ye = ys - ch;
  let out = `<rect x="${r1(x - W / 2 - 6 * s)}" y="${r1(y - 5 * s)}" width="${r1(W + 12 * s)}" height="${r1(5 * s)}" fill="${col}"/><rect x="${r1(x - W / 2 - 2 * s)}" y="${r1(y - 10 * s)}" width="${r1(W + 4 * s)}" height="${r1(5 * s)}" fill="${col}"/>`;
  for (let i = 0; i < 6; i++) {
    const cx = x - W / 2 + 6 * s + i * (W - 12 * s) / 5;
    out += `<rect x="${r1(cx - 3.5 * s)}" y="${r1(ye)}" width="${r1(7 * s)}" height="${r1(ch)}" fill="${col}"/>`;
  }
  out += `<rect x="${r1(x - W / 2 - 3 * s)}" y="${r1(ye - 7 * s)}" width="${r1(W + 6 * s)}" height="${r1(7 * s)}" fill="${col}"/>`;
  out += `<path d="M${r1(x - W / 2 - 6 * s)},${r1(ye - 7 * s)} L${r1(x)},${r1(ye - 27 * s)} L${r1(x + W / 2 + 6 * s)},${r1(ye - 7 * s)} Z" fill="${col}"/>`;
  return out;
};
DRAW.frame = (e, c) => {
  const [l, t, r, b] = e.in, col = e.c || '#0f1014';
  const x0 = l, x1 = c.w - r, y0 = t, y1 = c.h - b;
  let inner;
  if (e.arch) {
    const rad = (x1 - x0) / 2;
    inner = `M${x0},${y1} L${x0},${y0 + rad} A${rad},${rad} 0 0 1 ${x1},${y0 + rad} L${x1},${y1} Z`;
  } else inner = `M${x0},${y0} H${x1} V${y1} H${x0} Z`;
  let s = `<path fill-rule="evenodd" fill="${col}" d="M-400,-400 H700 V${c.h + 400} H-400 Z ${inner}"/>`;
  // a few courses of stone on the wall
  for (let y = 12; y < c.h; y += 16) s += `<rect x="-400" y="${y}" width="1100" height=".8" fill="#fff" opacity=".04"/>`;
  return s;
};
DRAW.flower = (e) => {
  const { x, y, r } = e, n = e.n || 16;
  let s = '';
  for (let i = 0; i < n; i++) {
    s += `<ellipse cx="${r1(x)}" cy="${r1(y - r * .62)}" rx="${r1(r * .16)}" ry="${r1(r * .38)}" fill="${i % 2 ? '#e2a93a' : '#f0c257'}" transform="rotate(${r1(i * 360 / n + (e.rot || 0))} ${r1(x)} ${r1(y)})"/>`;
  }
  s += `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r * .36)}" fill="#4a301f"/>`;
  if (r > 20) {
    for (let k = 0; k < 34; k++) {
      const a = k * 2.39996, d = Math.sqrt(k / 34) * r * .32;
      s += `<circle cx="${r1(x + Math.cos(a) * d)}" cy="${r1(y + Math.sin(a) * d)}" r="${r1(r * .022)}" fill="#2c1b10"/>`;
    }
  }
  return s;
};
DRAW.stem = (e) => `<path d="M${e.x},${e.y} Q${e.x - 3},${r1((e.y + e.y2) / 2)} ${e.x},${e.y2}" stroke="#2c3f2c" stroke-width="${e.w || 1.5}" fill="none"/>`;
DRAW.dots = (e, c) => {
  const { cols, rows } = e, odd = e.odd || [-1, -1];
  const sx = c.w / cols, sy = c.h / rows, rad = Math.min(sx, sy) * .42;
  let s = '';
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    const cx = sx * (i + .5) + (j % 2 ? sx * .18 : -sx * .18), cy = sy * (j + .5);
    const isOdd = i === odd[0] && j === odd[1];
    s += `<circle cx="${r1(cx)}" cy="${r1(cy)}" r="${r1(rad)}" fill="${isOdd ? '#e2574c' : '#4a5468'}"/>`;
    for (let k = 0; k < 4; k++) {
      const a = k * Math.PI / 4;
      s += `<line x1="${r1(cx - Math.cos(a) * rad)}" y1="${r1(cy - Math.sin(a) * rad)}" x2="${r1(cx + Math.cos(a) * rad)}" y2="${r1(cy + Math.sin(a) * rad)}" stroke="#000" stroke-opacity=".18" stroke-width=".8"/>`;
    }
    s += `<circle cx="${r1(cx)}" cy="${r1(cy)}" r="1.4" fill="#000" opacity=".4"/>`;
  }
  return s;
};
DRAW.grass = (e) => {
  let seed = e.seed || 7, s = '';
  const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  for (let x = e.x0; x < e.x1; x += e.step || 5) {
    const hh = e.h * (.45 + rnd() * .7), lean = (rnd() - .5) * e.h * .6;
    s += `<path d="M${r1(x - 2.2)},${e.y} Q${r1(x + lean * .3)},${r1(e.y - hh * .6)} ${r1(x + lean)},${r1(e.y - hh)} Q${r1(x + lean * .2)},${r1(e.y - hh * .5)} ${r1(x + 2.2)},${e.y} Z" fill="${e.c || '#0c0d10'}"/>`;
  }
  return s;
};
DRAW.rock = (e) => `<path d="M${e.x - e.w / 2},${e.y} Q${e.x - e.w * .45},${e.y - e.h} ${e.x - e.w * .05},${e.y - e.h} Q${e.x + e.w * .4},${e.y - e.h * .95} ${e.x + e.w / 2},${e.y} Z" fill="${e.c || '#101116'}"/>`;
DRAW.pole = (e) => `<rect x="${e.x - 3}" y="${e.top}" width="6" height="${400 - e.top}" fill="${e.c || '#23262d'}"/><path d="M${e.x},${e.top + 6} Q${e.x + 22},${e.top - 6} ${e.x + 34},${e.top + 8}" stroke="${e.c || '#23262d'}" stroke-width="4" fill="none"/><rect x="${e.x + 28}" y="${e.top + 7}" width="12" height="6" rx="2" fill="${e.c || '#23262d'}"/>`;
DRAW.house = (e, c) => {
  const { x, y } = e, s = e.s || 1, col = e.c || c.pal.sil;
  return `<path d="M${x - 14 * s},${y} V${y - 14 * s} L${x},${y - 26 * s} L${x + 14 * s},${y - 14 * s} V${y} Z" fill="${col}"/><rect x="${x - 3 * s}" y="${y - 12 * s}" width="${5 * s}" height="${5 * s}" fill="#f3c97a"/>`;
};
DRAW.towers = () => {
  const vx = 150, vy = -260, B = 210;
  const sideX = (a, y) => a + (vx - a) * (B - y) / (B - vy);
  const b = [[90, 210, -40, '#3b4658'], [-40, 110, 28, '#232a35'], [185, 340, 12, '#28303c']];
  let s = '';
  for (const [a, z, top, col] of b) {
    const ta = sideX(a, top), tz = sideX(z, top);
    s += `<path d="M${a},${B} L${r1(ta)},${top} L${r1(tz)},${top} L${z},${B} Z" fill="${col}"/>`;
    for (let y = B - 14; y > top + 4; y -= 13) {
      const la = sideX(a, y), lz = sideX(z, y);
      s += `<line x1="${r1(la)}" y1="${y}" x2="${r1(lz)}" y2="${y}" stroke="#fff" stroke-opacity=".08" stroke-width="1"/>`;
    }
    for (let k = 1; k < 5; k++) {
      const xb = a + (z - a) * k / 5, xt = ta + (tz - ta) * k / 5;
      s += `<line x1="${r1(xb)}" y1="${B}" x2="${r1(xt)}" y2="${top}" stroke="#fff" stroke-opacity=".06" stroke-width="1"/>`;
    }
  }
  return s;
};

/* ---------- portrait pieces (base coordinates: 200 wide, feet at y=288) ---------- */
DRAW.wall = (e) => {
  const wall = e.c2 || '#444a59';
  return `<rect x="-400" y="-400" width="1100" height="688" fill="${wall}"/><rect x="-400" y="288" width="1100" height="400" fill="${e.floor || '#272a33'}"/>`;
};
DRAW.figure = (e) => {
  const s = e.s || 1, x = e.x ?? 100, y = e.y ?? 288;
  const skin = '#d6a383', hair = '#2a1c15', shirt = e.shirt || '#5f8f86', pants = '#2c3340';
  const g = `
  <path d="M66,150 L134,150 L131,282 L106,282 L100,182 L94,282 L69,282 Z" fill="${pants}"/>
  <ellipse cx="82" cy="286" rx="14" ry="5" fill="#16171c"/><ellipse cx="118" cy="286" rx="14" ry="5" fill="#16171c"/>
  <rect x="94" y="60" width="12" height="16" fill="${skin}"/>
  <path d="M70,84 Q72,75 92,72 L108,72 Q128,75 130,84 L134,152 L66,152 Z" fill="${shirt}"/>
  <path d="M70,84 L60,150 L69,153 L79,100 Z" fill="${shirt}"/><path d="M130,84 L140,150 L131,153 L121,100 Z" fill="${shirt}"/>
  <circle cx="64" cy="157" r="5.5" fill="${skin}"/><circle cx="136" cy="157" r="5.5" fill="${skin}"/>
  <path d="M92,72 L100,82 L108,72" stroke="#000" stroke-opacity=".18" stroke-width="1.4" fill="none"/>
  <ellipse cx="100" cy="41" rx="19.5" ry="21" fill="${hair}"/>
  <ellipse cx="100" cy="46" rx="16" ry="19" fill="${skin}"/>
  <path d="M83.5,42 Q84,21 100,21 Q117,21 117,42 Q110,30 97,31 Q88,33 83.5,42 Z" fill="${hair}"/>
  <path d="M90,41.5 L96.5,41" stroke="${hair}" stroke-width="1.3" stroke-linecap="round"/><path d="M103.5,41 L110,41.5" stroke="${hair}" stroke-width="1.3" stroke-linecap="round"/>
  <circle cx="93.5" cy="45.5" r="1.9" fill="#1c1412"/><circle cx="106.5" cy="45.5" r="1.9" fill="#1c1412"/>
  <path d="M100,47.5 L98.8,52.4 L101.4,52.6" stroke="#a9765c" stroke-width=".9" fill="none" stroke-linecap="round"/>
  <path d="M95.5,56.5 Q100,59.5 104.5,56.5" stroke="#8a4b3a" stroke-width="1.2" fill="none" stroke-linecap="round"/>`;
  return `<g transform="translate(${r1(x - 100 * s)},${r1(y - 288 * s)}) scale(${s})">${g}</g>`;
};

/* ---------- explainer diagrams ---------- */
function camIcon(x, y, a) {
  return `<g transform="translate(${r1(x)},${r1(y)}) rotate(${r1(a)})"><rect x="-13" y="-9" width="22" height="18" rx="3" fill="#ecebe6"/><rect x="8" y="-6" width="8" height="12" rx="1.5" fill="#ecebe6"/><circle cx="-2" cy="0" r="4.6" fill="#2b2e36"/><rect x="-10" y="-12" width="7" height="3" rx="1" fill="#ecebe6"/></g>`;
}
function sightline(x, y, tx, ty, spread = 15) {
  const a = Math.atan2(ty - y, tx - x), L = Math.hypot(tx - x, ty - y) + 30;
  const p1 = [x + Math.cos(a - spread * Math.PI / 180) * L, y + Math.sin(a - spread * Math.PI / 180) * L];
  const p2 = [x + Math.cos(a + spread * Math.PI / 180) * L, y + Math.sin(a + spread * Math.PI / 180) * L];
  return `<path d="M${r1(x)},${r1(y)} L${r1(p1[0])},${r1(p1[1])} L${r1(p2[0])},${r1(p2[1])} Z" fill="${ACC}" opacity=".1"/><line x1="${r1(x)}" y1="${r1(y)}" x2="${r1(tx)}" y2="${r1(ty)}" stroke="${ACC}" stroke-width="1.3" stroke-dasharray="4 4"/>`;
}
DRAW.angle = (e) => {
  const g = 172;
  let s = `<rect x="-400" y="-400" width="1100" height="1100" fill="#2a2e37"/><rect x="-400" y="${g}" width="1100" height="400" fill="#23262e"/><line x1="-400" y1="${g}" x2="700" y2="${g}" stroke="#4b505b" stroke-width="1.5"/>`;
  if (e.k === 'dutch') {
    const cid = 'dz' + (++UID);
    s += `<clipPath id="${cid}"><rect x="55" y="28" width="190" height="130" rx="2"/></clipPath><g clip-path="url(#${cid})"><g transform="rotate(-14 150 93)"><rect x="-100" y="-100" width="500" height="200" fill="#6f6888"/><rect x="-100" y="118" width="500" height="200" fill="#1c1d26"/>${DRAW.tree({ x: 205, y: 119, h: 46 }, { pal: PAL.dusk })}${DRAW.person({ x: 120, y: 120, h: 50, f: 1 }, { pal: PAL.dusk })}</g></g><rect x="55" y="28" width="190" height="130" rx="2" fill="none" stroke="${ACC}" stroke-width="1.5"/>`;
    return s;
  }
  s += DRAW.figure({ x: 200, y: g, s: .36 });
  const head = [200, g - 88];
  const cams = { eye: [64, head[1]], low: [70, g - 10], high: [70, 22], bird: [200, 16] };
  const [cx, cy] = cams[e.k];
  const tgt = e.k === 'bird' ? [200, g - 40] : head;
  const a = Math.atan2(tgt[1] - cy, tgt[0] - cx) * 180 / Math.PI;
  s += sightline(cx, cy, tgt[0], tgt[1]) + camIcon(cx, cy, a);
  return s;
};
DRAW.light = (e) => {
  let s = `<rect x="-400" y="-400" width="1100" height="1100" fill="#2a2e37"/>`;
  const k = e.k;
  if (k === 'golden') {
    s = `<rect x="-400" y="-400" width="1100" height="1100" fill="#2a2e37"/>`;
    const fake = { id: 'lg' + (++UID), w: 300, h: 200, pal: PAL.dusk, defs: [], n: 0 };
    const els = drawEls([{ t: 'sky', low: '#f2b47e', mid: '#9b7a8e' }, { t: 'sun', x: 44, y: 136, r: 11, c: '#ffd59a' }, { t: 'hills', y: 138, amp: 3, c: '#4c4562' }, { t: 'ground', y: 142, c: '#1f1d26' },
      { t: 'poly', pts: [[176, 144], [184, 144], [300, 163], [300, 172]], c: '#0d0d12' }, { t: 'tree', x: 180, y: 145, h: 70, c: '#121318' }, { t: 'person', x: 120, y: 147, h: 30, f: 1 },
      { t: 'poly', pts: [[116, 147], [126, 147], [210, 160], [205, 165]], c: '#0d0d12' }], fake);
    return `<defs>${fake.defs.join('')}</defs>${els}`;
  }
  if (k === 'window') {
    s += `<rect x="40" y="20" width="220" height="160" fill="#30343e" stroke="#4b505b" stroke-width="3"/><rect x="36" y="58" width="9" height="66" fill="#cfe0ea"/>`;
    s += `<path d="M44,58 L190,30 L190,170 L44,124 Z" fill="#fff2d6" opacity=".09"/><path d="M44,66 L150,52 L150,140 L44,116 Z" fill="#fff2d6" opacity=".08"/>`;
    s += subjectTop(108, 94, Math.PI) + sightline(222, 130, 132, 100, 12) + camIcon(222, 130, Math.atan2(94 - 130, 108 - 222) * 180 / Math.PI);
    return s;
  }
  const sub = [150, 92];
  const suns = { front: [96, 178], side: [38, 92], back: [150, 22] };
  const [sx, sy] = suns[k];
  const a = Math.atan2(sy - sub[1], sx - sub[0]);
  for (let i = -1; i <= 1; i++) {
    const off = i * 9, nx = -Math.sin(a) * off, ny = Math.cos(a) * off;
    s += `<line x1="${r1(sx + nx)}" y1="${r1(sy + ny)}" x2="${r1(sub[0] + nx + Math.cos(a) * 26)}" y2="${r1(sub[1] + ny + Math.sin(a) * 26)}" stroke="#fde3a8" stroke-opacity=".45" stroke-width="1.2" stroke-dasharray="3 4"/>`;
  }
  s += `<circle cx="${sx}" cy="${sy}" r="16" fill="#fde3a8" opacity=".18"/><circle cx="${sx}" cy="${sy}" r="9" fill="#fde3a8"/>`;
  s += subjectTop(sub[0], sub[1], a, k === 'back');
  s += sightline(150, 176, 150, 120, 12) + camIcon(150, 176, -90);
  return s;
};
function subjectTop(x, y, a, rim) {
  const deg = a * 180 / Math.PI;
  let s = `<circle cx="${x}" cy="${y}" r="20" fill="#454955"/>`;
  s += `<path d="M${x},${y - 20} A20,20 0 0 1 ${x},${y + 20} Z" fill="#f2e2bf" transform="rotate(${r1(deg)} ${x} ${y})"/>`;
  if (rim) s += `<circle cx="${x}" cy="${y}" r="21.5" fill="none" stroke="#fde3a8" stroke-width="1.6" opacity=".7"/>`;
  return s;
}

/* ---------- composition overlays ---------- */
function spiralGeom(n = 11) {
  let x = 0, y = 0, w = PHI, h = 1, d = 'M0,1';
  const lines = [];
  for (let i = 0; i < n; i++) {
    const k = i % 4;
    let s;
    if (k === 0) { s = h; d += ` A${s},${s} 0 0 1 ${x + s},${y}`; lines.push([x + s, y, x + s, y + h]); x += s; w -= s; }
    else if (k === 1) { s = w; d += ` A${s},${s} 0 0 1 ${x + s},${y + s}`; lines.push([x, y + s, x + w, y + s]); y += s; h -= s; }
    else if (k === 2) { s = h; d += ` A${s},${s} 0 0 1 ${x + w - s},${y + s}`; lines.push([x + w - s, y, x + w - s, y + h]); w -= s; }
    else { s = w; d += ` A${s},${s} 0 0 1 ${x},${y + h - s}`; lines.push([x, y + h - s, x + w, y + h - s]); h -= s; }
  }
  return { d, lines, eye: [x + w / 2, y + h / 2] };
}
const SPIRAL = spiralGeom();
/* o: 0 = eye lower-right, 1 = lower-left, 2 = upper-right, 3 = upper-left */
function spiralEye(w, h, o = 0) {
  const fx = o === 1 || o === 3, fy = o === 2 || o === 3;
  const portrait = h > w;
  const ex = portrait ? SPIRAL.eye[1] * w : SPIRAL.eye[0] * w / PHI;
  const ey = portrait ? SPIRAL.eye[0] * h / PHI : SPIRAL.eye[1] * h;
  return [fx ? w - ex : ex, fy ? h - ey : ey];
}

function overlay(spec, w, h, x0 = 0, y0 = 0) {
  const list = Array.isArray(spec) ? spec : [spec];
  const L = [], dots = [], extra = [];
  const ln = (a, b, c, d) => L.push(`M${r1(x0 + a)},${r1(y0 + b)} L${r1(x0 + c)},${r1(y0 + d)}`);
  for (const raw of list) {
    const o = typeof raw === 'string' ? { t: raw } : raw;
    switch (o.t) {
      case 'thirds':
        ln(w / 3, 0, w / 3, h); ln(2 * w / 3, 0, 2 * w / 3, h); ln(0, h / 3, w, h / 3); ln(0, 2 * h / 3, w, 2 * h / 3);
        if (o.dots !== false) for (const a of [1, 2]) for (const b of [1, 2]) dots.push([w * a / 3, h * b / 3]);
        break;
      case 'phi': {
        const p = 1 / PHI, q = 1 - p;
        ln(w * q, 0, w * q, h); ln(w * p, 0, w * p, h); ln(0, h * q, w, h * q); ln(0, h * p, w, h * p);
        break;
      }
      case 'center':
        ln(w / 2, 0, w / 2, h); ln(0, h / 2, w, h / 2);
        break;
      case 'diagonals': {
        const flip = !!o.flip;
        const A = flip ? [0, 0] : [0, h], B = flip ? [w, h] : [w, 0];
        ln(A[0], A[1], B[0], B[1]);
        const foot = (P) => {
          const dx = B[0] - A[0], dy = B[1] - A[1];
          const t = ((P[0] - A[0]) * dx + (P[1] - A[1]) * dy) / (dx * dx + dy * dy);
          return [A[0] + t * dx, A[1] + t * dy];
        };
        const P1 = flip ? [w, 0] : [0, 0], P2 = flip ? [0, h] : [w, h];
        const f1 = foot(P1), f2 = foot(P2);
        ln(P1[0], P1[1], f1[0], f1[1]); ln(P2[0], P2[1], f2[0], f2[1]);
        break;
      }
      case 'spiral': {
        const oo = o.o || 0, fx = oo === 1 || oo === 3, fy = oo === 2 || oo === 3;
        // tall frames turn the golden rectangle on its side so it isn't stretched
        const base = h > w ? `matrix(0,${h / PHI},${w},0,0,0)` : `scale(${w / PHI},${h})`;
        const tr = `translate(${r1(x0 + (fx ? w : 0))},${r1(y0 + (fy ? h : 0))}) scale(${fx ? -1 : 1},${fy ? -1 : 1}) ${base}`;
        const sq = SPIRAL.lines.slice(0, 7).map(([a, b, c, d]) => `M${a.toFixed(4)},${b.toFixed(4)} L${c.toFixed(4)},${d.toFixed(4)}`).join(' ');
        extra.push(`<g transform="${tr}"><path d="${sq}" class="ovl ovl-faint"/><path d="${SPIRAL.d}" class="ovl-shadow"/><path d="${SPIRAL.d}" class="ovl"/></g>`);
        break;
      }
      case 'lines':
        for (const p of o.pts) ln(p[0], p[1], p[2], p[3]);
        break;
      case 'tri': {
        const p = o.pts;
        ln(p[0][0], p[0][1], p[1][0], p[1][1]); ln(p[1][0], p[1][1], p[2][0], p[2][1]); ln(p[2][0], p[2][1], p[0][0], p[0][1]);
        for (const q of p) dots.push(q);
        break;
      }
      case 'path': L.push(o.d); break;
      case 'hline': ln(0, o.y, w, o.y); break;
      case 'vline': ln(o.x, 0, o.x, h); break;
      case 'arrow': {
        ln(o.x1, o.y1, o.x2, o.y2);
        const a = Math.atan2(o.y2 - o.y1, o.x2 - o.x1), s = Math.max(w, h) / 40;
        ln(o.x2, o.y2, o.x2 - Math.cos(a - .5) * s, o.y2 - Math.sin(a - .5) * s);
        ln(o.x2, o.y2, o.x2 - Math.cos(a + .5) * s, o.y2 - Math.sin(a + .5) * s);
        break;
      }
      case 'box':
        L.push(`M${x0 + o.x},${y0 + o.y} h${o.w} v${o.h} h${-o.w} Z`);
        break;
      case 'target': {
        const r = Math.max(w, h) / 34;
        extra.push(`<circle cx="${r1(x0 + o.x)}" cy="${r1(y0 + o.y)}" r="${r1(r)}" class="ovl-shadow"/><circle cx="${r1(x0 + o.x)}" cy="${r1(y0 + o.y)}" r="${r1(r)}" class="ovl"/><circle cx="${r1(x0 + o.x)}" cy="${r1(y0 + o.y)}" r="${r1(r / 4)}" fill="${ACC}"/>`);
        break;
      }
      case 'mark': {
        const r = Math.max(w, h) / 50;
        extra.push(`<circle cx="${r1(x0 + o.x)}" cy="${r1(y0 + o.y)}" r="${r1(r * 1.6)}" fill="none" stroke="#000" stroke-opacity=".35" stroke-width="3.5" vector-effect="non-scaling-stroke" stroke-dasharray="3 3"/><circle cx="${r1(x0 + o.x)}" cy="${r1(y0 + o.y)}" r="${r1(r * 1.6)}" fill="none" stroke="#fff" stroke-width="1.6" vector-effect="non-scaling-stroke" stroke-dasharray="3 3"/>`);
        break;
      }
    }
  }
  const d = L.join(' ');
  const dr = Math.max(w, h) / 110;
  return (d ? `<path d="${d}" class="ovl-shadow"/><path d="${d}" class="ovl"/>` : '') +
    dots.map(([x, y]) => `<circle cx="${r1(x0 + x)}" cy="${r1(y0 + y)}" r="${r1(dr)}" fill="${ACC}" stroke="#000" stroke-opacity=".35" stroke-width="1" vector-effect="non-scaling-stroke"/>`).join('') +
    extra.join('');
}

/* ---------- digital camera diagrams ---------- */
const TXT = (x, y, str, o = {}) => `<text x="${r1(x)}" y="${r1(y)}" fill="${o.c || '#eeece6'}" font-size="${o.s || 11}" font-weight="${o.w || 500}" text-anchor="${o.a || 'middle'}" font-family="-apple-system, system-ui, sans-serif">${str}</text>`;
const PANEL = '<rect x="-400" y="-400" width="1100" height="1100" fill="#2a2e37"/>';

DRAW.apertures = () => {
  let s = PANEL;
  [1.8, 5.6, 16].forEach((f, i) => {
    const cx = 60 + i * 90, cy = 82, R = 36, ro = R * .9 * (1.8 / f);
    s += `<circle cx="${cx}" cy="${cy}" r="${R + 7}" fill="#15171c"/><circle cx="${cx}" cy="${cy}" r="${R}" fill="#0c0d10" stroke="#3d424c"/>`;
    const pts = [];
    for (let k = 0; k < 7; k++) { const a = k * 2 * Math.PI / 7 - Math.PI / 2; pts.push([cx + Math.cos(a) * ro, cy + Math.sin(a) * ro]); }
    s += `<path d="M${pts.map((p) => p.map(r1).join(',')).join(' L')} Z" fill="#efe7d2"/>`;
    pts.forEach((p, k) => {
      const a = k * 2 * Math.PI / 7 - Math.PI / 2 + 1.1;
      s += `<line x1="${r1(p[0])}" y1="${r1(p[1])}" x2="${r1(cx + Math.cos(a) * R)}" y2="${r1(cy + Math.sin(a) * R)}" stroke="#2d313a" stroke-width="1"/>`;
    });
    s += TXT(cx, 144, `f/${f}`, { s: 15, w: 700 });
  });
  s += `<line x1="30" y1="166" x2="270" y2="166" stroke="${ACC}" stroke-width="1.2"/><path d="M30,166 l7,-4 v8 Z M270,166 l-7,-4 v8 Z" fill="${ACC}"/>`;
  s += TXT(30, 183, 'More light,', { a: 'start', s: 10, c: '#a6a9b0' }) + TXT(30, 195, 'softer background', { a: 'start', s: 10, c: '#a6a9b0' }) +
    TXT(270, 183, 'Less light,', { a: 'end', s: 10, c: '#a6a9b0' }) + TXT(270, 195, 'more in focus', { a: 'end', s: 10, c: '#a6a9b0' });
  return s;
};
DRAW.tri3 = () => {
  const P = [[150, 40], [58, 158], [242, 158]];
  let s = PANEL + `<path d="M${P.map((p) => p.join(',')).join(' L')} Z" fill="${ACC}" fill-opacity=".06" stroke="${ACC}" stroke-width="1.4"/>`;
  const lab = [['Aperture', 'depth of field', 0, -36], ['Shutter', 'motion blur', -6, 40], ['ISO', 'noise', 6, 40]];
  P.forEach(([x, y], i) => {
    s += `<circle cx="${x}" cy="${y}" r="24" fill="#3a404b" stroke="${ACC}" stroke-width="1.4"/>` + TXT(x, y + 4, lab[i][0], { s: 10.5, w: 700 });
    s += TXT(x + lab[i][2], y + lab[i][3] + (i === 0 ? 8 : 0), lab[i][1], { s: 10.5, c: '#a6a9b0' });
  });
  s += TXT(150, 124, 'Exposure', { s: 14, w: 700, c: ACC });
  return s;
};
DRAW.dial = () => {
  let s = PANEL + `<circle cx="150" cy="104" r="80" fill="#1b1e25" stroke="#474e5b" stroke-width="2"/>`;
  for (let k = 0; k < 72; k++) { const a = k * 5 * Math.PI / 180; s += `<line x1="${r1(150 + Math.cos(a) * 76)}" y1="${r1(104 + Math.sin(a) * 76)}" x2="${r1(150 + Math.cos(a) * 80)}" y2="${r1(104 + Math.sin(a) * 80)}" stroke="#474e5b"/>`; }
  const modes = [['AUTO', -162], ['P', -126], ['A', -90], ['S', -54], ['M', -18], ['C', 18]];
  for (const [m, deg] of modes) {
    const a = deg * Math.PI / 180, x = 150 + Math.cos(a) * 56, y = 104 + Math.sin(a) * 56 + 5;
    s += TXT(x, y, m, { s: m === 'AUTO' ? 10 : 17, w: 700, c: m === 'A' ? ACC : '#eeece6' });
  }
  s += `<path d="M150,16 l-7,-10 h14 Z" fill="${ACC}"/><circle cx="150" cy="104" r="22" fill="#2a2e37"/>`;
  return s;
};
DRAW.histo = (e) => {
  const X0 = 22, Y0 = 26, W = 256, H = 126;
  let s = PANEL + `<rect x="${X0}" y="${Y0}" width="${W}" height="${H}" fill="#1b1e25" stroke="#474e5b"/>`;
  for (let k = 1; k < 4; k++) s += `<line x1="${X0 + W * k / 4}" y1="${Y0}" x2="${X0 + W * k / 4}" y2="${Y0 + H}" stroke="#fff" stroke-opacity=".06"/>`;
  const g = (x, m, w) => Math.exp(-(((x - m) / w) ** 2));
  const f = {
    good: (x) => .85 * g(x, .48, .2) + .35 * g(x, .2, .07) + .25 * g(x, .78, .06),
    dark: (x) => .95 * g(x, .08, .09) + .3 * g(x, .3, .1) + (x < .02 ? .9 : 0),
    bright: (x) => .7 * g(x, .82, .1) + .3 * g(x, .55, .12) + (x > .98 ? 1 : 0),
  }[e.k];
  let d = `M${X0},${Y0 + H}`;
  for (let i = 0; i <= 100; i++) { const x = i / 100; d += ` L${r1(X0 + x * W)},${r1(Y0 + H - Math.min(1, f(x)) * (H - 6))}`; }
  s += `<path d="${d} L${X0 + W},${Y0 + H} Z" fill="#dcd8cc" opacity=".85"/>`;
  if (e.k === 'bright') s += `<rect x="${X0 + W - 5}" y="${Y0}" width="5" height="${H}" fill="#ff8f7f"/>`;
  if (e.k === 'dark') s += `<rect x="${X0}" y="${Y0}" width="5" height="${H}" fill="#ff8f7f"/>`;
  s += TXT(X0, Y0 + H + 18, 'Shadows', { a: 'start', s: 10.5, c: '#a6a9b0' }) + TXT(X0 + W / 2, Y0 + H + 18, 'Midtones', { s: 10.5, c: '#a6a9b0' }) + TXT(X0 + W, Y0 + H + 18, 'Highlights', { a: 'end', s: 10.5, c: '#a6a9b0' });
  return s;
};
DRAW.fov = () => {
  let s = PANEL;
  const cx = 150, cy = 182;
  const L = [[16, 96.7, 62], [35, 54.4, 96], [85, 23.9, 130], [200, 10.3, 164]];
  L.forEach(([mm, deg, r], i) => {
    const h = deg / 2 * Math.PI / 180;
    const x1 = cx - Math.sin(h) * r, y1 = cy - Math.cos(h) * r, x2 = cx + Math.sin(h) * r;
    s += `<path d="M${cx},${cy} L${r1(x1)},${r1(y1)} A${r},${r} 0 0 1 ${r1(x2)},${r1(y1)} Z" fill="${ACC}" fill-opacity="${.05 + i * .03}" stroke="${ACC}" stroke-opacity=".7"/>`;
    s += TXT(x2 + 5, y1 + 4, `${mm} mm`, { a: 'start', s: 10.5, w: 600 });
  });
  return s + camIcon(cx, cy + 4, -90);
};
DRAW.sensor = () => {
  const box = (w, h, col, label) => {
    const x = 150 - w / 2, y = 100 - h / 2;
    return `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" fill="none" stroke="#000" stroke-opacity=".35" stroke-width="3"/><rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" fill="none" stroke="${col}" stroke-width="1.5"/>` +
      `<rect x="${r1(x + 1)}" y="${r1(y + 1)}" width="${label.length * 5.6 + 8}" height="15" fill="#000" opacity=".45"/>` + TXT(x + 5, y + 12, label, { a: 'start', s: 9.5, w: 600, c: col });
  };
  return box(276, 184, '#eeece6', 'Full frame') + box(184, 123, ACC, 'APS-C, 1.5×') + box(138, 104, '#9fd3ff', 'Micro Four Thirds, 2×');
};
DRAW.kelvin = () => {
  const x0 = 20, w = 260, K0 = 1800, K1 = 10000, xk = (k) => x0 + (k - K0) / (K1 - K0) * w;
  const id = 'kv' + (++UID);
  let s = PANEL + `<defs><linearGradient id="${id}"><stop offset="0" stop-color="#ff7d1f"/><stop offset=".17" stop-color="#ffb066"/><stop offset=".45" stop-color="#fff3e2"/><stop offset=".7" stop-color="#d6e4ff"/><stop offset="1" stop-color="#9dbdff"/></linearGradient></defs>`;
  s += `<rect x="${x0}" y="84" width="${w}" height="28" rx="4" fill="url(#${id})"/>`;
  const marks = [[1900, 'Candle', 1], [3200, 'Household bulb', 0], [5500, 'Daylight', 1], [6500, 'Overcast', 0], [8000, 'Open shade', 1]];
  for (const [k, lab, up] of marks) {
    const x = xk(k);
    s += `<line x1="${r1(x)}" y1="${up ? 70 : 112}" x2="${r1(x)}" y2="${up ? 84 : 126}" stroke="#eeece6" stroke-width="1"/>`;
    s += TXT(x, up ? 52 : 140, lab, { s: 10, w: 600 }) + TXT(x, up ? 64 : 152, `${k} K`, { s: 9.5, c: '#a6a9b0' });
  }
  s += TXT(x0, 182, 'Warmer light', { a: 'start', s: 10, c: '#ffb066' }) + TXT(x0 + w, 182, 'Cooler light', { a: 'end', s: 10, c: '#9dbdff' });
  return s;
};
DRAW.cyclist = (e) => {
  const s = e.s, col = e.c || '#20252b';
  return `<g transform="translate(${r1(e.x)},${r1(e.y)}) scale(${s})" stroke="${col}" stroke-width=".045" stroke-linecap="round" stroke-linejoin="round" fill="none">
    <circle cx="-.4" cy="-.23" r=".23"/><circle cx=".4" cy="-.23" r=".23"/>
    <path d="M-.4,-.23 L-.02,-.25 L.3,-.58 L-.12,-.58 Z M-.12,-.58 L-.02,-.25 M-.4,-.23 L-.16,-.62 M.3,-.58 L.4,-.23 M-.2,-.64 h.12 M.27,-.66 l.08,-.04"/>
    <path d="M-.14,-.66 L.12,-.94 L.3,-.64 M-.14,-.66 L.1,-.45 L-.02,-.25" stroke-width=".07"/>
    <circle cx=".2" cy="-1.04" r=".09" fill="${col}" stroke="none"/></g>`;
};

/* exposure simulator picture: aperture blurs the background, shutter blurs the cyclist, ISO adds grain */
function expoParams(st, err) {
  const bg = Math.max(0, 9 / st.N - .4);
  const mx = Math.min(13, st.t * 650);
  return { bg, mx: mx + bg * .45, my: bg * .45, noise: Math.max(0, Math.log2(st.iso / 100)) / 7 * .7, slope: Math.min(4, Math.max(.08, Math.pow(2, err * .55))) };
}
function expoSVG(st, err = 0) {
  const id = 'ex' + (++UID), p = expoParams(st, err);
  const c = { id, w: 300, h: 200, pal: PAL.day, defs: [], n: 0 };
  const trees = [[18, 40], [52, 30], [84, 44], [130, 34], [168, 46], [205, 32], [250, 42], [286, 36]].map(([x, h], i) => ({ t: i % 3 === 1 ? 'tree' : 'tree', k: i % 3 === 1 ? 'pine' : undefined, x, y: 132, h, c: i % 2 ? '#3d5845' : '#456450' }));
  const bg = drawEls([{ t: 'sky', pal: 'day' }, { t: 'hills', y: 116, amp: 5, c: '#8aa0b2' }, ...trees, { t: 'ground', y: 130, c: '#5a7a58' }, { t: 'poly', pts: [[-10, 150], [310, 145], [310, 170], [-10, 176]], c: '#c4b79b' }], c);
  const cyc = DRAW.cyclist({ x: 112, y: 168, s: 40 });
  const fig = DRAW.figure({ x: 232, y: 196, s: .47, shirt: '#b5564a' });
  const defs = `<filter id="${id}-b" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="${p.bg.toFixed(2)}"/></filter>` +
    `<filter id="${id}-m" x="-70%" y="-20%" width="240%" height="140%"><feGaussianBlur stdDeviation="${p.mx.toFixed(2)} ${p.my.toFixed(2)}"/></filter>` +
    `<filter id="${id}-x" color-interpolation-filters="sRGB"><feComponentTransfer><feFuncR type="linear" slope="${p.slope.toFixed(3)}"/><feFuncG type="linear" slope="${p.slope.toFixed(3)}"/><feFuncB type="linear" slope="${p.slope.toFixed(3)}"/></feComponentTransfer></filter>` +
    `<filter id="${id}-n" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="7"/><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncA type="linear" slope="0" intercept="1"/></feComponentTransfer></filter>`;
  return `<svg class="scene expo-svg" data-ex="${id}" viewBox="0 0 300 200" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Exposure preview"><defs>${c.defs.join('')}${defs}</defs>` +
    `<g filter="url(#${id}-x)"><g filter="url(#${id}-b)">${bg}</g><g filter="url(#${id}-m)">${cyc}</g>${fig}</g>` +
    `<rect class="ex-noise" x="0" y="0" width="300" height="200" filter="url(#${id}-n)" opacity="${p.noise.toFixed(3)}" style="mix-blend-mode:overlay"/></svg>`;
}
function expoApply(svg, st, err) {
  const id = svg.dataset.ex, p = expoParams(st, err);
  svg.querySelector(`#${id}-b feGaussianBlur`).setAttribute('stdDeviation', p.bg.toFixed(2));
  svg.querySelector(`#${id}-m feGaussianBlur`).setAttribute('stdDeviation', `${p.mx.toFixed(2)} ${p.my.toFixed(2)}`);
  svg.querySelectorAll(`#${id}-x feComponentTransfer > *`).forEach((n) => n.setAttribute('slope', p.slope.toFixed(3)));
  svg.querySelector('.ex-noise').setAttribute('opacity', p.noise.toFixed(3));
}

/* ---------- more composition pieces ---------- */
DRAW.path = (e, c) => `<path d="${e.d}" fill="${e.c || c.pal.near}"${e.o != null ? ` opacity="${e.o}"` : ''}/>`;
DRAW.rect = (e) => `<rect x="${e.x}" y="${e.y}" width="${e.w}" height="${e.h}" rx="${e.rx || 0}" fill="${e.c}"${e.o != null ? ` opacity="${e.o}"` : ''}/>`;
DRAW.skyline = (e, c) => {
  let seed = e.seed || 11, s = '';
  const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  for (let x = -20; x < 320;) {
    const w = 18 + rnd() * 26, h = 30 + rnd() * 70;
    s += `<rect x="${r1(x)}" y="${r1(e.y - h)}" width="${r1(w)}" height="${r1(h + 2)}" fill="${e.c || c.pal.sil}"/>`;
    for (let wy = e.y - h + 6; wy < e.y - 6; wy += 9) {
      for (let wx = x + 4; wx < x + w - 5; wx += 7) if (rnd() < .22) s += `<rect x="${r1(wx)}" y="${r1(wy)}" width="3" height="4" fill="#f6cf86" opacity=".85"/>`;
    }
    x += w + 1;
  }
  return s;
};
DRAW.blurfg = (e, c) => {
  const id = c.id + 'bl' + (c.n++);
  c.defs.push(`<filter id="${id}" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="5"/></filter>`);
  const col = e.c || '#1f3326';
  const leaves = [[-6, 40, 40, 18, 30], [10, 90, 46, 16, -20], [-4, 150, 44, 20, 40], [20, 190, 50, 18, -10], [292, 10, 44, 16, -35], [270, -6, 40, 15, 10], [306, 60, 40, 16, 60]];
  return `<g filter="url(#${id})" fill="${col}">${leaves.map(([x, y, rx, ry, a]) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" transform="rotate(${a} ${x} ${y})"/>`).join('')}</g>`;
};
DRAW.facade = (e) => {
  const B = e.k === 'keystone' ? [[62, 196], [238, 196], [200, 14], [100, 14]] : [[88, 196], [212, 196], [212, 14], [88, 14]];
  const at = (u, v) => { // v=0 bottom, v=1 top
    const bx = B[0][0] + (B[1][0] - B[0][0]) * u, by = B[0][1];
    const tx = B[3][0] + (B[2][0] - B[3][0]) * u, ty = B[3][1];
    return [bx + (tx - bx) * v, by + (ty - by) * v];
  };
  let s = `<path d="M${B.map((p) => p.join(',')).join(' L')} Z" fill="#c9b9a3"/>`;
  const cols = 4, rows = 7;
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    const u0 = (i + .25) / cols, u1 = (i + .75) / cols, v0 = (j + .2) / rows, v1 = (j + .7) / rows;
    const q = [at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)];
    s += `<path d="M${q.map((p) => p.map(r1).join(',')).join(' L')} Z" fill="#3d4a5c"/>`;
  }
  const d0 = at(.4, 0), d1 = at(.6, 0), d2 = at(.6, .1), d3 = at(.4, .1);
  return s + `<path d="M${[d0, d1, d2, d3].map((p) => p.map(r1).join(',')).join(' L')} Z" fill="#5a3d2e"/>`;
};
