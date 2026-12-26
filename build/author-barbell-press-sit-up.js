// Barbell Press Sit Up:
// lying on a mat, knees bent, feet flat, a light barbell resting across the upper chest
// in an overhand grip a little wider than the shoulders. Curl up and keep sitting up while pressing the bar overhead,
// finishing with the trunk about 80 degrees up and the arms straight over the shoulders; then bring the bar back to the
// chest while rolling down. Bilateral. Built from the Otis-up author (sit-up trunk keys and blends, planted feet) with the
// arms re-solved onto a barbell (barbell.js armsOnBar, constant grip width): the bar target blends from a point on the
// upper chest (fixed in the upper-trunk frame) to straight-arm reach over the shoulders.
const L = require('./lib');
const { V, Q, r1, clone } = L;
const G = require('./families/b8-42');
const BB = require('./families/barbell');
const EQ = require('./families/equip');

const meta = G.mkMeta('otis-up', {
  id: 'barbell-press-sit-up', name: 'Barbell Press Sit Up', url: '',
  aliases: ['Barbell sit-up to press', 'Sit-up with barbell press', 'Barbell Otis-up'],
  exercise: { equipment: ['Barbell (light)', 'Exercise mat (optional)'], difficulty: 'Intermediate' },
  labels: ['Lie, bar on the chest', 'Sit up and press the bar'],
  cues: [
    'Lie on your back, knees bent, feet flat. Hold a light barbell across the upper chest, overhand, hands a little wider than the shoulders.',
    'Curl up and keep sitting up while you press the bar toward the ceiling.',
    'At the top, arms straight with the bar over the shoulders, chest tall.',
    'Bring the bar back to the chest as you roll down: low back, shoulder blades, head.',
    'Settle on the mat and go again.',
  ],
  mistakes: [
    ['Pressing before the trunk rises', 'Start the curl-up first and press as you come up.'],
    ['Feet lifting off the floor', 'Keep the feet planted; anchor them or use a lighter bar.'],
    ['Bar drifting forward at the top', 'Finish with the bar over the shoulders, not in front of the face.'],
    ['Dropping back to the floor', 'Roll down slowly, one segment at a time.'],
    ['Pulling with the neck', 'Keep the chin slightly tucked and let the trunk do the work.'],
  ],
  safety: { cautions: ['Use a light bar: you have to control it over the face and chest.', 'Avoid with acute low back pain or a disc injury unless cleared by a clinician.', 'Stop if sharp pain, numbness or tingling occurs.'], regressions: ['Sit-up with the arms reaching forward.', 'Otis-up with a light plate or dumbbell.'], progressions: ['Heavier bar in small steps.', 'Pause at the top.', 'Decline press sit-up.'] },
});
const ex = G.rebase(G.runAuthor('otis-up'), meta);
const GW = 56, FLEX_TOP = 8, FWD = +(process.env.FWD ?? 10);
// bar target on the upper chest: from the lying key, the lowest bar clear of the trunk 6 cm toward the feet from the
// shoulder joints, fixed in the spine_t6 frame
const W0 = L.fk(ex.poses.lie, ex.contacts), S0 = W0.shoulder_r.p, xc = r1(S0[0] + 6), chest = [xc, r1(BB.chestTop(W0, xc) + 0.4), 0];
const CHEST_T6 = Q.rot(Q.conj(W0.spine_t6.q), V.sub(chest, W0.spine_t6.p));
const T6 = (W, v) => V.add(W.spine_t6.p, Q.rot(W.spine_t6.q, v));
// weight of the overhead target per pose (0 = bar on the chest, 1 = overhead)
const W_KEY = { lie: 0, curl: 0, rise: 0.5, top: 1, topHold: 1, lower: 0.5, lowBack: 0, touch: 0 };
const wOf = (n) => { if (n in W_KEY) return W_KEY[n]; const m = n.match(/^([a-zA-Z]+)_([a-zA-Z]+)(\d)$/); return W_KEY[m[1]] + (W_KEY[m[2]] - W_KEY[m[1]]) * (+m[3] / 4); };
const sm = (u) => u * u * (3 - 2 * u);
const order = []; for (const k of ex.keyframes) if (!order.includes(k.pose)) order.push(k.pose);
let worst = 0;
const SEEDS = [[0, 55, 0, 100, 120], [30, 70, 60, 90, 60], [30, 70, -60, 90, 170], [10, 80, 0, 90, 90], [60, 85, 30, 30, 90], [30, 160, 0, 10, 90]];
const near = (v, r) => v + 360 * Math.round((r - v) / 360);
const seedOf = (q) => [q.ch.shoulder_r.plane, q.ch.shoulder_r.elev, q.ch.shoulder_r.axial, q.ch.elbow_r.flex, q.ch.wrist_r.pron, q.ch.wrist_r.flex, q.ch.wrist_r.dev];
function solveArms(p, wRaw, prev) {
  const w = sm(wRaw), W = L.fk(p, ex.contacts), S = W.shoulder_r.p, Rg = BB.reachG(p, FLEX_TOP);
  const cChest = T6(W, CHEST_T6), cOver = [S[0] + FWD, S[1] + Math.sqrt(Math.max(1, Rg * Rg - FWD * FWD - (GW / 2 - S[2]) ** 2)), 0];
  const c = V.lerp(cChest, cOver, w); c[2] = 0;
  const palmChest = Q.rot(W.spine_t6.q, V.norm([0.6, -1, 0])), palm = V.norm(V.lerp(palmChest, [1, 0.2, 0], w));
  const grips = EQ.barGrips(c, BB.AX, GW);
  const q = BB.armsOnBar(p, grips.r, { palm, thumb: [0, 0, -1], dirW: 0.4, wristW: 0.02, guesses: prev ? [prev, ...SEEDS] : SEEDS, extra: [(Wx, qq) => [Math.min(0, Wx.elbow_r.p[1] - 7) * 4, Math.max(0, qq.ch.shoulder_r.elev - 200) * 3, ...(prev ? [(qq.ch.wrist_r.pron - prev[4]) * 0.02, (qq.ch.shoulder_r.axial - prev[2]) * 0.02] : [])]] });
  worst = Math.max(worst, BB.gripErr(L.fk(q, ex.contacts), grips)); delete q.__cost;
  if (prev) for (const s of ['r', 'l']) { q.ch[`shoulder_${s}`].axial = r1(near(q.ch[`shoulder_${s}`].axial, prev[2])); q.ch[`wrist_${s}`].pron = r1(near(q.ch[`wrist_${s}`].pron, prev[4])); q.ch[`shoulder_${s}`].plane = r1(near(q.ch[`shoulder_${s}`].plane, prev[0])); }
  return q;
}
const wPose = {};
{ let prev = null; for (const n of order) { wPose[n] = wOf(n); const q = solveArms(ex.poses[n], wPose[n], prev); ex.poses[n] = q; prev = seedOf(q); } }
// refine: where the grip width drifts between two keys, add a key at the midpoint (the interpolated pose, arms re-solved)
for (let pass = 0; pass < 3; pass++) {
  const tl = L.R.buildTimeline(ex), add = [];
  for (let i = 0; i + 1 < ex.keyframes.length; i++) {
    const a = ex.keyframes[i], b = ex.keyframes[i + 1]; if (b.t - a.t < 0.02 || a.pose === b.pose) continue;
    let bad = 0; for (let k = 1; k < 6; k++) { const W = L.R.evalPose(L.rig, tl.pose(a.t + ((b.t - a.t) * k) / 6), ex.contacts); bad = Math.max(bad, Math.abs(EQ.barAt(W, BB.GRIP).width - GW)); }
    if (bad > 0.45) add.push([a, b]);
  }
  if (!add.length) break;
  for (const [a, b] of add) {
    const tm = +((a.t + b.t) / 2).toFixed(3), nm = `m${pass}_${String(tm).replace('.', '_')}`, p = clone(tl.pose(tm));
    wPose[nm] = (wPose[a.pose] + wPose[b.pose]) / 2;
    ex.poses[nm] = solveArms(p, wPose[nm], seedOf(ex.poses[a.pose]));
    ex.keyframes.push({ t: tm, pose: nm });
  }
  ex.keyframes.sort((x, y) => x.t - y.t);
}
ex.props = [{ id: 'mat', kind: 'mat', center: [-10, 0, 0], size: [190, 0.6, 66] }, BB.barbellProp({ plateD: 32 })];
const Wl = L.fk(ex.poses.lie, ex.contacts), Wt = L.fk(ex.poses.topHold, ex.contacts), bt = EQ.barAt(Wt, BB.GRIP);
const set = require('./families/hips').setKin(ex);
set('Arms', 'setup', `Bar across the upper chest, elbows ${G.deg(BB.elbowOf(Wl, 'r'))}`); set('Arms', 'peak', `Overhead: elbows ${G.deg(BB.elbowOf(Wt, 'r'))}, bar ${Math.round(bt.c[1] - Wt.shoulder_r.p[1])} cm above the shoulders`);
set('Grip', 'setup', `Overhand, ${GW} cm between the handle centres`); set('Grip', 'peak', 'Constant');
G.measureRange(ex, meta, { name: 'hipFlexion', pad: 4 });
const rep = G.check(ex, { planted: ex.checks.plantedContacts && ex.checks.plantedContacts.length ? ex.checks.plantedContacts : ['leg_r', 'leg_l'] });
G.barGate(ex, rep, { skip: /^(hand|thumb|forearm)_/, restMin: -1.5 });
rep.gripErr = +worst.toFixed(2); if (worst > 0.6) rep.bad.push('hands off the bar');
G.finish(ex, rep, 'Barbell Press Sit Up');
