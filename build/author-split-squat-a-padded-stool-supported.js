// Split Squat, Padded Stool Supported:
// a rear-foot-supported split squat: the top of the left foot (laces) rests on a padded stool (45 cm) behind,
// the right foot is planted about a leg length ahead, the hands rest on the hips. The pelvis drops until the front thigh
// is about parallel, then rises. Both feet stay planted (constant IK targets and foot orientations: the rear foot lies
// upside down on the stool top). Authored right leg in front (the player mirrors). Same solve as
// author-elevated-split-squat.js with the stool (a box prop) in place of the bench.
const L = require('./lib');
const { R, V, Q, r1, clone } = L;
const H = require('./families/hips');
const B = require('./families/b3-legs');
const F7 = require('./families/b7-22');
const K = require('./families/b8-52');
const ID = 'split-squat-a-padded-stool-supported';
const meta = F7.meta({
  id: ID, name: 'Split Squat, Padded Stool Supported', url: K.GV(13058, ID), refTitle: 'Split Squat a padded stool Supported',
  aliases: ['Rear-foot-elevated split squat on a stool', 'Stool Bulgarian split squat', 'Stool-supported split squat'], bodyPart: 'Thighs (quadriceps)', secondary: ['Hips (glutes, adductors)', 'Calves'],
  equipment: ['Padded stool'], difficulty: 'Intermediate', mechanics: 'Compound (single-leg-dominant knee and hip flexion, rear foot supported)', plane: 'Sagittal', side: 'right', cam: 'threeQuarter',
  camPresets: { threeQuarter: { yaw: 50, pitch: 12, label: '3/4' }, side: { yaw: 0, pitch: 4, label: 'Side' } },
  muscles: { target: ['quads_r', 'glute_max_r'], synergist: ['adductors_r', 'hamstrings_r', 'calves_r'], stabilizer: ['glute_med_r', 'core', 'spinal_extensors_r', 'spinal_extensors_l', 'quads_l'], lengthened: ['hip_flexors_l'] },
  notes: { quads_r: 'The front leg does most of the work in the rear-foot-elevated split squat (clinical opinion).', glute_max_r: 'Extends the front hip out of the bottom (clinical opinion).', glute_med_r: 'Holds the front knee over the foot and the pelvis level (clinical opinion).', hip_flexors_l: 'Stretched on the supported rear leg (clinical opinion).' },
  breathing: { pattern: 'Breathe in on the way down, out on the way up.', cadence: 'About 2 s down, 1 s up' },
  rx: { sets: '2-3 per leg', reps: '8-12', tempo: '2-0-1-0', rest: '60-90 s', load: 'Bodyweight', progression: 'Hold dumbbells at the sides' },
  phases: [
    { id: 'setup', label: 'Top', end: 0.8, cue: 'Laces of the back foot on the stool, front foot a long step ahead, hands on the hips, chest tall.', w: 0.3 },
    { id: 'lower', label: 'Lower', end: 2.6, breath: 'inhale', cue: 'Drop the back knee straight down until the front thigh is about parallel.', w: 0.9 },
    { id: 'bottom', label: 'Bottom', end: 2.9, breath: 'hold', cue: 'Front knee over the foot, chest tall.', w: 1 },
    { id: 'rise', label: 'Rise', end: 4.0, breath: 'exhale', cue: 'Drive through the front heel to stand tall.', w: 0.9 },
    { id: 'reset', label: 'Top', end: 5.0, cue: 'Reset and repeat; switch legs after the set.', w: 0.3 },
  ],
  mistakes: [['Front foot too close to the stool', 'Step far enough that the front shin stays near vertical.'], ['Front knee caving in', 'Keep the knee over the second toe.'], ['Pushing off the back foot', 'The back foot only balances; the front leg works.'], ['Leaning far forward', 'Chest tall, slight forward lean only.']],
  kin: [['Stool height', 'About knee height, 40-50 cm (clinical opinion)', []], ['Stance length', 'About a leg length between the feet (clinical opinion)', []], ['Front knee flexion', 'About 90-100 degrees at the bottom, thigh about parallel (clinical opinion)', []], ['Rear knee', 'Bends toward the floor, not touching (clinical opinion)', []], ['Trunk inclination', 'Slight forward lean (clinical opinion)', []], ['Tempo', 'About 2 s down and 1 s up (clinical opinion)', []]],
  safety: { cautions: ['Use a stable stool that cannot roll or tip.', 'Knee pain: shallower range.', 'Balance: hold a wall or rack beside you.'], modify: ['Lower stool or a step.'], regressions: ['Split squat with both feet on the floor.'], progressions: ['Dumbbells at the sides.', 'Front-foot-elevated deficit.'] },
  act: { quads_r: [0.05, 0.65], glute_max_r: [0.05, 0.55], adductors_r: [0.03, 0.3], hamstrings_r: [0.03, 0.25], calves_r: [0.05, 0.2], glute_med_r: [0.05, 0.3], core: [0.08, 0.2], spinal_extensors_r: [0.08, 0.2], spinal_extensors_l: [0.08, 0.2], quads_l: [0.03, 0.15], hip_flexors_l: [0.02, 0.05] },
  cite: [],
  guides: [{ id: 'hipPath', kind: 'path', joint: 'pelvis', from: 0.8, to: 2.6, label: 'Hips drop straight down' }],
  checks: { plantedContacts: ['leg_r', 'bench_l'], stillJoints: [] },
});

const BENCH_H = 45, TOE = 6;
const REAR_PITCH = +(process.env.REAR_PITCH || 162);   // rear foot pitched over: toes back and a little down, laces on the pad
const FRONT_X = +(process.env.FRONT_X || 42), REAR_X = -42, Z = 9;
// contacts: front foot flat; rear foot laces down on the bench
const footQ = (pitch, yaw) => Q.mul(L.footRot(yaw), Q.axis([0, 0, 1], -pitch));
const contacts = [H.legC('r', { rot: footQ(0, -TOE) }), Object.assign(H.legC('l', { rot: footQ(REAR_PITCH, 0), id: 'bench_l', label: 'Left foot (on the stool)', pole: [1, -0.4, -0.1] }))];
const st = L.POSES.standing({ stance: Z, toeOut: TOE }).pose;
// rear ankle height: the lowest point of the pitched foot shape rests on the pad. The skinned foot sits about 0.6-0.8 cm higher
// than the rig ellipsoid in this orientation (measured over the pad with b2/scratch/legs/footmesh.mjs), so it is lowered by that.
const MESH_DORSUM = 0.6;
const REAR = (() => {
  const p = clone(st); p.ik = { bench_l: { target: [REAR_X, 50, -Z], weight: 1 } };
  const lp = H.lowPoint(L.fk(p, contacts), 'foot_l');
  return [REAR_X, r1(50 - (lp[1] - BENCH_H) - MESH_DORSUM), -Z];
})();
const FRONT = [FRONT_X, L.ANKLE_H, Z];
// bench: seat end toward the athlete, its near edge just behind the rear ankle (the front of the ankle overhangs the edge)
const EDGE_X = REAR_X - 3;
const benchProp = { id: 'stool', kind: 'box', center: [EDGE_X - 18, 0, 0], size: [36, BENCH_H, 36], color: '#4a4f57' };
const STOOL_BACK = EDGE_X - 36;

const HIPS = (p) => H.handsOnHips(p);
function pose(root, pitch) {
  let p = clone(st);
  p.root.pos = root.slice(); p.root.rot = { pitch };
  p.ch.spine_l5 = { rot: 0, flex: -2, latFlex: 0 }; p.ch.spine_t12 = { rot: 0, flex: 0, latFlex: 0 }; p.ch.spine_t6 = { rot: 0, flex: 1, latFlex: 0 };
  const lean = -pitch - 1; p.ch.neck_c7 = { rot: 0, flex: r1(-lean * 0.4) }; p.ch.head_c1 = { rot: 0, flex: r1(-lean * 0.45) };
  p.ik = { leg_r: { target: FRONT.slice(), weight: 1 }, bench_l: { target: REAR.slice(), weight: 1 } };
  p = HIPS(p);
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
const PITCH_TOP = +(process.env.PT || -8), PITCH_BOT = +(process.env.PB || -20), KNEE_BOT = 95, SHIN = 10;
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
const ex = H.module_(meta, contacts, poses, keyframes);
ex.props = [benchProp];
// rear leg vs the bench: lowest point of the left shank/calf over the pad and the knee clearance from the bench end
let shinOverPad = 1e9, kneeY = 1e9;
const rep = H.loopReport(ex, { planted: ['leg_r', 'bench_l'], probe: (Wx) => {
  kneeY = Math.min(kneeY, Wx.knee_l.p[1]);
  for (let k = 0; k <= 10; k++) { const pnt = V.add(Wx.ankle_l.p, V.scale(V.sub(Wx.knee_l.p, Wx.ankle_l.p), k / 10)); if (pnt[0] < EDGE_X && pnt[0] > STOOL_BACK) shinOverPad = Math.min(shinOverPad, pnt[1] - (3.2 + 2 * k / 10) - BENCH_H); }
} });
const Wt = W(poses.top), Wb = W(poses.bottom);
const set = H.setKin(ex);
set('Stool height', 'setup', `${BENCH_H} cm padded stool, rear ankle ${r1(REAR[0] - EDGE_X)} cm past its near edge`); set('Stool height', 'peak', 'Rear foot (laces) stays on the stool');
set('Stance length', 'setup', `${FRONT_X - REAR_X} cm between ankle centres (${FRONT_X - EDGE_X} cm from the stool edge to the front ankle)`); set('Stance length', 'peak', 'Unchanged');
set('Front knee flexion', 'setup', `≈${Math.round(H.kneeOf(Wt, 'r'))}°`); set('Front knee flexion', 'peak', `≈${Math.round(H.kneeOf(Wb, 'r'))}°, shin ≈${Math.round(shinFwd(poses.bottom))}° forward of vertical`);
set('Rear knee', 'setup', `≈${Math.round(H.kneeOf(Wt, 'l'))}°`); set('Rear knee', 'peak', `≈${Math.round(H.kneeOf(Wb, 'l'))}°, ${r1(Wb.knee_l.p[1])} cm above the floor (knee joint centre)`);
const lean = (w) => V.angle(V.sub(w.neck_c7.p, w.pelvis.p), [0, 1, 0]);
set('Trunk inclination', 'setup', `≈${Math.round(lean(Wt))}°`); set('Trunk inclination', 'peak', `≈${Math.round(lean(Wb))}° forward`);
set('Tempo', 'setup', 'Hold 0.8 s'); set('Tempo', 'peak', '1.8 s down, 0.3 s pause, 1.1 s up, 1.0 s reset');
ex.checks.measure = { name: 'kneeFlexion', min: Math.floor(H.kneeOf(Wb, 'r') - 6), max: Math.ceil(Math.max(H.kneeOf(Wb, 'r'), H.kneeOf(Wb, 'l')) + 6) };
L.write(ex);
console.log(`Split Squat (stool): rear ankle ${REAR}, root top [${XT},${YT}] bottom [${XB},${YB}], wrote ${L.write(ex)}\n  ${JSON.stringify(rep)}\n  shinOverPad ${r1(shinOverPad)} rearKneeMinY ${r1(kneeY)} hipL ${poses.top.ch.hip_l.flex}..${poses.bottom.ch.hip_l.flex} dorsiL ${r1(H.dorsiOf(Wt, 'l'))}..${r1(H.dorsiOf(Wb, 'l'))}`);
if (rep.slide > 0.05) { console.error('FAIL: planted foot slides'); process.exitCode = 1; }
const viol = require('./families/b6-12').limits(poses);
if (viol.length || rep.floor < -0.5 || shinOverPad < -0.5) { console.error(`FAIL: limits ${viol} floor ${rep.floor} shin over pad ${shinOverPad}`); process.exitCode = 1; }
