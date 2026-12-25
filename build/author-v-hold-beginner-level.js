// V Hold (beginner level): seated
// on the mat, knees bent and feet flat (planted), sitting fairly tall with the arms reaching forward. The trunk leans back
// to about 45 degrees with a long spine (the pelvis rolls back on the sit bones) and the feet lift until the shins are
// about level (knees bent about 90 degrees: the bent-knee, beginner V); the arms reach forward beside the knees. Hold with
// two small breathing settles, then the feet come back down. Feet contacts are released (weight 0, channels set) while up.
const F = require('./families/b7-38');
const { L, V, r1, clone, CB } = F;
const meta = require('./meta/v-hold-beginner-level.json');

const S = F.seat({ lean: 22, knee: 100 });
const ph = F.phaseEnds(meta);
const LEAN = 46, KNEE = 92;
function arms(p, prev) {
  let q = p; const W = L.fk(q, S.contacts);
  for (const s of ['r', 'l']) {
    const Sh = W[`shoulder_${s}`].p, K = W[`knee_${s}`].p, sg = s === 'r' ? 1 : -1;
    // arms reach forward, roughly parallel to the floor, hands just outside the knees
    const dir = V.norm([K[0] - Sh[0], 0, sg * 4]), tgt = V.add(Sh, V.add(V.scale(dir, L.reach(6) * 0.98), [0, -4, 0]));
    q = F.armTo(q, s, tgt, { elbow: 6, wrist: { pron: 0, flex: 0, dev: 0 }, ref: prev ? F.armOf(prev, s) : null, refW: 0.005, guess: [{ plane: 90, elev: 80, axial: 0, elbow: 6 }] }); delete q.__cost;
  }
  return q;
}
const sitK = arms(clone(S.base));
// legs up: same knee bend, hip flexion so the shins are level; the trunk leans back to `lean`
function up(f, lean = LEAN) {
  let p = S.setLean(S.base, 22 + (lean - 22) * F.ease(f));
  const P0 = L.fk(p).pelvis.p;
  for (const s of ['r', 'l']) {
    p.ch[`knee_${s}`] = { flex: r1(S.base.ch[`knee_${s}`].flex + (KNEE - S.base.ch[`knee_${s}`].flex) * f) }; p.ch[`ankle_${s}`] = { dorsi: r1(-15 - 10 * f) }; p.ch[`hip_${s}`].abd = r1(p.ch[`hip_${s}`].abd * (1 - f) + 4 * f); p.ch[`hip_${s}`].rot = r1(p.ch[`hip_${s}`].rot * (1 - f));
    // hip flexion: shin angle from level, blended from the planted foot (f = 0) to level (f = 1)
    p = L.solvePose(p, [`ch.hip_${s}.flex`], [(W) => { const d = V.sub(W[`ankle_${s}`].p, W[`knee_${s}`].p); const lift = Math.max(0, Math.min(1, (f - 0.15) / 0.85)); return [(W[`ankle_${s}`].p[1] - ((1 - lift) * L.ANKLE_H + lift * W[`knee_${s}`].p[1])) * 0.5]; }], { iters: 200 }).pose;
  }
  p.ik = { leg_r: { target: S.T.r, weight: f > 0 ? 0 : 1 }, leg_l: { target: S.T.l, weight: f > 0 ? 0 : 1 } };
  return arms(p, sitK);
}
const u1 = up(0.3), u2 = up(0.65), hold = up(1), settle = up(1, LEAN + 1.5);
const list = [[0, 'sit', sitK], [ph.setup, 'sit'], [ph.setup + (ph.lift - ph.setup) * 0.35, 'u1', u1], [ph.setup + (ph.lift - ph.setup) * 0.7, 'u2', u2], [ph.lift, 'hold', hold]];
for (let i = 0; i < 3; i++) { const t = ph.lift + (ph.hold - ph.lift) * (i + 0.5) / 3; list.push([t, 'settle', settle], [ph.lift + (ph.hold - ph.lift) * (i + 1) / 3, 'hold']); }
list.push([ph.hold + (ph.lower - ph.hold) * 0.35, 'u2'], [ph.hold + (ph.lower - ph.hold) * 0.7, 'u1'], [ph.lower, 'sit'], [ph.rest, 'sit']);
const { poses, keyframes } = F.timeline(list);
const ex = F.H.module_(meta, S.contacts, poses, keyframes);
const W = (n) => L.fk(poses[n], S.contacts), Ws = W('sit'), Wh = W('hold');
const shin = (Wx) => Math.atan2(Wx.ankle_r.p[1] - Wx.knee_r.p[1], Wx.ankle_r.p[0] - Wx.knee_r.p[0]) / L.R.DEG;
const set = F.H.setKin(ex);
set('Trunk lean', 'setup', `${F.deg(CB.trunkFromVertical(Ws))} from vertical`); set('Trunk lean', 'peak', `${F.deg(CB.trunkFromVertical(Wh))} from vertical in the hold`);
set('Legs', 'setup', 'Feet flat on the floor'); set('Legs', 'peak', `Knees ${F.deg(F.H.kneeOf(Wh, 'r'))}, shins ${F.deg(Math.abs(shin(Wh)))} from level, heels ${r1(Math.min(Wh.ankle_r.p[1], Wh.ankle_l.p[1]))} cm up (ankle joints)`);
set('Arms', 'setup', 'Reaching forward'); set('Arms', 'peak', 'Reaching forward beside the knees, about parallel to the floor');
set('Tempo', 'setup', `${ph.setup} s seated`); set('Tempo', 'peak', `${r1(ph.lift - ph.setup)} s into the V, ${r1(ph.hold - ph.lift)} s hold, ${r1(ph.lower - ph.hold)} s down`);
F.finish(ex, 'v-hold-beginner-level', { measure: 'hipFlexion' });
console.log('  hold hip', poses.hold.ch.hip_r, 'knee', poses.hold.ch.knee_r, 'lean', CB.trunkFromVertical(Wh).toFixed(1), 'shin', shin(Wh).toFixed(1));
