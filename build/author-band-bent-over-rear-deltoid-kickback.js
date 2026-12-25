// Band Bent Over Rear Deltoid Kickback:
// standing on the band, feet hip width (planted leg contacts), one band end under the ball of each foot;
// knees soft, hip hinge with a flat back (trunk about 20 degrees above horizontal). The arms hang under the shoulders,
// palms facing in, elbows nearly straight; both arms sweep straight back past the hips (shoulder extension, a little out
// to the sides) until they are about level with the back, squeeze, then return slowly. Wrist on a slerped arm direction
// at a fixed reach; palm kept facing the midline. Bilateral (right solved, left mirrored).
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const F = require('./families/b3-shoulders');
const BP = require('./families/b5-bandpull');
const B6 = require('./families/b6-11');
const K = require('./families/b7-08');
const { both } = require('./families/gear-g3attach');

const m = K.meta({
  id: 'band-bent-over-rear-deltoid-kickback', name: 'Band Bent Over Rear Deltoid Kickback', url: '',
  aliases: ['Band bent-over arm kickback', 'Band rear delt kickback', 'Bent-over band straight-arm extension'], bodyPart: 'Shoulders (rear deltoid)', secondary: ['Back (latissimus)', 'Triceps (long head)'],
  equipment: ['Resistance band (two, or one long band under both feet)'], mechanics: 'Isolation (shoulder extension)', plane: 'Sagittal', side: 'bilateral', cam: 'side',
  muscles: { target: both('post_deltoid'), synergist: both('lats', 'triceps'), stabilizer: [...both('rhomboids_midtrap', 'spinal_extensors', 'hamstrings', 'glute_max'), 'core'] },
  notes: { post_deltoid_r: 'Extends the arm back behind the trunk (Schoenfeld 2013).', lats_r: 'Shoulder extension from the hanging position (clinical opinion).', triceps_r: 'Long head assists shoulder extension and keeps the elbow straight (clinical opinion).', rhomboids_midtrap_r: 'Hold the shoulder blades back (Ekstrom 2003).', spinal_extensors_r: 'Hold the flat-back hinge (clinical opinion).', hamstrings_r: 'Hold the hinge (clinical opinion).', glute_max_r: 'Hold the hinge (clinical opinion).', core: 'Braces the trunk (clinical opinion).' },
  breathing: { pattern: 'Breathe out as the arms sweep back, breathe in as they return.', cadence: 'About 1.4 s back, 0.5 s squeeze, 2 s down' },
  rx: { reps: '12-15', tempo: '1-1-2-0', progression: 'Stronger band, or stand on the band with the feet wider' },
  ph: [['Hinge, arms hanging', 0.7, 'Stand on the bands, hinge forward with a flat back; arms hang under the shoulders, palms in.'], ['Kick back', 1.4, 'Breathe out and sweep both straight arms back past the hips.'], ['Squeeze', 0.5, 'Arms about level with the back; squeeze the back of the shoulders.'], ['Return', 2.0, 'Breathe in and let the arms swing back under the shoulders slowly.'], ['Reset', 0.4, 'Keep the hinge; repeat.']],
  mistakes: [['Bending the elbows', 'Keep the arms long; the movement is at the shoulder.'], ['Rounding the back', 'Keep the chest proud and the back flat.'], ['Standing up as the arms go back', 'Hold the hinge angle.'], ['Shrugging', 'Keep the shoulders down away from the ears.']],
  kin: [['Trunk inclination', 'About 15-25 degrees above horizontal, flat back (clinical opinion)', []], ['Shoulder extension', 'From hanging to about level with the back (Schoenfeld 2013)', ['schoenfeld2013']], ['Elbow flexion', 'Nearly straight, about 10 degrees (clinical opinion)', []], ['Band', 'Under the balls of the feet; elastic resistance (Andersen 2010)', ['andersen2010']], ['Tempo', 'Controlled (clinical opinion)', []]],
  safety: { cautions: ['Back discomfort in the hinge: bend the knees more or rest the free hand on a thigh.'], modify: ['Short of breath or dizzy bent over: stand up between sets.'], regressions: ['One arm at a time with the other hand on the thigh.'], progressions: ['Stronger band.', 'Pause 2 s at the top.'] },
  act: { post_deltoid_r: [0.12, 0.8], post_deltoid_l: [0.12, 0.8], lats_r: [0.1, 0.5], lats_l: [0.1, 0.5], triceps_r: [0.15, 0.45], triceps_l: [0.15, 0.45], rhomboids_midtrap_r: [0.15, 0.45], rhomboids_midtrap_l: [0.15, 0.45], spinal_extensors_r: [0.3, 0.38], spinal_extensors_l: [0.3, 0.38], hamstrings_r: [0.2, 0.25], hamstrings_l: [0.2, 0.25], glute_max_r: [0.15, 0.2], glute_max_l: [0.15, 0.2], core: [0.2, 0.3] },
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.7, to: 2.1, label: 'Straight arms sweep back' }],
  checks: { plantedContacts: ['leg_r', 'leg_l'] },
});

const ENV = (k, d) => +(process.env[k] ?? d);
const TRUNK = ENV('TRUNK', 22);
const base = F.hinge({ stance: 13, knee: 24, trunk: TRUNK });
const D0 = V.norm([0.06, -1, 0.12]), D1 = V.norm([-1, ENV('UPY', 0.02), ENV('OUTZ', 0.38)]);
const FLEX = 10;
const probe = K.minProbe((W) => K.handClear(W, 'r', { r: 2 }));
const R = K.armMod(m, {
  base, guess: { plane: 60, elev: 70, axial: -60, flex: 10, pron: 0 },
  spec: (f) => ({ sc: { protract: r1(4 - 14 * f), elevate: 0 }, at: (S) => { const d = BP.slerp(D0, D1, BP.ease(f)), w = V.add(S, V.scale(d, L.reach(FLEX))), med = [0, 0, -1]; return { wrist: w, elbow: F.elbowFor(S, w, [0, 1, 0]), wElbow: 0.5, palm: V.norm(V.sub(med, V.scale(d, V.dot(med, d)))), wPalm: 2 }; } }),
  props: () => BP.feetBands({ color: '#e3b23c' }), skip: B6.FEET_SKIP, probe: probe.probe,
});
if (probe.d < 0) { console.error(`FAIL: hand into the body ${JSON.stringify(probe)}`); process.exitCode = 1; }
const { ex, rep, Wb, Wt } = R, set = H.setKin(ex);
const trunkUp = (W) => Math.atan2(W.neck_c7.p[1] - W.pelvis.p[1], W.neck_c7.p[0] - W.pelvis.p[0]) * 180 / Math.PI;
const fromDown = (W) => V.angle(V.sub(W.wrist_r.p, W.shoulder_r.p), [0, -1, 0]);
set('Trunk inclination', 'setup', `${K.d0(trunkUp(Wb))} above horizontal`); set('Trunk inclination', 'peak', 'Unchanged');
set('Shoulder extension', 'setup', `Arms hanging (${K.d0(fromDown(Wb))} from vertical)`); set('Shoulder extension', 'peak', `Arms ${K.d0(fromDown(Wt))} from vertical, swept back about level with the back`);
set('Elbow flexion', 'setup', `${K.d0(K.elbowAng(Wb))}`); set('Elbow flexion', 'peak', `${K.d0(K.elbowAng(Wt))}`);
set('Band', 'setup', `One band per hand under the ball of each foot; strand ${rep.strand[0]} cm`); set('Band', 'peak', `Strand ${rep.strand[1]} cm with the arms back; at least ${r1(rep.line.d)} cm from the body`);
set('Tempo', 'setup', 'Hold the hinge 0.7 s'); set('Tempo', 'peak', '1.4 s back, 0.5 s squeeze, 2.0 s down, 0.4 s pause');
console.log(`Band Rear Deltoid Kickback: wrote ${K.finish(ex, rep)}\n  err ${JSON.stringify(R.err)} probe ${JSON.stringify(probe)}\n  ${JSON.stringify(rep)}`);
