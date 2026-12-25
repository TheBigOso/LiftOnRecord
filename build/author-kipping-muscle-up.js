// Kipping Muscle Up:
// hang from a free-standing pull-up bar with an overhand grip a little wider than the shoulders; swing from an arch to a
// hollow with straight arms (kip), pull the bar toward the hips leaning back, roll the wrists over the bar and throw the
// chest over it into the bottom of a dip, press to straight-arm support with the bar at the hips, hold, then lower back
// under the bar to the hang. Hands: two contacts per hand on the same chain with constant targets: the hanging grip
// (arm_*, fingers over the bar, b6-15 hang via b7-22 hangSet) and the support grip (sup_*, palm on top of the bar,
// fingers forward); one is weighted at a time and they hand over in the transition. Each key solves the root so the
// shoulders sit at the elbow-angle reach from the hands at a chosen fore-aft position, with the trunk kept clear of the bar.
const L = require('./lib');
const { V, Q, r1, clone } = L;
const H = require('./families/hips');
const X = require('./families/b6-14');
const K = require('./families/b8-27');
const F = require('./families/b7-22');
const B15 = require('./families/b6-15');
const ID = 'kipping-muscle-up';
const meta = require('./families/b8-27-meta').write(ID);

const BH = 230, GZ = 25;
const Hh = F.hangSet({ barH: BH, grip: { r: [0, GZ], l: [0, -GZ] }, rot: F.B.GRIPS.over(8), pole: { r: [0.35, -0.25, 1], l: [0.35, -0.25, -1] }, plane: [30, 10] });
// support grip: palm down on top of the bar, fingers forward; wrist target from the grip point as b6-15 does
const supL = B15.handFrameL([0, -1, 0], 90, [1, 0, 0]), supRot = { l: supL, r: Q.mirrorZ(supL) };
const WS = { r: V.sub(Hh.G.r, Q.rot(supRot.r, [2.2, -7.2, 0])).map((v) => +v.toFixed(2)), l: V.sub(Hh.G.l, Q.rot(supRot.l, [2.2, -7.2, 0])).map((v) => +v.toFixed(2)) };
const supC = ['r', 'l'].map((s) => Object.assign(L.handContact(s), { id: `sup_${s}`, label: `${s === 'r' ? 'Right' : 'Left'} hand (support)`, pole: [-1, -0.2, s === 'r' ? 0.6 : -0.6], handRot: supRot[s].map((v) => +v.toFixed(6)) }));
const contacts = Hh.contacts.concat(supC);
const TRUNK = /^(hand|thumb|forearm|upperarm|biceps|triceps|deltoid)_/;
// key: { pitch, spine:[l5,t12,t6], neck:[c7,c1], legs:{hip,knee,ankle}, flex (elbow), sx (shoulder x), grip: 'hang'|'sup', sc }
function key(k) {
  const T = k.grip === 'sup' ? WS : Hh.WT;
  const kk = Object.assign({ sc: k.sc || { protract: 0, elevate: k.grip === 'sup' ? -6 : 18 }, neck: k.neck || [0, 0] }, k);
  let p = Hh.bodyPose(kk, k.sx, k.grip === 'sup' ? BH - 10 - k.flex * 0.4 : BH - 100 + k.flex * 0.35, 0);
  const s = L.solvePose(p, ['root.pos.0', 'root.pos.1'], [(W) => [(V.len(V.sub(W.shoulder_r.p, T.r)) - L.reach(k.flex)) * 3, (W.shoulder_r.p[0] - k.sx) * 1.5, k.grip === 'sup' ? Math.max(0, (T.r[1] + 6) - W.shoulder_r.p[1]) * 3 : Math.max(0, W.shoulder_r.p[1] - (T.r[1] - (k.below ?? 8))) * 3]], { iters: 400 });
  p = s.pose;
  const W0 = L.fk(p);
  const on = k.grip === 'sup' ? 'sup' : 'arm', off = on === 'sup' ? 'arm' : 'sup';
  p.ik = { [`${on}_r`]: { target: T.r, weight: 1 }, [`${on}_l`]: { target: T.l, weight: 1 }, [`${off}_r`]: { target: (on === 'sup' ? Hh.WT : WS).r, weight: 0 }, [`${off}_l`]: { target: (on === 'sup' ? Hh.WT : WS).l, weight: 0 } };
  for (const sd of ['r', 'l']) {
    const c = contacts.find((cc) => cc.id === `${on}_${sd}`), fl = L.flexFor(V.len(V.sub(W0[`shoulder_${sd}`].p, T[sd])));
    const G = [10, 40, 70].map((pl) => ({ [`shoulder_${sd}`]: { plane: pl, elev: on === 'sup' ? 30 + fl * 0.3 : 180 - fl * 0.8, axial: 0 }, [`elbow_${sd}`]: { flex: fl } }));
    p = H.fitArm(p, sd, c, T[sd], G); delete p.__cost;
  }
  for (const j of Object.keys(p.ch)) for (const c in p.ch[j]) p.ch[j][c] = r1(p.ch[j][c]);
  p.__clr = Hh.barClear(L.fk(p, contacts), TRUNK); p.__err = +(V.len(V.sub(L.fk(p, contacts).shoulder_r.p, T.r)) - L.reach(k.flex)).toFixed(2);
  return p;
}
const lg = (hip, knee = 4, ankle = -30) => ({ hip, knee, ankle });
const KEYS = {
  hang: { grip: 'hang', pitch: 0, spine: [0, 0, 0], neck: [-4, -4], legs: lg(2, 4, -30), flex: 8, sx: -3 },
  arch: { grip: 'hang', pitch: -10, spine: [-8, -6, -4], neck: [-8, -8], legs: lg(-14, 10, -35), flex: 18, sx: 6 },
  hollow: { grip: 'hang', pitch: 14, spine: [8, 6, 4], neck: [6, 6], legs: lg(34, 4, -30), flex: 18, sx: -14 },
  pull1: { grip: 'hang', pitch: +(process.env.P1P || 35), spine: [10, 6, 4], neck: [10, 6], legs: lg(45, 6, -30), flex: +(process.env.P1F || 45), sx: +(process.env.P1X || -22), sc: { protract: -6, elevate: 4 } },
  pullTop: { grip: 'hang', pitch: +(process.env.PTP || 60), spine: [12, 8, 4], neck: [14, 10], legs: lg(30, 10, -30), flex: +(process.env.PF || 90), sx: +(process.env.PSX || -32), below: -40, sc: { protract: -10, elevate: -2 } },
  trans: { grip: 'sup', pitch: -48, spine: [14, 12, 8], neck: [16, 10], legs: lg(32, 30, -30), flex: +(process.env.TF || 125), sx: +(process.env.TSX || 8), sc: { protract: 6, elevate: 4 } },
  dip: { grip: 'sup', pitch: -32, spine: [10, 8, 6], neck: [8, 6], legs: lg(24, 20, -30), flex: 90, sx: +(process.env.DSX || 9), sc: { protract: 4, elevate: 0 } },
  support: { grip: 'sup', pitch: -14, spine: [4, 2, 2], neck: [2, 2], legs: lg(16, 8, -30), flex: 6, sx: 4, sc: { protract: 2, elevate: -6 } },
};
const poses = {}, info = {};
for (const [n, k] of Object.entries(KEYS)) { poses[n] = key(k); info[n] = { clr: r1(poses[n].__clr.d), at: poses[n].__clr.id, err: poses[n].__err }; delete poses[n].__clr; delete poses[n].__err; }
const keyframes = K.kf(meta, [['hang', 'hang', 0], ['hang', 'hang', 1], ['arch', 'kip', 0.25], ['hollow', 'kip', 0.55], ['arch', 'kip', 0.8], ['hollow', 'kip', 1], ['pull1', 'pull', 0.5], ['pullTop', 'pull', 1],
  ['trans', 'transition', 1], ['dip', 'press', 0.4], ['support', 'press', 1], ['support', 'support', 1], ['dip', 'lower', 0.3], ['trans', 'lower', 0.5], ['pullTop', 'lower', 0.65], ['pull1', 'lower', 0.82], ['hang', 'lower', 1], ['hang', 'end']]);
const ex = H.module_(meta, contacts, poses, keyframes);
ex.props = [Hh.PB.prop];
K.unwrapKeys(ex);
for (const q of Object.values(ex.poses)) for (const j in q.ch) if (/^(hip|knee|ankle)_/.test(j)) for (const c in q.ch[j]) q.ch[j][c] = r1(L.wrap(q.ch[j][c]));
// loop: planted hands (weight-1 frames), bar clearance of the trunk and legs, floor
const R_ = L.R; let bar = 1e9, barAt = null;
{ const tl = R_.buildTimeline(ex); for (let i = 0; i <= 700; i++) { const t = ex.timeline.duration * i / 700, W = R_.evalPose(L.rig, tl.pose(t), contacts), c = Hh.barClear(W, TRUNK); if (c.d < bar) { bar = c.d; barAt = [c.id, +t.toFixed(2)]; } } }
const rep = require('./families/core-a').scan(ex, {});
const pk = X.fitMeasure(ex, 'rootTravel', 3);
const el = (n) => Math.round(180 - V.angle(...(() => { const W = L.fk(poses[n], contacts); return [V.sub(W.shoulder_r.p, W.elbow_r.p), V.sub(W.wrist_r.p, W.elbow_r.p)]; })()));
const set = H.setKin(ex), Ws = L.fk(poses.support, contacts), Wd = L.fk(poses.dip, contacts);
set('Elbow flexion', 'setup', `≈${180 - el('hang')}° (hang)`); set('Elbow flexion', 'peak', `≈${180 - el('trans')}° in the transition, ≈${180 - el('dip')}° at the dip bottom, ≈${180 - el('support')}° in the support`);
set('Swing', 'setup', 'Still hang'); set('Swing', 'peak', `Arch (legs ${-KEYS.arch.legs.hip}° behind) to hollow (hips ${KEYS.hollow.legs.hip}°), arms straight`);
set('Bar position', 'setup', 'Overhead'); set('Bar position', 'peak', `Pelvis ${r1(Ws.pelvis.p[1] - BH)} cm from bar height in the support; shoulders ${r1(Wd.shoulder_r.p[1] - BH)} cm above the bar at the dip bottom`);
set('Grip', 'setup', `Overhand, grip points ${2 * GZ} cm apart`); set('Grip', 'peak', 'Wrists roll over the bar into the support grip (palms on top)');
set('Tempo', 'setup', 'Hang 0.6 s'); set('Tempo', 'peak', '1.6 s swing, 0.7 s pull, 0.5 s transition, 0.8 s press, 0.6 s support, 1.6 s lower');
K.done(ex, ID, { slide: rep.slide, floor: rep.floor }, [[rep.limits.length === 0, `limits ${rep.limits.slice(0, 4)}`], [bar > -1, `body through the bar ${r1(bar)} ${barAt}`]]);
console.log(`Kipping Muscle Up: wrote ${L.write(ex)} peak ${pk.toFixed(1)} bar ${r1(bar)} ${JSON.stringify(barAt)}\n  ${JSON.stringify(info)}\n  ${JSON.stringify(rep)}`);
if (process.env.DBG) for (const n of Object.keys(poses)) { const W = L.fk(poses[n], contacts); console.log(n, 'S', W.shoulder_r.p.map(r1).join(','), 'P', W.pelvis.p.map(r1).join(','), 'Wr', W.wrist_r.p.map(r1).join(','), 'E', W.elbow_r.p.map(r1).join(','), JSON.stringify(poses[n].ch.shoulder_r), poses[n].ch.elbow_r.flex); }
