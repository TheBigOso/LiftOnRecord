// Kettlebell Glute Bridge:
// lying on the back on a mat, knees bent, feet flat and hip width (planted leg
// contacts). A kettlebell lies on its side on the belly just above the hips, the handle toward the chest,
// both hands on the handle holding it in place. Press through the heels and drive the hips up until knees, hips and
// shoulders line up, squeeze the glutes, lower slowly. Bilateral. Built from the glute bridge author (hip path, planted
// feet); the arms are re-solved each key to hold the handle (the bell rides on the pelvis), the arm floor contacts dropped
// (build/families/b7-09.js).
const L = require('./lib');
const { V, Q, clone } = L;
const D = require('./families/b7-09');
const EQ = require('./families/equip');

const meta = D.mkMeta('glute-bridge', {
  id: 'kettlebell-glute-bridge', name: 'Kettlebell Glute Bridge', url: '',
  aliases: ['Weighted glute bridge with a kettlebell', 'Kettlebell hip bridge', 'KB glute bridge'],
  exercise: { equipment: ['Kettlebell', 'Exercise mat (optional)'], difficulty: 'Beginner' },
  labels: ['Lie with the bell on the hips', 'Drive the hips up', 'Squeeze at the top', 'Lower slowly', 'Touch down, reset'],
  cues: [
    'Lie on your back, knees bent, feet flat and hip width. Lay a kettlebell on the belly just above the hips, handle toward the chest, and hold the handle with both hands.',
    'Breathe out, press through the heels and drive the hips up; hold the bell steady.',
    'Knees, hips and shoulders in one line. Squeeze the glutes; ribs down, no arching.',
    'Breathe in and lower the hips slowly back to the mat.',
    'Touch down lightly, reset, repeat.',
  ],
  mistakes: [
    ['Arching the low back at the top', 'Finish with the glutes, ribs down; stop when the hips are in line.'],
    ['Pushing through the toes', 'Press through the heels.'],
    ['Letting the bell roll', 'Hold the handle firmly so the bell stays put; pad it with a towel if needed.'],
    ['Knees falling in', 'Keep the knees in line with the feet.'],
    ['Dropping fast', 'Lower over about 2 s.'],
  ],
  safety: { cautions: ['Pad the hips (towel or pad) if the bell presses on the pelvic bones (clinical opinion).', 'Low back pain at the top: stop short of an arch (clinical opinion).'], regressions: ['Glute bridge without the bell.'], progressions: ['Heavier kettlebell.', 'Single-leg bridge holding the bell.', 'Barbell hip thrust.'] },
});
const ex = D.rebase(D.runAuthor('glute-bridge'), meta);
ex.contacts = ex.contacts.filter((c) => !c.id.startsWith('arm_'));
for (const p of Object.values(ex.poses)) { if (p.ik) { delete p.ik.arm_r; delete p.ik.arm_l; } }
ex.checks.plantedContacts = ['leg_r', 'leg_l'];
ex.checks.stillJoints = ['ankle_r', 'ankle_l', 'toe_r', 'toe_l'];

// bell centre fixed in the pelvis frame: on the hip crease, resting on the body; handle toward the chest
const ENV = (k, d) => +(process.env[k] ?? d);
const W0 = L.fk(ex.poses.lie, ex.contacts), P0 = W0.pelvis;
const up = [0, 1, 0], feet = [1, 0, 0];
const C0 = V.add(P0.p, [ENV('BX', -6), ENV('BY', 23), 0]);
const loc = (W, v, dir) => (dir ? Q.rot(W.pelvis.q, Q.rot(Q.conj(P0.q), v)) : V.add(W.pelvis.p, Q.rot(W.pelvis.q, Q.rot(Q.conj(P0.q), V.sub(v, P0.p)))));
const FDIR = V.norm([1, -ENV('FD', 0.25), 0]); // fingers toward the feet, a little down: the bell sits past them
const drop = 6 + EQ.KB.bell * 0.42, ZW = 5.5;
function arms(p) {
  const W = L.fk(p, ex.contacts), c = loc(W, C0), f = loc(W, FDIR, true), H = V.sub(c, V.scale(f, drop));
  const ax = loc(W, [0, 0, 1], true);
  const tgt = V.add(H, V.scale(ax, ZW));
  const s = L.solvePose(p, ['ch.shoulder_r.plane', 'ch.shoulder_r.elev', 'ch.shoulder_r.axial', 'ch.elbow_r.flex', 'ch.wrist_r.pron', 'ch.wrist_r.flex', 'ch.wrist_r.dev'], [
    (Wx) => V.sub(EQ.gripPoint(Wx, 'r').p, tgt).map((v) => v * 3),
    (Wx) => V.sub(Q.rot(Wx.wrist_r.q, [0, -1, 0]), f).map((v) => v * 6),
    (Wx) => [(1 - Math.abs(V.dot(Q.rot(Wx.wrist_r.q, [0, 0, 1]), ax))) * 8],
    L.obj.reg('ch.wrist_r.flex', 0, 0.04), L.obj.reg('ch.wrist_r.dev', 0, 0.04),
  ], { contacts: ex.contacts, iters: 400 });
  const q = s.pose;
  for (const j of ['shoulder', 'elbow', 'wrist']) q.ch[`${j}_l`] = clone(q.ch[`${j}_r`]);
  return { q, err: V.len(V.sub(EQ.gripPoint(L.fk(q, ex.contacts), 'r').p, tgt)) };
}
const err = {};
let prev = null;
for (const n of Object.keys(ex.poses)) {
  const p = ex.poses[n];
  if (prev) for (const j of ['shoulder_r', 'elbow_r', 'wrist_r']) p.ch[j] = clone(prev.ch[j]);
  else Object.assign(p.ch, { shoulder_r: { plane: 70, elev: 40, axial: 0 }, elbow_r: { flex: 90 }, wrist_r: { pron: 90, flex: 0, dev: 0 } });
  const r = arms(p); ex.poses[n] = r.q; err[n] = +r.err.toFixed(2); prev = r.q;
}
ex.props = ex.props.concat(D.kb2('kettlebell'));
const rep = D.check(ex, { planted: ['leg_r', 'leg_l'], kbs: [{ two: true, side: 'r', skip: /^(hand|thumb|forearm)_/ }], minBell: -1.2 });
rep.err = err;
// the bell should rest on the body (not float): its clearance at the start
const c0 = EQ.kettlebellClear(L.fk(ex.poses.lie, ex.contacts), 'r', { two: true });
rep.rest = { d: +c0.d.toFixed(2), id: c0.id };
if (c0.d > 2.5) rep.bad.push(`kettlebell floats ${c0.d.toFixed(1)} cm above the hips`);
if (Math.max(...Object.values(err)) > 1) rep.bad.push('hands off the handle');
D.setKin(ex, 'Tempo', 'setup', 'Lying 0.8 s, bell held on the hips');
D.finish(ex, rep, 'Kettlebell Glute Bridge');
