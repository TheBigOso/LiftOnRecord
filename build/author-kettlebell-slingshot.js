// Kettlebell Slingshot: an
// around-the-body pass. Standing tall, feet hip width (planted), knees soft. The right hand carries the kettlebell (held by
// the handle, hanging) from in front of the hips round the right side to behind the back, where the left hand reaches in
// and takes it; the left hand carries it round the left side to the front and hands it back. Both hands travel on mirror
// paths round the waist (the free hand a little closer to the body, elbow more bent), meeting on the handle in front and
// behind. Each key is a right-arm solve onto its path point (gear-bars.js armTo); the left arm takes the channels of the
// mirrored solve. The bell is the free kettlebell (src/gear/b7-09-kbfree.js, hold 'pass': the straighter arm holds it, the
// hand-off blends while both hands are on the handle).
const L = require('./lib');
const { V, r1, clone } = L;
const C = require('./families/b3-curls');
const G = require('./families/gear-bars');
const D = require('./families/b7-09');
const H = require('./families/hips');
const M = require('./families/b6-14');
const meta = require('./meta/kettlebell-slingshot.json');
const { contacts, base } = C.standing({}, { sc: { protract: 0, elevate: 0 } });
const W0 = L.fk(base, contacts), Pv = W0.pelvis.p, YH = r1(W0.hip_r.p[1] - 4);
const RXF = 27, RXB = 27, RZ = 41, OFF = 4;
// path point of the right hand at angle th (deg, 0 = front, 90 = right side, 180 = behind); k < 1 pulls it in (free hand)
const pathAt = (th, k) => {
  const a = th * Math.PI / 180, s = Math.sin(a), c = Math.cos(a), shrink = 1 - (1 - k) * s;
  return [Pv[0] + (c >= 0 ? RXF : RXB) * c * shrink, YH + (th > 90 ? 10 * (th - 90) / 90 : 0) - (1 - k) * 4 * s, OFF + (RZ - OFF) * s * shrink];
};
let guesses = [[30, 25, 20, 20, 60], [0, 20, 0, 15, 90], [-40, 30, 60, 30, 90], [-50, 40, 90, 40, 150], [20, 40, -40, 30, 0]];
const errs = {};
const solve = (th, k, name) => {
  const a = th * Math.PI / 180, palm = [-Math.cos(a), 0, -Math.sin(a)], thumb = [Math.sin(a), 0.3, -Math.cos(a)];
  const q = G.armTo(clone(base), pathAt(th, k), { grip: 'handle', palm, thumb, wDir: 0.5, guesses, contacts });
  errs[name] = r1(q.__err); guesses = [G.guessOf(q), ...guesses.slice(0, 3)];
  return { sh: clone(q.ch.shoulder_r), el: clone(q.ch.elbow_r), wr: clone(q.ch.wrist_r) };
};
const TH = [0, 30, 60, 90, 120, 150, 180];
const hold = {}, free = {};
for (const th of TH) hold[th] = solve(th, 1, `h${th}`);
guesses = [[30, 25, 20, 40, 60], [0, 20, 0, 40, 90]];
for (const th of TH) free[th] = solve(th, th === 0 || th === 180 ? 1 : 0.86, `f${th}`);
// the pass points: both hands on the handle with the same solve
free[0] = clone(hold[0]); free[180] = clone(hold[180]);
const unwrap = (list) => { for (let i = 1; i < list.length; i++) { const a = list[i], b = list[i - 1]; for (const [o, c] of [['sh', 'plane'], ['sh', 'axial'], ['wr', 'pron']]) a[o][c] = r1(a[o][c] + 360 * Math.round((b[o][c] - a[o][c]) / 360)); } };
unwrap(TH.map((t) => hold[t])); unwrap(TH.map((t) => free[t]));
const put = (p, s, a) => { p.ch[`shoulder_${s}`] = clone(a.sh); p.ch[`elbow_${s}`] = clone(a.el); p.ch[`wrist_${s}`] = clone(a.wr); return p; };
const poses = {};
for (const th of TH) { poses[`A${th}`] = put(put(clone(base), 'r', hold[th]), 'l', free[th]); poses[`B${th}`] = put(put(clone(base), 'r', free[th]), 'l', hold[th]); }
const ph = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, [p.start, p.end]])), Dur = meta.timeline.duration;
const kf = [{ t: 0, pose: 'A0' }, { t: ph.setup[1], pose: 'A0' }];
TH.slice(1).forEach((th, i) => kf.push({ t: r1(ph.back[0] + (ph.back[1] - ph.back[0]) * (i + 1) / 6), pose: `A${th}` }));
TH.slice(0, -1).reverse().forEach((th, i) => kf.push({ t: r1(ph.front[0] + (ph.front[1] - ph.front[0]) * (i + 1) / 6), pose: `B${th}` }));
kf.push({ t: Dur, pose: 'A0' });
const ex = H.module_(meta, contacts, poses, kf);
const P = { hold: 'pass', hang: true, band: 12 };
ex.props = [D.kbFree('kettlebell', P)];
D.measureRange(ex, meta, { name: 'kneeFlexion', pad: 4 });
const holder = [];
const rep = D.check(ex, { planted: ['leg_r', 'leg_l'], kbs: [{ free: P, probe: (W, fc, t) => holder.push([t, fc.k.w]) }] });
const wAt = (t) => holder.reduce((a, b) => (Math.abs(b[0] - t) < Math.abs(a[0] - t) ? b : a))[1];
rep.holder = { back: +wAt((ph.back[0] + ph.back[1]) / 2).toFixed(2), front: +wAt((ph.front[0] + ph.front[1]) / 2).toFixed(2) };
if (rep.holder.back < 0.9 || rep.holder.front > 0.1) rep.bad.push(`bell in the wrong hand ${JSON.stringify(rep.holder)}`);
if (Math.max(...Object.values(errs)) > 1.0) rep.bad.push(`hand off its path ${JSON.stringify(errs)}`);
const Wa = L.fk(poses.A90, contacts), Wb = L.fk(poses.A180, contacts), set = H.setKin(ex), d = (v) => `≈${Math.round(v)}°`;
const elb = (W, s) => 180 - V.angle(V.sub(W[`shoulder_${s}`].p, W[`elbow_${s}`].p), V.sub(W[`wrist_${s}`].p, W[`elbow_${s}`].p));
set('Path', 'setup', `Handle ${r1(RXF)} cm in front of the pelvis at ${YH} cm`); set('Path', 'peak', `Round the waist: ${RZ} cm out at the sides, ${RXB} cm behind; hand-offs in front and behind`);
set('Elbow flexion', 'setup', `${d(elb(W0, 'r'))}`); set('Elbow flexion', 'peak', `Carrying arm ${d(elb(Wa, 'r'))} at the side, free arm ${d(elb(Wa, 'l'))}; ${d(elb(Wb, 'r'))} at the back hand-off`);
set('Trunk', 'setup', 'Tall'); set('Trunk', 'peak', 'Unchanged (hips and feet still)');
set('Tempo', 'setup', `${ph.setup[1]} s`); set('Tempo', 'peak', `${r1(ph.back[1] - ph.back[0])} s to the back, ${r1(ph.front[1] - ph.front[0])} s to the front`);
console.log('  errs', JSON.stringify(errs));
D.finish(ex, rep, 'Kettlebell Slingshot');
