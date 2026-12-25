// Machine Vertical Leg Press:
// lying on the back on a nearly flat back pad (80 degrees back from vertical) under a
// plate-loaded lever machine whose footplate travels nearly straight up (82 degrees to the floor) on a long lever arm.
// Hands on the side handles. Both feet hip width on the plate press from knees at about 90 degrees to nearly straight
// overhead, and the plate is lowered back under control; the plate follows the balls of the feet on its arc. Bilateral.
// Family gear-g3lower.js legPress (prop kind 'sled', type leg_press in lever mode); meta from build/families/b7-03.js.
const B7 = require('./families/b7-03');
const ID = 'lever-vertical-leg-press';
B7.meta({
  id: ID, name: 'Machine Vertical Leg Press', url: B7.gv(ID, 19267), aliases: ['Vertical leg press', 'Lying vertical leg press machine', 'Plate-loaded vertical leg press'],
  bodyPart: 'Thighs', secondary: ['Hips (glutes)', 'Calves'], equipment: ['Lever (plate-loaded vertical leg press)'], difficulty: 'Intermediate',
  mechanics: 'Compound (hip and knee extension, lying)', laterality: 'Bilateral, symmetric',
  muscles: { target: ['quads*'], synergist: ['glute_max*', 'adductors*', 'hamstrings*'], stabilizer: ['calves*', 'core'], lengthened: ['glute_max*'] },
  notes: { quads: 'Extend the knees to drive the plate up.', glute_max: 'Extend the hips from deep flexion at the bottom.', adductors: 'Adductor magnus helps extend the hips.', hamstrings: 'Help extend the hips; they work little at the knee.', calves: 'Keep the feet flat on the plate.', core: 'Keeps the pelvis and low back on the pad.' },
  breathing: ['Breathe in as the plate comes down, out as you press it up.', 'About 2 s down, 1.2 s up'],
  rx: ['3-4', '8-12', '2 s down, brief pause, 1-1.5 s up', '1-2 times a week', 'Add plates; then slower lowering'],
  phases: [['setup', 'Legs nearly straight', 0, 0.8, 'inhale', 0.3, 'Lie back on the pad, feet hip width on the plate, hands on the handles, release the safety stops.'],
    ['lower', 'Plate down', 0.8, 2.8, 'hold', 0.7, 'Bend the knees and let the plate come down toward the chest under control.'],
    ['bottom', 'Bottom: knee about 90°', 2.8, 3.1, 'hold', 0.9, 'Stop with the knees about 90 degrees and the hips still on the pad.'],
    ['rise', 'Press up', 3.1, 4.3, 'exhale', 1, 'Press through the whole foot until the legs are nearly straight.'],
    ['reset', 'Reset', 4.3, 5, 'natural', 0.3, 'Keep a soft knee at the top; reset the breath.']],
  mistakes: [['Hips rolling off the pad at the bottom', 'Stop lowering before the low back lifts.'], ['Locking the knees hard at the top', 'Keep a slight bend.'], ['Heels lifting off the plate', 'Press through the whole foot.'], ['Knees caving in', 'Keep the knees in line with the toes.']],
  kin: [['Knee flexion', 'From nearly straight to about 90 degrees; knee forces rise with knee flexion in the leg press (Escamilla 1998)', ['escamilla1998']],
    ['Hip flexion', 'Hips flex deeply at the bottom while the pelvis stays on the pad (common coaching)'], ['Ankle', 'Heel stays on the plate; the ankle bends with the knee (common coaching)'],
    ['Seat and back', 'Hips and back stay on the pads through the rep (machine design)'], ['Plate travel', 'Fixed by the lever: the plate moves nearly straight up and down on a long arc'],
    ['Foot position', 'Middle of the plate, about hip width (common coaching)'], ['Tempo', 'Controlled, about 2 s down and 1-1.5 s up (clinical opinion)']],
  sources: ['escamilla1998'],
  safety: { cautions: ['Always set the safety stops before loading the plate.', 'Knee pain: shorten the range.', 'Low back pain: keep the hips on the pad and stop higher.'], modify: ['Shorter range.', 'Lighter load.'], regressions: ['Lever seated leg press.', 'Bodyweight squat.'], progressions: ['Single-leg vertical leg press.', 'Slower lowering.'] },
  camera: 'side', measure: 'kneeFlexion',
});
const G = require('./families/gear-g3lower');
G.legPressAuthor(ID, { mode: 'lever', seat: { x: -10, y: 30, d: 40, w: 46, t: 8 }, back: { x: -28, y: 32, h: 72, w: 44, t: 9, angle: +(process.env.BA ?? 78) }, dirDeg: +(process.env.DIR ?? 80), plateTilt: +(process.env.PT ?? 15), h: 0, radius: 110, stance: 13, toe: 8, kTop: 10, kBot: 90, thighRise: +(process.env.TR ?? 25), edit: (ex) => { ex.checks.measure = { name: 'kneeFlexion', min: 82, max: 100 }; } });
