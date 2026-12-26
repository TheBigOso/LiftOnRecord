// Cable One Arm Incline Fly on Exercise Ball:
// lying back on a stability ball (static prop, 65 cm) in an incline
// position: the upper and middle back on the ball, the trunk about 30 degrees up from level, hips held up off the floor
// by the glutes, knees bent, feet flat and wide (planted leg contacts). A low pulley stands beside the ball at chest level
// on the right; the right hand holds a D-handle, the left hand rests on the hip. From the hand over the upper chest the arm
// opens in a wide arc with a fixed soft elbow bend until the upper arm is about level with the trunk, pause, then hugs back
// up. The body is the incline-bench body of author-cable-incline-alternative-fly.js (b3-chest benchBase, 30 degrees) with
// the bench replaced by the ball, placed so its surface meets the back. authoredSide 'right'. Family b8-32.js.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const EQ = require('./families/equip');
const C = require('./families/eq-cable');
const CH = require('./families/b3-chest');
const P = require('./families/b5-cablepush');
const F = require('./families/b8-32');
const ID = 'cable-one-arm-incline-fly-on-exercise-ball';
const ENV = (k, d) => +(process.env[k] ?? d);
const meta = F.meta({
  id: ID, name: 'Cable One Arm Incline Fly on Exercise Ball', aliases: ['Single-arm incline cable fly on a stability ball', 'One-arm cable fly on Swiss ball (incline)', 'Unilateral incline cable fly, ball'],
  ref: F.gv(21339, 'cable-one-arm-incline-fly-on-exercise-ball', 'Cable One Arm Incline Fly on Exercise Ball'),
  bodyPart: 'Chest (upper)', secondary: ['Shoulders (front deltoid)', 'Hips (glutes, holding the bridge)'], equipment: ['Cable machine (one low pulley)', 'D-handle', 'Stability ball'],
  difficulty: 'Intermediate', mechanics: 'Isolation (horizontal adduction of one arm on an incline)', plane: 'Transverse', laterality: 'Unilateral', side: 'right',
  muscles: { target: ['pec_r'], synergist: ['ant_deltoid_r', 'biceps_r'], stabilizer: ['core', 'obliques_r', 'obliques_l', 'glute_max_r', 'glute_max_l', 'hamstrings_r', 'hamstrings_l', 'serratus_r', 'forearm_flexors_r'], lengthened: ['pec_r', 'ant_deltoid_r'] },
  notes: { pec_r: 'Prime mover, upper fibres stressed by the incline: hugs the arm up over the chest.', ant_deltoid_r: 'Helps bring the arm forward and in.', biceps_r: 'Holds the soft elbow bend.', core: 'Keeps the trunk still on the ball.', obliques_r: 'Stop the body rolling off the ball toward the cable.', obliques_l: 'Stop the body rolling off the ball toward the cable.', glute_max_r: 'Hold the hips up.', glute_max_l: 'Hold the hips up.', hamstrings_r: 'Help hold the hips up.', hamstrings_l: 'Help hold the hips up.', serratus_r: 'Steadies the shoulder blade.', forearm_flexors_r: 'Grip the handle.' },
  breathing: ['Breathe in as the arm opens, breathe out as it hugs back up.', 'About 2 s down, short pause, 1.5 s up'],
  rx: ['2-3', '10-15 each side', '2-0.3-1.5-0.5 (open-stretch-up-squeeze, seconds)', '1-2 times a week', 'Add reps, then load'],
  phases: [
    ['setup', 'Hand over the chest', 0, 0.6, 'natural', 0.35, 'Lie back on the ball with the upper back on it, trunk inclined, hips up, feet flat and wide; the handle in the right hand over the upper chest, left hand on the hip.'],
    ['lower', 'Open the arm', 0.6, 2.6, 'inhale', 0.55, 'Breathe in and open the arm out to the side in a wide arc, elbow bend fixed.'],
    ['stretch', 'Stretch', 2.6, 2.9, 'hold', 0.6, 'Pause with the upper arm about level with the trunk; the hips stay up.'],
    ['press', 'Hug back up', 2.9, 4.4, 'exhale', 0.95, 'Breathe out and hug the arm back up over the upper chest.'],
    ['reset', 'Squeeze', 4.4, 4.9, 'natural', 0.5, 'Squeeze the chest for a moment.'],
  ],
  mistakes: [['Hips sagging', 'Keep the glutes squeezed and the hips up.'], ['Rolling toward the cable', 'Widen the feet and brace; the trunk stays square on the ball.'], ['Bending the elbow to pull', 'Keep a soft, fixed elbow bend.'], ['Opening too far', 'Stop with the upper arm about level with the trunk.']],
  kin: [['Incline', 'Trunk about 30 degrees up from level on the ball (from the exercise name)'], ['Elbow flexion', 'Soft and fixed, about 15-25 degrees (clinical opinion)'], ['Arm opening', 'From over the upper chest to the upper arm about level with the trunk (clinical opinion; Welsch 2005)', ['welsch2005']], ['Ball', 'Upper and middle back on the ball, feet wide (clinical opinion)'], ['Tempo', 'Controlled, about 2 s down and 1.5 s up (clinical opinion)']],
  sources: ['welsch2005'],
  safety: { cautions: ['Stop if sharp pain, numbness or tingling occurs.', 'Use a ball of the right size, on a non-slip floor; start light.', 'Front-of-shoulder pain in the stretch: open less.'], modify: ['Smaller arc.'], regressions: ['Incline bench single-arm cable fly.', 'Lighter stack.'], progressions: ['Feet closer together.', 'Pause 1 s in the stretch.'] },
  camera: 'threeQuarter', planted: ['leg_r', 'leg_l'], measure: 'trunkFlexion',
  guides: [{ id: 'handArc', kind: 'path', joint: 'wrist_r', from: 0.6, to: 2.6, label: 'Wide arc, elbow fixed' }],
});
const ANGLE = 30, ELBOW = 20, D = 65, Rb = D / 2;
const { base: b0, contacts } = CH.benchBase(ANGLE);
const base = clone(b0); Object.assign(base.ch, F.hipArm(base));
const W0 = L.fk(base, contacts), Fr = CH.trunkFrame(W0), S = W0.shoulder_r.p;
// ball: centre at height Rb on the midline, moved toward the back until its surface meets the body
const sphereGap = (cx) => { const c = [cx, Rb, 0]; return EQ.segmentClear(W0, c, c, Rb, { skip: /^(hand|thumb|forearm|upperarm|biceps|triceps|deltoid)_/, n: 1 }); };
let lo = W0.pelvis.p[0] - 140, hi = W0.pelvis.p[0]; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (sphereGap(m).d > ENV('BGAP', 0.4)) lo = m; else hi = m; }
const ballX = r1(lo), touch = sphereGap(ballX);
const dTop = V.norm(V.add(V.add(Fr.v, V.scale(Fr.w, -0.1)), V.scale(Fr.u, -ENV('DU', 0.35)))), dBot = CH.upperArmDir(Fr, 78, 4);
const path = P.flyPath(base, { dTop, dBot, elbow: ELBOW, n: 6, ax: Fr.u });
const N = path.length - 1, poses = {};
for (let i = 0; i <= N; i++) poses[`k${i}`] = P.strip(path[i].pose); // k0 over the chest ... kN open
const ph = meta.timeline.phases, ease = (u) => u * u * (3 - 2 * u);
const kf = [{ t: 0, pose: 'k0' }, { t: ph[0].end, pose: 'k0' }];
for (let i = 1; i <= N; i++) kf.push({ t: +(ph[1].start + (ph[1].end - ph[1].start) * ease(i / N)).toFixed(3), pose: `k${i}` });
poses.st = clone(poses[`k${N}`]); kf.push({ t: ph[2].end, pose: 'st' });
for (let i = N - 1; i >= 0; i--) kf.push({ t: +(ph[3].start + (ph[3].end - ph[3].start) * ease((N - i) / N)).toFixed(3), pose: `k${i}` });
kf.push({ t: meta.timeline.duration, pose: 'k0' });
const ex = H.module_(meta, contacts, poses, kf);
const ANCHOR = [r1(S[0] + ENV('AX', 4)), 12, ENV('AZ', 95)];
ex.props = [{ id: 'ball', kind: 'stability_ball', center: [ballX, 0, 0], size: [D, D, D], params: { squash: 0.04 } }, EQ.cableTower(ANCHOR, { offset: [0, 12] }), { id: 'handle', kind: 'cable', attachment: 'handle', anchor: ANCHOR, attach: { joint: 'wrist_r' } }];
const rep = F.check(ID, ex);
const Wo = L.fk(poses[`k${N}`], contacts), Wc = L.fk(poses.k0, contacts), set = H.setKin(ex), d = F.d;
const fromUp = (W) => V.angle(V.sub(W.elbow_r.p, W.shoulder_r.p), Fr.v);
set('Incline', 'setup', `Trunk ${ANGLE}° up from level, hips ${r1(W0.pelvis.p[1])} cm off the floor`); set('Incline', 'peak', 'Unchanged');
set('Elbow flexion', 'setup', `${d(C.elbowAng(Wc))} (soft, fixed)`); set('Elbow flexion', 'peak', d(C.elbowAng(Wo)));
set('Arm opening', 'setup', `Upper arm ${d(fromUp(Wc))} from square to the chest`); set('Arm opening', 'peak', `${d(fromUp(Wo))} (open)`);
set('Ball', 'setup', `Ball ${D} cm under the back (touching the ${touch.id})`); set('Ball', 'peak', 'Unchanged');
set('Tempo', 'setup', 'Hand over the chest 0.6 s'); set('Tempo', 'peak', '2 s down, 0.3 s stretch, 1.5 s up');
F.setMeasure(ex, 'trunkFlexion');
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ball x ${ballX} gap ${JSON.stringify(touch)} hips y ${r1(W0.pelvis.p[1])} costs ${path.map((k) => r1(k.pose.__cost || 0))}\n  ${JSON.stringify(rep)}`);
