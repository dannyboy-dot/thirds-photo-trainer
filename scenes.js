'use strict';
/* Tiny illustration kit. Every picture in the app is drawn here as an SVG string,
   so the whole thing works offline with no image files. Base canvas is 300×200. */

const PHI = (1 + Math.sqrt(5)) / 2;
const ACC = '#ffd23f';

const PAL = {
  dusk: { top: '#1f2a45', mid: '#6f6888', low: '#eeb08a', far: '#5d5675', mid2: '#3b3a52', near: '#1c1d26', sil: '#121318', water: '#46516e', haze: '#b48f9c', lit: '#f2b98a', tree: '#15161c' },
  day:  { top: '#3f6b9d', mid: '#8fb3cf', low: '#e4ecef', far: '#7a8ea3', mid2: '#4f6470', near: '#3d5a3a', sil: '#1d2a30', water: '#5b7a95', haze: '#c9d7e2', lit: '#efe3a8', tree: '#2e4a30' },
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

const DIAGRAMS = new Set(['apertures', 'tri3', 'dial', 'histo', 'fov', 'sensor', 'kelvin', 'angle', 'light', 'zones', 'hues']);
/* the photographic finish: lens vignette plus film grain, on every picture that isn't a diagram */
function finish(vb, opts) {
  const id = 'fin' + (++UID), gs = r1(vb[2] / 300 * 70);
  const [x, y, w, h] = vb.map((v, i) => (i < 2 ? v - 2 : v + 4));
  return `<defs><radialGradient id="${id}v" cx=".5" cy=".5" r=".72"><stop offset=".5" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="${opts.vig ?? .42}"/></radialGradient><pattern id="${id}g" patternUnits="userSpaceOnUse" width="${gs}" height="${gs}"><image href="grain.png" width="${gs}" height="${gs}" preserveAspectRatio="none"/></pattern></defs><g pointer-events="none"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${id}v)"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${id}g)" opacity="${opts.grain ?? .9}"/></g>`;
}
/* scene(els, { vb:[x,y,w,h], pal:'dusk'|'day', ov: overlay spec, rot: degrees, cls }) */
function scene(els, opts = {}) {
  const w = 300, h = 200;
  const vb = opts.vb || [0, 0, w, h];
  const c = { id: 'sc' + (++UID), w, h, pal: PAL[opts.pal || 'dusk'], defs: [], n: 0 };
  const findSun = (list) => { for (const e of list || []) { if (!e) continue; if (e.t === 'sun') return e; if (e.els) { const f = findSun(e.els); if (f) return f; } } return null; };
  c.sun = findSun(els);
  if (opts.light) c.light = opts.light;
  let body = drawEls(els, c);
  if (opts.tint || opts.bright) {
    const fid = c.id + 'fx', [r, g, b] = opts.tint || [1, 1, 1], k = opts.bright || 1;
    c.defs.push(`<filter id="${fid}" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="${r * k} 0 0 0 0 0 ${g * k} 0 0 0 0 0 ${b * k} 0 0 0 0 0 1 0"/></filter>`);
    body = `<g filter="url(#${fid})">${body}</g>`;
  }
  if (opts.gray || opts.sepia || opts.contrast || opts.sat != null) {
    const fid = c.id + 'gx'; let f = '';
    if (opts.gray || opts.sepia) f += '<feColorMatrix type="saturate" values="0"/>';
    else if (opts.sat != null) f += `<feColorMatrix type="saturate" values="${opts.sat}"/>`;
    if (opts.sepia) f += '<feColorMatrix type="matrix" values="1.08 0 0 0 .03 0 .97 0 0 .01 0 0 .78 0 0 0 0 0 1 0"/>';
    if (opts.contrast) { const k = opts.contrast, b = r1((1 - k) / 2 * 100) / 100; f += `<feComponentTransfer>${['R', 'G', 'B'].map((ch) => `<feFunc${ch} type="linear" slope="${k}" intercept="${b}"/>`).join('')}</feComponentTransfer>`; }
    c.defs.push(`<filter id="${fid}" color-interpolation-filters="sRGB">${f}</filter>`);
    body = `<g filter="url(#${fid})">${body}</g>`;
  }
  if (opts.soft) body = `<g filter="${BLUR(c, opts.soft)}">${body}</g>`;
  if (opts.rot) {
    body = `<g transform="rotate(${r1(opts.rot)} 150 100) translate(150 100) scale(1.38) translate(-150 -100)">${body}</g>`;
  }
  const ov = opts.ov ? `<g class="ov">${overlay(opts.ov, vb[2], vb[3], vb[0], vb[1])}</g>` : '';
  const extra = opts.extra || '';
  const flat = opts.flat || els.some((e) => e && DIAGRAMS.has(e.t));
  return `<svg class="scene ${opts.cls || ''}" viewBox="${vb.join(' ')}" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="${opts.par || 'xMidYMid meet'}" role="img" aria-label="${opts.label || 'Illustration'}"><defs>${c.defs.join('')}</defs>${body}${flat ? '' : finish(vb, opts)}${ov}${extra}</svg>`;
}

/* ---------- painting helpers ---------- */
const hexRGB = (h) => { h = String(h).replace('#', ''); if (h.length === 3) h = h.split('').map((x) => x + x).join(''); return [0, 2, 4].map((i) => parseInt(h.substr(i, 2), 16) || 0); };
const rgbHex = (a) => '#' + a.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
const mix = (a, b, t) => { if (!/^#/.test(a) || !/^#/.test(b)) return a; const A = hexRGB(a), B = hexRGB(b); return rgbHex(A.map((v, i) => v + (B[i] - v) * t)); };
const shade = (a, k) => (k < 0 ? mix(a, '#000000', -k) : mix(a, '#ffffff', k));
function srng(seed) { let s = (Math.abs(Math.floor(seed * 9973)) % 2147483646) + 1; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
const mkctx = (pal = 'dusk') => ({ id: 'cx' + (++UID), w: 300, h: 200, pal: PAL[pal], defs: [], n: 0 });
const stopsXML = (stops) => stops.map(([o, col, op]) => `<stop offset="${o}" stop-color="${col}"${op != null ? ` stop-opacity="${op}"` : ''}/>`).join('');
function lg(c, stops, x1 = 0, y1 = 0, x2 = 0, y2 = 1, user = false) {
  const id = c.id + 'l' + (c.n++);
  c.defs.push(`<linearGradient id="${id}" x1="${r1(x1)}" y1="${r1(y1)}" x2="${r1(x2)}" y2="${r1(y2)}"${user ? ' gradientUnits="userSpaceOnUse"' : ''}>${stopsXML(stops)}</linearGradient>`);
  return `url(#${id})`;
}
function rg(c, stops, cx = .5, cy = .5, r = .5, user = false) {
  const id = c.id + 'r' + (c.n++);
  c.defs.push(`<radialGradient id="${id}" cx="${r1(cx * 100) / 100}" cy="${r1(cy * 100) / 100}" r="${r1(r * 100) / 100}"${user ? ' gradientUnits="userSpaceOnUse"' : ''}>${stopsXML(stops)}</radialGradient>`);
  return `url(#${id})`;
}
function filt(c, key, body, region = 'x="-25%" y="-25%" width="150%" height="150%"') {
  c.f = c.f || {};
  if (!c.f[key]) { const id = c.id + 'f' + key; c.defs.push(`<filter id="${id}" ${region} color-interpolation-filters="sRGB">${body}</filter>`); c.f[key] = `url(#${id})`; }
  return c.f[key];
}
const BLUR = (c, sd) => filt(c, 'b' + Math.round(sd * 10), `<feGaussianBlur stdDeviation="${r1(sd)}"/>`, 'x="-60%" y="-60%" width="220%" height="220%"');
const ROUGH = (c, sc, fr = .08) => filt(c, 'r' + Math.round(sc * 10) + '_' + Math.round(fr * 1000), `<feTurbulence type="fractalNoise" baseFrequency="${fr}" numOctaves="2" seed="4" result="t"/><feDisplacementMap in="SourceGraphic" in2="t" scale="${r1(sc)}" xChannelSelector="R" yChannelSelector="G"/>`);
const RIPPLE = (c, sc = 6) => filt(c, 'w' + sc, `<feTurbulence type="fractalNoise" baseFrequency=".004 .22" numOctaves="2" seed="9" result="t"/><feDisplacementMap in="SourceGraphic" in2="t" scale="${sc}" xChannelSelector="R" yChannelSelector="G"/>`);
/* which side the light comes from for a thing at x: 1 = from the right, -1 = from the left */
const lightDir = (c, x) => (c.sun ? (c.sun.x >= x ? 1 : -1) : (c.light || -1));
const shadowEl = (c, x, y, rx, ry, op = .3) => `<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${r1(rx)}" ry="${r1(Math.max(.4, ry))}" fill="#000" opacity="${op}" filter="${BLUR(c, Math.max(.5, ry * .8))}"/>`;
const P = (pts) => 'M' + pts.map((p) => p.map(r1).join(',')).join(' L');

/* ---------- landscape pieces ---------- */
DRAW.sky = (e, c) => {
  const p = e.pal ? PAL[e.pal] : c.pal;
  const top = e.top || p.top, mid = e.mid || p.mid, low = e.low || p.low;
  const y0 = e.y0 ?? 0, y1 = e.y1 ?? c.h;
  const g = lg(c, [[0, top], [.42, mix(top, mid, .55)], [.74, mid], [.93, mix(mid, low, .75)], [1, low]], 0, y0, 0, y1, true);
  let s = `<rect x="-400" y="-600" width="1100" height="${600 + y0}" fill="${top}"/><rect x="-400" y="${y0}" width="1100" height="${y1 - y0 + 400}" fill="${g}"/>`;
  const gx = e.gx ?? (c.sun ? c.sun.x : 150);
  s += `<ellipse cx="${r1(gx)}" cy="${y1}" rx="300" ry="${r1((y1 - y0) * .5)}" fill="${rg(c, [[0, shade(low, .25), .55], [1, low, 0]])}"/>`;
  return s;
};
DRAW.bg = (e) => `<rect x="-400" y="-400" width="1100" height="1100" fill="${e.c}"/>`;
DRAW.sun = (e, c) => {
  const halo = rg(c, [[0, '#fff1d0', .5], [.2, '#ffd9a0', .22], [1, '#ffcf91', 0]]);
  const core = rg(c, [[0, '#fffdf4'], [.65, '#fff1cc'], [1, e.c || '#ffd98e']]);
  return `<circle cx="${r1(e.x)}" cy="${r1(e.y)}" r="${r1(e.r * 7)}" fill="${halo}"/><circle cx="${r1(e.x)}" cy="${r1(e.y)}" r="${r1(e.r * 1.8)}" fill="${rg(c, [[0, '#fff8e6', .75], [1, '#ffe0a8', 0]])}"/><circle cx="${r1(e.x)}" cy="${r1(e.y)}" r="${e.r}" fill="${core}"/>`;
};
DRAW.moon = (e, c) => {
  const R = srng(e.x + e.y);
  let s = `<circle cx="${r1(e.x)}" cy="${r1(e.y)}" r="${r1(e.r * 4)}" fill="${rg(c, [[0, '#dfe6f2', .28], [1, '#dfe6f2', 0]])}"/>`;
  s += `<circle cx="${r1(e.x)}" cy="${r1(e.y)}" r="${e.r}" fill="${rg(c, [[0, '#fbf8ee'], [.75, '#ece6d6'], [1, '#cfc8b8']], .42, .4, .62)}"/>`;
  for (let k = 0; k < 7; k++) { const a = R() * 6.28, d = R() * e.r * .7; s += `<circle cx="${r1(e.x + Math.cos(a) * d)}" cy="${r1(e.y + Math.sin(a) * d)}" r="${r1(e.r * (.06 + R() * .14))}" fill="#8a8476" opacity=".16"/>`; }
  return s;
};
DRAW.hills = (e, c) => {
  const amp = e.amp ?? 8, f = e.f ?? .02, ph = e.ph ?? 0, base = e.c || c.pal.far;
  const X0 = e.wide ? -400 : -40, X1 = e.wide ? 700 : 340, YB = c.h + (e.wide ? 400 : 40);
  let d = `M${X0},${YB} L${X0},${e.y}`;
  const crest = [];
  for (let x = X0; x <= X1; x += 6) {
    const y = e.y + amp * Math.sin(x * f + ph) + amp * .45 * Math.sin(x * f * 2.3 + ph * 1.7);
    d += ` L${x},${r1(y)}`; if (x > -20 && x < 320) crest.push([x, y]);
  }
  const fill = lg(c, [[0, mix(base, c.pal.haze, .28)], [.5, base], [1, shade(base, -.25)]], 0, e.y - amp * 1.6, 0, e.y + 80, true);
  let s = `<path d="${d} L${X1},${YB} Z" fill="${fill}"/>`;
  if (e.forest) {
    const R = srng(e.y + amp), col = shade(base, -.12);
    s += crest.map(([x, y]) => `<ellipse cx="${r1(x + R() * 4)}" cy="${r1(y + 1)}" rx="${r1(2.5 + R() * 2.5)}" ry="${r1(2 + R() * 3.5)}" fill="${col}"/>`).join('');
  }
  return `<rect x="-400" y="${r1(e.y + amp * 2)}" width="1100" height="${c.h + 400}" fill="${shade(base, -.25)}"/><g filter="${ROUGH(c, 1.6, .05)}">${s}</g>`;
};
DRAW.ground = (e, c) => {
  const base = e.c || c.pal.near, H = c.h + 400 - e.y;
  const fill = lg(c, [[0, mix(base, c.pal.haze, .22)], [.35, base], [1, shade(base, -.3)]], 0, e.y, 0, e.y + 120, true);
  let s = `<rect x="-400" y="${r1(e.y)}" width="1100" height="${r1(H)}" fill="${fill}"/>`;
  if (e.rows !== false) {
    for (let i = 1; i < 11; i++) {
      const yy = e.y + (c.h + 30 - e.y) * Math.pow(i / 10, 2.1);
      s += `<rect x="-400" y="${r1(yy)}" width="1100" height="${r1(.3 + i * .14)}" fill="${shade(base, .14)}" opacity=".16"/>`;
    }
  }
  s += `<rect x="-400" y="${r1(e.y - 1)}" width="1100" height="3" fill="${c.pal.haze}" opacity=".22" filter="${BLUR(c, 1.2)}"/>`;
  return s;
};
DRAW.poly = (e, c) => {
  const col = e.c || c.pal.near;
  if (e.flat) return `<path d="${P(e.pts)} Z" fill="${col}"/>`;
  const ys = e.pts.map((p) => p[1]), y0 = Math.min(...ys), y1 = Math.max(...ys);
  return `<path d="${P(e.pts)} Z" fill="${lg(c, [[0, mix(col, c.pal.haze, .1)], [1, shade(col, -.2)]], 0, y0, 0, y1 + 1, true)}"/>`;
};
DRAW.mountains = (e, c) => {
  const base = e.c || c.pal.far, P0 = e.pts;
  // break each straight edge into a jagged ridge (midpoint displacement)
  const R = srng(P0.reduce((a, p) => a + p[0] * 3 + p[1] * 7, 0));
  let pts = P0.map((p) => [...p]);
  for (let lv = 0; lv < 4; lv++) {
    const nx = [pts[0]];
    for (let k = 1; k < pts.length; k++) {
      const [ax, ay] = pts[k - 1], [bx, by] = pts[k], len = Math.hypot(bx - ax, by - ay);
      nx.push([(ax + bx) / 2, (ay + by) / 2 + (R() - .5) * len * .16], pts[k]);
    }
    pts = nx;
  }
  const ys = P0.map((p) => p[1]), top = Math.min(...ys), foot = Math.min(e.y, c.h + 40);
  const mist = e.mist ?? .3;
  const fill = lg(c, [[0, mix(base, c.pal.haze, .1)], [.35, base], [1, mix(base, c.pal.haze, mist)]], 0, top, 0, Math.min(foot, top + 90), true);
  let s = `<path d="M-40,${foot} L${pts.map((p) => p.map(r1).join(',')).join(' L')} L340,${foot} L340,${c.h + 40} L-40,${c.h + 40} Z" fill="${fill}"/>`;
  const L = lightDir(c, 150);
  let sh = '';
  for (let i = 1; i < P0.length - 1; i++) {
    const [px, py] = P0[i];
    if (py > P0[i - 1][1] || py > P0[i + 1][1]) continue;
    const rise = Math.min(P0[i - 1][1], P0[i + 1][1]) - py;
    const nb = L > 0 ? P0[i - 1] : P0[i + 1];
    if (rise > 28) sh += `<path d="M${r1(px)},${r1(py)} L${r1(nb[0])},${r1(nb[1])} L${r1(px + (nb[0] - px) * .25)},${r1(Math.max(nb[1], py + 50))} Z" fill="${shade(base, -.35)}"/>`;
    if (e.snow) s += `<path d="M${r1(px)},${r1(py)} L${r1(px + (P0[i - 1][0] - px) * .18)},${r1(py + (P0[i - 1][1] - py) * .18 + 2)} L${r1(px - 2)},${r1(py + 6)} L${r1(px + 3)},${r1(py + 4)} L${r1(px + (P0[i + 1][0] - px) * .18)},${r1(py + (P0[i + 1][1] - py) * .18 + 2)} Z" fill="#f2f4f6" opacity=".85"/>`;
  }
  if (sh) s += `<g filter="${BLUR(c, 3)}" opacity=".35">${sh}</g>`;
  return `<g filter="${ROUGH(c, 1.4, .06)}">${s}</g>`;
};
DRAW.tree = (e, c) => {
  const { x, y, h } = e, base = e.c || c.pal.tree || c.pal.sil;
  const R = srng(x * 7 + y * 3 + h), L = lightDir(c, x);
  const lit = mix(base, c.pal.lit || '#e9d9a6', (e.k === 'pine' ? .2 : .3) * (c.pal === PAL.dusk ? .55 : 1)), dark = shade(base, -.38);
  let s = e.shadow === false ? '' : shadowEl(c, x - L * h * .06, y, h * .3, h * .04, .28);
  if (e.k === 'pine') {
    s += `<rect x="${r1(x - h * .03)}" y="${r1(y - h * .2)}" width="${r1(h * .06)}" height="${r1(h * .2)}" fill="${dark}"/>`;
    let g = '';
    const n = 7;
    for (let i = 0; i < n; i++) {
      const u = i / n, by = y - h * (.12 + u * .8), w = h * .36 * Math.pow(1 - u, .85) + h * .05, ty = by - h * .26;
      let d = `M${r1(x)},${r1(ty)} L${r1(x + w)},${r1(by)}`;
      for (let k = 1; k < 7; k++) { const xx = x + w - (2 * w * k) / 7; d += ` L${r1(xx + w * .07)},${r1(by - h * .025 * R())} L${r1(xx)},${r1(by + h * .02)}`; }
      d += ` L${r1(x - w)},${r1(by)} Z`;
      g += `<path d="${d}" fill="${i % 2 ? base : shade(base, -.08)}"/>`;
      g += `<path d="M${r1(x)},${r1(ty)} L${r1(x + L * w * .9)},${r1(by - h * .01)} L${r1(x + L * w * .15)},${r1(by)} Z" fill="${lit}" opacity=".55"/>`;
    }
    return s + `<g filter="${ROUGH(c, Math.max(.8, h * .035), .35)}">${g}</g>`;
  }
  const tw = h * .045;
  s += `<path d="M${r1(x - tw)},${r1(y)} Q${r1(x - tw * .5)},${r1(y - h * .3)} ${r1(x - tw * .4)},${r1(y - h * .55)} L${r1(x - h * .16)},${r1(y - h * .72)} L${r1(x - tw * .1)},${r1(y - h * .6)} L${r1(x + h * .15)},${r1(y - h * .74)} L${r1(x + tw * .4)},${r1(y - h * .55)} Q${r1(x + tw * .5)},${r1(y - h * .3)} ${r1(x + tw)},${r1(y)} Z" fill="${lg(c, L > 0 ? [[0, dark], [1, mix(dark, lit, .5)]] : [[0, mix(dark, lit, .5)], [1, dark]], 0, 0, 1, 0)}"/>`;
  const cx = x, cy = y - h * .66, rx = h * .36, ry = h * .3, cl = [];
  for (let k = 0; k < 22; k++) { const a = R() * 6.283, d = Math.sqrt(R()); cl.push([cx + Math.cos(a) * d * rx * .78, cy + Math.sin(a) * d * ry * .72, h * (.1 + R() * .08)]); }
  cl.sort((a, b) => a[1] - b[1]);
  let g = cl.map(([px, py, r]) => `<circle cx="${r1(px)}" cy="${r1(py)}" r="${r1(r)}" fill="${dark}"/>`).join('');
  g += cl.map(([px, py, r]) => `<circle cx="${r1(px + L * r * .16)}" cy="${r1(py - r * .16)}" r="${r1(r * .8)}" fill="${base}"/>`).join('');
  for (const [px, py, r] of cl) {
    if ((px - cx) * L < -rx * .05 || py > cy + ry * .3) continue;
    for (let k = 0; k < 3; k++) {
      const a = (L > 0 ? -.6 : -2.5) + (R() - .5) * 1.6;
      g += `<circle cx="${r1(px + Math.cos(a) * r * .62)}" cy="${r1(py + Math.sin(a) * r * .62)}" r="${r1(r * (.14 + R() * .12))}" fill="${lit}" opacity=".55"/>`;
    }
  }
  return s + `<g filter="${ROUGH(c, Math.max(1, h * .07), .16)}">${g}</g>`;
};
/* a person, feet at (x,y), height h, f = 1 faces right. pose: walk | stand | jump | sit | wait */
DRAW.person = (e, c) => {
  const h = e.h, f = e.f || 1, pose = e.pose || 'walk';
  const sil = e.c || c.pal.sil;
  const coat = e.coat || sil, pants = e.pants || (e.coat ? shade(e.coat, -.55) : sil), skin = e.skin || (e.coat ? '#c69373' : sil), hair = e.hair || (e.coat ? '#2a1c15' : sil);
  const back = e.coat ? shade(coat, -.25) : sil, backLeg = e.coat ? shade(pants, -.2) : sil;
  const P2 = (d, col, w) => `<path d="${d}" stroke="${col}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  let g = '';
  const legs = {
    walk: [['M-.02,-.5 L-.07,-.27 L-.13,-.05', 'M-.16,-.04 L-.1,-.02'], ['M.03,-.5 L.09,-.28 L.1,-.04', 'M.08,-.02 L.16,-.02']],
    stand: [['M-.03,-.5 L-.04,-.27 L-.045,-.04', 'M-.06,-.02 L.01,-.02'], ['M.03,-.5 L.04,-.27 L.045,-.04', 'M.03,-.02 L.1,-.02']],
    jump: [['M-.02,-.5 L-.1,-.36 L-.06,-.2', 'M-.08,-.19 L-.02,-.18'], ['M.03,-.5 L.11,-.38 L.08,-.22', 'M.06,-.21 L.13,-.21']],
    sit: [['M-.02,-.5 L.14,-.5 L.15,-.2', 'M.13,-.18 L.21,-.18'], ['M.03,-.48 L.19,-.47 L.2,-.17', 'M.18,-.15 L.26,-.15']],
    wait: [['M-.03,-.5 L-.035,-.27 L-.04,-.04', 'M-.06,-.02 L.01,-.02'], ['M.03,-.5 L.07,-.27 L.09,-.04', 'M.07,-.02 L.14,-.02']],
  }[pose];
  const arms = {
    walk: ['M-.04,-.79 Q-.1,-.7 -.1,-.63 L-.07,-.5', 'M.05,-.79 Q.11,-.69 .12,-.63 L.17,-.53'],
    stand: ['M-.05,-.79 L-.07,-.64 L-.07,-.5', 'M.06,-.79 L.08,-.64 L.08,-.5'],
    jump: ['M-.04,-.8 L-.14,-.94 L-.2,-1.06', 'M.06,-.8 L.15,-.95 L.22,-1.06'],
    sit: ['M-.04,-.79 L-.03,-.63 L.06,-.55', 'M.06,-.79 L.08,-.64 L.15,-.56'],
    wait: ['M-.05,-.79 L-.07,-.64 L-.02,-.55', 'M.06,-.79 L.08,-.64 L.02,-.56'],
  }[pose];
  g += P2(legs[0][0], backLeg, .075) + P2(legs[0][1], shade(backLeg, -.3), .045);
  g += P2(arms[0], back, .05);
  g += P2(legs[1][0], pants, .08) + P2(legs[1][1], shade(pants, -.3), .048);
  g += `<path d="M-.07,-.81 Q.01,-.84 .09,-.81 Q.11,-.7 .085,-.6 L.075,-.5 Q0,-.47 -.065,-.5 Q-.09,-.62 -.085,-.7 Q-.085,-.78 -.07,-.81 Z" fill="${coat}"/>`;
  if (e.coat) g += `<path d="M.02,-.82 Q.1,-.8 .085,-.6 L.075,-.5 Q.04,-.49 .02,-.5 Z" fill="${shade(coat, .12)}" opacity=".7"/>`;
  g += `<rect x="-.005" y="-.87" width=".045" height=".07" fill="${skin}"/>`;
  g += P2(arms[1], coat, .052);
  g += `<path d="M-.03,-.94 Q-.03,-1 .03,-1 Q.09,-1 .09,-.94 Q.09,-.9 .088,-.88 L.1,-.875 L.085,-.86 Q.07,-.84 .03,-.845 Q-.03,-.85 -.03,-.94 Z" fill="${skin}"/>`;
  g += `<path d="M-.035,-.92 Q-.04,-1.01 .03,-1.01 Q.085,-1.01 .09,-.96 Q.05,-.975 .02,-.955 Q.0,-.93 -.01,-.9 Z" fill="${hair}"/>`;
  const shadow = e.shadow === false || pose === 'jump' ? '' : shadowEl(c, e.x - lightDir(c, e.x) * h * .12, e.y, h * .2, h * .025, .3);
  return shadow + `<g transform="translate(${r1(e.x)},${r1(e.y)}) scale(${r1(f * h * 100) / 100},${r1(h * 100) / 100})">${g}</g>`;
};
DRAW.birds = (e) => {
  const s = e.s || 1;
  const list = e.list || [[0, 0]];
  return list.map(([dx, dy], i) => {
    const x = e.x + dx * s, y = e.y + dy * s, k = i % 2 ? .7 : 1;
    return `<path d="M${r1(x - 6 * s)},${r1(y - 2 * s * k)} Q${r1(x - 3 * s)},${r1(y - 4 * s * k)} ${r1(x - .6 * s)},${r1(y)} L${r1(x)},${r1(y + .6 * s)} L${r1(x + .6 * s)},${r1(y)} Q${r1(x + 3 * s)},${r1(y - 4 * s * k)} ${r1(x + 6 * s)},${r1(y - 2 * s * k)} Q${r1(x + 3 * s)},${r1(y - 2.4 * s * k)} ${r1(x)},${r1(y + .2 * s)} Q${r1(x - 3 * s)},${r1(y - 2.4 * s * k)} ${r1(x - 6 * s)},${r1(y - 2 * s * k)} Z" fill="${e.c || '#15161b'}"/>`;
  }).join('');
};
DRAW.clouds = (e, c) => {
  const day = c.pal === PAL.day, o = e.o ?? .85;
  const hi = e.c || (day ? '#ffffff' : '#f6dccd'), lo = e.sc || (day ? '#aebdcc' : '#7d6c86');
  return (e.list || []).map(([x, y, w]) => {
    const R = srng(x * 3 + y + w), n = 6 + Math.round(w / 22);
    let sh = '', li = '';
    for (let k = 0; k < n; k++) {
      const u = k / (n - 1) - .5, px = x + u * w * .85 + (R() - .5) * w * .06;
      const rr = w * (.07 + .11 * (1 - Math.abs(u) * 1.7)) * (.8 + R() * .4), py = y - rr * .45 + (R() - .5) * w * .03;
      sh += `<circle cx="${r1(px)}" cy="${r1(py + rr * .22)}" r="${r1(rr)}"/>`;
      li += `<circle cx="${r1(px - rr * .12)}" cy="${r1(py - rr * .2)}" r="${r1(rr * .82)}"/>`;
    }
    sh += `<ellipse cx="${r1(x)}" cy="${r1(y + w * .03)}" rx="${r1(w * .46)}" ry="${r1(w * .05)}"/>`;
    return `<g opacity="${o}" filter="${BLUR(c, Math.max(.8, w * .03))}"><g fill="${lo}">${sh}</g><g fill="${hi}">${li}</g></g>`;
  }).join('');
};
DRAW.road = (e, c) => {
  const vx = e.vx, vy = e.vy, bx = e.bx ?? vx, wd = e.wd ?? 140, H = c.h + 10, col = e.c || '#2a2c33';
  let s = `<path d="M${bx - wd},${H} L${vx - 1},${vy} L${vx + 1},${vy} L${bx + wd},${H} Z" fill="${lg(c, [[0, mix(col, c.pal.haze, .3)], [1, shade(col, -.2)]], 0, vy, 0, H, true)}"/>`;
  s += `<path d="M${bx - wd * .93},${H} L${vx - .6},${vy} M${bx + wd * .93},${H} L${vx + .6},${vy}" stroke="#d9d4c4" stroke-width="1.2" opacity=".55" fill="none"/>`;
  const pt = (u) => [bx + (vx - bx) * u, H + (vy - H) * u];
  const wid = (u) => (1 - u) * wd * .03;
  for (let k = 0; k < 9; k++) {
    const a = 1 - Math.pow(.8, 2 * k), b = 1 - Math.pow(.8, 2 * k + 1);
    const [ax, ay] = pt(a), [bx2, by] = pt(b), wa = wid(a), wb = wid(b);
    s += `<path d="M${r1(ax - wa)},${r1(ay)} L${r1(bx2 - wb)},${r1(by)} L${r1(bx2 + wb)},${r1(by)} L${r1(ax + wa)},${r1(ay)} Z" fill="#e6dcb8" opacity=".8"/>`;
  }
  return s;
};
DRAW.sea = (e, c) => {
  const base = e.c || c.pal.water, R = srng(e.y * 7);
  let s = `<rect x="-400" y="${r1(e.y)}" width="1100" height="${r1(c.h + 400 - e.y)}" fill="${lg(c, [[0, mix(base, c.pal.low, .45)], [.25, base], [1, shade(base, -.35)]], 0, e.y, 0, c.h, true)}"/>`;
  for (let i = 0; i < 26; i++) {
    const t = R(), y = e.y + (c.h - e.y) * t * t + 1, w = 8 + t * 60;
    s += `<rect x="${r1(R() * 320 - 20)}" y="${r1(y)}" width="${r1(w)}" height="${r1(.3 + t * 1.2)}" fill="${R() > .5 ? '#ffffff' : '#000000'}" opacity="${r1((.05 + R() * .08) * 100) / 100}"/>`;
  }
  const gx = e.gx ?? (c.sun ? c.sun.x : 150);
  for (let i = 0; i < 40; i++) {
    const t = Math.pow(R(), 1.6), y = e.y + 1 + (c.h - e.y) * t, spread = 6 + t * 70, w = 1.5 + R() * (3 + t * 14);
    s += `<rect x="${r1(gx + (R() - .5) * spread - w / 2)}" y="${r1(y)}" width="${r1(w)}" height="${r1(.4 + t * .9)}" fill="#fff0cf" opacity="${r1((.75 - t * .5) * R() * 100) / 100 + .1}" rx=".5"/>`;
  }
  return s;
};
DRAW.reflect = (e, c) => {
  const inner = drawEls(e.els, c);
  const cid = c.id + 'c' + (c.n++), water = e.c || c.pal.water;
  c.defs.push(`<clipPath id="${cid}"><rect x="-400" y="${r1(e.y)}" width="1100" height="${c.h + 400}"/></clipPath>`);
  return `${inner}<g clip-path="url(#${cid})"><rect x="-400" y="${r1(e.y)}" width="1100" height="${c.h + 400}" fill="${water}"/><g filter="${RIPPLE(c, 5)}"><g transform="translate(0,${r1(2 * e.y)}) scale(1,-1)" opacity=".7">${inner}</g></g><rect x="-400" y="${r1(e.y)}" width="1100" height="${c.h + 400 - e.y}" fill="${lg(c, [[0, water, .05], [1, shade(water, -.4), .7]], 0, e.y, 0, c.h, true)}"/><rect x="-400" y="${r1(e.y)}" width="1100" height=".8" fill="#fff" opacity=".25"/></g>`;
};
DRAW.temple = (e, c) => {
  const { x, y } = e, s = e.s || 1, col = e.c || c.pal.sil, lit = mix(col, c.pal.lit || '#e9d9a6', .16);
  const W = 90 * s, ch = 40 * s, ys = y - 10 * s, ye = ys - ch;
  let out = `<rect x="${r1(x - W / 2 - 6 * s)}" y="${r1(y - 5 * s)}" width="${r1(W + 12 * s)}" height="${r1(5 * s)}" fill="${col}"/><rect x="${r1(x - W / 2 - 2 * s)}" y="${r1(y - 10 * s)}" width="${r1(W + 4 * s)}" height="${r1(5 * s)}" fill="${lit}"/>`;
  out += `<rect x="${r1(x - W / 2)}" y="${r1(ye)}" width="${r1(W)}" height="${r1(ch)}" fill="${shade(col, -.3)}"/>`;
  const cg = lg(c, [[0, lit], [.5, col], [1, shade(col, -.25)]], 0, 0, 1, 0);
  for (let i = 0; i < 6; i++) {
    const cx = x - W / 2 + 6 * s + i * (W - 12 * s) / 5;
    out += `<rect x="${r1(cx - 3.5 * s)}" y="${r1(ye)}" width="${r1(7 * s)}" height="${r1(ch)}" fill="${cg}"/>`;
  }
  out += `<rect x="${r1(x - W / 2 - 3 * s)}" y="${r1(ye - 7 * s)}" width="${r1(W + 6 * s)}" height="${r1(7 * s)}" fill="${col}"/>`;
  out += `<path d="M${r1(x - W / 2 - 6 * s)},${r1(ye - 7 * s)} L${r1(x)},${r1(ye - 27 * s)} L${r1(x + W / 2 + 6 * s)},${r1(ye - 7 * s)} Z" fill="${lg(c, [[0, lit], [1, col]])}"/>`;
  return out;
};
DRAW.frame = (e, c) => {
  const [l, t, r, b] = e.in, col = e.c || '#1a1a1f';
  const x0 = l, x1 = c.w - r, y0 = t, y1 = c.h - b;
  let inner;
  if (e.arch) {
    const rad = (x1 - x0) / 2;
    inner = `M${x0},${y1} L${x0},${y0 + rad} A${rad},${rad} 0 0 1 ${x1},${y0 + rad} L${x1},${y1} Z`;
  } else inner = `M${x0},${y0} H${x1} V${y1} H${x0} Z`;
  const cid = c.id + 'fr' + (c.n++);
  c.defs.push(`<clipPath id="${cid}"><path clip-rule="evenodd" d="M-400,-400 H700 V${c.h + 400} H-400 Z ${inner}"/></clipPath>`);
  let s = `<rect x="-400" y="-400" width="1100" height="1100" fill="${lg(c, [[0, shade(col, .12)], [1, shade(col, -.2)]], 0, 0, 0, 1)}"/>`;
  const R = srng(l + t);
  for (let y = 4, row = 0; y < c.h; y += 15, row++) {
    s += `<rect x="-400" y="${y}" width="1100" height="1" fill="#000" opacity=".35"/>`;
    for (let x = (row % 2) * 13 - 26; x < 320; x += 26) s += `<rect x="${x}" y="${y}" width="1" height="15" fill="#000" opacity=".3"/><rect x="${x + 1}" y="${y + 1}" width="24" height="13" fill="#fff" opacity="${r1(R() * .05 * 100) / 100}"/>`;
  }
  s += `<path d="${inner}" fill="none" stroke="${shade(col, .35)}" stroke-width="2" opacity=".5" transform="translate(${lightDir(c, 150) * -1.2},-1)"/>`;
  return `<g clip-path="url(#${cid})">${s}</g>`;
};
DRAW.flower = (e, c) => {
  const { x, y, r } = e, n = e.n || 16, pa = e.pc || '#f0c257', pb = e.pc2 || '#e2a93a';
  const pg = lg(c, [[0, shade(pa, .25)], [1, pb]], 0, 0, 0, 1);
  let s = '';
  for (let i = 0; i < n; i++) {
    s += `<ellipse cx="${r1(x)}" cy="${r1(y - r * .62)}" rx="${r1(r * .16)}" ry="${r1(r * .38)}" fill="${i % 2 ? pb : pg}" transform="rotate(${r1(i * 360 / n + (e.rot || 0))} ${r1(x)} ${r1(y)})"/>`;
  }
  s += `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r * .38)}" fill="${rg(c, [[0, '#6b4528'], [1, '#2c1b10']], .4, .4, .6)}"/>`;
  if (r > 20) {
    for (let k = 0; k < 60; k++) {
      const a = k * 2.39996, d = Math.sqrt(k / 60) * r * .33;
      s += `<circle cx="${r1(x + Math.cos(a) * d)}" cy="${r1(y + Math.sin(a) * d)}" r="${r1(r * .018)}" fill="${k % 3 ? '#2c1b10' : '#8a5b2c'}"/>`;
    }
  }
  return s;
};
DRAW.stem = (e) => `<path d="M${e.x},${e.y} Q${e.x - 3},${r1((e.y + e.y2) / 2)} ${e.x},${e.y2}" stroke="#2c3f2c" stroke-width="${e.w || 1.5}" fill="none"/>`;
/* umbrellas seen from above, one a different color */
DRAW.dots = (e, c) => {
  const { cols, rows } = e, odd = e.odd || [-1, -1];
  const sx = c.w / cols, sy = c.h / rows, rad = Math.min(sx, sy) * .44;
  let s = `<rect x="-400" y="-400" width="1100" height="1100" fill="${lg(c, [[0, '#5b5d63'], [1, '#3c3e44']])}"/>`;
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    const cx = sx * (i + .5) + (j % 2 ? sx * .18 : -sx * .18), cy = sy * (j + .5);
    const isOdd = i === odd[0] && j === odd[1], col = isOdd ? '#d9483b' : '#2f3a4e';
    s += shadowEl(c, cx + rad * .25, cy + rad * .3, rad, rad * .9, .4);
    for (let k = 0; k < 8; k++) {
      const a0 = k * Math.PI / 4, a1 = a0 + Math.PI / 4;
      s += `<path d="M${r1(cx)},${r1(cy)} L${r1(cx + Math.cos(a0) * rad)},${r1(cy + Math.sin(a0) * rad)} L${r1(cx + Math.cos(a1) * rad)},${r1(cy + Math.sin(a1) * rad)} Z" fill="${shade(col, k % 2 ? -.12 : .1 - Math.abs(Math.cos(a0 - 2.4)) * .1)}"/>`;
    }
    s += `<circle cx="${r1(cx)}" cy="${r1(cy)}" r="1.3" fill="#111"/>`;
  }
  return s;
};
DRAW.grass = (e, c) => {
  const R = srng(e.seed || 7);
  let s = '';
  const col = e.c || '#0c0d10', lit = e.lit;
  for (let x = e.x0; x < e.x1; x += e.step || 4) {
    const hh = e.h * (.45 + R() * .7), lean = (R() - .5) * e.h * .6;
    s += `<path d="M${r1(x - 1.8)},${e.y} Q${r1(x + lean * .3)},${r1(e.y - hh * .6)} ${r1(x + lean)},${r1(e.y - hh)} Q${r1(x + lean * .2)},${r1(e.y - hh * .5)} ${r1(x + 1.8)},${e.y} Z" fill="${R() > .5 ? col : shade(col, .08)}"/>`;
    if (lit) s += `<path d="M${r1(x + lean * .3)},${r1(e.y - hh * .6)} Q${r1(x + lean * .8)},${r1(e.y - hh * .9)} ${r1(x + lean)},${r1(e.y - hh)}" stroke="${lit}" stroke-width=".7" fill="none" opacity=".8"/>`;
  }
  return s;
};
DRAW.rock = (e, c) => {
  const col = e.c || '#101116', L = lightDir(c, e.x);
  const R = srng(e.x * 3 + e.y), { x, y, w, h } = e, j = () => (R() - .5) * w * .08;
  const d = `M${r1(x - w / 2)},${y} L${r1(x - w * .48 + j())},${r1(y - h * .45)} L${r1(x - w * .3 + j())},${r1(y - h * .88)} L${r1(x - w * .05 + j())},${r1(y - h)} L${r1(x + w * .22 + j())},${r1(y - h * .9)} L${r1(x + w * .42 + j())},${r1(y - h * .55)} L${r1(x + w / 2)},${y} Z`;
  return shadowEl(c, x, y, w * .55, h * .12, .35) + `<g filter="${ROUGH(c, Math.max(1.5, w * .05), .06)}"><path d="${d}" fill="${rg(c, [[0, shade(col, .28)], [.6, col], [1, shade(col, -.3)]], L > 0 ? .7 : .3, .2, .9)}"/><path d="M${r1(x - w * .05)},${r1(y - h)} L${r1(x + w * .05)},${r1(y - h * .4)} L${r1(x + (L > 0 ? -w * .3 : w * .35))},${y}" stroke="#000" stroke-opacity=".25" stroke-width="${r1(w * .02)}" fill="none"/></g>`;
};
DRAW.pole = (e) => {
  const col = e.c || '#23262d';
  return `<rect x="${e.x - 3}" y="${e.top}" width="6" height="${400 - e.top}" fill="${col}"/><rect x="${e.x - 3}" y="${e.top}" width="2" height="${400 - e.top}" fill="#fff" opacity=".08"/><path d="M${e.x},${e.top + 6} Q${e.x + 22},${e.top - 6} ${e.x + 34},${e.top + 8}" stroke="${col}" stroke-width="4" fill="none"/><rect x="${e.x + 28}" y="${e.top + 7}" width="12" height="6" rx="2" fill="${col}"/>`;
};
DRAW.house = (e, c) => {
  const { x, y } = e, s = e.s || 1, col = e.c || c.pal.sil;
  return `<path d="M${x - 14 * s},${y} V${y - 14 * s} L${x},${y - 26 * s} L${x + 14 * s},${y - 14 * s} V${y} Z" fill="${col}"/><path d="M${x - 16 * s},${y - 13 * s} L${x},${y - 27 * s} L${x + 16 * s},${y - 13 * s}" stroke="${shade(col, -.3)}" stroke-width="${2 * s}" fill="none"/><rect x="${x + 6 * s}" y="${y - 26 * s}" width="${3 * s}" height="${7 * s}" fill="${col}"/><rect x="${x - 3 * s}" y="${y - 12 * s}" width="${5 * s}" height="${5 * s}" fill="#f3c97a"/><circle cx="${x - .5 * s}" cy="${y - 9.5 * s}" r="${6 * s}" fill="#f3c97a" opacity=".18" filter="${BLUR(c, 2 * s)}"/>`;
};
DRAW.towers = (e, c) => {
  const vx = 150, vy = -260, B = 210;
  const sideX = (a, y) => a + (vx - a) * (B - y) / (B - vy);
  const b = [[90, 210, -40, '#3b4658'], [-40, 110, 28, '#232a35'], [185, 340, 12, '#28303c']];
  let s = '';
  for (const [a, z, top, col] of b) {
    const ta = sideX(a, top), tz = sideX(z, top);
    s += `<path d="M${a},${B} L${r1(ta)},${top} L${r1(tz)},${top} L${z},${B} Z" fill="${lg(c, [[0, shade(col, .25)], [.5, col], [1, shade(col, -.2)]], 0, 0, 0, 1)}"/>`;
    s += `<path d="M${a},${B} L${r1(ta)},${top} L${r1(ta + (tz - ta) * .35)},${top} L${a + (z - a) * .35},${B} Z" fill="#cfe0f0" opacity=".1"/>`;
    for (let y = B - 14; y > top + 4; y -= 13) {
      const la = sideX(a, y), lz = sideX(z, y);
      s += `<line x1="${r1(la)}" y1="${y}" x2="${r1(lz)}" y2="${y}" stroke="#fff" stroke-opacity=".1" stroke-width="1"/>`;
    }
    for (let k = 1; k < 5; k++) {
      const xb = a + (z - a) * k / 5, xt = ta + (tz - ta) * k / 5;
      s += `<line x1="${r1(xb)}" y1="${B}" x2="${r1(xt)}" y2="${top}" stroke="#fff" stroke-opacity=".07" stroke-width="1"/>`;
    }
  }
  return s;
};

/* ---------- portrait pieces (base coordinates: 200 wide, feet at y=288) ---------- */
DRAW.wall = (e, c) => {
  const wall = e.c2 || '#4a505e', L = e.light === 'right' ? 1 : -1;
  const g = lg(c, L < 0 ? [[0, shade(wall, .14)], [.55, wall], [1, shade(wall, -.22)]] : [[0, shade(wall, -.22)], [.45, wall], [1, shade(wall, .14)]], 0, 0, 1, 0);
  let s = `<rect x="-400" y="-400" width="1100" height="688" fill="${wall}"/><rect x="-60" y="-60" width="320" height="348" fill="${g}"/>`;
  s += `<ellipse cx="${L < 0 ? 40 : 160}" cy="40" rx="150" ry="130" fill="${rg(c, [[0, '#fff4e0', .16], [1, '#fff4e0', 0]])}"/>`;
  const fl = e.floor || '#272a33';
  s += `<rect x="-400" y="284" width="1100" height="4" fill="${shade(wall, -.35)}"/><rect x="-400" y="288" width="1100" height="400" fill="${lg(c, [[0, shade(fl, .08)], [1, shade(fl, -.3)]], 0, 288, 0, 340, true)}"/>`;
  return s;
};
DRAW.figure = (e, c) => {
  const s = e.s || 1, x = e.x ?? 100, y = e.y ?? 288, L = e.light === 'right' ? 1 : e.light === 'front' ? 0 : -1;
  const skin = e.skin || '#d4a184', hair = e.hair || '#2a1c15', shirt = e.shirt || '#5f8f86', pants = e.pants || '#2c3340';
  const sk = L ? lg(c, L < 0 ? [[0, shade(skin, .12)], [.55, skin], [1, shade(skin, -.28)]] : [[0, shade(skin, -.28)], [.45, skin], [1, shade(skin, .12)]], 0, 0, 1, 0) : rg(c, [[0, shade(skin, .1)], [1, shade(skin, -.15)]], .5, .45, .6);
  const sh = lg(c, L <= 0 ? [[0, shade(shirt, .16)], [.5, shirt], [1, shade(shirt, -.3)]] : [[0, shade(shirt, -.3)], [.5, shirt], [1, shade(shirt, .16)]], 0, 0, 1, 0);
  const pa = lg(c, [[0, shade(pants, .1)], [1, shade(pants, -.25)]], 0, 0, 1, 0);
  const hg = lg(c, [[0, shade(hair, .18)], [1, shade(hair, -.2)]], 0, 0, 1, 1);
  const expr = e.expr || 'smile';
  const torso = 'M70,84 Q72,75 92,72 L108,72 Q128,75 130,84 L134,152 L66,152 Z';
  let g = '';
  if (e.wallShadow !== false) g += `<g transform="translate(${-L * 9 || 6},4)" opacity=".22" filter="${BLUR(c, 5)}"><path d="${torso}" fill="#000"/><ellipse cx="100" cy="42" rx="20" ry="22" fill="#000"/></g>`;
  g += `<path d="M66,150 L134,150 L131,282 L106,282 L100,182 L94,282 L69,282 Z" fill="${pa}"/><path d="M100,182 L100,282" stroke="#000" stroke-opacity=".25"/>`;
  g += `<ellipse cx="82" cy="285" rx="15" ry="5.5" fill="#16171c"/><ellipse cx="118" cy="285" rx="15" ry="5.5" fill="#16171c"/><ellipse cx="${82 - L * 4}" cy="283" rx="6" ry="1.5" fill="#fff" opacity=".12"/><ellipse cx="${118 - L * 4}" cy="283" rx="6" ry="1.5" fill="#fff" opacity=".12"/>`;
  g += `<path d="M93,58 L107,58 L108,76 L92,76 Z" fill="${sk}"/><path d="M93,60 Q100,68 107,60 L107,66 Q100,71 93,66 Z" fill="#000" opacity=".18"/>`;
  g += `<path d="${torso}" fill="${sh}"/>`;
  g += `<path d="M70,84 L60,150 L69,153 L79,100 Z" fill="${sh}"/><path d="M130,84 L140,150 L131,153 L121,100 Z" fill="${sh}"/>`;
  g += `<path d="M79,100 Q82,125 80,150 M121,100 Q118,125 120,150 M88,110 Q96,118 92,140" stroke="#000" stroke-opacity=".1" stroke-width="1.2" fill="none"/>`;
  g += `<path d="M90,72 L100,86 L110,72" fill="${shade(shirt, -.25)}"/><path d="M92,72 L100,82 L108,72 Z" fill="${sk}"/>`;
  g += `<ellipse cx="64" cy="157" rx="5.5" ry="6.5" fill="${sk}"/><ellipse cx="136" cy="157" rx="5.5" ry="6.5" fill="${sk}"/>`;
  if (e.hold === 'book') g += `<path d="M74,118 L100,124 L126,118 L126,144 L100,150 L74,144 Z" fill="#8a3b2e"/><path d="M77,119 L100,124.5 L123,119 L123,141 L100,146 L77,141 Z" fill="#f1eadb"/><path d="M100,124.5 L100,146" stroke="#b9ae98"/><ellipse cx="76" cy="138" rx="6" ry="5" fill="${sk}"/><ellipse cx="124" cy="138" rx="6" ry="5" fill="${sk}"/>`;
  g += `<ellipse cx="100" cy="41" rx="20.5" ry="22" fill="${hg}"/>`;
  g += `<ellipse cx="84" cy="48" rx="3" ry="5" fill="${shade(skin, -.12)}"/><ellipse cx="116" cy="48" rx="3" ry="5" fill="${shade(skin, -.12)}"/>`;
  g += `<path d="M84,38 Q84,58 91,63.5 Q100,68.5 109,63.5 Q116,58 116,38 Q116,24 100,24 Q84,24 84,38 Z" fill="${sk}"/>`;
  g += `<ellipse cx="91" cy="54" rx="4" ry="2.4" fill="#e07a6a" opacity=".16"/><ellipse cx="109" cy="54" rx="4" ry="2.4" fill="#e07a6a" opacity=".16"/>`;
  g += `<path d="M83.5,42 Q83,20 100,20 Q118,20 117,42 Q112,29 97,30.5 Q88,32 83.5,42 Z" fill="${hg}"/><path d="M90,26 Q98,24 108,27 M88,30 Q95,27 102,28" stroke="${shade(hair, .35)}" stroke-width=".7" fill="none" opacity=".6"/>`;
  g += `<path d="M89.5,41.2 Q93,39.6 97,40.8" stroke="${hair}" stroke-width="1.4" stroke-linecap="round" fill="none"/><path d="M103,40.8 Q107,39.6 110.5,41.2" stroke="${hair}" stroke-width="1.4" stroke-linecap="round" fill="none"/>`;
  if (expr === 'laugh') {
    g += `<path d="M90.5,46 Q93.5,43.8 96.5,46" stroke="#2a1a14" stroke-width="1.1" fill="none" stroke-linecap="round"/><path d="M103.5,46 Q106.5,43.8 109.5,46" stroke="#2a1a14" stroke-width="1.1" fill="none" stroke-linecap="round"/>`;
    g += `<path d="M93.5,55.5 Q100,55 106.5,55.5 Q105.5,62.5 100,62.8 Q94.5,62.5 93.5,55.5 Z" fill="#4a1f1c"/><path d="M94.2,55.6 Q100,55.2 105.8,55.6 L105.4,57.2 Q100,57.8 94.6,57.2 Z" fill="#f4efe8"/><path d="M96.5,61 Q100,59.6 103.5,61 Q100,62.6 96.5,61 Z" fill="#c25a5a"/>`;
  } else {
    for (const ex of [93.5, 106.5]) {
      g += `<ellipse cx="${ex}" cy="45.6" rx="3.3" ry="1.9" fill="#f2ede6"/><circle cx="${ex + .2}" cy="45.6" r="1.6" fill="#4a3424"/><circle cx="${ex + .2}" cy="45.6" r=".75" fill="#120c0a"/><circle cx="${ex + .75}" cy="45" r=".45" fill="#fff"/>`;
      g += `<path d="M${ex - 3.4},45.4 Q${ex},43 ${ex + 3.4},45.4" stroke="#2a1a14" stroke-width=".9" fill="none" stroke-linecap="round"/>`;
    }
    g += expr === 'neutral' ? `<path d="M96,57 Q100,58 104,57" stroke="#8a4b3a" stroke-width="1.3" fill="none" stroke-linecap="round"/>` : `<path d="M95.5,56.4 Q100,55.6 104.5,56.4 Q100,58.2 95.5,56.4 Z" fill="#a4584a"/><path d="M95.8,56.6 Q100,60.4 104.2,56.6 Q100,58.4 95.8,56.6 Z" fill="#b86a5a"/>`;
  }
  const nx = L > 0 ? -1 : 1;
  g += `<path d="M${100 + nx * 1.6},44 Q${100 + nx * 2.2},49.5 ${100 + nx * 2.6},52 Q${100 + nx * 1.2},53.4 100,53.2" stroke="${shade(skin, -.35)}" stroke-width=".8" fill="none" stroke-linecap="round" opacity=".35"/>`;
  g += `<ellipse cx="98.2" cy="53" rx="1" ry=".55" fill="#5a3226" opacity=".55"/><ellipse cx="101.8" cy="53" rx="1" ry=".55" fill="#5a3226" opacity=".55"/><ellipse cx="${100 - nx * .6}" cy="51.4" rx=".9" ry=".6" fill="#fff" opacity=".22"/>`;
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
    const cid = 'dz' + (++UID), k = mkctx('dusk');
    const inner = `${DRAW.tree({ x: 205, y: 119, h: 46 }, k)}${DRAW.person({ x: 120, y: 120, h: 50, f: 1 }, k)}`;
    s += `<defs>${k.defs.join('')}</defs><clipPath id="${cid}"><rect x="55" y="28" width="190" height="130" rx="2"/></clipPath><g clip-path="url(#${cid})"><g transform="rotate(-14 150 93)"><rect x="-100" y="-100" width="500" height="200" fill="#6f6888"/><rect x="-100" y="118" width="500" height="200" fill="#1c1d26"/>${inner}</g></g><rect x="55" y="28" width="190" height="130" rx="2" fill="none" stroke="${ACC}" stroke-width="1.5"/>`;
    return s;
  }
  const k = mkctx('dusk');
  s += DRAW.figure({ x: 200, y: g, s: .36, wallShadow: false }, k) + `<defs>${k.defs.join('')}</defs>`;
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
    const fake = mkctx('dusk'); fake.sun = { x: 44, y: 136 };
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
  const L = [], dots = [], extra = [], masks = [];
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
      case 'armature': {
        ln(0, 0, w, h); ln(0, h, w, 0);
        // reciprocals: from each corner, perpendicular to the diagonal that misses it
        const rec = (cx, cy, dx, dy) => {
          const tx = dx ? (dx > 0 ? (w - cx) / dx : -cx / dx) : Infinity, ty = dy ? (dy > 0 ? (h - cy) / dy : -cy / dy) : Infinity;
          const t = Math.min(tx, ty); ln(cx, cy, cx + dx * t, cy + dy * t);
          // where it crosses the main diagonal through the opposite corners
          const ax = cx === 0 ? w : 0, ay = cy, bx = w - ax, by = h - ay; // diagonal not through (cx,cy)
          const ex = bx - ax, ey = by - ay, den = dx * ey - dy * ex;
          if (Math.abs(den) > 1e-6) { const u = ((ax - cx) * ey - (ay - cy) * ex) / den; dots.push([cx + dx * u, cy + dy * u]); }
        };
        rec(0, 0, h, w); rec(w, 0, -h, w); rec(0, h, h, -w); rec(w, h, -h, -w);
        break;
      }
      case 'rabatment':
        if (w >= h) { ln(h, 0, h, h); ln(w - h, 0, w - h, h); } else { ln(0, w, w, w); ln(0, h - w, w, h - w); }
        break;
      case 'crop': {
        const r = o.r, cw = w / h > r ? h * r : w, ch = w / h > r ? h : w / r, cx = (w - cw) / 2, cy = (h - ch) / 2;
        masks.push(`<path fill-rule="evenodd" d="M${x0 - 5},${y0 - 5} h${w + 10} v${h + 10} h${-w - 10} Z M${r1(x0 + cx)},${r1(y0 + cy)} h${r1(cw)} v${r1(ch)} h${r1(-cw)} Z" fill="#000" opacity="${o.o ?? .62}"/>`);
        L.push(`M${r1(x0 + cx)},${r1(y0 + cy)} h${r1(cw)} v${r1(ch)} h${r1(-cw)} Z`);
        if (o.thirds) { ln(cx + cw / 3, cy, cx + cw / 3, cy + ch); ln(cx + 2 * cw / 3, cy, cx + 2 * cw / 3, cy + ch); ln(cx, cy + ch / 3, cx + cw, cy + ch / 3); ln(cx, cy + 2 * ch / 3, cx + cw, cy + 2 * ch / 3); }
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
  return masks.join('') + (d ? `<path d="${d}" class="ovl-shadow"/><path d="${d}" class="ovl"/>` : '') +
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
  const box = (w, h, col, label, low) => {
    const x = 150 - w / 2, y = 100 - h / 2, ly = low ? y + h - 16 : y + 1;
    return [`<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" fill="none" stroke="#000" stroke-opacity=".35" stroke-width="3"/><rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" fill="none" stroke="${col}" stroke-width="1.5"/>`,
      `<rect x="${r1(x + 1)}" y="${r1(ly)}" width="${label.length * 5.6 + 8}" height="15" fill="#15171c" opacity=".85"/>` + TXT(x + 5, ly + 11, label, { a: 'start', s: 9.5, w: 600, c: col })];
  };
  const bs = [box(276, 184, '#eeece6', 'Full frame'), box(184, 123, ACC, 'APS-C, 1.5×'), box(138, 104, '#9fd3ff', 'Micro Four Thirds, 2×', true)];
  return bs.map((b) => b[0]).join('') + bs.map((b) => b[1]).join('');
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
  const c = { id, w: 300, h: 200, pal: PAL.day, defs: [], n: 0, sun: { x: 40, y: 20 } };
  const trees = [[18, 40], [52, 30], [84, 44], [130, 34], [168, 46], [205, 32], [250, 42], [286, 36]].map(([x, h], i) => ({ t: i % 3 === 1 ? 'tree' : 'tree', k: i % 3 === 1 ? 'pine' : undefined, x, y: 132, h, c: i % 2 ? '#3d5845' : '#456450' }));
  const bg = drawEls([{ t: 'sky', pal: 'day' }, { t: 'hills', y: 116, amp: 5, c: '#8aa0b2' }, ...trees, { t: 'ground', y: 130, c: '#5a7a58' }, { t: 'poly', pts: [[-10, 150], [310, 145], [310, 170], [-10, 176]], c: '#c4b79b' }], c);
  const cyc = DRAW.cyclist({ x: 112, y: 168, s: 40 });
  const fig = DRAW.figure({ x: 232, y: 196, s: .47, shirt: '#b5564a', wallShadow: false }, c);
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
  const R = srng(e.seed || 11), base = e.c || shade(c.pal.sil, .08), lit = e.lit ?? .22, sc = e.s || 1;
  let s = '', glow = '';
  for (let x = -20; x < 320;) {
    const w = (16 + R() * 28) * sc, h = (30 + R() * 72) * sc * (e.hk || 1), col = mix(base, '#3a4560', R() * .35), top = e.y - h;
    s += `<rect x="${r1(x)}" y="${r1(top)}" width="${r1(w)}" height="${r1(h + 2)}" fill="${lg(c, [[0, shade(col, .1)], [1, shade(col, -.15)]], 0, 0, 1, 0)}"/>`;
    if (R() < .4) s += `<rect x="${r1(x + w * .2)}" y="${r1(top - 5 * sc)}" width="${r1(w * .25)}" height="${r1(5 * sc)}" fill="${col}"/>`;
    if (R() < .25) s += `<rect x="${r1(x + w * .6)}" y="${r1(top - 14 * sc)}" width=".8" height="${r1(14 * sc)}" fill="${col}"/>`;
    for (let wy = top + 5 * sc; wy < e.y - 5 * sc; wy += 8 * sc) {
      for (let wx = x + 3 * sc; wx < x + w - 4 * sc; wx += 6 * sc) {
        if (R() < lit) { const wc = R() < .7 ? '#f6cf86' : '#cfe3f7'; s += `<rect x="${r1(wx)}" y="${r1(wy)}" width="${r1(2.6 * sc)}" height="${r1(3.6 * sc)}" fill="${wc}" opacity="${r1((.6 + R() * .4) * 100) / 100}"/>`; if (R() < .3) glow += `<circle cx="${r1(wx + 1.3)}" cy="${r1(wy + 1.8)}" r="${r1(4 * sc)}" fill="${wc}"/>`; }
        else s += `<rect x="${r1(wx)}" y="${r1(wy)}" width="${r1(2.6 * sc)}" height="${r1(3.6 * sc)}" fill="#000" opacity=".18"/>`;
      }
    }
    x += w + 1;
  }
  return s + (glow ? `<g opacity=".25" filter="${BLUR(c, 2.5)}">${glow}</g>` : '');
};
DRAW.blurfg = (e, c) => {
  const id = c.id + 'bl' + (c.n++);
  c.defs.push(`<filter id="${id}" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="5"/></filter>`);
  const col = e.c || '#2c4a2e';
  const leaves = [[-6, 40, 40, 18, 30], [10, 90, 46, 16, -20], [-4, 150, 44, 20, 40], [20, 190, 50, 18, -10], [292, 10, 44, 16, -35], [270, -6, 40, 15, 10], [306, 60, 40, 16, 60], [312, 170, 40, 16, -40]];
  return `<g filter="url(#${id})">${leaves.map(([x, y, rx, ry, a], i) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" transform="rotate(${a} ${x} ${y})" fill="${i % 3 ? col : shade(col, .2)}"/><ellipse cx="${x - 6}" cy="${y - 4}" rx="${rx * .5}" ry="${ry * .4}" transform="rotate(${a} ${x} ${y})" fill="#b9d46a" opacity=".35"/>`).join('')}</g>`;
};
DRAW.facade = (e, c) => {
  const B = e.k === 'keystone' ? [[62, 196], [238, 196], [200, 14], [100, 14]] : [[88, 196], [212, 196], [212, 14], [88, 14]];
  const at = (u, v) => { // v=0 bottom, v=1 top
    const bx = B[0][0] + (B[1][0] - B[0][0]) * u, by = B[0][1];
    const tx = B[3][0] + (B[2][0] - B[3][0]) * u, ty = B[3][1];
    return [bx + (tx - bx) * v, by + (ty - by) * v];
  };
  let s = `<path d="M${B.map((p) => p.join(',')).join(' L')} Z" fill="${lg(c, [[0, '#d8c8b0'], [.6, '#c9b9a3'], [1, '#a89780']], 0, 0, 1, 0)}"/>`;
  const glass = lg(c, [[0, '#9fb9d4'], [.5, '#4f6178'], [1, '#2d3848']], 0, 0, 0, 1);
  const cols = 4, rows = 7;
  for (let j = 0; j < rows; j++) {
    const a = at(0, (j + .12) / rows), b = at(1, (j + .12) / rows);
    s += `<path d="M${r1(a[0] - 2)},${r1(a[1])} L${r1(b[0] + 2)},${r1(b[1])}" stroke="#e8dcc8" stroke-width="1.6"/>`;
    for (let i = 0; i < cols; i++) {
      const u0 = (i + .25) / cols, u1 = (i + .75) / cols, v0 = (j + .2) / rows, v1 = (j + .7) / rows;
      const q = [at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)];
      s += `<path d="M${q.map((p) => p.map(r1).join(',')).join(' L')} Z" fill="${glass}" stroke="#efe6d6" stroke-width=".8"/>`;
      s += `<path d="M${r1(q[0][0])},${r1(q[0][1])} L${r1(q[1][0])},${r1(q[1][1])} L${r1(q[0][0] + 2)},${r1(q[0][1] - 3)} Z" fill="#000" opacity=".25"/>`;
    }
  }
  const d0 = at(.4, 0), d1 = at(.6, 0), d2 = at(.6, .1), d3 = at(.4, .1);
  return s + `<path d="M${[d0, d1, d2, d3].map((p) => p.map(r1).join(',')).join(' L')} Z" fill="#5a3d2e"/>`;
};

/* ---------- shot idea pieces ---------- */
const woodGrain = (c, x, y, w, h, col, seed = 3, dir = 'h') => {
  const R = srng(seed);
  let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${lg(c, [[0, shade(col, .1)], [1, shade(col, -.2)]], 0, 0, dir === 'h' ? 0 : 1, dir === 'h' ? 1 : 0)}"/>`;
  for (let i = 0; i < 46; i++) {
    const p = R(), wob = 1 + R() * 2;
    if (dir === 'h') { const yy = y + p * h; s += `<path d="M${x},${r1(yy)} Q${r1(x + w * .3)},${r1(yy - wob)} ${r1(x + w * .55)},${r1(yy + wob * .5)} T${x + w},${r1(yy)}" stroke="${R() > .5 ? shade(col, -.3) : shade(col, .2)}" stroke-width="${r1(.3 + R() * .6)}" fill="none" opacity=".35"/>`; }
    else { const xx = x + p * w; s += `<path d="M${r1(xx)},${y} Q${r1(xx - wob)},${r1(y + h * .3)} ${r1(xx + wob * .5)},${r1(y + h * .55)} T${r1(xx)},${y + h}" stroke="${R() > .5 ? shade(col, -.3) : shade(col, .2)}" stroke-width="${r1(.3 + R() * .6)}" fill="none" opacity=".35"/>`; }
  }
  return s;
};
/* an interior wall with a window; win: left | right */
DRAW.room = (e, c) => {
  const wall = e.c || '#8a7f72', fy = e.fy ?? 150, L = e.win === 'right' ? 1 : -1, wx = L < 0 ? 22 : 214, night = e.night;
  let s = `<rect x="-400" y="-400" width="1100" height="${400 + fy}" fill="${lg(c, L < 0 ? [[0, shade(wall, .2)], [.5, wall], [1, shade(wall, -.35)]] : [[0, shade(wall, -.35)], [.5, wall], [1, shade(wall, .2)]], 0, 0, 1, 0)}"/>`;
  if (e.win !== 'none') {
    const glass = night ? lg(c, [[0, '#1a2440'], [1, '#2c3a5e']]) : lg(c, [[0, '#f7f5ee'], [.6, '#dfe9ef'], [1, '#c3d6e2']]);
    s += `<rect x="${wx - 5}" y="22" width="74" height="110" fill="${shade(wall, -.25)}"/><rect x="${wx}" y="26" width="64" height="100" fill="${glass}"/>`;
    s += `<rect x="${wx + 30.5}" y="26" width="3" height="100" fill="${shade(wall, .35)}"/><rect x="${wx}" y="74" width="64" height="3" fill="${shade(wall, .35)}"/><rect x="${wx - 8}" y="126" width="80" height="5" fill="${shade(wall, .3)}"/>`;
    if (!night) {
      s += `<ellipse cx="${wx + 32}" cy="76" rx="120" ry="100" fill="${rg(c, [[0, '#fff6e2', .35], [1, '#fff6e2', 0]])}"/>`;
      s += `<path d="M${wx},131 L${wx + 64},131 L${wx + 64 - L * 90},${fy + 60} L${wx - L * 160},${fy + 60} Z" fill="#fff3d8" opacity=".22" filter="${BLUR(c, 6)}"/>`;
    }
  }
  const fl = e.fc || '#5a4535';
  s += `<rect x="-400" y="${fy}" width="1100" height="400" fill="${lg(c, [[0, shade(fl, .05)], [1, shade(fl, -.35)]], 0, fy, 0, c.h + 20, true)}"/><rect x="-400" y="${fy - 4}" width="1100" height="4" fill="${shade(wall, -.4)}"/>`;
  for (let i = 1; i < 8; i++) { const yy = fy + (c.h + 10 - fy) * Math.pow(i / 7, 1.8); s += `<rect x="-400" y="${r1(yy)}" width="1100" height=".6" fill="#000" opacity=".22"/>`; }
  return s;
};
/* table seen from the side, top edge at y */
DRAW.table = (e, c) => {
  const col = e.c || '#6b4b33', y = e.y;
  return woodGrain(c, -10, y, 320, c.h - y + 10, col, e.seed || 5) + `<rect x="-10" y="${y}" width="320" height="2" fill="${shade(col, .35)}" opacity=".6"/><rect x="-10" y="${y}" width="320" height="${r1((c.h - y) * .9)}" fill="${lg(c, [[0, '#fff', .1], [1, '#000', .25]])}"/>`;
};
/* table seen from straight above, filling the frame */
DRAW.tabletop = (e, c) => {
  const col = e.c || '#7a5536';
  let s = '';
  for (let i = 0; i < 4; i++) s += woodGrain(c, -10, -10 + i * 55, 320, 55, shade(col, (i % 2 ? -.06 : .04)), 10 + i) + `<rect x="-10" y="${-10 + i * 55}" width="320" height="1.2" fill="#000" opacity=".4"/>`;
  return s + `<rect x="-10" y="-10" width="320" height="220" fill="${rg(c, [[0, '#fff3dc', .14], [1, '#000', .2]], .3, .3, .9)}"/>`;
};
DRAW.mug = (e, c) => {
  const { x, y } = e, s = e.s || 1, col = e.c || '#e9e4da', w = 22 * s, h = 26 * s, L = lightDir(c, x);
  let o = shadowEl(c, x + L * -6 * s, y, w * 1.1, 3 * s, .35);
  o += `<path d="M${r1(x + w * .95)},${r1(y - h * .78)} q${r1(10 * s)},0 ${r1(10 * s)},${r1(9 * s)} q0,${r1(9 * s)} ${r1(-10 * s)},${r1(9 * s)}" stroke="${shade(col, -.15)}" stroke-width="${r1(3.2 * s)}" fill="none"/>`;
  o += `<path d="M${r1(x - w)},${r1(y - h)} L${r1(x - w * .95)},${r1(y - 2 * s)} Q${r1(x)},${r1(y + 3 * s)} ${r1(x + w * .95)},${r1(y - 2 * s)} L${r1(x + w)},${r1(y - h)} Z" fill="${lg(c, L < 0 ? [[0, shade(col, .1)], [.4, col], [1, shade(col, -.4)]] : [[0, shade(col, -.4)], [.6, col], [1, shade(col, .1)]], 0, 0, 1, 0)}"/>`;
  o += `<ellipse cx="${x}" cy="${r1(y - h)}" rx="${r1(w)}" ry="${r1(4 * s)}" fill="${shade(col, -.1)}"/><ellipse cx="${x}" cy="${r1(y - h + .6 * s)}" rx="${r1(w * .88)}" ry="${r1(3.2 * s)}" fill="${e.drink || '#3a2316'}"/>`;
  if (e.steam) {
    const R = srng(x + y);
    let st = '';
    for (let k = 0; k < 4; k++) {
      const sx = x + (R() - .5) * w, top = y - h - (40 + R() * 30) * s;
      st += `<path d="M${r1(sx)},${r1(y - h - 2)} C${r1(sx - 10 * s)},${r1(y - h - 18 * s)} ${r1(sx + 12 * s)},${r1(y - h - 30 * s)} ${r1(sx - 2 * s)},${r1((y - h + top) / 2)} S${r1(sx + 8 * s)},${r1(top + 10 * s)} ${r1(sx + (R() - .5) * 10 * s)},${r1(top)}" stroke="#fffaf0" stroke-width="${r1((3 + R() * 3) * s)}" fill="none" stroke-linecap="round" opacity="${r1((.25 + R() * .25) * 100) / 100}"/>`;
    }
    o += `<g filter="${BLUR(c, 1.6 * s)}">${st}</g>`;
  }
  return o;
};
DRAW.keys = (e, c) => {
  const { x, y } = e, s = e.s || 1, metal = lg(c, [[0, '#f4f1ea'], [.45, '#b9b4a8'], [.55, '#8e897e'], [1, '#d8d3c8']], 0, 0, 1, 1);
  const brass = lg(c, [[0, '#f3d98d'], [.5, '#b48a3c'], [1, '#e6c370']], 0, 0, 1, 1);
  const key = (ang, col, len) => `<g transform="translate(${x},${y}) rotate(${ang}) scale(${s})"><g transform="translate(3,4)" opacity=".45" filter="${BLUR(c, 2)}"><circle cx="34" cy="0" r="11" fill="#000"/><rect x="40" y="-4" width="${len}" height="8" fill="#000"/></g><circle cx="34" cy="0" r="11" fill="${col}"/><circle cx="30" cy="0" r="3" fill="#2a1d14"/><path d="M44,-4 H${44 + len} L${48 + len},0 L${44 + len},4 H${36 + len} l-3,4 l-3,-4 h-6 l-3,5 l-3,-5 H44 Z" fill="${col}"/></g>`;
  return `<circle cx="${x}" cy="${y}" r="${r1(18 * s)}" fill="none" stroke="#000" stroke-opacity=".35" stroke-width="${r1(4 * s)}" transform="translate(3,4)" filter="${BLUR(c, 2)}"/><circle cx="${x}" cy="${y}" r="${r1(18 * s)}" fill="none" stroke="${metal}" stroke-width="${r1(3 * s)}"/>` + key(-20, metal, 52) + key(35, brass, 44) + key(110, metal, 40);
};
/* sunlight patch with leaf shadows on a wall */
DRAW.leafshadow = (e, c) => {
  const R = srng(e.seed || 3);
  let sh = '';
  for (let k = 0; k < 9; k++) {
    const x = 110 + R() * 150, y = 30 + R() * 130, a = R() * 180, rx = 16 + R() * 18;
    sh += `<path d="M${x},${y} m${-rx},0 q${rx},${-rx * .7} ${rx * 2},0 q${-rx},${rx * .7} ${-rx * 2},0 Z" transform="rotate(${r1(a)} ${r1(x)} ${r1(y)})"/><path d="M${r1(x)},${r1(y)} L${r1(x - 30 + R() * 60)},${r1(y + 40 + R() * 40)}" stroke="#000" stroke-width="2" />`;
  }
  return `<path d="M90,10 L290,0 L300,190 L120,200 Z" fill="#fff0cc" opacity=".55" filter="${BLUR(c, 3)}"/><g fill="#4a3b2a" stroke="#4a3b2a" opacity=".45" filter="${BLUR(c, 1.6)}">${sh}</g>`;
};
DRAW.drops = (e, c) => {
  const R = srng(9);
  let s = `<rect x="-10" y="-10" width="320" height="220" fill="${lg(c, [[0, '#24404a'], [.5, '#3c6670'], [1, '#18262c']], 0, 0, 1, 1)}"/>`;
  s += `<g filter="${BLUR(c, 10)}"><circle cx="70" cy="60" r="40" fill="#e3b25c" opacity=".5"/><circle cx="230" cy="140" r="55" fill="#7fb6c8" opacity=".45"/><circle cx="200" cy="40" r="25" fill="#fff" opacity=".3"/></g>`;
  for (let k = 0; k < 34; k++) {
    const x = R() * 300, y = R() * 200, r = 3 + Math.pow(R(), 2) * 16;
    s += `<g><ellipse cx="${r1(x + r * .15)}" cy="${r1(y + r * .2)}" rx="${r1(r)}" ry="${r1(r * .92)}" fill="#000" opacity=".25"/><ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${r1(r)}" ry="${r1(r * .92)}" fill="${rg(c, [[0, '#cfe7ee', .15], [.75, '#9cc7d2', .25], [1, '#0b1418', .7]], .45, .4, .6)}"/><ellipse cx="${r1(x - r * .35)}" cy="${r1(y - r * .4)}" rx="${r1(r * .28)}" ry="${r1(r * .18)}" fill="#fff" opacity=".85"/><path d="M${r1(x - r * .6)},${r1(y + r * .5)} Q${r1(x)},${r1(y + r * .85)} ${r1(x + r * .6)},${r1(y + r * .5)}" stroke="#e9f6fa" stroke-width="${r1(r * .08)}" fill="none" opacity=".5"/></g>`;
  }
  return s;
};
DRAW.mirror = (e, c) => {
  const cid = c.id + 'mi' + (c.n++), { x, y, w, h } = e;
  c.defs.push(`<clipPath id="${cid}"><ellipse cx="${x}" cy="${y}" rx="${w / 2}" ry="${h / 2}"/></clipPath>`);
  const k = c; // reflection drawn inside the same context
  const refl = DRAW.room({ c: '#7a6f66', fy: 170, win: 'right' }, k) + DRAW.figure({ x: x + 6, y: y + 200, s: .9, shirt: '#2f3b4f', light: 'right', wallShadow: false }, k) + `<rect x="${x + 18}" y="${y + 22}" width="14" height="24" rx="2" fill="#1b1d22" transform="rotate(-8 ${x + 25} ${y + 34})"/><ellipse cx="${x + 24}" cy="${y + 46}" rx="6" ry="5" fill="#c99a7c"/>`;
  return shadowEl(c, x + 8, y + 6, w * .55, h * .52, .35) + `<ellipse cx="${x}" cy="${y}" rx="${w / 2 + 6}" ry="${h / 2 + 6}" fill="${lg(c, [[0, '#e3c88a'], [.5, '#9c7a3c'], [1, '#d9b870']], 0, 0, 1, 1)}"/><g clip-path="url(#${cid})">${refl}<rect x="-400" y="-400" width="1100" height="1100" fill="${lg(c, [[0, '#fff', .18], [.5, '#fff', 0], [1, '#fff', .08]], 0, 0, 1, 1)}"/></g>`;
};
DRAW.knit = (e, c) => {
  const col = e.c || '#b0463c';
  let s = `<rect x="-10" y="-10" width="320" height="220" fill="${shade(col, -.45)}"/>`;
  for (let y = -6, j = 0; y < 210; y += 11, j++) for (let x = -6 + (j % 2) * 0; x < 310; x += 14) {
    for (const sgn of [-1, 1]) s += `<path d="M${x + 7},${y + 12} Q${x + 7 + sgn * 7},${y + 9} ${x + 7 + sgn * 6.5},${y} Q${x + 7 + sgn * 2},${y + 3} ${x + 7},${y + 12} Z" fill="${lg(c, [[0, shade(col, .25)], [.5, col], [1, shade(col, -.3)]], sgn < 0 ? 1 : 0, 0, sgn < 0 ? 0 : 1, 1)}"/>`;
  }
  return s + `<rect x="-10" y="-10" width="320" height="220" fill="${lg(c, [[0, '#fff', .12], [1, '#000', .3]], 0, 0, 1, 1)}"/>`;
};
DRAW.door = (e, c) => {
  const { x, y } = e, w = e.w || 70, h = e.h || 140, col = e.c || '#2f6c8e', fr = e.fr || '#e8e2d6';
  let s = `<rect x="${x - w / 2 - 8}" y="${y - h - 8}" width="${w + 16}" height="${h + 8}" fill="${fr}"/><rect x="${x - w / 2 - 8}" y="${y - h - 8}" width="${w + 16}" height="${h + 8}" fill="${lg(c, [[0, '#000', 0], [1, '#000', .25]], 0, 0, 1, 0)}"/>`;
  s += `<rect x="${x - w / 2}" y="${y - h}" width="${w}" height="${h}" fill="${lg(c, [[0, shade(col, .15)], [.6, col], [1, shade(col, -.3)]], 0, 0, 1, 0)}"/>`;
  for (const [px, py, pw, ph] of [[.12, .06, .33, .38], [.55, .06, .33, .38], [.12, .52, .33, .4], [.55, .52, .33, .4]]) {
    const X = x - w / 2 + w * px, Y = y - h + h * py, W = w * pw, H = h * ph;
    s += `<rect x="${r1(X)}" y="${r1(Y)}" width="${r1(W)}" height="${r1(H)}" fill="${shade(col, -.12)}"/><path d="M${r1(X)},${r1(Y + H)} V${r1(Y)} H${r1(X + W)}" stroke="#000" stroke-opacity=".35" fill="none"/><path d="M${r1(X + W)},${r1(Y)} V${r1(Y + H)} H${r1(X)}" stroke="#fff" stroke-opacity=".25" fill="none"/>`;
  }
  s += `<circle cx="${x + w * .36}" cy="${y - h * .47}" r="3" fill="${rg(c, [[0, '#fff2c0'], [1, '#9a7a2e']], .35, .35, .7)}"/>`;
  s += `<rect x="${x - w / 2 - 14}" y="${y}" width="${w + 28}" height="6" fill="#9a958b"/><rect x="${x - w / 2 - 14}" y="${y}" width="${w + 28}" height="1.5" fill="#d8d3c8"/>`;
  return s;
};
DRAW.stonewall = (e, c) => {
  const col = e.c || '#b6aa98', R = srng(e.seed || 4);
  let s = `<rect x="-10" y="-10" width="320" height="${e.y + 10}" fill="${col}"/>`;
  for (let y = -10, row = 0; y < e.y; y += 13, row++) for (let x = -20 + (row % 2) * 14; x < 310; x += 28) {
    s += `<rect x="${x + .8}" y="${y + .8}" width="26.4" height="11.4" rx="1.5" fill="${shade(col, (R() - .5) * .25)}"/>`;
  }
  return s + `<rect x="-10" y="-10" width="320" height="${e.y + 10}" fill="${lg(c, [[0, '#fff', .1], [1, '#000', .25]], 0, 0, 1, 1)}"/>`;
};
DRAW.pavement = (e, c) => {
  const col = e.c || '#8d8a84', y0 = e.y ?? -10;
  let s = `<rect x="-10" y="${y0}" width="320" height="${210 - y0}" fill="${lg(c, [[0, shade(col, .08)], [1, shade(col, -.25)]], 0, 0, 0, 1)}"/>`;
  const R = srng(e.seed || 6);
  for (let i = 0; i < 400; i++) s += `<circle cx="${r1(R() * 300)}" cy="${r1(y0 + R() * (200 - y0))}" r="${r1(.3 + R() * .9)}" fill="${R() > .5 ? '#000' : '#fff'}" opacity=".12"/>`;
  if (e.slabs) for (let x = -10; x < 310; x += 75) s += `<rect x="${x}" y="${y0}" width="1.2" height="${210 - y0}" fill="#000" opacity=".25"/>`;
  return s;
};
DRAW.crack = (e, c) => {
  const R = srng(e.seed || 2);
  let d = `M${e.x0},${e.y0}`, x = e.x0, y = e.y0;
  const n = 14;
  for (let i = 1; i <= n; i++) { x = e.x0 + (e.x1 - e.x0) * i / n + (R() - .5) * 10; y = e.y0 + (e.y1 - e.y0) * i / n + (R() - .5) * 8; d += ` L${r1(x)},${r1(y)}`; }
  return `<path d="${d}" stroke="#1a1815" stroke-width="3" fill="none" stroke-linejoin="round"/><path d="${d}" stroke="#fff" stroke-width=".8" fill="none" opacity=".25" transform="translate(0,1.6)"/>`;
};
DRAW.sprout = (e, c) => {
  const { x, y } = e, s = e.s || 1, g = lg(c, [[0, '#9fd16a'], [1, '#3f7a2c']], 0, 0, 1, 1);
  const leaf = (a, l) => `<path d="M0,0 Q${l * .45},${-l * .5} ${l},0 Q${l * .45},${l * .35} 0,0 Z" fill="${g}" transform="translate(${x},${r1(y - 22 * s)}) rotate(${a}) scale(${s})"/><path d="M0,0 L${l * .9},0" stroke="#2e5a20" stroke-width=".6" transform="translate(${x},${r1(y - 22 * s)}) rotate(${a}) scale(${s})"/>`;
  return shadowEl(c, x + 8 * s, y, 14 * s, 3 * s, .3) + `<path d="M${x},${y} Q${x - 2 * s},${r1(y - 12 * s)} ${x},${r1(y - 22 * s)}" stroke="#4d8a33" stroke-width="${r1(2.2 * s)}" fill="none"/>` + leaf(-150, 20) + leaf(-30, 24) + leaf(-95, 14);
};
DRAW.bench = (e, c) => {
  const { x, y } = e, s = e.s || 1, wood = e.c || '#7a5233', iron = '#25262a', w = 70 * s;
  let o = shadowEl(c, x + 6 * s, y + 1, w * .6, 4 * s, .35);
  o += `<path d="M${x - w / 2 + 4 * s},${y} L${x - w / 2 + 8 * s},${y - 16 * s} M${x + w / 2 - 4 * s},${y} L${x + w / 2 - 8 * s},${y - 16 * s} M${x - w / 2 + 8 * s},${y - 16 * s} L${x - w / 2 + 4 * s},${y - 38 * s} M${x + w / 2 - 8 * s},${y - 16 * s} L${x + w / 2 - 4 * s},${y - 38 * s}" stroke="${iron}" stroke-width="${r1(2.6 * s)}" fill="none"/>`;
  for (let i = 0; i < 3; i++) o += `<rect x="${r1(x - w / 2)}" y="${r1(y - 18 * s + i * 2.6 * s)}" width="${r1(w)}" height="${r1(2.2 * s)}" fill="${shade(wood, i * -.1)}"/>`;
  for (let i = 0; i < 3; i++) o += `<rect x="${r1(x - w / 2 + 1 * s)}" y="${r1(y - 38 * s + i * 5 * s)}" width="${r1(w - 2 * s)}" height="${r1(3.6 * s)}" fill="${lg(c, [[0, shade(wood, .15)], [1, shade(wood, -.2)]])}"/>`;
  return o;
};
/* looking straight up into a tree */
DRAW.canopyup = (e, c) => {
  const R = srng(8);
  let s = `<rect x="-10" y="-10" width="320" height="220" fill="${rg(c, [[0, '#e8f1f6'], [.6, '#9fc3dc'], [1, '#5d8fb8']], .5, .5, .7)}"/>`;
  let br = '', lv = '';
  for (let k = 0; k < 9; k++) {
    const a = k / 9 * 6.283 + R() * .3, ex = 150 + Math.cos(a) * 220, ey = 100 + Math.sin(a) * 160;
    br += `<path d="M150,100 Q${r1(150 + Math.cos(a + .3) * 70)},${r1(100 + Math.sin(a + .3) * 60)} ${r1(ex)},${r1(ey)}" stroke="#2b2219" stroke-width="${r1(9 - k * .4)}" fill="none" stroke-linecap="round"/>`;
  }
  for (let k = 0; k < 130; k++) {
    const a = R() * 6.283, d = 60 + R() * 150, x = 150 + Math.cos(a) * d * 1.3, y = 100 + Math.sin(a) * d;
    lv += `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(8 + R() * 14)}" fill="${['#2f5a2c', '#3f7334', '#5c8f3e', '#24461f'][k % 4]}" opacity=".92"/>`;
  }
  return s + `<g filter="${ROUGH(c, 6, .12)}">${lv}</g>` + br + `<circle cx="150" cy="100" r="16" fill="${rg(c, [[0, '#4a3a2b'], [1, '#1d160f']])}"/>`;
};
/* 2×2 collage of little scenes */
DRAW.tiles = (e, c) => {
  let s = '<rect x="-10" y="-10" width="320" height="220" fill="#111"/>';
  e.list.forEach((els, i) => {
    const tx = (i % 2) * 151, ty = Math.floor(i / 2) * 101, cid = c.id + 'ti' + (c.n++);
    c.defs.push(`<clipPath id="${cid}"><rect x="0" y="0" width="300" height="200"/></clipPath>`);
    s += `<g transform="translate(${tx},${ty}) scale(.4967,.495)"><g clip-path="url(#${cid})">${drawEls(els, c)}</g></g>`;
  });
  return s;
};
/* railing that runs from the near corner toward (vx, vy) */
DRAW.railing = (e, c) => {
  const { vx, vy } = e, col = e.c || '#3a3d42';
  let s = `<path d="M-20,150 L${vx},${vy} L${vx},${vy + 3} L-20,214 Z" fill="${lg(c, [[0, '#000', 0], [1, '#000', .15]])}"/>`;
  s += `<path d="M-30,118 L${vx},${vy - 1}" stroke="${col}" stroke-width="7" stroke-linecap="round"/><path d="M-30,116 L${vx},${vy - 1.6}" stroke="#fff" stroke-width="1.4" opacity=".25"/><path d="M-30,160 L${vx},${vy + 1.4}" stroke="${col}" stroke-width="3"/>`;
  for (let k = 0; k < 16; k++) {
    const u = 1 - Math.pow(.82, k), x = -30 + (vx + 30) * u, yt = 118 + (vy - 1 - 118) * u, yb = 210 + (vy + 4 - 210) * u;
    s += `<rect x="${r1(x - 2.5 * (1 - u))}" y="${r1(yt)}" width="${r1(Math.max(.4, 5 * (1 - u)))}" height="${r1(yb - yt)}" fill="${col}"/>`;
  }
  return s;
};
DRAW.flags = (e, c) => {
  const cols = ['#d9483b', '#f0c257', '#3f86c6', '#f4efe6', '#3fa06b'];
  let s = `<path d="M-10,${e.y0} Q150,${e.y0 + 40} 310,${e.y1}" stroke="#2a2a2a" stroke-width="1.2" fill="none"/>`;
  for (let k = 0; k < 12; k++) {
    const t = (k + .5) / 12, x = -10 + 320 * t, y = (1 - t) * (1 - t) * e.y0 + 2 * (1 - t) * t * (e.y0 + 40) + t * t * e.y1, w = 22, fl = 6 + (k % 3) * 3;
    s += `<path d="M${r1(x - w / 2)},${r1(y)} L${r1(x + w / 2)},${r1(y)} Q${r1(x + 4 + fl)},${r1(y + 18)} ${r1(x + fl)},${r1(y + 30)} Q${r1(x - 2)},${r1(y + 16)} ${r1(x - w / 2)},${r1(y)} Z" fill="${lg(c, [[0, shade(cols[k % 5], .15)], [1, shade(cols[k % 5], -.25)]], 0, 0, 1, 1)}"/>`;
  }
  return s;
};
/* hollow sign frame on two posts */
DRAW.signframe = (e, c) => {
  const { x, y, w, h } = e, col = e.c || '#e3e0d6';
  return `<rect x="${x - w / 2 + 10}" y="${y}" width="6" height="${200 - y}" fill="#2c2e33"/><rect x="${x + w / 2 - 16}" y="${y}" width="6" height="${200 - y}" fill="#2c2e33"/>` +
    `<path fill-rule="evenodd" d="M${x - w / 2},${y - h} h${w} v${h} h${-w} Z M${x - w / 2 + 9},${y - h + 9} h${w - 18} v${h - 18} h${-(w - 18)} Z" fill="${lg(c, [[0, shade(col, .1)], [1, shade(col, -.25)]], 0, 0, 1, 1)}"/>` +
    `<rect x="${x - w / 2 + 9}" y="${y - h + 9}" width="${w - 18}" height="2" fill="#000" opacity=".3"/>`;
};
DRAW.bigwall = (e, c) => {
  const col = e.c || '#c9c2b6', y = e.y;
  let s = `<rect x="-10" y="-10" width="320" height="${y + 10}" fill="${lg(c, [[0, shade(col, .1)], [1, shade(col, -.12)]], 0, 0, 1, 1)}"/>`;
  for (let x = 0; x < 300; x += 60) s += `<rect x="${x}" y="-10" width="1" height="${y + 10}" fill="#000" opacity=".15"/>`;
  for (let yy = 25; yy < y; yy += 40) s += `<rect x="-10" y="${yy}" width="320" height="1" fill="#000" opacity=".12"/>`;
  for (let x = 30; x < 300; x += 60) for (let yy = 12; yy < y; yy += 40) s += `<circle cx="${x}" cy="${yy}" r="1.3" fill="#000" opacity=".2"/>`;
  return s + `<rect x="-10" y="${y}" width="320" height="${210 - y}" fill="${lg(c, [[0, '#8f8a82'], [1, '#5f5b55']])}"/>`;
};
DRAW.stairs = (e, c) => {
  let s = '';
  for (let k = -4; k < 16; k++) {
    const x = k * 22;
    s += `<path d="M${x},-10 L${x + 22},-10 L${x + 22 - 60},210 L${x - 60},210 Z" fill="${k % 2 ? '#bdb6aa' : '#b3ab9e'}"/><path d="M${x + 16},-10 L${x + 22},-10 L${x - 38},210 L${x - 44},210 Z" fill="#000" opacity=".28"/>`;
  }
  return s + `<rect x="-10" y="-10" width="320" height="220" fill="${lg(c, [[0, '#fff', .12], [1, '#000', .25]], 0, 0, 1, 1)}"/>`;
};
/* a person seen from straight above */
DRAW.topperson = (e, c) => {
  const { x, y } = e, s = e.s || 1, coat = e.coat || '#c4473a';
  return `<ellipse cx="${x + 9 * s}" cy="${y + 7 * s}" rx="${r1(12 * s)}" ry="${r1(5 * s)}" fill="#000" opacity=".35" transform="rotate(30 ${x} ${y})" filter="${BLUR(c, 1.5)}"/>` +
    `<ellipse cx="${x - 2 * s}" cy="${y + 6 * s}" rx="${r1(2.4 * s)}" ry="${r1(4.5 * s)}" fill="#222"/><ellipse cx="${x + 2.5 * s}" cy="${y - 6 * s}" rx="${r1(2.4 * s)}" ry="${r1(4.5 * s)}" fill="#222"/>` +
    `<ellipse cx="${x}" cy="${y}" rx="${r1(5 * s)}" ry="${r1(9 * s)}" fill="${rg(c, [[0, shade(coat, .2)], [1, shade(coat, -.25)]])}"/><circle cx="${x}" cy="${y}" r="${r1(3.6 * s)}" fill="${rg(c, [[0, '#5a3b26'], [1, '#2a1a10']], .4, .4, .6)}"/>`;
};
DRAW.crosswalk = (e, c) => {
  let s = `<rect x="-10" y="-10" width="320" height="220" fill="${lg(c, [[0, '#4a4b4f'], [1, '#34353a']], 0, 0, 1, 1)}"/>`;
  const R = srng(5);
  for (let i = 0; i < 500; i++) s += `<circle cx="${r1(R() * 300)}" cy="${r1(R() * 200)}" r="${r1(.3 + R() * .8)}" fill="${R() > .5 ? '#000' : '#fff'}" opacity=".12"/>`;
  for (let k = 0; k < 7; k++) s += `<rect x="${32 + k * 34}" y="40" width="20" height="120" fill="#e9e6de" opacity=".92"/><rect x="${32 + k * 34}" y="40" width="20" height="120" fill="${lg(c, [[0, '#000', 0], [1, '#000', .15]])}"/>`;
  return s;
};
/* lit windows on a facade, one different */
DRAW.windowgrid = (e, c) => {
  const col = e.c || '#2d3240', odd = e.odd || [3, 2], night = e.night !== false, R = srng(3);
  let s = `<rect x="-10" y="-10" width="320" height="220" fill="${lg(c, [[0, shade(col, .1)], [1, shade(col, -.2)]], 0, 0, 1, 1)}"/>`;
  for (let j = 0; j < 5; j++) for (let i = 0; i < 7; i++) {
    const x = 12 + i * 41, y = 10 + j * 39, on = (i === odd[0] && j === odd[1]) || (e.more && ((i * 7 + j * 3) % 5 === 1));
    s += `<rect x="${x - 2}" y="${y - 2}" width="30" height="31" fill="${shade(col, -.35)}"/><rect x="${x}" y="${y}" width="26" height="27" fill="${on ? lg(c, [[0, '#ffe2a6'], [1, '#e89b4a']]) : lg(c, [[0, night ? '#3b4560' : '#7d93ad'], [1, night ? '#1c2234' : '#45566c']], 0, 0, 1, 1)}"/><rect x="${x + 12}" y="${y}" width="2" height="27" fill="${shade(col, -.2)}"/>`;
    if (on) s += `<rect x="${x - 8}" y="${y - 8}" width="42" height="43" fill="#ffd08a" opacity=".35" filter="${BLUR(c, 5)}"/><path d="M${x + 4},${y + 27} q4,-12 8,-12 q4,0 6,12 Z" fill="#3a2418" opacity=".7"/>`;
  }
  return s;
};
/* shop window: display behind glass with the street reflected on it */
DRAW.shopwindow = (e, c) => {
  let s = `<rect x="-10" y="-10" width="320" height="220" fill="#1a1a1e"/>`;
  s += `<rect x="20" y="20" width="260" height="160" fill="${rg(c, [[0, '#f3d9a8'], [1, '#8a6a46']], .5, .35, .8)}"/>`;
  s += `<rect x="40" y="130" width="220" height="50" fill="#5a3b28"/><rect x="60" y="100" width="40" height="30" rx="3" fill="#c9473c"/><rect x="190" y="90" width="30" height="40" rx="3" fill="#2d5f8a"/>`;
  s += DRAW.figure({ x: 150, y: 175, s: .5, shirt: '#e8e0d2', skin: '#e8e2d8', hair: '#e8e2d8', wallShadow: false }, c);
  s += `<g opacity=".35" filter="${BLUR(c, .8)}">${DRAW.skyline({ y: 120, seed: 4, s: .9, c: '#8fa6c4', lit: .05 }, c)}${DRAW.person({ x: 70, y: 175, h: 70, f: 1, coat: '#3d5f7a' }, c)}</g>`;
  s += `<path d="M20,20 L110,20 L60,180 L20,180 Z" fill="#fff" opacity=".07"/><rect x="10" y="10" width="280" height="10" fill="#2b2c30"/><rect x="10" y="180" width="280" height="20" fill="#2b2c30"/><rect x="10" y="10" width="10" height="190" fill="#2b2c30"/><rect x="280" y="10" width="10" height="190" fill="#2b2c30"/>`;
  return s;
};
DRAW.neon = (e, c) => {
  const col = e.c || '#ff4f9a', fs = e.s || 34;
  const t = `<text x="${e.x}" y="${e.y}" font-family="Futura, 'Avenir Next', sans-serif" font-size="${fs}" font-weight="600" text-anchor="middle" letter-spacing="2" fill="none" stroke-linejoin="round"`;
  return `<rect x="${e.x - fs * 1.8}" y="${e.y - fs * 1.05}" width="${fs * 3.6}" height="${fs * 1.4}" rx="4" fill="#15161c"/>${t} stroke="${col}" stroke-width="7" opacity=".55" filter="${BLUR(c, 6)}">${e.txt}</text>${t} stroke="${col}" stroke-width="3">${e.txt}</text>${t} stroke="#fff" stroke-width="1" opacity=".85">${e.txt}</text>` +
    `<ellipse cx="${e.x}" cy="${e.y + fs * .7}" rx="${fs * 3}" ry="${fs}" fill="${col}" opacity=".12" filter="${BLUR(c, 10)}"/>`;
};
/* one-point perspective tunnel with lights */
DRAW.tunnel = (e, c) => {
  const vx = 150, vy = 96;
  let s = `<rect x="-10" y="-10" width="320" height="220" fill="#202329"/>`;
  s += `<path d="M-10,-10 L${vx - 22},${vy - 16} L${vx + 22},${vy - 16} L310,-10 Z" fill="${lg(c, [[0, '#16181d'], [1, '#3a3e47']], 0, 0, 0, 1)}"/>`;
  s += `<path d="M-10,210 L${vx - 22},${vy + 16} L${vx + 22},${vy + 16} L310,210 Z" fill="${lg(c, [[0, '#6b6e75'], [1, '#2b2d32']], 0, 0, 0, 1)}"/>`;
  s += `<path d="M-10,-10 L${vx - 22},${vy - 16} L${vx - 22},${vy + 16} L-10,210 Z" fill="${lg(c, [[0, '#2f333b'], [1, '#4a4e57']], 0, 0, 1, 0)}"/><path d="M310,-10 L${vx + 22},${vy - 16} L${vx + 22},${vy + 16} L310,210 Z" fill="${lg(c, [[0, '#4a4e57'], [1, '#2f333b']], 0, 0, 1, 0)}"/>`;
  s += `<rect x="${vx - 22}" y="${vy - 16}" width="44" height="32" fill="${rg(c, [[0, '#fff8e6'], [1, '#e2d3b0']])}"/>`;
  for (let k = 0; k < 9; k++) {
    const u = 1 - Math.pow(.72, k + 1), x = -10 + (vx - 22 + 10) * u, y = -10 + (vy - 16 + 10) * u, x2 = 310 - (310 - vx - 22) * u, w = 10 * (1 - u) + 1;
    s += `<rect x="${r1(x)}" y="${r1(y - w * .3)}" width="${r1(x2 - x)}" height="${r1(w * .35)}" fill="#fff6d8" opacity=".85"/>`;
  }
  return s;
};
/* looking out of a dark doorway into a bright street */
DRAW.doorway = (e, c) => {
  const { x0, x1, y0 } = e, cid = c.id + 'dw' + (c.n++);
  c.defs.push(`<clipPath id="${cid}"><path clip-rule="evenodd" d="M-10,-10 H310 V210 H-10 Z M${x0},${y0} H${x1} V200 H${x0} Z"/></clipPath>`);
  return `<g clip-path="url(#${cid})"><rect x="-10" y="-10" width="320" height="220" fill="${lg(c, [[0, '#2a221d'], [1, '#14110f']], 0, 0, 1, 0)}"/><rect x="${x0 - 6}" y="${y0 - 6}" width="${x1 - x0 + 12}" height="${206 - y0}" fill="none" stroke="#4a3b30" stroke-width="6"/><rect x="${x0 - 30}" y="${y0 - 30}" width="${x1 - x0 + 60}" height="${230 - y0}" fill="#ffe4b8" opacity=".08" filter="${BLUR(c, 10)}"/></g>`;
};
/* hard light: diagonal shadow stripes from a railing across a wall and steps */
DRAW.hardlight = (e, c) => {
  let s = `<rect x="-10" y="-10" width="320" height="220" fill="${lg(c, [[0, '#f2dfbf'], [1, '#d9bd92']], 0, 0, 1, 1)}"/>`;
  for (let k = -6; k < 16; k++) s += `<path d="M${k * 26},-10 L${k * 26 + 11},-10 L${k * 26 + 11 + 120},210 L${k * 26 + 120},210 Z" fill="#1d1712" opacity=".88"/>`;
  s += `<path d="M-10,130 L310,40 L310,58 L-10,148 Z" fill="#1d1712" opacity=".88"/>`;
  return s;
};
DRAW.wheel = (e, c) => {
  const { x, y, r } = e, blur = e.blur;
  let s = `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#151515" stroke-width="${r1(r * .14)}"/><circle cx="${x}" cy="${y}" r="${r1(r * .9)}" fill="none" stroke="${lg(c, [[0, '#e8e8e8'], [.5, '#8a8d92'], [1, '#d8d8d8']], 0, 0, 1, 1)}" stroke-width="${r1(r * .06)}"/>`;
  for (let k = 0; k < 32; k++) { const a = k * Math.PI / 16, a2 = a + (k % 2 ? .35 : -.35); s += `<line x1="${r1(x + Math.cos(a2) * r * .08)}" y1="${r1(y + Math.sin(a2) * r * .08)}" x2="${r1(x + Math.cos(a) * r * .87)}" y2="${r1(y + Math.sin(a) * r * .87)}" stroke="#c9ccd1" stroke-width="${r1(Math.max(.4, r * .008))}"/>`; }
  s += `<circle cx="${x}" cy="${y}" r="${r1(r * .09)}" fill="${rg(c, [[0, '#f2f2f2'], [1, '#55585e']], .35, .35, .7)}"/>`;
  for (let k = 0; k < 40; k++) { const a = k * Math.PI / 20; s += `<rect x="${r1(x + Math.cos(a) * r * 1.02 - 1)}" y="${r1(y + Math.sin(a) * r * 1.02 - 1)}" width="2" height="2" fill="#0a0a0a" transform="rotate(${r1(a * 57.3)} ${r1(x + Math.cos(a) * r * 1.02)} ${r1(y + Math.sin(a) * r * 1.02)})"/>`; }
  return blur ? `<g filter="${BLUR(c, blur)}" opacity=".85">${s}</g>` : s;
};
DRAW.leafmacro = (e, c) => {
  let s = `<rect x="-10" y="-10" width="320" height="220" fill="${rg(c, [[0, '#f6f0c8'], [.5, '#a9c86a'], [1, '#2f4a22']], .55, .45, .8)}"/>`;
  const g = rg(c, [[0, '#d8ef8a'], [.6, '#8cbf3f'], [1, '#4c7d22']], .45, .45, .7);
  s += `<path d="M-30,190 Q60,-20 330,10 Q250,200 -30,190 Z" fill="${g}"/>`;
  s += `<path d="M-30,190 Q140,110 330,10" stroke="#f3f8d0" stroke-width="3" fill="none" opacity=".8"/>`;
  for (let k = 1; k < 10; k++) {
    const t = k / 10, mx = -30 + 360 * t, my = 190 - 180 * t + Math.sin(t * Math.PI) * -45;
    s += `<path d="M${r1(mx)},${r1(my)} Q${r1(mx + 10)},${r1(my - 45)} ${r1(mx + 40)},${r1(my - 70)}" stroke="#eaf5c0" stroke-width="1.3" fill="none" opacity=".6"/><path d="M${r1(mx)},${r1(my)} Q${r1(mx + 30)},${r1(my + 25)} ${r1(mx + 50)},${r1(my + 55)}" stroke="#eaf5c0" stroke-width="1.3" fill="none" opacity=".6"/>`;
  }
  return s;
};
/* a path through woods toward light */
DRAW.forest = (e, c) => {
  let s = `<rect x="-10" y="-10" width="320" height="220" fill="${rg(c, [[0, '#fbf1cf'], [.35, '#b8c78a'], [1, '#2c3d24']], .5, .42, .7)}"/>`;
  s += `<path d="M110,210 Q140,140 148,104 L156,104 Q168,140 210,210 Z" fill="${lg(c, [[0, '#d8c79a'], [1, '#7a6646']])}"/>`;
  const R = srng(11);
  for (let k = 0; k < 14; k++) {
    const side = k % 2 ? 1 : -1, d = R(), x = 150 + side * (18 + d * 150), w = 3 + d * 16, col = mix('#9aa88a', '#1f2a1a', d);
    s += `<rect x="${r1(x - w / 2)}" y="-10" width="${r1(w)}" height="${r1(112 + d * 110)}" fill="${col}"/>`;
  }
  s += `<g filter="${ROUGH(c, 5, .1)}" opacity=".9">${Array.from({ length: 30 }, () => `<circle cx="${r1(R() * 300)}" cy="${r1(R() * 60 - 10)}" r="${r1(14 + R() * 20)}" fill="${['#2c4a26', '#3d5f2f', '#56783b'][Math.floor(R() * 3)]}"/>`).join('')}</g>`;
  return s + `<path d="M150,104 L60,-10 L80,-10 Z M150,104 L230,-10 L250,-10 Z" fill="#fff6d0" opacity=".18" filter="${BLUR(c, 4)}"/>`;
};
DRAW.bark = (e, c) => {
  const R = srng(13);
  let s = `<rect x="-10" y="-10" width="320" height="220" fill="#4a3e33"/>`;
  for (let k = 0; k < 26; k++) {
    const x = -10 + k * 13 + R() * 6;
    s += `<path d="M${r1(x)},-10 Q${r1(x + (R() - .5) * 14)},60 ${r1(x + (R() - .5) * 10)},110 T${r1(x + (R() - .5) * 12)},210" stroke="${k % 2 ? '#2a221b' : '#6b5a48'}" stroke-width="${r1(2 + R() * 5)}" fill="none" stroke-linecap="round"/>`;
  }
  s += `<g filter="${ROUGH(c, 8, .08)}"><path d="M150,200 Q140,120 200,90 Q260,70 310,120 L310,210 Z" fill="#5f8a32"/><path d="M190,150 Q210,110 260,100 Q290,96 310,130 L310,210 L200,210 Z" fill="#86ad45" opacity=".8"/></g>`;
  return s + `<rect x="-10" y="-10" width="320" height="220" fill="${lg(c, [[0, '#fff', .12], [.5, '#fff', 0], [1, '#000', .35]], 0, 0, 1, 0)}"/>`;
};
/* a stream turned silky by a long exposure */
DRAW.stream = (e, c) => {
  let s = `<rect x="-10" y="-10" width="320" height="220" fill="#2c3530"/>`;
  s += `<path d="M110,-10 Q150,60 120,110 Q90,160 140,210 L240,210 Q190,160 210,110 Q240,60 190,-10 Z" fill="${lg(c, [[0, '#e9f1f2'], [1, '#b9cfd4']])}" filter="${BLUR(c, 2.2)}"/>`;
  s += `<g filter="${BLUR(c, 1.4)}" opacity=".7">${[0, 1, 2, 3, 4].map((k) => `<path d="M${130 + k * 12},-10 Q${165 + k * 6},60 ${135 + k * 12},110 Q${105 + k * 14},160 ${150 + k * 16},210" stroke="#fff" stroke-width="2" fill="none"/>`).join('')}</g>`;
  for (const [x, y, w, h] of [[60, 120, 90, 50], [250, 90, 100, 60], [170, 190, 60, 26], [30, 30, 80, 40], [260, 10, 80, 40]]) s += DRAW.rock({ x, y, w, h, c: '#4d4a42' }, c) + `<path d="M${x - w * .3},${y - h * .8} Q${x},${y - h * 1.02} ${x + w * .25},${y - h * .85}" stroke="#7da04a" stroke-width="4" fill="none" opacity=".6"/>`;
  return s;
};
/* car light trails on a night road */
DRAW.trails = (e, c) => {
  let s = `<path d="M-10,210 Q150,150 170,96 L190,96 Q210,150 310,210 Z" fill="${lg(c, [[0, '#2b2d33'], [1, '#121317']])}"/>`;
  const tr = (off, col, w) => `<path d="M${-10 + off},214 Q${150 + off * .3},150 ${176 + off * .06},98" stroke="${col}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
  let g = '';
  for (let k = 0; k < 4; k++) g += tr(30 + k * 9, '#ff3b2f', 2.2) + tr(140 + k * 10, '#fff2d6', 2.4);
  s += `<g filter="${BLUR(c, 3)}" opacity=".8">${g}</g>${g}`;
  return s;
};
DRAW.streetlamp = (e, c) => {
  const { x, y, h } = e, top = y - h, col = '#202227', warm = e.warm || '#ffcf86';
  let s = '';
  if (e.pool !== false) s += `<path d="M${x + 24},${top + 8} L${x + 24 + h * .55},${y} L${x + 24 - h * .55},${y} Z" fill="${lg(c, [[0, warm, .5], [1, warm, .05]])}" filter="${BLUR(c, 3)}"/><ellipse cx="${x + 24}" cy="${y}" rx="${r1(h * .55)}" ry="${r1(h * .08)}" fill="${rg(c, [[0, warm, .6], [1, warm, 0]])}"/>`;
  s += `<rect x="${x - 2}" y="${top}" width="4" height="${h}" fill="${col}"/><path d="M${x},${top + 2} Q${x + 14},${top - 6} ${x + 24},${top + 4}" stroke="${col}" stroke-width="3" fill="none"/><path d="M${x + 17},${top + 4} h14 l-3,5 h-8 Z" fill="${col}"/>`;
  s += `<circle cx="${x + 24}" cy="${top + 9}" r="9" fill="${warm}" opacity=".5" filter="${BLUR(c, 4)}"/><ellipse cx="${x + 24}" cy="${top + 9}" rx="4" ry="1.6" fill="#fffbe8"/>`;
  return s;
};
/* rain-soaked street reflecting coloured lights */
DRAW.wetstreet = (e, c) => {
  const y = e.y;
  let s = `<rect x="-10" y="${y}" width="320" height="${210 - y}" fill="${lg(c, [[0, '#1d2230'], [1, '#0b0d12']])}"/>`;
  const R = srng(21), cols = ['#ff4f9a', '#4fd6ff', '#ffcf86', '#ff6a3d'];
  let g = '';
  for (let k = 0; k < 9; k++) { const x = 15 + k * 33 + R() * 10, col = cols[k % 4]; g += `<rect x="${r1(x)}" y="${y}" width="${r1(4 + R() * 6)}" height="${r1(60 + R() * 90)}" fill="${lg(c, [[0, col, .9], [1, col, 0]])}"/>`; }
  return s + `<g filter="${BLUR(c, 2.5)}">${g}</g><g filter="${RIPPLE(c, 8)}" opacity=".6">${g}</g>`;
};
DRAW.bulb = (e, c) => {
  const { x, y } = e;
  let s = `<rect x="-10" y="-10" width="320" height="220" fill="${rg(c, [[0, '#e7c58e'], [.35, '#8a6a46'], [1, '#1c1712']], x / 300, y / 200, .9)}"/>`;
  for (let k = 0; k < 8; k++) { const xx = 20 + k * 38; s += `<path d="M${xx},210 L${r1(x + (xx - x) * .28)},${r1(y + 40)} L${r1(x + (xx + 4 - x) * .28)},${r1(y + 40)} L${xx + 12},210 Z" fill="#000" opacity=".45" filter="${BLUR(c, 1.2)}"/>`; }
  s += `<path d="M-10,170 L310,170" stroke="#000" stroke-width="3" opacity=".5"/>`;
  s += `<line x1="${x}" y1="-10" x2="${x}" y2="${y - 8}" stroke="#1a1714" stroke-width="1.4"/><rect x="${x - 3}" y="${y - 10}" width="6" height="5" fill="#3a3530"/><circle cx="${x}" cy="${y}" r="7" fill="#fff7dc"/><circle cx="${x}" cy="${y}" r="18" fill="#ffe7a8" opacity=".5" filter="${BLUR(c, 5)}"/>`;
  return s;
};
/* hands wrapped round a mug, close up */
DRAW.hands = (e, c) => {
  const skin = e.skin || '#d4a184', sk = lg(c, [[0, shade(skin, .12)], [1, shade(skin, -.25)]], 0, 0, 0, 1);
  let s = DRAW.mug({ x: 150, y: 168, s: 4.2, c: '#e6dfd2' }, c);
  for (const sg of [-1, 1]) {
    const bx = 150 + sg * 70;
    s += `<path d="M${bx + sg * 80},210 Q${bx + sg * 40},150 ${bx},132 Q${bx - sg * 30},120 ${bx - sg * 45},128 Q${bx - sg * 52},150 ${bx - sg * 40},175 Q${bx},200 ${bx + sg * 10},210 Z" fill="${sk}"/>`;
    for (let f = 0; f < 3; f++) s += `<path d="M${bx - sg * 38},${136 + f * 13} q${-sg * 18},2 ${-sg * 26},8 q${sg * 4},6 ${sg * 10},6 q${sg * 10},-2 ${sg * 16},-6" fill="${sk}" stroke="${shade(skin, -.3)}" stroke-width=".8"/>`;
    s += `<path d="M${bx - sg * 10},132 q${-sg * 20},-20 ${-sg * 36},-12 q${sg * 6},10 ${sg * 20},16" fill="${sk}" stroke="${shade(skin, -.3)}" stroke-width=".8"/>`;
  }
  return s;
};
/* someone's shoulder and head in the near corner, looking at a view */
DRAW.shoulder = (e, c) => {
  const col = e.c || '#1b1c22', hair = e.hair || '#21160f';
  return `<path d="M-20,210 L-20,140 Q20,110 70,118 Q100,124 112,160 L130,210 Z" fill="${lg(c, [[0, shade(col, .15)], [1, col]], 0, 0, 1, 0)}"/><ellipse cx="62" cy="96" rx="28" ry="33" fill="${hair}"/><path d="M84,80 Q92,100 86,118 L80,120 Z" fill="#c89a7c" opacity=".8"/><path d="M40,72 Q62,58 86,74" stroke="${shade(hair, .3)}" stroke-width="1.2" fill="none" opacity=".6"/>`;
};
DRAW.busstop = (e, c) => {
  const { x, y } = e;
  return `<rect x="${x - 60}" y="${y - 90}" width="120" height="6" fill="#2b2f36"/><rect x="${x - 58}" y="${y - 84}" width="3" height="84" fill="#2b2f36"/><rect x="${x + 55}" y="${y - 84}" width="3" height="84" fill="#2b2f36"/><rect x="${x - 55}" y="${y - 84}" width="110" height="72" fill="#cfe3ec" opacity=".18"/><rect x="${x + 20}" y="${y - 78}" width="30" height="46" fill="${lg(c, [[0, '#f0c257'], [1, '#c9473c']])}"/><rect x="${x - 40}" y="${y - 30}" width="70" height="4" fill="#3a3d44"/>`;
};
DRAW.glow = (e, c) => `<circle cx="${e.x}" cy="${e.y}" r="${e.r}" fill="${rg(c, [[0, e.c || '#ffe2b0', e.o ?? .8], [1, e.c || '#ffe2b0', 0]])}"/>`;
DRAW.shoes = (e, c) => {
  const { x, y } = e, s = e.s || 1, col = e.c || '#6b7f8f';
  const shoe = (dx) => {
    const X = x + dx * s, up = lg(c, [[0, shade(col, .22)], [1, shade(col, -.25)]], 0, 0, 0, 1);
    return shadowEl(c, X + 2 * s, y, 28 * s, 3 * s, .45) + `<g transform="translate(${r1(X)},${y}) scale(${s})">
      <path d="M-26,-2 L-26,-17 Q-25,-22 -20,-21 L-13,-18 Q-9,-26 -3,-25 L1,-22 Q11,-16 20,-10 Q27,-7 27,-2 Z" fill="${up}"/>
      <ellipse cx="-16" cy="-19.5" rx="6" ry="2.2" fill="#1c1d22"/>
      <path d="M-26,-9 Q-20,-12 -12,-9" stroke="${shade(col, -.35)}" stroke-width="1.2" fill="none"/><path d="M6,-10 Q14,-5 26,-5" stroke="${shade(col, .35)}" stroke-width="1" fill="none" opacity=".7"/>
      <path d="M-27,-4 L27,-4 Q29,0 26,1 L-26,1 Q-28,0 -27,-4 Z" fill="#efebe3"/><path d="M-27,-1.5 L27,-1.5" stroke="#b9b2a4" stroke-width=".8"/>
      <path d="M-5,-21 L-1,-19 M-2,-23 L3,-19.5 M1,-21 L6,-17.5 M4,-19 L9,-15.5" stroke="#f6f3ec" stroke-width="1.3" stroke-linecap="round"/>
      <path d="M-26,-4 Q-16,-8 -4,-4 Q8,-8 27,-3 L27,-1 L-26,-1 Z" fill="#6a5236" opacity=".55"/><circle cx="-18" cy="-8" r="1.6" fill="#6a5236" opacity=".7"/><circle cx="10" cy="-7" r="1.2" fill="#6a5236" opacity=".7"/></g>`;
  };
  return shoe(-24) + shoe(34);
};
DRAW.glass = (e, c) => {
  const { x, y } = e, s = e.s || 1, w = 18 * s, h = 46 * s;
  let o = `<ellipse cx="${r1(x + 60 * s)}" cy="${r1(y + 6 * s)}" rx="${r1(52 * s)}" ry="${r1(12 * s)}" fill="#3a3024" opacity=".25" filter="${BLUR(c, 3)}"/>`;
  o += `<g filter="${BLUR(c, .8)}"><path d="M${r1(x + 30 * s)},${r1(y + 2 * s)} q${r1(20 * s)},${r1(-10 * s)} ${r1(50 * s)},${r1(-2 * s)} q${r1(-14 * s)},${r1(10 * s)} ${r1(-50 * s)},${r1(2 * s)} Z" fill="#fff6d0" opacity=".95"/><path d="M${r1(x + 40 * s)},${r1(y + 6 * s)} q${r1(18 * s)},${r1(-4 * s)} ${r1(44 * s)},${r1(2 * s)}" stroke="#ffe9a8" stroke-width="${r1(1.5 * s)}" fill="none"/><path d="M${r1(x + 36 * s)},${r1(y + 9 * s)} q${r1(26 * s)},${r1(-2 * s)} ${r1(48 * s)},${r1(4 * s)}" stroke="#fff3c8" stroke-width="${r1(s)}" fill="none" opacity=".8"/></g>`;
  o += `<path d="M${r1(x - w)},${r1(y - h)} L${r1(x - w * .9)},${r1(y)} Q${x},${r1(y + 4 * s)} ${r1(x + w * .9)},${r1(y)} L${r1(x + w)},${r1(y - h)}" fill="#dcebf0" fill-opacity=".25" stroke="#ffffff" stroke-opacity=".7" stroke-width="${r1(1.2 * s)}"/>`;
  o += `<path d="M${r1(x - w * .95)},${r1(y - h * .55)} Q${x},${r1(y - h * .5)} ${r1(x + w * .95)},${r1(y - h * .55)} L${r1(x + w * .9)},${r1(y)} Q${x},${r1(y + 4 * s)} ${r1(x - w * .9)},${r1(y)} Z" fill="#9fd0de" opacity=".35"/>`;
  o += `<ellipse cx="${x}" cy="${r1(y - h)}" rx="${r1(w)}" ry="${r1(3 * s)}" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="${r1(s)}"/><path d="M${r1(x - w * .6)},${r1(y - h * .9)} L${r1(x - w * .5)},${r1(y - h * .1)}" stroke="#fff" stroke-width="${r1(2 * s)}" opacity=".7"/>`;
  return o;
};
DRAW.breakfast = (e, c) => {
  let s = shadowEl(c, 146, 108, 66, 64, .4) + `<circle cx="140" cy="100" r="64" fill="${rg(c, [[0, '#ffffff'], [.8, '#f1eee8'], [1, '#d7d2c8']])}"/><circle cx="140" cy="100" r="48" fill="none" stroke="#e2ddd2" stroke-width="1.2"/>`;
  s += `<path d="M98,70 Q96,58 108,58 L150,62 Q160,64 158,76 L154,120 Q152,128 144,127 L104,122 Q96,121 97,112 Z" fill="${rg(c, [[0, '#e9b766'], [.75, '#c98a3c'], [1, '#8a5520']], .45, .45, .6)}"/>`;
  s += `<path d="M150,96 Q162,82 178,92 Q190,100 180,116 Q170,130 154,124 Q140,116 150,96 Z" fill="#fbf8f0"/><circle cx="165" cy="106" r="9" fill="${rg(c, [[0, '#ffd75a'], [1, '#f0a020']], .4, .4, .6)}"/><circle cx="162" cy="103" r="2.2" fill="#fff" opacity=".6"/>`;
  s += shadowEl(c, 246, 64, 34, 32, .4) + `<circle cx="240" cy="58" r="30" fill="#eeeae2"/><circle cx="240" cy="58" r="24" fill="${rg(c, [[0, '#7a4a28'], [1, '#3a2010']])}"/><path d="M240,66 C230,58 230,50 236,50 C239,50 240,53 240,54 C240,53 241,50 244,50 C250,50 250,58 240,66 Z" fill="#ead6b6" opacity=".9"/><path d="M268,64 q14,2 12,14" stroke="#eeeae2" stroke-width="5" fill="none"/>`;
  s += `<g transform="translate(0,0)">${shadowEl(c, 228, 150, 6, 40, .35)}<rect x="222" y="112" width="5" height="76" rx="2.5" fill="${lg(c, [[0, '#f2f2f2'], [1, '#9a9ea6']], 0, 0, 1, 0)}"/><path d="M219,96 h11 v20 q-5.5,6 -11,0 Z" fill="${lg(c, [[0, '#f2f2f2'], [1, '#9a9ea6']], 0, 0, 1, 0)}"/></g>`;
  return s;
};
/* covers wet pavement outside an irregular puddle; the reflection shows through the hole */
DRAW.puddlemask = (e, c) => {
  const y = e.y, col = e.c || '#55524d';
  const hole = `M20,${y + 14} Q60,${y + 2} 140,${y + 6} Q230,${y} 285,${y + 16} Q300,${y + 40} 270,${y + 62} Q180,${y + 78} 90,${y + 70} Q10,${y + 60} 20,${y + 14} Z`;
  return `<path fill-rule="evenodd" d="M-10,${y} H310 V210 H-10 Z ${hole}" fill="${lg(c, [[0, shade(col, .1)], [1, shade(col, -.3)]], 0, 0, 0, 1)}"/><path d="${hole}" fill="none" stroke="#2a2825" stroke-width="1.5" opacity=".7"/>`;
};
/* coloured light falling from either side, for neon portraits */
DRAW.colorwash = (e, c) => `<g style="mix-blend-mode:overlay"><rect x="-200" y="-200" width="300" height="600" fill="${e.a || '#ff2f8f'}" opacity=".75" filter="${BLUR(c, 18)}"/><rect x="100" y="-200" width="300" height="600" fill="${e.b || '#2fd6ff'}" opacity=".75" filter="${BLUR(c, 18)}"/></g>`;

/* a towering rock face */
DRAW.cliff = (e, c) => {
  const R = srng(17), col = e.c || '#8a7a66', x1 = e.x1 ?? 190;
  let d = `M-10,-10 L${x1 - 40},-10`;
  for (let y = 0; y <= e.y; y += 12) d += ` L${r1(x1 - 40 + (y / e.y) * 40 + (R() - .5) * 14)},${y}`;
  d += ` L${x1 + 10},${e.y} L-10,${e.y} Z`;
  let st = '';
  for (let k = 0; k < 22; k++) { const x = R() * x1; st += `<path d="M${r1(x)},-10 Q${r1(x + (R() - .5) * 12)},${r1(e.y * .5)} ${r1(x + (R() - .5) * 10)},${e.y}" stroke="${R() > .5 ? '#000' : '#fff'}" stroke-opacity="${r1((.06 + R() * .1) * 100) / 100}" stroke-width="${r1(1 + R() * 4)}" fill="none"/>`; }
  for (let k = 0; k < 8; k++) { const y = R() * e.y; st += `<path d="M-10,${r1(y)} L${r1(x1 * (.4 + R() * .6))},${r1(y + (R() - .5) * 10)}" stroke="#000" stroke-opacity=".18" stroke-width="${r1(1 + R() * 2)}" fill="none"/>`; }
  return `<g filter="${ROUGH(c, 4, .05)}"><path d="${d}" fill="${lg(c, [[0, shade(col, -.25)], [.7, col], [1, shade(col, .2)]], 0, 0, 1, 0)}"/>${st}</g>`;
};

/* ================= v6 additions ================= */
/* a sub-picture: draws els (on the usual 300×200 canvas) into a box, e.g. for diptychs */
DRAW.panel = (e, c) => {
  const cc = Object.assign({}, c, { id: c.id + 'p' + (c.n++), n: 0, f: {}, pal: PAL[e.pal || 'dusk'] });
  const fs = (list) => { for (const q of list || []) { if (!q) continue; if (q.t === 'sun') return q; } return null; };
  cc.sun = fs(e.els); cc.light = e.light;
  const vb = e.vb || [0, 0, 300, e.h * 300 / e.w], cid = cc.id + 'clip', k = e.w / vb[2];
  c.defs.push(`<clipPath id="${cid}"><rect x="${vb[0]}" y="${vb[1]}" width="${vb[2]}" height="${vb[3]}"/></clipPath>`);
  return `<g transform="translate(${e.x},${e.y}) scale(${r1(k * 10000) / 10000}) translate(${-vb[0]},${-vb[1]})"><g clip-path="url(#${cid})">${drawEls(e.els, cc)}</g></g>`;
};
/* directional blur of a group: panning, camera movement, smooth water */
DRAW.mblur = (e, c) => {
  const dx = e.dx ?? 0, dy = e.dy ?? 0;
  const f = filt(c, 'mb' + Math.round(dx * 10) + '_' + Math.round(dy * 10), `<feGaussianBlur stdDeviation="${dx} ${dy}"/>`, 'x="-20%" y="-20%" width="140%" height="140%"');
  return `<g filter="${f}"${e.o != null ? ` opacity="${e.o}"` : ''}>${drawEls(e.els, c)}</g>`;
};
/* head-and-shoulders portrait for the lighting lessons. The key light comes from picture-left
   (side: 1 mirrors it). light: flat | loop | rembrandt | butterfly | split | rim | rimfill */
DRAW.head = (e, c) => {
  const s = e.s || 1, x = e.x ?? 150, y = e.y ?? 100, mir = e.side === 1 ? -1 : 1, lt = e.light || 'loop';
  const skin = e.skin || '#d2a07f', hair = e.hair || '#2b1d16', shirt = e.shirt || '#3d4a5c';
  const soft = e.soft ?? 1.1, dk = shade(skin, -.62), id = c.id + 'h' + (c.n++);
  const FACE = 'M66,90 Q66,52 100,50 Q134,52 134,90 Q134,118 120,132 Q110,142 100,142 Q90,142 80,132 Q66,118 66,90 Z';
  const NECK = 'M86,124 L114,124 L116,156 Q100,166 84,156 Z';
  const BODY = 'M18,212 Q24,170 62,161 Q82,156 88,149 L112,149 Q118,156 138,161 Q176,170 182,212 Z';
  const BACKHAIR = 'M57,98 Q52,38 100,33 Q148,38 143,98 Q144,126 138,146 L62,146 Q56,126 57,98 Z';
  const EARS = '<ellipse cx="65" cy="96" rx="6" ry="10"/><ellipse cx="135" cy="96" rx="6" ry="10"/>';
  c.defs.push(`<clipPath id="${id}"><path d="${FACE}"/><path d="${NECK}"/>${EARS}</clipPath>`);
  const sil = (fill) => `<path d="${BODY}" fill="${fill}"/><path d="${BACKHAIR}" fill="${fill}"/><path d="${NECK}" fill="${fill}"/><g fill="${fill}">${EARS}</g><path d="${FACE}" fill="${fill}"/>`;
  let g = '';
  if (e.wall) { // the head's shadow on the wall behind
    const hard = soft < 3;
    g += `<g transform="translate(${hard ? 34 : 30},8)" opacity="${hard ? .5 : .22}" filter="${BLUR(c, hard ? .7 : 10)}">${sil('#000')}</g>`;
  }
  const shirtF = lg(c, [[0, shade(shirt, .18)], [.55, shirt], [1, shade(shirt, -.4)]], 0, 0, 1, 0);
  g += `<path d="${BODY}" fill="${shirtF}"/><path d="M88,149 Q100,170 112,149" fill="none" stroke="${shade(shirt, -.45)}" stroke-width="2"/>`;
  g += `<path d="${BACKHAIR}" fill="${hair}"/>`;
  g += `<path d="${NECK}" fill="${lg(c, [[0, shade(skin, lt === 'flat' ? -.2 : lt === 'butterfly' ? -.55 : -.45)], [.45, shade(skin, -.12)], [1, shade(skin, -.06)]], 0, 0, 0, 1)}"/><g fill="${shade(skin, -.04)}">${EARS}</g>`;
  g += `<path d="${FACE}" fill="${skin}"/>`;
  // soft modelling from the key side
  const model = lt === 'flat' || lt === 'butterfly' ? [[0, '#000', .1], [.25, '#000', 0], [.75, '#000', 0], [1, '#000', .1]] : lt === 'rembrandt' || lt === 'split' ? [[0, '#fff', .1], [.4, '#000', 0], [1, '#000', 0]] : [[0, '#fff', .1], [.35, '#000', 0], [1, '#000', .2]];
  let sh = `<rect x="40" y="30" width="120" height="140" fill="${lg(c, model, 0, 0, 1, 0)}"/>`;
  // eye sockets and cheek hollows, a little for every light
  sh += `<g opacity="${lt === 'flat' ? .05 : .12}" fill="${dk}" filter="${BLUR(c, 3)}"><ellipse cx="86" cy="90" rx="11" ry="6"/><ellipse cx="114" cy="90" rx="11" ry="6"/></g>`;
  let hard = '';
  if (lt === 'split') hard = `<path d="M100,30 L100,86 Q104,92 104,104 L106,112 L101,117 L100,124 L100,180 L180,180 L180,30 Z"/>`;
  if (lt === 'rembrandt') hard = `<path fill-rule="evenodd" d="M116,30 Q114,62 102,84 Q105,92 106,104 L108,111 L103,117 Q104,124 106,130 Q107,136 106,142 L104,180 L180,180 L180,30 Z M106.8,99.5 L123.5,98.5 L107.8,117.5 Z"/>`;
  if (lt === 'loop') hard = `<path d="M104,113 Q110.5,112.5 113,117.5 Q111.5,121.5 106.5,119.5 Q104,117 104,113 Z" opacity=".85"/><rect x="129" y="40" width="20" height="120" opacity=".6"/>`;
  if (lt === 'butterfly') hard = `<path d="M91.5,114.5 Q95,122.5 100,119.5 Q105,122.5 108.5,114.5 Q104.5,117 100,116.5 Q95.5,117 91.5,114.5 Z"/><g opacity=".45"><rect x="58" y="60" width="12" height="80"/><rect x="130" y="60" width="12" height="80"/></g>`;
  if (lt === 'rim' || lt === 'rimfill') hard = `<rect x="40" y="30" width="120" height="150" opacity="${lt === 'rim' ? .78 : .22}"/>`;
  sh += `<g fill="${dk}" opacity="${lt === 'rim' || lt === 'rimfill' ? 1 : .82}" filter="${BLUR(c, soft)}">${hard}</g>`;
  // chin shadow on the neck
  if (lt === 'rim' || lt === 'rimfill') sh += `<g filter="${BLUR(c, 1.2)}" fill="none" stroke="#ffe3b0" stroke-width="4.5" opacity=".9" stroke-linecap="round"><path d="M82,134 Q66,118 66,90 Q66,62 82,53 M118,134 Q134,118 134,90 Q134,62 118,53 M85.5,128 L84,156 M114.5,128 L116,156"/></g>`;
  g += `<g clip-path="url(#${id})">${sh}</g>`;
  if (lt === 'rim' || lt === 'rimfill') g += `<path d="M62,146 Q56,126 57,98 Q52,38 100,33 Q148,38 143,98 Q144,126 138,146" fill="none" stroke="#ffe0a6" stroke-width="2.4" opacity=".85" filter="${BLUR(c, 1.6)}"/><path d="M18,212 Q24,170 62,161 Q78,157 84,152 M116,152 Q122,157 138,161 Q176,170 182,212" fill="none" stroke="#ffe0a6" stroke-width="2" opacity=".5" filter="${BLUR(c, 1.6)}"/>`;
  // fringe
  g += `<path d="M62,95 Q58,40 100,37 Q142,40 138,95 Q136,70 124,62 Q112,56 100,58 Q86,58 74,66 Q64,74 62,95 Z" fill="${lg(c, [[0, shade(hair, .2)], [1, shade(hair, -.2)]], 0, 0, 1, 1)}"/>`;
  // features
  const lidOp = lt === 'rim' ? .5 : 1;
  for (const ex of [86, 114]) {
    const inShadow = (lt === 'split' || lt === 'rembrandt') && ex > 100;
    g += `<ellipse cx="${ex}" cy="92" rx="6.4" ry="3.5" fill="${inShadow ? '#8f8378' : '#efe9e1'}" opacity="${lidOp}"/><circle cx="${ex}" cy="92" r="3" fill="#4a3424"/><circle cx="${ex}" cy="92" r="1.4" fill="#100b08"/>`;
    if (!inShadow && lt !== 'rim') g += `<circle cx="${ex - 1.2}" cy="${lt === 'butterfly' ? 90.6 : 91}" r=".9" fill="#fff"/>`;
    g += `<path d="M${ex - 6.8},91.6 Q${ex},87.2 ${ex + 6.8},91.6" stroke="#2a1a14" stroke-width="1.1" fill="none" stroke-linecap="round"/>`;
    g += `<path d="M${ex - 8},${ex < 100 ? 83.5 : 82.5} Q${ex},${80} ${ex + 8},${ex < 100 ? 82.5 : 83.5}" stroke="${hair}" stroke-width="1.8" fill="none" stroke-linecap="round"/>`;
  }
  g += `<path d="M96,92 Q95,104 92,110 Q94,115 100,115.5 Q106,115 108,110 Q105,104 104,92" fill="none" stroke="${shade(skin, -.35)}" stroke-width=".9" opacity=".5"/>`;
  g += `<ellipse cx="95.5" cy="113" rx="2.2" ry="1.1" fill="#5a3226" opacity=".7"/><ellipse cx="104.5" cy="113" rx="2.2" ry="1.1" fill="#5a3226" opacity=".7"/>`;
  if (lt !== 'rim') g += `<ellipse cx="${lt === 'butterfly' ? 100 : 98.5}" cy="109" rx="2" ry="1.4" fill="#fff" opacity=".25"/>`;
  g += `<path d="M90,125 Q95,122 100,123.4 Q105,122 110,125 Q105,126.2 100,126 Q95,126.2 90,125 Z" fill="#a85f52"/><path d="M90.5,125.2 Q100,131.5 109.5,125.2 Q100,127.4 90.5,125.2 Z" fill="#bd7564"/>`;
  return `<g transform="translate(${r1(x)},${r1(y)}) scale(${r1(mir * s * 1000) / 1000},${r1(s * 1000) / 1000}) translate(-100,-100)">${g}</g>`;
};
/* a ball on a table: shows form (light, shadow side, cast shadow) */
DRAW.ball = (e, c) => {
  const { x, y, r } = e, col = e.c || '#d8573c', soft = e.soft ?? 1;
  const L = lightDir(c, x);
  const sh = `<ellipse cx="${r1(x - L * r * .9)}" cy="${r1(y + r * .92)}" rx="${r1(r * 1.25)}" ry="${r1(r * .26)}" fill="#000" opacity="${soft > 3 ? .3 : .55}" filter="${BLUR(c, soft > 3 ? soft : .8)}"/>`;
  const body = rg(c, [[0, shade(col, .55)], [.25, shade(col, .15)], [.65, col], [.9, shade(col, -.55)], [1, shade(col, -.4)]], L > 0 ? .68 : .32, .3, soft > 3 ? .85 : .72);
  return sh + `<circle cx="${x}" cy="${y}" r="${r}" fill="${body}"/>`;
};
/* stars; trail: degrees each star turns around the pole during the exposure */
DRAW.stars = (e, c) => {
  const R = srng(e.seed || 5), n = e.n || 160, y1 = e.y1 ?? 150, px = e.px ?? 60, py = e.py ?? -40;
  let s = '';
  for (let k = 0; k < n; k++) {
    const x = R() * 320 - 10, y = R() * (y1 + 10) - 10, b = Math.pow(R(), 3), r = .35 + b * 1.1, o = .35 + R() * .6;
    if (e.trail) {
      const d = Math.hypot(x - px, y - py), a0 = Math.atan2(y - py, x - px), a1 = a0 + e.trail * Math.PI / 180;
      s += `<path d="M${r1(x)},${r1(y)} A${r1(d)},${r1(d)} 0 0 1 ${r1(px + Math.cos(a1) * d)},${r1(py + Math.sin(a1) * d)}" stroke="#eef2ff" stroke-width="${r1(r * .9)}" stroke-opacity="${r1(o * 100) / 100}" fill="none" stroke-linecap="round"/>`;
    } else {
      s += `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="#f4f6ff" opacity="${r1(o * 100) / 100}"/>`;
      if (b > .45) s += `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r * 3)}" fill="#cdd8ff" opacity=".15"/>`;
    }
  }
  return s;
};
DRAW.milky = (e, c) => {
  const R = srng(9), cx = e.x ?? 170, cy = e.y ?? 70, a = e.a ?? -32;
  let dots = '';
  for (let k = 0; k < 380; k++) { const u = (R() - .5) * 2, v = (R() + R() + R() - 1.5) * 14; dots += `<circle cx="${r1(cx + u * 210)}" cy="${r1(cy + v)}" r="${r1(.25 + R() * .5)}" fill="#fff" opacity="${r1((.3 + R() * .5) * 100) / 100}"/>`; }
  return `<g transform="rotate(${a} ${cx} ${cy})"><ellipse cx="${cx}" cy="${cy}" rx="230" ry="30" fill="#b9c2e6" opacity=".22" filter="${BLUR(c, 12)}"/><ellipse cx="${cx + 20}" cy="${cy}" rx="120" ry="13" fill="#f2e7d8" opacity=".3" filter="${BLUR(c, 7)}"/>${dots}<path d="M${cx - 200},${cy + 2} Q${cx - 60},${cy - 5} ${cx + 30},${cy + 3} T${cx + 220},${cy}" stroke="#0b0f1f" stroke-width="5" fill="none" opacity=".55" filter="${BLUR(c, 2.5)}"/></g>`;
};
/* a glowing line of light (light painting, sparklers) */
DRAW.lightline = (e, c) => {
  const col = e.c || '#7fd8ff', w = e.w || 2, d = e.d;
  return `<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${d}" stroke="${col}" stroke-width="${w * 6}" opacity=".3" filter="${BLUR(c, w * 2.5)}"/><path d="${d}" stroke="${col}" stroke-width="${w * 1.8}" opacity=".9" filter="${BLUR(c, .7)}"/><path d="${d}" stroke="#fff" stroke-width="${w * .6}"/></g>`;
};
DRAW.rain = (e, c) => {
  const R = srng(e.seed || 3), n = e.n || 120, a = (e.a ?? 12) * Math.PI / 180, len = e.len || 12;
  let s = '';
  for (let k = 0; k < n; k++) { const x = R() * 340 - 20, y = R() * 220 - 10, l = len * (.6 + R() * .8); s += `<path d="M${r1(x)},${r1(y)} l${r1(-Math.sin(a) * l)},${r1(Math.cos(a) * l)}" stroke="#e6eef6" stroke-width="${r1(.4 + R() * .5)}" opacity="${r1((.18 + R() * .35) * 100) / 100}"/>`; }
  return `<g stroke-linecap="round">${s}</g>`;
};
DRAW.snowfall = (e, c) => {
  const R = srng(e.seed || 4), n = e.n || 90;
  let s = '', big = '';
  for (let k = 0; k < n; k++) { const x = R() * 310 - 5, y = R() * 210 - 5, b = R(); if (b > .9) big += `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(2.5 + b * 2)}" fill="#fff" opacity=".7"/>`; else s += `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(.5 + b * 1.4)}" fill="#fff" opacity="${r1((.5 + R() * .45) * 100) / 100}"/>`; }
  return s + `<g filter="${BLUR(c, 1.6)}">${big}</g>`;
};
/* a band of mist (y = its middle) or, with full, a veil over everything */
DRAW.fog = (e, c) => {
  const col = e.c || '#e8ecef', o = e.o ?? .7;
  if (e.full) return `<rect x="-400" y="-400" width="1100" height="1100" fill="${lg(c, [[0, col, o * .55], [1, col, o]], 0, 0, 0, 1)}"/>`;
  const h = e.h || 30;
  return `<rect x="-400" y="${r1(e.y - h)}" width="1100" height="${r1(h * 2)}" fill="${lg(c, [[0, col, 0], [.5, col, o], [1, col, 0]], 0, e.y - h, 0, e.y + h, true)}"/>`;
};
/* reflections on a window you're shooting through */
DRAW.glare = (e, c) => `<g opacity="${e.o ?? .45}" style="mix-blend-mode:screen">${drawEls(e.els || [], c)}</g>` + (e.streak === false ? '' : `<path d="M40,-10 L110,-10 L10,210 L-60,210 Z M150,-10 L170,-10 L70,210 L50,210 Z" fill="#fff" opacity=".1" filter="${BLUR(c, 3)}"/>`);
/* plain white or colored backdrop with a gentle falloff (studio paper) */
DRAW.studio = (e, c) => { const dark = hexRGB(e.c || '#eeeae3').reduce((a, b) => a + b, 0) < 150; return `<rect x="-400" y="-400" width="1100" height="1100" fill="${e.c || '#eeeae3'}"/><rect x="-10" y="-10" width="320" height="220" fill="${rg(c, [[0, '#fff', e.hi ?? (dark ? .04 : .25)], [1, '#000', e.lo ?? (dark ? .3 : .18)]], e.cx ?? .4, .45, .75)}"/>`; };
/* the zone system scale */
DRAW.zones = (e, c) => {
  const vals = [0, 26, 42, 63, 89, 119, 146, 175, 203, 230, 255], ro = ['0', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
  let s = PANEL;
  const w = 25.2, x0 = 150 - w * 5.5;
  vals.forEach((v, i) => {
    const x = x0 + i * w;
    s += `<rect x="${r1(x)}" y="72" width="${r1(w)}" height="58" fill="rgb(${v},${v},${v})"/>` + TXT(x + w / 2, 146, ro[i], { s: 9, c: '#b9bcc4' });
  });
  s += `<rect x="${r1(x0)}" y="72" width="${r1(w * 11)}" height="58" fill="none" stroke="#000" stroke-opacity=".4"/>`;
  const lab = [[0, 'Black'], [3, 'Dark detail'], [5, 'Middle gray'], [7, 'Light detail'], [10, 'White']];
  for (const [i, t] of lab) { const x = x0 + i * w + w / 2, y = i === 5 ? 46 : 60; s += TXT(x, y, t, { s: 8.5 }) + `<path d="M${r1(x)},${y + 4} L${r1(x)},70" stroke="#eeece6" stroke-opacity=".5"/>`; }
  s += TXT(x0 + 6 * w + w / 2, 166, 'Light skin', { s: 8.5, c: '#ffd23f' }) + `<path d="M${r1(x0 + 6.5 * w)},152 L${r1(x0 + 6.5 * w)},157" stroke="#ffd23f"/>`;
  s += TXT(150, 24, 'Each zone is one stop brighter than the last', { s: 10, w: 600 });
  return s;
};
/* a colour wheel with the hues of a scheme marked */
DRAW.hues = (e, c) => {
  const cx = e.x ?? 150, cy = e.y ?? 100, R0 = e.r ?? 70, R1 = R0 * .62;
  let s = '';
  for (let k = 0; k < 24; k++) {
    const a0 = (k / 24) * 2 * Math.PI - Math.PI / 2, a1 = ((k + 1) / 24) * 2 * Math.PI - Math.PI / 2;
    const p = (a, r) => `${r1(cx + Math.cos(a) * r)},${r1(cy + Math.sin(a) * r)}`;
    s += `<path d="M${p(a0, R1)} L${p(a0, R0)} A${R0},${R0} 0 0 1 ${p(a1, R0)} L${p(a1, R1)} A${R1},${R1} 0 0 0 ${p(a0, R1)} Z" fill="hsl(${k * 15},62%,52%)" stroke="hsl(${k * 15},62%,52%)" stroke-width=".5"/>`;
  }
  const m = (e.marks || []).map((h) => { const a = h / 360 * 2 * Math.PI - Math.PI / 2, r = (R0 + R1) / 2; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; });
  if (m.length > 1) s += `<path d="M${m.map((q) => q.map(r1).join(',')).join(' L')}${m.length > 2 ? ' Z' : ''}" fill="none" stroke="#fff" stroke-width="1.6" stroke-opacity=".85"/>`;
  s += m.map(([x, y]) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="5" fill="none" stroke="#fff" stroke-width="2"/><circle cx="${r1(x)}" cy="${r1(y)}" r="5" fill="none" stroke="#000" stroke-opacity=".4" stroke-width=".8"/>`).join('');
  return s;
};

/* umbrellas seen from straight above */
DRAW.umbrellas = (e, c) => (e.list || []).map(([x, y, r, col]) => {
  let s = shadowEl(c, x + r * .25, y + r * .3, r * 1.02, r * .95, .35) + `<circle cx="${x}" cy="${y}" r="${r}" fill="${rg(c, [[0, shade(col, .25)], [1, shade(col, -.25)]], .4, .4, .7)}"/>`;
  for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; s += `<path d="M${x},${y} L${r1(x + Math.cos(a) * r)},${r1(y + Math.sin(a) * r)}" stroke="${shade(col, -.35)}" stroke-width="${r1(r * .04)}" opacity=".6"/>`; }
  return s + `<circle cx="${x}" cy="${y}" r="${r1(r * .07)}" fill="#222"/>`;
}).join('');
/* footprints in snow along a list of points */
DRAW.prints = (e, c) => {
  const pts = e.pts; let s = '';
  for (let i = 0; i < pts.length; i++) {
    const [x, y] = pts[i], [nx, ny] = pts[Math.min(i + 1, pts.length - 1)], [px, py] = pts[Math.max(i - 1, 0)];
    const a = Math.atan2(ny - py, nx - px), side = i % 2 ? 1 : -1, sz = 1 + (y - 100) / 40;
    const ox = -Math.sin(a) * 2.4 * sz * side, oy = Math.cos(a) * 2.4 * sz * side * .4;
    s += `<ellipse cx="${r1(x + ox)}" cy="${r1(y + oy)}" rx="${r1(1.7 * sz)}" ry="${r1(.8 * sz)}" fill="#8fa3b8" opacity=".75" transform="rotate(${r1(a * 57.3)} ${r1(x + ox)} ${r1(y + oy)})"/>`;
  }
  return `<g filter="${BLUR(c, .5)}">${s}</g>`;
};
DRAW.rainbow = (e, c) => {
  const cols = ['#ff5a4e', '#ffa64d', '#ffe36a', '#7ddc6a', '#5fb4ff', '#7a6cff'];
  return `<g opacity="${e.o ?? .45}" filter="${BLUR(c, 1.8)}" fill="none">${cols.map((col, i) => `<circle cx="${e.x}" cy="${e.y}" r="${e.r - i * 4}" stroke="${col}" stroke-width="4.2"/>`).join('')}</g>`;
};
/* out-of-focus lights */
DRAW.bokeh = (e, c) => {
  const R = srng(e.seed || 7), cols = e.cols || ['#ffcf86', '#ff7a5a', '#86c8ff', '#fff2c4'];
  let s = '';
  for (let k = 0; k < (e.n || 24); k++) { const r = 6 + R() * (e.r || 16); s += `<circle cx="${r1(R() * 320 - 10)}" cy="${r1((e.y0 ?? 0) + R() * ((e.y1 ?? 200) - (e.y0 ?? 0)))}" r="${r1(r)}" fill="${cols[k % cols.length]}" opacity="${r1((.25 + R() * .4) * 100) / 100}"/>`; }
  return `<g filter="${BLUR(c, e.blur ?? 1.2)}">${s}</g>`;
};

/* double exposure: els show only inside the shape of mask (drawn as a white silhouette) */
DRAW.dexp = (e, c) => {
  const mid = c.id + 'dm' + (c.n++), wid = filt(c, 'white', '<feColorMatrix type="matrix" values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 1 0"/>', 'x="-5%" y="-5%" width="110%" height="110%"');
  c.defs.push(`<mask id="${mid}" maskUnits="userSpaceOnUse" x="-100" y="-100" width="500" height="400"><g filter="${wid}">${drawEls(e.mask, c)}</g></mask>`);
  return `<g mask="url(#${mid})">${drawEls(e.els, c)}</g>` + (e.ghost === false ? '' : `<g opacity="${e.ghost ?? .28}" style="mix-blend-mode:multiply">${drawEls(e.mask, c)}</g>`);
};
/* a bare winter tree: trunk and recursive branches */
DRAW.bare = (e, c) => {
  const R = srng(e.seed || 11), col = e.c || '#2c3236', snow = e.snow;
  let s = '';
  const br = (x, y, a, len, w, d) => {
    const x2 = x + Math.cos(a) * len, y2 = y + Math.sin(a) * len, mx = (x + x2) / 2 + (R() - .5) * len * .2, my = (y + y2) / 2;
    s += `<path d="M${r1(x)},${r1(y)} Q${r1(mx)},${r1(my)} ${r1(x2)},${r1(y2)}" stroke="${col}" stroke-width="${r1(w)}" stroke-linecap="round" fill="none"/>`;
    if (snow && w > .9 && w < 5) s += `<path d="M${r1(x)},${r1(y - w * .4)} Q${r1(mx)},${r1(my - w * .4)} ${r1(x2)},${r1(y2 - w * .4)}" stroke="#fff" stroke-width="${r1(w * .35)}" stroke-linecap="round" fill="none" opacity=".75"/>`;
    if (d <= 0) return;
    const n = d > 2 ? 2 : 2 + (R() > .5);
    for (let i = 0; i < n; i++) br(x2, y2, a + (i - (n - 1) / 2) * (.62 + R() * .3) + (R() - .5) * .25, len * (.68 + R() * .12), w * .64, d - 1);
  };
  const h = e.h || 80;
  br(e.x, e.y, -Math.PI / 2 + (R() - .5) * .08, h * .32, h * .075, 6);
  return shadowEl(c, e.x, e.y, h * .25, 2.5, .25) + s;
};
