// Dumbbell Straight Arm Twisting Sit-up.
// Supine, knees bent about 90 degrees, feet anchored (planted contacts). One dumbbell held by its ends in both
// hands, arms straight out from the chest (pointing at the ceiling while lying). Sit up, turn the chest and the straight
// arms to the right at the top, turn back and roll down; the next rep turns to the left. Body keys from b6-17 sitUpBody
// (as the crossed-body twist sit-up); the arms are solved once on the untwisted top key with the b7-14 two-hand dumbbell
// solve (wheelKey) and keep those channels (relative to the chest) on every key, so the dumbbell rides with the trunk.
const L = require('./lib');
const { V, r1, clone } = L;
const C = require('./families/core-a');
const F6 = require('./families/b6-17');
const F = require('./families/b7-40');
const B7 = require('./families/b7-14');
const G = require('./families/b6-06');
const B = require('./families/b8-44');
const meta = B.meta({
  id: 'dumbbell-straight-arm-twisting-sit-up', name: 'Dumbbell Straight Arm Twisting Sit-up', url: '',
  aliases: ['Weighted straight-arm twisting sit-up', 'Dumbbell sit-up with a twist', 'Straight-arm dumbbell rotation sit-up'],
  laterality: 'Bilateral (turns alternate sides)', side: 'bilateral',
  bodyPart: 'Waist (abdominals, obliques)', secondary: ['Hip flexors', 'Shoulders (hold the arms up)'], equipment: ['Dumbbell', 'Exercise mat (optional)'], difficulty: 'Intermediate',
  mechanics: 'Compound (trunk flexion and rotation)', plane: 'Multiplanar',
  muscles: { target: ['core', 'obliques*'], synergist: ['hip_flexors*'], stabilizer: ['ant_deltoid*', 'forearm_flexors*', 'quads*'] },
  notes: { core: 'The abdominals curl the trunk up and control the roll down.', 'obliques*': 'Turn the chest and the loaded arms to each side and back.', 'hip_flexors*': 'Pull the trunk up the last part of the sit-up with the feet anchored.', 'ant_deltoid*': 'Hold the straight arms up in front of the chest.', 'forearm_flexors*': 'Squeeze the dumbbell ends.', 'quads*': 'Steady the bent legs.' },
  breathing: ['Breathe out as you sit up and turn, breathe in as you roll down.', 'About 1.3 s up, 0.6 s turn, 1.8 s down per side'],
  rx: ['2-3', '8-12 (each turn counts)', '1.3-0.6-1.8 (up-turn-down, seconds)', '1-3 times a week', 'Heavier dumbbell; slower roll down'],
  phases: [['lie', 'Lie, arms straight up', 0, 0.5, 'inhale', 0.2, 'Lie on your back, knees bent about 90 degrees, feet anchored. Hold one dumbbell by its ends with straight arms over the chest.'],
    ['upR', 'Sit up', 0.5, 1.8, 'exhale', 1, 'Breathe out and curl up, head and shoulders first, keeping the arms straight out from the chest.'],
    ['twistR', 'Turn right', 1.8, 2.4, 'exhale', 0.9, 'At the top, turn the chest and the straight arms to the right.'],
    ['downR', 'Turn back and roll down', 2.4, 4.2, 'inhale', 0.5, 'Turn back to the middle and roll down slowly, low back first, head last.'],
    ['rest1', 'Rest', 4.2, 4.6, 'natural', 0.2, 'Brief rest with the arms over the chest.'],
    ['upL', 'Sit up', 4.6, 5.9, 'exhale', 1, 'Curl up again.'],
    ['twistL', 'Turn left', 5.9, 6.5, 'exhale', 0.9, 'Turn the chest and the straight arms to the left.'],
    ['downL', 'Turn back and roll down', 6.5, 8.3, 'inhale', 0.5, 'Turn back to the middle and roll down slowly.'],
    ['rest2', 'Rest', 8.3, 8.7, 'natural', 0.2, 'Rest, then repeat.']],
  mistakes: [['Swinging the arms instead of turning the trunk', 'The arms stay straight out from the chest; the chest turns them.'], ['Pulling with the hip flexors and arching the back', 'Curl up one segment at a time, chin slightly tucked.'], ['Dropping back down', 'Roll down slowly, low back first.']],
  kin: [['Trunk', 'From lying to about 70-80 degrees from the floor (clinical opinion; sit-up mechanics, Escamilla 2006)', ['escamilla2006']], ['Trunk rotation', 'About 30-40 degrees each way at the top (clinical opinion)'], ['Arms', 'Straight, perpendicular to the chest, holding the dumbbell (clinical opinion)'], ['Hip flexion', 'Increases as the trunk rises (clinical opinion)'], ['Tempo', 'About 1.3 s up, 0.6 s turn, 1.8 s down (clinical opinion)']],
  sources: ['escamilla2006', 'axler1997', 'mcgill1998'],
  safety: { cautions: ['Low back pain or a disc problem: repeated loaded flexion and twisting may not suit you; choose a crunch or an anti-rotation exercise.', 'The dumbbell load is user-chosen: pick a weight you can control.'], modify: ['No dumbbell, arms straight.'], regressions: ['Straight-arm sit-up without the twist.', 'Crunch with a twist.'], progressions: ['Heavier dumbbell.', 'Pause 1 s in each turn.'] },
  camera: 'threeQuarter', planted: ['leg_r', 'leg_l'], still: ['ankle_r', 'ankle_l'],
  guides: [{ id: 'dbPath', kind: 'path', joint: 'wrist_r', from: 0.5, to: 2.4, label: 'Up, then the arms turn with the chest' }],
});
const LEN = 28, GAP = 23, REACH = +(process.env.REACH ?? 54), UPF = +(process.env.UPF ?? 0.5);
const FP = C.plantFeet(C.lie({ kneeFlex: 90, headRest: 'floor' }).pose, 88);
const lie = FP.pose, NECK0 = r1(lie.ch.neck_c7.flex + lie.ch.head_c1.flex);
const body = F6.sitUpBody(FP, NECK0);
const ROT = 34; // sitUpBody: positive rot turns the chest to the left
const K = {
  lie: { l5: 0, t12: 0, t6: 0, neck: null, pitch: 0 },
  curl: { l5: 3, t12: 12, t6: 16, neck: 30, pitch: 1 },
  rise: { l5: 20, t12: 20, t6: 17, neck: 26, fromFloor: 40 },
  top: { l5: 28, t12: 17, t6: 12, neck: 18, fromFloor: 74 },
  lower: { l5: 32, t12: 22, t6: 16, neck: 22, fromFloor: 45 },
  lowBack: { l5: 8, t12: 16, t6: 17, neck: 28, pitch: 0 },
};
// arms: solved on the untwisted top key; dumbbell centre REACH cm out from mid-shoulders, tipped UPF toward the head
const top0 = body(K.top);
for (const s of ['r', 'l']) top0.ch[`sc_${s}`] = { protract: 10, elevate: 4 };
const W0 = L.fk(top0, FP.contacts);
const mid = V.scale(V.add(W0.shoulder_r.p, W0.shoulder_l.p), 0.5), u = V.norm(V.sub(W0.neck_c7.p, W0.pelvis.p)), w = V.norm(V.sub(W0.shoulder_r.p, W0.shoulder_l.p)), v = V.norm(V.cross(u, w));
const fwd = V.norm(V.add(v, V.scale(u, UPF)));
const seedP = clone(top0); for (const s of ['r', 'l']) { seedP.ch[`shoulder_${s}`] = { plane: 80, elev: 112, axial: 0 }; seedP.ch[`elbow_${s}`] = { flex: 8 }; seedP.ch[`wrist_${s}`] = { pron: 90, flex: 0, dev: 0 }; }
const arms = B7.wheelKey(seedP, V.add(mid, V.scale(fwd, REACH)), w, V.norm(V.cross(fwd, w)), seedP, { gap: GAP, flex: 6 });
const armErr = arms.__err;
const withArms = (q) => { for (const j of ['shoulder', 'elbow', 'wrist', 'sc']) for (const s of ['r', 'l']) q.ch[`${j}_${s}`] = clone(arms.ch[`${j}_${s}`]); return q; };
const poses = {}; for (const [n, k] of Object.entries(K)) poses[n] = withArms(body(k));
poses.twistR = withArms(body(Object.assign({}, K.top, { rot: -ROT }))); poses.twistRH = withArms(body(Object.assign({}, K.top, { rot: -ROT - 1.5, fromFloor: 74.5 })));
poses.twistL = withArms(body(Object.assign({}, K.top, { rot: ROT }))); poses.twistLH = withArms(body(Object.assign({}, K.top, { rot: ROT + 1.5, fromFloor: 74.5 })));
F.liftAll(poses, 0.3);
const keyframes = F.byPhases(meta, 'lie', [['lie', 'lie'], ['upR', 'top', 'curl', 'rise'], ['twistR', 'twistRH', 'twistR'], ['downR', 'lie', 'top', 'lower', 'lowBack'], ['rest1', 'lie'],
  ['upL', 'top', 'curl', 'rise'], ['twistL', 'twistLH', 'twistL'], ['downL', 'lie', 'top', 'lower', 'lowBack'], ['rest2', 'lie']]);
const ex = C.buildModule(meta, poses, keyframes, FP.contacts);
ex.props = [{ id: 'mat', kind: 'mat', center: [-10, 0, 0], size: [190, 0.6, 66] }, { id: 'db', kind: 'dumbbell', size: [LEN, 11, 11], attach: { joint: 'wrist_r', with: 'wrist_l', grip: 'handle' } }];
F.hipMeasure(ex, 4, 4);
const rep = C.scan(ex, { trunk: (W) => C.trunkFromFloor(W) });
let clr = { d: 1e9 }, dbFloor = 1e9;
const tl = L.R.buildTimeline(ex);
for (let i = 0; i <= 400; i++) { const t = (i / 400) * tl.duration, W = L.R.evalPose(L.rig, tl.pose(t), ex.contacts); const c = B7.wheelClear(W, LEN); if (c.d < clr.d) clr = { d: +c.d.toFixed(2), what: c.what, t: +t.toFixed(2) }; dbFloor = Math.min(dbFloor, ...['r', 'l'].map((s) => G.gripPt(W, s)[1])); }
rep.dbClear = clr; rep.gripMinY = r1(dbFloor);
const Wt = L.fk(poses.twistRH, FP.contacts), set = F.setKin(ex), d = F.deg, pk = poses.twistRH, Wl = L.fk(poses.lie, FP.contacts);
const rot = Math.abs(pk.ch.spine_l5.rot + pk.ch.spine_t12.rot + pk.ch.spine_t6.rot);
set('Trunk', 'Lying, arms straight over the chest', `${d(C.trunkFromFloor(Wt))} from the floor`);
set('Trunk rotation', 'Facing the ceiling', `${d(rot)} each way (thoracic)`);
set('Arms', `Elbows ${d(B7.elbowAng(Wl))}, dumbbell held by its ends over the chest`, 'Unchanged relative to the chest (they turn with it)');
set('Hip flexion', d(poses.lie.ch.hip_r.flex), `${d(pk.ch.hip_r.flex)} at the top`);
set('Tempo', 'Rest 0.5 s', '1.3 s up, 0.6 s turn, 1.8 s down per side; 8.7 s loop');
F.finish(meta.exercise.name, ex, rep, [armErr > 1.5 && `grips off target ${armErr}`, clr.d < -0.3 && `dumbbell clearance ${JSON.stringify(clr)}`, dbFloor < 3 && 'hands at the floor']);
console.log('  armErr', armErr, 'rot', rot);
