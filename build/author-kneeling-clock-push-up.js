// Kneeling Clock Push-up: a
// kneeling push-up whose hand position moves around a clock face. Knee plank on a mat (knees behind the hips, shins flat),
// hands a little wider than the shoulders. One push-up; then the hands walk one step at a time to the right (right hand,
// then left), the body pivoting about the knees about 14 degrees, like a clock hand; a second push-up there; then the hands
// walk back (left hand first) to 12 o'clock. Built on b6-14 makeKneePush (author-kneeling-push-up.js): the pivoted keys are
// the same solved poses turned about the knee midpoint (root yaw + rotated IK targets). While the hands walk, the legs are
// released (weight 0, fitted channels) so the shins pivot on the mat; the stepping hand is released and lifted (FK).
const L = require('./lib');
const { V, Q, r1, clone } = L;
const H = require('./families/hips');
const X = require('./families/b6-14');
const S = require('./families/b7-25');
const BF = require('./families/b4-floorpush');

const ID = 'kneeling-clock-push-up';
const PH = [0.6, 2.0, 2.2, 3.0, 4.6, 6.0, 6.2, 7.0, 8.6];
const meta = S.pushSpec({
  planted: ['arm_r', 'arm_l', 'leg_r', 'leg_l'], id: ID, name: 'Kneeling Clock Push-up', url: '', knees: true,
  aliases: ['Clock push-up on the knees', 'Around-the-clock kneeling push-up', 'Kneeling rotating push-up'],
  breathing: ['Breathe in as you lower, breathe out as you press up; breathe easily while the hands walk.', 'About 1.4 s down, 0.8 s up, 1.6 s to walk the hands'],
  rx: ['2-3', '4-6 positions each way', '1.5-0-1-0', '2-3 times a week', 'Bigger steps around the clock, then the full clock push-up on the toes'],
  phases: [
    ['setup', 'Knee plank at 12 o\'clock', 0, PH[0], 'natural', 0.35, 'Knees on the mat behind the hips, hands a little wider than the shoulders, body straight from knees to head.'],
    ['lower', 'Lower', PH[0], PH[1], 'inhale', 0.7, 'Lower the chest toward the floor as one piece, elbows about 45 degrees from the body.'],
    ['bottom', 'Bottom', PH[1], PH[2], 'inhale', 0.85, 'Chest just above the floor; hips stay in line.'],
    ['press', 'Press up', PH[2], PH[3], 'exhale', 0.9, 'Push the floor away until the arms are straight.'],
    ['walkRight', 'Walk the hands to 1 o\'clock', PH[3], PH[4], 'natural', 0.5, 'Step the right hand, then the left, a hand width to the right; the body pivots about the knees like a clock hand.'],
    ['lower2', 'Lower', PH[4], PH[5], 'inhale', 0.7, 'Same push-up in the new position: lower as one piece.'],
    ['bottom2', 'Bottom', PH[5], PH[6], 'inhale', 0.85, 'Chest just above the floor.'],
    ['press2', 'Press up', PH[6], PH[7], 'exhale', 0.9, 'Push the floor away.'],
    ['walkBack', 'Walk back to 12 o\'clock', PH[7], PH[8], 'natural', 0.4, 'Step the left hand, then the right, back to the start; keep the hips square and in line.'],
  ],
  mistakes: [['Hips piking while the hands walk', 'Keep the knee-to-head line and brace before each step.'], ['Elbows flaring wide', 'Keep them about 45 degrees from the body.'], ['Rushing the steps', 'Plant each hand fully before moving the other.'], ['Half reps', 'Lower until the chest is close to the floor at every position.']],
  kin: [['Hand width', 'Shoulder width or a little wider (Kim 2016)', ['kim2016']], ['Elbow flexion', 'Arms straight but not locked at the top, about 90 degrees or more at the bottom (clinical opinion)'], ['Elbow tuck (upper arm from the trunk)', 'About 30-45 degrees from the body at the bottom (clinical opinion)'], ['Body line', 'Knees in one straight line with the trunk throughout (clinical opinion)'], ['Clock step', 'The body pivots about the knees one small step at a time (clinical opinion)'], ['Tempo', 'Controlled, about 1.5 s down and 1 s up (Marcolin 2015)', ['marcolin2015']]],
  safety: { regressions: ['Kneeling push-up without the walk.', 'Incline push-up with the hands on a bench.'], progressions: ['Clock push-up on the toes.', 'Bigger steps around the clock.'] },
});

const HAND_Z = 24, BOT_CHEST = 9, YAW = -14, LIFT = 5;   // negative yaw: the head turns toward +Z (the athlete's right)
const F = X.makeKneePush({ handZ: HAND_Z, flarePole: [-1, 0.3, 0.5] });
const HAND_X = F.handXFor(0);
const T = { hold: PH[0], down: PH[1] - PH[0], pause: PH[2] - PH[1], up: PH[3] - PH[2], D: PH[3] };
const rep = F.rep(HAND_X, { topElbow: 8, botChest: BOT_CHEST, T });
for (const p of Object.values(rep.poses)) p.root.rot = { yaw: 0, pitch: p.root.rot.pitch, roll: 0 };
const WALK = F.topKey(HAND_X, { topElbow: 38 }).pose; WALK.root.rot = { yaw: 0, pitch: WALK.root.rot.pitch, roll: 0 };
const PIV = [(F.K.r[0] + F.K.l[0]) / 2, 0, 0];
const rotP = (v, a) => { const q = Q.axis([0, 1, 0], a), d = V.sub(v, PIV); return V.add(PIV, Q.rot(q, d)).map((x) => +x.toFixed(3)); };
// a solved pose turned about the knee midpoint by a (deg)
function turn(p, a) {
  const q = clone(p);
  q.root.rot = { yaw: r1(a), pitch: p.root.rot.pitch, roll: 0 };
  const W0 = L.fk(p, F.contacts), W1 = L.fk(Object.assign(clone(q), { root: { pos: p.root.pos, rot: q.root.rot } }), F.contacts);
  // root position: keep the pelvis on the rotated path
  q.root.pos = V.add(p.root.pos, V.sub(rotP(W0.pelvis.p, a), W1.pelvis.p)).map((x) => +x.toFixed(3));
  for (const k of Object.keys(q.ik)) q.ik[k] = { target: rotP(p.ik[k].target, a), weight: p.ik[k].weight };
  return q;
}
const top = rep.poses.top;
const TGT = (s, a) => rotP(top.ik[`arm_${s}`].target, a);
// walking keys: body yaw a; planted hands at the angles in `hands`; free: { s, from, to, f } released hand s on its way
// from angle `from` to `to` (f = 0 at the old point, 0.5 lifted midway, 1 at the new point); legs released unless legs
function walkKey(a, hands, free, legs = false) {
  let q = turn(WALK, a);
  if (!legs) { q.ik.leg_r.weight = 0; q.ik.leg_l.weight = 0; }
  for (const s of ['r', 'l']) q.ik[`arm_${s}`] = { target: TGT(s, hands[s]), weight: 1 };
  for (const s of ['r', 'l']) q = BF.matchArm(q, s, F.contacts);
  if (free) {
    const s = free.s, A0 = TGT(s, free.from), A1 = TGT(s, free.to), f = free.f;
    const pt = V.add(V.add(V.scale(A0, 1 - f), V.scale(A1, f)), [0, LIFT * Math.sin(Math.PI * f), 0]);
    const c = F.contacts.find((x) => x.id === `arm_${s}`);
    q = BF.armFK(q, s, c, pt);
    q.ik[`arm_${s}`] = { target: f < 0.5 ? A0 : A1, weight: 0 };
  }
  return q;
}
const poses = Object.assign({}, rep.poses);
for (const [k, p] of Object.entries(rep.poses)) poses[`${k}T`] = turn(p, YAW);
const A = YAW;
// one hand step: names [release, lifted, catch, planted]
function stepKeys(tag, a0, a1, s, other, from, to) {
  const hp = (ang) => (s === 'r' ? { r: ang, l: other } : { r: other, l: ang });
  poses[`${tag}a`] = walkKey(a0, hp(from), { s, from, to, f: 0 });
  poses[`${tag}b`] = walkKey((a0 + a1) / 2, hp(from), { s, from, to, f: 0.5 });
  poses[`${tag}c`] = walkKey(a1, hp(to), { s, from, to, f: 1 });
  poses[`${tag}d`] = walkKey(a1, hp(to));
  return ['a', 'b', 'c', 'd'].map((x) => tag + x);
}
poses.w0 = walkKey(0, { r: 0, l: 0 }, null, true); poses.wA = walkKey(A, { r: A, l: A }, null, true);
const goR = ['w0', ...stepKeys('sr', 0, A * 0.5, 'r', 0, 0, A), ...stepKeys('sl', A * 0.5, A, 'l', A, 0, A), 'wA'];
const goB = ['wA', ...stepKeys('bl', A, A * 0.5, 'l', A, A, 0), ...stepKeys('br', A * 0.5, 0, 'r', 0, A, 0), 'w0'];
const kf = rep.keyframes.slice();
const w = (t0, t1, names) => names.forEach((n, i) => kf.push({ t: +(t0 + ((t1 - t0) * (i + 1)) / (names.length + 1)).toFixed(3), pose: n }));
w(PH[3], PH[4], goR);
kf.push({ t: PH[4], pose: 'topT' });
for (const k of rep.keyframes) if (k.t > PH[0] && k.t <= PH[3]) kf.push({ t: +(PH[4] + k.t - PH[0]).toFixed(3), pose: `${k.pose}T` });
w(PH[7], PH[8], goB);
kf.push({ t: PH[8], pose: 'top' });
kf.sort((a, b) => a.t - b.t);
for (let i = kf.length - 1; i > 0; i--) if (Math.abs(kf[i].t - kf[i - 1].t) < 1e-3) kf.splice(i, 1);
X.wrapPoses(poses);
const ex = H.module_(meta, F.contacts, poses, kf);
const sw = F.sweep(ex), st = F.stats(rep.poses.top), bot = F.stats(rep.poses.bottom);
X.pushKin(H.setKin(ex), st, bot, { T, botNote: `chest ${BOT_CHEST} cm above the floor`, handNote: (s) => `Wrists ${2 * HAND_Z} cm apart (shoulder joints ${Math.round(s.shW)} cm); knees ${Math.round(HAND_X - F.K.r[0])} cm behind the wrists` });
const set = H.setKin(ex);
set('Clock step', 'setup', '12 o\'clock: hands straight ahead of the knees'); set('Clock step', 'peak', `Body pivoted ${Math.abs(YAW)}° about the knees in two hand steps (hands lift ${LIFT} cm)`);

const pk = X.fitMeasure(ex, 'trunkFlexion');
console.log(`Kneeling Clock Push-up: wrote ${L.write(ex)} handX ${HAND_X}\n  sweep ${JSON.stringify(sw)} peak ${pk.toFixed(1)}`);
X.finishChecks(ex, ID, { floor: sw.floor });
