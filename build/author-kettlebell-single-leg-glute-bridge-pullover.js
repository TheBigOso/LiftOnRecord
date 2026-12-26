// Kettlebell Single Leg Glute Bridge Pullover:
// lying on the back on a mat, right knee bent with the foot flat,
// left leg held straight in line with the right thigh. Both hands hold one kettlebell by the handle with straight arms
// reaching overhead, the bell hovering above the floor behind the head. Press through the right heel and bridge the hips up
// while pulling the bell over in an arc with straight arms until it is above the chest (pullover); squeeze, then lower the
// hips as the bell returns overhead. Right foot planted. Right leg working (the player mirrors). Bridge from the
// single-leg hip bridge (straight leg) author (captured; its planted hands are freed); the arms are solved in every key
// onto one handle on an arc in the chest frame (b7-10 twoHandsAt), the bell beyond the hands along the arms.
const L = require('./lib');
const { V, Q, r1, clone } = L;
const B = require('./families/b8-39');
const { D, T, EQ } = B;
const meta = D.mkMeta('single-leg-hip-bridge-straight-leg', {
  id: 'kettlebell-single-leg-glute-bridge-pullover', name: 'Kettlebell Single Leg Glute Bridge Pullover', url: '',
  aliases: ['Single-leg glute bridge with kettlebell pullover', 'Kettlebell pullover single-leg hip bridge', 'One-leg bridge pullover'],
  exercise: { equipment: ['Kettlebell', 'Mat'], secondaryBodyParts: ['Back (lats)', 'Chest', 'Core'] },
  addMuscles: { synergist: ['lats_r', 'lats_l', 'triceps_r', 'triceps_l'], stabilizer: ['pec_r', 'pec_l', 'serratus_r', 'serratus_l'] },
  labels: ['Lie back, bell overhead', 'Bridge up and pull over', 'Squeeze, bell over the chest', 'Lower, bell back overhead', 'Reset'],
  cues: [
    'Lie on your back, right foot flat, left leg straight in line with the right thigh. Hold one kettlebell by the handle in both hands, arms straight overhead, the bell just above the floor behind your head.',
    'Breathe out, press through the right heel and lift the hips while pulling the bell over in an arc with straight arms.',
    'Hips up with knee, hip and shoulder in line, bell above the chest; squeeze the glute.',
    'Breathe in and lower the hips slowly as the bell travels back overhead, ribs down.',
    'Hover the bell above the floor and the hips above the mat; repeat, then switch legs.',
  ],
  mistakes: [
    ['Arching the low back as the bell goes overhead', 'Keep the ribs down; take the bell only as far back as you can with a flat back.'],
    ['Bending the elbows', 'Keep the arms long through the arc.'],
    ['Hips dropping on the free-leg side', 'Keep the pelvis level.'],
    ['Pushing through the toes', 'Drive through the heel.'],
    ['Hitting the floor with the bell', 'Stop just above the floor.'],
  ],
  safety: { regressions: ['Two-leg bridge with the pullover.', 'Lighter bell.'], progressions: ['Heavier bell.', 'Pause at the top.'] },
});
for (const s of ['r', 'l']) { B.actFrom(meta, `lats_${s}`, 'glute_max_r', 0.55); B.actFrom(meta, `triceps_${s}`, 'glute_max_r', 0.35); B.actFrom(meta, `pec_${s}`, 'glute_max_r', 0.35); B.actFrom(meta, `serratus_${s}`, 'glute_max_r', 0.3); }
meta.checks = Object.assign({}, meta.checks, { plantedContacts: ['leg_r'] });
B.saveMeta(meta);
const ex = D.rebase(D.runAuthor('single-leg-hip-bridge-straight-leg'), meta);
ex.contacts = ex.contacts.filter((c) => !/^arm_/.test(c.id));
for (const p of Object.values(ex.poses)) if (p.ik) { delete p.ik.arm_r; delete p.ik.arm_l; }
const FR = { rest: 0, near: 0.05, u25: 0.25, u50: 0.5, u75: 0.75, top: 1, hold: 1, d70: 0.7, d40: 0.4, d15: 0.15 };
const TH = +(process.env.TH ?? 74), LEN = +(process.env.LEN ?? 48);
// arms by channels, mirrored: shoulder elevation 90 + th from the trunk (90 = straight up from the chest when lying),
// a little horizontal adduction so both hands meet on the handle; symmetric channels keep the grip width constant
const ADD = +(process.env.ADD ?? 14);
function armsAt(p, th, state) {
  const q = clone(p);
  for (const sd of ['r', 'l']) { q.ch[`shoulder_${sd}`] = { plane: 90 + ADD, elev: r1(90 + th), axial: 0 }; q.ch[`elbow_${sd}`] = { flex: 6 }; q.ch[`wrist_${sd}`] = { pron: +(process.env.PRON ?? 0), flex: 0, dev: 0 }; q.ch[`sc_${sd}`] = { protract: 8, elevate: 4 }; }
  // horizontal adduction (shoulder plane) that puts the grips 12 cm apart at this elevation
  const wAt = (m) => { for (const sd of ['r', 'l']) q.ch[`shoulder_${sd}`].plane = m; return EQ.barAt(L.fk(q, ex.contacts)).width; };
  let lo = 60, hi = 60; for (let m = 60; m <= 135; m += 1) { if (wAt(m) <= 12) { hi = m; break; } lo = m; }
  for (let i = 0; i < 25; i++) { const m = (lo + hi) / 2; if (wAt(m) > 12) lo = m; else hi = m; }
  for (const sd of ['r', 'l']) q.ch[`shoulder_${sd}`].plane = r1((lo + hi) / 2);
  if (state) state.err = Math.abs(EQ.barAt(L.fk(q, ex.contacts)).width - 12);
  return q;
}
const KBP = T.kbTwo('kb');
const bellLow = (q) => { const k = EQ.kettlebellAt(L.fk(q, ex.contacts), 'r', { two: true }); return k.c[1] - k.r; };
const armLow = (q) => { const W = L.fk(q, ex.contacts); return Math.min(...['elbow_r', 'elbow_l', 'wrist_r', 'wrist_l'].map((j) => W[j].p[1])); };
const state = { r: { guess: [90, 90, 0, 6, 0, 0, 0] }, l: { guess: [90, 90, 0, 6, 0, 0, 0] } }; let maxErr = 0; const out = {}, keySt = {};
for (const k of Object.keys(FR).sort((a, b) => FR[b] - FR[a])) {
  const st = clone(state);
  let th = Math.min(TH, 95 * (1 - FR[k])); let q = armsAt(ex.poses[k], th, st);
  while ((bellLow(q) < 1.5 || armLow(q) < +(process.env.AL ?? 4.5) || q.ch.shoulder_r.elev > 168 || q.ch.shoulder_l.elev > 168) && th > 30) { th -= 2; q = armsAt(ex.poses[k], th, st); }
  Object.assign(state, st); maxErr = Math.max(maxErr, st.err); out[k] = [r1(th), r1(bellLow(q))]; keySt[k] = clone(st);
  ex.poses[k] = q;
}
// densify: a mid key between every pair of keyframes (body channels averaged, hands re-solved on the arc at the mid angle)
// so the two grips stay on the handle between keys
{ const avg = (a, b) => { const m = clone(a); m.root.pos = a.root.pos.map((v, i) => (v + b.root.pos[i]) / 2); for (const k of Object.keys(m.root.rot || {})) m.root.rot[k] = ((a.root.rot[k] || 0) + (b.root.rot[k] || 0)) / 2;
    for (const j of Object.keys(m.ch)) for (const c of Object.keys(m.ch[j])) if (b.ch[j] && typeof b.ch[j][c] === 'number') m.ch[j][c] = r1((a.ch[j][c] + b.ch[j][c]) / 2);
    if (m.ik) for (const k of Object.keys(m.ik)) if (m.ik[k] && b.ik && b.ik[k]) m.ik[k] = clone(a.ik[k]); return m; };
  const kf = []; let n = 0;
  for (let i = 0; i < ex.keyframes.length; i++) {
    kf.push(ex.keyframes[i]); const a = ex.keyframes[i], b = ex.keyframes[i + 1]; if (!b || a.pose === b.pose) continue;
    const th = (out[a.pose][0] + out[b.pose][0]) / 2, nm = `m${n++}`;
    const st = clone(keySt[a.pose]); const q = armsAt(avg(ex.poses[a.pose], ex.poses[b.pose]), th, st); maxErr = Math.max(maxErr, st.err);
    ex.poses[nm] = q; kf.push({ t: +((a.t + b.t) / 2).toFixed(3), pose: nm });
  }
  ex.keyframes = kf; }
ex.props = [...(ex.props || []).filter((p) => p.kind === 'mat'), KBP];
const set = B.H.setKin(ex);
set('Tempo', 'peak', (ex.exercise.kinematics.find((k) => k.measure === 'Tempo') || {}).peak + '; the bell arcs from overhead to above the chest with the bridge');
console.log('arc', JSON.stringify(out), 'hand err', maxErr);
D.measureRange(ex, meta, { pad: 6 });
B.saveMeta(Object.assign(meta, { checks: clone(ex.checks) }));
B.gateAll(ex, { planted: ['leg_r'], holds: [{ type: 'two' }], extra: [maxErr > 1.5 && `hands off the handle ${maxErr}`] });
