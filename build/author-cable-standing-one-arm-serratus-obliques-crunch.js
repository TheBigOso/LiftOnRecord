// Cable Standing One Arm Serratus (Obliques) crunch:
// standing facing a high pulley, feet about hip width (planted
// leg contacts), knees soft. The right hand holds a D-handle beside the right temple, elbow bent and pointing forward and
// up (the cable runs up and forward to the pulley); the left hand rests on the hip. The arm stays fixed to the head while
// the trunk curls forward and twists to the left (spine flexion with rotation, a little hinge at the hips) so the right
// elbow drives down and across toward the left knee, working the obliques and the serratus along the ribs; then the trunk
// uncurls under control. Authored on the right arm (the player mirrors). Family build/families/b8-32.js.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const SH = require('./families/b3-shoulders');
const EQ = require('./families/equip');
const C = require('./families/eq-cable');
const F = require('./families/b8-32');
const ID = 'cable-standing-one-arm-serratus-obliques-crunch';
const ENV = (k, d) => +(process.env[k] ?? d);
const meta = F.meta({
  id: ID, name: 'Cable Standing One Arm Serratus (Obliques) crunch', aliases: ['Standing one-arm cable oblique crunch', 'Single-arm high-pulley twisting crunch', 'Standing cable serratus crunch'],
  ref: F.gv(4167, 'cable-standing-one-arm-serratus-obliques-crunch', 'Cable Standing One Arm Serratus (Obliques) crunch'),
  bodyPart: 'Waist (obliques)', secondary: ['Waist (rectus abdominis)', 'Chest (serratus anterior)'], equipment: ['Cable machine (high pulley)', 'D-handle'],
  difficulty: 'Intermediate', mechanics: 'Isolation (trunk flexion with rotation)', plane: 'Transverse', laterality: 'Unilateral', side: 'right',
  muscles: { target: ['obliques_l', 'obliques_r', 'core'], synergist: ['serratus_r', 'lats_r'], stabilizer: ['forearm_flexors_r', 'glute_max_r', 'glute_max_l', 'quads_r', 'quads_l'] },
  notes: { obliques_l: 'Prime mover with the right external oblique: curls and twists the ribs toward the left hip.', obliques_r: 'Prime mover: rotates the trunk to the left as it curls (external oblique).', core: 'Rectus abdominis curls the trunk forward (Escamilla 2006 for abdominal exercises).', serratus_r: 'Works along the right ribs to hold the shoulder blade as the arm is pulled up.', lats_r: 'Helps hold the arm down against the cable.', forearm_flexors_r: 'Grip the handle.', glute_max_r: 'Steadies the hips.', glute_max_l: 'Steadies the hips.', quads_r: 'Hold the soft knees.', quads_l: 'Hold the soft knees.' },
  breathing: ['Breathe out as you curl and twist down, breathe in as you uncurl.', 'About 1.2 s down, short squeeze, 1.8 s up'],
  rx: ['2-3', '10-15 each side', '1.2-0.4-1.8-0.5 (down-squeeze-up-pause, seconds)', '1-2 times a week', 'Add reps, then load'],
  phases: [
    ['setup', 'Handle at the temple', 0, 0.5, 'natural', 0.25, 'Stand facing the high pulley, feet hip width, knees soft; the handle in the right hand beside the right temple, elbow forward and up; left hand on the hip.'],
    ['crunch', 'Curl and twist', 0.5, 1.7, 'exhale', 0.9, 'Breathe out, curl the ribs down and twist to the left, driving the right elbow toward the left knee.'],
    ['squeeze', 'Squeeze', 1.7, 2.1, 'hold', 1, 'Squeeze the side of the waist; the hand stays at the head.'],
    ['up', 'Uncurl', 2.1, 3.9, 'inhale', 0.5, 'Breathe in and uncurl slowly back to tall.'],
    ['reset', 'Pause', 3.9, 4.4, 'natural', 0.25, 'Pause tall, then repeat.'],
  ],
  mistakes: [['Pulling with the arm', 'Keep the hand fixed beside the head; the trunk does the work.'], ['Bending at the hips only', 'Curl the spine: ribs toward the pelvis.'], ['Twisting the hips', 'Keep the hips square; the ribs turn.'], ['Bouncing up', 'Uncurl slowly against the cable.']],
  kin: [['Trunk flexion', 'Spine curls forward from tall (clinical opinion; Escamilla 2006 for abdominal exercises)', ['escamilla2006']], ['Trunk rotation', 'Ribs turn toward the opposite hip (from the exercise name)'], ['Arm', 'Hand fixed beside the head, elbow forward (clinical opinion)'], ['Cable', 'High pulley in front (clinical opinion)'], ['Tempo', 'About 1.2 s down and 1.8 s up (clinical opinion)']],
  sources: ['escamilla2006', 'mcgill1998'],
  safety: { cautions: ['Stop if sharp pain, numbness or tingling occurs.', 'Low back or disc problems: repeated loaded trunk flexion with twisting is not for everyone (McGill 1998).'], modify: ['Smaller range, no twist.'], regressions: ['Lighter stack.', 'Kneeling cable crunch.'], progressions: ['Pause 1 s in the squeeze.', 'Slower 3 s uncurl.'] },
  camera: 'threeQuarter', cameraOver: { threeQuarter: { yaw: 12, pitch: 10, label: '3/4' } }, planted: ['leg_r', 'leg_l'], measure: 'trunkFlexion',
  guides: [{ id: 'elbowPath', kind: 'path', joint: 'elbow_r', from: 0.5, to: 1.7, label: 'Elbow toward the left knee' }],
});
const LEAN = 4, st = SH.standing({ stance: 14, knee: 12, lean: LEAN });
const base = clone(st.pose); base.ch.neck_c7 = { rot: 0, flex: 0 }; base.ch.head_c1 = { rot: 0, flex: 2 };
// right hand beside the right temple, elbow forward and up (solved once, then held: the hand rides with the head)
const W0 = L.fk(base, st.contacts), Hd = W0.head_c1.p;
const grip = [r1(Hd[0] + ENV('GX', 8)), r1(Hd[1] + 4), r1(Hd[2] + 13)];
const armed = C.armR(base, st.contacts, { grip, palm: [0, 0, -1], axis: [1, 0, 0], elbow: [W0.shoulder_r.p[0] + 20, W0.shoulder_r.p[1] + 8, W0.shoulder_r.p[2] + 4], wElbow: 0.6, guess: { plane: 80, elev: 120, axial: 40, pron: 90, flex: 135 }, wGrip: 4 });
const gErr = armed.__err; delete armed.__err;
const arm = {}; for (const j of ['sc_r', 'shoulder_r', 'elbow_r', 'wrist_r']) arm[j] = clone(armed.ch[j]);
const LEFT = F.hipArm(base);
const FL = ENV('FL', 1), ROT = ENV('ROT', -28);
const at = (f) => {
  let p = clone(base); Object.assign(p.ch, clone(arm));
  p.root.rot = { pitch: -(LEAN + ENV('HINGE', 16) * f), yaw: 0, roll: 0 };
  p.ch.spine_l5 = { rot: r1(-5 * f), flex: r1(22 * f * FL), latFlex: r1(3 * f) };
  p.ch.spine_t12 = { rot: r1(ROT * 0.5 * f), flex: r1(26 * f * FL), latFlex: r1(4 * f) };
  p.ch.spine_t6 = { rot: r1(ROT * 0.5 * f), flex: r1(20 * f * FL), latFlex: r1(2 * f) };
  p.ch.neck_c7 = { rot: r1(ROT * 0.2 * f), flex: r1(8 * f) }; p.ch.head_c1 = { rot: 0, flex: r1(2 + 6 * f) };
  p = SH.plantLegs ? SH.plantLegs(p, st.contacts) : p;
  Object.assign(p.ch, clone(LEFT));
  return p;
};
const FS = [0, 0.2, 0.45, 0.7, 0.88, 1], poses = {}; FS.forEach((f, i) => { poses[`k${i}`] = at(f); });
const ph = meta.timeline.phases, N = FS.length - 1, kf = [{ t: 0, pose: 'k0' }, { t: ph[0].end, pose: 'k0' }];
for (let i = 1; i <= N; i++) kf.push({ t: +(ph[1].start + (ph[1].end - ph[1].start) * i / N).toFixed(3), pose: `k${i}` });
poses.hold = clone(poses[`k${N}`]); kf.push({ t: ph[2].end, pose: 'hold' });
for (let i = N - 1; i >= 1; i--) kf.push({ t: +(ph[3].start + (ph[3].end - ph[3].start) * (N - i) / N).toFixed(3), pose: `k${i}` });
kf.push({ t: ph[3].end, pose: 'k0' }, { t: meta.timeline.duration, pose: 'k0' });
const ex = H.module_(meta, st.contacts, poses, kf);
const anchor = [r1(grip[0] + ENV('AX', 55)), 205, r1(grip[2] + 4)];
ex.props = [EQ.cableTower(anchor), { id: 'handle', kind: 'cable', attachment: 'handle', anchor, attach: { joint: 'wrist_r' } }];
const rep = F.check(ID, ex, { lineSkip: /^(hand|thumb|forearm)_r$/ });
const Wt = L.fk(poses.k0, st.contacts), Wb = L.fk(poses[`k${N}`], st.contacts), set = H.setKin(ex), d = F.d;
const tr = (W) => V.angle(V.sub(W.neck_c7.p, W.pelvis.p), [0, 1, 0]);
const sh = (W) => { const v = V.sub(W.shoulder_r.p, W.shoulder_l.p); return Math.atan2(-v[0], v[2]) / Math.PI * 180; };
set('Trunk flexion', 'setup', `${d(tr(Wt))} from vertical`); set('Trunk flexion', 'peak', `${d(tr(Wb))} from vertical`);
set('Trunk rotation', 'setup', 'Shoulders square'); set('Trunk rotation', 'peak', `Shoulder line turned ${d(sh(Wb) - sh(Wt))} toward the left`);
set('Arm', 'setup', `Hand beside the right temple, elbow ${d(C.elbowAng(Wt))}`); set('Arm', 'peak', 'Unchanged relative to the trunk');
set('Cable', 'setup', `High pulley ${anchor[1]} cm up, ${r1(anchor[0] - grip[0])} cm in front of the hand`); set('Cable', 'peak', `Cable clear of the body by at least ${rep.line.d} cm`);
set('Tempo', 'setup', 'Tall 0.5 s'); set('Tempo', 'peak', '1.2 s down, 0.4 s squeeze, 1.8 s up');
F.setMeasure(ex, 'trunkFlexion');
const eL = Wb.elbow_r.p, kL = Wb.knee_l.p;
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  gripErr ${JSON.stringify(gErr)} arm ${JSON.stringify(arm.shoulder_r)} el ${arm.elbow_r.flex}\n  elbow-to-left-knee ${r1(V.len(V.sub(eL, kL)))} cm (elbow z ${r1(eL[2])})\n  ${JSON.stringify(rep)}`);
