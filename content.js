'use strict';
/* All the words and picture recipes. Scenes are lists of drawing elements (see scenes.js). */

const SKY = { t: 'sky' };
const DAY = { pal: 'day' };
const [EYE_X, EYE_Y] = spiralEye(300, 200, 2);

const COMPOSITION = [
  {
    id: 'thirds', name: 'Rule of thirds', cam: 'thirds',
    sum: 'Put the subject where the grid lines cross, not dead center.',
    body: [
      'Split the frame into a 3×3 grid. The four crossings are natural resting points for the eye. A subject on one of them feels balanced but alive, and it leaves room around it for context.',
      'It is a starting point, not a law. Centered subjects work too, when you mean it.',
    ],
    try: 'Shoot one subject four times, once on each crossing. Pick the one that feels best and ask yourself why.',
    scene: { els: [SKY, { t: 'sun', x: 72, y: 58, r: 13 }, { t: 'hills', y: 128, amp: 7, f: .025 }, { t: 'ground', y: 140 }, { t: 'tree', x: 200, y: 141, h: 78 }], ov: 'thirds' },
    bad: { els: [SKY, { t: 'sun', x: 150, y: 50, r: 13 }, { t: 'hills', y: 92, amp: 7, f: .025 }, { t: 'ground', y: 100 }, { t: 'tree', x: 150, y: 101, h: 70 }], why: 'Everything sits on the middle lines, so the eye has nowhere to travel. The frame feels static.' },
  },
  {
    id: 'horizon', name: 'Horizon placement', cam: 'thirds',
    sum: 'Put the horizon on a third line, and give most of the frame to whichever is more interesting: sky or land.',
    body: [
      'A horizon through the middle splits the photo into two halves that compete. Move it up when the ground has the story (rocks, flowers, a path). Move it down when the sky does (clouds, sunset, stars).',
      'Keep it level. A tilted horizon is the most common thing that makes a good photo look careless.',
    ],
    try: 'At your next sunset, shoot the same view with the horizon low, centered and high. Compare them side by side.',
    scene: { els: [SKY, { t: 'clouds', list: [[80, 40, 90], [210, 70, 110], [140, 100, 70]], o: .25 }, { t: 'sun', x: 205, y: 122, r: 9 }, { t: 'hills', y: 128, amp: 4, c: '#3b3a52' }, { t: 'ground', y: 134 }, { t: 'tree', x: 58, y: 135, h: 26, k: 'pine' }], ov: 'thirds' },
    bad: { els: [SKY, { t: 'clouds', list: [[80, 30, 90], [210, 52, 110]], o: .25 }, { t: 'sun', x: 205, y: 90, r: 9 }, { t: 'hills', y: 95, amp: 4, c: '#3b3a52' }, { t: 'ground', y: 101 }, { t: 'tree', x: 58, y: 102, h: 26, k: 'pine' }], why: 'The horizon cuts the frame in half, so sky and land fight for attention and neither wins.' },
  },
  {
    id: 'leading', name: 'Leading lines', cam: 'diagonals',
    sum: 'Use roads, rails, fences and shorelines to steer the eye to your subject.',
    body: [
      'The eye follows lines. Lines that start near the bottom corners and run into the frame pull the viewer in, and wherever they meet is where people will look.',
      'Put your subject at the end of the line, not off to one side of it.',
    ],
    try: 'Find a path, a fence or a row of streetlights. Get low and close to where it starts, then let it run toward something.',
    scene: { els: [{ t: 'sky', pal: 'day' }, { t: 'hills', y: 92, amp: 5, c: '#6c7f92' }, { t: 'ground', y: 95, c: '#33463b' }, { t: 'road', vx: 200, vy: 95, bx: 120, wd: 150 }, { t: 'tree', x: 200, y: 96, h: 22, k: 'pine' }], opts: DAY, ov: { t: 'lines', pts: [[-30, 200, 200, 95], [270, 200, 200, 95]] } },
    bad: { els: [{ t: 'sky', pal: 'day' }, { t: 'hills', y: 92, amp: 5, c: '#6c7f92' }, { t: 'ground', y: 95, c: '#33463b' }, { t: 'road', vx: 200, vy: 95, bx: 120, wd: 150 }, { t: 'tree', x: 62, y: 110, h: 30, k: 'pine' }], opts: DAY, why: 'The road points one way and the subject sits somewhere else, so the line leads to nothing.' },
  },
  {
    id: 'symmetry', name: 'Symmetry', cam: 'center',
    sum: 'When a scene mirrors itself, center it exactly and commit.',
    body: [
      'Reflections, doorways, bridges and buildings often look best dead center. Symmetry feels calm, formal and deliberate.',
      'Use the center lines of your grid and line things up carefully. Being a little off looks like a mistake.',
    ],
    try: 'Find a puddle, lake or shop window with a reflection. Center the line where the real thing meets its reflection.',
    scene: { els: [{ t: 'reflect', y: 130, els: [SKY, { t: 'mountains', y: 130, pts: [[40, 112], [95, 80], [150, 96], [205, 80], [260, 112]], c: '#4d4866' }, { t: 'temple', x: 150, y: 130, s: .9 }] }], ov: 'center' },
    bad: { els: [{ t: 'reflect', y: 130, els: [SKY, { t: 'mountains', y: 130, pts: [[40, 112], [95, 80], [150, 96], [205, 80], [260, 112]], c: '#4d4866' }, { t: 'temple', x: 133, y: 130, s: .9 }] }], why: 'Almost centered looks like an accident. Either center it precisely or move it clearly off to one side.' },
  },
  {
    id: 'frame', name: 'Frame within a frame', cam: 'thirds',
    sum: 'Shoot through a doorway, window, arch or branches to wrap the subject in a border.',
    body: [
      'A natural frame blocks out clutter, adds depth, and points straight at the subject. It also tells the viewer where you were standing.',
      'The frame can be dark and out of focus. It is there to shape the picture, not to be looked at.',
    ],
    try: 'Step back from a window, doorway or tunnel until its edges surround your subject. Keep the frame edges straight.',
    scene: { els: [SKY, { t: 'sun', x: 150, y: 112, r: 11 }, { t: 'hills', y: 138, amp: 5 }, { t: 'ground', y: 146 }, { t: 'person', x: 176, y: 147, h: 34, f: -1 }, { t: 'frame', in: [72, 26, 72, 0], arch: true }], ov: { t: 'box', x: 72, y: 26, w: 156, h: 174 } },
  },
  {
    id: 'negative', name: 'Negative space', cam: 'thirds',
    sum: 'Let empty space surround a small subject. It creates calm, scale and focus.',
    body: [
      'Empty sky, a blank wall or still water gives the eye a place to rest and makes the subject feel small or alone. That is the point.',
      'Keep the empty area really empty: one stray branch in the corner breaks the effect.',
    ],
    try: 'Find a lone person, tree or bird against plain sky. Make it fill less than a tenth of the frame.',
    scene: { els: [SKY, { t: 'ground', y: 174 }, { t: 'person', x: 200, y: 175, h: 22, f: -1 }, { t: 'birds', x: 228, y: 52, s: .9, list: [[0, 0], [14, 6], [7, 14]] }], ov: 'thirds' },
  },
  {
    id: 'leadroom', name: 'Lead room', cam: 'thirds',
    sum: 'Leave space in front of your subject, in the direction they face or move.',
    body: [
      'People look where your subject looks. Give that look somewhere to go. A runner, a car or a face turned sideways needs open space ahead of it.',
      'Putting the space behind instead makes the picture feel tense, which can work, but only on purpose.',
    ],
    try: 'Photograph someone walking past. Take one with them entering the frame and one with them leaving it.',
    scene: { els: [{ t: 'sky', pal: 'day' }, { t: 'hills', y: 140, amp: 5, c: '#7a8ea3' }, { t: 'ground', y: 150, c: '#2f4038' }, { t: 'person', x: 100, y: 151, h: 60, f: 1 }], opts: DAY, ov: [{ t: 'thirds', dots: false }, { t: 'arrow', x1: 122, y1: 104, x2: 236, y2: 104 }] },
    bad: { els: [{ t: 'sky', pal: 'day' }, { t: 'hills', y: 140, amp: 5, c: '#7a8ea3' }, { t: 'ground', y: 150, c: '#2f4038' }, { t: 'person', x: 238, y: 151, h: 60, f: 1 }], opts: DAY, why: 'The walker is about to hit the edge. All the space is behind them, so the frame feels cramped.' },
  },
  {
    id: 'headroom', name: 'Headroom and eyes', cam: 'thirds',
    sum: 'In portraits, keep the eyes near the top third line, with a little space above the head.',
    body: [
      'Eyes are the first thing anyone looks at. Putting them on the upper third line works for almost every portrait from waist-up to close-up.',
      'Too much space above the head makes the person look like they are sinking. Close-ups can crop the top of the head; keep the chin.',
    ],
    try: 'Take a chest-up portrait, then move the phone until the eyes sit on the top grid line.',
    scene: { els: [{ t: 'wall' }, { t: 'figure' }], opts: { vb: [58, 16, 84, 92] }, ov: 'thirds' },
    bad: { els: [{ t: 'wall' }, { t: 'figure' }], opts: { vb: [42, -42, 116, 128] }, why: 'Half the frame is empty wall above the head, so the person looks small and sunk to the bottom.' },
  },
  {
    id: 'fill', name: 'Fill the frame', cam: 'thirds',
    sum: 'Get closer until the subject takes over. Cut out everything that is not helping.',
    body: [
      'Most phone photos are taken from too far away. Walk closer and the subject gets bigger, the background disappears and details show up.',
      'It is fine to crop off edges. A flower that spills past the frame looks bigger than one that fits inside it.',
    ],
    try: 'Take a photo of something, then take three steps closer and take it again. Repeat until it feels too close, then take one more.',
    scene: { els: [{ t: 'bg', c: '#2d3b2c' }, { t: 'flower', x: 150, y: 106, r: 118, n: 18 }], ov: 'thirds' },
    bad: { els: [{ t: 'sky', pal: 'day' }, { t: 'hills', y: 110, amp: 4, c: '#7a8ea3' }, { t: 'ground', y: 118, c: '#3b5240' }, ...[[40, 150], [95, 135], [210, 140], [255, 170], [120, 180], [180, 165], [70, 190]].map(([x, y]) => ({ t: 'flower', x, y, r: 8, n: 10 })), { t: 'flower', x: 150, y: 150, r: 9, n: 12 }], opts: DAY, why: 'From this far away the flower is just one thing among many. Nothing tells you what to look at.' },
  },
  {
    id: 'diagonals', name: 'Diagonals', cam: 'diagonals',
    sum: 'Slanted lines add energy and motion. Level lines feel calm.',
    body: [
      'A hillside, a staircase or a leaning shadow running corner to corner gives a photo movement. The eye slides along it.',
      'Diagonals feel strongest when they run close to the frame corners. Tilt your phone or change position to line them up.',
    ],
    try: 'Shoot a staircase or railing from the side so it cuts across the frame from one corner to the other.',
    scene: { els: [SKY, { t: 'sun', x: 64, y: 62, r: 10 }, { t: 'poly', pts: [[-10, 200], [-10, 196], [310, 54], [310, 210]] }, { t: 'person', x: 186, y: 112, h: 30, f: 1 }], ov: 'diagonals' },
  },
  {
    id: 'spiral', name: 'Golden spiral', cam: 'spiral',
    sum: 'A softer cousin of thirds: arrange curves so they spiral in toward the subject.',
    body: [
      'The golden spiral is drawn from the golden ratio (about 1.618). Its tight end sits near a thirds crossing, but its curve hints at how the rest of the picture can flow toward it.',
      'Look for curving shorelines, staircases, shells and bends in a path. Treat the spiral as a hint, not a template.',
    ],
    try: 'Turn on the spiral guide in the camera and rotate it until a curve in your scene follows it.',
    scene: { els: [SKY, { t: 'sun', x: EYE_X, y: EYE_Y, r: 9 }, { t: 'mountains', y: 200, pts: [[-10, 60], [40, 92], [80, 112], [130, 140], [180, 152], [230, 160], [310, 166]], c: '#3b3a52' }, { t: 'sea', y: 168, gx: EYE_X }, { t: 'birds', x: EYE_X - 34, y: EYE_Y + 22, s: .8, list: [[0, 0], [-12, 8]] }], ov: { t: 'spiral', o: 2 } },
  },
  {
    id: 'pattern', name: 'Patterns, then break them', cam: 'thirds',
    sum: 'Repetition is satisfying. One thing that does not fit becomes the star.',
    body: [
      'Rows of windows, umbrellas, chairs or tiles make strong, graphic pictures. Fill the whole frame so the pattern seems to go on forever.',
      'Then look for the one that breaks it: an open window, a red umbrella, a person in a doorway.',
    ],
    try: 'Shoot a pattern straight on so it fills the frame edge to edge. Then wait for something to break it.',
    scene: { els: [{ t: 'bg', c: '#2a2d36' }, { t: 'dots', cols: 8, rows: 5, odd: [5, 1] }], ov: { t: 'target', x: 300 / 8 * 5.5 + 300 / 8 * .18, y: 200 / 5 * 1.5 } },
  },
  {
    id: 'layers', name: 'Foreground interest', cam: 'thirds',
    sum: 'Put something close to the lens to give the photo depth.',
    body: [
      'A photo is flat; layers fake the third dimension. Something near (grass, a rock, a railing), something in the middle, and something far away lead the eye into the scene.',
      'Wide lenses (the 0.5× on iPhone) exaggerate this. Get very close to the foreground object.',
    ],
    try: 'At your next view, crouch down and put a rock, flowers or a fence post in the bottom corner of the frame.',
    scene: { els: [SKY, { t: 'mountains', y: 200, pts: [[20, 110], [90, 78], [150, 104], [220, 70], [300, 108]], c: '#5d5675' }, { t: 'hills', y: 140, amp: 6, c: '#3b3a52' }, { t: 'ground', y: 152, c: '#2b2a3a' }, { t: 'tree', x: 196, y: 153, h: 44, k: 'pine' }, { t: 'rock', x: 46, y: 206, w: 130, h: 52, c: '#0b0b0f' }, { t: 'grass', x0: -6, x1: 120, y: 204, h: 78, step: 4, c: '#0b0b0f' }], ov: 'thirds' },
    bad: { els: [SKY, { t: 'mountains', y: 200, pts: [[20, 110], [90, 78], [150, 104], [220, 70], [300, 108]], c: '#5d5675' }, { t: 'hills', y: 140, amp: 6, c: '#3b3a52' }, { t: 'ground', y: 152, c: '#2b2a3a' }, { t: 'tree', x: 196, y: 153, h: 22, k: 'pine' }], why: 'Everything is far away, so the photo looks flat and the viewer has no way in.' },
  },
  {
    id: 'triangle', name: 'Groups of three', cam: 'thirds',
    sum: 'Three subjects make a triangle the eye travels around. Odd numbers feel more natural than even.',
    body: [
      'Two things split attention back and forth. Three things form a shape, and the eye circles it. Vary their size or distance for depth.',
      'This works for people, trees, cups on a table, anything.',
    ],
    try: 'Arrange three objects on a table so they form a triangle, not a line. Shoot from slightly above.',
    scene: { els: [{ t: 'sky', pal: 'day' }, { t: 'hills', y: 126, amp: 6, c: '#4f6470', f: .015, ph: 1.4 }, { t: 'ground', y: 150, c: '#2f4038' }, { t: 'tree', x: 160, y: 122, h: 56, k: 'pine' }, { t: 'tree', x: 82, y: 178, h: 46, k: 'pine' }, { t: 'tree', x: 228, y: 172, h: 52, k: 'pine' }], opts: DAY, ov: { t: 'tri', pts: [[160, 66], [82, 132], [228, 120]] } },
  },
  {
    id: 'angle', name: 'Change your height', cam: 'thirds',
    sum: 'Most photos are taken from eye level. Crouch low or climb high for a view people do not usually see.',
    body: [
      'Shooting up at buildings makes them soar. Shooting down at a table turns it into a design. Shooting from a child’s or a dog’s height makes the world look different.',
      'If a scene feels boring, change your height before you change your subject.',
    ],
    try: 'Take five photos of one subject: from the ground, knee height, eye level, above your head, and straight down.',
    scene: { els: [{ t: 'sky', pal: 'day', top: '#3d6797', low: '#b9cedc' }, { t: 'towers' }], opts: DAY, ov: { t: 'lines', pts: [[90, 200, 150, -60], [210, 200, 150, -60]] } },
  },
  {
    id: 'mergers', name: 'Watch the background', cam: 'thirds',
    sum: 'Check what is behind your subject. Poles and trees should not sprout from heads.',
    body: [
      'Your eye ignores the background, but the camera does not. A lamp post behind someone’s head looks like it is growing out of it.',
      'Fix it by moving a step to the side, not by asking the subject to move.',
    ],
    try: 'Before every portrait, look at the edges and the space behind the head. Move until nothing touches the subject.',
    scene: { els: [{ t: 'wall', c1: '#5a6a7c', c2: '#7d8b97', floor: '#3a4148' }, { t: 'pole', x: 152, top: -10 }, { t: 'figure' }], opts: { vb: [50, 0, 100, 116] }, ov: { t: 'thirds', dots: false } },
    bad: { els: [{ t: 'wall', c1: '#5a6a7c', c2: '#7d8b97', floor: '#3a4148' }, { t: 'pole', x: 100, top: -10 }, { t: 'figure' }], opts: { vb: [50, 0, 100, 116] }, why: 'The lamp post lines up with the head, so it looks like it grows out of it. One step sideways fixes it.' },
  },
];

const SIZES = [
  { id: 'xws', name: 'Extreme wide shot', sum: 'Tiny subject, huge place. Sets the scene and shows scale.',
    body: ['Use it to show where you are and how big the world is around your subject. It works best when the subject has strong contrast, like a dark figure on bright sand or snow.'],
    try: 'Find a big landscape and wait for a person to walk into it.',
    scene: { els: [SKY, { t: 'mountains', y: 200, pts: [[0, 120], [70, 72], [140, 112], [210, 64], [300, 118]], c: '#5d5675' }, { t: 'ground', y: 150 }, { t: 'person', x: 200, y: 151, h: 13, f: -1 }], ov: 'thirds' } },
  { id: 'ws', name: 'Full shot', sum: 'Head to toe, with a little room around. Shows the person and where they are.',
    body: ['Good for outfits, body language and environmental portraits. Leave a bit of space under the feet so they are not touching the edge.'],
    try: 'Step back until your subject’s whole body fits with a little space above and below.',
    scene: { els: [{ t: 'wall' }, { t: 'figure' }], opts: { vb: [-30, 4, 260, 296] } } },
  { id: 'ms', name: 'Medium shot', sum: 'Waist up. The everyday portrait: close enough for expression, wide enough for gestures.',
    body: ['This is how we see people in conversation. Crop below the waist or at mid-thigh, never right at a joint.'],
    try: 'Take a waist-up photo of a friend talking with their hands.',
    scene: { els: [{ t: 'wall' }, { t: 'figure' }], opts: { vb: [30, 12, 140, 168] } } },
  { id: 'mcu', name: 'Medium close-up', sum: 'Chest up. Personal, but still shows a bit of clothing and setting.',
    body: ['The classic headshot and interview framing. Eyes on the top third line.'],
    try: 'Frame someone chest up and line their eyes up with the top grid line.',
    scene: { els: [{ t: 'wall' }, { t: 'figure' }], opts: { vb: [58, 16, 84, 92] }, ov: { t: 'hline', y: 92 / 3 } } },
  { id: 'cu', name: 'Close-up', sum: 'The face fills the frame. All about emotion.',
    body: ['It is fine, even good, to cut off the top of the head. Keep the chin in.'],
    try: 'Use the 2× or 3× lens and step back a little instead of pushing the 1× lens into someone’s face. It is more flattering.',
    scene: { els: [{ t: 'wall' }, { t: 'figure' }], opts: { vb: [76, 24, 48, 54] } } },
  { id: 'xcu', name: 'Extreme close-up', sum: 'A single detail: eyes, hands, texture. Intimate and intense.',
    body: ['Use it for drama or to show something people normally miss. Focus has to be perfect at this distance; tap on the detail to focus.'],
    try: 'Photograph just someone’s hands while they are working on something.',
    scene: { els: [{ t: 'wall' }, { t: 'figure' }], opts: { vb: [84, 36, 32, 20] } } },
  { id: 'joints', name: 'Crop between joints', sum: 'When you cut a body at the frame edge, cut between joints, not at knees, elbows, wrists or ankles.',
    body: ['Cropping exactly at a joint makes a limb look chopped off. Cropping between joints reads as a natural frame edge.'],
    try: 'Next portrait, check the bottom edge. If it hits the knees, move it up to mid-thigh or down to mid-shin.',
    scene: { els: [{ t: 'wall' }, { t: 'figure' }], opts: { vb: [24, 12, 152, 178] } },
    bad: { els: [{ t: 'wall' }, { t: 'figure' }], opts: { vb: [14, 12, 172, 204] }, why: 'The frame cuts right at the knees, so the legs look amputated. Mid-thigh or mid-shin looks natural.' } },
];

const ANGLES = [
  { id: 'eye', name: 'Eye level', sum: 'Neutral and honest. The viewer meets the subject as an equal.', body: ['The default for most portraits. For kids and pets, get down to their eye level; it changes everything.'], try: 'Kneel down and photograph a child or pet at their own eye level.', scene: { els: [{ t: 'angle', k: 'eye' }] } },
  { id: 'low', name: 'Low angle', sum: 'Camera below, looking up. Makes subjects look taller, stronger, more heroic.', body: ['Great for buildings, trees and confident portraits. It also hides a messy background by putting the sky behind your subject.'], try: 'Put the phone almost on the ground and shoot up at a friend against the sky.', scene: { els: [{ t: 'angle', k: 'low' }] } },
  { id: 'high', name: 'High angle', sum: 'Camera above, looking down. Makes subjects look smaller or more vulnerable.', body: ['A slight high angle is flattering for faces, which is why selfies are taken from above. A steep one makes people look small in their world.'], try: 'Stand on a step or bench and shoot down at someone looking up at you.', scene: { els: [{ t: 'angle', k: 'high' }] } },
  { id: 'bird', name: 'Bird’s-eye view', sum: 'Straight down from above. Turns scenes into shapes and patterns.', body: ['Food, desks, crosswalks and people on a plaza all become graphic designs when seen from directly above. Turn on the level so the phone is truly flat.'], try: 'Shoot your breakfast straight down, with the phone perfectly flat.', scene: { els: [{ t: 'angle', k: 'bird' }] } },
  { id: 'dutch', name: 'Dutch tilt', sum: 'A deliberately tilted frame. Adds unease or energy.', body: ['Tilt a lot, around 15° to 30°, so it looks intended. A slight tilt just looks like a mistake.'], try: 'Shoot a busy street at a strong tilt, then the same scene level. Which feels more energetic?', scene: { els: [{ t: 'angle', k: 'dutch' }] } },
];

const LIGHT = [
  { id: 'front', name: 'Front light', sum: 'Sun behind you, falling on your subject. Bright colors, few shadows, but it can look flat.', body: ['It is easy and shows color well, but faces lose shape and people squint. Better for buildings and landscapes than portraits.'], try: 'Shoot a colorful wall with the sun behind you. Then try it again with the light from the side.', scene: { els: [{ t: 'light', k: 'front' }] } },
  { id: 'side', name: 'Side light', sum: 'Light from one side brings out shape and texture.', body: ['Half lit, half shadow gives a face drama and shows texture in bark, brick and fabric. It is the most useful light to learn to see.'], try: 'Sit someone next to a lamp or window, facing you, so light hits one side of their face.', scene: { els: [{ t: 'light', k: 'side' }] } },
  { id: 'back', name: 'Backlight and silhouettes', sum: 'Light behind the subject gives glowing edges or a bold silhouette.', body: ['For a silhouette, tap the bright sky to set exposure there, then drag the brightness down. To keep the face visible, tap the face instead and let the sky go bright.'], try: 'At sunset, put a friend between you and the sun and make a silhouette.', scene: { els: [{ t: 'light', k: 'back' }] } },
  { id: 'golden', name: 'Golden hour', sum: 'The hour after sunrise and before sunset. Low, warm light and long shadows.', body: ['Low sun is soft and warm and comes from the side, which flatters nearly everything. Blue hour, just after sunset, gives deep blue skies and glowing city lights.'], try: 'Check today’s sunset time and be outside 45 minutes before it.', scene: { els: [{ t: 'light', k: 'golden' }] } },
  { id: 'window', name: 'Window light', sum: 'A window is a big, soft light. Put your subject beside it, not facing it.', body: ['Window light is free, flattering and always available. Turn off the room lights so they do not mix in with orange tones.'], try: 'Place a plant, a cup or a person a step from a window with the light coming from the side, and shoot.', scene: { els: [{ t: 'light', k: 'window' }] } },
];

const IPHONE = [
  { id: 'grid', name: 'Turn on the grid and level', sum: 'Settings › Camera › Grid shows rule-of-thirds lines.', body: ['In the same settings screen, turn on Level. A line appears in the camera and turns yellow when the phone is straight, which helps keep horizons level and overhead shots flat.'] },
  { id: 'lock', name: 'Lock focus and exposure', sum: 'Touch and hold your subject until AE/AF Lock appears.', body: ['Now you can recompose, putting the subject on a third, without the camera refocusing or changing brightness. Tap anywhere else to unlock.'] },
  { id: 'exposure', name: 'Adjust brightness', sum: 'Tap to focus, then drag the sun icon up or down.', body: ['Go darker for sunsets and silhouettes. Detail in dark areas is easier to bring back later than a sky that has gone pure white.'] },
  { id: 'lenses', name: 'Pick a lens, then move your feet', sum: 'Tap 0.5×, 1× or the telephoto button, depending on your model.', body: ['Wide lenses exaggerate space and foreground. Telephoto lenses flatten space and flatter faces. Zooming far past the marked lenses is digital and loses detail, so walk closer instead.'] },
  { id: 'portrait', name: 'Portrait mode', sum: 'Blurs the background so the subject stands out.', body: ['It works best a few steps from your subject with the background far behind them. You can change the blur strength and focus point later in Photos by tapping Edit.'] },
  { id: 'burst', name: 'Burst for moving subjects', sum: 'Slide the shutter button to the left and hold.', body: ['The camera fires many frames per second. In Photos, open the burst and choose the best one. Good for kids, pets, sport and jumping.'] },
  { id: 'night', name: 'Night mode and steadiness', sum: 'In low light, Night mode turns on by itself.', body: ['The number next to the moon icon is the exposure time in seconds. Brace the phone against a wall or railing, or rest it on something, and hold still until it finishes.'] },
  { id: 'volume', name: 'Use the volume button', sum: 'Press either volume button to take a photo.', body: ['It is steadier than tapping the screen, especially with one hand or when holding the phone sideways.'] },
  { id: 'longexp', name: 'Long exposure with Live Photos', sum: 'Turn moving water or traffic into silky blur.', body: ['Take a Live Photo while holding very still. In Photos, open it, tap the Live button at the top, and choose Long Exposure.'] },
  { id: 'clean', name: 'Wipe the lens', sum: 'Fingerprints cause haze and glowing streaks around lights.', body: ['Before shooting, wipe the lenses with a soft cloth or a clean t-shirt. It is the cheapest image-quality upgrade there is.'] },
];

const SNOW = [{ t: 'sky', pal: 'day', top: '#6f98c4', low: '#e3ecf3' }, { t: 'mountains', y: 200, pts: [[20, 100], [90, 58], [160, 96], [230, 66], [300, 104]], c: '#eef2f6' }, { t: 'ground', y: 132, c: '#f6f8fa' },
  { t: 'tree', x: 78, y: 152, h: 46, k: 'pine', c: '#25313a' }, { t: 'tree', x: 100, y: 158, h: 30, k: 'pine', c: '#25313a' }, { t: 'person', x: 212, y: 164, h: 30, f: -1, c: '#25313a' }];
const ROOM = [{ t: 'wall', c2: '#cfc8bb', floor: '#8b8378' }, { t: 'figure' }];

const DSLR = [
  {
    id: 'triangle3', name: 'The exposure triangle', widget: 'expo',
    sum: 'Three settings decide how bright a photo is: aperture, shutter speed and ISO. Each one also changes how the photo looks.',
    body: [
      'Aperture is how wide the lens opens. Shutter speed is how long the sensor collects light. ISO is how much the camera amplifies the signal. Change any one of them and the brightness changes.',
      'Light is counted in stops. One stop is double or half the light. Open the aperture one stop and use a shutter speed one stop faster, and the brightness stays the same, but the picture looks different.',
      'The side effects are where the creative choices are: aperture controls depth of field, shutter speed controls motion blur, and ISO controls noise.',
    ],
    try: 'Use the simulator below. Get the meter to zero in three different ways and compare how the scene looks each time.',
    scene: { els: [{ t: 'tri3' }] },
  },
  {
    id: 'aperture', name: 'Aperture',
    sum: 'The opening inside the lens, written as f/1.8, f/4, f/11. Smaller numbers mean a wider opening and more light.',
    body: [
      'The scale feels backwards at first: f/1.8 is a big hole and f/16 is a tiny one. Each full stop (f/1.4, 2, 2.8, 4, 5.6, 8, 11, 16, 22) halves the light. f/1.8 lets in roughly 80 times more light than f/16.',
      'Aperture also sets depth of field: how much of the scene is sharp from front to back. Wide apertures (f/1.4 to f/2.8) melt the background for portraits. Narrow apertures (f/8 to f/11) keep landscapes sharp throughout.',
      'Most lenses are sharpest about two stops down from their widest setting. Beyond f/16, diffraction starts to soften the whole picture.',
    ],
    try: 'In aperture priority, photograph a friend in front of a busy background at your widest aperture, then at f/11.',
    scene: { els: [{ t: 'apertures' }] },
    pair: { a: { expo: { N: 1.8, t: 1 / 2000 } }, al: 'f/1.8: the background melts away', b: { expo: { N: 16, t: 1 / 30 } }, bl: 'f/16: everything is sharp', note: 'Same scene, same brightness. Only the aperture changed, with the shutter speed adjusted to match.' },
  },
  {
    id: 'shutter', name: 'Shutter speed',
    sum: 'How long the sensor collects light. 1/1000 s freezes a bird’s wings; 1/15 s turns a cyclist into a streak.',
    body: [
      'Fast speeds freeze motion and slow speeds record it as blur. Both are useful: silky waterfalls and light trails need slow speeds and a tripod, while sport and kids need fast ones.',
      'To avoid blur from your own hands, use at least 1 over the focal length: 1/50 s with a 50 mm lens, 1/200 s with a 200 mm lens. On a crop sensor, multiply by the crop factor. Image stabilization buys you a few more stops.',
      'Rough guide for moving subjects: people walking 1/250 s, running or cycling 1/500 to 1/1000 s, birds in flight 1/2000 s or faster.',
    ],
    try: 'Photograph traffic at 1/1000 s, then at 1/15 s. Then try panning: follow a car with the camera at 1/30 s and press the shutter mid-swing.',
    scene: { expo: { N: 8, t: 1 / 15 } },
    pair: { a: { expo: { N: 8, t: 1 / 1000 } }, al: '1/1000 s: motion frozen', b: { expo: { N: 8, t: 1 / 15 } }, bl: '1/15 s: motion blur' },
  },
  {
    id: 'iso', name: 'ISO',
    sum: 'How much the camera brightens the signal from the sensor. Higher ISO means a brighter photo and more noise.',
    body: [
      'Start at your camera’s base ISO, usually 100, and raise it only when you can’t open the aperture or slow the shutter any further. Each doubling (100, 200, 400, 800) is one stop brighter.',
      'Modern cameras look clean up to ISO 3200 or 6400. A sharp, slightly grainy photo beats a clean, blurry one every time, so raise it without fear indoors and at night.',
    ],
    try: 'Find your camera’s limit: shoot the same dim scene at ISO 800, 3200, 6400 and 12800, then zoom in on the shadows.',
    scene: { expo: { iso: 12800 } },
    pair: { a: { expo: { iso: 100 } }, al: 'ISO 100: clean', b: { expo: { iso: 12800 } }, bl: 'ISO 12800: grainy' },
  },
  {
    id: 'modes', name: 'Shooting modes: P, A, S, M',
    sum: 'The mode dial decides which settings you choose and which ones the camera chooses.',
    body: [
      'P (program): the camera picks both aperture and shutter speed. A (Av on Canon), aperture priority: you pick the aperture and the camera picks the shutter speed. S (Tv on Canon), shutter priority: you pick the shutter speed and the camera picks the aperture. M, manual: you pick both.',
      'Aperture priority is the best everyday mode. You control the look through depth of field, and the camera keeps up when the light changes. Switch to shutter priority for action, and to manual when the light is steady or tricky, like night skies or studio flash.',
    ],
    try: 'Spend a whole day in aperture priority. Before each shot, check the shutter speed it chose. If it falls below 1 over your focal length, raise the ISO.',
    scene: { els: [{ t: 'dial' }] },
  },
  {
    id: 'manualsteps', name: 'Your first manual exposure',
    sum: 'An order of decisions that works in almost any situation.',
    steps: [
      'Set the mode dial to M. Set ISO to 100, or to Auto ISO if the light keeps changing.',
      'Choose the aperture for the look you want: wide for a soft background, around f/8 for sharpness throughout.',
      'Choose the shutter speed the subject needs: fast for motion, and at least 1 over the focal length when handheld.',
      'Watch the exposure meter in the viewfinder. Raise or lower the ISO until it sits at zero.',
      'Take a shot, check the histogram, and adjust.',
    ],
    body: [],
  },
  {
    id: 'autoiso', name: 'Manual with Auto ISO',
    sum: 'Choose the aperture and shutter speed yourself, and let the camera set the ISO.',
    body: [
      'This is a favorite setup for events and wildlife. You lock in the look (aperture) and the motion (shutter speed), and ISO floats to keep the exposure right as the light changes.',
      'Set a maximum ISO in the menu so it never climbs higher than you’re comfortable with. Most cameras still let you use exposure compensation in this mode.',
    ],
  },
  {
    id: 'metering', name: 'Metering and exposure compensation',
    sum: 'Your camera tries to make every scene average brightness, so snow comes out grey and black cats come out grey.',
    body: [
      'The meter assumes the scene is a middle grey. For bright scenes (snow, beaches, white walls) dial in +1 to +2 stops of exposure compensation. For dark scenes (a spotlit stage, a black dog) dial in −1 or more.',
      'Metering modes change what the meter reads. Matrix or evaluative reads the whole frame and is a good default. Center-weighted favors the middle. Spot reads a tiny area, which helps with a backlit face.',
    ],
    try: 'Fill the frame with something white and photograph it at 0 and at +1.7. Which one looks like the real thing?',
    scene: { els: SNOW, opts: DAY },
    pair: { a: { els: SNOW, opts: { pal: 'day', bright: .6 } }, al: 'As metered: grey snow', b: { els: SNOW, opts: DAY }, bl: '+1.7 compensation: white snow' },
  },
  {
    id: 'histogram', name: 'Reading the histogram',
    sum: 'A graph of every tone in the photo, from black on the left to white on the right.',
    body: [
      'The back screen can fool you, especially in bright sun. The histogram can’t. A pile pressed against the right edge means highlights have turned pure white and the detail is gone. A pile against the left edge means shadows have gone solid black.',
      'There’s no perfect shape. A snow scene should sit to the right and a night scene to the left. Just avoid clipping the parts that matter. Turn on the highlight warning ("blinkies") so blown areas flash on playback.',
    ],
    try: 'Show the histogram in your viewfinder or live view, and watch it slide as you change exposure compensation.',
    scene: { els: [{ t: 'histo', k: 'good' }] },
    pair: { a: { els: [{ t: 'histo', k: 'dark' }] }, al: 'Underexposed: piled up on the left', b: { els: [{ t: 'histo', k: 'bright' }] }, bl: 'Clipped: highlights pressed against the right' },
  },
  {
    id: 'dof', name: 'Depth of field',
    sum: 'How much of the scene, from front to back, looks sharp.',
    body: [
      'Four things make depth of field shallower: a wider aperture, getting closer to the subject, a longer focal length, and more distance between the subject and the background.',
      'For a blurry background, don’t only open the aperture; move your subject away from the wall behind them. For front-to-back sharpness in landscapes, use f/8 to f/11 and focus about a third of the way into the scene.',
    ],
    try: 'Shoot a portrait at f/2 with the person against a wall, then with them five steps in front of it.',
    scene: { expo: { N: 1.8, t: 1 / 2000 } },
  },
  {
    id: 'focal', name: 'Focal length',
    sum: 'How much of the scene the lens takes in. Small numbers are wide; big numbers are zoomed in.',
    body: [
      'On a full-frame camera: 14–24 mm is ultra-wide (big landscapes, interiors), 35 mm is a natural documentary view, 50 mm is close to what your eye sees, 85–135 mm is the classic portrait range, and 200 mm and up is for sport and wildlife.',
      'Focal length doesn’t change perspective by itself; your distance does. A wide lens makes you move close, which exaggerates near things. A telephoto lens makes you stand back, which flattens the scene and makes the background look bigger and closer.',
    ],
    try: 'Take a headshot at 24 mm from close up and at 85 mm from farther back, framed the same. Compare the nose and the background.',
    scene: { els: [{ t: 'fov' }] },
  },
  {
    id: 'crop', name: 'Sensor size and crop factor',
    sum: 'Smaller sensors see a narrower slice of what the lens projects.',
    body: [
      'Full-frame sensors are 36 × 24 mm. APS-C sensors are smaller, so any lens frames like a longer one: multiply by 1.5 (1.6 on Canon). A 50 mm lens on APS-C frames like a 75 mm lens on full frame. Micro Four Thirds uses 2×.',
      'The factor applies to depth of field too: f/2 on APS-C gives about the background blur of f/3 on full frame at the same framing.',
    ],
    try: 'Look up your camera’s crop factor and work out the full-frame equivalent of the lens you use most.',
    scene: { els: [SKY, { t: 'mountains', y: 200, pts: [[0, 118], [70, 74], [140, 110], [210, 66], [300, 116]], c: '#5d5675' }, { t: 'ground', y: 148 }, { t: 'tree', x: 150, y: 149, h: 40, k: 'pine' }, { t: 'sensor' }] },
  },
  {
    id: 'focus', name: 'Autofocus modes',
    sum: 'Single AF locks focus once. Continuous AF keeps tracking a moving subject.',
    body: [
      'AF-S (One Shot on Canon) focuses and locks when you half-press. Use it for still subjects: landscapes, posed portraits, products. AF-C (AI Servo on Canon) keeps refocusing while you hold the button. Use it for anything that moves.',
      'The AF area sets where the camera focuses. A single point gives you precise control. Zone or wide area copes with erratic subjects. Subject or eye detection, on most recent mirrorless cameras, finds faces, eyes, animals and vehicles for you.',
      'In portraits, focus on the nearest eye. At wide apertures a miss of a few centimeters is obvious.',
    ],
    try: 'Set continuous AF with eye detection and photograph a friend walking toward you.',
  },
  {
    id: 'bbf', name: 'Back-button focus',
    sum: 'Move autofocus off the shutter button onto a button on the back of the camera.',
    body: [
      'With focus on its own button (usually AF-ON), the shutter button only takes pictures. Hold the back button to track a moving subject; let go to lock focus and recompose for as many shots as you like.',
      'It takes a day to get used to. You set it up in the custom controls menu.',
    ],
  },
  {
    id: 'wb', name: 'White balance',
    sum: 'Tells the camera what color the light is, so whites come out white.',
    body: [
      'Light has a color temperature, measured in kelvin. Candles and household bulbs are warm (about 1900–3200 K), daylight is neutral (about 5500 K), and overcast skies and shade are cool (6500 K and up).',
      'Auto white balance is right most of the time, but it tends to cancel out warm light you actually want, like a sunset. Set Daylight to keep sunsets golden, or dial in a kelvin value that matches the light. If you shoot RAW, you can change it later.',
    ],
    try: 'Shoot a sunset on Auto white balance and again on Daylight. Compare the colors.',
    scene: { els: [{ t: 'kelvin' }] },
    pair: { a: { els: ROOM, opts: { vb: [40, 8, 120, 120], tint: [1.2, .98, .68] } }, al: 'Daylight setting under a household bulb', b: { els: ROOM, opts: { vb: [40, 8, 120, 120] } }, bl: 'Set to about 3200 K' },
  },
  {
    id: 'raw', name: 'RAW or JPEG',
    sum: 'JPEGs are finished photos. RAW files are the sensor data, ready for editing.',
    body: [
      'A JPEG has the camera’s processing baked in and is ready to share. A RAW file keeps far more tonal information, so you can recover highlights, lift shadows and fix white balance without damaging the image.',
      'Shoot RAW, or RAW plus JPEG, when you plan to edit or the light is difficult. The files are several times larger, so carry spare memory cards.',
    ],
  },
  {
    id: 'stab', name: 'Stabilization and tripods',
    sum: 'Stabilization cancels out your hand shake. It doesn’t freeze a moving subject.',
    body: [
      'In-body (IBIS) and lens stabilization let you handhold several stops slower than the 1 over focal length rule. They do nothing for a subject that moves, so people still need fast shutter speeds.',
      'On a tripod, use the 2-second self-timer or a remote so pressing the button doesn’t shake the camera. Some older lenses should have stabilization switched off on a tripod; check your manual.',
    ],
  },
  {
    id: 'drive', name: 'Drive modes',
    sum: 'Single, continuous and self-timer decide how many frames one press takes.',
    body: [
      'Use continuous (burst) for action, kids, pets and anything where the moment lasts a fraction of a second. Use single for everything else so you aren’t sorting through hundreds of near-duplicates.',
      'The 2-second self-timer is the cheapest tripod accessory there is.',
    ],
  },
  {
    id: 'sunny16', name: 'The sunny 16 rule',
    sum: 'In bright sun, set f/16 and a shutter speed of 1 over your ISO.',
    body: [
      'At ISO 100 in direct sun, f/16 at 1/100 s (or the nearest setting, 1/125 s) gives a correct exposure. Any equivalent works too: f/8 at 1/500 s, or f/5.6 at 1/1000 s.',
      'For each step dimmer, open up one stop: f/11 for light overcast, f/8 for overcast, f/5.6 for heavy overcast, f/4 for open shade or sunset. It teaches you to read light, and it’s a backup when your meter is fooled.',
    ],
  },
];

const PORTRAIT_VB = { vb: [36, 8, 128, 128] };
const MORE_COMP = [
  {
    id: 'color', name: 'Color contrast', cam: 'thirds',
    sum: 'Put a subject against a color that’s opposite it on the color wheel. Orange on blue, red on green, yellow on purple.',
    body: [
      'Complementary colors make each other look stronger, so the subject jumps forward. A person in a red coat against green trees, or an orange door on a blue wall, needs no other trick.',
      'When subject and background share a color, the subject disappears into it. Look for contrast before you press the shutter.',
    ],
    try: 'Find one bright object and place it against its opposite color: a yellow leaf on a purple car, an orange on a blue towel.',
    scene: { els: [{ t: 'wall', c2: '#2f6f78', floor: '#24484d' }, { t: 'figure', shirt: '#e8862f' }], opts: PORTRAIT_VB, ov: { t: 'thirds', dots: false } },
    bad: { els: [{ t: 'wall', c2: '#2f6f78', floor: '#24484d' }, { t: 'figure', shirt: '#3a7d86' }], opts: PORTRAIT_VB, why: 'The shirt nearly matches the wall, so the person melts into the background.' },
  },
  {
    id: 'scale', name: 'Show scale', cam: 'thirds',
    sum: 'Put something of known size, usually a person, next to something huge. Suddenly the size is real.',
    body: [
      'Without a reference, a giant tree, a cliff or a wave could be any size. A small human figure tells the viewer exactly how big it is.',
      'Keep the person small and on a third, and make sure they stand out by tone or color.',
    ],
    try: 'Ask a friend to stand near something big and walk back until they look tiny in the frame.',
    scene: { els: [{ t: 'sky', pal: 'day' }, { t: 'hills', y: 170, amp: 3, c: '#7a8ea3' }, { t: 'ground', y: 178, c: '#2f4038' }, { t: 'tree', x: 115, y: 179, h: 150, c: '#1d2a30' }, { t: 'person', x: 205, y: 179, h: 24, f: -1, c: '#b5463a' }], opts: DAY, ov: 'thirds' },
    bad: { els: [{ t: 'sky', pal: 'day' }, { t: 'hills', y: 170, amp: 3, c: '#7a8ea3' }, { t: 'ground', y: 178, c: '#2f4038' }, { t: 'tree', x: 150, y: 179, h: 150, c: '#1d2a30' }], opts: DAY, why: 'With nothing to compare it to, the tree could be three meters tall or thirty.' },
  },
  {
    id: 'silhouette', name: 'Silhouettes', cam: 'thirds',
    sum: 'Shoot a subject against a bright sky and let it go black. The shape tells the whole story.',
    body: [
      'Put the light source behind your subject and expose for the sky: tap the bright area and drag the brightness down. Everything in front turns into a dark shape.',
      'Silhouettes only work when the outline is clear. Show people side-on, with space between arms and body, and keep shapes from overlapping.',
    ],
    try: 'At sunset, get low so a friend is outlined fully against the sky. Ask them to jump, stretch or point.',
    scene: { els: [{ t: 'sky', top: '#3a3557', mid: '#c4808a', low: '#f6b97c' }, { t: 'sun', x: 150, y: 150, r: 18 }, { t: 'ground', y: 158, c: '#0e0f13' }, { t: 'person', x: 200, y: 159, h: 62, f: -1, c: '#0e0f13' }, { t: 'tree', x: 62, y: 159, h: 52, k: 'pine', c: '#0e0f13' }], ov: { t: 'thirds', dots: false } },
    bad: { els: [{ t: 'sky', top: '#3a3557', mid: '#c4808a', low: '#f6b97c' }, { t: 'sun', x: 150, y: 150, r: 18 }, { t: 'ground', y: 158, c: '#0e0f13' }, { t: 'tree', x: 62, y: 159, h: 52, k: 'pine', c: '#0e0f13' }, { t: 'person', x: 70, y: 159, h: 62, f: -1, c: '#0e0f13' }], why: 'The figure overlaps the tree, so the two shapes merge into one dark blob.' },
  },
  {
    id: 'puddle', name: 'Reflections', cam: 'center',
    sum: 'Puddles, windows and calm water give you a second picture inside the first.',
    body: [
      'After rain, get your phone or camera almost onto the ground next to a puddle. A tiny puddle can hold a whole building.',
      'Decide how much to show. A full mirror works as symmetry; a sliver of reflection under the real scene adds mystery.',
    ],
    try: 'After the next rain, find a puddle and shoot it with the lens a few centimeters above the water.',
    scene: { els: [{ t: 'reflect', y: 138, els: [SKY, { t: 'skyline', y: 138 }] }], ov: { t: 'hline', y: 138 } },
  },
  {
    id: 'scurve', name: 'S-curves', cam: 'thirds',
    sum: 'A winding road, river or path draws a slow, graceful route through the picture.',
    body: [
      'Straight leading lines pull the eye fast. S-curves lead it gently, back and forth, through the whole frame.',
      'Get higher to see more of the curve. A hill, a bridge or a staircase is often enough.',
    ],
    try: 'Find a winding path or river and climb a little higher so the whole curve shows.',
    scene: { els: [{ t: 'sky', pal: 'day' }, { t: 'hills', y: 70, amp: 5, c: '#7a8ea3' }, { t: 'ground', y: 76, c: '#3b5240' }, { t: 'path', d: 'M95,200 C20,170 250,150 165,118 C120,102 175,90 158,80 L166,80 C190,92 140,104 178,118 C300,150 70,170 205,200 Z', c: '#7c9cbb' }, { t: 'tree', x: 70, y: 110, h: 26, k: 'pine', c: '#22332a' }, { t: 'tree', x: 240, y: 96, h: 20, k: 'pine', c: '#22332a' }], opts: DAY, ov: { t: 'path', d: 'M150,200 C60,170 270,150 172,118 C135,104 176,92 162,80' } },
  },
  {
    id: 'haze', name: 'Layers of haze', cam: 'thirds',
    sum: 'Distant hills fade into the sky. Stack them in the frame and you get depth for free.',
    body: [
      'Air softens and lightens faraway things, so each ridge is paler than the one in front. Mist, fog and sunrise make the effect strong.',
      'A telephoto lens compresses the ridges so they stack tightly. Shoot toward the light for the strongest fade.',
    ],
    try: 'On a hazy or misty morning, zoom in on rows of hills or buildings and count the layers.',
    scene: { els: [{ t: 'sky', top: '#2c3654', mid: '#8a7f9c', low: '#e9c0a0' }, { t: 'sun', x: 210, y: 70, r: 10 }, { t: 'mountains', y: 200, pts: [[0, 96], [60, 80], [130, 98], [200, 84], [300, 100]], c: '#b6a3b2' }, { t: 'mountains', y: 200, pts: [[0, 118], [80, 100], [150, 120], [240, 104], [300, 116]], c: '#8a7c98' }, { t: 'mountains', y: 200, pts: [[0, 140], [50, 128], [140, 146], [220, 126], [300, 142]], c: '#5c5574' }, { t: 'mountains', y: 200, pts: [[0, 166], [90, 152], [180, 170], [260, 156], [300, 162]], c: '#2c2a3c' }, { t: 'tree', x: 72, y: 160, h: 26, k: 'pine', c: '#1a1924' }] },
  },
  {
    id: 'through', name: 'Shoot through something', cam: 'thirds',
    sum: 'Put leaves, grass or glass right in front of the lens. It blurs into a soft, colored frame.',
    body: [
      'Foreground blur makes the viewer feel hidden in the scene, looking in. It also hides messy edges.',
      'Get the lens very close to the leaves and focus on the subject behind them. A wide aperture or portrait mode makes the blur softer.',
    ],
    try: 'Hold a branch or a few blades of grass almost touching the lens and photograph someone through it.',
    scene: { els: [{ t: 'sky', pal: 'day' }, { t: 'hills', y: 130, amp: 5, c: '#7a8ea3' }, { t: 'ground', y: 140, c: '#3b5240' }, { t: 'person', x: 190, y: 141, h: 46, f: -1 }, { t: 'blurfg' }], opts: DAY, ov: { t: 'thirds', dots: false } },
  },
  {
    id: 'shadows', name: 'Shadows as subjects', cam: 'diagonals',
    sum: 'When the sun is low, shadows stretch long. Make the shadow the subject.',
    body: [
      'Early and late in the day, shadows can be ten times longer than the person casting them. Shoot from above or toward the sun and the shadow becomes a strong graphic shape.',
      'Hard midday light makes short, crisp shadows: try railings, stairs and patterns on walls instead.',
    ],
    try: 'An hour before sunset, photograph your own shadow on a wall or a road. Make it interesting without showing yourself.',
    scene: { els: [{ t: 'sky', top: '#6c7fa6', mid: '#c7a3a0', low: '#f2c690' }, { t: 'sun', x: 282, y: 48, r: 9 }, { t: 'ground', y: 62, c: '#c89a63' }, { t: 'poly', pts: [[186, 121], [196, 121], [74, 204], [28, 204]], c: '#5e432a' }, { t: 'person', x: 192, y: 122, h: 48, f: -1, c: '#2a2420' }], ov: { t: 'lines', pts: [[191, 121, 50, 204]] } },
  },
  {
    id: 'verticals', name: 'Keep verticals straight', cam: 'thirds',
    sum: 'Tilting the camera up at a building makes its walls lean inward. Keep the camera level.',
    body: [
      'When you point up, vertical lines converge and the building looks like it’s falling backward. Hold the camera level and step back, or shoot from higher up.',
      'If you can’t avoid it, fix it later: the Photos app and most editors have a perspective or keystone tool. Or tilt up hard on purpose so it clearly looks intended.',
    ],
    try: 'Photograph a building with the camera perfectly level. Use the level to check, and crop the extra ground later.',
    scene: { els: [{ t: 'sky', pal: 'day' }, { t: 'facade', k: 'straight' }, { t: 'ground', y: 196, c: '#3a4148' }], opts: DAY, ov: { t: 'lines', pts: [[88, 0, 88, 200], [212, 0, 212, 200]] } },
    bad: { els: [{ t: 'sky', pal: 'day' }, { t: 'facade', k: 'keystone' }, { t: 'ground', y: 196, c: '#3a4148' }], opts: DAY, why: 'The walls lean inward because the camera was tilted up. It looks like the building is tipping over.' },
  },
  {
    id: 'edges', name: 'Check the edges', cam: 'thirds',
    sum: 'Before you shoot, run your eye around the border. Cut-off objects poking in pull attention away.',
    body: [
      'Half a car, a lamp post or a stranger’s elbow at the edge of the frame is a magnet for the eye. Move a step, zoom a little or wait.',
      'If you can’t avoid something, either include it fully or crop it out completely.',
    ],
    try: 'For your next ten photos, trace the four edges with your eyes before pressing the shutter.',
    scene: { els: [SKY, { t: 'hills', y: 128, amp: 7, f: .025 }, { t: 'ground', y: 140 }, { t: 'tree', x: 112, y: 141, h: 78 }, { t: 'person', x: 205, y: 141, h: 30, f: -1 }], ov: { t: 'box', x: 4, y: 4, w: 292, h: 192 } },
    bad: { els: [SKY, { t: 'hills', y: 128, amp: 7, f: .025 }, { t: 'ground', y: 140 }, { t: 'tree', x: -14, y: 160, h: 96 }, { t: 'tree', x: 112, y: 141, h: 78 }, { t: 'person', x: 205, y: 141, h: 30, f: -1 }, { t: 'pole', x: 282, top: 30, c: '#101216' }], why: 'Half a tree on the left and a lamp post on the right are cut off at the edges, and the eye keeps getting pulled to them.' },
  },
  {
    id: 'bright', name: 'Watch for bright spots', cam: 'thirds',
    sum: 'The eye goes to the brightest part of a picture first. Make sure that’s your subject.',
    body: [
      'A bright window, a white sign or a patch of sky in a corner competes with your subject. Move so it leaves the frame, or put your subject in front of it.',
      'You can also darken the edges when editing. A light vignette quietly pushes attention toward the middle.',
    ],
    try: 'Before a portrait, squint at the scene. Whatever is brightest is where people will look first.',
    scene: { els: [{ t: 'wall' }, { t: 'figure' }], opts: PORTRAIT_VB, ov: { t: 'thirds', dots: false } },
    bad: { els: [{ t: 'wall' }, { t: 'rect', x: 128, y: 8, w: 40, h: 46, c: '#fbfaf3' }, { t: 'rect', x: 146, y: 8, w: 3, h: 46, c: '#4b5060' }, { t: 'figure' }], opts: PORTRAIT_VB, why: 'The bright window in the corner pulls the eye away from the face.' },
  },
  {
    id: 'balance', name: 'Visual balance', cam: 'thirds',
    sum: 'Big, dark or bright things feel heavy. Balance a heavy subject with something smaller on the other side.',
    body: [
      'Think of the frame as a seesaw. A large tree on the left can be balanced by a small house or a person on the right, the way a child can balance an adult who sits closer to the middle.',
      'Balance isn’t symmetry. Off-center balance feels more alive than a mirror image.',
    ],
    try: 'Find a big subject, put it on one third, and look for something small to fill the opposite side.',
    scene: { els: [{ t: 'sky', pal: 'day' }, { t: 'hills', y: 140, amp: 5, c: '#7a8ea3' }, { t: 'ground', y: 150, c: '#2f4038' }, { t: 'tree', x: 80, y: 151, h: 104, c: '#1d2a30' }, { t: 'house', x: 226, y: 152, s: 1.3, c: '#1d2a30' }], opts: DAY, ov: { t: 'thirds', dots: false } },
    bad: { els: [{ t: 'sky', pal: 'day' }, { t: 'hills', y: 140, amp: 5, c: '#7a8ea3' }, { t: 'ground', y: 150, c: '#2f4038' }, { t: 'tree', x: 80, y: 151, h: 104, c: '#1d2a30' }, { t: 'house', x: 132, y: 152, s: 1.3, c: '#1d2a30' }], opts: DAY, why: 'Everything heavy sits on the left half, so the frame feels lopsided and the right side looks empty by accident.' },
  },
];
COMPOSITION.push(...MORE_COMP);
const RESEARCHED = [
  {
    id: 'armature', name: 'Harmonic armature', cam: 'armature',
    sum: 'A grid of diagonals from the painters of dynamic symmetry. Line edges up with the diagonals and put key points where the lines cross.',
    body: [
      'Draw both corner-to-corner diagonals, then from each corner a line that meets the opposite diagonal at a right angle. These are the reciprocals. Where a reciprocal crosses a diagonal is a strong place for a subject.',
      'It works best for scenes full of slopes and angles: hillsides, stairs, roofs, a leaning person. You rarely match it exactly. Use it to nudge the frame until the main lines feel like they belong.',
      'In the camera tab, choose Armature to see the grid while you shoot.',
    ],
    try: 'Find a slope or a staircase and line it up with one of the long diagonals. Then wait for a person to reach one of the crossing points.',
    scene: { els: [{ t: 'sky', top: '#4a5a86', mid: '#b98f9a', low: '#f2c690' }, { t: 'sun', x: 92, y: 62, r: 10 }, { t: 'poly', pts: [[-10, 207], [-10, 210], [310, 210], [310, -7]], c: '#2a2733' }, { t: 'person', x: 208, y: 62, h: 34, f: -1 }], ov: 'armature' },
    bad: { els: [{ t: 'sky', top: '#4a5a86', mid: '#b98f9a', low: '#f2c690' }, { t: 'sun', x: 150, y: 36, r: 10 }, { t: 'poly', pts: [[-10, 150], [310, 150], [310, 210], [-10, 210]], c: '#2a2733' }, { t: 'person', x: 150, y: 151, h: 34, f: -1 }], why: 'Flat ground and a centered subject give the grid nothing to hold on to. Without a slope, the frame has no energy.' },
  },
  {
    id: 'rabatment', name: 'Rabatment', cam: 'rabatment',
    sum: 'Fold the short side of the frame over to make a square. Its edge is a natural line for your subject.',
    body: [
      'In a landscape frame, imagine a square as tall as the frame, starting from the left edge, then another from the right. The inner edges of those squares are the rabatment lines. Painters have used them for centuries.',
      'They sit a little closer to the center than thirds lines in a 3:2 frame, so they feel calmer. Put a tree, a doorway or a person on one, and let the rest of the frame breathe.',
    ],
    try: 'Turn on the Rabatment guide and place a vertical subject, like a tree, a lamp post or a standing person, on one of the two lines.',
    scene: { els: [{ t: 'sky', pal: 'day' }, { t: 'hills', y: 132, amp: 4, c: '#7d96a8', forest: true }, { t: 'ground', y: 140, c: '#5d7a45' }, { t: 'tree', x: 200, y: 156, h: 104 }], opts: DAY, ov: 'rabatment' },
  },
  {
    id: 'odds', name: 'Rule of odds', cam: 'thirds',
    sum: 'Odd numbers of subjects, three or five, feel more natural than pairs. The eye can’t split them into neat halves.',
    body: [
      'With two subjects, the eye bounces between them and can’t decide. With three, one naturally becomes the center of the group and the others frame it.',
      'It applies to people, flowers, boats, birds and anything you can count. Beyond about seven, the eye stops counting and sees a pattern instead.',
    ],
    try: 'Arrange fruit, cups or stones on a table, first two, then three. Notice which looks finished.',
    scene: { els: [{ t: 'sky', pal: 'day' }, { t: 'sea', y: 110, gx: 220 }, { t: 'ground', y: 150, c: '#d6c193', rows: false }, { t: 'person', x: 120, y: 172, h: 46, f: 1, coat: '#c23b30' }, { t: 'person', x: 154, y: 168, h: 40, f: 1, coat: '#2f5fa8' }, { t: 'person', x: 186, y: 174, h: 44, f: 1, coat: '#e2b43c' }], opts: DAY, ov: { t: 'thirds', dots: false } },
    bad: { els: [{ t: 'sky', pal: 'day' }, { t: 'sea', y: 110, gx: 220 }, { t: 'ground', y: 150, c: '#d6c193', rows: false }, { t: 'person', x: 90, y: 172, h: 46, f: 1, coat: '#c23b30' }, { t: 'person', x: 210, y: 172, h: 46, f: -1, coat: '#2f5fa8' }], opts: DAY, why: 'Two people far apart split the frame in two. The eye jumps back and forth and never settles.' },
  },
  {
    id: 'figureground', name: 'Figure to ground', cam: 'thirds',
    sum: 'Your subject (the figure) should contrast with what’s behind it (the ground): dark against light, or light against dark.',
    body: [
      'The quickest way to make a subject stand out is tone, not color. A dark coat against a pale wall reads instantly, even in black and white. The same coat against a dark wall disappears.',
      'Before you shoot, squint at the scene. If your subject blends into the background, move until it sits against something lighter or darker.',
    ],
    try: 'Switch your camera to black and white for a day. You’ll start seeing tone contrast everywhere.',
    scene: { els: [{ t: 'bigwall', y: 160, c: '#ddd3c2' }, { t: 'person', x: 200, y: 166, h: 70, f: -1, coat: '#23252b' }], opts: { light: 1 }, ov: { t: 'thirds', dots: false } },
    bad: { els: [{ t: 'stonewall', y: 160, c: '#4e4842' }, { t: 'pavement', y: 160, c: '#4a4744' }, { t: 'person', x: 200, y: 166, h: 70, f: -1, coat: '#3a3530' }], why: 'A dark coat against a dark wall: the person melts into the background.' },
  },
  {
    id: 'juxtaposition', name: 'Juxtaposition', cam: 'thirds',
    sum: 'Put two contrasting things in one frame, like old and new, big and small, or calm and busy, and let the viewer find the story.',
    body: [
      'Juxtaposition makes the viewer compare. An old temple in front of glass towers says something neither says alone. A child next to a giant statue, a single flower in a car park, a person in a red coat in a grey crowd.',
      'Keep both things clear and roughly equal in strength, and leave out everything else that competes.',
    ],
    try: 'On your next walk, look for one pair of opposites and fit both into a single frame.',
    scene: { els: [{ t: 'sky', pal: 'day' }, { t: 'skyline', y: 150, seed: 21, s: 1.6, hk: 1.4, lit: 0, c: '#6f8aa8' }, { t: 'pavement', y: 150, c: '#b9b2a6' }, { t: 'temple', x: 96, y: 162, s: .9, c: '#b9a98e' }], opts: DAY, ov: { t: 'thirds', dots: false } },
  },
];
COMPOSITION.push(...RESEARCHED);


const TIPS = [
  { id: 'keepfew', name: 'Take lots, keep few', sum: 'Professionals keep maybe one frame in twenty. The skill is in choosing.', body: ['Shoot more variations than feels necessary, then delete hard. Showing five great photos beats showing fifty good ones.', 'When choosing, ask which one you’d still show someone in a year.'] },
  { id: 'workscene', name: 'Work the scene', sum: 'Don’t take one shot and leave. Move around the subject.', body: ['Start wide to set the scene, then go medium, then close on a detail. Walk around it, crouch, step on something. The best angle is rarely the first one.', 'A useful habit: for any subject worth shooting, take at least five different frames.'], try: 'Pick one ordinary object and make ten photos of it that all look different.' },
  { id: 'moment', name: 'Find the frame, then wait', sum: 'Set up a good background and wait for life to walk into it.', body: ['Street photographers call it fishing. Find interesting light, a doorway or a pattern, frame it, and wait for a person, a bird or a bike to pass through the right spot.', 'Patience turns a nice background into a photo with a story.'] },
  { id: 'story', name: 'Know what it’s about', sum: 'Before you shoot, say what the photo is about in a few words.', body: ['If you can’t, the viewer won’t know either. “Old man feeding pigeons” gives you a subject, so you know what to include and what to leave out.', 'Context tells stories: a runner alone is a portrait; a runner with the finish line is an event.'] },
  { id: 'simplify', name: 'Simplify', sum: 'Remove things until nothing else can go.', body: ['Most weak photos have too much in them. Step closer, change angle, or use a plainer background until only what matters is left.', 'Ask of every element: does this help? If not, get it out of the frame.'] },
  { id: 'lightfirst', name: 'Look for light first', sum: 'Great light makes an ordinary subject special. Flat light makes a great subject ordinary.', body: ['Go out early or late, and notice where light falls: patches of sun, glowing windows, rim light on hair. Then find a subject for that light.', 'Overcast days are great for portraits and flowers: the whole sky is one soft light.'] },
  { id: 'people', name: 'Photographing people', sum: 'Talk to them. Relaxed people take better photos than posed ones.', body: ['Ask before photographing strangers up close, and smile. With friends, keep chatting while you shoot and give simple directions: turn your shoulders, look past me, now look at me.', 'The best shot often comes right after the “real” one, when they laugh or relax.'], try: 'Next portrait, keep shooting for ten seconds after you say “got it.”' },
  { id: 'kidspets', name: 'Kids and pets', sum: 'Get down to their eye level and be patient.', body: ['Kneel or lie down so you’re at their height. Use burst mode and a fast shutter, because they never stop moving.', 'Hold a toy or treat just above the lens to get them looking at the camera.'] },
  { id: 'food', name: 'Food', sum: 'Side or back light from a window, and shoot from above or at a low 45°.', body: ['Flat dishes like pizza look best straight down. Tall things like burgers and drinks look best from the side. Wipe the plate edges and add a hand, a fork or a missing bite for life.', 'Turn off overhead lights and use window light from the side or behind.'] },
  { id: 'landscape', name: 'Landscapes', sum: 'Foreground, good light, and coming back.', body: ['Include something near the lens, shoot in the first and last hour of light, and check the weather: storms clearing are often the most dramatic.', 'Return to the same place in different seasons and conditions. The best landscape photos are rarely taken on the first visit.'] },
  { id: 'street', name: 'Street photography', sum: 'Be quiet, patient and respectful.', body: ['Stand still somewhere interesting and let people come to you. A small camera or phone draws less attention.', 'Laws about photographing people in public differ by country. Respect anyone who says no, and avoid photographing people in vulnerable moments.'] },
  { id: 'nightshoot', name: 'Shooting at night', sum: 'Steady the camera, and shoot at blue hour, not black night.', body: ['The 20–40 minutes after sunset give deep blue skies with glowing lights: much better than a pitch-black sky. Rest the camera on something, or use a tripod and the 2-second timer.', 'Wet streets double every light. Rain at night is a gift.'] },
  { id: 'editing', name: 'Editing in five steps', sum: 'A simple order that works in Photos, Lightroom or Snapseed.', steps: ['Straighten and crop. Fix the horizon and tighten the frame.', 'Set exposure so the important parts look right.', 'Adjust contrast, highlights and shadows.', 'Fix white balance so whites look white (or warm, if you want).', 'Add a little saturation or vibrance, then stop. Less is more.'], body: [] },
  { id: 'project', name: 'Start a project', sum: 'A theme gives every walk a purpose.', body: ['Try one photo a day for a month, only one color, only doors, only one lens or zoom setting. Limits make you more creative.', 'Projects also make it easy to see your progress over time.'] },
  { id: 'study', name: 'Study great photos', sum: 'Look at work you love and ask why it works.', body: ['Where is the subject placed? Where does the light come from? What’s left out? Try recreating a photo you admire to learn how it was made.', 'Photo books and exhibitions teach more than gear reviews.'] },
  { id: 'judge', name: 'Judge photos the next day', sum: 'Right after shooting you remember the moment, not the photo.', body: ['Give it a day, then look again with fresh eyes. You’ll notice crooked horizons and messy edges you missed, and sometimes a shot you nearly deleted turns out to be the best.'] },
  { id: 'backup', name: 'Back up your photos', sum: 'Follow the 3-2-1 rule: three copies, on two kinds of storage, one somewhere else.', body: ['For example: your phone or computer, an external drive, and a cloud service. Drives fail and phones get lost; a backup is the only thing that saves years of photos.'] },
  { id: 'gear', name: 'Gear habits', sum: 'The best camera is the one you have with you.', body: ['Carry spare batteries and memory cards, and keep your lens clean. If you upgrade, a good lens usually matters more than a new camera body.', 'Learn your current camera deeply before buying another.'] },
];

const SECTIONS = [
  { id: 'comp', title: 'Composition', blurb: 'Where things go in the frame.', items: COMPOSITION, grid: true },
  { id: 'sizes', title: 'Shot sizes', blurb: 'How much of the subject you show.', items: SIZES },
  { id: 'angles', title: 'Camera angles', blurb: 'Where you hold the camera.', items: ANGLES },
  { id: 'light', title: 'Light', blurb: 'Where the light comes from.', items: LIGHT },
  { id: 'tips', title: 'Tips and habits', blurb: 'What experienced photographers do differently.', items: TIPS },
  { id: 'dslr', title: 'Digital cameras', blurb: 'Settings for mirrorless and DSLR cameras.', items: DSLR },
  { id: 'iphone', title: 'iPhone camera', blurb: 'Settings and habits that help.', items: IPHONE },
];

// each idea: [idea, worked example, technique lesson, its own picture]
const NIGHT_SKY = { t: 'sky', top: '#070b18', mid: '#16203c', low: '#3a3552' };
const BLUE_HOUR = { t: 'sky', top: '#0f1d44', mid: '#2c4a86', low: '#8c8fb8' };
const SUNSET = { t: 'sky', top: '#3a3557', mid: '#d0867f', low: '#ffc07a' };
const WIDE = (vb) => ({ vb });
const IDEAS = {
  home: [
    ['A portrait of someone reading by window light', 'Seat them side-on to a window with the lights off. Stand on the room side so the light falls across their face, and tap their eye to focus.', 'window',
      { els: [{ t: 'room', win: 'left', c: '#8c8073' }, { t: 'figure', x: 195, y: 262, s: .75, light: 'left', hold: 'book', shirt: '#c9b79c', expr: 'neutral' }], opts: { light: -1 }, ov: { t: 'thirds', dots: false } }],
    ['Steam rising from a hot drink, lit from behind', 'Put the mug between you and a window or lamp, against a dark background. The steam only shows when the light is behind it.', 'back',
      { els: [{ t: 'bg', c: '#14110d' }, { t: 'glow', x: 205, y: 60, r: 130, c: '#ffdca8' }, { t: 'table', y: 150, c: '#4a3424' }, { t: 'mug', x: 112, y: 178, s: 1.7, steam: true, c: '#d9d2c4' }], opts: { light: 1 }, ov: { t: 'thirds', dots: false } }],
    ['Your keys, shot like a product ad', 'Lay them on a plain dark surface next to a window. Fill the frame, place the key ring on a third, and shoot from low and close.', 'fill',
      { els: [{ t: 'tabletop', c: '#3b2c22' }, { t: 'keys', x: 100, y: 133, s: 1.15 }], ov: 'thirds' }],
    ['Shadows of a plant falling on a wall', 'In the late afternoon, find where sun throws leaf shadows on a pale wall. Shoot the shadow alone, with the real plant just out of frame.', 'shadows',
      { els: [{ t: 'bg', c: '#c7b18c' }, { t: 'leafshadow' }], ov: { t: 'thirds', dots: false } }],
    ['Water drops on a glass or the sink', 'Splash a cold glass and get as close as the camera will focus. Let the drops fill the frame and keep a window light behind.', 'xcu',
      { els: [{ t: 'drops' }] }],
    ['A self-portrait in a mirror, not straight on', 'Stand at an angle to the mirror so its frame wraps your reflection, with part of the room still showing.', 'frame',
      { els: [{ t: 'room', win: 'left', c: '#8f8578', fy: 176 }, { t: 'mirror', x: 196, y: 92, w: 104, h: 150 }], opts: { light: -1 }, ov: { t: 'box', x: 144, y: 17, w: 104, h: 150 } }],
    ['Close-up textures: wood grain, a knit sweater, a towel', 'Use side light so every ridge casts a tiny shadow. Fill the frame completely, with no edges showing.', 'pattern',
      { els: [{ t: 'knit', c: '#a8463b' }] }],
    ['Shoes by the door that tell where they’ve been', 'Get down to floor height and shoot the pair from the side, with the door as background and the mud in focus.', 'low',
      { els: [{ t: 'room', win: 'none', c: '#a49a8c', fy: 128, fc: '#6b5440' }, { t: 'door', x: 214, y: 128, w: 62, h: 116, c: '#3d4d5c' }, { t: 'shoes', x: 120, y: 184, s: 1.7 }], ov: { t: 'thirds', dots: false } }],
    ['Light through a glass of water making patterns', 'Put a glass in direct sun on a white table. Shoot the bright patterns on the table and keep the glass on a third.', 'thirds',
      { els: [{ t: 'bg', c: '#e9e3d6' }, { t: 'glow', x: 240, y: 40, r: 200, c: '#fff8e6', o: .7 }, { t: 'glass', x: 100, y: 140, s: 1.6 }], opts: { light: -1 }, ov: 'thirds' }],
    ['Your breakfast, straight down from above', 'Stand on a chair and hold the phone flat. Arrange plate, cup and cutlery so they lead around the frame.', 'bird',
      { els: [{ t: 'tabletop', c: '#8a6440' }, { t: 'breakfast' }], ov: { t: 'thirds', dots: false } }],
  ],
  walk: [
    ['A puddle reflection, with the camera almost touching the ground', 'After rain, hold the lens a few centimeters above the puddle and flip the phone upside down for an even lower view.', 'puddle',
      { els: [{ t: 'reflect', y: 118, c: '#3d4f66', els: [{ t: 'sky', pal: 'day', top: '#5a83b0' }, { t: 'skyline', y: 118, seed: 7, s: 1.2, lit: .05, c: '#4a5568' }, { t: 'person', x: 200, y: 118, h: 46, f: -1, coat: '#c23b30' }] }, { t: 'puddlemask', y: 118 }], opts: DAY, ov: { t: 'hline', y: 118 } }],
    ['A door or gate in a color you love', 'Stand square in front of it and keep the verticals straight. Wait for a passer-by in a contrasting color.', 'color',
      { els: [{ t: 'stonewall', y: 168, c: '#b8ad9a' }, { t: 'pavement', y: 168 }, { t: 'door', x: 130, y: 168, c: '#e2b43c', w: 74, h: 140 }, { t: 'person', x: 232, y: 190, h: 110, f: -1, coat: '#2f5fa8' }], opts: { light: -1 }, ov: { t: 'thirds', dots: false } }],
    ['Something growing through a crack', 'Get down low and close, keep the plant on a third and leave the empty pavement as negative space around it.', 'negative',
      { els: [{ t: 'pavement', c: '#8f8b84' }, { t: 'crack', x0: -10, y0: 150, x1: 310, y1: 110 }, { t: 'sprout', x: 100, y: 142, s: 2 }], ov: 'thirds' }],
    ['Long shadows when the sun is low', 'An hour before sunset, put the sun behind your subject and shoot the shadow stretching toward you.', 'shadows',
      { els: [{ t: 'sky', top: '#6c7fa6', mid: '#c7a3a0', low: '#f2c690' }, { t: 'sun', x: 210, y: 50, r: 8 }, { t: 'ground', y: 58, c: '#c2965f', rows: false }, { t: 'poly', pts: [[196, 112], [206, 112], [150, 204], [104, 204]], c: '#5e432a', flat: true }, { t: 'person', x: 201, y: 113, h: 42, f: -1, coat: '#2a2420', shadow: false }], ov: { t: 'lines', pts: [[201, 112, 127, 204]] } }],
    ['An empty bench and who might sit there', 'Place the bench on a third with open space on the side it faces, so the frame feels like it’s waiting.', 'leadroom',
      { els: [{ t: 'sky', pal: 'day' }, { t: 'hills', y: 120, amp: 4, c: '#7d96a8', forest: true }, { t: 'ground', y: 126, c: '#5d7a45' }, { t: 'tree', x: 40, y: 140, h: 90 }, { t: 'tree', x: 250, y: 132, h: 50 }, { t: 'bench', x: 100, y: 168, s: 1.25 }], opts: DAY, ov: 'thirds' }],
    ['A tree from directly underneath, looking straight up', 'Lie under it, center the trunk and let the branches spread toward every corner.', 'symmetry',
      { els: [{ t: 'canopyup' }], opts: DAY, ov: 'center' }],
    ['Five things that are the same color', 'Choose a color before you leave home. Shoot each find tight, filling the frame, then pair them up later.', 'fill',
      { els: [{ t: 'tiles', list: [
        [{ t: 'stonewall', y: 200, c: '#9c958a' }, { t: 'door', x: 150, y: 196, c: '#c23b30', w: 96, h: 176 }],
        [{ t: 'bg', c: '#2d3b2c' }, { t: 'flower', x: 150, y: 100, r: 92, pc: '#e0473a', pc2: '#b02a22' }],
        [{ t: 'bg', c: '#3a332b' }, { t: 'glow', x: 230, y: 40, r: 160, c: '#ffe2b0', o: .5 }, { t: 'table', y: 120 }, { t: 'mug', x: 150, y: 172, s: 2.8, c: '#c9372c' }],
        [{ t: 'sky', pal: 'day' }, { t: 'ground', y: 150, c: '#5a6b4a' }, { t: 'person', x: 150, y: 190, h: 150, f: 1, coat: '#c9372c' }],
      ] }], opts: DAY }],
    ['A fence or railing as a leading line', 'Put your lens right next to the railing so it starts in a corner and runs toward your subject.', 'leading',
      { els: [{ t: 'sky', pal: 'day' }, { t: 'sea', y: 110, gx: 240 }, { t: 'poly', pts: [[-10, 214], [228, 114], [250, 114], [310, 150], [310, 214]], c: '#8a7458' }, { t: 'railing', vx: 236, vy: 110 }, { t: 'person', x: 246, y: 118, h: 24, f: -1, coat: '#c23b30' }], opts: DAY, ov: { t: 'lines', pts: [[0, 118, 236, 110]] } }],
    ['Laundry, flags or anything moving in the wind', 'Shoot from below against a clear sky and use burst mode to catch the best shape.', 'low',
      { els: [{ t: 'sky', pal: 'day', top: '#2f6aa6' }, { t: 'clouds', list: [[230, 150, 120], [70, 40, 90]] }, { t: 'flags', y0: 40, y1: 110 }], opts: DAY }],
    ['A sign that frames something behind it', 'Line up a gap in the sign or its posts with a building or person farther away.', 'frame',
      { els: [{ t: 'sky', pal: 'day' }, { t: 'skyline', y: 150, seed: 9, lit: 0, c: '#5d6b7d' }, { t: 'pavement', y: 150 }, { t: 'person', x: 166, y: 176, h: 52, f: -1, coat: '#c23b30' }, { t: 'signframe', x: 150, y: 150, w: 170, h: 116 }], opts: DAY, ov: { t: 'box', x: 74, y: 43, w: 152, h: 98 } }],
  ],
  city: [
    ['Someone small against a huge wall', 'Find a big, plain wall and wait for one person to cross it. Keep them on a lower third and very small.', 'scale',
      { els: [{ t: 'bigwall', y: 164, c: '#d2c6b2' }, { t: 'person', x: 200, y: 168, h: 22, f: -1, coat: '#c23b30' }], opts: { light: 1 }, ov: 'thirds' }],
    ['Stairs, from the very top or bottom', 'Stand at the top looking straight down, or lie at the bottom, so the steps make strong diagonals.', 'diagonals',
      { els: [{ t: 'stairs' }, { t: 'topperson', x: 186, y: 104, s: 1.7, coat: '#c23b30' }], ov: 'diagonals' }],
    ['A grid of windows with one lit or open', 'At dusk, zoom in until only windows show. The one different window becomes the subject.', 'pattern',
      { els: [{ t: 'windowgrid', odd: [4, 1] }], ov: { t: 'target', x: 191, y: 62 } }],
    ['Shop window reflections layering inside and out', 'Stand at an angle to the glass so the street reflects over the display, and focus on the layer you want sharp.', 'layers',
      { els: [{ t: 'shopwindow' }] }],
    ['A crosswalk seen from above', 'From a bridge or a high floor, frame the stripes and wait for a single walker in the right spot.', 'bird',
      { els: [{ t: 'crosswalk' }, { t: 'topperson', x: 200, y: 70, s: 1.5, coat: '#e2b43c' }], ov: 'thirds' }],
    ['Lit signs at blue hour', 'Twenty minutes after sunset the sky turns deep blue. Rest the phone on something and shoot the sign glowing against it.', 'golden',
      { els: [BLUE_HOUR, { t: 'skyline', y: 210, seed: 3, s: 1.5, lit: .3, c: '#141a2a' }, { t: 'rect', x: 60, y: 92, w: 180, h: 120, c: '#191d2b' }, { t: 'neon', x: 150, y: 140, txt: 'OPEN', s: 34 }], ov: { t: 'thirds', dots: false } }],
    ['Symmetry in a station, tunnel or underpass', 'Stand exactly in the middle, hold the phone level and line up the vanishing point with the center.', 'symmetry',
      { els: [{ t: 'tunnel' }, { t: 'person', x: 150, y: 112, h: 26, f: 1, c: '#14161b', shadow: false }], ov: 'center' }],
    ['A person framed by a doorway', 'Stand inside, use the edges of an open doorway as a frame and wait for someone to walk into the opening.', 'frame',
      { els: [{ t: 'sky', pal: 'day' }, { t: 'skyline', y: 140, seed: 5, lit: 0, c: '#8796aa' }, { t: 'pavement', y: 140, c: '#b4aea4' }, { t: 'person', x: 172, y: 178, h: 76, f: 1, coat: '#2f5fa8' }, { t: 'doorway', x0: 96, x1: 214, y0: 24 }], opts: DAY, ov: { t: 'box', x: 96, y: 24, w: 118, h: 176 } }],
    ['Hard light and deep shadow: shoot shapes, not things', 'At midday, expose for the bright areas so shadows go black and only the geometry is left.', 'shadows',
      { els: [{ t: 'hardlight' }, { t: 'person', x: 214, y: 150, h: 50, f: -1, coat: '#c23b30' }], ov: 'diagonals' }],
    ['Wheels: bikes, carts, scooters, filling the frame', 'Get close and low so a wheel fills the frame, and let a second one sit soft in the background.', 'cu',
      { els: [{ t: 'bg', c: '#4a4c52' }, { t: 'glow', x: 240, y: 40, r: 160, c: '#e8e2d2', o: .4 }, { t: 'wheel', x: 232, y: 74, r: 70, blur: 3.5 }, { t: 'wheel', x: 112, y: 112, r: 92 }], ov: 'thirds' }],
  ],
  nature: [
    ['A single leaf filling the frame', 'Hold a leaf up against the sun so the veins glow, and fill the frame edge to edge.', 'xcu', { els: [{ t: 'leafmacro' }] }],
    ['A big sky with the horizon on the bottom third', 'When the clouds are dramatic, drop the horizon to the lower line and give the sky two thirds of the frame.', 'horizon',
      { els: [{ t: 'sky', pal: 'day', top: '#24507e', mid: '#7fa3c4' }, { t: 'clouds', list: [[70, 70, 150], [220, 46, 130], [170, 112, 110], [40, 120, 70]] }, { t: 'hills', y: 132, amp: 3, c: '#6f8796', forest: true }, { t: 'ground', y: 136, c: '#6b8a43' }], opts: DAY, ov: 'thirds' }],
    ['A path leading into trees', 'Stand in the middle of the path, crouch a little, and let it run from the bottom edge into the woods.', 'leading',
      { els: [{ t: 'forest' }], opts: DAY, ov: { t: 'lines', pts: [[110, 200, 150, 104], [210, 200, 156, 104]] } }],
    ['Bark, moss or stone up close', 'Use side light, fill the frame, and look for one small contrasting detail to sit on a third.', 'pattern', { els: [{ t: 'bark' }], ov: { t: 'thirds', dots: false } }],
    ['Something small next to something huge, for scale', 'Ask a friend to stand near a big tree or rock, then walk back until they look tiny.', 'scale',
      { els: [{ t: 'sky', pal: 'day' }, { t: 'hills', y: 150, amp: 4, c: '#8a9cab' }, { t: 'ground', y: 166, c: '#8b7a5f' }, { t: 'cliff', y: 168, x1: 170, c: '#9a8670' }, { t: 'person', x: 200, y: 172, h: 15, f: -1, coat: '#e2b43c' }], opts: { pal: 'day', light: 1 }, ov: 'thirds' }],
    ['Moving water as a Live Photo long exposure', 'Brace the phone on a rock, take a Live Photo of a stream, then choose Long Exposure in the Photos app.', 'scurve', { els: [{ t: 'stream' }] }],
    ['Backlit grass or flowers at golden hour', 'Get low with the sun behind the plants. Shade the lens with your hand to keep the colors rich.', 'golden',
      { els: [{ t: 'sky', top: '#5b4a6a', mid: '#e0a070', low: '#ffd79a' }, { t: 'sun', x: 200, y: 128, r: 13 }, { t: 'hills', y: 140, amp: 3, c: '#7a5a52' }, { t: 'ground', y: 146, c: '#3a2a18', rows: false }, { t: 'grass', x0: -10, x1: 310, y: 205, h: 80, c: '#3a2a16', lit: '#ffd27a', step: 3 }], ov: 'thirds' }],
    ['Only clouds, no ground at all', 'Point the camera up and look for one cloud with a clear shape. Place it on a third with blue around it.', 'negative',
      { els: [{ t: 'sky', pal: 'day', top: '#24507e', mid: '#5a8cc0', low: '#9cc0de' }, { t: 'clouds', list: [[100, 78, 170], [262, 170, 60]] }], opts: DAY, ov: 'thirds' }],
    ['A tree silhouetted against the sunset', 'Find a tree with a clear outline. Expose for the sky by dragging the brightness down until the tree goes black.', 'silhouette',
      { els: [SUNSET, { t: 'sun', x: 96, y: 150, r: 14 }, { t: 'ground', y: 160, c: '#0e0f13', rows: false }, { t: 'tree', x: 200, y: 161, h: 112, c: '#0e0f13', shadow: false }], ov: 'thirds' }],
    ['Three of something', 'Find three stones, flowers or trees and arrange your position so they form a triangle in the frame.', 'triangle',
      { els: [{ t: 'sky', pal: 'day' }, { t: 'hills', y: 120, amp: 5, c: '#7d96a8', forest: true }, { t: 'ground', y: 128, c: '#5d7a45' }, { t: 'tree', x: 196, y: 132, h: 48, k: 'pine' }, { t: 'tree', x: 92, y: 150, h: 66, k: 'pine' }, { t: 'tree', x: 156, y: 182, h: 90, k: 'pine' }], opts: DAY, ov: { t: 'tri', pts: [[196, 112], [92, 124], [156, 148]] } }],
  ],
  night: [
    ['Car light trails with Live Photo long exposure', 'Brace the phone on a railing above a busy road, take a Live Photo and set it to Long Exposure afterwards.', 'leading',
      { els: [NIGHT_SKY, { t: 'skyline', y: 100, seed: 2, s: .8, lit: .3, c: '#10131c' }, { t: 'ground', y: 99, c: '#0d0f14', rows: false }, { t: 'trails' }], ov: { t: 'lines', pts: [[0, 200, 176, 98]] } }],
    ['A single streetlight with a figure in its pool of light', 'Frame the pool of light on a third and wait for someone to walk through it.', 'negative',
      { els: [NIGHT_SKY, { t: 'ground', y: 150, c: '#14161c', rows: false }, { t: 'streetlamp', x: 76, y: 172, h: 124 }, { t: 'person', x: 104, y: 172, h: 40, f: 1, coat: '#6b5f52', shadow: false }], ov: 'thirds' }],
    ['Lit windows seen from outside', 'From across the street, frame a block of windows and look for one with a person or a warm lamp.', 'pattern', { els: [{ t: 'windowgrid', odd: [2, 2], more: true, c: '#252a36' }], ov: { t: 'target', x: 109, y: 101 } }],
    ['The moon with something in the foreground', 'Use your longest lens from far away, so the moon looks big next to a rooftop or tree.', 'scale',
      { els: [NIGHT_SKY, { t: 'moon', x: 196, y: 82, r: 38 }, { t: 'skyline', y: 214, seed: 6, s: 1.6, lit: .12, c: '#0a0c13' }, { t: 'tree', x: 70, y: 214, h: 120, c: '#07080c', shadow: false }], ov: 'thirds' }],
    ['The skyline at blue hour, 20 minutes after sunset', 'Rest the phone on a wall, keep the horizon level, and shoot while the sky is still blue, not black.', 'horizon',
      { els: [{ t: 'reflect', y: 140, c: '#1b2846', els: [BLUE_HOUR, { t: 'skyline', y: 140, seed: 12, lit: .35, c: '#151b2c' }] }], ov: 'thirds' }],
    ['City lights reflected on wet pavement', 'After rain, get low so the pavement fills the bottom half with reflected color.', 'puddle',
      { els: [NIGHT_SKY, { t: 'skyline', y: 110, seed: 8, s: 1.1, lit: .35, c: '#121522' }, { t: 'neon', x: 230, y: 92, txt: 'BAR', s: 16, c: '#4fd6ff' }, { t: 'wetstreet', y: 110 }, { t: 'person', x: 96, y: 150, h: 60, f: 1, c: '#0c0d12', shadow: false }], ov: { t: 'hline', y: 110 } }],
    ['Shadows cast by a single bulb', 'Find one bare light and photograph the long shadows of railings or plants it throws.', 'shadows', { els: [{ t: 'bulb', x: 150, y: 44 }] }],
    ['Neon color on a face', 'Stand a friend a step from a neon sign so its color falls across one side of their face.', 'side',
      { els: [{ t: 'wall', c2: '#1b1722', floor: '#0e0c12' }, { t: 'figure', light: 'right', shirt: '#22242c', hair: '#120c0a', wallShadow: false }, { t: 'colorwash' }], opts: { vb: [40, 6, 120, 80] }, ov: { t: 'thirds', dots: false } }],
    ['A long, empty road under lights', 'Stand in a safe spot in line with the road and let the streetlights lead to the vanishing point.', 'leading',
      { els: [NIGHT_SKY, { t: 'ground', y: 100, c: '#101218', rows: false }, { t: 'road', vx: 150, vy: 100, wd: 170, c: '#1c1e24' }, { t: 'streetlamp', x: 252, y: 196, h: 150 }, { t: 'streetlamp', x: 200, y: 140, h: 70 }, { t: 'streetlamp', x: 176, y: 118, h: 36 }, { t: 'streetlamp', x: 164, y: 108, h: 18, pool: false }], ov: { t: 'lines', pts: [[0, 200, 150, 100], [300, 200, 150, 100]] } }],
  ],
  people: [
    ['A portrait using only window light', 'Turn off the room lights, sit them a step from a window and turn their face toward the light.', 'window',
      { els: [{ t: 'room', win: 'left', c: '#7c736a' }, { t: 'figure', x: 190, y: 330, s: 1.05, light: 'left', shirt: '#3d4a5c' }], opts: { light: -1 }, ov: { t: 'thirds', dots: false } }],
    ['Hands doing something they’re good at', 'Ask them to work as usual: cooking, knitting, playing. Get close and focus on the hands only.', 'cu',
      { els: [{ t: 'bg', c: '#2a211b' }, { t: 'glow', x: 60, y: 30, r: 200, c: '#ffe2b0', o: .35 }, { t: 'table', y: 150, c: '#5a3d28' }, { t: 'hands' }], opts: { light: -1 } }],
    ['Someone laughing; keep shooting after the pose', 'Say “got it,” then keep shooting for ten more seconds. The real smile comes after.', 'mcu',
      { els: [{ t: 'wall', c2: '#6d7f8c' }, { t: 'figure', expr: 'laugh', shirt: '#c9873a' }], opts: { vb: [36, 6, 128, 85] }, ov: { t: 'thirds', dots: false } }],
    ['A backlit silhouette against a bright sky', 'Get lower than them so they’re fully against the sky, and ask for a clear side-on pose.', 'silhouette',
      { els: [SUNSET, { t: 'sun', x: 120, y: 150, r: 16 }, { t: 'hills', y: 156, amp: 6, c: '#0e0f13' }, { t: 'person', x: 196, y: 150, h: 84, pose: 'jump', c: '#0e0f13' }], ov: 'thirds' }],
    ['A portrait from a low angle that makes them look powerful', 'Kneel and shoot slightly upward, keeping the sky or a plain ceiling behind them.', 'low',
      { els: [{ t: 'sky', pal: 'day', top: '#3d6797' }, { t: 'towers' }, { t: 'figure', x: 150, y: 330, s: 1.1, shirt: '#7a3b33', light: 'left', wallShadow: false }], opts: DAY, ov: { t: 'thirds', dots: false } }],
    ['Over the shoulder of someone looking at a view', 'Stand behind them, place their shoulder in a lower corner and the view on the opposite third.', 'leadroom',
      { els: [SUNSET, { t: 'sun', x: 214, y: 116, r: 10 }, { t: 'mountains', y: 200, pts: [[-10, 110], [80, 86], [160, 108], [240, 80], [310, 104]], c: '#5d5675' }, { t: 'sea', y: 124, gx: 214 }, { t: 'shoulder' }], ov: 'thirds' }],
    ['Eyes only, nothing else', 'Get very close and crop from the forehead to the nose, with soft window light from the side.', 'xcu',
      { els: [{ t: 'wall' }, { t: 'figure', light: 'left' }], opts: { vb: [87, 37.5, 26, 17.3] } }],
    ['A friend in their favorite place, wide enough to show it', 'Step back so the place tells their story, and keep them on a third, not in the middle.', 'ws',
      { els: [{ t: 'sky', pal: 'day' }, { t: 'clouds', list: [[80, 50, 100]] }, { t: 'sea', y: 112, gx: 90 }, { t: 'ground', y: 150, c: '#d9c49a', rows: false }, { t: 'person', x: 200, y: 168, h: 54, pose: 'stand', f: -1, coat: '#e2b43c' }], opts: DAY, ov: 'thirds' }],
    ['Someone waiting, caught candidly', 'At a bus stop or café, frame the scene and wait for the moment they look away into the distance.', 'leadroom',
      { els: [{ t: 'sky', pal: 'day' }, { t: 'skyline', y: 150, seed: 4, lit: 0, c: '#8796aa' }, { t: 'pavement', y: 150, c: '#a9a39a' }, { t: 'busstop', x: 110, y: 178 }, { t: 'person', x: 80, y: 178, h: 62, pose: 'sit', f: 1, coat: '#8a5a3a' }], opts: DAY, ov: 'thirds' }],
    ['Two people framed by a doorway', 'Ask them to stand just inside an open door and shoot from outside, using the frame around them.', 'frame',
      { els: [{ t: 'stonewall', y: 200, c: '#4e4842' }, { t: 'rect', x: 96, y: 36, w: 108, h: 170, c: '#f2c98a' }, { t: 'glow', x: 150, y: 120, r: 120, c: '#ffd08a', o: .35 }, { t: 'person', x: 132, y: 200, h: 124, pose: 'stand', c: '#22170f', shadow: false }, { t: 'person', x: 172, y: 200, h: 114, pose: 'stand', f: -1, c: '#22170f', shadow: false }], ov: { t: 'box', x: 96, y: 36, w: 108, h: 164 } }],
  ],
};
const PLACES = [
  { id: 'home', name: 'Home' }, { id: 'walk', name: 'On a walk' }, { id: 'city', name: 'City' },
  { id: 'nature', name: 'Nature' }, { id: 'night', name: 'Night' }, { id: 'people', name: 'People' },
];
const TWISTS = [
  'Shoot from knee height or lower', 'Only one color allowed in the frame', 'Make it black and white', 'Include a reflection',
  'Shoot through something: glass, leaves, a fence', 'Fill the frame edge to edge', 'Include a strong shadow',
  'Use the 0.5× lens and get very close', 'Use your longest lens from far away', 'Leave 80% of the frame empty',
  'Keep the horizon perfectly level', 'Shoot it at golden hour', 'Put the light behind your subject', 'Crop it square',
  'Vertical frame only', 'Include a person for scale', 'Get three times closer than feels normal',
  'Turn around and shoot what’s behind you', 'Shoot it straight down from above', 'Take ten frames and keep one',
];
