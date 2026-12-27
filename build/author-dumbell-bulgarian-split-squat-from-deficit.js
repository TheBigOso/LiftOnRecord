// Dumbbell Bulgarian Split Squat from Deficit: the authored dumbbell Bulgarian
// split squat (author-dumbbell-bulgarian-split-squat.js) with the front foot standing on a 10 cm step, so the hips can drop
// lower than the front foot for a longer range. The top of the left foot (laces) rests on a flat 45 cm bench behind, a
// dumbbell hangs in each hand at the sides; the pelvis drops until the front thigh is a little below parallel, then rises.
// Both feet stay planted. Authored right leg in front (the player mirrors).
const L = require('./lib');
const { R, V, Q, r1, clone } = L;
const H = require('./families/hips');
const B = require('./families/b3-legs');
const M = require('./families/b7-32');
const DEF = 10;
const meta = M.meta({
  id: 'dumbell-bulgarian-split-squat-from-deficit', name: 'Dumbbell Bulgarian Split Squat from Deficit', url: '',
  aliases: ['Deficit Bulgarian split squat', 'Dumbbell rear-foot-elevated split squat from a step'], bodyPart: 'Thighs (quadriceps)', secondary: ['Hips (glutes)', 'Forearms (grip)'], equipment: ['Dumbbells', 'Flat bench', 'Step or plate (10 cm)'],
  difficulty: 'Intermediate',
  muscles: { target: ['quads_r', 'glute_max_r'], synergist: ['adductors_r', 'hamstrings_r', 'calves_r'], stabilizer: ['glute_med_r', 'core', 'spinal_extensors_r', 'spinal_extensors_l', 'forearm_flexors_r', 'forearm_flexors_l', 'upper_traps_r', 'upper_traps_l'], lengthened: ['hip_flexors_l', 'quads_l'] },
  notes: { quads_r: 'Front-leg knee extensors do most of the work; the rear-foot-elevated split squat loads the front leg far more than the rear (Helme 2022).', glute_max_r: 'Front-leg hip extensor; the deficit adds hip flexion range at the bottom.', adductors_r: 'Adductor magnus assists hip extension in the deep range.', hamstrings_r: 'Co-contract around the front knee.', calves_r: 'Steady the front shin on the step.', glute_med_r: 'Keeps the pelvis level and the knee over the toes.', core: 'Keeps the trunk braced under the dumbbells.', spinal_extensors: 'Hold the trunk tall.', forearm_flexors: 'Grip the dumbbells.', upper_traps: 'Hold the shoulders set under the load.', hip_flexors_l: 'Rear-leg hip flexors are stretched at the bottom.', quads_l: 'Rear-leg rectus femoris is stretched with the foot on the bench.' },
  breathing: { pattern: 'Inhale and brace as you lower, exhale as you rise.', cadence: 'About 1.8 s down, short pause, 1.1 s up' },
  rx: { reps: '6-10 per leg', load: 'Moderate dumbbells; start lighter than for the flat-floor version', progression: 'Heavier dumbbells, then a higher step' },
  phases: [
    { id: 'setup', label: 'Set up', end: 0.8, cue: 'Front foot on the step, laces of the back foot on the bench, dumbbells at the sides.', w: 0.15 },
    { id: 'lower', label: 'Lower', end: 2.6, breath: 'inhale', cue: 'Drop the back knee straight down until the front thigh is a little below parallel.', w: 0.7 },
    { id: 'bottom', label: 'Bottom', end: 2.9, cue: 'Hips below the front knee, trunk tall, front heel down.', w: 0.85 },
    { id: 'rise', label: 'Drive up', end: 4.0, breath: 'exhale', cue: 'Drive through the front foot back to the top.', w: 1 },
    { id: 'reset', label: 'Reset', end: 5.0, cue: 'Stay set; repeat, then switch legs.', w: 0.15 },
  ],
  mistakes: [['Front heel lifting', 'Keep the weight through the front heel; move the foot forward if needed.'], ['Front knee caving in', 'Keep the knee over the 2nd-3rd toe.'], ['Pushing off the back foot', 'The back foot only balances; the front leg works.'], ['Bouncing out of the bottom', 'Pause briefly at the bottom.']],
  kin: [['Bench height', 'Knee height or a little lower (standard setup)', []], ['Stance length', 'Front shin near vertical at the bottom (clinical opinion)', []], ['Front knee flexion', 'About 95-110 degrees with the deficit (clinical opinion); front-leg dominant (Helme 2022)', ['helme2022']], ['Rear knee', 'Drops toward the floor (clinical opinion)', []], ['Trunk inclination', 'Slight forward lean (Farrokhi 2008)', ['farrokhi2008']], ['Deficit', 'Front foot on a 5-15 cm step or plate (clinical opinion)', []], ['Tempo', 'Controlled, about 2 s down (clinical opinion)', []]],
  safety: { cautions: ['Make sure the step cannot slide.'], modify: ['Knee pain: drop the deficit or shorten the range.'], regressions: ['Dumbbell Bulgarian split squat (no deficit).', 'Bodyweight Bulgarian split squat.'], progressions: ['Heavier dumbbells.', 'Higher step.'] },
  act: { quads_r: [0.12, 0.9], glute_max_r: [0.1, 0.85], adductors_r: [0.08, 0.5], hamstrings_r: [0.06, 0.4], calves_r: [0.12, 0.35], glute_med_r: [0.12, 0.5], core: [0.15, 0.4], spinal_extensors: [0.15, 0.4], forearm_flexors: [0.35, 0.45], upper_traps: [0.2, 0.3] },
  props: [{ id: 'bench', kind: 'bench', center: [-60, 0, 0], size: [40, 45, 30], backAngle: 0, backLength: 80, backSide: -1 }],
  guides: [{ id: 'kneeAngle', kind: 'jointAngle', joint: 'knee_r', normBand: [95, 110], label: 'Front thigh a little below parallel' }],
  checks: { stillJoints: ['ankle_r', 'ankle_l', 'toe_r', 'toe_l'], plantedContacts: ['leg_r', 'bench_l'], measure: { name: 'kneeFlexion', min: 95, max: 115 } },
});
const BENCH_H = 45, TOE = 6;
const REAR_PITCH = +(process.env.REAR_PITCH || 162);   // rear foot pitched over: toes back and a little down, laces on the pad
const FRONT_X = +(process.env.FRONT_X || 42), REAR_X = -42, Z = 9;
// contacts: front foot flat; rear foot laces down on the bench
const footQ = (pitch, yaw) => Q.mul(L.footRot(yaw), Q.axis([0, 0, 1], -pitch));
const contacts = [H.legC('r', { rot: footQ(0, -TOE) }), Object.assign(H.legC('l', { rot: footQ(REAR_PITCH, 0), id: 'bench_l', label: 'Left foot (on the bench)', pole: [1, -0.4, -0.1] }))];
const st = L.POSES.standing({ stance: Z, toeOut: TOE }).pose;
// rear ankle height: the lowest point of the pitched foot shape rests on the pad. The skinned foot sits about 0.6-0.8 cm higher
// than the rig ellipsoid in this orientation (measured over the pad with b2/scratch/legs/footmesh.mjs), so it is lowered by that.
const MESH_DORSUM = 0.6;
const REAR = (() => {
  const p = clone(st); p.ik = { bench_l: { target: [REAR_X, 50, -Z], weight: 1 } };
  const lp = H.lowPoint(L.fk(p, contacts), 'foot_l');
  return [REAR_X, r1(50 - (lp[1] - BENCH_H) - MESH_DORSUM), -Z];
})();
const FRONT = [FRONT_X, r1(L.ANKLE_H + DEF), Z]; // front foot on the step
// bench: seat end toward the athlete, its near edge just behind the rear ankle (the front of the ankle overhangs the edge)
const EDGE_X = REAR_X - 3;
const benchProp = Object.assign(clone(meta.props.find((p) => p.kind === 'bench')), { center: [EDGE_X - 20, 0, 0], backSide: -1 });

const HANG = { out: 9 };
function pose(root, pitch) {
  let p = clone(st);
  p.root.pos = root.slice(); p.root.rot = { pitch };
  p.ch.spine_l5 = { rot: 0, flex: -2, latFlex: 0 }; p.ch.spine_t12 = { rot: 0, flex: 0, latFlex: 0 }; p.ch.spine_t6 = { rot: 0, flex: 1, latFlex: 0 };
  const lean = -pitch - 1; p.ch.neck_c7 = { rot: 0, flex: r1(-lean * 0.4) }; p.ch.head_c1 = { rot: 0, flex: r1(-lean * 0.45) };
  p.ik = { leg_r: { target: FRONT.slice(), weight: 1 }, bench_l: { target: REAR.slice(), weight: 1 } };
  p = B.armsHang(p, HANG); delete p.__armCost;
  p = H.fitLeg(p, 'r', contacts[0], FRONT, { rot: 0 });
  p = H.fitLeg(p, 'l', contacts[1], REAR, { rot: 0 });
  for (const j in p.ch) for (const c in p.ch[j]) if (typeof p.ch[j][c] === 'number') p.ch[j][c] = r1(L.wrap(p.ch[j][c]));
  return p;
}
const W = (p) => L.fk(p, contacts);
const kneeR = (p) => H.kneeOf(W(p), 'r');
// root height for a front-knee angle by bisection (knee flexion falls as the pelvis rises)
function rootFor(x, knee, pitch) {
  let a = 30, b = 105;
  for (let i = 0; i < 40; i++) { const y = (a + b) / 2; if (kneeR(pose([x, y, 0], pitch)) > knee) a = y; else b = y; }
  return r1((a + b) / 2);
}
// bottom: front knee about 95 (thigh about parallel), front shin about 10 degrees forward of vertical (root x by bisection)
const PITCH_TOP = +(process.env.PT || -8), PITCH_BOT = +(process.env.PB || -22), KNEE_BOT = +(process.env.KB || 104), SHIN = 12;
const shinFwd = (p) => { const w = W(p); return Math.atan2(w.knee_r.p[0] - w.ankle_r.p[0], w.knee_r.p[1] - w.ankle_r.p[1]) / R.DEG; };
let xa = -20, xb = 40, XB = 0;
for (let i = 0; i < 30; i++) { XB = (xa + xb) / 2; if (shinFwd(pose([XB, rootFor(XB, KNEE_BOT, PITCH_BOT), 0], PITCH_BOT)) > SHIN) xb = XB; else xa = XB; }
XB = r1(XB);
const YB = rootFor(XB, KNEE_BOT, PITCH_BOT);
// top: the pelvis rises over about the same spot (a little back), front knee soft; the rear leg must still reach the bench
const XT = r1(XB - 3), KNEE_TOP = +(process.env.KNEE_TOP || 14), YT = rootFor(XT, KNEE_TOP, PITCH_TOP);
const at = (f) => pose([r1(XT + (XB - XT) * f), r1(YT + (YB - YT) * f), 0], r1(PITCH_TOP + (PITCH_BOT - PITCH_TOP) * f));
const poses = { top: at(0), d25: at(0.25), d50: at(0.5), d75: at(0.75), bottom: at(1), settle: at(0.985), r50: at(0.5) };
const keyframes = [{ t: 0, pose: 'top' }, { t: 0.8, pose: 'top' }, { t: 1.25, pose: 'd25' }, { t: 1.7, pose: 'd50' }, { t: 2.15, pose: 'd75' }, { t: 2.6, pose: 'bottom' },
  { t: 2.75, pose: 'settle' }, { t: 2.9, pose: 'bottom' }, { t: 3.45, pose: 'r50' }, { t: 4.0, pose: 'top' }, { t: 5.0, pose: 'top' }];
const ex = M.module_(meta, contacts, poses, keyframes);
const step = { id: 'step', kind: 'box', center: [r1(FRONT_X + 4), 0, Z], size: [38, DEF, 26] };
ex.props = [benchProp, step, B.heldProp('r'), B.heldProp('l')];
const benchBox = { center: [EDGE_X - 60, 0, 0], size: [120, BENCH_H, 30] };
const HOLDS = [{ side: 'r', grip: 'handle' }, { side: 'l', grip: 'handle' }];
const db = B.dbLoop(ex, HOLDS, ['thigh', 'quad', 'buttock', 'pelvis', 'shank', 'calf', 'foot'], { box: benchBox });
// rear leg vs the bench: lowest point of the left shank/calf over the pad and the knee clearance from the bench end
let shinOverPad = 1e9, kneeY = 1e9;
const rep = H.loopReport(ex, { planted: ['leg_r', 'bench_l'], probe: (Wx) => {
  kneeY = Math.min(kneeY, Wx.knee_l.p[1]);
  for (let k = 0; k <= 10; k++) { const pnt = V.add(Wx.ankle_l.p, V.scale(V.sub(Wx.knee_l.p, Wx.ankle_l.p), k / 10)); if (pnt[0] < EDGE_X) shinOverPad = Math.min(shinOverPad, pnt[1] - (3.2 + 2 * k / 10) - BENCH_H); }
} });
const Wt = W(poses.top), Wb = W(poses.bottom);
const set = M.setKin(ex);
set('Deficit', 'setup', `Front foot on a ${DEF} cm step`); set('Deficit', 'peak', `Front hip ${r1(Wb.knee_r.p[1] - Wb.hip_r.p[1])} cm below the front knee at the bottom`);
set('Bench height', 'setup', `${BENCH_H} cm flat bench, rear ankle ${r1(REAR[0] - EDGE_X)} cm past its near edge`); set('Bench height', 'peak', 'Rear foot (laces) stays on the pad');
set('Stance length', 'setup', `${FRONT_X - REAR_X} cm between ankle centres (${FRONT_X - EDGE_X} cm from the bench edge to the front ankle; rig leg length 90 cm hip to floor)`); set('Stance length', 'peak', 'Unchanged');
set('Front knee flexion', 'setup', `≈${Math.round(H.kneeOf(Wt, 'r'))}°`); set('Front knee flexion', 'peak', `≈${Math.round(H.kneeOf(Wb, 'r'))}°, shin ≈${Math.round(shinFwd(poses.bottom))}° forward of vertical`);
set('Rear knee', 'setup', `≈${Math.round(H.kneeOf(Wt, 'l'))}°`); set('Rear knee', 'peak', `≈${Math.round(H.kneeOf(Wb, 'l'))}°, ${r1(Wb.knee_l.p[1])} cm above the floor (knee joint centre)`);
const lean = (w) => V.angle(V.sub(w.neck_c7.p, w.pelvis.p), [0, 1, 0]);
set('Trunk inclination', 'setup', `≈${Math.round(lean(Wt))}°`); set('Trunk inclination', 'peak', `≈${Math.round(lean(Wb))}° forward`);
set('Tempo', 'setup', 'Hold 0.8 s'); set('Tempo', 'peak', '1.8 s down, 0.3 s pause, 1.1 s up, 1.0 s reset');
console.log(`Dumbbell Bulgarian Split Squat from Deficit: rear ankle ${REAR}, root top [${XT},${YT}] bottom [${XB},${YB}], wrote ${L.write(ex)}\n  ${JSON.stringify(rep)}\n  ${JSON.stringify(db)} shinOverPad ${r1(shinOverPad)} rearKneeMinY ${r1(kneeY)} hipL ${poses.top.ch.hip_l.flex}..${poses.bottom.ch.hip_l.flex} dorsiL ${r1(H.dorsiOf(Wt, 'l'))}..${r1(H.dorsiOf(Wb, 'l'))}`);
if (rep.slide > 0.05) { console.error('FAIL: planted foot slides'); process.exitCode = 1; }
if (db.dbFloor < 0 || db.dbClear < -0.5 || db.dbBox < 0) { console.error('FAIL: dumbbell passes through the legs, the bench or the floor'); process.exitCode = 1; }
