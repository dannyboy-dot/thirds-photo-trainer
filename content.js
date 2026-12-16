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

const SECTIONS = [
  { id: 'comp', title: 'Composition', blurb: 'Where things go in the frame.', items: COMPOSITION, grid: true },
  { id: 'sizes', title: 'Shot sizes', blurb: 'How much of the subject you show.', items: SIZES },
  { id: 'angles', title: 'Camera angles', blurb: 'Where you hold the camera.', items: ANGLES },
  { id: 'light', title: 'Light', blurb: 'Where the light comes from.', items: LIGHT },
  { id: 'iphone', title: 'iPhone camera', blurb: 'Settings and habits that help.', items: IPHONE },
];

const IDEAS = {
  home: [
    'A portrait of someone reading by window light',
    'Steam rising from a hot drink, lit from behind',
    'Your keys, shot like a product ad',
    'Shadows of a plant falling on a wall',
    'Water drops on a glass or the sink',
    'A self-portrait in a mirror, not straight on',
    'Close-up textures: wood grain, a knit sweater, a towel',
    'Shoes by the door that tell where they’ve been',
    'Light through a glass of water making patterns',
    'Your breakfast, straight down from above',
  ],
  walk: [
    'A puddle reflection, with the camera almost touching the ground',
    'A door or gate in a color you love',
    'Something growing through a crack',
    'Long shadows when the sun is low',
    'An empty bench and who might sit there',
    'A tree from directly underneath, looking straight up',
    'Five things that are the same color',
    'A fence or railing as a leading line',
    'Laundry, flags or anything moving in the wind',
    'A sign that frames something behind it',
  ],
  city: [
    'Someone small against a huge wall',
    'Stairs, from the very top or bottom',
    'A grid of windows with one lit or open',
    'Shop window reflections layering inside and out',
    'A crosswalk seen from above',
    'Lit signs at blue hour',
    'Symmetry in a station, tunnel or underpass',
    'A person framed by a doorway',
    'Hard light and deep shadow: shoot shapes, not things',
    'Wheels: bikes, carts, scooters, filling the frame',
  ],
  nature: [
    'A single leaf filling the frame',
    'A big sky with the horizon on the bottom third',
    'A path leading into trees',
    'Bark, moss or stone up close',
    'Something small next to something huge, for scale',
    'Moving water as a Live Photo long exposure',
    'Backlit grass or flowers at golden hour',
    'Only clouds, no ground at all',
    'A tree silhouetted against the sunset',
    'Three of something',
  ],
  night: [
    'Car light trails with Live Photo long exposure',
    'A single streetlight with a figure in its pool of light',
    'Lit windows seen from outside',
    'The moon with something in the foreground',
    'The skyline at blue hour, 20 minutes after sunset',
    'City lights reflected on wet pavement',
    'Shadows cast by a single bulb',
    'Neon color on a face',
    'A long, empty road under lights',
  ],
  people: [
    'A portrait using only window light',
    'Hands doing something they’re good at',
    'Someone laughing; keep shooting after the pose',
    'A backlit silhouette against a bright sky',
    'A portrait from a low angle that makes them look powerful',
    'Over the shoulder of someone looking at a view',
    'Eyes only, nothing else',
    'A friend in their favorite place, wide enough to show it',
    'Someone waiting, caught candidly',
    'Two people framed by a doorway',
  ],
};
const PLACES = [
  { id: 'any', name: 'Anywhere' }, { id: 'home', name: 'Home' }, { id: 'walk', name: 'On a walk' }, { id: 'city', name: 'City' },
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
