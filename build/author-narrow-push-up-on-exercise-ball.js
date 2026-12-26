// Narrow Push-Up on Exercise Ball:
// an incline push-up with both hands close together on top of a 55 cm exercise
// ball (planted, about 16 cm apart), on the balls of the feet with the body in one straight line. Bend the elbows, keeping
// them in along the ribs, and lower the chest toward the ball; press back up to straight arms. The close hands put the
// load on the triceps; the ball adds instability. Bilateral. Gear: stability ball as a static prop (src/gear/attach.js).
// Plank legs and body line from build/families/push.js via build/families/b7-16.js pushAny (as the ball serratus plank).
const F8 = require('./families/b8-51');
const { L, V, r1, clone, H33, B7, G } = F8;
const GA = require('./families/gear-attach');
const ID = 'narrow-push-up-on-exercise-ball';
const m = F8.meta({
  id: ID, name: 'Narrow Push-Up on Exercise Ball', url: '',
  aliases: ['Close-grip stability ball push-up', 'Hands-on-ball narrow push-up', 'Swiss ball triceps push-up'],
  bodyPart: 'Upper Arms', secondary: ['Chest', 'Shoulders', 'Core'], equipment: ['Stability ball'], difficulty: 'Intermediate',
  mechanics: 'Compound (elbow extension and shoulder flexion)', plane: 'Sagittal', laterality: 'Bilateral, symmetric', side: 'bilateral',
  muscles: { target: ['triceps*', 'pecs*'], synergist: ['ant_deltoid*', 'serratus*'], stabilizer: ['core', 'rectus_abdominis', 'glute_max*', 'quads*'] },
  notes: { triceps: 'Close hands shift the work onto the elbow extensors.', pecs: 'Push the body away from the ball.', serratus: 'Keeps the shoulder blades on the ribs on the unstable ball.', core: 'Holds the body in one line; instability raises trunk demand (Behm 2010).' },
  breathing: ['Inhale as you lower, exhale as you press.', 'About 1.5 s down, 1 s up'],
  rx: ['2-4', '6-12', '2-0-1-0', '2-3 times a week', 'Feet on a bench, or a slower lowering.'],
  phases: [['setup', 'Plank on the ball', 0, 0.7, 'natural', 0.3, 'Hands close together on top of the ball, arms straight, body in one line on the balls of the feet.'],
    ['lower', 'Lower', 0.7, 2.2, 'inhale', 0.85, 'Bend the elbows, keeping them in, and lower the chest toward the ball.'],
    ['press', 'Press', 2.2, 3.2, 'exhale', 1, 'Press back up to straight arms without letting the hips sag.'],
    ['reset', 'Reset', 3.2, 3.8, 'natural', 0.3, 'Hold the plank; repeat.']],
  mistakes: [['Elbows flaring out', 'Keep the elbows in along the ribs.'], ['Hips sagging', 'Squeeze the glutes and brace.'], ['Ball rolling away', 'Centre the hands on top and move slowly.'], ['Half reps', 'Lower until the chest nearly touches the ball.']],
  kin: [['Elbows', 'About 90 degrees or more at the bottom (common coaching)', []], ['Body line', 'Straight from head to heels (Freeman 2006)', ['freeman2006']], ['Ball', 'Hands close together on top', []], ['Tempo', 'Controlled (clinical opinion)', []]],
  sources: ['freeman2006', 'behm2010'],
  safety: { cautions: ['Use a burst-resistant ball; place it against a wall if it rolls.', 'Wrist pain: shorten the range.'], modify: ['Knees down on the floor.'], regressions: ['Narrow push-up with the hands on a bench.'], progressions: ['Feet raised.', 'Pause at the bottom.'] },
  camera: 'threeQuarter', cameraOver: { threeQuarter: { yaw: 40, pitch: 16, label: '3/4' } }, planted: ['arm_r', 'arm_l', 'leg_r', 'leg_l'], still: [], measure: 'trunkFlexion',
});
const BALL_D = 55, RB = BALL_D / 2, HZ = 8, PALM = 2.6, BX = 56;
const F = B7.pushAny({ handY: 0, handZ: HZ, ankleZ: 10, footTilt: -14, flarePole: [-1, 0.4, 0.45] });
const HY = r1(RB + Math.sqrt(RB * RB - HZ * HZ) + PALM + 0.6);
const WR = [BX, HY, HZ], WL = [BX, HY, -HZ];
const ballS = { c: [BX, RB, 0], r: RB, rx: RB, ry: RB };
const dist = (a, b) => V.len(V.sub(a, b));
const seed = clone(F.base); seed.root.pos[1] += 30; seed.root.rot.pitch += 25;
const D0 = L.reach(7), D1 = L.reach(98);
const keyAt = (f) => { const d = D0 + (D1 - D0) * f; return F.key(WR, WL, [(W) => [(dist(W.shoulder_r.p, WR) - d) * 4, (dist(W.shoulder_l.p, WL) - d) * 4]], { sc: { protract: r1(6 - 10 * f), elevate: 2 }, neck: -2, seed }); };
const { poses, keyframes } = G.repDense(keyAt, { rest: 0.7, top: 2.2, hold: 2.3, back: 3.2, end: 3.8 }, 6);
B7.wrapAll(poses);
const ex = H33.assemble(m, { contacts: F.contacts, poses, keyframes, props: [GA.stabilityBall({ x: BX, z: 0, d: BALL_D, squash: 0, id: 'ball' }).prop] });
let handGap = [1e9, -1e9], other = { d: 1e9 };
const probe = (W, pose, t) => { const g = Math.min(GA.shapeBallGap(W, ballS, 'hand_r'), GA.shapeBallGap(W, ballS, 'hand_l')); handGap = [Math.min(handGap[0], g), Math.max(handGap[1], g)]; const c = GA.ballClear(W, ballS, { skip: /^(hand|thumb)_/ }); if (c.d < other.d) other = { d: r1(c.d), id: c.id, t: +t.toFixed(2) }; };
const Wt = L.fk(poses.rest, F.contacts), Wb = L.fk(poses.top, F.contacts);
const line = (W) => 180 - V.angle(V.sub(W.shoulder_r.p, W.hip_r.p), V.sub(W.ankle_r.p, W.hip_r.p));
H33.kin(ex, { Elbows: [H33.deg(poses.rest.ch.elbow_r.flex), `${H33.deg(poses.top.ch.elbow_r.flex)} at the bottom`], 'Body line': [`${Math.round(line(Wt))}° off straight`, `${Math.round(line(Wb))}° off straight`],
  Ball: [`${BALL_D} cm ball, hands ${2 * HZ} cm apart on top`, `Chest ${r1(GA.ballClear(Wb, ballS, { skip: /^(hand|thumb|forearm)_/ }).d)} cm above the ball at the bottom`], Tempo: ['0.7 s plank', '1.5 s down, 1 s up'] });
F8.done(ex, m, { probe, fails: () => [(handGap[0] < -2 || handGap[1] > 2) && `hands off the ball ${handGap.map(r1)}`, other.d < -0.5 && `body into the ball ${JSON.stringify(other)}`].filter(Boolean) });
console.log('  handGap', handGap.map(r1), JSON.stringify(other));
