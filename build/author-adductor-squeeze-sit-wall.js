// Adductor Squeeze Sit Wall: a
// wall sit with a small soft ball squeezed between the knees. Back flat on the wall, feet hip width (ankle centres 26 cm
// apart, toes forward) about one thigh length out; slide down to about 90 degrees of knee flexion with vertical shins, hold
// while squeezing the ball, slide up. The ball is a body-mounted stability_ball between the knee joints (src/gear/
// g3attach-balls.js), its diameter fitted so it just presses into the inner knees. Bilateral. Family b7-34.js wallSit, as
// author-wall-sit-narrow-stance.js.
const L = require('./lib');
const { V, r1 } = L;
const B = require('./families/b7-34');
const EQ = require('./families/equip');
const meta = require('./meta/adductor-squeeze-sit-wall.json');
const ID = 'adductor-squeeze-sit-wall', STANCE = 13;
const r = B.wallSit(meta, { stance: STANCE, toe: 4, kneeOut: 0 });
const { ex, report: rep } = r;
// ball: centre at the knee-joint midpoint; the diameter so its surface just meets the inner knee shapes (0.5 cm squeeze)
const KNEE = ['thigh_r', 'thigh_l', 'quad_r', 'quad_l', 'shank_r', 'shank_l', 'calf_r', 'calf_l'].filter((id) => L.rig.shapes.some((s) => s.id === id));
const gap = (W, rad) => { const c = V.scale(V.add(W.knee_r.p, W.knee_l.p), 0.5); let m = 1e9; for (let i = 0; i < 26; i++) { const th = (i / 26) * 2 * Math.PI; for (const ph of [-0.6, 0, 0.6]) { const p = V.add(c, [rad * Math.cos(ph) * Math.cos(th), rad * Math.sin(ph), rad * Math.cos(ph) * Math.sin(th)]); for (const id of KNEE) m = Math.min(m, EQ.pointShape(W, p, id)); } } return m; };
const Wb = rep.Wb;
let lo = 4, hi = 20; for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; if (gap(Wb, m) > -0.5) lo = m; else hi = m; }
const D = r1(2 * lo);
ex.props = [...(ex.props || []), { id: 'squeeze_ball', kind: 'stability_ball', size: [D, D, D], attach: { joint: 'knee_r', with: 'knee_l', offset: [0, 0, 0] }, color: '#d9534f', params: { squash: 0.06 } }];
let gMin = 1e9, gMax = -1e9;
{ const tl = L.R.buildTimeline(ex); for (let i = 0; i <= 120; i++) { const W = L.R.evalPose(L.rig, tl.pose((i / 120) * ex.timeline.duration), ex.contacts), g = gap(W, D / 2); gMin = Math.min(gMin, g); gMax = Math.max(gMax, g); } }
const set = B.setKin(ex), F = require('./families/squat');
set('Knee flexion', 'setup', `≈${Math.round(F.kneeOf(rep.Wt, 'r'))}° (leaning on the wall)`); set('Knee flexion', 'peak', `≈${rep.knee[1]}° held, squeezing the ball`);
set('Hip flexion', 'setup', `≈${Math.round(rep.hipTop)}°`); set('Hip flexion', 'peak', `≈${Math.round(rep.hipBottom)}° (joint channel)`);
set('Trunk inclination', 'setup', `≈${Math.round(rep.trunkTop)}°`); set('Trunk inclination', 'peak', `≈${Math.round(rep.trunkBottom)}° (upright on the wall)`);
set('Feet from the wall', 'setup', `Ankles ${L.r1(B.THIGH + 1 - r.wallX)} cm in front of the wall face, ${2 * STANCE} cm apart; ${D} cm ball between the knees`);
set('Tempo', 'setup', 'On the wall 1 s'); set('Tempo', 'peak', '2 s down, 5 s hold with the squeeze, 1.5 s up');
const pk = B.peak(ex);
delete rep.Wb; delete rep.Wt;
console.log(`${meta.exercise.name}: wall ${r.wallX} ball ${D} cm (surface vs knees ${r1(gMin)}..${r1(gMax)}) wrote ${L.write(ex)}\n  ${JSON.stringify(rep)} ${JSON.stringify(pk)}`);
B.fail(ID, [pk.floor < -0.5 && 'floor', (pk.peak < ex.checks.measure.min || pk.peak > ex.checks.measure.max) && `measure ${pk.peak}`, gMin < -2.5 && `ball sunk into the knees ${gMin}`, gMax > 1.5 && `ball loose ${gMax}`, ...B.limits(ex)]);
