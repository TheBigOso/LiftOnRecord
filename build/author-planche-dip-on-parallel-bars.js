// Planche Dip on Parallel Bars:
// a dip from a straight-body planche lean on parallel bars (dip station, bars 52 cm apart). The body is held in
// one straight line tilted far forward (about 70 degrees from vertical), shoulders well in front of the hands, legs
// straight back and together, toes pointed. Keeping the body line, bend the elbows back and lower the shoulders toward
// the bars, then press back to straight arms. The whole body is held off the floor by the arms and a braced core.
// Bilateral. Built by families/b7-22-dipsx (g3-benches.dips with the shoulders forward of the hands at the top).
const F = require('./families/b7-22');
const { DIP } = require('./families/b7-22-dips');
const X = require('./families/b7-22-dipsx');

const meta = F.meta({
  id: 'planche-dip-on-parallel-bars', name: 'Planche Dip on Parallel Bars', url: '',
  aliases: ['Planche lean dip', 'Straight-body planche dip', 'Parallel bar planche push'], bodyPart: 'Waist (core) and upper arms', secondary: ['Front shoulders', 'Triceps', 'Chest'],
  equipment: ['Dip station (parallel bars)', 'Body weight'], difficulty: 'Advanced', mechanics: 'Compound (elbow extension with a long-lever planche hold)', plane: 'Sagittal', side: 'bilateral', cam: 'side',
  muscles: { target: ['core', ...F.both('ant_deltoid', 'triceps')], synergist: F.both('pec', 'serratus', 'biceps', 'glute_max'), stabilizer: F.both('obliques', 'forearm_flexors', 'lats', 'spinal_extensors', 'quads'), lengthened: [] },
  notes: F.notes2({ core: 'Holds the straight body line against the long lever (clinical opinion).', ant_deltoid: 'Holds the shoulders forward of the hands (clinical opinion).', triceps: 'Bends and straightens the elbows (McKenzie 2022).', pec: 'Helps press the body up (McKenzie 2022).', serratus: 'Protracts and holds the shoulder blades (clinical opinion).', biceps: 'Steadies the straight-arm planche lean (clinical opinion).', glute_max: 'Keeps the hips extended in the line (clinical opinion).', obliques: 'Keep the body from twisting (clinical opinion).', forearm_flexors: 'Grip the bars (clinical opinion).', lats: 'Keep the shoulders depressed (clinical opinion).', spinal_extensors: 'Stop the hips from piking (clinical opinion).', quads: 'Keep the knees straight (clinical opinion).' }),
  breathing: { pattern: 'Brace, breathe in on the way down, breathe out as you press.', cadence: 'About 2 s down, 1.5 s up' },
  rx: { sets: '3-5', reps: '3-6', tempo: '2-1-2-0', rest: '2-3 min', load: 'Bodyweight', progression: 'Lean further forward, then a straddle planche' },
  phases: DIP.phases('Keep the body straight and lower the shoulders toward the bars.', 'Elbows bent back, body still in one line.', 'Press back to straight arms without piking.', 'Planche lean: shoulders in front of the hands, body straight, feet off the floor.'),
  mistakes: [['Piking at the hips', 'Squeeze the glutes and keep one straight line from shoulders to feet.'], ['Shoulders drifting back over the hands', 'Keep leaning forward through the whole rep.'], ['Elbows flaring', 'Elbows go straight back along the body.'], ['Sagging low back', 'Brace and tuck the ribs down.']],
  kin: [['Elbow flexion', 'Straight to about 90 degrees at the bottom (clinical opinion)', ['mckenzie2022']], ['Trunk lean', 'Body tilted about 65-80 degrees forward of vertical, straight line (clinical opinion)', []], ['Upper arm angle to the floor', 'Upper arms move from vertical toward horizontal (clinical opinion)', []], ['Body travel', 'Shoulders lower toward the bars (clinical opinion)', []]],
  safety: { cautions: ['Very demanding on the wrists, elbows and shoulders: build up with planche leans and tuck planche work (clinical opinion).', 'Stop at any sharp shoulder or elbow pain.'], modify: ['Less forward lean, knees tucked.'], regressions: ['Tuck planche dip.', 'Planche lean on the floor.', 'Chest dip.'], progressions: ['Straddle planche push-up.'] },
  act: F.act2({ core: [0.5, 0.75], ant_deltoid: [0.45, 0.85], triceps: [0.2, 0.8], pec: [0.2, 0.6], serratus: [0.35, 0.55], biceps: [0.15, 0.25], glute_max: [0.3, 0.4], obliques: [0.25, 0.4], forearm_flexors: [0.4, 0.55], lats: [0.15, 0.25], spinal_extensors: [0.2, 0.3], quads: [0.2, 0.25] }),
  cite: ['mckenzie2022'],
  guides: [{ id: 'path', kind: 'path', joint: 'neck_c7', from: 0.6, to: 2.6, label: 'Shoulders lower' }],
  checks: { plantedContacts: ['arm_r', 'arm_l'] },
});
X.dipsX(meta, { barH: 125, lean0: 66, lean1: 74, dx0: 18, dx1: 30, hip: 0, knee: 2, ankle: -38, par: 2, protract: 8, leanNote: 'straight body line' });
