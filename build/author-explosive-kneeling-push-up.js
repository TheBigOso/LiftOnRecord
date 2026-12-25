// Explosive Kneeling Push-Up:
// the plyometric push-up from the knees. Knee plank on a mat (knees behind the hips, shins down), hands a little wider
// than the shoulders; lower under control, then push explosively so the hands leave the floor for a moment, land softly
// on the same spot with the elbows giving, and reset. Bilateral, one rep per loop. The knees stay on their mat points
// (b6-14 makeKneePush, as author-kneeling-push-up.js); the palms are planted except in flight, where the arms are FK
// (fitted to the planted arms on lifted wrist targets) and the rigid body pivots up about the knees on a ballistic arc,
// as author-plyo-push-up.js.
const L = require('./lib');
const { r1, clone } = L;
const H = require('./families/hips');
const X = require('./families/b6-14');
const meta = require('./meta/explosive-kneeling-push-up.json');

const HAND_Z = 25, BOT_CHEST = 11, RISE = 6, LIFT = 5;
const F = X.makeKneePush({ handZ: HAND_Z, flarePole: [-1, 0.35, 0.5] });
const HAND_X = F.handXFor(0);
const ph = meta.timeline.phases, P = ph.map((p) => p.end); // setup, lower, explode, flight, land, reset ends
const top = F.topKey(HAND_X, { topElbow: 8 }).pose, cTop = F.chestMinY(L.fk(top, F.contacts)), cBot = BOT_CHEST;
const at = (c, u) => F.key(HAND_X, { chestY: c, u }).pose;
function fly(c, lift) {
  let q = clone(F.body(HAND_X, { chestY: c, u: 0 }).pose);
  q.ik = F.ikOf(HAND_X);
  for (const sd of ['r', 'l']) {
    const T = sd === 'r' ? F.WR0(HAND_X) : F.WL0(HAND_X), c0 = F.contacts.find((x) => x.id === `arm_${sd}`);
    q = H.fitArm(q, sd, c0, [T[0], T[1] + lift, T[2]], [{ [`shoulder_${sd}`]: clone(top.ch[`shoulder_${sd}`]), [`elbow_${sd}`]: clone(top.ch[`elbow_${sd}`]), [`wrist_${sd}`]: clone(top.ch[`wrist_${sd}`]) }]); delete q.__cost;
  }
  for (const sd of ['r', 'l']) { const qq = require('./families/b4-floorpush').matchLeg(q, sd, F.contacts); Object.assign(q.ch, { [`hip_${sd}`]: qq.ch[`hip_${sd}`], [`knee_${sd}`]: qq.ch[`knee_${sd}`], [`ankle_${sd}`]: qq.ch[`ankle_${sd}`] }); }
  q.ik.arm_r.weight = 0; q.ik.arm_l.weight = 0;
  return q;
}
const ease = (f) => f * f * (3 - 2 * f);
const poses = { top }, keyframes = [];
const add = (t, name, pose) => { if (pose) poses[name] = pose; keyframes.push({ t: +t.toFixed(3), pose: name }); };
add(0, 'top'); add(P[0], 'top');
for (let i = 1; i <= 5; i++) { const f = ease(i / 5); add(P[0] + ((P[1] - P[0]) * i) / 5, i === 5 ? 'bottom' : `down${i}`, at(cTop + (cBot - cTop) * f, f)); }
add(P[1] + 0.1, 'push1', at(cBot + (cTop - cBot) * 0.3, 0.75));
add(P[1] + 0.2, 'push2', at(cBot + (cTop - cBot) * 0.75, 0.35));
add(P[2], 'takeoff', clone(top));
const Tf = P[3] - P[2] - 0.04, tAp = P[2] + Tf / 2, h = (t) => { const x = (t - P[2]) / Tf; return 4 * RISE * x * (1 - x); };
const ts = [P[2] + 0.06, tAp - 0.03, tAp + 0.04, P[3] - 0.04];
ts.forEach((t, i) => { const x = (t - P[2]) / Tf, lift = LIFT * Math.min(1, 4 * x * (1 - x) * 1.05); add(t, `fly${i + 1}`, fly(cTop + h(t), +lift.toFixed(2))); });
add(P[3], 'land', clone(top));
add(P[3] + 0.2, 'absorb1', at(cTop + (cBot - cTop) * 0.3, 0.3));
add(P[4], 'absorb2', at(cTop + (cBot - cTop) * 0.42, 0.42));
add(P[4] + 0.35, 'rise1', at(cTop + (cBot - cTop) * 0.2, 0.2));
add(P[4] + 0.6, 'top'); add(meta.timeline.duration, 'top');

const ex = H.module_(meta, F.contacts, poses, keyframes);
ex.props = [{ id: 'mat', kind: 'mat', center: [5, 0, 0], size: [183, 0.6, 61] }];
X.wrapPoses(ex.poses);
const sw = F.sweep(ex, [], 1440), st = F.stats(top), sb = F.stats(poses.bottom);
const Wa = L.fk(poses.fly2, F.contacts);
const apexChest = F.chestMinY(Wa), apexWrist = Math.min(Wa.wrist_r.p[1], Wa.wrist_l.p[1]) - 2.6;
const set = H.setKin(ex), d = (v) => `≈${Math.round(v)}°`;
set('Elbow flexion', 'setup', `${d(st.elbow)} at the top (arms straight, not locked)`); set('Elbow flexion', 'peak', `${d(sb.elbow)} at the bottom (chest ${BOT_CHEST} cm above the floor)`);
set('Hand clearance', 'setup', 'Palms planted'); set('Hand clearance', 'peak', `Wrists about ${r1(apexWrist)} cm up and the chest ${r1(apexChest - cTop)} cm above its top position at the apex; about ${r1(P[3] - P[2])} s in the air`);
set('Body line', 'setup', `Trunk ${d(st.bodyAng)} above horizontal, knees to head in one line`); set('Body line', 'peak', `Rigid through the flight, pivoting on the knees (knees move ≤${sw.knee} cm)`);
set('Hand width', 'setup', `Wrists ${2 * HAND_Z} cm apart (shoulder joints ${Math.round(st.shW)} cm)`); set('Hand width', 'peak', 'Hands land on the same spot');
set('Tempo', 'setup', `Top ${P[0]} s`); set('Tempo', 'peak', `${r1(P[1] - P[0])} s down, ${r1(P[2] - P[1])} s explosive push, ${r1(P[3] - P[2])} s in the air, ${r1(P[4] - P[3])} s landing, ${r1(meta.timeline.duration - P[4])} s reset`);
const pk = X.fitMeasure(ex, 'trunkFlexion');
console.log(`Explosive Kneeling Push-Up: wrote ${L.write(ex)} handX ${HAND_X}\n  top elbow ${st.elbow.toFixed(0)} chest ${cTop.toFixed(1)}; bottom elbow ${sb.elbow.toFixed(0)}; apex chest +${(apexChest - cTop).toFixed(1)} wrist ${apexWrist.toFixed(1)} peak ${pk.toFixed(1)}\n  sweep ${JSON.stringify(sw)}`);
X.finishChecks(ex, 'explosive-kneeling-push-up', sw);
if (sw.knee > 0.6) { console.error('FAIL: knee leaves its mat point'); process.exitCode = 1; }
