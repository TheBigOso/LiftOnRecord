// Bird Dog Push Up: a full push-up (high
// plank on the balls of the feet, hands a little wider than the shoulders, body in one line); at the top of each rep the
// right arm reaches straight forward (thumb up) while the straight left leg lifts to about hip height (the bird dog), the
// body shifting slightly onto the left hand and the right foot with the hips square; hold, return, then the next push-up
// and the other side (left arm, right leg). Push-up keys from b4-floorpush makePushG (palms and feet planted); the arm
// reach from b7-25 pushLift (body shift, free arm fitted FK, wrist to a point straight ahead of the shoulder); the lifting
// leg is released (contact weight 0) from its fitted channels and extended at the hip. The left side mirrors the right.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const X = require('./families/b6-14');
const B = require('./families/b4-floorpush');
const S = require('./families/b7-25');

const ID = 'bird-dog-push-up';
const T = { hold: 0.3, down: 1.3, pause: 0.1, up: 1.0, D: 2.8 }, A = 2.2, t3 = T.hold + T.down + T.pause + T.up;
const ph = [T.hold, T.hold + T.down + T.pause, t3, t3 + A, t3 + A + T.hold + T.down + T.pause, 2 * t3 + A, 2 * t3 + 2 * A, 2 * t3 + 2 * A + 0.2].map((v) => +v.toFixed(2));
const meta = S.pushSpec({
  id: ID, name: 'Bird Dog Push Up', url: '',
  aliases: ['Push-up to bird dog', 'Bird dog plank push-up', 'Push-up with opposite arm and leg reach'], laterality: 'Bilateral, alternating reaches',
  secondary: ['Upper Arms', 'Shoulders', 'Waist', 'Hips'], difficulty: 'Intermediate',
  breathing: ['Breathe in as you lower, out as you press; breathe steadily through the reach.', 'About 2.8 s per push-up plus 2.2 s per reach'],
  rx: ['3', '6-10 (each with a reach)', '1.3-0-1-reach', '2-3 times a week', 'Longer holds in the reach, then feet closer together'],
  muscles: { target: ['pec*', 'triceps*', 'ant_deltoid*', 'core'], synergist: ['serratus*', 'glute_max*', 'obliques*'], stabilizer: ['spinal_extensors*', 'rhomboids_midtrap*', 'glute_med*', 'quads*'] },
  notes: { pec: 'Presses the body away from the floor.', triceps: 'Straightens the elbows.', ant_deltoid: 'Flexes the shoulders in the press and holds the reaching arm up.', core: 'Holds the body in one line on three points.', serratus: 'Holds the shoulder blades on the ribs.', glute_max: 'Lifts the leg and keeps the hips from sagging.', obliques: 'Resist the trunk twisting on the diagonal support.', spinal_extensors: 'Hold the spine long during the reach.', rhomboids_midtrap: 'Steady the shoulder blades.', glute_med: 'Keeps the pelvis level on one foot.', quads: 'Keep the legs straight.' },
  phases: [
    ['setup', 'High plank', 0, ph[0], 'natural', 0.4, 'High plank: hands a little wider than the shoulders, feet hip width on the balls of the feet, body in one line.'],
    ['lower', 'Lower', ph[0], ph[1], 'inhale', 0.75, 'Lower as one piece until the chest is just above the floor.'],
    ['press', 'Press up', ph[1], ph[2], 'exhale', 0.9, 'Push the floor away until the arms are straight.'],
    ['reachR', 'Right arm and left leg reach', ph[2], ph[3], 'natural', 0.7, 'Shift a little onto the left hand, reach the right arm forward and lift the straight left leg to hip height; hips square; then plant both again.'],
    ['lower2', 'Lower again', ph[3], ph[4], 'inhale', 0.75, 'Next rep: lower as one piece.'],
    ['press2', 'Press up', ph[4], ph[5], 'exhale', 0.9, 'Press back up.'],
    ['reachL', 'Left arm and right leg reach', ph[5], ph[6], 'natural', 0.7, 'Now the left arm and the right leg.'],
    ['reset', 'Top', ph[6], ph[7], 'natural', 0.4, 'Arms straight; go again.'],
  ],
  mistakes: [['Hips twisting open on the reach', 'Brace and keep both hip bones facing the floor; lift the leg only to hip height.'], ['Hips sagging', 'Squeeze the glutes and keep one line from head to heels.'], ['Rushing the reach', 'Reach, hold briefly, and plant the hand and foot fully before the next rep.'], ['Elbows flaring wide', 'Keep them about 45 degrees from the body.']],
  safety: { regressions: ['Push-up and bird dog plank done separately.', 'Kneeling push-up with a bird dog from all fours.'], progressions: ['Longer reach holds.', 'Feet closer together.'] },
});
const HAND_X = 46, HAND_Z = 23, BOT_CHEST = 11, LIFT = +(process.env.LIFT ?? 16);
const F = B.makePushG({ handY: 0, handZ: HAND_Z, ankleZ: 12, footTilt: -8, flarePole: [-1, 0.4, 0.45] });
const rep = F.rep(HAND_X, { topElbow: 8, botChest: BOT_CHEST, T });
const reachAt = (W) => { const t = V.norm(V.sub(W.neck_c7.p, W.pelvis.p)); return V.add(W.shoulder_r.p, V.add(V.scale(t, L.reach(6)), [0, 2, 2])); };
const lift = S.pushLift(F, rep.poses.top, { shift: 1.0, roll: -1.0, drop: 0.4, up: 12, act: (W, p) => ({ att: true, at: reachAt(W), wrist: { pron: 90, flex: 0, dev: 0 }, guess: [90, 170, 0] }) });
// left leg up: release the contact from the fitted channels and extend the hip
const leg0 = {};
function legUp(p, f) {
  const q = clone(p); q.ik.leg_l = Object.assign({}, q.ik.leg_l, { weight: 0 });
  const h0 = q.ch.hip_l.flex, k0 = q.ch.knee_l.flex, a0 = q.ch.ankle_l.dorsi;
  q.ch.hip_l = Object.assign({}, q.ch.hip_l, { flex: r1(Math.max(-19, h0 - LIFT * f)) });
  q.ch.knee_l = { flex: r1(k0 * (1 - 0.7 * f)) }; q.ch.ankle_l = { dorsi: r1(a0 + (-25 - a0) * f) };
  return q;
}
lift.rel = Object.assign(legUp(lift.rel, 0.2), { __e: lift.rel.__e }); lift.lift = Object.assign(legUp(lift.lift, 0.65), { __e: lift.lift.__e }); lift.act = Object.assign(legUp(lift.act, 1), { __e: lift.act.__e });
const { poses, keyframes } = S.twoRepsWithAction(rep, lift, ph, 0.6);
const ex = H.module_(meta, F.contacts, poses, keyframes);
const sw = F.sweep(ex), top = F.stats(poses.top), bot = F.stats(poses.bottom);
X.pushKin(H.setKin(ex), top, bot, { T, botNote: `chest ${BOT_CHEST} cm above the floor`, handNote: (s) => `Wrists ${2 * HAND_Z} cm apart (shoulder joints ${Math.round(s.shW)} cm): about ${Math.round((100 * 2 * HAND_Z) / s.shW)}% of shoulder width` });
H.setKin(ex)('Tempo', 'peak', `${T.down} s down, ${T.up} s up, then a ${A} s bird dog reach; two reps per loop (right arm with left leg, then left arm with right leg)`);
ex.checks.plantedContacts = [];
const pk = X.fitMeasure(ex, 'trunkFlexion');
const Wt = L.fk(poses.actR, F.contacts), reachErr = r1(V.len(V.sub(Wt.wrist_r.p, reachAt(Wt))));
const footUp = r1(H.bottomOf(Wt, 'foot_l')), hipY = r1(Wt.hip_l.p[1]), ankY = r1(Wt.ankle_l.p[1]);
let freeMin = 1e9, handMin = 1e9; const legRep = H.loopReport(ex, { planted: ['leg_r', 'leg_l'], probe: (W, pz) => { for (const s of ['r', 'l']) { if (pz.ik[`leg_${s}`].weight < 0.999) freeMin = Math.min(freeMin, H.bottomOf(W, `foot_${s}`)); if (pz.ik[`arm_${s}`].weight < 0.999) handMin = Math.min(handMin, H.bottomOf(W, `hand_${s}`)); } } });
console.log(`Bird Dog Push Up: wrote ${L.write(ex)}\n  sweep ${JSON.stringify(sw)} peak ${pk.toFixed(1)} reachErr ${reachErr} wrist ${Wt.wrist_r.p.map(r1)} sh ${Wt.shoulder_r.p.map(r1)} footBottom ${footUp} ankle ${ankY} hip ${hipY} freeMin ${r1(freeMin)} handMin ${r1(handMin)} legSlide ${legRep.slide}`);
X.finishChecks(ex, ID, { slide: legRep.slide, floor: sw.floor });
if (sw.arm > 0.1) { console.error('FAIL: planted hand slides'); process.exitCode = 1; }
if (reachErr > 4) { console.error('FAIL: reach misses'); process.exitCode = 1; }
if (freeMin < -0.5 || handMin < -0.5 || footUp < 8) { console.error('FAIL: lifted limb touches the floor', freeMin); process.exitCode = 1; }
