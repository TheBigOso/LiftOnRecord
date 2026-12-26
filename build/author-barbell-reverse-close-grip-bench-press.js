// Barbell Reverse Close-grip Bench Press:
// flat barbell bench press (glutes on the seat,
// upper back and head on the pad, shoulder blades set, feet planted) with an underhand (supinated) grip about shoulder
// width: 42 cm between the handle centres, palms toward the face, thumbs pointing out. From straight arms over the
// shoulders the bar lowers to the lower chest with the elbows tucked about 20 degrees from the trunk, touches lightly and
// is pressed back up. Bench-press stands at the head end. Bilateral. Family b6-01.js pressPath (hand orientation as an
// option, as author-barbell-incline-reverse-grip-press.js) + b7-11.js benchFinish.
const L = require('./lib');
const { V } = L;
const F = require('./families/b6-01');
const K = require('./families/b7-11');
const C = require('./families/b3-chest');
const H = require('./families/hips');
const meta = require('./meta/barbell-reverse-close-grip-bench-press.json');
const GW = 42, PALM = V.norm([-1, 0.7, 0]), THUMB = [0, 0, 1];
const SEEDS = [];
for (const pr of [-150, -100, -60, -20, 20]) for (const [pl, el, ax] of [[0, 55, 0], [20, 70, -60], [10, 80, 60], [30, 60, 30]]) SEEDS.push([pl, el, ax, 100, pr]);
const P = F.pressPath(meta, { angle: 0, GW, bottomDX: 20, flare: 20, dip: 40, foreW: 1.0, wristBot: -20, wristTop: -10, palm: PALM, thumb: THUMB, seeds: SEEDS, dirW: 0.6, pron: -20 });
let thumbOut = 1;
const d = (v) => `≈${Math.round(v)}°`;
const info = K.benchFinish(meta, P, { GW, rows: (set, I) => {
  set('Grip width', 'setup', `Underhand, ${GW} cm between the handle centres (shoulder joints ${L.r1(2 * P.S[2])} cm apart)`);
  set('Elbow tuck', 'setup', 'Arms vertical over the shoulders'); set('Elbow tuck', 'peak', `${d(C.elbowFlare(I.Wb))} from the trunk at the bottom`);
  set('Knee flexion', 'setup', `${d(H.kneeOf(P.W0, 'r'))}, feet planted`); set('Knee flexion', 'peak', 'Unchanged (feet planted)');
} });
for (const p of Object.values(P.poses)) thumbOut = Math.min(thumbOut, L.Q.rot(L.fk(p, P.contacts).wrist_r.q, [0, 0, 1])[2]);
console.log(`  thumbOut(min z) ${thumbOut.toFixed(2)}`);
K.fail(meta.exercise.id, [[thumbOut >= 0.3, 'not an underhand grip somewhere in the loop']]);
