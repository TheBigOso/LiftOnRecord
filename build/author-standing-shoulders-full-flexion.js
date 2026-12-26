// Standing Shoulders Full Flexion: standing tall, feet hip
// width (planted), knees soft, arms straight at the sides with the palms facing the thighs. Both straight arms (soft,
// fixed elbows) rise forward, thumbs leading, past shoulder height to full overhead flexion (arms by the ears), hold
// briefly, then lower the same way. Active bodyweight shoulder flexion. Bilateral (right arm solved from nominal channels
// with a thumb direction, left mirrored). Helpers: build/families/b7-31.js (copy of the b7-14 raise helpers).
const L = require('./lib');
const { r1, clone } = L;
const B = require('./families/b7-31');
const meta = require('./families/b7-31-meta').write('standing-shoulders-full-flexion');
const ID = meta.exercise.id;

const base = B.F.standing({ stance: 12, knee: 6 });
const PLANE = 86, E0 = 7, E1 = 172, N = 8;
const keys = B.fsOf(N).map((f, i) => { const e = (E0 + (E1 - E0) * f) * B.D2R; return { name: `k${i}`, nom: { plane: r1(PLANE - 40 * Math.max(0, 1 - f / 0.3) ** 2), elev: E0 + (E1 - E0) * f, axial: 0, flex: 6, pron: 90 }, thumb: [Math.cos(e), Math.sin(e), 0], sc: { protract: r1(2 + 3 * Math.sin(Math.PI * f)), elevate: r1(16 * f * f) } }; });
// GYM-242: in the top half the wrist is aimed in the world so the arms stay parallel by the ears (hands about 15 cm from
// the midline, shoulder width) instead of drifting in until the wrists cross overhead
const TOPZ = { 6: 14, 7: 15, 8: 15 };
for (const i in TOPZ) {
  const k = keys[i], e = k.nom.elev * B.D2R, zt = TOPZ[i];
  delete k.nom; k.flex = 6;
  k.wrist = (S) => { const r = L.reach(6), dz = zt - S[2], h = Math.sqrt(r * r - dz * dz); return [S[0] + h * Math.sin(e), S[1] - h * Math.cos(e), zt]; };
}
const { poses, err } = B.chain(base.pose, base.contacts, keys, { guess: { plane: PLANE - 40, elev: E0, axial: 0, flex: 6, pron: 90 } });
poses.hold = clone(poses[`k${N}`]); poses.hold.ch.sc_r.elevate = poses.hold.ch.sc_l.elevate = r1(poses.hold.ch.sc_r.elevate + 2);
const ex = B.H.module_(meta, base.contacts, poses, B.raiseFrames(meta, N, { hold: 'hold' }));
const W0 = L.fk(poses.k0, base.contacts), W1 = L.fk(poses[`k${N}`], base.contacts);
B.kin(ex, {
  'Shoulder flexion': [`${B.deg(B.humElev(W0))} (arms at the sides)`, `${B.deg(B.humElev(W1))} (overhead, arms by the ears)`],
  'Elbow flexion': [B.deg(B.elbowAng(W0)), B.deg(B.elbowAng(W1))],
  Trunk: ['Upright, knees soft', 'Unchanged (no lean back)'],
  Tempo: ['Pause 0.6 s at the sides', '2.0 s up, 0.5 s hold overhead, 2.0 s down'],
});
B.fitMeasure(ex);
B.finish(ID, ex, { log: { err } });
