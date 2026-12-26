// Forearms to Wide Grip Wall Push-up.
// Facing a wall, feet hip width and planted well back, body in one straight line. Start leaning on both forearms
// (upper arms level, elbows on the wall at shoulder height, forearms up the wall, palms flat, fingers up). Place the right
// hand on the wall wide of the shoulder, then the left, and press up to straight arms with the hands wide; then lower back
// onto the right forearm and the left forearm. Bilateral, alternating one arm at a time.
// Body keys are solved for root x / y / pitch with straight legs to the planted ankles and the trunk in line with the
// legs (as author-push-up-wall.js): the forearm lean puts the shoulder one upper-arm length (plus the forearm radius)
// from the wall; the wide-hand lean puts the shoulder at straight-arm reach from the wide hand. A one-hand-up key keeps the
// forearm lean with the free hand planted wide on a bent arm. Planted hands use H.wallHand contacts; a moving arm is
// released (contact weight 0) between its two wall spots and follows its FK channels.
const L = require('./lib');
const { R, V, rig, r1, clone } = L;
const H = require('./families/hips');
const meta = require('./meta/forearms-to-wide-grip-wall-push-up.json');

const FOOT_Z = 10, WALL_X = 78, FOREARM_R = 4, WIDE = 14, TOP_ELBOW = 12, HAND_DROP = 6;
const contacts = ['r', 'l'].map((s) => H.legC(s, { rot: H.footQ(0, 0) })).concat([H.wallHand('r'), H.wallHand('l')]);
const AR = [0, L.ANKLE_H, FOOT_Z], AL = [0, L.ANKLE_H, -FOOT_Z];
const legLen = (kf) => { const a = V.len(rig.byId.knee_r.offset), b = V.len(rig.byId.ankle_r.offset); return Math.sqrt(a * a + b * b + 2 * a * b * Math.cos(kf * R.DEG)); };
const LEG_D = legLen(3);
const trunkDir = (W) => V.norm(V.sub(W.neck_c7.p, W.pelvis.p));
const sag = (a, b) => Math.atan2(a[0] * b[1] - a[1] * b[0], a[0] * b[0] + a[1] * b[1]) / R.DEG;
const st = L.POSES.standing({ stance: FOOT_Z });
const base = clone(st.pose); delete base.ik;
for (const s of ['r', 'l']) { base.ch[`hip_${s}`] = { flex: 0, abd: 0, rot: 0 }; base.ch[`knee_${s}`] = { flex: 3 }; base.ch[`ankle_${s}`] = { dorsi: 0 }; }
const BEND0 = (() => { const W = L.fk(base); return sag(V.sub(W.hip_l.p, W.ankle_l.p), trunkDir(W)); })();
const legsObj = (W) => [(V.len(V.sub(W.hip_r.p, AR)) - LEG_D) * 4, (V.len(V.sub(W.hip_l.p, AL)) - LEG_D) * 4, (sag(V.sub(W.hip_l.p, AL), trunkDir(W)) - BEND0) * 0.6];
const leanOf = (W) => V.angle(V.sub(W.neck_c7.p, V.scale(V.add(AR, AL), 0.5)), [0, 1, 0]);
function body(extra, lean0, u) {
  const p = clone(base);
  p.ch.sc_r = { protract: r1(6 - 8 * u), elevate: 0 }; p.ch.sc_l = clone(p.ch.sc_r);
  p.ch.neck_c7 = { rot: 0, flex: r1(2 - 3 * u) }; p.ch.head_c1 = { rot: 0, flex: r1(2 - 3 * u) };
  p.root.rot = { pitch: -lean0 };
  const s = L.solvePose(p, ['root.pos.0', 'root.pos.1', 'root.rot.pitch'], [legsObj, extra], { iters: 400 });
  let q = s.pose;
  q.ik = { leg_r: { target: AR, weight: 1 }, leg_l: { target: AL, weight: 1 } };
  for (const sd of ['r', 'l']) { q = H.fitLeg(q, sd, contacts.find((c) => c.id === `leg_${sd}`), sd === 'r' ? AR : AL); delete q.__cost; }
  return q;
}
// palm-to-wrist offset along x for the wall hand orientation
const PALM_DX = (() => { const q = clone(base); q.ik = { arm_r: { target: [40, 130, 25], weight: 1 } }; const W = L.fk(q, contacts); return H.frontOf(W, 'hand_r') - W.wrist_r.p[0]; })();
// forearm lean: shoulder one upper arm (plus the forearm radius) from the wall
const UA = V.len(rig.byId.elbow_r.offset), FA = V.len(rig.byId.wrist_r.offset);
const ELB_FIX = +(process.env.EF ?? 2.6); // the solved elbow sits a little off the shoulder-height line: move the shoulder in so it reaches the wall
const bodyF = body((W) => [(W.shoulder_r.p[0] - (WALL_X - FOREARM_R - UA + ELB_FIX)) * 2], 40, 1);
const SF = L.fk(bodyF).shoulder_r.p;
const ELB = { r: [WALL_X - FOREARM_R, SF[1] - 2, SF[2] - 3], l: [WALL_X - FOREARM_R, SF[1] - 2, -(SF[2] - 3)] };
const FORE = { r: [r1(WALL_X - PALM_DX), r1(ELB.r[1] + FA - 1), r1(ELB.r[2])], l: [r1(WALL_X - PALM_DX), r1(ELB.l[1] + FA - 1), r1(ELB.l[2])] };
// wide-hand lean: straight arms to wide hands a little below shoulder height
const wideAt = (S) => ({ r: [r1(WALL_X - PALM_DX), r1(S[1] - HAND_DROP), r1(S[2] + WIDE)], l: [r1(WALL_X - PALM_DX), r1(S[1] - HAND_DROP), r1(-(S[2] + WIDE))] });
let HAND = wideAt(SF);
for (let i = 0; i < 3; i++) { const b = body((W) => [(V.len(V.sub(W.shoulder_r.p, HAND.r)) - L.reach(TOP_ELBOW)) * 3], 20, 0); HAND = wideAt(L.fk(b).shoulder_r.p); }
const bodyH = body((W) => [(V.len(V.sub(W.shoulder_r.p, HAND.r)) - L.reach(TOP_ELBOW)) * 3], 20, 0);
// arms: each side either 'fore' (forearm on the wall), 'wide' (hand planted wide) or 'free' (released, between spots)
const GUESS = (s) => H.WALL_ARM_GUESS(s).concat([{ [`shoulder_${s}`]: { plane: 80, elev: 95, axial: -80 }, [`elbow_${s}`]: { flex: 95 }, [`wrist_${s}`]: { pron: 0, flex: -10, dev: 0 } }]);
function withArms(b, spec) {
  let q = clone(b); const ik = Object.assign({}, q.ik);
  for (const s of ['r', 'l']) {
    const c = contacts.find((x) => x.id === `arm_${s}`), mode = spec[s];
    if (mode === 'free') continue;
    const tg = mode === 'fore' ? FORE[s] : HAND[s];
    ik[`arm_${s}`] = { target: tg, weight: 1 };
    q = H.fitArm(q, s, c, tg, GUESS(s)); delete q.__cost;
  }
  q.ik = ik;
  return q;
}
// a released arm halfway between the forearm spot and the wide spot, hand 8 cm off the wall
function freeArm(q, s, from) {
  const a = from.ch, out = clone(q);
  for (const j of ['shoulder', 'elbow', 'wrist', 'sc']) out.ch[`${j}_${s}`] = clone(a[`${j}_${s}`]);
  out.ch[`shoulder_${s}`].elev = r1(out.ch[`shoulder_${s}`].elev - 8); out.ch[`elbow_${s}`].flex = r1(Math.min(140, out.ch[`elbow_${s}`].flex + 15));
  out.ik[`arm_${s}`] = { target: (q.ik[`arm_${s}`] || { target: FORE[s] }).target, weight: 0 };
  return out;
}
const P = {};
P.F = withArms(bodyF, { r: 'fore', l: 'fore' });
P.RU = withArms(bodyF, { r: 'wide', l: 'fore' });
P.HF = withArms(bodyF, { r: 'wide', l: 'wide' });
P.LU = withArms(bodyF, { r: 'fore', l: 'wide' });
P.H = withArms(bodyH, { r: 'wide', l: 'wide' });
// released-arm keys: the moving arm's FK is the mean of its two planted fits, lifted a little off the wall
const mix = (a, b, s) => { const o = clone(a); for (const j of ['shoulder', 'elbow', 'wrist', 'sc']) { const A = a.ch[`${j}_${s}`], B = b.ch[`${j}_${s}`]; for (const c in A) o.ch[`${j}_${s}`][c] = r1((A[c] + (B[c] ?? A[c])) / 2); } return o; };
P.Rmid = freeArm(P.F, 'r', mix(P.F, P.RU, 'r')); P.Rmid.ik.arm_r.target = FORE.r;
P.Lmid = freeArm(P.RU, 'l', mix(P.RU, P.HF, 'l')); P.Lmid.ik.arm_l.target = FORE.l;
P.Rdn = freeArm(P.HF, 'r', mix(P.HF, P.LU, 'r')); P.Rdn.ik.arm_r.target = HAND.r;
P.Ldn = freeArm(P.LU, 'l', mix(P.LU, P.F, 'l')); P.Ldn.ik.arm_l.target = HAND.l;
for (const p of Object.values(P)) for (const j of Object.keys(p.ch)) for (const c in p.ch[j]) p.ch[j][c] = r1(L.wrap(p.ch[j][c]));
const keyframes = [[0, 'F'], [0.8, 'F'], [1.2, 'Rmid'], [1.6, 'RU'], [1.95, 'Lmid'], [2.15, 'HF'], [2.45, 'H'], [2.8, 'H'], [3.1, 'HF'], [3.35, 'Rdn'], [3.6, 'LU'], [4.0, 'Ldn'], [4.4, 'F'], [4.8, 'F']].map(([t, pose]) => ({ t, pose }));

const ex = H.module_(meta, contacts, P, keyframes);
ex.props = [{ id: 'wall', kind: 'wall', center: [r1(WALL_X + 5), 0, 0], size: [10, 220, 160] }];
let wallPen = { d: 1e9 }, elbowWall = { d: 1e9 };
const rep = H.loopReport(ex, { planted: ['arm_r', 'arm_l', 'leg_r', 'leg_l'], probe: (W, pz, t) => {
  for (const sh of rig.shapes) { if (/^(hand|thumb)_/.test(sh.id)) continue; const ids = sh.bilateral ? [`${sh.id}_r`, `${sh.id}_l`] : [sh.id]; for (const id of ids) { const d = WALL_X - H.frontOf(W, id) - (/^forearm_/.test(id) ? 0 : 1); if (d < wallPen.d) wallPen = { d: +d.toFixed(2), id, t: +t.toFixed(2) }; } }
} });
const WF = L.fk(P.F, contacts), WH = L.fk(P.H, contacts);
for (const s of ['r', 'l']) elbowWall.d = Math.min(elbowWall.d, +(WALL_X - FOREARM_R - WF[`elbow_${s}`].p[0]).toFixed(2));
const el = (W, s = 'r') => 180 - V.angle(V.sub(W[`shoulder_${s}`].p, W[`elbow_${s}`].p), V.sub(W[`wrist_${s}`].p, W[`elbow_${s}`].p));
const set = H.setKin(ex), d = (v) => `≈${Math.round(v)}°`;
set('Elbow flexion', 'setup', `${d(el(WF))} on the forearms (elbows ${elbowWall.d} cm off the wall)`); set('Elbow flexion', 'peak', `${d(el(WH))} on the hands (arms straight, not locked)`);
set('Body lean', 'setup', `${d(leanOf(WF))} from vertical on the forearms (ankles to C7)`); set('Body lean', 'peak', `${d(leanOf(WH))} on the hands`);
set('Hand width', 'setup', `Forearms ${Math.round(2 * FORE.r[2])} cm apart`); set('Hand width', 'peak', `Wrists ${Math.round(2 * HAND.r[2])} cm apart (shoulder joints ${Math.round(2 * SF[2])} cm), ${Math.round(HAND.r[1])} cm up`);
set('Tempo', 'setup', 'Forearms 0.8 s'); set('Tempo', 'peak', '0.8 s per arm up, 0.4 s at the top, 0.8 s per arm down');
const tfs = Object.values(P).map((p) => { const W = L.fk(p, contacts); return V.angle(V.sub(W.neck_c7.p, W.pelvis.p), [0, 1, 0]); });
ex.checks.measure = { name: 'trunkFlexion', min: Math.floor(Math.min(...tfs) - 3), max: Math.ceil(Math.max(...tfs) + 3) };
console.log(`Forearms to Wide Grip Wall Push-up: wrote ${L.write(ex)}\n  wall ${WALL_X} palmDX ${r1(PALM_DX)} fore ${JSON.stringify(FORE)} hands ${JSON.stringify(HAND)}\n  lean F ${leanOf(WF).toFixed(1)} H ${leanOf(WH).toFixed(1)} elbow F ${el(WF).toFixed(0)} H ${el(WH).toFixed(0)} elbowWall ${elbowWall.d}\n  ${JSON.stringify(rep)} wallGap ${JSON.stringify(wallPen)}`);
const viol = [];
for (const [n, p] of Object.entries(ex.poses)) for (const j in p.ch) { const lim = rig.byId[j] && rig.byId[j].limits; if (!lim) continue; for (const c in p.ch[j]) if (lim[c] && (p.ch[j][c] < lim[c][0] - 0.5 || p.ch[j][c] > lim[c][1] + 0.5)) viol.push(`${n}.${j}.${c}=${p.ch[j][c]}`); }
if (rep.slide > 0.05) { console.error('FAIL: planted contact slides'); process.exitCode = 1; }
if (rep.floor < -0.5) { console.error('FAIL: below the floor'); process.exitCode = 1; }
if (rep.dorsiR[1] > 35) { console.error('FAIL: ankle past its dorsiflexion limit'); process.exitCode = 1; }
if (wallPen.d < -0.5) { console.error('FAIL: body into the wall'); process.exitCode = 1; }
if (elbowWall.d > 3 || elbowWall.d < -1) { console.error(`FAIL: forearm elbows not on the wall (${elbowWall.d})`); process.exitCode = 1; }
if (viol.length) { console.error(`FAIL: joint limits ${viol.join(', ')}`); process.exitCode = 1; }
