// Kettlebell Back Squat:
// a back squat with one kettlebell resting on the upper back behind the neck,
// handle up, held by the horns with both hands (palms forward, elbows pointing down and out). Feet a little wider than
// the hips, toes turned out; sit down between the heels, chest up, until the hip crease is below the knees, drive up.
// Bilateral. Built from the barbell full squat author (squat path, planted feet) with the barbell replaced by a free
// kettlebell prop fixed in the upper-trunk frame (src/gear/b7-09-kbfree.js, hold 'joint' on spine_t6) and the arms
// re-solved each key so both hands hold the horns (build/families/b7-09.js).
const L = require('./lib');
const { V, Q, clone } = L;
const D = require('./families/b7-09');
const EQ = require('./families/equip');

const meta = D.mkMeta('barbell-full-squat', {
  id: 'kettlebell-back-squat', name: 'Kettlebell Back Squat', url: '',
  aliases: ['Kettlebell behind-the-neck squat', 'Kettlebell squat, bell on the upper back', 'KB back squat'],
  exercise: { equipment: ['Kettlebell'], difficulty: 'Intermediate',
    muscles: { target: ['quads_r', 'quads_l', 'glute_max_r', 'glute_max_l'], synergist: ['adductors_r', 'adductors_l', 'hamstrings_r', 'hamstrings_l', 'spinal_extensors_r', 'spinal_extensors_l', 'calves_r', 'calves_l'], stabilizer: ['core', 'obliques_r', 'obliques_l', 'glute_med_r', 'glute_med_l', 'upper_traps_r', 'upper_traps_l', 'rhomboids_midtrap_r', 'rhomboids_midtrap_l', 'lat_deltoid_r', 'lat_deltoid_l', 'forearm_flexors_r', 'forearm_flexors_l'] } },
  labels: ['Stand tall, bell on the upper back', 'Squat down', 'Bottom: hips below the knees', 'Drive up', 'Stand, reset'],
  guideLabels: ['Bell stays over mid-foot', 'Knees about 120 at full depth'],
  cues: [
    'Rest the kettlebell on the upper back behind the neck, handle up, and hold it by the horns with both hands, elbows down. Feet a little wider than the hips, toes turned out.',
    'Big breath, brace, then sit down between the heels: knees forward and out over the toes, chest up.',
    'Hip crease below the top of the knees, heels flat, back flat; the bell stays snug on the upper back.',
    'Drive the floor away, chest and hips rising together; breathe out past the hardest part.',
    'Stand tall, take a new breath and brace before the next rep.',
  ],
  mistakes: [
    ['Bell pressing on the neck', 'Rest it on the upper back muscles below the neck; pad it with a towel if needed.'],
    ['Chest dropping forward', 'Keep the elbows down and the chest up so the bell stays on the back.'],
    ['Knees caving in', 'Push the knees out over the toes.'],
    ['Heels lifting', 'Sit back between the heels with the whole foot down.'],
    ['Rounding the lower back at the bottom', 'Stop at the depth you can keep a flat back.'],
  ],
  safety: { cautions: ['Keep the bell off the cervical spine; stop if the neck hurts (clinical opinion).', 'Use a bell you can lift into place and lower safely; never drop it from behind the neck.', 'Knee or hip pain at depth: reduce the range (clinical opinion).'], modify: ['Shoulders tight behind the neck: use a goblet or front-rack hold instead.'], regressions: ['Goblet squat.', 'Bodyweight squat.'], progressions: ['Heavier bell.', 'Pause at the bottom.', 'Barbell back squat.'] },
});
for (const id of ['lats_r', 'lats_l']) delete meta.activation[id];
Object.assign(meta.activation, Object.fromEntries(['lat_deltoid_r', 'lat_deltoid_l'].map((id) => [id, meta.activation.core.map(([t]) => [t, 0.25])])));
const ex = D.rebase(D.runAuthor('barbell-full-squat'), meta);
ex.exercise.kinematics.forEach((k) => { if (k.measure === 'Bar position') k.measure = 'Kettlebell position'; });
const ENV = (k, d) => +(process.env[k] ?? d);
// handle centre in the spine_t6 frame: behind the upper back, near the base of the neck; the bell hangs down the back
const P = { free: true, hold: 'joint', joint: 'spine_t6', offset: [ENV('OX', -16), ENV('OY', 26), 0] };
const Ws = L.fk(ex.poses.stand, ex.contacts);
// slide the bell back until it just clears the back (0.4 cm)
const clearAt = (ox) => { const q = Object.assign({}, P, { offset: [ox, P.offset[1], 0] }); return D.freeBellClear(Ws, q, /^(hand|thumb|forearm)_/).best.d; };
{ let a = -40, b = -2; for (let i = 0; i < 25; i++) { const m = (a + b) / 2; if (clearAt(m) > 0.4) a = m; else b = m; } P.offset[0] = +a.toFixed(1); }
const handOf = (W) => { const k = D.freeBellAt(W, P); return { H: k.handle, ax: V.norm(k.ax), up: Q.rot(W.spine_t6.q, [0, 1, 0]) }; };
const ZW = 6;
let seed = null, err = {};
for (const n of Object.keys(ex.poses)) {
  const p = ex.poses[n];
  const W = L.fk(p, ex.contacts), h = handOf(W), tgt = V.add(h.H, V.scale(h.ax, ZW)), fing = V.norm(V.add(h.up, V.scale(V.norm(V.sub(W.spine_t6.p, V.add(W.spine_t6.p, Q.rot(W.spine_t6.q, [1, 0, 0])))), 0.3)));
  const objs = [
    (Wx) => V.sub(EQ.gripPoint(Wx, 'r').p, tgt).map((v) => v * 3),
    (Wx) => V.sub(Q.rot(Wx.wrist_r.q, [0, -1, 0]), fing).map((v) => v * 1.5),
    (Wx) => [(1 - Math.abs(V.dot(Q.rot(Wx.wrist_r.q, [0, 0, 1]), h.ax))) * 6],
    L.obj.reg('ch.wrist_r.flex', 0, 0.03), L.obj.reg('ch.wrist_r.dev', 0, 0.03),
    (Wx, q) => { const sh = q.ch.shoulder_r, w = q.ch.wrist_r, el = q.ch.elbow_r.flex; return [Math.max(0, sh.plane - 130) * 2, Math.max(0, -55 - sh.plane) * 2, Math.max(0, el - 145) * 2, Math.max(0, sh.elev - 175) * 2, Math.max(0, 5 - sh.elev) * 2, Math.max(0, w.flex - 70) * 2, Math.max(0, -80 - w.flex) * 2, Math.max(0, w.dev - 30) * 2, Math.max(0, -18 - w.dev) * 2]; },
  ];
  const paths = ['ch.shoulder_r.plane', 'ch.shoulder_r.elev', 'ch.shoulder_r.axial', 'ch.elbow_r.flex', 'ch.wrist_r.pron', 'ch.wrist_r.flex', 'ch.wrist_r.dev'];
  let best = null;
  const seeds = seed ? [seed] : [[0, 95, -70, 135, 0], [20, 100, -90, 130, 20], [-20, 110, -60, 140, 0], [10, 120, -100, 120, 40], [-40, 100, 60, 130, 0], [-30, 130, 90, 120, 60], [30, 90, 90, 130, -40]];
  for (const sd of seeds) {
    const q = clone(p); q.ch.shoulder_r = { plane: sd[0], elev: sd[1], axial: sd[2] }; q.ch.elbow_r = { flex: sd[3] }; q.ch.wrist_r = { pron: sd[4], flex: 0, dev: 0 };
    const s = L.solvePose(q, paths, objs, { contacts: ex.contacts, iters: 500 });
    if (!best || s.cost < best.cost) best = s;
  }
  const q = best.pose; q.ch.sc_r = { protract: -4, elevate: 4 }; q.ch.sc_l = clone(q.ch.sc_r);
  for (const j of ['shoulder', 'elbow', 'wrist']) q.ch[`${j}_l`] = clone(q.ch[`${j}_r`]);
  ex.poses[n] = q; seed = [q.ch.shoulder_r.plane, q.ch.shoulder_r.elev, q.ch.shoulder_r.axial, q.ch.elbow_r.flex, q.ch.wrist_r.pron];
  err[n] = +V.len(V.sub(EQ.gripPoint(L.fk(q, ex.contacts), 'r').p, tgt)).toFixed(2);
}
ex.props = [D.kbFree('kettlebell', P)];
const rep = D.check(ex, { planted: ['leg_r', 'leg_l'], kbs: [{ free: P, skip: /^(hand|thumb|forearm)_/ }] });
rep.err = err; rep.offset = P.offset;
if (Math.max(...Object.values(err)) > 2.5) rep.bad.push('hands off the horns');
D.setKin(ex, 'Kettlebell position', 'setup', `Bell on the upper back behind the neck, handle ${Math.round(-P.offset[0])} cm behind and ${P.offset[1]} cm above the T6 point, hands on the horns`);
D.setKin(ex, 'Kettlebell position', 'peak', 'Moves with the upper back (fixed on it)');
D.finish(ex, rep, 'Kettlebell Back Squat');
