// Weighted Plate Overhead Reverse Lunge:
// a 38 cm weight plate held overhead with straight arms, the hands on the rim at 3 and 9 o'clock (plate
// flat-on to the front, just in front of the head). The right foot steps straight back onto its ball, lower until the
// left (front) knee is about 90 degrees and the back knee is just above the floor, drive up through the front heel and
// step back in; the plate stays locked out over the shoulders the whole time. The left foot stays planted. Built on
// lunge.js through build/families/b7-33.js lungeSpecs; both arms are solved onto the rim grip points in the trunk frame
// (constant grip width). Plate drawn by src/gear/b7-33-heavy.js (plateface). Authored right leg stepping.
const L = require('./lib');
const { r1, clone } = L;
const { makeFamily } = require('./families/lunge');
const H = require('./families/b7-33');

const m = H.meta({
  id: 'weighted-plate-overhead-reverse-lunge', name: 'Weighted Plate Overhead Reverse Lunge', url: '',
  aliases: ['Plate overhead reverse lunge', 'Overhead plate rear lunge', 'Overhead reverse lunge with plate'],
  bodyPart: 'Thighs (quadriceps)', secondary: ['Hips (glutes)', 'Shoulders', 'Core'], equipment: ['Weight plate'], difficulty: 'Intermediate',
  mechanics: 'Compound (hip, knee and ankle; isometric overhead hold)', plane: 'Sagittal', laterality: 'Unilateral, alternating', side: 'right',
  load: 'Choose a plate you can hold locked out overhead for the whole set; the load is user-chosen.',
  muscles: { target: ['quads*', 'glute_max*'], synergist: ['hamstrings*', 'adductors*', 'calves*'], stabilizer: ['glute_med*', 'core', 'spinal_extensors*', 'lat_deltoid*', 'ant_deltoid*', 'triceps*', 'upper_traps*', 'serratus*'] },
  notes: { quads: 'The front (left) knee extensors control the lowering and drive the rise.', glute_max: 'Front-leg hip extensor out of the bottom (Park 2016, Hoogenboom 2024).',
    core: 'Resists the overhead load pulling the trunk into extension; overhead loading raised trunk demands in squatting (Aspe 2014).', upper_traps: 'With serratus anterior, rotate the shoulder blades up to keep the plate overhead.',
    triceps: 'Keep the elbows locked.', lat_deltoid: 'Hold the arms up beside the head.' },
  breathing: ['Inhale as you step back and lower, exhale as you drive up; keep the trunk braced under the plate.', 'About 1.75 s step and lower, short pause, about 1.45 s up and step in'],
  rx: ['2-3', '6-10 per leg', 'Controlled: step back, 1-2 s down, 1 s up', '2-3 times a week', 'Heavier plate, then a barbell or dumbbell overhead lunge. The load is user-chosen.'],
  phases: [['setup', 'Plate overhead', 0, 0.8, 'natural', 0.2, 'Stand tall, plate locked out overhead, ribs down.'],
    ['step', 'Step back', 0.8, 1.55, 'inhale', 0.35, 'Step the right foot straight back onto its ball; keep the plate over the shoulders.'],
    ['lower', 'Lower', 1.55, 2.55, 'inhale', 0.7, 'Lower the back knee toward the floor, front knee over the foot.'],
    ['rise', 'Drive up and step in', 2.55, 4.85, 'exhale', 0.9, 'Drive through the front heel and bring the back foot in.'],
    ['reset', 'Reset', 4.85, 5.6, 'natural', 0.2, 'Stand tall with the plate overhead; alternate legs.']],
  mistakes: [['Plate drifting forward', 'Keep the plate over the shoulders, arms by the ears.'], ['Arching the low back', 'Brace and keep the ribs down.'],
    ['Elbows bending', 'Lock the elbows; use a lighter plate.'], ['Front knee caving inward', 'Keep the front knee over the 2nd-3rd toe.']],
  kin: [['Step length', 'About one leg length back (Song 2023)', ['song2023']], ['Front knee flexion', 'About 90 degrees at the bottom (clinical opinion)', []], ['Back knee', 'Just above the floor (clinical opinion)', []],
    ['Plate', 'Locked out over the shoulders, arms by the ears (common coaching)', []], ['Trunk inclination', 'Upright under an overhead load (Aspe 2014)', ['aspe2014']], ['Tempo', 'Controlled (clinical opinion)', []]],
  sources: ['park2016', 'hoogenboom2024', 'song2023', 'aspe2014', 'lunge2015'],
  safety: { cautions: ['Shoulder pain overhead: hold the plate at the chest instead.'], modify: ['Limited overhead mobility: hold the plate at the chest (goblet style).', 'Balance concerns: shorten the step.'], regressions: ['Bodyweight rear lunge.', 'Plate held at the chest.'], progressions: ['Heavier plate.', 'Barbell overhead reverse lunge.'] },
  camera: 'threeQuarter', cameraOver: { threeQuarter: { yaw: 50, pitch: 12, label: '3/4' } },
  guides: [{ id: 'kneeAngle', kind: 'jointAngle', joint: 'knee_l', normBand: [85, 100], label: 'Front knee about 90' }],
  planted: ['leg_l', 'leg_r', 'ball_r'], still: ['ankle_l', 'toe_l'], measure: 'kneeFlexion',
});

const D = 38, GW = D - 3;
const F = makeFamily({ toe: 6, half: 9 });
const { S } = H.lungeSpecs(F);
let guessR = null, guessL = null, worst = 0;
function overhead(p0) {
  const p = clone(p0); p.ch.sc_r = { protract: 4, elevate: 14 }; p.ch.sc_l = clone(p.ch.sc_r);
  const W = L.fk(p, F.contacts), T = H.trunkFrame(W);
  const gR = H.at(T, +(process.env.FW ?? 6), +(process.env.UP ?? 54), GW / 2), gL = H.at(T, +(process.env.FW ?? 6), +(process.env.UP ?? 54), -GW / 2);
  let q = H.armTo(p, 'r', gR, { thumb: L.V.scale(T.fwd, -1), palm: L.V.scale(T.right, -1), guesses: guessR ? [guessR] : undefined, contacts: F.contacts });
  worst = Math.max(worst, q.__err); guessR = H.guessOf(q, 'r');
  q = H.armTo(q, 'l', gL, { thumb: L.V.scale(T.fwd, -1), palm: T.right, guesses: guessL ? [guessL] : undefined, contacts: F.contacts });
  worst = Math.max(worst, q.__err); guessL = H.guessOf(q, 'l');
  return q;
}
const P = (s) => overhead(F.pose(clone(s)));
const poses = {};
for (const n of ['stand', 'pass', 'breach', 'btouch', 'btop', 'b33', 'b66', 'bbottom', 'bsettle', 'b50', 'bunload', 'swingIn', 'preLand']) poses[n] = P(S[n]);
const keyframes = [{ t: 0, pose: 'stand' }, { t: 0.8, pose: 'stand' }, { t: 1.0, pose: 'pass' }, ...H.seqBack(1.2), { t: 3.8, pose: 'bunload' }, { t: 4.05, pose: 'swingIn' }, { t: 4.3, pose: 'preLand' }, { t: 4.45, pose: 'stand' }, { t: 5.6, pose: 'stand' }];
H.clampLimits(poses);
const ex = H.assemble(m, { contacts: F.contacts, poses, keyframes, props: [H.plateFaceProp({ D })] });
const pr = H.itemProbe((W) => H.plateFaceGeom(W, { D }), /^(hand|thumb|forearm)_/);
const rep = F.report(ex), Wb = F.fk(poses.bbottom), Ws = F.fk(poses.stand);
const E = (W) => 180 - L.V.angle(L.V.sub(W.shoulder_r.p, W.elbow_r.p), L.V.sub(W.wrist_r.p, W.elbow_r.p));
H.kin(ex, {
  'Step length': ['Feet hip width', '80 cm back between ankle centres'],
  'Front knee': [`${H.deg(F.kneeOf(Ws, 'l'))} standing`, `${H.deg(F.kneeOf(Wb, 'l'))} at the bottom`],
  'Back knee': ['–', `${H.deg(F.kneeOf(Wb, 'r'))}, ${r1(Wb.knee_r.p[1])} cm above the floor (knee joint centre)`],
  Plate: [`${D} cm plate, hands on the rim ${GW} cm apart, elbows ${H.deg(E(Ws))} bent`, 'Held over the shoulders through the whole lunge'],
  'Trunk inclination': [H.deg(F.trunkLean(Ws)), `${H.deg(F.trunkLean(Wb))} at the bottom`],
  Tempo: ['Stand 0.8 s', 'Step back 0.75 s, 1.0 s down, 0.3 s pause, 0.75 s up, step in 0.85 s'],
});
const s0 = H.finish(ex, m, { extra: rep, probe: pr.fn, fails: [] });
console.log('  plate', JSON.stringify(pr.summary()), 'worst grip', worst);
const f = pr.fails(); if (worst > 1) f.push(`hands off the rim ${worst}`); if (f.length) { console.error('FAIL', f.join(' | ')); process.exitCode = 1; }
