// Kettlebell Bent Over Alternate Twist Row: feet hip width,
// soft knees (about 20 degrees), hip hinge with a neutral spine so the trunk is about 30 degrees above the floor, a
// kettlebell hanging from each hand (handle grip, neutral, bell past the knuckles). The right kettlebell is rowed to the
// lower ribs while the upper trunk turns toward it (chest opening to the right, about 30 degrees of spine rotation, the
// pelvis and hinge held still), then lowered as the trunk turns back square; the left side repeats the same. The hinge,
// legs and pelvis stay still; both feet planted. Built on the dumbbell bent-over row machinery (b3-back hinge and rowArm,
// as author-dumbbell-palm-rotational-bent-over-row.js); the left-side keys are the mirror of the right (core-b mirror).
// Bilateral, alternating.
const L = require('./lib');
const { R, V, rig, r1, clone } = L;
const { makeFamily } = require('./families/lunge');
const B = require('./families/b3-back');
const CB = require('./families/core-b');
const EQ = require('./families/equip');
const GM = require('./families/g3-meta');
const B8 = require('./families/b8-09');

const ID = 'kettlebell-bent-over-alternate-twist-row';
// alternating loop: setup, right row (with twist), right squeeze, right lower, left row, left squeeze, left lower, reset
const PH = [['setup', 'Hinge, bells hanging', 0.6, 'natural', 0.3, 'Feet hip width, knees soft; hinge until the back is about 30-40 degrees above the floor, flat, a kettlebell in each hand hanging under the shoulders.'],
  ['rowR', 'Row right and turn', 1.1, 'exhale', 0.9, 'Breathe out; row the right bell to the lower ribs and turn the chest toward it, hips still.'],
  ['holdR', 'Squeeze', 0.3, 'hold', 1, 'Elbow high and back, chest open to the right; the left bell keeps hanging.'],
  ['lowerR', 'Lower and square up', 1.3, 'inhale', 0.5, 'Breathe in; lower the bell under control as the chest turns back square.'],
  ['rowL', 'Row left and turn', 1.1, 'exhale', 0.9, 'Breathe out; row the left bell and turn the chest toward it.'],
  ['holdL', 'Squeeze', 0.3, 'hold', 1, 'Elbow high and back, chest open to the left; hinge unchanged.'],
  ['lowerL', 'Lower and square up', 1.3, 'inhale', 0.5, 'Breathe in; lower the bell as the chest turns back square.'],
  ['reset', 'Reset', 0.5, 'natural', 0.3, 'Both bells hanging, back flat; repeat, alternating sides.']];
let t0 = 0; const phases = PH.map(([id, label, dur, br, e, cue]) => { const a = +t0.toFixed(2); t0 += dur; return [id, label, a, +t0.toFixed(2), br, e, cue]; });
const meta = GM.write({
  id: ID, name: 'Kettlebell Bent over Alternate Twist Row', aliases: ['Kettlebell alternating rotational bent-over row', 'Bent-over kettlebell row with a twist', 'Alternating kettlebell twist row'],
  ref: B8.gv(14702, 'kettlebell-bent-over-alternate-twist-row', 'Kettlebell Bent over Alternate Twist Row'),
  bodyPart: 'Back (mid-back, lats)', secondary: ['Waist (obliques)', 'Shoulders (rear deltoid)', 'Upper arms (biceps)'], equipment: ['Kettlebell (two)'], difficulty: 'Intermediate',
  mechanics: 'Compound (shoulder extension, scapular retraction, elbow flexion, thoracic rotation in a held hip hinge)', plane: 'Multiplanar', laterality: 'Bilateral, alternating', side: 'bilateral',
  muscles: { target: ['lats*', 'rhomboids_midtrap*'], synergist: ['post_deltoid*', 'biceps*', 'obliques*', 'forearm_flexors*'], stabilizer: ['spinal_extensors*', 'hamstrings*', 'glute_max*', 'core'], lengthened: ['lats*'] },
  notes: { lats: 'Pull the upper arm back beside the trunk.', rhomboids_midtrap: 'Draw the shoulder blade toward the spine.', post_deltoid: 'Helps pull the arm back.', biceps: 'Bend the elbow.', obliques: 'Turn the upper trunk toward the rowing arm and back.', forearm_flexors: 'Grip the handle.', spinal_extensors: 'Hold the hinged back flat; bent-over rows load the back extensors (Fenwick 2009).', hamstrings: 'Hold the hinge.', glute_max: 'Hold the hips in the hinge.', core: 'Braces the trunk so the twist comes from the upper back.' },
  breathing: ['Breathe out as each bell rises, breathe in as it lowers.', 'About 1 s up, short squeeze, about 1.3 s down, alternating'],
  rx: ['3', '8-12 per side', '1.1-0.3-1.3 per side (up-squeeze-down, seconds)', '1-2 times a week', 'Heavier bells, then a slower lowering'],
  phases,
  mistakes: [['Turning the hips instead of the upper back', 'Keep the pelvis and knees still; turn the chest.'], ['Standing up as you row', 'Hold the hinge angle the whole set.'], ['Rounding the back', 'Keep the spine long and the chest proud.'], ['Swinging the bell up', 'Row with control and lower slowly.']],
  kin: [['Trunk angle', 'About 30-45 degrees above horizontal, held; bent-over rows load the lumbar extensors (Fenwick 2009)', ['fenwick2009']], ['Elbow flexion', 'From nearly straight to about 90-100 degrees at the top (clinical opinion)', []], ['Trunk rotation', 'Upper trunk turns about 20-35 degrees toward the rowing arm, pelvis still (clinical opinion)', []], ['Tempo', 'About 1 s up and 1.3 s down per side (clinical opinion)', []]],
  sources: ['fenwick2009'],
  safety: { cautions: ['Stop if sharp pain, numbness or tingling occurs.', 'Keep the twist small and controlled if the low back is sensitive; the hips do not turn.'], modify: ['Back discomfort: row without the twist or support the free hand on a bench.'], regressions: ['Kettlebell bent-over row without the twist.', 'Chest-supported row.'], progressions: ['Heavier bells.', 'Pause 1 s at the top of each row.'] },
  camera: 'threeQuarter', planted: ['leg_r', 'leg_l'], still: ['ankle_r', 'ankle_l', 'pelvis'], measure: 'rootTravel',
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.6, to: 1.7, label: 'Right bell to the ribs' }],
});

const ENV = (k, d) => +(process.env[k] ?? d);
const F = makeFamily({ toe: 6, half: 10 });
const KB = EQ.KB;
const feet = { r: { c: 'flat', x: 0 }, l: { c: 'flat', x: 0 } };
const PITCH = ENV('P', -68), KNEE = ENV('KN', 22), ROT = ENV('ROT', 30);
const ROW = { top: { du: ENV('DU', -18), dz: ENV('DZ', 14), wx: ENV('WX', 8), wz: ENV('WZ', 8), tilt: 0 }, sc: [{ protract: 6, elevate: -2 }, { protract: -16, elevate: -2 }], hang: [6, 4] };
const SIZE = { length: KB.width, diameter: KB.bell };
const base = B.hinge(F, { pitch: PITCH, knee: KNEE, feet, spine: { l5: -3, t12: 0, t6: 1 }, sc: ROW.sc[0], size: SIZE, kg: 12, midfoot: 5,
  arms: (p) => B.mirrorArm(B.rowArm(p, 0, ROW, {})) }).pose;
const SH = { spine_l5: 0.15, spine_t12: 0.4, spine_t6: 0.45 };
const ease = (u) => u * u * (3 - 2 * u);
const state = {};
function at(f) {
  const q = clone(base), g = ease(f);
  for (const j in SH) q.ch[j] = Object.assign({}, q.ch[j], { rot: r1(ROT * g * SH[j]) });
  q.ch.neck_c7 = Object.assign({}, q.ch.neck_c7, { rot: r1(-ROT * g * 0.25) });
  const hang = { sc: clone(base.ch.sc_l), shoulder: clone(base.ch.shoulder_l), elbow: clone(base.ch.elbow_l), wrist: clone(base.ch.wrist_l) };
  const p = B.rowArm(q, f, ROW, state);
  for (const j of ['sc', 'shoulder', 'elbow', 'wrist']) p.ch[`${j}_l`] = hang[j];
  return B.wrapPose(p);
}
const FS = [0, 0.2, 0.4, 0.6, 0.8, 1], N = FS.length - 1, poses = {};
FS.forEach((f, i) => { poses[`r${i}`] = at(f); if (i) poses[`l${i}`] = B.wrapPose(CB.mirror(poses[`r${i}`])); });
// r0 is symmetric (both hanging): make it exactly so
poses.r0 = B.mirrorArm(clone(poses.r0));
const ph = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, [p.start, p.end]])), D = meta.timeline.duration;
const inv = (y) => { let a = 0, b = 1; for (let k = 0; k < 40; k++) { const m = (a + b) / 2; if (ease(m) < y) a = m; else b = m; } return (a + b) / 2; };
const up = (s, [a, b]) => FS.slice(1).map((f, i) => ({ t: +(a + (b - a) * inv(f)).toFixed(3), pose: `${s}${i + 1}` }));
const down = (s, [a, b]) => FS.slice(0, N).reverse().map((f, i) => ({ t: +(a + (b - a) * inv(1 - f)).toFixed(3), pose: f === 0 ? 'r0' : `${s}${N - 1 - i}` }));
const keyframes = [{ t: 0, pose: 'r0' }, { t: ph.rowR[0], pose: 'r0' }, ...up('r', ph.rowR), { t: ph.holdR[1], pose: `r${N}` }, ...down('r', ph.lowerR),
  ...up('l', ph.rowL), { t: ph.holdL[1], pose: `l${N}` }, ...down('l', ph.lowerL), { t: D, pose: 'r0' }];
const H = require('./families/hips');
const ex = H.module_(meta, F.contacts, poses, keyframes);
ex.props = [{ id: 'kbR', kind: 'kettlebell', size: [KB.width, KB.bell, KB.bell], attach: { joint: 'wrist_r', grip: 'handle' } }, { id: 'kbL', kind: 'kettlebell', size: [KB.width, KB.bell, KB.bell], attach: { joint: 'wrist_l', grip: 'handle' } }];
const rep = B.sweep(ex, { fixed: ['ankle_r', 'ankle_l', 'pelvis'] });
const tl = R.buildTimeline(ex); let kc = { d: 1e9 }, kf = 1e9;
for (let i = 0; i <= 400; i++) { const t = i / 400 * D, W = R.evalPose(rig, tl.pose(t), ex.contacts);
  for (const s of ['r', 'l']) { const c = EQ.kettlebellClear(W, s, { grip: 'handle', skip: new RegExp(`^(hand_${s}|thumb_${s}|forearm_${s})$`) }); if (c.d < kc.d) kc = { d: +c.d.toFixed(2), id: c.id, side: s, t: +t.toFixed(2) }; kf = Math.min(kf, EQ.kettlebellMinY(W, s, { grip: 'handle' })); } }
const viol = [];
for (const [n, p] of Object.entries(ex.poses)) for (const j in p.ch) { const lim = rig.byId[j] && rig.byId[j].limits; if (!lim) continue; for (const c in p.ch[j]) if (lim[c] && (p.ch[j][c] < lim[c][0] - 0.5 || p.ch[j][c] > lim[c][1] + 0.5)) viol.push(`${n}.${j}.${c}=${p.ch[j][c]}`); }
const travel = 0; ex.checks.measure = { name: 'rootTravel', min: 0, max: 2 };
const W0 = F.fk(poses.r0), W1 = F.fk(poses[`r${N}`]), set = H.setKin(ex), d = (v) => `≈${Math.round(v)}°`;
set('Trunk angle', 'setup', `${d(90 - B.trunkLean(W0))} above horizontal (hip channel ${d(base.ch.hip_r.flex)}), spine neutral`); set('Trunk angle', 'peak', 'Unchanged (the hinge is held)');
set('Elbow flexion', 'setup', `${d(B.elbowOf(W0, 'r'))}, bells hanging`); set('Elbow flexion', 'peak', `${d(B.elbowOf(W1, 'r'))} at the top of each row`);
set('Trunk rotation', 'setup', 'Square'); set('Trunk rotation', 'peak', `Spine turns ${d(ROT)} toward the rowing arm (pelvis still)`);
set('Tempo', 'setup', `Hold ${ph.setup[1]} s`); set('Tempo', 'peak', `${r1(ph.rowR[1] - ph.rowR[0])} s up, ${r1(ph.holdR[1] - ph.holdR[0])} s squeeze, ${r1(ph.lowerR[1] - ph.lowerR[0])} s down per side`);
console.log(`Kettlebell Bent over Alternate Twist Row: wrote ${L.write(ex)}\n  trunk ${r1(90 - B.trunkLean(W0))}, elbow ${r1(B.elbowOf(W0, 'r'))}->${r1(B.elbowOf(W1, 'r'))}, cost ${state.cost && state.cost.toFixed(2)}\n  ${JSON.stringify(rep)}\n  kb ${JSON.stringify(kc)} floor ${kf.toFixed(1)} limits ${viol.join(',') || 'ok'}`);
const fails = [];
if (rep.slide > 0.05 || rep.drift > 0.05) fails.push('planted feet slide');
if (kc.d < -0.5) fails.push(`kettlebell into the body ${JSON.stringify(kc)}`);
if (kf < 0) fails.push('kettlebell through the floor');
if (viol.length) fails.push(`joint limits ${viol.join(', ')}`);
if (fails.length) { console.error(`FAIL ${ID}: ${fails.join('; ')}`); process.exitCode = 1; }
