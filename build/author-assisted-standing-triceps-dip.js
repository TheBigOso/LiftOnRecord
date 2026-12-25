// Assisted Standing Triceps Dip: standing on the
// counterweighted foot platform of an assisted dip machine (the gear-pack dip_station with params.assist,
// src/gear/g3-benches-assist.js: the platform rides down and up under the feet), hands on the parallel dip handles,
// legs straight and together under the hips, trunk upright (triceps emphasis). Lower until the upper arms are about
// level with the floor, then press back to straight arms; the platform's counterweight takes part of the body weight.
// Built by g3-benches.dips (hands planted on the bars, each key solves the root for a shoulder height and trunk lean)
// with straight legs; the assist pad is placed under the soles instead of under the shins. Bilateral.
const L = require('./lib');
const { V, r1 } = L;
const K = require('./families/b7-06');
const GBN = require('./families/g3-benches');
const GB = require('./families/gear-benches');
const H = require('./families/hips');

const ID = 'assisted-standing-triceps-dip';
const meta = K.writeMeta({
  id: ID, name: 'Assisted Standing Triceps Dip', url: '', noCable: true,
  aliases: ['Machine assisted dip (standing platform)', 'Counterweight assisted triceps dip, standing', 'Assisted parallel-bar dip on the foot platform'],
  bodyPart: 'Upper arms (triceps)', secondary: ['Chest', 'Shoulders'], equipment: ['Assisted dip machine (foot platform)'],
  difficulty: 'Beginner', mechanics: 'Compound', plane: 'Sagittal', camera: 'side',
  muscles: { target: ['triceps*'], synergist: ['pec*', 'ant_deltoid*'], stabilizer: ['lats*', 'rhomboids_midtrap*', 'core', 'forearm_flexors*'], lengthened: ['pec*', 'ant_deltoid*'] },
  notes: { triceps: 'Prime mover: straightens the elbows from the bottom; an upright trunk keeps the emphasis on the triceps (McKenzie et al. 2022).', pec: 'Helps press, more with a forward lean.', ant_deltoid: 'Works as the shoulders extend at the bottom.', lats: 'Keep the shoulders down and stable.', rhomboids_midtrap: 'Keep the shoulder blades set.', core: 'Keeps the body straight over the platform.', forearm_flexors: 'Grip the handles.' },
  breathing: ['Breathe in as you lower, breathe out as you press up.', 'About 2 s down, short pause, 1.3 s up'],
  rx: ['3', '8-12', '2-0.3-1.3-0.8 (down-pause-up-hold, seconds)', '2 times a week', 'Less assistance, then more reps'],
  phases: [
    ['setup', 'Arms straight', 0.6, 'Stand on the platform, hands on the dip handles, arms straight, shoulders down, legs straight.'],
    ['lower', 'Lower', 2.0, 'Breathe in and bend the elbows straight back, lowering until the upper arms are about level with the floor.'],
    ['bottom', 'Pause', 0.3, 'Brief pause at the bottom; shoulders down.'],
    ['press', 'Press up', 1.3, 'Breathe out and press back up to straight arms.'],
    ['reset', 'Arms straight', 0.8, 'Hold tall at the top, then repeat.'],
  ],
  breaths: ['natural', 'inhale', 'hold', 'exhale', 'natural'], efforts: [0.3, 0.6, 0.8, 1, 0.3],
  mistakes: [['Elbows flaring out', 'Keep the elbows pointing straight back.'], ['Shrugging at the bottom', 'Keep the shoulders down away from the ears.'], ['Going too deep', 'Stop with the upper arms about level with the floor.'], ['Bouncing off the platform', 'Lower and press under control.']],
  kin: [['Elbow flexion', 'From straight to about 90 degrees (clinical opinion)', ['mckenzie2022']], ['Trunk lean', 'Upright, a few degrees forward (triceps emphasis; clinical opinion)'], ['Upper arm angle to the floor', 'About level with the floor at the bottom (clinical opinion)'], ['Body travel', 'The shoulders drop by about the upper-arm length (clinical opinion)'], ['Foot platform', 'Counterweighted platform under the feet (machine design)']],
  sources: ['mckenzie2022', 'boehler2011'],
  safety: { cautions: ['Set the assistance before stepping on; step off only at the top.', 'Shoulder pain at the bottom: shorten the range.'], modify: ['More assistance.'], regressions: ['More counterweight.', 'Bench dip.'], progressions: ['Less counterweight.', 'Unassisted dip.'] },
  measure: ['rootTravel', 0, 99],
});
const ex = GBN.dips(meta, { lean0: 3, lean1: 8, hip: 2, knee: 4, ankle: -8, barH: 135 });
// the assist platform under the soles: offset from the knees' midpoint measured at the top pose
const contacts = ex.contacts, tl = L.R.buildTimeline(ex), D = ex.timeline.duration;
const Wt = L.fk(ex.poses.top, contacts), Wb = L.fk(ex.poses.bottom, contacts);
const mid = (W) => V.scale(V.add(W.knee_r.p, W.knee_l.p), 0.5);
const soles = (W) => Math.min(H.bottomOf(W, 'foot_r'), H.bottomOf(W, 'foot_l'));
const footX = (W) => (W.ankle_r.p[0] + W.toe_r.p[0]) / 2;
const off = [r1(footX(Wt) - mid(Wt)[0]), r1(soles(Wt) - 0.3 - mid(Wt)[1]), 0];
const ds0 = ex.props.find((p) => p.kind === 'dip_station');
const ds = GB.dipStation({ x: 0, params: Object.assign({}, ds0.params, { assist: { padOff: off, padSize: [34, 4, 40], columnX: -55 } }) });
ex.props = [ds.prop];
let gap = [1e9, -1e9];
for (let i = 0; i <= 200; i++) { const W = L.R.evalPose(L.rig, tl.pose((i / 200) * D), contacts), v = soles(W) - (mid(W)[1] + off[1]); gap = [Math.min(gap[0], v), Math.max(gap[1], v)]; }
const set = H.setKin(ex);
set('Foot platform', 'setup', `Feet on the platform ${r1(soles(Wt))} cm above the floor`); set('Foot platform', 'peak', `Platform rides down ${r1(mid(Wt)[1] - mid(Wb)[1])} cm with the feet (soles within ${r1(Math.max(Math.abs(gap[0]), Math.abs(gap[1])))} cm of it)`);
console.log(`  platform off ${off} soles gap ${gap.map(r1)} bottom soles ${r1(soles(Wb))} -> rewrote ${L.write(ex)}`);
if (gap[0] < -1 || gap[1] > 1.5 || soles(Wb) < 3) { console.error(`FAIL ${ID}: feet off the platform or platform at the floor`); process.exitCode = 1; }
