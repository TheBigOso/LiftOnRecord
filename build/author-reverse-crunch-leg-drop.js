// Reverse Crunch Leg Drop.
// Supine on a mat, arms by the sides palms down (planted hands), hips and knees bent about 90 degrees (tabletop). Curl
// the pelvis up off the mat bringing the knees toward the chest (reverse crunch), roll back down to tabletop, then
// straighten the legs and lower them to about 20 degrees from the floor, hover, and bend them back to tabletop. The
// upper back, shoulders and head stay down. Pelvis curl as author-reverse-crunch.js (T6 locked while the lumbar curls).
const L = require('./lib');
const { V, Q, r1, clone } = L;
const C = require('./families/core-a');
const K = require('./families/b7-37');
const meta = require('./meta/reverse-crunch-leg-drop.json');

const { pose: lie0, HC } = K.supineHands({ kneeFlex: 0 });
const W0 = L.fk(lie0), T6 = W0.spine_t6.p, T6F = Q.rot(W0.spine_t6.q, [0, 1, 0]);
const P0 = lie0.root.rot.pitch;
function curl(c) {
  const p = clone(lie0); p.root.rot.pitch = r1(P0 + c);
  return L.solvePose(p, ['root.pos.0', 'root.pos.1', 'ch.spine_l5.flex', 'ch.spine_t12.flex'], [
    (W) => V.sub(W.spine_t6.p, T6).map((v) => v * 4),
    (W) => V.sub(Q.rot(W.spine_t6.q, [0, 1, 0]), T6F).map((v) => v * 40),
    (W, q) => [((q.ch.spine_l5.flex - lie0.ch.spine_l5.flex) - 2 * (q.ch.spine_t12.flex - lie0.ch.spine_t12.flex)) * 0.05],
  ], { iters: 400 }).pose;
}
function legsAt(p, thigh, knee = 90, dorsi = -15) {
  const q = clone(p);
  for (const s of ['r', 'l']) { q.ch[`knee_${s}`] = { flex: knee }; q.ch[`ankle_${s}`] = { dorsi }; }
  let lo = 0, hi = 140;
  for (let i = 0; i < 50; i++) { const h = (lo + hi) / 2; q.ch.hip_r = { flex: h, abd: -2, rot: 0 }; if (C.thighFromFloor(L.fk(q)) < thigh) lo = h; else hi = h; }
  q.ch.hip_r = { flex: r1((lo + hi) / 2), abd: -2, rot: 0 };
  return C.mirrorLeg(q);
}
const CURL = 36;
const table = legsAt(curl(0), 90);
const poses = {
  table, up1: legsAt(curl(CURL * 0.45), 110, 92), top: legsAt(curl(CURL), 136, 96), down1: legsAt(curl(CURL * 0.4), 106, 92),
  ext1: C.setLegs(table, { deg: 62, knee: 35, dorsi: -22 }), drop: C.setLegs(table, { deg: 20, knee: 3, dorsi: -28 }), hover: C.setLegs(table, { deg: 21.5, knee: 3, dorsi: -28 }),
  back1: C.setLegs(table, { deg: 50, knee: 55, dorsi: -20 }),
};
const T = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, p]));
const mid = (ph) => (ph.start + ph.end) / 2;
const keyframes = K.keysFrom([['table', 0], ['table', T.curl.start], ['up1', mid(T.curl)], ['top', T.curl.end], ['down1', mid(T.down)], ['table', T.down.end],
  ['ext1', mid(T.drop)], ['drop', T.drop.end], ['hover', T.hold.end], ['back1', mid(T.back)], ['table', T.back.end], ['table', T.rest.end]]);
const ex = C.buildModule(meta, poses, keyframes, HC);
K.finish('reverse-crunch-leg-drop', ex, { lo: 6, hi: 4, fns: { upperBack: (W) => V.len(V.sub(W.spine_t6.p, T6)), lift: (W) => C.minOf(W, ['buttock_r', 'buttock_l', 'pelvis']), heel: (W) => C.minOf(W, ['foot_r', 'calf_r']) },
  extra: (rep) => [rep.upperBack[1] > 0.4 && 'upper back moves', rep.lift[1] < 3 && 'pelvis barely lifts', rep.heel[0] < 3 && 'heels touch'] });
