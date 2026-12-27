// Dumbbell Contralateral Glute Dominant Bulgarian Split Squat:
// rear (left) foot laces down on a flat bench, right foot a long step ahead. One dumbbell in
// the LEFT hand (opposite the front leg) hanging at arm's length, the right arm hanging free. Lean the chest forward with
// a flat back and lower until the front thigh is about parallel, hips back; drive up through the front heel. Authored
// right leg in front (the player mirrors). Stance, lean and rear-foot contact exactly as
// author-dumbbell-goblet-glute-dominant-bulgarian-split-squat.js; arms hang via b3-legs armsHang.
const L = require('./lib');
const { R, V, Q, r1, clone } = L;
const H = require('./families/hips');
const B = require('./families/b3-legs');
const X = require('./families/b8-19');
const meta = X.meta({
  id: 'dumbell-contralateral-glute-dominant-bulgarian-split-squat', name: 'Dumbbell Contralateral Glute Dominant Bulgarian Split Squat', url: '',
  aliases: ['Contralateral-loaded Bulgarian split squat, forward lean', 'Offset dumbbell rear-foot-elevated split squat (glute bias)', 'Single dumbbell Bulgarian split squat, opposite hand'],
  bodyPart: 'Hips (glutes)', secondary: ['Thighs (quadriceps, hamstrings)', 'Core (anti-lean)', 'Forearms (grip)'], equipment: ['Dumbbell (one)', 'Flat bench'],
  difficulty: 'Intermediate', mechanics: 'Compound (hip, knee and ankle, single leg)', plane: 'Sagittal', laterality: 'Unilateral', side: 'right',
  muscles: { target: ['glute_max_r', 'quads_r'], synergist: ['hamstrings_r', 'adductors_r', 'glute_med_r'], stabilizer: ['spinal_extensors_r', 'spinal_extensors_l', 'obliques_r', 'core', 'hip_flexors_l', 'forearm_flexors_l', 'upper_traps_l'], lengthened: ['hip_flexors_l', 'glute_max_r'] },
  notes: { glute_max_r: 'Main target: the forward lean and long stance flex the front hip more (clinical opinion; a longer step shifted demand toward the hip in the split squat, Song 2023).', quads_r: 'Straighten the front knee.', hamstrings_r: 'Help extend the front hip in the lean.', adductors_r: 'Help extend the hip from the bottom.', glute_med_r: 'Works harder to keep the pelvis level with the load in the opposite hand (Mausehund 2019 measured contralateral loading in split squats).', spinal_extensors_r: 'Hold the flat back in the lean.', spinal_extensors_l: 'Hold the flat back in the lean.', obliques_r: 'Resist the side bend toward the loaded hand.', core: 'Balance on a narrow base.', hip_flexors_l: 'Stretched on the rear leg.', forearm_flexors_l: 'Grip the dumbbell.', upper_traps_l: 'Carry the dumbbell.' },
  breathing: ['Breathe in as you lower, out as you drive up.', 'About 1.8 s down, 1.1 s up'],
  rx: ['3', '8-12 per leg', '2-0-1-0', '2 times a week', 'Heavier dumbbell; keep the hips level.'],
  phases: [['setup', 'Split stance, dumbbell in the opposite hand', 0, 0.8, 'inhale', 0.25, 'Rear foot laces down on the bench, front foot a long step ahead. Hold one dumbbell in the hand opposite the front leg, arm long; lean the chest a little forward with a flat back.'],
    ['lower', 'Lower, hips back', 0.8, 2.6, 'inhale', 0.7, 'Bend the front knee and push the hips back as the chest leans forward, until the front thigh is about parallel. Hips stay level.'],
    ['bottom', 'Bottom', 2.6, 2.9, 'hold', 0.75, 'Brief pause; front heel down, dumbbell hanging straight.'],
    ['rise', 'Drive up', 2.9, 4.0, 'exhale', 0.85, 'Drive through the front heel and stand back up to the leaning start.'],
    ['reset', 'Reset', 4.0, 5.0, 'natural', 0.25, 'Re-brace and repeat; switch the leg and the hand each set.']],
  mistakes: [['Hips tilting or twisting toward the dumbbell', 'Brace and keep the pelvis level and square.'], ['Pushing off the rear foot', 'The front leg does the work; the rear foot just rests.'], ['Rounding the back in the lean', 'Hinge from the hips with a long, flat back.'], ['Front heel lifting', 'Step the front foot further forward.']],
  kin: [['Bench height', 'Knee-height bench (clinical opinion)', []], ['Stance length', 'Long stance and forward lean bias the glutes (clinical opinion; Song 2023)', ['song2023']], ['Front knee flexion', 'Thigh about parallel at the bottom, about 90-100 degrees (clinical opinion)', []], ['Rear knee', 'Bent and just above the floor at the bottom (clinical opinion)', []], ['Trunk inclination', 'About 30-40 degrees forward with a flat back (clinical opinion)', []], ['Load', 'Contralateral loading raised gluteus medius activity of the working leg in the split squat (Mausehund 2019)', ['mausehund2019']], ['Tempo', 'About 2 s down and 1 s up (clinical opinion)', []]],
  sources: ['song2023', 'mausehund2019'],
  safety: { cautions: ['Knee pain: shorten the range.', 'Use a stable bench.'], modify: ['Hold a support with the free hand.'], regressions: ['Split squat with the rear foot on the floor.', 'Bodyweight Bulgarian split squat.'], progressions: ['Heavier dumbbell.', 'Pause 2 s at the bottom.'] },
  camera: 'threeQuarter', cameraOver: { side: { yaw: 0, pitch: 6, label: 'Side' }, threeQuarter: { yaw: 135, pitch: 14, label: '3/4 (loaded side)' } },
  guides: [{ id: 'hipPath', kind: 'path', joint: 'pelvis', from: 0.8, to: 2.6, label: 'Hips back and down' }],
  planted: ['leg_r', 'bench_l'], still: ['ankle_r', 'ankle_l', 'toe_r', 'toe_l'], measure: 'kneeFlexion',
});
const BENCH_H = 45, TOE = 6;
const REAR_PITCH = +(process.env.REAR_PITCH || 162);   // rear foot pitched over: toes back and a little down, laces on the pad
const FRONT_X = +(process.env.FRONT_X || 52), REAR_X = -42, Z = 9;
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
const FRONT = [FRONT_X, L.ANKLE_H, Z];
// bench: seat end toward the athlete, its near edge just behind the rear ankle (the front of the ankle overhangs the edge)
const EDGE_X = REAR_X - 3;
const benchProp = { id: 'bench', kind: 'bench', center: [EDGE_X - 20, 0, 0], size: [40, 45, 30], backAngle: 0, backLength: 80, backSide: -1 };

const HANG = { out: +(process.env.OUT ?? 11) };
function pose(root, pitch) {
  let p = clone(st);
  p.root.pos = root.slice(); p.root.rot = { pitch };
  p.ch.spine_l5 = { rot: 0, flex: -2, latFlex: 0 }; p.ch.spine_t12 = { rot: 0, flex: 0, latFlex: 0 }; p.ch.spine_t6 = { rot: 0, flex: 1, latFlex: 0 };
  const lean = -pitch - 1; p.ch.neck_c7 = { rot: 0, flex: r1(-lean * 0.4) }; p.ch.head_c1 = { rot: 0, flex: r1(-lean * 0.45) };
  p.ik = { leg_r: { target: FRONT.slice(), weight: 1 }, bench_l: { target: REAR.slice(), weight: 1 } };
  p = B.armsHang(p, HANG); delete p.__armCost; delete p.__err; delete p.__cost;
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
const PITCH_TOP = +(process.env.PT || -14), PITCH_BOT = +(process.env.PB || -38), KNEE_BOT = 95, SHIN = +(process.env.SHIN || 3);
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
const ex = X.H.assemble(meta, { contacts, poses, keyframes, props: [benchProp, B.heldProp('l')] });
const benchBox = { center: [EDGE_X - 60, 0, 0], size: [120, BENCH_H, 30] };
const HOLDS = [{ side: 'l', grip: 'handle' }];
const db = B.dbLoop(ex, HOLDS, ['thigh', 'quad', 'buttock', 'pelvis', 'shank', 'calf', 'foot'], { box: benchBox });
// rear leg vs the bench: lowest point of the left shank/calf over the pad and the knee clearance from the bench end
let shinOverPad = 1e9, kneeY = 1e9;
const rep = H.loopReport(ex, { planted: ['leg_r', 'bench_l'], probe: (Wx) => {
  kneeY = Math.min(kneeY, Wx.knee_l.p[1]);
  for (let k = 0; k <= 10; k++) { const pnt = V.add(Wx.ankle_l.p, V.scale(V.sub(Wx.knee_l.p, Wx.ankle_l.p), k / 10)); if (pnt[0] < EDGE_X) shinOverPad = Math.min(shinOverPad, pnt[1] - (3.2 + 2 * k / 10) - BENCH_H); }
} });
const Wt = W(poses.top), Wb = W(poses.bottom);
const lean = (w) => V.angle(V.sub(w.neck_c7.p, w.pelvis.p), [0, 1, 0]);
X.H.kin(ex, {
  'Bench height': [`${BENCH_H} cm flat bench, rear foot laces down`, 'Rear foot stays on the pad'],
  'Stance length': [`${FRONT_X - REAR_X} cm between ankle centres`, 'Unchanged'],
  'Front knee flexion': [`≈${Math.round(H.kneeOf(Wt, 'r'))}°`, `≈${Math.round(H.kneeOf(Wb, 'r'))}°, shin ≈${Math.round(shinFwd(poses.bottom))}° forward of vertical`],
  'Rear knee': [`≈${Math.round(H.kneeOf(Wt, 'l'))}°`, `≈${Math.round(H.kneeOf(Wb, 'l'))}°, ${r1(Wb.knee_l.p[1])} cm above the floor (knee joint centre)`],
  'Trunk inclination': [`≈${Math.round(lean(Wt))}°`, `≈${Math.round(lean(Wb))}° forward (flat back)`],
  Load: ['One dumbbell in the left hand (opposite the front leg), arm hanging', `Hangs straight down beside the legs; ≥${db.dbClear} cm from the legs, ${db.dbFloor} cm above the floor at the lowest`],
  Tempo: ['Hold 0.8 s', '1.8 s down, 0.3 s pause, 1.1 s up, 1.0 s reset'],
});
const fails = [];
if (rep.slide > 0.05) fails.push('planted foot slides');
if (db.dbFloor < 0 || db.dbClear < -0.5 || db.dbBox < 0) fails.push(`dumbbell clearance ${JSON.stringify(db)}`);
X.H.finish(ex, meta, { pad: 4, extra: { db, shinOverPad: r1(shinOverPad), rearKneeMinY: r1(kneeY) }, fails });
