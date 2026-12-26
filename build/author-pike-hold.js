// Pike Hold: an inverted V held
// isometrically: hands shoulder width on the floor, arms straight and in line with the trunk, hips high, legs straight on
// the balls of the feet, head between the arms; the shoulders push the floor away. Hold with slow breathing. Bilateral.
// Palms and feet planted (arm and leg contacts); the top pose is solved as in author-pike-push-up.js (root x / y / pitch:
// soft-knee leg length, straight arms, trunk-to-arm angle), with small breathing settles.
const L = require('./lib');
const { R, V, r1, clone } = L;
const B = require('./families/b4-floorpush');
const H = require('./families/hips');
const F8 = require('./families/b8-63');

const ID = 'pike-hold';
const meta = F8.spec({
  id: ID, name: 'Pike Hold', url: '', camera: 'side',
  aliases: ['Pike plank hold', 'Downward-dog hold on the toes', 'Inverted V hold'], bodyPart: 'Shoulders', secondary: ['Upper Arms (triceps)', 'Waist (abdominals)', 'Upper back'],
  equipment: ['Body weight', 'Exercise mat'], difficulty: 'Beginner', mechanics: 'Isometric (overhead shoulder support in a pike)',
  muscles: { target: ['ant_deltoid*', 'lat_deltoid*'], synergist: ['triceps*', 'serratus*', 'upper_traps*'], stabilizer: ['core', 'quads*', 'forearm_flexors*', 'calves*'] },
  level: { ant_deltoid: 0.55, lat_deltoid: 0.45, serratus: 0.45, triceps: 0.35 },
  notes: { ant_deltoid: 'Holds the arms overhead under part of the body weight.', lat_deltoid: 'Holds the arms overhead.', triceps: 'Keep the elbows straight.', serratus: 'Push the floor away and rotate the shoulder blades up.', upper_traps: 'Help rotate the shoulder blades up.', core: 'Holds the hips high.', quads: 'Keep the knees straight.', forearm_flexors: 'Steady the wrists.', calves: 'Hold the heels up.' },
  breathing: ['Breathe slowly and steadily through the hold.', 'Slow breaths'],
  rx: ['3', '20-40 s hold', 'Isometric', '2-4 times a week', 'Feet closer to the hands, then feet raised on a box'],
  phases: [
    ['setup', 'Walk into the pike', 0, 1.0, 'natural', 0.6, 'Hands shoulder width, walk the feet in and lift the hips high; arms straight, head between the arms.'],
    ['hold', 'Hold', 1.0, 4.0, 'natural', 0.85, 'Push the floor away, shoulders toward the ears, hips high, legs straight on the balls of the feet.'],
    ['breathe', 'Breathe', 4.0, 5.0, 'exhale', 0.8, 'Breathe out slowly and keep the shape; hold for the set time.'],
  ],
  kin: [['Hip angle', 'Hips high, trunk and legs about 70-90 degrees apart (clinical opinion)'], ['Arms', 'Straight and in line with the trunk (clinical opinion)'], ['Hand width', 'About shoulder width (clinical opinion)'], ['Tempo', 'Isometric hold (clinical opinion)']],
  mistakes: [['Rounding the upper back', 'Push the floor away and open the shoulders toward the thighs.'], ['Bending the elbows', 'Keep the arms straight.'], ['Feet too far from the hands', 'Walk the feet in until the hips are over the shoulders as far as you can.'], ['Holding the breath', 'Breathe slowly through the hold.']],
  sources: [], planted: ['arm_r', 'arm_l', 'leg_r', 'leg_l'], measure: 'hipFlexion',
  safety: { cautions: ['Wrist pain: use push-up handles or fists.', 'High blood pressure or eye conditions: the head is below the hips; keep holds short or skip.'], regressions: ['Downward dog with the heels down.', 'Pike hold with the feet wider.'], progressions: ['Feet raised on a box.', 'Pike push-up.'] },
});
const HAND_X = 0, HAND_Z = 21, BALL_X = -88, HEEL = 38, FOOT_Z = 9, TOP_ELBOW = 6, ALIGN = 20;
const LEG_D = B.legLen(6);
const contacts = [Object.assign(L.handContact('r'), { pole: [-1, 0.3, 0.42] }), Object.assign(L.handContact('l'), { pole: [-1, 0.3, -0.42] }), L.legContact('r'), L.legContact('l')];
const WR = [HAND_X, B.PALM, HAND_Z], WL = [HAND_X, B.PALM, -HAND_Z];
const P0 = clone(L.POSES.plank().pose);
P0.ch.hip_r = { flex: 90, abd: 0, rot: 0 }; P0.ch.hip_l = { flex: 90, abd: 0, rot: 0 }; P0.ch.knee_r = { flex: 5 }; P0.ch.knee_l = { flex: 5 };
function heelUp(s, z) {
  const rot = H.qArr(H.footQ(HEEL, 0)), A0 = [0, 0, z];
  const lp = B.lowPoint(R.shapeWorld({ [`ankle_${s}`]: { p: A0, q: rot } }, B.shapeOf(`foot_${s}`)));
  return { target: [r1(BALL_X - lp[0]), +(0.05 - lp[1]).toFixed(2), z], handRot: rot };
}
const hr = { r: heelUp('r', FOOT_Z), l: heelUp('l', -FOOT_Z) };
contacts[2].handRot = hr.r.handRot; contacts[3].handRot = hr.l.handRot; contacts[2].pole = [1, 0.2, 0.1]; contacts[3].pole = [1, 0.2, -0.1];
const AR = hr.r.target, AL = hr.l.target;
const trunk = (W) => V.norm(V.sub(W.neck_c7.p, W.pelvis.p));
function solve(align, sc, nf) {
  const p = clone(P0);
  for (const j of ['spine_l5', 'spine_t12', 'spine_t6']) p.ch[j] = { rot: 0, flex: 0, latFlex: 0 };
  p.ch.neck_c7 = { rot: 0, flex: r1(nf * 0.5) }; p.ch.head_c1 = { rot: 0, flex: r1(nf * 0.5) };
  p.ch.sc_r = clone(sc); p.ch.sc_l = clone(sc);
  p.root.pos = [-35, 80, 0]; p.root.rot = { pitch: -135 };
  const legs = (W) => [(B.dist(W.hip_r.p, AR) - LEG_D) * 4, (B.dist(W.hip_l.p, AL) - LEG_D) * 4];
  const s = L.solvePose(p, ['root.pos.0', 'root.pos.1', 'root.rot.pitch'], [legs, (W) => [(B.dist(W.shoulder_r.p, WR) - L.reach(TOP_ELBOW)) * 4], (W) => [(V.angle(trunk(W), V.sub(WR, W.shoulder_r.p)) - align) * 0.5]], { iters: 500 });
  let q = s.pose;
  q.ik = { arm_r: { target: WR.slice(), weight: 1 }, arm_l: { target: WL.slice(), weight: 1 }, leg_r: { target: AR.slice(), weight: 1 }, leg_l: { target: AL.slice(), weight: 1 } };
  for (const sd of ['r', 'l']) { q = B.matchLeg(q, sd, contacts); q = B.matchArm(q, sd, contacts); }
  return q;
}
const poses = { set: solve(30, { protract: 2, elevate: 4 }, -2), hold: solve(ALIGN, { protract: 4, elevate: 8 }, -4), breathe: solve(ALIGN + 3, { protract: 4, elevate: 7 }, -4) };
const keyframes = [['set', 0], ['set', 0.4], ['hold', 1.0], ['hold', 2.4], ['breathe', 3.2], ['hold', 4.0], ['breathe', 4.5], ['set', 5.0]].map(([pose, t]) => ({ t, pose }));
const ex = H.module_(meta, contacts, poses, keyframes);
const rep = H.loopReport(ex, { planted: ['arm_r', 'arm_l', 'leg_r', 'leg_l'] });
const Wt = L.fk(poses.hold, contacts);
const hipAng = (W) => V.angle(V.sub(W.neck_c7.p, W.pelvis.p), V.sub(V.scale(V.add(W.ankle_r.p, W.ankle_l.p), 0.5), V.scale(V.add(W.hip_r.p, W.hip_l.p), 0.5)));
const set = F8.trySet(ex), d = (v) => `≈${Math.round(v)}°`;
set('Hip angle', 'setup', `${d(hipAng(L.fk(poses.set, contacts)))} between trunk and legs`); set('Hip angle', 'peak', `${d(hipAng(Wt))} in the hold`);
set('Arms', 'setup', `Elbows ${d(B.elbowFlexOf(Wt))}`); set('Arms', 'peak', `Trunk-to-arm angle ${d(V.angle(trunk(Wt), V.sub(WR, Wt.shoulder_r.p)))}`);
set('Hand width', 'setup', `Wrists ${2 * HAND_Z} cm apart; balls of the feet ${HAND_X - BALL_X} cm behind the hands`); set('Hand width', 'peak', 'Unchanged (hands and feet planted)');
set('Tempo', 'setup', '1 s to set'); set('Tempo', 'peak', 'Held with slow breathing');
F8.dashKin(ex);
const hf = (p) => p.ch.hip_r.flex;
ex.checks.measure = { name: 'hipFlexion', min: Math.floor(Math.min(...Object.values(poses).map(hf)) - 3), max: Math.ceil(Math.max(...Object.values(poses).map(hf)) + 3) };
console.log(`Pike Hold: wrote ${L.write(ex)}\n  hipAng ${hipAng(Wt).toFixed(0)} hipFlex ${poses.hold.ch.hip_r.flex} loop ${JSON.stringify(rep)}`);
if (rep.slide > 0.05) { console.error('FAIL: planted contact slides'); process.exitCode = 1; }
if (rep.floor < -0.5) { console.error('FAIL: below the floor'); process.exitCode = 1; }
