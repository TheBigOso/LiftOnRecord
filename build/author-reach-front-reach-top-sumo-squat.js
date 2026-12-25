// Reach Front Reach Top Sumo Squat:
// wide stance (ankle centres about 60 cm apart), toes out 30 degrees, arms by the sides. Sit down between the
// heels to about parallel while raising the straight arms forward to shoulder height (front reach), drive up to standing
// carrying the arms on up overhead (top reach), then lower the arms to the sides. Both feet planted. Bilateral. Squat family
// (build/families/squat.js) as in author-deep-sumo-squat-pulse.js; arm channels (flexion plane, elbows soft) set per key.
const L = require('./lib');
const { r1, clone } = L;
const F = require('./families/squat');
const H = require('./families/hips');
const X = require('./families/b6-14');
const K = require('./families/b8-27');
const ID = 'reach-front-reach-top-sumo-squat';
const meta = require('./families/b8-27-meta').write(ID);
const HALF = 30, TOE = 30;
const kl = [['stand', 'setup', 0], ['stand', 'setup', 1], ['l30', 'lower', 0.3], ['l60', 'lower', 0.6], ['l85', 'lower', 0.85], ['bottom', 'lower', 1],
  ['r60', 'rise', 0.3], ['r30', 'rise', 0.6], ['top', 'rise', 0.9], ['topH', 'rise', 1], ['mid', 'lowerArms', 0.5], ['stand', 'lowerArms', 1], ['stand', 'end']];
const { ex, report: r, contacts, poses } = F.author({
  stance: HALF, toe: TOE, kneeTop: 4, kneeBottom: 100, pitchBottom: -22, backBottom: -12, kneeOut: 1,
  spine: { l5: -4, t12: -2, t6: 1 }, arms: 'none', lead: 1.5,
  depths: { stand: 0, l30: 0.3, l60: 0.6, l85: 0.85, bottom: 1, r60: 0.6, r30: 0.3, top: 0, topH: 0, mid: 0 },
  keyframes: K.kf(meta, kl),
}, meta);
// arms in the flexion plane: elev 8 = by the sides, about 80 + trunk lean = level in front, 168 = overhead
const lean = (n) => F.trunkLean(L.fk(poses[n], contacts));
function arms(n, elev, plane = 80, elbow = 6, sc = { protract: 4, elevate: 0 }) {
  const p = poses[n];
  for (const s of ['r', 'l']) { p.ch[`shoulder_${s}`] = { plane, elev: r1(elev), axial: 0 }; p.ch[`elbow_${s}`] = { flex: elbow }; p.ch[`wrist_${s}`] = { pron: 0, flex: 0, dev: 0 }; p.ch[`sc_${s}`] = clone(sc); }
}
arms('stand', 8, 30, 10); arms('l30', 30); arms('l60', 62); arms('l85', 90); arms('bottom', +(process.env.EB || 108));
arms('r60', 128); arms('r30', 150, 80, 6, { protract: 2, elevate: 12 }); arms('top', 166, 80, 5, { protract: 0, elevate: 22 }); arms('topH', 170, 80, 5, { protract: 0, elevate: 24 }); arms('mid', 80, 70, 8);
const rep = H.loopReport(ex, { planted: ['leg_r', 'leg_l'] });
const pk = X.fitMeasure(ex, 'kneeFlexion');
const F20 = require('./families/b6-20');
let gap = 99; { const tl = L.R.buildTimeline(ex); for (let i = 0; i <= 500; i++) { const W = L.R.evalPose(L.rig, tl.pose(ex.timeline.duration * i / 500), contacts); gap = Math.min(gap, F20.shapeGap(W, ['forearm_r', 'hand_r'], ['thigh_r', 'quad_r', 'head', 'jaw']).d); } }
const Wt = L.fk(poses.stand, contacts), Wb = L.fk(poses.bottom, contacts), set = H.setKin(ex), d = (v) => `≈${Math.round(v)}°`;
const armAng = (W) => { const a = L.V.sub(W.wrist_r.p, W.shoulder_r.p); return Math.atan2(a[1], a[0]) / L.R.DEG; };
set('Stance width', 'setup', `${2 * HALF} cm between the ankles (≈${(2 * HALF / F.SHOULDER_W).toFixed(1)}x shoulder width), toes out ${TOE}°`); set('Stance width', 'peak', 'Unchanged');
set('Knee flexion', 'setup', d(F.kneeOf(Wt, 'r'))); set('Knee flexion', 'peak', `${d(F.kneeOf(Wb, 'r'))} at the bottom`);
set('Arms', 'setup', 'By the sides'); set('Arms', 'peak', `${d(armAng(Wb))} from horizontal at the bottom (front reach); shoulder elevation ${poses.topH.ch.shoulder_r.elev}° overhead at the top`);
set('Trunk lean', 'setup', d(F.trunkLean(Wt))); set('Trunk lean', 'peak', `${d(F.trunkLean(Wb))} from vertical`);
set('Tempo', 'setup', '0.5 s'); set('Tempo', 'peak', '1.4 s down, 1.4 s up, 0.8 s arms down');
K.done(ex, ID, { slide: rep.slide, floor: rep.floor }, [[r.dorsi < 34, `dorsi ${r.dorsi}`], [gap > -0.5, `hand into the body ${r1(gap)}`]]);
console.log(`${meta.exercise.name}: wrote ${L.write(ex)} peak ${pk.toFixed(1)} gap ${r1(gap)} arm@bottom ${r1(armAng(Wb))}\n  ${JSON.stringify({ knee: r.knee, dorsi: r.dorsi, floor: rep.floor, slide: rep.slide, trunk: [r.trunkTop, r.trunkBottom] })}`);
