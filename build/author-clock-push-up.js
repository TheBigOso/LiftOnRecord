// Clock Push-up: a push-up, then
// the hands walk around the feet like a clock hand (the feet pivot in place), a push-up in the new position, and the hands
// walk back. High plank on the balls of the feet, hands a little wider than the shoulders. Here the body turns 16 degrees
// about the feet in four hand steps (right, left, right, left), each hand lifting and re-planting, then returns. Push-up
// keys from push.js makePush; turned keys rotate the whole pose about the vertical axis through the feet (root yaw, hand
// targets rotated, the feet pivoting on the balls); each hand is released (weight 0, channels fitted) while it steps.
const L = require('./lib');
const { V, Q, r1, clone } = L;
const H = require('./families/hips');
const F = require('./families/b7-22');
const { makePush } = require('./families/push');

const ID = 'clock-push-up';
const meta = F.meta({
  id: ID, name: 'Clock Push-Up', url: '',
  aliases: ['Around the clock push-up', 'Rotating push-up', 'Clock walk push-up'], bodyPart: 'Chest', secondary: ['Shoulders', 'Triceps', 'Core'],
  equipment: ['Body weight'], difficulty: 'Intermediate', mechanics: 'Compound (push-up with lateral hand walking)', plane: 'Multiplanar', side: 'bilateral', cam: 'top',
  muscles: { target: F.both('pec', 'triceps', 'ant_deltoid'), synergist: [...F.both('serratus', 'obliques'), 'core'], stabilizer: F.both('glute_med', 'glute_max', 'quads', 'rhomboids_midtrap'), lengthened: [] },
  notes: Object.assign({ core: 'Holds the body in one line as the hands walk (clinical opinion).' }, F.notes2({ pec: 'Lowers and presses the body (Kim 2016).', triceps: 'Straighten the elbows.', ant_deltoid: 'Helps press and carries each hand step (clinical opinion).', serratus: 'Holds the shoulder blades on the ribs, most on one hand (clinical opinion).', obliques: 'Resist rotation while one hand is up (clinical opinion).', glute_med: 'Steady the hips as the body turns (clinical opinion).', glute_max: 'Keeps the hips from sagging.', quads: 'Keep the legs straight.', rhomboids_midtrap: 'Steady the shoulder blades.' })),
  breathing: { pattern: 'Breathe in as you lower, out as you press; breathe steadily through the hand walk.', cadence: 'About 2.4 s per push-up, 0.55 s per hand step' },
  rx: { sets: '3', reps: '1-2 laps around the clock', tempo: '1.5-0-1-walk', rest: '60-90 s', load: 'Bodyweight', progression: 'Walk further around the clock between push-ups' },
  phases: [
    { id: 'setup', label: 'High plank', end: 0.5, cue: 'High plank, hands a little wider than the shoulders, body in one line.', w: 0.4 },
    { id: 'push1', label: 'Push-up', end: 2.9, breath: 'inhale', cue: 'Lower the chest close to the floor and press back up.', w: 0.9 },
    { id: 'walk', label: 'Walk the hands around', end: 5.1, cue: 'Step the hands sideways one at a time; the feet pivot in place.', w: 0.6 },
    { id: 'push2', label: 'Push-up', end: 7.5, breath: 'exhale', cue: 'Push-up in the new position.', w: 0.9 },
    { id: 'back', label: 'Walk back', end: 9.7, cue: 'Walk the hands back to the start.', w: 0.6 },
    { id: 'reset', label: 'Plank', end: 10.1, cue: 'Plank; go again.', w: 0.4 },
  ],
  mistakes: [['Hips swinging as the hands walk', 'Brace and keep the hips in line.'], ['Big hand steps', 'Small steps keep the shoulders over the hands.'], ['Sagging during the push-ups', 'Squeeze the glutes and keep one line.'], ['Feet sliding', 'Pivot on the balls of the feet.']],
  kin: [['Elbow flexion', 'Arms straight at the top, about 90 degrees or more at the bottom (clinical opinion)', []], ['Body turn', 'Body turns about the feet as the hands walk (from the exercise name)', []], ['Body line', 'Head, trunk, hips and ankles in one line (clinical opinion)', []], ['Tempo', 'About 2.4 s per push-up, about 0.55 s per hand step (clinical opinion)', []]],
  safety: Object.assign({ cautions: ['Wrist pain: use fists or push-up handles.', 'Shoulder pain: smaller steps (clinical opinion).'] }, { modify: ['Kneeling clock push-up.'], regressions: ['Push-up.', 'Plank lateral hand walk.'], progressions: ['Walk a full half-circle between push-ups.'] }),
  act: F.act2({ pec: [0.15, 0.75], triceps: [0.15, 0.7], ant_deltoid: [0.15, 0.55], serratus: [0.2, 0.45], obliques: [0.2, 0.4], core: [0.3, 0.5], glute_med: [0.15, 0.3], glute_max: [0.15, 0.3], quads: [0.15, 0.25], rhomboids_midtrap: [0.1, 0.2] }),
  cite: ['kim2016'],
  guides: [],
  checks: { plantedContacts: [] },
});
const HAND_X = 46, BOT = 12, TE = +(process.env.TE || 14);
const P = makePush({ handY: 0, handZ: 25, ankleZ: 8, footTilt: -8, flarePole: [-1, 0.4, 0.45] });
const top0 = P.key(HAND_X, { armD: L.reach(TE), u: 0 }).pose, bot0 = P.key(HAND_X, { chestY: BOT, u: 1 }).pose;
const cTop = P.chestMinY(L.fk(top0, P.contacts));
const C = [P.AR[0], 0, 0], qy = (a) => Q.axis([0, 1, 0], a);
const rotP = (v, a) => V.add(C, Q.rot(qy(a), V.sub(v, C))).map(r1);
const HT0 = { r: top0.ik.arm_r.target.slice(), l: top0.ik.arm_l.target.slice() };
const armC = (s) => P.contacts.find((c) => c.id === `arm_${s}`);
// body turned b degrees, hands at their own angles (hr, hl); free: the released side with its lifted target
function turned(src, b, hr, hl, free = null, lift = 0) {
  let q = clone(src);
  q.root.pos = rotP(q.root.pos, b); q.root.rot = Object.assign({ pitch: 0, roll: 0 }, q.root.rot, { yaw: r1((q.root.rot.yaw || 0) + b) });
  const T = { r: rotP(HT0.r, hr), l: rotP(HT0.l, hl) };
  if (free) T[free.s] = V.add(rotP(HT0[free.s], free.a), [0, lift, 0]).map(r1);
  q.ik.arm_r = { target: T.r, weight: 1 }; q.ik.arm_l = { target: T.l, weight: 1 };
  for (const s of ['r', 'l']) q.ik[`leg_${s}`] = Object.assign({}, src.ik[`leg_${s}`], { target: rotP(src.ik[`leg_${s}`].target, b) });   // the feet pivot on the balls
  for (const s of ['r', 'l']) { q = H.fitArm(q, s, armC(s), T[s], [{ [`shoulder_${s}`]: clone(q.ch[`shoulder_${s}`]), [`elbow_${s}`]: clone(q.ch[`elbow_${s}`]) }]); delete q.__cost; }
  if (free) { q.ik[`arm_${free.s}`].weight = 0; q.ik[`arm_${free.s}`].target = rotP(HT0[free.s], free.to); }
  for (const j of Object.keys(q.ch)) for (const c in q.ch[j]) q.ch[j][c] = r1(L.wrap(q.ch[j][c]));
  return q;
}
const ST = +(process.env.ST || 4);   // body degrees per hand step
const poses = { top: top0, bot: bot0, botH: P.key(HAND_X, { chestY: BOT + 0.4, u: 1 }).pose };
for (let i = 1; i <= 2; i++) poses[`d${i}`] = P.key(HAND_X, { chestY: cTop + (BOT - cTop) * (i / 3), u: i / 3 }).pose;
const B = 4 * ST;
for (const n of ['top', 'bot', 'botH', 'd1', 'd2']) poses[`${n}T`] = turned(poses[n], B, B, B);
// walk: steps i = 1..4, right on odd, left on even; angles of the hands before / after each step
const walk = [], back = [];
let hr = 0, hl = 0;
for (let i = 1; i <= 4; i++) {
  const s = i % 2 ? 'r' : 'l', b0 = (i - 1) * ST, b1 = i * ST, from = s === 'r' ? hr : hl, to = from + 2 * ST * (i <= 2 ? 0.5 : 0.5) + (i <= 2 ? ST * 0 : 0);
  const tgt = Math.min(B, s === 'r' ? (i === 1 ? 2 * ST : B) : (i === 2 ? 2 * ST : B));
  const mid = (b0 + b1) / 2;
  poses[`w${i}a`] = turned(top0, mid, s === 'r' ? (from + tgt) / 2 : hr, s === 'l' ? (from + tgt) / 2 : hl, { s, a: (from + tgt) / 2, to: from }, 7);
  poses[`w${i}b`] = turned(top0, mid, s === 'r' ? (from + tgt) / 2 : hr, s === 'l' ? (from + tgt) / 2 : hl, { s, a: (from + tgt) / 2, to: tgt }, 7);
  poses[`w${i}r`] = turned(top0, b0, hr, hl, { s, a: from, to: from }, 1.5);
  if (s === 'r') hr = tgt; else hl = tgt;
  poses[`w${i}p`] = turned(top0, b1, hr, hl, { s, a: tgt, to: tgt }, 1.5);
  poses[`w${i}`] = turned(top0, b1, hr, hl);
  walk.push(`w${i}r`, `w${i}a`, `w${i}b`, `w${i}p`, `w${i}`);
}
// walk back: the exact reverse order of the walk keys (released targets swapped)
const rev = { ...poses };
const backKeys = [];
for (let i = 4; i >= 1; i--) { backKeys.push(`w${i}p`, `w${i}b`, `w${i}a`, `w${i}r`, i > 1 ? `w${i - 1}` : 'top'); }
const kfl = [['top', 0], ['top', 0.5], ['d1', 0.95], ['d2', 1.3], ['bot', 1.7], ['botH', 1.85], ['bot', 2.0], ['d2', 2.35], ['d1', 2.65], ['top', 2.9]];
let t = 2.9; const dt = 0.55;
for (let i = 0; i < 4; i++) { const w = walk.slice(5 * i, 5 * i + 5); kfl.push([w[0], t + dt * 0.08], [w[1], t + dt * 0.4], [w[2], t + dt * 0.5], [w[3], t + dt * 0.92], [w[4], t + dt]); t += dt; }
for (const [n, tt] of [['d1T', 5.55], ['d2T', 5.9], ['botT', 6.3], ['botHT', 6.45], ['botT', 6.6], ['d2T', 6.95], ['d1T', 7.25], ['topT', 7.5]]) kfl.push([n, tt]);
t = 7.5;
for (let i = 0; i < 4; i++) { const w = backKeys.slice(5 * i, 5 * i + 5); kfl.push([w[0], t + dt * 0.08], [w[1], t + dt * 0.4], [w[2], t + dt * 0.5], [w[3], t + dt * 0.92], [w[4], t + dt]); t += dt; }
kfl.push(['top', 10.1]);
// w4 equals the turned top: reuse it as topT for continuity
poses.topT = poses.w4;
const ex = H.module_(meta, P.contacts, poses, F.kf(kfl));
// the released (swapped-target) keys on the way back: weight-0 targets do not matter; planted hands checked below
let armErr = 0; const tl = L.R.buildTimeline(ex);
for (let i = 0; i <= 1200; i++) { const tt = (i / 1200) * ex.timeline.duration, pz = tl.pose(tt), W = L.R.evalPose(L.rig, pz, ex.contacts); for (const s of ['r', 'l']) { const k = pz.ik[`arm_${s}`]; if ((k.weight ?? 1) > 0.999) armErr = Math.max(armErr, V.len(V.sub(W[`wrist_${s}`].p, k.target))); } }
const rep = H.loopReport(ex, { planted: [] });
F.setMeasure(ex, 'trunkFlexion', 3);
const st = P.stats(top0), sb = P.stats(bot0);
const set = H.setKin(ex);
set('Elbow flexion', `${F.deg(st.elbow)} at the top`, `${F.deg(sb.elbow)} at the bottom (chest ${BOT} cm above the floor)`);
set('Body turn', 'Square to the start position', `${B}° about the feet in four hand steps, then back`);
set('Body line', `Trunk ${F.deg(st.bodyAng)} above horizontal`, 'Held through the walk');
set('Tempo', 'Plank 0.5 s', '2.4 s per push-up, 0.55 s per hand step');
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)} armErr ${armErr.toFixed(2)} measure ${JSON.stringify(ex.checks.measure)}`);
F.gate(ID, [rep.slide > 0.05 && 'feet slide', rep.floor < -0.5 && `below the floor ${JSON.stringify(rep.floorAt)}`, armErr > 1.5 && `planted hand off target ${armErr.toFixed(2)}`, F.limits(ex.poses).length && `limits ${F.limits(ex.poses).slice(0, 4)}`]);
