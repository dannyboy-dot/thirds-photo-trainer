'use strict';
/* Version 6 additions: light patterns, seeing, creative techniques, genres, styles, masters,
   practice, research notes and two new idea places. Written in our own words; sources listed per lesson. */

const SRC = {
  slr: ['SLR Lounge: portrait lighting patterns', 'https://slrlounge.com/portrait-lighting-patterns'],
  fsPatterns: ['Fstoppers: four classic patterns', 'https://fstoppers.com/lighting/getting-started-portrait-lighting-4-classic-patterns-explained-901256'],
  sbHard: ['StudioBinder: hard light', 'https://studiobinder.com/blog/what-is-hard-light-photography'],
  shotkit: ['Shotkit: hard vs soft light', 'https://shotkit.com/hard-light-vs-soft-light/'],
  fujiKey: ['Fujifilm X: high key and low key', 'https://fujifilm-x.com/en-gb/learning-centre/shooting-high-key-and-low-key'],
  fsKey: ['Fstoppers: low and high key', 'https://fstoppers.com/opinion/deeper-understanding-low-and-high-key-photography-essential-creative-photography-594257'],
  dpsFill: ['Digital Photography School: fill flash', 'https://digital-photography-school.com/using-fill-flash/'],
  fog: ['Photofocus: photography in the fog', 'https://photofocus.com/photography/photography-in-the-fog/'],
  dpsWeather: ['Digital Photography School: any weather', 'https://digital-photography-school.com/tips-photograph-any-kind-weather/'],
  ppGestalt: ['PetaPixel: Gestalt theory', 'https://petapixel.com/2025/12/26/how-to-use-gestalt-theory-to-take-more-compelling-photos/'],
  adGestalt: ['Adorama: Gestalt principles', 'https://www.adorama.com/alc/6-Principles-of-Gestalt-Psychology-That-Can-Improve-Your-Photography/'],
  llElements: ['Luminous Landscape: elements and principles of design', 'https://luminous-landscape.com/elements-principles-design/'],
  bhColor: ['B&H: color theory primer', 'https://www.bhphotovideo.com/explora/photography/tips-and-solutions/color-theory-and-photography-primer'],
  fsColor: ['Fstoppers: color harmony', 'https://fstoppers.com/portraits/color-harmony-essentials-key-more-impactful-photography-696572'],
  epEye: ['ExpertPhotography: eyelines', 'https://expertphotography.com/basic-composition-techniques-eye-lines'],
  mcImplied: ['MasterClass: implied lines', 'https://www.masterclass.com/articles/what-are-implied-lines-in-photography'],
  canonRatio: ['Canon: choosing aspect ratios', 'https://en.canon-cna.com/get-inspired/tips-and-techniques/how-to-choose-the-right-aspect-ratios-in-photography/'],
  boris: ['BorisFX: cinematic photography', 'https://borisfx.com/blog/cinematic-photography-tutorial/'],
  fsComp: ['Fstoppers: lens compression doesn’t exist', 'https://fstoppers.com/originals/lens-compression-doesnt-exist-147615'],
  plComp: ['Photography Life: what is lens compression', 'https://photographylife.com/what-is-lens-compression'],
  gvsu: ['Grand Valley State University: Feldman’s method', 'https://www2.gvsu.edu/hipshean/resources/Feldman'],
  ppIcm: ['PetaPixel: intro to camera movement', 'https://petapixel.com/2020/03/19/an-intro-to-intentional-camera-movement-icm-photography/'],
  fsIcm: ['Fstoppers: intentional camera movement', 'https://fstoppers.com/originals/how-intentional-camera-movement-can-create-unique-and-stunning-photos-543244'],
  adMulti: ['Adorama: non-overlapping multiple exposures', 'https://www.adorama.com/alc/how-to-make-non-overlapping-multiple-exposures'],
  dpsPaint: ['Digital Photography School: light painting', 'https://digital-photography-school.com/beginners-guide-to-light-painting'],
  bhNd: ['B&H: ND filters primer', 'https://www.bhphotovideo.com/explora/photography/tips-and-solutions/neutral-density-filters-for-landscapes-a-primer'],
  fujiHyper: ['Fujifilm X: hyperfocal distance', 'https://fujifilm-x.com/en-gb/learning-centre/what-is-hyperfocal-distance'],
  canonHyper: ['Canon: hyperfocal focusing', 'https://www.canon.co.uk/canon-club/hyperfocal-focusing/'],
  astro: ['AstroBackyard: the 500 rule', 'https://astrobackyard.com/the-500-rule/'],
  plMacro: ['Photography Life: macro tutorial', 'https://photographylife.com/macro-photography-tutorial'],
  fsBw: ['Fstoppers: black and white tips', 'https://fstoppers.com/education/10-top-tips-black-and-white-photography-570125'],
  pfGlass: ['Photofocus: shooting through glass', 'https://photofocus.com/photography/shooting-through-glass/'],
  adGlass: ['Adorama: pictures through glass', 'https://www.adorama.com/alc/taking-pictures-through-glass/'],
  llZone: ['Luminous Landscape: the zone system', 'https://luminous-landscape.com/zone-system/'],
  sports: ['Canon: sports photography', 'https://www.canon-europe.com/get-inspired/tips-and-techniques/sports-photography/'],
  wildlife: ['B&H: wildlife tips', 'https://bhphotovideo.com/explora/photography/tips-and-solutions/12-tips-to-improve-wildlife-photos-without-buying-new-gear'],
  arch: ['Amateur Photographer: architecture', 'https://amateurphotographer.com/technique/camera_skills/take-better-architecture-photographs/'],
  minimal: ['ExpertPhotography: minimalist photography', 'https://expertphotography.com/10-tips-minimalist-photography'],
  layering: ['Dante Sisofo: layering in street photography (PDF)', 'https://dantesisofo.com/wp-content/uploads/2026/01/Mastering-Layering-in-Street-Photography-by-Dante-Sisofo.pdf'],
  ethics: ['ExpertPhotography: street photography ethics', 'https://expertphotography.com/street-photography-ethics'],
  dpsDiptych: ['Digital Photography School: diptychs', 'https://digital-photography-school.com/use-diptychs-to-tell-a-story'],
  llTriptych: ['Luminous Landscape: triptych fundamentals', 'https://luminous-landscape.com/triptychs-part-1-3-fundamentals/'],
  f64: ['The Art Story: Group f/64', 'https://theartstory.org/amp/movement/group-f64/'],
  ppPictorial: ['PetaPixel: realism vs pictorialism', 'https://petapixel.com/2019/11/05/realism-vs-pictorialism-a-civil-war-in-photography-history/'],
  weeks: ['PhotoJeepers: 52-week challenge', 'https://photojeepers.com/52-week-photography-challenge'],
  limits: ['Contrastly: creative constraints', 'https://medium.com/contrastly/how-creative-constraints-can-improve-your-photos-b3ba3691201f'],
  moma: ['MoMA: Seeing Through Photographs (free course)', 'https://www.coursera.org/learn/seeing-through-photographs'],
  ebooks: ['Lightstalking: six free composition ebooks', 'https://lightstalking.com/6-free-e-books-on-photography-composition/'],
  amirshahi: ['Amirshahi et al. 2014, Art & Perception', 'https://doi.org/10.1163/22134913-00002024'],
  palmer: ['Palmer lab, UC Berkeley: spatial composition studies', 'https://palmerlab.berkeley.edu/spatial.html'],
  lines24: ['Leading lines eye-tracking study, 2024', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11763225'],
  gestalt23: ['Gestalt eye-tracking study, 2023', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10644408'],
  experts: ['Experts vs novices eye-tracking study', 'https://link.springer.com/chapter/10.1007/978-3-030-80091-8_89'],
};

/* ---------- reusable picture parts ---------- */
const STUDIO = (c, o = {}) => Object.assign({ t: 'studio', c }, o);
const HEAD = (light, o = {}) => Object.assign({ t: 'head', x: 150, y: 104, s: .95, light }, o);
const FACE_VB = [60, 32, 180, 120];
const PORTRAIT = (light, bg = '#7d7468', o = {}, opts = {}) => ({ els: [STUDIO(bg), HEAD(light, o)], opts: Object.assign({ vb: FACE_VB }, opts) });
const BUST_VB = [30, 20, 240, 160];
const FOG_SKY = { t: 'sky', top: '#aeb6bc', mid: '#c9cfd2', low: '#dadddc' };
const STORM_SKY = { t: 'sky', top: '#252b37', mid: '#3e4656', low: '#6b7384' };
const WARM_SKY = { t: 'sky', top: '#b9573c', mid: '#e48f4c', low: '#f8c56c' };
const NIGHTSKY = { t: 'sky', top: '#03050d', mid: '#0b1226', low: '#1d2540' };
const fogTrees = (o = {}) => [
  FOG_SKY, { t: 'ground', y: 150, c: o.g || '#8e9592', rows: false },
  { t: 'tree', x: 40, y: 150, h: 46, k: 'pine', c: '#b3b9b9', shadow: false }, { t: 'tree', x: 62, y: 152, h: 38, k: 'pine', c: '#b3b9b9', shadow: false },
  { t: 'tree', x: 250, y: 150, h: 42, k: 'pine', c: '#b3b9b9', shadow: false },
  { t: 'fog', y: 146, h: 18, o: .55 },
  { t: 'tree', x: 270, y: 162, h: 70, k: 'pine', c: '#7f8786', shadow: false },
  { t: 'tree', x: 18, y: 166, h: 80, k: 'pine', c: '#6f7775', shadow: false },
  { t: 'fog', y: 160, h: 16, o: .35 },
  o.tree === false ? null : { t: 'bare', x: o.x ?? 104, y: 176, h: o.h ?? 110, c: '#2c312f', seed: 7 },
];
/* one scene, cropped five ways */
const RATIO_BASE = [
  { t: 'sky', top: '#36507c', mid: '#9c8fa8', low: '#f2c08a' }, { t: 'sun', x: 150, y: 112, r: 7 },
  { t: 'mountains', y: 200, pts: [[-20, 112], [40, 86], [92, 108], [150, 70], [208, 104], [262, 82], [320, 110]], c: '#4a4d6a' },
  { t: 'sea', y: 120, c: '#4d5a7c' },
  { t: 'poly', pts: [[132, 214], [140, 142], [160, 142], [168, 214]], c: '#3a2b22', flat: true },
  { t: 'person', x: 150, y: 146, h: 30, pose: 'stand', f: 1, c: '#17161b', shadow: false },
];
const RATIOS = [['3:2', [0, 0, 300, 200]], ['4:5', [70, 0, 160, 200]], ['1:1', [50, 0, 200, 200]], ['16:9', [0, 15.6, 300, 168.8]], ['2.39:1', [0, 37.2, 300, 125.5]]];
/* a meadow with flowers near the lens and mountains far away */
const MEADOW = (blurNear, blurFar) => [
  { t: 'sky', pal: 'day', top: '#4c79ad', low: '#dfe9ee' },
  { t: 'mblur', dx: blurFar, dy: blurFar, els: [
    { t: 'mountains', y: 200, pts: [[-20, 104], [60, 62], [120, 96], [190, 50], [250, 92], [320, 74]], c: '#6d84a0', snow: true },
    { t: 'hills', y: 118, amp: 4, c: '#5f7f52', forest: true }, { t: 'ground', y: 124, c: '#6f8f45' },
  ] },
  { t: 'mblur', dx: blurNear, dy: blurNear, els: [
    { t: 'grass', y: 206, x0: -10, x1: 312, h: 42, step: 3, c: '#4d6d2e', lit: '#8fae55' },
    { t: 'stem', x: 60, y: 150, y2: 210, w: 2.4 }, { t: 'flower', x: 60, y: 150, r: 22, n: 16, pc: '#f7d35c', pc2: '#e7a630' },
    { t: 'stem', x: 112, y: 172, y2: 210, w: 2 }, { t: 'flower', x: 112, y: 172, r: 16, n: 14, pc: '#f2f0ea', pc2: '#d8d2c4' },
    { t: 'stem', x: 248, y: 162, y2: 210, w: 2.2 }, { t: 'flower', x: 248, y: 162, r: 19, n: 16, pc: '#f7d35c', pc2: '#e7a630' },
  ] },
];
const BW_PAIR = [{ t: 'sky', pal: 'day', top: '#5d86b6' }, { t: 'hills', y: 116, amp: 4, c: '#6a8650', forest: true }, { t: 'ground', y: 122, c: '#5e7d3a' }, { t: 'person', x: 168, y: 188, h: 110, pose: 'stand', f: -1, coat: '#da5640', pants: '#5a4d43' }];
const STREET_LIGHT = [{ t: 'hardlight' }, { t: 'person', x: 168, y: 168, h: 86, f: -1, coat: '#2a2a2e', shadow: false }];
const panScene = (blur) => [
  { t: 'mblur', dx: blur, dy: 0, els: [{ t: 'sky', pal: 'day', top: '#5d86b6' }, { t: 'skyline', y: 130, seed: 5, s: 1.1, lit: 0, c: '#7e8c9c' }, { t: 'tree', x: 40, y: 150, h: 60 }, { t: 'tree', x: 230, y: 150, h: 70 }, { t: 'ground', y: 150, c: '#6c6f72' }] },
  { t: 'cyclist', x: 150, y: 170, s: 58, c: '#1d2126' },
];
const icmForest = { els: [{ t: 'mblur', dx: 0, dy: 14, els: [{ t: 'forest' }] }] };
const seaScene = (smooth) => [
  smooth ? { t: 'mblur', dx: 14, dy: 1, els: [{ t: 'sky', pal: 'day', top: '#5a7896', mid: '#9fb3c4', low: '#e2e7ea' }, { t: 'clouds', list: [[80, 40, 120], [220, 60, 140], [150, 22, 100]], o: .9 }] }
    : { t: 'sky', pal: 'day', top: '#5a7896', mid: '#9fb3c4', low: '#e2e7ea' },
  smooth ? null : { t: 'clouds', list: [[80, 40, 120], [220, 60, 140], [150, 22, 100]], o: .9 },
  smooth ? { t: 'mblur', dx: 10, dy: 2.5, els: [{ t: 'sea', y: 110, c: '#5b7a95' }] } : { t: 'sea', y: 110, c: '#5b7a95' },
  smooth ? { t: 'fog', y: 150, h: 40, o: .25, c: '#e8eef2' } : null,
  { t: 'rock', x: 205, y: 166, w: 90, h: 54, c: '#3b3a37' }, { t: 'rock', x: 248, y: 176, w: 60, h: 30, c: '#2f2e2c' },
];
const astroScene = (trail) => [
  NIGHTSKY, trail ? null : { t: 'milky', x: 170, y: 70, a: -32 },
  { t: 'stars', n: 190, seed: 12, y1: 150, trail, px: 40, py: -60 },
  { t: 'mountains', y: 200, pts: [[-20, 150], [50, 128], [110, 146], [180, 118], [250, 140], [320, 126]], c: '#0b0d14', mist: 0 },
  { t: 'tree', x: 70, y: 176, h: 54, k: 'pine', c: '#06070b', shadow: false }, { t: 'tree', x: 88, y: 180, h: 38, k: 'pine', c: '#06070b', shadow: false },
  { t: 'ground', y: 172, c: '#07080c', rows: false },
  { t: 'person', x: 214, y: 176, h: 30, pose: 'stand', f: -1, c: '#05060a', shadow: false },
];
const glassScene = (glare) => [
  { t: 'sky', top: '#14254f', mid: '#2f4c88', low: '#9d8fb3' }, { t: 'skyline', y: 150, seed: 3, s: 1.2, lit: .35, c: '#121a2e' },
  { t: 'ground', y: 150, c: '#0e121c', rows: false },
  { t: 'rect', x: -10, y: 176, w: 320, h: 40, c: '#1b1712' },
  glare ? { t: 'glare', o: .5, els: [{ t: 'glow', x: 230, y: 70, r: 60, c: '#ffe2b0', o: .9 }, { t: 'rect', x: 214, y: 40, w: 32, h: 26, rx: 4, c: '#ffe9c4' }, { t: 'person', x: 110, y: 230, h: 160, pose: 'stand', f: 1, c: '#c9cbd2', shadow: false }, { t: 'rect', x: 20, y: 20, w: 70, h: 90, c: '#d7d0c0', o: .6 }] } : null,
];
const macroScene = (near) => near ? [
  { t: 'bg', c: '#2f4a26' }, { t: 'bokeh', n: 16, r: 20, blur: 6, cols: ['#9ccc5a', '#cfe08a', '#4d7a32', '#f2eaa0'] },
  { t: 'flower', x: 176, y: 108, r: 132, n: 22, pc: '#f7d35c', pc2: '#e7a630', rot: 8 },
] : [
  { t: 'sky', pal: 'day' }, { t: 'hills', y: 110, amp: 5, c: '#6b8a56', forest: true }, { t: 'ground', y: 118, c: '#5d7a40' },
  { t: 'house', x: 236, y: 122, s: 1.4, c: '#8a6e5a' }, { t: 'pole', x: 270, top: 40 }, { t: 'tree', x: 40, y: 126, h: 60 },
  { t: 'grass', y: 206, x0: -10, x1: 312, h: 42, step: 3, c: '#4d6d2e', lit: '#8fae55' }, { t: 'stem', x: 150, y: 150, y2: 210, w: 1.6 }, { t: 'flower', x: 150, y: 150, r: 9, n: 14, pc: '#f7d35c', pc2: '#e7a630' },
  { t: 'stem', x: 96, y: 168, y2: 210, w: 1.6 }, { t: 'flower', x: 96, y: 168, r: 8, n: 14, pc: '#f2f0ea', pc2: '#d8d2c4' },
];
const LONE_SNOW = (h = 70, x = 200) => [{ t: 'sky', top: '#c9d3dc', mid: '#dde3e8', low: '#eef1f3' }, { t: 'ground', y: 134, c: '#f1f4f6', rows: false }, { t: 'bare', x, y: 140, h, c: '#2c3236', seed: 4 }];
const COMP = (bg, coat) => [{ t: 'bigwall', y: 162, c: bg }, { t: 'pavement', y: 162, c: '#9a948a' }, { t: 'person', x: 196, y: 172, h: 104, f: -1, coat, pants: '#2b2f38' }];
const inset = (marks) => [{ t: 'rect', x: 238, y: 8, w: 56, h: 56, rx: 28, c: '#1d2027', o: .82 }, { t: 'hues', x: 266, y: 36, r: 23, marks }];
const harmony = {
  comp: { els: [...COMP('#2f5f8f', '#e58a2e'), ...inset([30, 210])], opts: { light: -1 } },
  anal: { els: [WARM_SKY, { t: 'sun', x: 188, y: 104, r: 9 }, { t: 'sea', y: 120, c: '#a8573a' }, { t: 'ground', y: 168, c: '#3a1f16', rows: false }, { t: 'person', x: 96, y: 170, h: 40, pose: 'stand', f: 1, c: '#2a160f', shadow: false }, { t: 'birds', x: 52, y: 62, s: 1.4, list: [[0, 0], [16, 6], [30, -4]], c: '#3a1a12' }, ...inset([10, 30, 48])] },
  mono: { els: [{ t: 'sky', top: '#0c1a3c', mid: '#28457e', low: '#7f8fbf' }, { t: 'skyline', y: 160, seed: 9, s: 1.1, lit: 0, c: '#172846' }, { t: 'ground', y: 160, c: '#132038', rows: false }, { t: 'person', x: 112, y: 176, h: 40, pose: 'walk', f: 1, c: '#0b1426', shadow: false }, { t: 'moon', x: 214, y: 50, r: 12 }, ...inset([220])] },
};
const DIST = (far) => (far ? [
  { t: 'sky', pal: 'day', top: '#5a86b8', low: '#e6edf1' },
  { t: 'mountains', y: 200, pts: [[-40, 160], [60, 70], [150, 6], [240, 64], [340, 150]], c: '#6f86a0', snow: true, mist: .15 },
  { t: 'ground', y: 168, c: '#6a8a4c' },
  { t: 'person', x: 150, y: 214, h: 150, pose: 'stand', f: 1, coat: '#c0392b', pants: '#2e3440' },
] : [
  { t: 'sky', pal: 'day', top: '#5a86b8', low: '#e6edf1' },
  { t: 'mountains', y: 200, pts: [[-40, 128], [80, 120], [130, 112], [150, 101], [170, 112], [220, 120], [340, 128]], c: '#7d93ab', snow: true, mist: .2 },
  { t: 'hills', y: 128, amp: 3, c: '#6f8a58', forest: true }, { t: 'ground', y: 134, c: '#6a8a4c' },
  { t: 'tree', x: 40, y: 150, h: 56 }, { t: 'tree', x: 262, y: 156, h: 64 },
  { t: 'person', x: 150, y: 214, h: 150, pose: 'stand', f: 1, coat: '#c0392b', pants: '#2e3440' },
]);
const EYE = (f) => ({ els: [{ t: 'sky', top: '#3a3557', mid: '#d0867f', low: '#ffc07a' }, { t: 'sun', x: 214, y: 112, r: 8 }, { t: 'sea', y: 120, c: '#58517a' }, { t: 'ground', y: 156, c: '#2a2230', rows: false }, { t: 'person', x: 96, y: 182, h: 84, pose: 'walk', f, c: '#1a1520', shadow: false }], ov: f > 0 ? { t: 'lines', pts: [[104, 106, 206, 112]] } : { t: 'thirds', dots: false } });
const GEST = {
  near: { els: [{ t: 'sky', pal: 'day' }, { t: 'ground', y: 140, c: '#b9a984', rows: false }, ...[60, 76, 92].map((x, i) => ({ t: 'person', x, y: 176, h: 70, pose: 'stand', f: i ? -1 : 1, coat: '#33475e' })), ...[212, 228].map((x, i) => ({ t: 'person', x, y: 176, h: 70, pose: 'stand', f: i ? -1 : 1, coat: '#33475e' }))], opts: DAY },
  alike: { els: [{ t: 'sky', pal: 'day' }, { t: 'ground', y: 140, c: '#b9a984', rows: false }, ...[40, 76, 112, 148, 184, 220, 256].map((x, i) => ({ t: 'person', x, y: 176, h: 70, pose: 'stand', f: 1, coat: [1, 4, 5].includes(i) ? '#c0392b' : '#3b4656' }))], opts: DAY },
  close: { els: [{ t: 'bigwall', y: 200, c: '#d8cfc0' }, { t: 'wheel', x: 300, y: 100, r: 110 }], opts: { light: -1 } },
};

/* ---------- Light ---------- */
LIGHT.push(
  {
    id: 'patterns', name: 'Portrait lighting patterns',
    sum: 'Four classic ways to light a face, each named after the shadow the nose makes.',
    body: [
      'Move the light, or turn the person, and watch the nose shadow change. Each position has a name and a mood.',
      '<b>Loop:</b> light 30–45° to one side and a little above the eyes. The nose casts a small loop of shadow toward the cheek. It flatters almost everyone.',
      '<b>Rembrandt:</b> light about 45° to the side and higher. The nose shadow joins the cheek shadow and leaves a small triangle of light under the far eye. Moody and classic.',
      '<b>Butterfly:</b> light straight in front and above. A small butterfly-shaped shadow sits under the nose, and the cheekbones look sculpted.',
      '<b>Split:</b> light at 90°, right beside the face. Half the face is lit and half is in shadow. Dramatic.',
      'When the face is turned a little, lighting the side turned away from you (short lighting) slims it. Lighting the side turned toward you (broad lighting) widens it.',
    ],
    try: 'Sit someone beside a window and slowly turn their head toward it and away. Name each pattern as it appears.',
    scene: PORTRAIT('rembrandt'),
    gallery: [['Loop', PORTRAIT('loop')], ['Rembrandt', PORTRAIT('rembrandt')], ['Butterfly', PORTRAIT('butterfly')], ['Split', PORTRAIT('split')]],
    src: [SRC.slr, SRC.fsPatterns],
  },
  {
    id: 'hardsoft', name: 'Hard and soft light',
    sum: 'A small light makes crisp shadows. A big light makes gentle ones.',
    body: [
      'Look at the edge of a shadow. If it’s sharp, the light is hard: direct sun, a bare bulb, a small flash. If it fades gradually, the light is soft: an overcast sky, a big window, light bounced off a wall.',
      'What matters is how big the light is compared with the subject. The sun is huge, but it’s so far away that it acts like a tiny point. A lamp gets softer as you move it closer, or when you shine it through a curtain.',
      'Hard light shows texture and drama. Soft light flatters faces and hides blemishes.',
    ],
    try: 'Photograph the same mug in direct sun, then in open shade. Compare the shadow edges.',
    scene: { els: [{ t: 'bg', c: '#cfc6b8' }, { t: 'table', y: 150, c: '#8a6a4c' }, { t: 'ball', x: 136, y: 142, r: 28, c: '#d8573c' }], opts: { light: -1 } },
    pair: { a: PORTRAIT('rembrandt', '#c9c1b4', { wall: true }, { vb: BUST_VB }), al: 'Hard light: crisp shadow edges', b: PORTRAIT('rembrandt', '#c9c1b4', { wall: true, soft: 7 }, { vb: BUST_VB }), bl: 'Soft light: shadows fade gently', note: 'Same light position, same face. Only the size of the light changed.' },
    src: [SRC.sbHard, SRC.shotkit],
  },
  {
    id: 'keys', name: 'High key and low key',
    sum: 'Mostly bright tones for an airy mood, mostly dark tones for drama.',
    body: [
      '<b>High key:</b> a light background, light clothes, soft even light, and an exposure pushed brighter, often +1 to +2 stops of exposure compensation. Few shadows; clean and cheerful.',
      '<b>Low key:</b> a dark background, one light from the side, and an exposure set so the highlights look right, usually darker than the meter suggests. Most of the frame is shadow, and that’s the point.',
      'Keep the ISO low for both. Noise shows badly in big, smooth areas.',
    ],
    try: 'Make a low-key portrait at night with one lamp to the side and every other light off.',
    scene: PORTRAIT('split', '#16161a', { shirt: '#1c1d22' }),
    pair: { a: PORTRAIT('flat', '#f3f0ea', { shirt: '#e4dfd6', hair: '#6e5139' }), al: 'High key', b: PORTRAIT('split', '#16161a', { shirt: '#1c1d22' }), bl: 'Low key' },
    src: [SRC.fujiKey, SRC.fsKey],
  },
  {
    id: 'fillflash', name: 'Fill flash and reflectors',
    sum: 'When the sun is behind someone, bounce a little light back into their face.',
    body: [
      'Backlight gives lovely glowing hair, but the face goes dark. You can brighten the whole exposure and lose the sky, or add light just to the face.',
      'A reflector, a white card, or even a pale wall bounces sunlight back. A flash set about one stop weaker than normal (flash compensation −1) lifts shadows without looking flashed.',
      'Set the exposure for the background first, then add just enough fill to the face.',
    ],
    try: 'Backlight a friend, then hold a white sheet of paper below their face, just out of frame. Watch the shadows lift.',
    scene: PORTRAIT('rimfill', '#e9dbbc', {}, { vb: BUST_VB }),
    bad: Object.assign(PORTRAIT('rim', '#e9dbbc', {}, { vb: BUST_VB }), { why: 'Backlight with no fill: bright edges, but the face is lost in shadow.' }),
    src: [SRC.dpsFill],
  },
  {
    id: 'weather', name: 'Fog, snow and rain',
    sum: 'Bad weather makes good pictures. Adjust the exposure and protect your gear.',
    body: [
      '<b>Fog</b> hides clutter and separates layers: near things are dark, far things fade away. Meters make fog look gray, so add about +⅔ to +1 stop.',
      '<b>Snow</b> fools the meter even more. Left alone it comes out dull gray. Add +1 to +2 stops so it looks white, and check that it isn’t blown out.',
      '<b>Rain:</b> shoot from shelter and look for reflections and umbrellas. Around 1/60 s turns rain into streaks; 1/500 s or faster freezes drops. Wipe the lens often and keep the camera covered between shots.',
    ],
    try: 'Next foggy morning, find one tree or lamp post and use the fog as your background.',
    scene: { els: fogTrees() },
    pair: { a: { els: SNOW, opts: { pal: 'day', bright: .66 } }, al: 'What the meter gives: gray snow', b: { els: SNOW, opts: DAY }, bl: '+1⅓ stops: white snow' },
    src: [SRC.fog, SRC.dpsWeather],
  },
);

/* ---------- Composition: seeing ---------- */
const SEEING = [
  {
    id: 'gestalt', name: 'How the eye groups things', cam: 'thirds',
    sum: 'People see groups, not single objects: things that are close, alike, or lined up belong together, and the mind fills in missing parts.',
    body: [
      'Psychologists call these the Gestalt principles. Photographers use them to make busy scenes read simply.',
      '<b>Closeness:</b> things near each other read as a group. <b>Similarity:</b> things of the same color or shape link up, even far apart. <b>Closure:</b> the mind completes shapes cut by the frame. <b>Continuity:</b> the eye follows smooth lines and curves. <b>Common fate:</b> things moving the same way read as one.',
      'Use them to decide what belongs together, and what should stand apart.',
    ],
    try: 'Find a group of people, birds or chairs. Move until they fall into clear clusters.',
    scene: GEST.near,
    gallery: [['Closeness: two groups, not five people', GEST.near], ['Similarity: the red coats form a set', GEST.alike], ['Closure: half a wheel still reads as a wheel', GEST.close]],
    research: { text: 'In a 2023 eye-tracking study, 33 students looked at 40 photos. Photos built on closure or figure-ground got calmer eye movements and were rated more pleasing. Photos full of similar repeated things scattered the gaze and were rated the most complex and least pleasing. A small study, but a good hint: keep repetition simple.', src: [SRC.gestalt23] },
    src: [SRC.ppGestalt, SRC.adGestalt],
  },
  {
    id: 'elements', name: 'Line, shape, form and texture', cam: 'thirds',
    sum: 'Every photo is built from a few visual elements. Learn their names and you start seeing pictures everywhere.',
    body: [
      '<b>Line</b> leads the eye and divides the frame. <b>Shape</b> is a flat outline, and backlight shows it best (think silhouettes). <b>Form</b> is volume, and side light shows it with a lit side and a shadow side. <b>Texture</b> is surface, and low light skimming across it makes every bump cast a shadow.',
      'Tone (light and dark) and color are the other two building blocks. Most strong photos lean hard on one or two elements, not all of them.',
    ],
    try: 'Go out looking for only one element, say texture, for a whole walk.',
    scene: { els: [{ t: 'bg', c: '#cfc6b8' }, { t: 'table', y: 150, c: '#8a6a4c' }, { t: 'ball', x: 150, y: 142, r: 28, c: '#d8573c' }], opts: { light: -1 } },
    gallery: [['Line', null, 'leading'], ['Shape', null, 'silhouette'], ['Form', { els: [{ t: 'bg', c: '#cfc6b8' }, { t: 'table', y: 150, c: '#8a6a4c' }, { t: 'ball', x: 150, y: 142, r: 28, c: '#d8573c' }], opts: { light: -1 } }], ['Texture', { els: [{ t: 'bark' }] }]],
    src: [SRC.llElements],
  },
  {
    id: 'harmony', name: 'Color harmony', cam: 'thirds',
    sum: 'Some color combinations feel calm, others vivid. Pick one on purpose.',
    body: [
      '<b>Complementary:</b> colors opposite each other on the color wheel, like blue and orange or red and green. Strong contrast; the subject pops.',
      '<b>Analogous:</b> neighbors on the wheel, like red, orange and yellow. Calm and unified, typical of sunsets and autumn.',
      '<b>Monochrome:</b> shades of one color. Moody and simple, like blue hour.',
      'Other schemes exist (triadic, split-complementary), but the rule that matters most is to let one color dominate and use another as an accent.',
    ],
    try: 'Pick a color pair before you leave, say blue and orange, and only shoot scenes that have both.',
    scene: harmony.comp,
    gallery: [['Complementary: blue and orange', harmony.comp], ['Analogous: red, orange, yellow', harmony.anal], ['Monochrome: shades of blue', harmony.mono]],
    src: [SRC.bhColor, SRC.fsColor],
  },
  {
    id: 'eyeline', name: 'Eyelines', cam: 'thirds',
    sum: 'Where a person looks or heads, the viewer looks too. It works like an invisible leading line.',
    body: [
      'People follow gazes automatically, and the direction someone walks works the same way. A subject looking or moving toward something in the frame links the two and tells a small story.',
      'A subject looking out of the frame makes the viewer wonder what they see. That works when you leave room on that side. Two people looking at each other create a line between them; a person looking into the lens connects straight to the viewer.',
    ],
    try: 'Photograph someone looking at something: a view, a pet, a cup of coffee. Keep both in the frame.',
    scene: EYE(1),
    bad: Object.assign(EYE(-1), { why: 'Walking away from the sun, the person leads the eye out of the left edge, and the two halves of the picture don’t connect.' }),
    src: [SRC.epEye, SRC.mcImplied],
  },
  {
    id: 'aspect', name: 'Aspect ratio and crop', cam: 'thirds',
    sum: 'The shape of the frame changes the picture. Choose it on purpose.',
    body: [
      '<b>3:2</b> is what most cameras shoot; phones shoot <b>4:3</b>. <b>4:5</b> is a tall frame for portraits and social feeds. <b>1:1</b> square suits centered and symmetric subjects. <b>16:9</b> is wide, for landscapes and video. <b>2.39:1</b> is the cinema letterbox, for wide, story-like frames.',
      'You can crop in the camera or later, but heavy crops throw away pixels. If you plan to crop square, leave room around the subject when you shoot. The Camera tab has crop guides for each ratio.',
    ],
    try: 'Shoot one scene, then crop it four ways. Which shape tells the story best?',
    scene: { els: RATIO_BASE, ov: { t: 'crop', r: .8 } },
    gallery: RATIOS.map(([l, vb]) => [l, { els: RATIO_BASE, opts: { vb } }]),
    src: [SRC.canonRatio, SRC.boris],
  },
  {
    id: 'distance', name: 'Distance shapes perspective', cam: 'thirds',
    sum: 'How big the background looks depends on where you stand, not on the lens.',
    body: [
      'Stand close with a wide lens and the background shrinks and spreads out. Step far back and zoom in so your subject is the same size, and the background looms large behind them.',
      'People call that telephoto “compression”, but it really comes from your distance. Faces work the same way: very close shots exaggerate the nose, so step back a few paces and zoom in for flattering portraits.',
    ],
    try: 'Photograph a friend in front of a distant building, first close with 0.5×, then from far away with your longest zoom. Keep them the same size.',
    scene: { els: DIST(true), opts: DAY },
    pair: { a: { els: DIST(false), opts: DAY }, al: 'Close, with a wide lens', b: { els: DIST(true), opts: DAY }, bl: 'Far back, zoomed in', note: 'Same person, same size in the frame. The mountain grew because the camera moved back.' },
    src: [SRC.fsComp, SRC.plComp],
  },
];
COMPOSITION.push(...SEEING);

/* ---------- Creative techniques ---------- */
const TECH = [
  {
    id: 'panning', name: 'Panning and camera movement',
    sum: 'Move the camera during a slow exposure. Follow a moving subject to streak the background, or sweep across a still scene to paint with it.',
    body: [
      '<b>Panning:</b> set the shutter to around 1/30–1/60 s. Follow the subject smoothly, press the shutter while you’re still moving, and keep following after the click. Shoot bursts; expect many misses.',
      '<b>Intentional camera movement:</b> use 1/4 s to 1 s and sweep the camera along the lines in the scene, up a row of tree trunks or along a horizon. In bright light, use a small aperture, the lowest ISO, or an ND filter.',
    ],
    try: 'Stand by a cycle path, set 1/30 s and pan with riders until one comes out sharp against streaks.',
    scene: { els: panScene(9), opts: DAY },
    pair: { a: { els: panScene(9), opts: DAY }, al: 'Panning at 1/30 s', b: icmForest, bl: 'Upward sweep at 1/2 s' },
    src: [SRC.ppIcm, SRC.fsIcm],
  },
  {
    id: 'multiexp', name: 'Multiple exposures',
    sum: 'Combine two pictures in one frame. A silhouette filled with a landscape is the classic.',
    body: [
      'Many cameras have a multiple-exposure mode; on a phone, use an app or layers in an editor. The trick: where the first picture is white, the second shows through only faintly; where it’s dark, the second fills it in.',
      'Recipe: first, a clean profile or silhouette against a bright, overexposed sky. Second, something with texture: trees, a city, flowers. An easy first step is a non-overlapping double: the moon shot with a long lens, placed in the dark sky of a city shot.',
    ],
    try: 'Shoot a friend against a white sky, then a row of trees, and blend them with Screen or Lighten in an editor.',
    scene: { els: [STUDIO('#ecebe6', { hi: .2, lo: .08 }), { t: 'dexp', mask: [HEAD('flat', { y: 112, s: 1.05 })], els: [{ t: 'sky', top: '#d9dde0', mid: '#e7e9ea', low: '#eef0f0' }, { t: 'mountains', y: 200, pts: [[-20, 130], [70, 92], [140, 120], [210, 86], [320, 128]], c: '#7b8a8e', mist: .4 }, { t: 'fog', y: 140, h: 20, o: .5 }, ...[60, 90, 112, 140, 170, 196, 226, 250].map((x, i) => ({ t: 'tree', x, y: 214, h: 70 + (i * 37 % 60), k: 'pine', c: '#2a3532', shadow: false }))] }], opts: { vb: BUST_VB } },
    src: [SRC.adMulti],
  },
  {
    id: 'lightpaint', name: 'Light painting',
    sum: 'In the dark, a long exposure records anything that glows as it moves.',
    body: [
      'Put the camera on a tripod. Focus manually on the spot where you’ll paint (shine a torch there to focus), then set about 10–30 s, f/8 and ISO 100–200.',
      'Wear dark clothes and keep moving so you don’t show up. Draw with a phone torch, LED strips or a sparkler (outdoors, safely). A short flash at the end freezes a person in the scene.',
    ],
    try: 'Write a word in the air with your phone torch, backwards so it reads the right way in the photo.',
    scene: { els: [NIGHTSKY, { t: 'stars', n: 60, seed: 3, y1: 90 }, { t: 'ground', y: 150, c: '#0b0c12', rows: false }, { t: 'tree', x: 250, y: 152, h: 70, k: 'pine', c: '#06070b', shadow: false }, { t: 'person', x: 168, y: 176, h: 62, pose: 'stand', f: -1, c: '#0c0d13', shadow: false }, { t: 'lightline', c: '#62d5ff', w: 2.2, d: 'M40,150 C50,70 120,60 118,112 C116,150 70,150 84,118 C98,86 150,86 160,124 C170,160 210,150 214,118 C218,86 260,80 270,132' }] },
    src: [SRC.dpsPaint],
  },
  {
    id: 'ndlong', name: 'Long exposure in daylight',
    sum: 'A dark ND filter lets you use shutter speeds of many seconds in daylight. Water turns to mist and clouds streak.',
    body: [
      'ND filters are sunglasses for the lens, rated in stops. 3 stops makes the exposure 8× longer, 6 stops 64×, and 10 stops about 1000×, so 1/125 s becomes about 8 s.',
      'Use a tripod and a 2-second timer or remote. Focus before you fit a dark filter, because the camera can’t see through it well. A shutter-speed calculator app does the maths.',
    ],
    try: 'Start with a 3-stop filter at dusk by a river or the sea, and try 1 s, 4 s and 15 s.',
    scene: { els: seaScene(true), opts: DAY },
    pair: { a: { els: seaScene(false), opts: DAY }, al: 'At 1/250 s', b: { els: seaScene(true), opts: DAY }, bl: 'At 30 s with an ND filter' },
    src: [SRC.bhNd],
  },
  {
    id: 'hyperfocal', name: 'Sharp from front to back',
    sum: 'Focus at the hyperfocal distance, and everything from half that distance to the horizon is acceptably sharp.',
    body: [
      'For landscapes with something close to the lens, use f/8–f/11 and don’t focus on the horizon. As a rule of thumb, focus about a third of the way into the scene, or look the distance up in a depth-of-field app. For example, a 24 mm lens at f/11 on a full-frame camera has a hyperfocal distance of about 1.7 m, so everything from about 0.9 m to infinity is sharp.',
      'If the foreground is very close, shoot several frames focused at different distances and blend them in software. That’s called focus stacking.',
    ],
    try: 'Find flowers close to a far view. Shoot once focused on the horizon and once at the hyperfocal distance, then zoom in on both.',
    scene: { els: MEADOW(0, 0), opts: DAY },
    bad: { els: MEADOW(3.2, 0), opts: DAY, why: 'Focused on the far mountains at f/4, the flowers right in front of the lens go soft.' },
    src: [SRC.fujiHyper, SRC.canonHyper],
  },
  {
    id: 'astro', name: 'Stars and the Milky Way',
    sum: 'A wide lens, a wide aperture, a tripod, and an exposure short enough to keep the stars as points.',
    body: [
      'Go far from city lights on a moonless night and let your eyes adjust. Focus manually on a bright star, magnified on the screen.',
      'Start around f/2.8, ISO 3200 and the 500 rule: the longest exposure in seconds is about 500 ÷ (focal length × crop factor). A 14 mm lens on full frame allows about 35 s; 24 mm allows about 20 s. On high-resolution cameras, go shorter. Newer iPhones in Night mode on a tripod can expose for up to 30 s.',
    ],
    try: 'Check a light-pollution map for the darkest place within an hour of you, then go on a clear night with no moon.',
    scene: { els: astroScene(0) },
    bad: { els: astroScene(4.5), why: 'Too long for the lens: the Earth turns during the exposure and every star smears into a dash.' },
    src: [SRC.astro],
  },
  {
    id: 'macro', name: 'Macro and close-up',
    sum: 'Get closer than your lens normally allows. Depth of field shrinks to millimeters.',
    body: [
      'True macro shows the subject life-size on the sensor (1:1). Cheaper routes: a screw-on close-up filter, extension tubes, or your phone’s macro mode.',
      'Depth of field is tiny, so use f/8–f/11 and focus by rocking slowly forward and back instead of turning the focus ring. Soft or side light works best, and a still day helps a lot.',
    ],
    try: 'Get close enough that one flower’s petals run off the edges of the frame. Then try just its center.',
    scene: { els: macroScene(true) },
    bad: { els: macroScene(false), opts: DAY, why: 'From a normal distance the flower is tiny, and the house and pole compete with it.' },
    src: [SRC.plMacro],
  },
  {
    id: 'bw', name: 'Black and white',
    sum: 'Without color, a photo is made of light, shadow, shape and texture.',
    body: [
      'Look for strong contrast, directional light, shapes and textures. Colors that differ only in hue, like red against green, can turn into the same gray and merge.',
      'Shoot RAW with a black-and-white preview: you see in monochrome but keep the color for editing. When converting, use the color sliders. Darkening blue makes a sky dramatic; brightening orange lightens skin.',
    ],
    try: 'Switch your camera to monochrome for a week and hunt for shadows.',
    scene: { els: STREET_LIGHT, opts: { gray: true, contrast: 1.15 } },
    pair: { a: { els: BW_PAIR, opts: DAY }, al: 'In color: red stands out from green', b: { els: BW_PAIR, opts: { pal: 'day', gray: true } }, bl: 'In black and white: the coat and grass merge', note: 'The red and green have almost the same brightness, so without color they become the same gray.' },
    src: [SRC.fsBw],
  },
  {
    id: 'zone', name: 'The zone system',
    sum: 'Ansel Adams’ way to decide in advance how dark or bright each part of the picture will be.',
    body: [
      'The scale runs from Zone 0 (pure black) to Zone X (pure white), one stop apart. Zone V is middle gray, and that’s what any meter tries to turn everything into.',
      'So meter the part that matters and decide where it belongs. Dark rock with detail belongs in Zone III: meter it and expose two stops less. Snow with texture belongs in Zone VII: meter it and expose two stops more.',
    ],
    try: 'With spot metering, meter a dark coat, then a white wall, and see how far apart they are in stops.',
    scene: { els: [{ t: 'zones' }] },
    src: [SRC.llZone],
  },
  {
    id: 'glass', name: 'Shooting through glass',
    sum: 'Press the lens against the window and shoot straight on to lose the reflections.',
    body: [
      'Put the lens, or your phone, flat against the glass and shade it with your hand, a hood or a dark cloth. Turn the flash off, and wipe the spot you shoot through.',
      'At night, turn off the lights in the room behind you. If you can’t get close, a polarizing filter cuts many reflections.',
    ],
    try: 'Next time you’re on a train, plane or high floor, shoot through the window with the phone pressed flat to the glass.',
    scene: { els: glassScene(false) },
    bad: { els: glassScene(true), why: 'From a step back, the lamp, the room and the photographer reflect in the glass.' },
    src: [SRC.pfGlass, SRC.adGlass],
  },
];

/* ---------- iPhone ---------- */
IPHONE.push(
  { id: 'styles', name: 'Photographic Styles', sum: 'Set a look for tone and warmth before you shoot.', body: ['On iPhone 13 and later, Photographic Styles change tone and warmth in a smarter way than a filter, keeping skin looking natural. Find them in the Camera app or under Settings › Camera.', 'On iPhone 16 and later you can change a photo’s style again afterwards, in Photos. Pick one look and keep it for a whole series so the photos belong together.'] },
  { id: 'outside', name: 'View outside the frame', sum: 'See what’s just outside your shot before it walks in.', body: ['Settings › Camera › View Outside the Frame (iPhone 11 and later). With the 1× or zoom lens selected, the wider camera shows the surroundings, dimmed, around the frame.', 'It helps you spot people about to walk in, and tells you when stepping back would make a better frame.'] },
);

/* ---------- Tips ---------- */
TIPS.push(
  { id: 'critique', name: 'Critique a photo in four steps', sum: 'A teacher’s method for judging any photo, yours included, without jumping to “I like it”.', steps: ['<b>Describe.</b> Say only what you see: subject, setting, light, colors. No opinions yet.', '<b>Analyze.</b> How is it built? Where is the subject, where do lines lead, what’s sharp, where’s the brightest spot?', '<b>Interpret.</b> What is it about? What mood or story does it suggest, and which choices create it?', '<b>Judge.</b> Does it work? What would make it stronger: a step closer, a lower angle, a different moment?'], body: ['Review mode in the Camera tab walks you through these steps for any photo.'], src: [SRC.gvsu] },
  { id: 'fiveways', name: 'Five things only photos do', sum: 'A famous curator’s list of how a photo differs from the world in front of you.', steps: ['<b>The thing itself.</b> A photo records whatever is there, so choosing the subject is half the work.', '<b>The detail.</b> Photos show fragments, and a small detail can stand for a whole story.', '<b>The frame.</b> The edges decide what’s in and what’s out, and they create links that weren’t obvious in person.', '<b>Time.</b> Every photo is a slice of time, from 1/4000 s to many minutes.', '<b>Vantage point.</b> Where you stand changes everything: high, low, near, far.'], body: ['From John Szarkowski’s 1966 book <i>The Photographer’s Eye</i> (summarized from secondhand descriptions).'] },
);

/* ---------- Genres ---------- */
const CINE = [{ t: 'sky', top: '#0e2236', mid: '#1f4a5c', low: '#557d84' }, { t: 'skyline', y: 150, seed: 6, s: 1.2, lit: .4, c: '#0c1a26' }, { t: 'wetstreet', y: 150 }, { t: 'streetlamp', x: 200, y: 176, h: 120, warm: '#ffb45e' }, { t: 'person', x: 222, y: 178, h: 48, pose: 'wait', f: -1, coat: '#7a3e22', shadow: false }, { t: 'fog', y: 140, h: 22, o: .18, c: '#9fd0d8' }];
const LAYERS3 = [{ t: 'sky', top: '#6c7fa6', mid: '#c7a3a0', low: '#f2c690' }, { t: 'skyline', y: 120, seed: 14, s: 1, lit: 0, c: '#6d6070' }, { t: 'pavement', y: 120, c: '#8a7f78' }, { t: 'person', x: 236, y: 128, h: 28, f: -1, coat: '#2f5fa8' }, { t: 'person', x: 150, y: 150, h: 52, f: 1, coat: '#e0b33c' }, { t: 'person', x: 34, y: 230, h: 190, pose: 'stand', f: 1, coat: '#7a2a24', shadow: false }];
const DIPTYCH = { els: [{ t: 'bg', c: '#f2efe8' }, { t: 'panel', x: 6, y: 10, w: 140, h: 180, vb: [80, 6, 140, 180], pal: 'day', els: [{ t: 'sky', pal: 'day' }, { t: 'hills', y: 132, amp: 4, c: '#6f8a58', forest: true }, { t: 'ground', y: 140, c: '#5d7a40' }, { t: 'tree', x: 150, y: 158, h: 92, c: '#2e4a30' }] }, { t: 'panel', x: 154, y: 10, w: 140, h: 180, vb: [80, 6, 140, 180], pal: 'day', els: [{ t: 'sky', top: '#8e9cab', mid: '#c4ccd4', low: '#e6eaee' }, { t: 'hills', y: 132, amp: 4, c: '#c9d1d8' }, { t: 'ground', y: 140, c: '#eef1f4', rows: false }, { t: 'bare', x: 150, y: 158, h: 100, c: '#3a3430', snow: true }, { t: 'snowfall', n: 70 }] }], opts: { flat: true } };
const GENRES = [
  { id: 'sports', name: 'Sports and action', sum: 'Fast shutter, continuous focus, and knowing where the action will go.', steps: ['Shutter at 1/500–1/1000 s or faster; raise the ISO to get there.', 'Continuous autofocus (AF-C or AI Servo) and short bursts.', 'Stand where the action comes toward you, not past you.', 'Learn the sport so you can anticipate the peak moment.', 'Get faces and the ball in the frame; shoot the emotion after the play.'], body: [], src: [SRC.sports] },
  { id: 'wildlife', name: 'Wildlife and pets', sum: 'Get to their eye level, focus on the eye, and be patient.', steps: ['Lie down or crouch to the animal’s eye level.', 'Focus on the nearest eye.', 'Shoot in soft or low, golden light.', 'Learn their habits: feeding times, favourite perches.', 'Leave space in the direction they face or move.', 'Keep your distance, and never disturb nests or chase animals for a shot.'], body: [], src: [SRC.wildlife] },
  { id: 'architecture', name: 'Architecture', sum: 'Keep the camera level, step back, and look for light and details.', steps: ['Hold the camera level so verticals stay parallel; step back or use a longer lens instead of tilting up.', 'If you can, shoot from about half the building’s height.', 'Fix small leans with perspective correction in editing.', 'Blue hour shows lit windows against a deep sky.', 'Look for symmetry, repeating patterns and details.', 'Add a person for scale.'], body: [], src: [SRC.arch] },
  { id: 'minimal', name: 'Minimalism', sum: 'One subject, lots of empty space, very few colors.', body: ['Remove until only one thing is left. Fog, snow, sky, water and plain walls make the best empty space.', 'Place the subject on a third or low in the frame, and keep the edges clean.'], try: 'Shoot five photos this week with one subject and at least two-thirds empty space.', scene: { els: LONE_SNOW(), ov: { t: 'thirds', dots: false } }, src: [SRC.minimal] },
  { id: 'cinematic', name: 'The cinematic look', sum: 'A wide letterbox crop, moody color and a person in a story-like moment.', body: ['Crop to 2.39:1 or 16:9, and leave space around a small figure. Blue hour, mist and practical lights like street lamps and shop windows give the classic look: cool shadows with warm highlights.', 'Keep the color grade subtle. A hint of teal in the shadows and orange in skin tones goes a long way.'], try: 'At blue hour, frame a lone person under a street lamp and crop to 2.39:1.', scene: { els: CINE, opts: { vb: [0, 37.2, 300, 125.5] } }, src: [SRC.boris] },
  { id: 'layers3', name: 'Layering in street photography', sum: 'Put something in the near, middle and far planes of the same frame.', body: ['Find a scene with depth, then wait until people or objects fill the foreground, middle and background without overlapping. It’s hard, and it’s why layered frames feel so rich.', 'Zone focusing helps: set manual focus to about 3 m at f/8 with a 35 mm lens and everything from roughly 2 to 7 m is sharp, so you can shoot without waiting for autofocus.'], try: 'Stand at a busy corner for twenty minutes and try to fill three layers at once.', scene: { els: LAYERS3, ov: { t: 'thirds', dots: false } }, src: [SRC.layering] },
  { id: 'ethics', name: 'Street photography ethics', sum: 'Legal doesn’t always mean right. Be kind and respect a no.', steps: ['Laws differ between countries, so learn the rules where you are.', 'Avoid photographing people at their most vulnerable: in distress, homeless, or children without their parents knowing.', 'If someone objects, smile, show them the photo, and delete it if they ask.', 'Think about how the person would feel seeing the photo online.', 'Be open about what you’re doing rather than sneaky.'], body: [], src: [SRC.ethics] },
  { id: 'photostory', name: 'Tell a story in photos', sum: 'A short sequence of different shot types tells a story better than one picture.', steps: ['<b>Establishing shot:</b> a wide view that shows the place.', '<b>Action:</b> a medium shot of people doing the thing.', '<b>Portrait:</b> one face, close, with expression.', '<b>Detail:</b> hands, tools, food, a texture.', '<b>Moment:</b> the peak of the action or emotion.', '<b>Closing shot:</b> an ending, like people leaving or lights going off.'], body: ['Try it at a market, a family dinner or a day at work. Five to eight photos is plenty.'] },
  { id: 'diptych', name: 'Pairs and diptychs', sum: 'Two photos side by side make a third meaning.', body: ['Pair photos that are alike (same shape, same color), complementary (question and answer), or opposite (old and young, summer and winter). Keep the editing consistent so they read as a set.', 'Three photos make a triptych; the middle one is usually the main picture.'], try: 'Shoot the same view in two seasons, or the same pose of two different people, and put them side by side.', scene: DIPTYCH, src: [SRC.dpsDiptych, SRC.llTriptych] },
];

/* ---------- Styles and history ---------- */
const PICTORIAL = [{ t: 'sky', top: '#8c8c88', mid: '#c4c2ba', low: '#e2dfd6' }, { t: 'sea', y: 122, c: '#8b8f8f' }, { t: 'fog', y: 120, h: 24, o: .6, c: '#ece9e0' }, { t: 'tree', x: 92, y: 150, h: 110, c: '#3a3833' }, { t: 'ground', y: 150, c: '#56534c', rows: false }, { t: 'person', x: 200, y: 160, h: 34, pose: 'stand', f: -1, c: '#2c2a26', shadow: false }];
const F64 = [{ t: 'sky', pal: 'day', top: '#36577f', low: '#cfdbe4' }, { t: 'clouds', list: [[80, 34, 110], [240, 52, 120]], o: .95 }, { t: 'mountains', y: 200, pts: [[-20, 120], [60, 46], [120, 92], [190, 30], [260, 84], [320, 70]], c: '#b9c3cc', snow: true, mist: .05 }, { t: 'hills', y: 132, amp: 4, c: '#3d4a3a', forest: true }, { t: 'ground', y: 138, c: '#4e5a44' }, { t: 'rock', x: 70, y: 196, w: 120, h: 60, c: '#8a8579' }];
const TOPO = [{ t: 'sky', top: '#b7bec4', mid: '#cdd2d5', low: '#dcdfe0' }, { t: 'ground', y: 128, c: '#8d8b84', rows: false }, { t: 'house', x: 70, y: 130, s: 2.2, c: '#a49e92' }, { t: 'house', x: 150, y: 130, s: 2.2, c: '#9c978c' }, { t: 'house', x: 230, y: 130, s: 2.2, c: '#a8a296' }, { t: 'pole', x: 282, top: 46, c: '#4a4a48' }, { t: 'rect', x: -10, y: 160, w: 320, h: 3, c: '#c9c5ba' }, { t: 'rect', x: -10, y: 182, w: 320, h: 2, c: '#c9c5ba' }];
const STYLES = [
  { id: 'pictorialism', name: 'Pictorialism', sum: 'Around 1890–1920: photos made to look like paintings, soft and dreamy.', body: ['Pictorialists wanted photography accepted as art. They used soft-focus lenses, mist, warm toning and hand-worked prints, and cared more about mood than facts.', 'To borrow the look: misty light, a simple subject, a soft-focus or diffusion filter (or a little haze in editing), and a warm, low-contrast finish.'], scene: { els: PICTORIAL, opts: { sepia: true, soft: 1.3, contrast: .85 } }, src: [SRC.ppPictorial] },
  { id: 'straight', name: 'Straight photography and Group f/64', sum: 'From about 1910 to the 1930s: sharp, honest photos that look like photos.', body: ['Photographers like Paul Strand and Alfred Stieglitz turned away from soft focus toward sharp, unmanipulated pictures. In 1932, Ansel Adams, Edward Weston, Imogen Cunningham and others formed Group f/64, named after a tiny aperture that keeps everything sharp.', 'To borrow the look: a small aperture, a tripod, clean detail from front to back, and a full range of tones from deep black to clean white.'], scene: { els: F64, opts: { pal: 'day', gray: true, contrast: 1.2 } }, src: [SRC.f64] },
  { id: 'newtopo', name: 'New Topographics', sum: 'A 1975 exhibition of plain, flat-lit photos of ordinary built landscapes.', body: ['Instead of grand nature, these photographers showed tract houses, parking lots and industrial parks, in even light and with little drama. The detachment was the point: it made people look again at the places they ignore.', 'To borrow the look: midday or overcast light, a level camera, a straight-on view, muted colors, and ordinary subjects.'], scene: { els: TOPO, opts: { pal: 'day', sat: .55 } } },
];

/* ---------- Masters ---------- */
const MASTERS = [
  { id: 'hcb', name: 'Henri Cartier-Bresson', sum: 'Timing and geometry. Co-founder of Magnum Photos; his 1952 book became known in English as <i>The Decisive Moment</i>.', body: ['He looked for a strong geometric setting, then waited for a person to complete it, all within a split second, usually with a small Leica and a 50 mm lens.'], try: 'Find a scene with strong lines or shapes, frame it, and wait for someone to walk into the perfect spot.' },
  { id: 'leiter', name: 'Saul Leiter', sum: 'Early color street photography in New York, seen through rain, snow, reflections and steamed-up windows.', body: ['He often let a dark shape or a blurred foreground cover most of the frame, leaving a small window of color and life.'], try: 'Shoot through a wet or misted window, and let a dark shape fill half the frame.' },
  { id: 'fanho', name: 'Fan Ho', sum: 'Light and shadow in 1950s and 1960s Hong Kong, in black and white.', body: ['He used shafts of light, deep shadows and strong diagonals, and waited for a lone figure to step into the light.'], try: 'Find a single beam of light in a dark street or doorway, and wait for someone to walk through it.' },
  { id: 'maier', name: 'Vivian Maier', sum: 'A nanny in Chicago whose huge archive of street photos was only discovered in 2007.', body: ['She shot square frames on a Rolleiflex held at waist level, which let her photograph people at close range, and she made many self-portraits in reflections and shadows.'], try: 'Make a self-portrait using only your shadow or a reflection, then crop it square.' },
  { id: 'webb', name: 'Alex Webb', sum: 'Complex color street photos with several layers of people, light and shadow.', body: ['His frames are packed edge to edge, often in strong tropical light, with each layer telling part of the story.'], try: 'See the street layering lesson, and try for three layers in one frame.' },
  { id: 'erwitt', name: 'Elliott Erwitt', sum: 'Humor and irony in everyday life, especially with dogs.', body: ['He had a gift for spotting funny coincidences: a dog and its owner who look alike, a sign that comments on the person under it.'], try: 'Spend a walk looking only for something that makes you smile, and photograph dogs from their own eye level.' },
  { id: 'adams', name: 'Ansel Adams', sum: 'Black-and-white landscapes of the American West, made with careful planning.', body: ['He talked about previsualization: deciding before pressing the shutter how the final print should look. With Fred Archer he developed the zone system to get there.'], try: 'Before you shoot, decide which part of the scene should be darkest and which brightest, then expose to make it so.' },
];

/* ---------- Practice ---------- */
const WEEKS = ['Self-portrait', 'One color', 'Motion blur', 'Sunburst', 'Black and white', 'Shadows', 'Reflections', 'Something old', 'Symmetry', 'Leading lines', 'Close-up', 'From above', 'From below', 'Patterns', 'Texture', 'Silhouette', 'Golden hour', 'Blue hour', 'Night lights', 'Window light', 'Hands', 'Food', 'Doors', 'Stairs', 'Street portrait', 'Water', 'Weather', 'Minimalism', 'Frame within a frame', 'Negative space', 'Round things', 'Numbers and letters', 'Something red', 'Through glass', 'Rule of thirds', 'Center it', 'Juxtaposition', 'Mood', 'Contrast', 'Abstract', 'Long exposure', 'Freeze the action', 'Your street', 'A stranger’s story', 'Pets or animals', 'Flowers', 'Trees', 'At work', 'Tell a story in three frames', 'Your favourite place', 'Something you’ve never photographed', 'Self-portrait, one year on'];
const PRACTICE = [
  { id: 'weeks', name: 'A 52-week project', sum: 'One theme a week for a year. The Today tab shows this week’s theme.', body: ['A theme gives every walk a purpose, and a year of themes shows how far you’ve come. Start any week; the list loops.'], steps: WEEKS, src: [SRC.weeks] },
  { id: 'limits', name: 'Creative limits', sum: 'Rules that force you to see differently.', steps: ['One focal length for a month: a single prime, or only the phone’s 1× lens.', 'Only one color for a day.', 'Only shadows, no objects.', 'Ten different photos of one object.', 'One street, every day for a week.', 'Black and white only.', 'No zoom: move your feet.', 'Only square crops.', 'Shoot everything from knee height.', '36 frames maximum, like a roll of film.'], body: [], src: [SRC.limits] },
  { id: 'assignments', name: 'Course assignments', sum: 'The projects many photography courses start with.', steps: ['<b>Light as the subject:</b> photograph light itself, not things.', '<b>Freeze and blur:</b> the same moving scene at 1/1000 s and at 1/15 s.', '<b>Depth of field:</b> the same subject at your widest aperture and at f/16.', '<b>Self-portrait without your face.</b>', '<b>Still life with one window:</b> move an object from front light to side light to backlight.', '<b>A sequence:</b> three to five photos that tell a small story.', '<b>Environmental portrait:</b> a person in the place that defines them.', '<b>Same place, three times of day.</b>'], body: ['Drawn from typical college introductory courses (for example San José State, El Paso Community College, Ohio State, Weber State and CUNY).'] },
  { id: 'reading', name: 'Reading list', sum: 'Books and free resources to go further.', steps: ['<b>Michael Freeman, <i>The Photographer’s Eye</i>:</b> composition and design, very visual.', '<b>Hunter, Biver and Fuqua, <i>Light, Science & Magic</i>:</b> how light behaves on every kind of surface.', '<b>Henry Carroll, <i>Read This If You Want to Take Great Photographs</i>:</b> short and friendly.', '<b>Freeman Patterson, <i>Photography and the Art of Seeing</i>:</b> on learning to see.', '<b>Jay Maisel, <i>Light, Gesture & Color</i>:</b> street and color.', '<b>Bruce Barnbaum, <i>The Essence of Photography</i>:</b> on the creative side.'], body: [`Free: <a href="${SRC.ebooks[1]}" target="_blank" rel="noopener">six free composition ebooks</a> (some may ask for an email address) and MoMA’s free online course <a href="${SRC.moma[1]}" target="_blank" rel="noopener">Seeing Through Photographs</a>.`] },
];

/* ---------- research notes on existing lessons ---------- */
const RESEARCH = {
  thirds: { text: 'The rule of thirds is tested less than you’d think. In a 2014 study, how closely photos followed the rule was only weakly linked to how beautiful people rated them, and highly rated photos and museum paintings measured about as low on “thirds-ness” as photos that ignore it. Lab studies at UC Berkeley found that for a single object, viewers often prefer it near the center. Another study suggests trained photographers prefer thirds more than beginners do. So treat thirds as a way to get off-center on purpose, not a law.', src: [SRC.amirshahi, SRC.palmer, SRC.experts] },
  leadroom: { text: 'Lab studies at UC Berkeley back this up: a subject facing sideways looked best shifted away from the direction it faces, so there’s more room in front of it than behind.', src: [SRC.palmer] },
  leading: { text: 'In a 2024 eye-tracking study (34 students, 30 black-and-white photos), leading lines with a clear subject at the end held viewers’ attention on that subject and were rated more pleasing than the same kind of lines leading to nothing.', src: [SRC.lines24] },
  figureground: { text: 'In a 2023 eye-tracking study, photos with clear figure-ground contrast got calmer, more focused eye movements and were rated more pleasing than busy ones.', src: [SRC.gestalt23] },
};
for (const [id, r] of Object.entries(RESEARCH)) { const it = COMPOSITION.find((x) => x.id === id); if (it) it.research = r; }

SECTIONS.splice(SECTIONS.findIndex((s) => s.id === 'tips'), 0,
  { id: 'tech', title: 'Creative techniques', blurb: 'Camera tricks that change how a scene looks.', items: TECH },
  { id: 'genres', title: 'Genres', blurb: 'Quick guides for different kinds of photography.', items: GENRES },
  { id: 'styles', title: 'Styles and history', blurb: 'Looks that photographers invented and you can borrow.', items: STYLES },
  { id: 'masters', title: 'Learn from the masters', blurb: 'What great photographers did, and one thing to try from each.', items: MASTERS },
);
SECTIONS.push({ id: 'practice', title: 'Projects and challenges', blurb: 'Themes, limits and assignments to keep you shooting.', items: PRACTICE });

/* ---------- new shot idea places ---------- */
IDEAS.weather = [
  ['A lone tree in fog', 'Let the fog be your background. Put the tree on a third, keep the horizon low, and add about +⅔ stop so the fog stays bright.', 'negative', { els: fogTrees({ x: 200, h: 104 }), ov: { t: 'thirds', dots: false } }],
  ['Footprints in fresh snow', 'Get low so the prints lead from the bottom corner toward a person or a tree. Add +1 stop so the snow looks white.', 'leading', { els: [{ t: 'sky', top: '#9fb3c8', mid: '#d3dce4', low: '#eef2f5' }, { t: 'hills', y: 112, amp: 4, c: '#d9e0e6' }, { t: 'ground', y: 118, c: '#f3f6f8', rows: false }, { t: 'prints', pts: Array.from({ length: 22 }, (_, i) => { const u = i / 21; return [60 + 150 * u + 30 * Math.sin(u * 3), 200 - 72 * Math.pow(u, .7)]; }) }, { t: 'person', x: 218, y: 130, h: 26, f: 1, c: '#28313b' }], opts: DAY, ov: { t: 'thirds', dots: false } }],
  ['Rain on a window, city lights behind', 'Focus on the drops, not the city, so the lights melt into soft circles behind them.', 'through', { els: [{ t: 'drops' }] }],
  ['Umbrellas from above', 'From a bridge or a window, shoot straight down on a rainy crossing and wait for a colorful umbrella.', 'bird', { els: [{ t: 'bg', c: '#3a3d42' }, { t: 'crosswalk' }, { t: 'umbrellas', list: [[70, 60, 24, '#2b2d33'], [118, 140, 24, '#2b2d33'], [206, 70, 24, '#2b2d33'], [190, 150, 26, '#d33a2c'], [262, 128, 22, '#2b2d33']] }], ov: { t: 'thirds', dots: false } }],
  ['Sunlight under a storm cloud', 'When sun breaks through below dark clouds, expose for the bright land so the sky stays dark and dramatic.', 'side', { els: [STORM_SKY, { t: 'clouds', list: [[60, 40, 160], [220, 30, 180], [150, 70, 160]], c: '#4a5262', sc: '#1d222c', o: .95 }, { t: 'hills', y: 128, amp: 6, c: '#b99a4a', forest: true }, { t: 'ground', y: 136, c: '#c9a450' }, { t: 'tree', x: 210, y: 150, h: 50, c: '#3a4a2a' }], ov: { t: 'hline', y: 133.3 } }],
  ['Falling snow against a dark background', 'Snowflakes only show against something dark: trees, a doorway, a dark car. Use 1/250 s or faster to freeze them as dots.', 'shutter', { els: [{ t: 'bg', c: '#141920' }, { t: 'ground', y: 170, c: '#dfe4ea', rows: false }, ...[[30, 120], [80, 150], [130, 110], [182, 160], [236, 125], [282, 140]].map(([x, h]) => ({ t: 'tree', x, y: 178, h, k: 'pine', c: '#0d1418', shadow: false })), { t: 'snowfall', n: 140, seed: 8 }] }],
  ['A rainbow with something in front', 'Rainbows appear opposite the sun. Put a tree, house or person under the arc for scale.', 'layers', { els: [STORM_SKY, { t: 'rainbow', x: 150, y: 200, r: 130, o: .55 }, { t: 'hills', y: 150, amp: 5, c: '#5d7a40', forest: true }, { t: 'ground', y: 156, c: '#7a9a4c' }, { t: 'house', x: 96, y: 162, s: 1.3, c: '#e8e2d4' }], opts: { light: -1 } }],
  ['Mist rising off a lake at sunrise', 'Get there before sunrise. Shoot into the light so the mist glows, and keep the shoreline low.', 'haze', { els: [{ t: 'sky', top: '#4a5a86', mid: '#c5a1a0', low: '#f7d4a2' }, { t: 'sun', x: 210, y: 104, r: 8 }, { t: 'hills', y: 118, amp: 4, c: '#5a5f72', forest: true }, { t: 'sea', y: 124, c: '#7a7f98' }, { t: 'fog', y: 126, h: 14, o: .75, c: '#f2e2cf' }, { t: 'tree', x: 40, y: 170, h: 90, k: 'pine', c: '#22232c' }, { t: 'ground', y: 170, c: '#1e1f26', rows: false }], ov: { t: 'thirds', dots: false } }],
  ['Long blue shadows on snow', 'Late in the day, shadows on snow turn blue and stretch out. Shoot across them with the sun to one side.', 'shadows', { els: [{ t: 'sky', pal: 'day', top: '#5d86b6', low: '#f2e6cf' }, { t: 'sun', x: 290, y: 82, r: 8 }, { t: 'ground', y: 96, c: '#f4f1ea', rows: false }, ...[90, 170, 240].map((x, i) => ({ t: 'poly', pts: [[x - 2, 120 + i * 18], [x + 2, 120 + i * 18], [x - 110, 150 + i * 22], [x - 124, 150 + i * 22]], c: '#9cb3d4', flat: true })), ...[90, 170, 240].map((x, i) => ({ t: 'tree', x, y: 121 + i * 18, h: 34 + i * 10, k: 'pine', c: '#25313a', shadow: false }))], opts: DAY }],
  ['A street lamp glowing in fog', 'At night in fog, every lamp makes a halo and beams. Shoot the lamp with a figure walking under it.', 'back', { els: [{ t: 'bg', c: '#262a33' }, { t: 'ground', y: 168, c: '#1a1d22', rows: false }, { t: 'glow', x: 175, y: 52, r: 110, c: '#ffd08a', o: .55 }, { t: 'streetlamp', x: 150, y: 172, h: 130 }, { t: 'fog', full: true, o: .35, c: '#c9cbc8' }, { t: 'person', x: 200, y: 176, h: 46, f: -1, c: '#121418', shadow: false }] }],
];
IDEAS.creative = [
  ['Pan with a cyclist', 'Set 1/30 s, follow a rider smoothly, and press the shutter mid-swing. Take twenty and keep the sharpest.', 'panning', { els: panScene(9), opts: DAY }],
  ['Write with light', 'In the dark, on a tripod, set 15 s and draw in the air with your phone torch. Keep moving so you don’t appear.', 'lightpaint', TECH.find((t) => t.id === 'lightpaint').scene],
  ['Turn a stream into silk', 'On a tripod in shade, use 1/2 s or longer, or a Live Photo set to Long Exposure.', 'ndlong', { els: [{ t: 'stream' }] }],
  ['A double exposure of a friend and trees', 'Silhouette them against a white sky, then shoot trees. Blend with Screen or Lighten.', 'multiexp', TECH.find((t) => t.id === 'multiexp').scene],
  ['Sweep the camera up a row of trees', 'Set 1/4–1/2 s and move the camera smoothly upward along the trunks as you press the shutter.', 'panning', icmForest],
  ['Stars over a dark landscape', 'On a moonless night, use a tripod, f/2.8, ISO 3200 and the 500 rule. Put something on the horizon.', 'astro', { els: astroScene(0) }],
  ['A flower that fills the whole frame', 'Use macro mode and get as close as focus allows. Let the petals run off every edge.', 'macro', { els: macroScene(true) }],
  ['A street of light and shadow in black and white', 'Find hard sun cutting across a street. Expose for the light and let the shadows go black.', 'bw', { els: STREET_LIGHT, opts: { gray: true, contrast: 1.15 } }],
  ['A diptych of the same place in two seasons', 'Shoot a tree or a view from the same spot, then come back months later and pair them.', 'diptych', DIPTYCH],
  ['A high-key portrait against a white sheet', 'Hang a white sheet near a window, put your friend in front, and add +1 to +2 stops.', 'keys', PORTRAIT('flat', '#f3f0ea', { shirt: '#e4dfd6', hair: '#6e5139' })],
  ['Rembrandt light with one lamp', 'In a dark room, put a lamp 45° to one side and a bit above. Turn the face until a small triangle of light appears under the far eye.', 'patterns', PORTRAIT('rembrandt', '#2a2622')],
];
PLACES.push({ id: 'weather', name: 'Weather' }, { id: 'creative', name: 'Creative' });

/* ---------- drill: read the light ---------- */
const LIGHT_CATS = {
  pat: ['Which lighting pattern is this?', ['Loop light', 'Rembrandt light', 'Butterfly light', 'Split light']],
  dir: ['Where is the light coming from?', ['Front light', 'Side light', 'Backlight']],
  key: ['High key or low key?', ['High key', 'Low key']],
  q: ['Is this light hard or soft?', ['Hard light', 'Soft light']],
};
const LIGHT_QUIZ = [
  { spec: PORTRAIT('loop'), a: 'Loop light', cat: 'pat', why: 'A small loop of shadow from the nose, not touching the cheek shadow.' },
  { spec: PORTRAIT('rembrandt'), a: 'Rembrandt light', cat: 'pat', why: 'A small triangle of light on the shadow cheek, under the eye.' },
  { spec: PORTRAIT('butterfly'), a: 'Butterfly light', cat: 'pat', why: 'Light from straight in front and above: a small shadow right under the nose.' },
  { spec: PORTRAIT('split'), a: 'Split light', cat: 'pat', why: 'Light from the side at 90°: exactly half the face is lit.' },
  { spec: PORTRAIT('rim', '#e9dbbc', {}, { vb: BUST_VB }), a: 'Backlight', cat: 'dir', why: 'The light is behind the person, so only the edges glow.' },
  { spec: PORTRAIT('flat', '#f3f0ea', { shirt: '#e4dfd6', hair: '#6e5139' }), a: 'High key', cat: 'key', why: 'Bright background, light tones and almost no shadows.' },
  { spec: PORTRAIT('split', '#16161a', { shirt: '#1c1d22' }), a: 'Low key', cat: 'key', why: 'Mostly dark tones with one hard light from the side.' },
  { spec: PORTRAIT('rembrandt', '#c9c1b4', { wall: true }, { vb: BUST_VB }), a: 'Hard light', cat: 'q', why: 'The shadow on the wall has crisp edges: a small light source.' },
  { spec: PORTRAIT('rembrandt', '#c9c1b4', { wall: true, soft: 7 }, { vb: BUST_VB }), a: 'Soft light', cat: 'q', why: 'Shadows fade gently: a big light source like a window or cloudy sky.' },
];
