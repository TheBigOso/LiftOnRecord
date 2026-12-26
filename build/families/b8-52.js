// Batch 8 package b8-52: small shared helpers for the b8-52 authors. Reuses b7-22 (meta builder, chair kit) and other
// families without changing them.
//  - stool(S, opt): a padded stool drawn as one box prop under a seated pose (b7-22-chair seat, no backrest).
//  - GV(n, slug): movement reference link.
const L = require('../lib');
const { r1, clone } = L;
const C = require('./b7-22-chair');

// Padded stool: the chair seat box only (seat front edge under the mid-thigh), narrower and shallower than a chair.
function stool(S, { depth = 36, width = 36, color = '#4a4f57' } = {}) {
  const seat = C.seatChair(S, {})[0];
  const front = seat.center[0] + seat.size[0] / 2;
  return [{ id: 'stool', kind: 'box', center: [r1(front - depth / 2), 0, seat.center[2]], size: [depth, S.seatH, width], color }];
}
const GV = (n, slug, kind = 'videos') => '';

// b7-23 meta() with this package's movement reference reference (b7-23 looks its references up in a fixed table)
function proneMeta(spec, num, title, kind = 'videos') {
  const fs = require('fs'), path = require('path'), G3M = require('./g3-meta');
  const url = GV(num, spec.id, kind);
  const s = Object.assign({ difficulty: 'Beginner', equipment: ['Body weight'], camera: 'threeQuarter' }, spec, { ref: [String(num), url, title, false] });
  const m = G3M.write(s);

  if (spec.props) m.props = spec.props;
  fs.writeFileSync(path.join(__dirname, '../meta', `${spec.id}.json`), JSON.stringify(require('../clean-meta')(m), null, 1));
  return m;
}

/* ---------------- Side plank with raised support or a leg on a bench ---------------- */
// A copy of b7-38 sidePlank() (forearm support, right side down, head toward -X, chest facing +Z) generalised:
//  supportH: height of the surface under the forearm (0 = mat; a stool top raises the whole support);
//  feet: 'stack' (both feet planted at footH), 'top' (only the top / left foot planted at footH, e.g. on a bench: the
//        bottom leg is free and channel-driven), kneeL / kneeR: knee flexion of each leg in the hold.
// Keys are placed by the same root solve (root x, y, z, roll and the support shoulder blade) that keeps the support
// elbow on its point.
function sidePlankX({ supportH = 0, footH = 0, feet = 'stack', feetAbd = -3.5, kneeL = 9, kneeR = 9, topArm = null } = {}) {
  const F = require('./b7-38');
  const { R, V, Q, rig, clone } = L;
  const P = F.P, r3 = F.r3, z0 = F.z0;
  const ELBOW_Y = P.ELBOW_Y + supportH, WRIST_Y = P.PALM + supportH;
  const base = { root: { pos: [0, 34 + supportH, 0], rot: { yaw: -90, pitch: 0, roll: 75 } }, ch: {
    spine_l5: z0(), spine_t12: z0(), spine_t6: z0(), neck_c7: { rot: 0, flex: 0 }, head_c1: { rot: 0, flex: 0 },
    hip_r: { flex: 0, abd: feetAbd, rot: 0 }, hip_l: { flex: 0, abd: feetAbd, rot: 0 }, knee_r: { flex: kneeR }, knee_l: { flex: kneeL }, ankle_r: { dorsi: 0 }, ankle_l: { dorsi: 0 },
    sc_r: { protract: 4, elevate: -4 }, sc_l: { protract: 0, elevate: 0 },
    shoulder_l: { plane: 30, elev: 14, axial: 10 }, elbow_l: { flex: 12 }, wrist_l: { pron: 30, flex: 0, dev: 0 } } };
  if (topArm) Object.assign(base.ch, clone(topArm));
  const footId = feet === 'top' ? 'foot_l' : 'foot_r';
  const hold0 = F.solveX(base, ['root.pos.1', 'root.rot.roll'], [L.obj.atY('shoulder_r', ELBOW_Y + P.UA, 3), (W) => [(P.bottomOf(W, footId) - footH) * 3]]).pose;
  const W0 = L.fk(hold0), S0 = W0.shoulder_r.p;
  const E = [r3(S0[0]), ELBOW_Y, r3(S0[2])];
  const WT = [E[0], WRIST_Y, r3(E[2] + Math.sqrt(P.FA ** 2 - (WRIST_Y - ELBOW_Y) ** 2))];
  const AT = { r: W0.ankle_r.p.map(r3), l: W0.ankle_l.p.map(r3) };
  const HAND0 = Q.fromBasis([0, -1, 0], [0, 0, -1], [1, 0, 0]);
  const legSides = feet === 'stack' ? ['r', 'l'] : ['l'];
  const contacts = [Object.assign(L.handContact('r'), { label: supportH ? 'Right forearm (on the stool)' : 'Right forearm', pole: [0.15, -1, 0], handRot: P.qArr(HAND0) })];
  for (const sd of legSides) contacts.push(Object.assign(L.legContact(sd), { label: sd === 'r' ? 'Right foot (outer edge)' : (feet === 'top' ? (kneeL > 45 ? 'Left knee and shin (on the bench)' : 'Left foot (inner edge, on the bench)') : 'Left foot (stacked)'), pole: [0, 0, 1], handRot: P.qArr(W0[`ankle_${sd}`].q) }));
  hold0.ik = { arm_r: { target: WT, weight: 1 } };
  for (const sd of legSides) hold0.ik[`leg_${sd}`] = { target: AT[sd], weight: 1 };
  const anchor = (W) => V.sub(W.elbow_r.p, E).map((v) => v * 25);
  const setSag = (p, s) => { for (const j of ['spine_l5', 'spine_t12', 'spine_t6']) p.ch[j] = Object.assign({}, p.ch[j] || z0(), { latFlex: r3(s * (j === 'spine_t6' ? 0.6 : 1)) }); return p; };
  const TH = V.len(rig.byId.knee_r.offset), SH = V.len(rig.byId.ankle_r.offset);
  const legLen = (k) => Math.sqrt(TH * TH + SH * SH + 2 * TH * SH * Math.cos(k * R.DEG));
  const KN = { r: kneeR, l: kneeL };
  const kneeObj = () => (W) => legSides.map((sd) => (V.len(V.sub(W[`hip_${sd}`].p, AT[sd])) - legLen(KN[sd])) * 0.6);
  const lowHip = (W) => Math.min(P.bottomOf(W, 'pelvis'), P.bottomOf(W, 'buttock_r'), P.bottomOf(W, 'thigh_r'));
  const sc0 = base.ch.sc_r;
  function place(pose, extra) {
    const r0 = pose.root;
    const set = (x) => { const q = clone(pose); q.root = { pos: [x[0], x[1], x[2]], rot: { yaw: -90, pitch: 0, roll: x[3] } }; q.ch.sc_r = { protract: x[4], elevate: x[5] }; return q; };
    const res = (x) => { const W = L.fk(set(x), contacts); return [...anchor(W), ...extra(W), x[2] * 0.3, (x[4] - sc0.protract) * 0.05, (x[5] - sc0.elevate) * 0.05, Math.min(0, x[5] + 9.5) * 3, Math.min(0, x[4] + 22) * 3, Math.max(0, x[4] - 28) * 3]; };
    const x0 = [r0.pos[0], r0.pos[1], r0.pos[2] || 0, r0.rot.roll, pose.ch.sc_r.protract, pose.ch.sc_r.elevate];
    return set(R.solveLM(x0, res, { iters: 800 }).x.map(r3));
  }
  const finish = (p) => P.fitAll(p, contacts);
  const aS = legSides[0];
  const abdOf = (W) => Math.asin(Math.max(-1, Math.min(1, V.dot(V.norm(V.sub(W[`knee_${aS}`].p, W[`hip_${aS}`].p)), Q.rot(W.pelvis.q, [0, 0, 1]))))) / R.DEG;
  const W1 = L.fk(hold0, contacts);
  const holdK = { hip: lowHip(W1), elbow: P.elbowAngle(W1, 'r'), abd: abdOf(W1) };
  function key(k, start) {
    const p = clone(start || hold0);
    return finish(place(p, (W) => [(lowHip(W) - k.hip) * 3, (abdOf(W) - k.abd) * 0.5, ...kneeObj()(W).map((v) => v * 6), (P.elbowAngle(W, 'r') - k.elbow) * 0.5].concat(k.extra ? k.extra(W) : [])));
  }
  const hold = key(holdK);
  return { contacts, hold0, hold, holdK, key, place, finish, E, WT, AT, lowHip, setSag, anchor, ELBOW_Y, WRIST_Y };
}

/* ---------------- Copenhagen side plank (top leg on a bench, bottom leg lifts to it) ---------------- */
// Forearm side plank, right side down, the top (left) leg on a flat bench: the inner foot (bent: false) or the inner knee
// and shin (bent: true) rest on the pad. The bottom (right) leg is free and channel-driven: it hangs down toward the floor
// (hip abduction downAbd) and lifts up until it touches the underside of the pad (upAbd). The bench is drawn as a pad
// (box raised off the floor) on two end supports, running across the legs (along Z) so the bottom leg passes under it.
function copenhagen(meta, { bent = false, padTop = 42, padT = 4, downAbd = null, upAbd = null } = {}) {
  const F = require('./b7-38');
  const { V } = L;
  const knee = bent ? 90 : 9;
  const S = sidePlankX({ feet: 'top', footH: padTop, kneeL: knee, kneeR: knee });
  const ph = F.phaseEnds(meta);
  const W0 = L.fk(S.hold, S.contacts);
  // pad: inner edge of the bench at the left ankle (straight) or just past the left knee toward the hip (bent)
  const edgeX = bent ? W0.knee_l.p[0] - 6 : S.AT.l[0] - 6;
  const zc = bent ? r1(S.AT.l[2] / 2) : r1(S.AT.l[2] + 2);
  const PAD = { id: 'bench_pad', kind: 'box', center: [r1(edgeX + 15), padTop - padT, zc], size: [30, padT, 84], color: '#2f3640' };
  const legs = [-1, 1].map((sg, i) => ({ id: `bench_leg${i + 1}`, kind: 'box', center: [r1(edgeX + 15), 0, r1(zc + sg * 38)], size: [26, padTop - padT, 4], color: '#9aa1aa' }));
  const props = [PAD, ...legs];
  const legAt = (abd) => { const p = clone(S.hold); p.ch.hip_r = Object.assign({}, p.ch.hip_r, { abd: r1(abd) }); return p; };
  // lowest the bottom leg can go (foot just off the floor) and highest (top of the leg just under the pad)
  const C = require('./b7-22-chair');
  const clr = (abd, box) => C.boxClear(L.fk(legAt(abd), S.contacts), box, { skip: /_l$|^(pelvis|buttock|abdomen|chest|ribcage|neck|head|upperarm|forearm|hand|thumb)/ }).d;
  const P = F.P;
  const footLow = (abd) => P.bottomOf(L.fk(legAt(abd), S.contacts), 'foot_r');
  let dn = downAbd, up = upAbd;
  if (dn == null) { dn = 0; while (footLow(dn + 0.5) > 3 && dn < 60) dn += 0.5; }
  if (up == null) { up = dn; while (clr(up - 0.5, PAD) > 0.6 && up > -25) up -= 0.5; }
  const N = 4, poses = { down: legAt(dn), up: legAt(up), upH: legAt(up + 0.6) };
  for (let i = 1; i < N; i++) poses[`m${i}`] = legAt(dn + (up - dn) * F.ease(i / N));
  const kf = [{ t: 0, pose: 'down' }, { t: ph.setup, pose: 'down' }];
  const seg = (t0, t1, names) => names.forEach((n, i) => kf.push({ t: +(t0 + ((t1 - t0) * (i + 1)) / names.length).toFixed(3), pose: n }));
  const ups = [...Array(N - 1)].map((_, i) => `m${i + 1}`).concat('up'), downs = [...Array(N - 1)].map((_, i) => `m${N - 1 - i}`).concat('down');
  let t = ph.setup;
  for (const [u, h, d] of [['lift', 'hold', 'lower'], ['lift2', 'hold2', 'lower2']]) {
    seg(t, ph[u], ups); kf.push({ t: +((ph[u] + ph[h]) / 2).toFixed(3), pose: 'upH' }, { t: ph[h], pose: 'up' }); seg(ph[h], ph[d], downs); t = ph[d];
  }
  kf.push({ t: meta.timeline.duration, pose: 'down' });
  const ex = require('./hips').module_(meta, S.contacts, poses, kf);
  ex.props = props;
  // clearances over the loop: body (minus the top leg resting on the pad) vs the pad and supports
  let box = { d: 1e9 };
  { const tl = L.R.buildTimeline(ex); for (let tt = 0; tt <= ex.timeline.duration; tt += 0.05) { const W = L.R.evalPose(L.rig, tl.pose(tt), S.contacts); for (const b of props) { const c = C.boxClear(W, b, { skip: b === PAD ? /^(foot_l|toe_l|calf_l|shank_l)$/ : null }); if (c.d < box.d) box = Object.assign(c, { box: b.id, t: +tt.toFixed(2) }); } } }
  const Wd = L.fk(poses.down, S.contacts), Wu = L.fk(poses.up, S.contacts);
  return { S, ex, poses, props, PAD, dn, up, box, Wd, Wu, ph, gapUp: clr(up, PAD), footDown: footLow(dn), V };
}

module.exports = { stool, GV, proneMeta, sidePlankX, copenhagen };
