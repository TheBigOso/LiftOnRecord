// Isometric Wipers: a wide push-up
// position (hands well outside the shoulders, feet a little wider than the hips, body in one line). Lower halfway, then,
// staying low, shift the chest across toward the right hand (right elbow bends more, left arm straightens), then across to
// the left hand, back to the right, return to the middle and press up. Bilateral. Palms and the balls of the feet planted
// (arm and leg contacts, constant targets); the low keys solve the root (x, y, pitch with the sideways shift given) for
// the chest height and the straight body line (push.js makePush base and solver objectives).
const L = require('./lib');
const { R, V, r1, clone } = L;
const H = require('./families/hips');
const X = require('./families/b6-14');
const B = require('./families/b4-floorpush');
const { makePush } = require('./families/push');
const F8 = require('./families/b8-63');

const ID = 'isometric-wipers';
const meta = F8.pushSpec({
  id: ID, name: 'Isometric Wipers', url: '', camera: 'threeQuarter', difficulty: 'Advanced', plane: 'Frontal', laterality: 'Bilateral, alternating',
  aliases: ['Push-up wipers', 'Low push-up side-to-side shifts', 'Windshield wiper push-up hold'], mechanics: 'Compound (low push-up hold with side-to-side weight shifts)',
  breathing: ['Breathe in as you lower, keep breathing slowly through the shifts, breathe out as you press up.', 'About 1.2 s per shift'],
  rx: ['3', '3-5 shifts each way', 'Slow shifts, low hold', '2-3 times a week', 'Lower hold, then archer push-ups'],
  phases: [
    ['setup', 'Wide plank', 0, 0.6, 'natural', 0.35, 'Hands wide, well outside the shoulders, feet a little wider than the hips, body straight.'],
    ['lower', 'Lower halfway', 0.6, 1.8, 'inhale', 0.7, 'Lower as one piece until the chest is about a fist above the floor.'],
    ['right', 'Shift right', 1.8, 3.0, 'natural', 0.9, 'Staying low, shift the chest across toward the right hand; the left arm straightens.'],
    ['left', 'Shift left', 3.0, 5.0, 'natural', 0.95, 'Wipe across low to the left hand.'],
    ['back', 'Back to the right and centre', 5.0, 6.8, 'natural', 0.9, 'Wipe back to the right, then to the middle.'],
    ['press', 'Press up', 6.8, 7.8, 'exhale', 0.85, 'Press up to straight arms.'],
    ['reset', 'Top', 7.8, 8.3, 'natural', 0.35, 'Reset, then repeat.'],
  ],
  kin: [['Hand width', 'About one and a half to two times shoulder width (clinical opinion)'], ['Shift', 'Chest moves toward one hand while the other arm straightens (from the exercise name)'], ['Elbow flexion', 'Working elbow bent about 90 degrees, the other arm nearly straight (clinical opinion)'], ['Body line', 'Head, trunk, hips and ankles in one straight line (clinical opinion)'], ['Tempo', 'Slow shifts, about 1-2 s each way (clinical opinion)']],
  mistakes: [['Rising up between the shifts', 'Keep the chest at the same low height as you wipe across.'], ['Hips sagging or twisting', 'Brace; the body stays one plank as it slides sideways.'], ['Shoulders shrugging', 'Keep the shoulders down away from the ears.'], ['Hands too narrow', 'Set the hands wide so the chest can travel between them.']],
  planted: ['arm_r', 'arm_l', 'leg_r', 'leg_l'],
  safety: { cautions: ['The shifted side carries most of the body weight: build up gradually.'], regressions: ['Kneeling wipers.', 'Wide push-up.'], progressions: ['Lower hold.', 'Archer push-up.'] },
});
const HAND_X = 44, HAND_Z = 36, BOT = 14, SHIFT = +(process.env.SH || 15), ANK = 12;
const F = makePush({ handY: 0, handZ: HAND_Z, ankleZ: ANK, footTilt: -8, flarePole: [-1, 0.4, 0.6] });
const T = { hold: 0.6, down: 1.2, pause: 0, up: 1.0, D: 8.3 };
const top = F.key(HAND_X, { armD: L.reach(8), u: 0 }).pose;
const W0 = L.fk(top, F.contacts), cTop = F.chestMinY(W0);
const legD = { r: V.len(V.sub(W0.hip_r.p, F.AR)), l: V.len(V.sub(W0.hip_l.p, F.AL)) };
const trunk = (W) => V.norm(V.sub(W.neck_c7.p, W.pelvis.p));
// shifted low key: the low middle pose turned about the vertical through the mid point of the feet (yaw) so the
// shoulders travel z cm sideways at the same height (the planted feet are the pivot); arms and legs refitted
const PIV = V.scale(V.add(F.AR, F.AL), 0.5);
function low(mid, z) {
  const Wm = L.fk(mid, F.contacts), S = V.scale(V.add(Wm.shoulder_r.p, Wm.shoulder_l.p), 0.5);
  const rr = Math.hypot(S[0] - PIV[0], S[2] - PIV[2]), a = Math.asin(z / rr) / R.DEG;   // + yaw turns +x toward -z
  const ang = -a * R.DEG, c = Math.cos(ang), sn = Math.sin(ang);
  let q = clone(mid); const d = V.sub(q.root.pos, PIV);
  q.root.pos = [r1(PIV[0] + c * d[0] + sn * d[2]), q.root.pos[1], r1(PIV[2] - sn * d[0] + c * d[2])];
  q.root.rot = Object.assign({}, q.root.rot, { yaw: r1((q.root.rot.yaw || 0) - a) });
  const y0 = F.chestMinY(Wm), legD = (W, s) => V.len(V.sub(W[`hip_${s}`].p, s === 'r' ? F.AR : F.AL));
  const Lm = { r: legD(Wm, 'r'), l: legD(Wm, 'l') };
  q = L.solvePose(q, ['root.pos.0', 'root.pos.1'], [(W) => [(F.chestMinY(W) - y0) * 2, ...['r', 'l'].map((s) => Math.max(0, legD(W, s) - Math.min(Lm.r, Lm.l)) * 8)]], { iters: 200 }).pose;
  for (const s of ['r', 'l']) { q = B.matchLeg(q, s, F.contacts); q = B.matchArm(q, s, F.contacts); }
  return q;
}

const ease = (f) => f * f * (3 - 2 * f);
const poses = { top }, keyframes = [{ t: 0, pose: 'top' }, { t: 0.6, pose: 'top' }];
for (let i = 1; i <= 4; i++) { const u = ease(i / 4), n = i === 4 ? 'mid' : `d${i}`; poses[n] = F.key(HAND_X, { chestY: cTop + (BOT - cTop) * u, u }).pose; keyframes.push({ t: +(0.6 + 0.3 * i).toFixed(3), pose: n }); }
const sh = (f, n) => { poses[n] = low(poses.mid, SHIFT * f); return n; };
const path = [[2.2, sh(0.4, 'r1')], [2.6, sh(0.8, 'r2')], [3.0, sh(1, 'R')], [3.3, 'R'], [3.7, 'r2'], [4.0, 'mid'], [4.3, sh(-0.8, 'l2')], [4.7, sh(-1, 'L')], [5.0, 'L'], [5.4, 'l2'], [5.7, 'mid'], [6.0, 'r2'], [6.3, 'R'], [6.55, 'r2'], [6.8, 'mid']];
for (const [t, n] of path) keyframes.push({ t, pose: n });
for (let i = 1; i < 4; i++) { const u = 1 - ease(i / 4), n = `u${i}`; poses[n] = F.key(HAND_X, { chestY: cTop + (BOT - cTop) * u, u }).pose; keyframes.push({ t: +(6.8 + 0.25 * i).toFixed(3), pose: n }); }
keyframes.push({ t: 7.8, pose: 'top' }, { t: 8.3, pose: 'top' });
for (const p of Object.values(poses)) { p.root.pos[2] = p.root.pos[2] || 0; p.root.rot = Object.assign({ yaw: 0, roll: 0 }, p.root.rot); }
const ex = H.module_(meta, F.contacts, poses, keyframes);
const sw = F.sweep(ex), st = F.stats(top), md = F.stats(poses.mid), Wr = L.fk(poses.R, F.contacts), mR = R.measures(Wr);
const set = F8.trySet(ex), d = (v) => `≈${Math.round(v)}°`;
set('Hand width', 'setup', `Wrists ${2 * HAND_Z} cm apart (shoulder joints ${Math.round(st.shW)} cm): about ${Math.round((100 * 2 * HAND_Z) / st.shW)}% of shoulder width`); set('Hand width', 'peak', 'Unchanged (hands planted)');
set('Shift', 'setup', `Chest ${BOT} cm above the floor in the middle`); set('Shift', 'peak', `Body slides ${SHIFT} cm toward each hand at the same height`);
set('Elbow flexion', 'setup', `${d(st.elbow)} at the top, ${d(md.elbow)} low in the middle`); set('Elbow flexion', 'peak', `Shifted right: right ${d(mR.elbowR)}, left ${d(mR.elbowL)}`);
set('Body line', 'setup', `Trunk ${d(st.bodyAng)} above horizontal; bend ${st.bend.toFixed(1)}°`); set('Body line', 'peak', `Low: trunk ${d(md.bodyAng)}; bend ${md.bend.toFixed(1)}°`);
set('Tempo', 'setup', '1.2 s down'); set('Tempo', 'peak', 'About 1.2 s per shift across, 1 s up');
F8.dashKin(ex);
const pk = X.fitMeasure(ex, 'trunkFlexion');
console.log(`Isometric Wipers: wrote ${L.write(ex)}\n  mid elbow ${md.elbow.toFixed(0)} R elbows ${mR.elbowR.toFixed(0)}/${mR.elbowL.toFixed(0)} chest ${F.chestMinY(Wr).toFixed(1)}\n  sweep ${JSON.stringify(sw)} peak ${pk.toFixed(1)}`);
X.finishChecks(ex, ID, { slide: Math.max(sw.arm, sw.leg), floor: sw.floor });
if (mR.elbowL > mR.elbowR - 30) { console.error('FAIL: far arm not straightening on the shift'); process.exitCode = 1; }
