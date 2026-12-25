// Side Lying Single Leg Kick:
// lying on the left side on a mat, head resting on the outstretched left arm, right hand on the mat in front
// of the chest (planted contact), hips stacked, the bottom leg long on the mat and angled slightly forward. The top
// (right) leg lifts to about hip height and kicks forward to about 70 degrees of hip flexion with a small double pulse
// (foot flexed), then sweeps back behind the body to about 15 degrees of extension (toes pointed); the pelvis stays
// stacked and still. Body, hand and mat from author-side-lying-scissors.js. Authored lying on the left side (right leg
// working); the player mirrors it.
const L = require('./lib');
const { R, V, rig, r1, clone } = L;
const HP = require('./families/hips');
const H = require('./families/b7-33');

const m = H.meta({
  id: 'side-lying-single-leg-kick', name: 'Side Lying Single Leg Kick', url: '',
  aliases: ['Pilates side kick', 'Side-lying leg swing', 'Side kick front and back'],
  bodyPart: 'Thighs (hip flexors, hamstrings)', secondary: ['Hips (glutes)', 'Core'], equipment: ['Mat'], difficulty: 'Beginner',
  mechanics: 'Isolation (hip)', plane: 'Sagittal', laterality: 'Unilateral', side: 'right',
  muscles: { target: ['hip_flexors_r', 'glute_max_r', 'glute_med_r'], synergist: ['quads_r', 'hamstrings_r', 'adductors_r'], stabilizer: ['core', 'obliques*', 'glute_med_l'] },
  notes: { hip_flexors_r: 'Swing the top leg forward against its own weight and stop it at about 70 degrees.', glute_max_r: 'Sweep the leg back behind the body.',
    glute_med_r: 'Holds the top leg up at hip height through the whole kick (side-lying hip abduction work, Distefano 2009).', quads_r: 'Keep the knee straight.',
    core: 'Keeps the pelvis stacked and still while the leg swings; side-lying positions load the lateral trunk (Escamilla 2016).' },
  breathing: ['Inhale as the leg kicks forward (two pulses), exhale as it sweeps back.', 'About 1 s forward with two pulses, 1 s back'],
  rx: ['2', '8-12 per side', 'Controlled; no momentum', '2-3 times a week', 'Add an ankle weight, or lift the bottom leg too'],
  phases: [['setup', 'Lying on the side', 0, 0.6, 'natural', 0.12, 'Lie on the left side, head on the arm, right hand on the mat in front, hips stacked.'],
    ['lift', 'Lift the top leg', 0.6, 1.1, 'natural', 0.4, 'Lift the top leg to hip height, foot flexed.'],
    ['kick', 'Kick forward, pulse', 1.1, 2.2, 'inhale', 0.85, 'Kick the leg forward and pulse twice, keeping the pelvis still.'],
    ['sweep', 'Sweep back', 2.2, 3.2, 'exhale', 0.75, 'Point the toes and sweep the leg back behind you without arching the back.'],
    ['lower', 'Lower', 3.2, 3.8, 'natural', 0.2, 'Bring the leg back to the middle and lower it.'],
    ['reset', 'Reset', 3.8, 4.3, 'natural', 0.12, 'Rest the legs stacked.']],
  mistakes: [['Pelvis rolling back with the kick', 'Keep the hips stacked; make the kick smaller.'], ['Arching the low back on the sweep back', 'Brace and stop the leg just behind the body.'],
    ['Top leg dropping onto the bottom leg', 'Keep it at hip height the whole time.'], ['Swinging fast', 'Control both directions.']],
  kin: [['Leg lift', 'Top leg at about hip height (common Pilates coaching)', []], ['Kick range', 'About 70 degrees forward, 10-20 degrees back (common Pilates coaching)', []],
    ['Pelvis', 'Stacked and still (common coaching)', []], ['Tempo', 'Controlled (clinical opinion)', []]],
  sources: ['distefano2009', 'escamilla2016'],
  safety: { modify: ['Low back discomfort: keep the back sweep small.', 'Neck discomfort: rest the head on a folded towel.'], regressions: ['Smaller kicks.', 'Bend the bottom knee for a wider base.'], progressions: ['Ankle weight.', 'Lift both legs.'] },
  camera: 'top', cameraOver: { top: { yaw: 10, pitch: 65, label: 'Top' } },
  guides: [{ id: 'footPath', kind: 'path', joint: 'ankle_r', from: 1.1, to: 3.2, label: 'Kick front and back' }],
  planted: ['arm_r'], still: ['pelvis'], measure: 'hipFlexion',
});
const ROT = { yaw: -90, roll: -90 };
const zero = () => ({ rot: 0, flex: 0, latFlex: 0 });
function body() {
  return { root: { pos: [0, 20, 0], rot: { ...ROT } }, ch: {
    spine_l5: zero(), spine_t12: zero(), spine_t6: zero(), neck_c7: { rot: 0, flex: 4, latFlex: -12 }, head_c1: { rot: 0, flex: 4, latFlex: -10 },
    sc_r: { protract: 8, elevate: 0 }, sc_l: { protract: 0, elevate: 12 },
    shoulder_l: { plane: 80, elev: 168, axial: 0 }, elbow_l: { flex: 12 }, wrist_l: { pron: 0, flex: 0, dev: 0 },
    shoulder_r: { plane: 60, elev: 40, axial: 0 }, elbow_r: { flex: 40 }, wrist_r: { pron: 0, flex: 0, dev: 0 },
    hip_l: { flex: 4, abd: 0, rot: 0 }, knee_l: { flex: 4 }, ankle_l: { dorsi: -20 },
    hip_r: { flex: 0, abd: 0, rot: 0 }, knee_r: { flex: 2 }, ankle_r: { dorsi: -20 } } };
}
// Waist sags to the mat; pelvis, bottom shoulder and bottom leg rest on the mat (as the hip abduction author)
const base = L.solvePose(body(), ['root.pos.1', 'ch.spine_l5.latFlex', 'ch.spine_t12.latFlex', 'ch.spine_t6.latFlex', 'ch.hip_l.abd', 'ch.hip_l.flex'], [
  (W) => [(HP.bottomOf(W, 'pelvis') - 0.6) * 3, HP.bottomOf(W, 'deltoid_l') * 3, (HP.bottomOf(W, 'thigh_l') - 0.4) * 2, Math.min(0, HP.bottomOf(W, 'thigh_l') - 0.1) * 8, (HP.bottomOf(W, 'shank_l') - 0.6) * 2, Math.min(0, HP.bottomOf(W, 'foot_l')) * 4,
    ...['ribcage', 'chest', 'abdomen', 'buttock_l', 'upperarm_l', 'hand_l', 'forearm_l'].map((id) => Math.min(0, HP.bottomOf(W, id)) * 4)],
  L.obj.reg('ch.spine_l5.latFlex', 0, 0.05), L.obj.reg('ch.spine_t12.latFlex', 0, 0.05), L.obj.reg('ch.spine_t6.latFlex', 0, 0.05), L.obj.reg('ch.hip_l.flex', 4, 0.1)], { iters: 400 }).pose;
const Wb = L.fk(base);
const HAND_R = [r1(Wb.spine_t12.p[0] + 6), 2.7, r1(Wb.shoulder_r.p[2] + 2)];
const contacts = [HP.handC('r', [-0.3, 1, 0.6])];
const lowL = (W) => Math.min(HP.bottomOf(W, 'foot_l'), HP.bottomOf(W, 'shank_l'), HP.bottomOf(W, 'calf_l'));
// Legs: bottom-leg lift (cm, solved on the left hip adduction), top leg `gap` cm (ankle to ankle) above it, hip flexions
function legsAt({ lift, gap, flexR, flexL }) {
  let p = clone(base);
  p.ch.hip_l = { flex: r1(base.ch.hip_l.flex + flexL), abd: base.ch.hip_l.abd, rot: 0 };
  p.ch.hip_r = { flex: r1(flexR), abd: 0, rot: 0 };
  if (lift > 0) { let a = -25, b = base.ch.hip_l.abd; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; p.ch.hip_l.abd = m; if (lowL(L.fk(p)) > lift) a = m; else b = m; } p.ch.hip_l.abd = r1((a + b) / 2); }
  let a = -25, b = 30; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; p.ch.hip_r.abd = m; const W = L.fk(p); if (W.ankle_r.p[1] - W.ankle_l.p[1] > gap) b = m; else a = m; } p.ch.hip_r.abd = r1((a + b) / 2);
  p.ik = { arm_r: { target: HAND_R.slice(), weight: 1 } };
  p = HP.fitArm(p, 'r', contacts[0], HAND_R, [{ shoulder_r: { plane: 60, elev: 40, axial: 0 }, elbow_r: { flex: 40 }, wrist_r: { pron: 0, flex: -60, dev: 0 } }]); delete p.__cost;
  return p;
}

// legs: top leg `gap` cm (ankle to ankle) above the bottom one, hip flexions, ankles
function legsAt({ gap, flexR, flexL = 8, dorsiR = -20, kneeR = 2 }) {
  let p = clone(base);
  p.ch.hip_l = { flex: r1(base.ch.hip_l.flex + flexL), abd: base.ch.hip_l.abd, rot: 0 };
  p.ch.hip_r = { flex: r1(flexR), abd: 0, rot: 0 }; p.ch.ankle_r = { dorsi: dorsiR }; p.ch.knee_r = { flex: kneeR };
  let a = -25, b = 40; for (let i = 0; i < 40; i++) { const mm = (a + b) / 2; p.ch.hip_r.abd = mm; const W = L.fk(p); if (W.ankle_r.p[1] - W.ankle_l.p[1] > gap) b = mm; else a = mm; } p.ch.hip_r.abd = r1((a + b) / 2);
  p.ik = { arm_r: { target: HAND_R.slice(), weight: 1 } };
  p = HP.fitArm(p, 'r', contacts[0], HAND_R, [{ shoulder_r: { plane: 60, elev: 40, axial: 0 }, elbow_r: { flex: 40 }, wrist_r: { pron: 0, flex: -60, dev: 0 } }]); delete p.__cost;
  return p;
}
const GAP = +(process.env.GAP ?? 20), FW = 68, BK = -15;
const poses = {
  rest: legsAt({ gap: 7, flexR: 6, dorsiR: -20 }), lift: legsAt({ gap: GAP, flexR: 6, dorsiR: 5 }),
  k50: legsAt({ gap: GAP, flexR: 38, dorsiR: 8 }), kick: legsAt({ gap: GAP, flexR: FW, dorsiR: 10 }), pulse: legsAt({ gap: GAP, flexR: FW - 10, dorsiR: 10 }),
  mid: legsAt({ gap: GAP, flexR: 25, dorsiR: -20 }), back: legsAt({ gap: GAP, flexR: BK, dorsiR: -35 }),
};
const keyframes = [{ t: 0, pose: 'rest' }, { t: 0.6, pose: 'rest' }, { t: 1.1, pose: 'lift' }, { t: 1.4, pose: 'k50' }, { t: 1.65, pose: 'kick' }, { t: 1.9, pose: 'pulse' }, { t: 2.2, pose: 'kick' },
  { t: 2.65, pose: 'mid' }, { t: 3.2, pose: 'back' }, { t: 3.5, pose: 'lift' }, { t: 3.8, pose: 'rest' }, { t: 4.3, pose: 'rest' }];
H.clampLimits(poses);
const ex = H.assemble(m, { contacts, poses, keyframes, props: [{ id: 'mat', kind: 'mat', center: [-10, 0, 0], size: [190, 0.6, 66] }] });
const B20 = require('./families/b6-20');
let gapMin = 99; const probe = (W, pose) => { if (pose.ch.hip_r.abd > poses.rest.ch.hip_r.abd + 3) gapMin = Math.min(gapMin, B20.legGap(W).d); };
const Wl = L.fk(poses.lift, contacts), Wk = L.fk(poses.kick, contacts);
H.kin(ex, {
  'Leg lift': ['Legs stacked on the mat', `Top ankle ${Math.round(Wl.ankle_r.p[1] - Wl.ankle_l.p[1])} cm above the bottom one (hip abduction ${H.deg(poses.lift.ch.hip_r.abd)})`],
  'Kick range': ['–', `Top hip ${H.deg(FW)} forward (two pulses to ${H.deg(FW - 10)}), ${H.deg(-BK)} back`],
  Pelvis: ['Stacked on the mat', 'Unchanged'],
  Tempo: ['Rest 0.6 s, lift 0.5 s', 'Kick and pulse 1.1 s, sweep back 1.0 s, lower 0.6 s'],
});
H.finish(ex, m, { pad: 4, probe });
console.log('  leg gap', r1(gapMin)); if (gapMin < -0.3) { console.error('FAIL legs touch'); process.exitCode = 1; }
