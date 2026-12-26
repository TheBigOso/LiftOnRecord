// Suspender Self Assisted Triceps Dip and Suspender Self Assisted Chest Dip; pages
// not readable here, movement from the names and standard coaching. Two suspension straps hang from a pull-up bar; the
// athlete stands between them with a handle in each hand beside the hips (neutral grip, arms straight) and the feet flat
// on the floor, so the legs can help. Triceps version: trunk upright, feet in front with the knees bent; lower by bending
// the elbows straight back, close to the body, until about 90 degrees, then press up. Chest version: trunk leaning
// forward about 30 degrees, feet flat about under the hands; the shoulders travel forward and down as the elbows bend, then
// press back. Hands and feet are planted; each key solves the root for a shoulder height, shoulder x and trunk lean
// (b8-48 strapDip). Bilateral. author-suspender-self-assisted-chest-dip.js reuses this file.
const L = require('./lib');
const { r1 } = L;
const H = require('./families/hips');
const F = require('./families/b7-22');
const { DIP } = require('./families/b7-22-dips');
const P = require('./families/b8-48');
const ID = process.env.B848_ID || 'suspender-self-assisted-triceps-dip';
const CHEST = ID === 'suspender-self-assisted-chest-dip';
const ENV = (k, d) => +(process.env[k] ?? d);

const common = {
  id: ID, equipment: ['Suspension trainer (straps with handles)', 'Pull-up bar (anchor)'], difficulty: 'Beginner', plane: 'Sagittal', side: 'bilateral', cam: 'threeQuarter',
  breathing: DIP.breathing, rx: { sets: '3', reps: '10-15', tempo: '2-1-1-0', rest: '60-90 s', load: 'Bodyweight, legs assisting', progression: 'Less help from the legs, then bar or ring dips' },
  checks: { plantedContacts: ['arm_r', 'arm_l', 'leg_r', 'leg_l'], stillJoints: ['ankle_r', 'ankle_l'] },
  kin: [['Elbow flexion', 'Straight to about 90 degrees at the bottom (McKenzie 2022)', ['mckenzie2022']], ['Trunk lean', CHEST ? 'About 25-35 degrees forward for chest emphasis (clinical opinion)' : 'Upright trunk for triceps emphasis (clinical opinion)', []], ['Leg assistance', 'Feet stay flat; the legs take part of the body weight (standard technique)', []], ['Body travel', 'Body lowers 20-30 cm (clinical opinion)', []]],
  cite: ['mckenzie2022'],
  guides: [{ id: 'path', kind: 'path', joint: 'neck_c7', from: 0.6, to: 2.6, label: 'Body lowers' }],
};
const spec = CHEST ? {
  name: 'Suspender Self Assisted Chest Dip', url: '',
  aliases: ['Suspension assisted chest dip', 'TRX assisted chest dip', 'Suspension leaning dip'], bodyPart: 'Chest (lower pecs)', secondary: ['Triceps', 'Front shoulders', 'Core'], mechanics: 'Compound (shoulder flexion from extension, elbow extension)',
  muscles: { target: F.both('pec'), synergist: F.both('triceps', 'ant_deltoid'), stabilizer: [...F.both('serratus', 'lats', 'forearm_flexors', 'quads', 'glute_max'), 'core'], lengthened: F.both('pec', 'ant_deltoid') },
  notes: Object.assign({}, DIP.notes, F.notes2({ quads: 'Take part of the body weight as the knees bend.', glute_max: 'Helps the legs assist.' })),
  act: Object.assign({}, DIP.act, F.act2({ pec: [0.1, 0.65], triceps: [0.12, 0.55], ant_deltoid: [0.1, 0.5], quads: [0.1, 0.3], glute_max: [0.08, 0.2] })),
  phases: DIP.phases('Lean forward and lower, shoulders travelling forward over the hands; legs help.', 'Elbows about 90 degrees, chest forward, handles by the ribs.', 'Press back up to straight arms, using the legs as little as possible.', 'Handles beside the hips, arms straight, trunk leaning forward, feet flat about under the hands.'),
  mistakes: [['Handles drifting wide', 'Keep them close to the body.'], ['Shoulders shrugging', 'Keep the shoulders pulled down.'], ['Pushing only with the legs', 'Let the arms do most of the work.'], ['Dropping too deep', 'Stop at about 90 degrees at the elbows.']],
  safety: { cautions: ['Check the anchor and the straps before each set.', 'Stop at any pinching pain at the front of the shoulder (clinical opinion).'], modify: ['More help from the legs.'], regressions: ['Bench dip with the feet on the floor.'], progressions: ['Feet further back (less leg help).', 'Ring or bar dips.'] },
} : {
  name: 'Suspender Self assisted Triceps Dip', url: '',
  aliases: ['Suspension assisted triceps dip', 'TRX assisted dip', 'Suspension upright dip'], bodyPart: 'Upper arms (triceps)', secondary: ['Chest', 'Front shoulders', 'Core'], mechanics: 'Compound (elbow extension, shoulder flexion from extension)',
  muscles: { target: F.both('triceps'), synergist: F.both('pec', 'ant_deltoid'), stabilizer: [...F.both('serratus', 'lats', 'forearm_flexors', 'quads', 'glute_max'), 'core'], lengthened: F.both('ant_deltoid') },
  notes: Object.assign({}, DIP.notes, F.notes2({ quads: 'Take part of the body weight as the knees bend.', glute_max: 'Helps the legs assist.' })),
  act: Object.assign({}, DIP.act, F.act2({ triceps: [0.12, 0.7], pec: [0.1, 0.4], ant_deltoid: [0.1, 0.45], quads: [0.1, 0.3], glute_max: [0.08, 0.2] })),
  phases: DIP.phases('Bend the elbows straight back and lower; the legs help.', 'Elbows about 90 degrees, close to the body, trunk upright.', 'Press back up to straight arms, using the legs as little as possible.', 'Handles beside the hips, arms straight, trunk upright, feet flat in front.'),
  mistakes: [['Elbows flaring out', 'Bend them straight back.'], ['Leaning forward', 'Stay upright for the triceps.'], ['Pushing only with the legs', 'Let the arms do most of the work.'], ['Shoulders rolling forward', 'Chest up, shoulders down.']],
  safety: { cautions: ['Check the anchor and the straps before each set.', 'Stop at any pinching pain at the front of the shoulder (clinical opinion).'], modify: ['More help from the legs.'], regressions: ['Bench dip with the knees bent.'], progressions: ['Feet further forward (less leg help).', 'Bar dips.'] },
};
const meta = F.meta(Object.assign({}, common, spec));
const res = P.strapDip(meta, CHEST ? {
  WR: [0, ENV('WY', 72), 26], feet: { x: ENV('FX', 0), z: 12 }, lean: [ENV('L0', 24), ENV('L1', 34)], dx: [ENV('DX0', 6), ENV('DX1', 22)], drop: ENV('DROP', 20), barY: 225, out: ENV('OUT', 10),
  base: (p) => { for (const s of ['r', 'l']) { p.ch[`hip_${s}`] = { flex: 30, abd: 3, rot: 0 }; p.ch[`knee_${s}`] = { flex: 30 }; } },
} : {
  WR: [0, ENV('WY', 62), 26], feet: { x: ENV('FX', 42), z: 12 }, lean: [ENV('L0', 2), ENV('L1', 6)], dx: [ENV('DX0', 2), ENV('DX1', -4)], drop: ENV('DROP', 18), barY: 225, out: ENV('OUT', 10),
  base: (p) => { for (const s of ['r', 'l']) { p.ch[`hip_${s}`] = { flex: 60, abd: 3, rot: 0 }; p.ch[`knee_${s}`] = { flex: 60 }; } },
});
const { ex, Wt, Wb, trunkLean } = res;
const fails = res.fails.slice();
const travel = r1(Wt.shoulder_r.p[1] - Wb.shoulder_r.p[1]);
const set = H.setKin(ex);
set('Elbow flexion', 'setup', `≈${P.elbowDeg(Wt)}° (straight, not locked)`); set('Elbow flexion', 'peak', `≈${P.elbowDeg(Wb)}° at the bottom`);
set('Trunk lean', 'setup', `≈${Math.round(trunkLean(Wt))}° forward of vertical`); set('Trunk lean', 'peak', `≈${Math.round(trunkLean(Wb))}° at the bottom`);
set('Leg assistance', 'setup', `Feet flat ${CHEST ? 'under' : 'in front of'} the hands, knees ≈${Math.round(H.kneeOf(Wt, 'r'))}°`); set('Leg assistance', 'peak', `Knees ≈${Math.round(H.kneeOf(Wb, 'r'))}° at the bottom`);
set('Body travel', 'setup', `Shoulders ${Math.round(Wt.shoulder_r.p[1] - res.S.WR[1])} cm above the wrists`); set('Body travel', 'peak', `${travel} cm down`);
require('./families/b7-18').measureFit(ex, 'kneeFlexion', 6);
if (P.elbowDeg(Wb) < 70) fails.push(`elbows only ${P.elbowDeg(Wb)}`);
console.log(`${ID}: wrote ${L.write(ex)} ${JSON.stringify({ elbow: [P.elbowDeg(Wt), P.elbowDeg(Wb)], lean: [r1(trunkLean(Wt)), r1(trunkLean(Wb))], knee: [r1(H.kneeOf(Wt, 'r')), r1(H.kneeOf(Wb, 'r'))], travel, costs: res.costs, clear: res.clear, slide: res.rep.slide, floor: res.rep.floor })}`);
require('./families/b7-18').report(ID, fails);
