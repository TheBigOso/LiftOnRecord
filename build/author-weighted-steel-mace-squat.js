// Weighted Steel Mace Squat: a
// 100 cm steel mace held upright in front of the chest, hands stacked on the handle (right above left, thumbs up), the
// ball overhead in front of the face. Feet about shoulder width, toes out 15 degrees; squat to thighs about parallel
// keeping the mace vertical and close, then stand. Both feet planted. Bilateral (hand order swaps between sets). Built on
// the squat family (squat.js); each pose solves both arms onto two grip points 11 cm apart on a vertical line fixed
// in front of the chest. Mace drawn by src/gear/b7-33-heavy.js (mace).
const L = require('./lib');
const { V, r1 } = L;
const F = require('./families/squat');
const H = require('./families/b7-33');

const m = H.meta({
  id: 'weighted-steel-mace-squat', name: 'Weighted Steel Mace Squat', url: '',
  aliases: ['Steel mace squat', 'Mace front squat', 'Mace upright squat'],
  bodyPart: 'Thighs (quadriceps)', secondary: ['Hips (glutes)', 'Core', 'Forearms (grip)'], equipment: ['Steel mace'], difficulty: 'Intermediate',
  mechanics: 'Compound (hip, knee and ankle)', plane: 'Sagittal', laterality: 'Bilateral, symmetric', side: 'bilateral',
  load: 'Choose a mace you can hold upright and steady for the whole set; the load is user-chosen.',
  muscles: { target: ['quads*', 'glute_max*'], synergist: ['adductors*', 'hamstrings*', 'calves*'], stabilizer: ['core', 'spinal_extensors*', 'forearm_flexors*', 'ant_deltoid*', 'biceps*'] },
  notes: { quads: 'Main knee extensors through the squat; a load held in front keeps the trunk more upright (Gullett 2009, front vs back squat).', glute_max: 'Extends the hips out of the bottom.',
    forearm_flexors: 'Grip the handle and keep the long lever vertical.', core: 'Resists the forward pull of the mace held in front.', ant_deltoid: 'Hold the mace in front of the chest.' },
  breathing: ['Inhale and brace on the way down, exhale on the way up.', 'About 2 s down, 0.3 s pause, 1.2 s up'],
  rx: ['2-3', '8-12', 'Controlled: 2 s down, 1 s up', '2-3 times a week', 'Heavier mace, or hold the hands lower on the handle (longer lever)'],
  phases: [['setup', 'Mace upright at the chest', 0, 0.8, 'natural', 0.2, 'Feet about shoulder width, mace upright in front of the chest, hands stacked, ball up.'],
    ['lower', 'Squat down', 0.8, 2.8, 'inhale', 0.6, 'Sit down between the heels, keeping the mace vertical and close.'],
    ['bottom', 'Pause', 2.8, 3.1, 'natural', 0.7, 'Thighs about parallel, chest tall, mace still vertical.'],
    ['rise', 'Stand up', 3.1, 4.3, 'exhale', 0.7, 'Drive through the whole foot and stand tall.'],
    ['reset', 'Reset', 4.3, 5.5, 'natural', 0.2, 'Stand tall, mace steady.']],
  mistakes: [['Mace tipping forward', 'Keep the ball stacked over the hands and the hands close to the chest.'], ['Trunk folding forward', 'Brace and keep the chest tall.'],
    ['Heels lifting', 'Keep the weight over the mid-foot.'], ['Knees caving inward', 'Push the knees out over the toes.']],
  kin: [['Stance width', 'About shoulder width, toes out 10-30 degrees (Lorenzetti 2018)', ['lorenzetti2018']], ['Knee flexion', 'Thighs about parallel (Straub 2024)', ['straub2024']],
    ['Hip flexion', 'Matches the trunk lean (Straub 2024)', ['straub2024']], ['Mace', 'Vertical in front of the chest, hands stacked (common coaching)', []], ['Trunk inclination', 'More upright with the load in front (Gullett 2009)', ['frontsquat2009']], ['Tempo', '2 s down, 1 s up (clinical opinion)', []]],
  sources: ['straub2024', 'lorenzetti2018', 'frontsquat2009'],
  safety: { cautions: ['Keep the ball clear of the face; stop if the mace starts to tip.'], modify: ['Grip fatigue: use a lighter mace or set it down between sets.'], regressions: ['Bodyweight squat.', 'Goblet squat.'], progressions: ['Heavier mace.', 'Mace held overhead.'] },
  camera: 'threeQuarter', cameraOver: { threeQuarter: { yaw: 50, pitch: 10, label: '3/4' } },
  guides: [{ id: 'kneeAngle', kind: 'jointAngle', joint: 'knee_r', normBand: [95, 115], label: 'Thighs about parallel' }],
  planted: ['leg_r', 'leg_l'], still: ['ankle_r', 'ankle_l', 'toe_r', 'toe_l'], measure: 'kneeFlexion',
});
const STANCE = 18.5, GAP = 11, FW = +(process.env.FW ?? 33), UP = +(process.env.UP ?? -16);
let gR = null, gL = null, worst = 0;
function maceArms(p0) {
  const p = JSON.parse(JSON.stringify(p0)); p.ch.sc_r = { protract: 10, elevate: 4 }; p.ch.sc_l = { protract: 10, elevate: 4 };
  const W = L.fk(p), T = H.trunkFrame(W), c = H.at(T, FW, UP, 0), up = [0, 1, 0];
  let q = H.armTo(p, 'r', V.add(c, V.scale(up, GAP / 2)), { thumb: up, palm: V.scale(T.right, -1), elbow: H.at(T, 16, -30, 18), wElbow: 0.3, guesses: gR ? [gR] : undefined });
  worst = Math.max(worst, q.__err); gR = H.guessOf(q, 'r');
  q = H.armTo(q, 'l', V.sub(c, V.scale(up, GAP / 2)), { thumb: up, palm: T.right, elbow: H.at(T, 16, -32, -18), wElbow: 0.3, guesses: gL ? [gL] : undefined });
  worst = Math.max(worst, q.__err); gL = H.guessOf(q, 'l');
  delete q.__err; return q;
}
const { ex: ex0, report: r, contacts, poses } = F.author({
  stance: STANCE, toe: 15, kneeTop: 3, kneeBottom: 105, pitchBottom: -28, backBottom: -16, kneeOut: 1,
  spine: { l5: -1, t12: -1, t6: 1 }, armsFn: maceArms, lead: 1.5, settle: 0.3,
  depths: { stand: 0, l25: 0.25, l50: 0.5, l75: 0.75, bottom: 1, rise50: 0.5 },
  keyframes: [{ t: 0, pose: 'stand' }, { t: 0.8, pose: 'stand' }, { t: 1.3, pose: 'l25' }, { t: 1.8, pose: 'l50' }, { t: 2.3, pose: 'l75' }, { t: 2.8, pose: 'bottom' },
    { t: 2.95, pose: 'bottomSettle' }, { t: 3.1, pose: 'bottom' }, { t: 3.7, pose: 'rise50' }, { t: 4.3, pose: 'stand' }, { t: 5.5, pose: 'stand' }],
}, m);
const ex = H.assemble(m, { contacts, poses, keyframes: ex0.keyframes, props: [H.maceProp()] });
const pr = H.itemProbe((W) => H.maceGeom(W), /^(hand|thumb|forearm)_/);
let tilt = 0; const probe = (W, pose, t) => { pr.fn(W, pose, t); const f = H.itemFrame(W, true); tilt = Math.max(tilt, L.V.angle(f.x, [0, 1, 0])); };
H.kin(ex, {
  'Stance width': [`${2 * STANCE} cm between ankle centres, toes out 15°`, 'Unchanged'],
  'Knee flexion': [H.deg(F.kneeOf(r.Wt, 'r')), `${H.deg(r.knee[1])} at the bottom`],
  'Hip flexion': [H.deg(r.hipTop), `${H.deg(r.hipBottom)} (joint channel)`],
  Mace: [`100 cm mace, hands ${GAP} cm apart on the handle, ball about 78 cm above the hands`, 'Stays vertical (within 2°) and clear of the body'],
  'Trunk inclination': [H.deg(r.trunkTop), `${H.deg(r.trunkBottom)} forward`],
  Tempo: ['Stand 0.8 s', '2.0 s down, 0.3 s pause, 1.2 s up, 1.2 s reset'],
});
H.finish(ex, m, { pad: 5, probe });
console.log('  mace', JSON.stringify(pr.summary()), 'tilt', r1(tilt), 'worst grip', worst);
const f = pr.fails(); if (worst > 1) f.push(`hands off the handle ${worst}`); if (tilt > 3) f.push(`mace tilts ${tilt}`); if (f.length) { console.error('FAIL', f.join(' | ')); process.exitCode = 1; }
