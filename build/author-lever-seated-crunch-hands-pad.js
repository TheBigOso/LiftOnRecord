// Machine Seated Crunch (hands pad): seated ab crunch machine (prop kind
// 'lever_machine', type chest_press re-fitted: one lever, seat and back pad, weight stack behind). Sitting with the back
// on the pad and the feet flat (planted), with a cross bar behind the head with a fore-aft handle each side of the head; the hands hold those handles by the ears, elbows forward. The trunk curls forward (lumbar and thoracic flexion, chin tucked)
// while the pelvis stays on the seat, then uncurls under control; the lever pivot sits on the circle through the followed
// point upright, half-curled and curled, and the hands are solved onto the handles at every key. Bilateral. Family
// build/families/b8-04.js seatedCrunch.
const F = require('./families/b8-04');
const G3 = require('./families/gear-g3m');
const L = require('./lib');
const { r1 } = L;
const meta = require('./meta/lever-seated-crunch-hands-pad.json');
const R = F.seatedCrunch(meta, { mode: 'hands' });
const { set, d, tf, Wc, M, rep } = R;
set('Trunk flexion', 'setup', 'Sitting tall, back on the pad'); set('Trunk flexion', 'peak', `Trunk curled ${d(tf(Wc))} forward over the pelvis`);
set('Pelvis', 'setup', 'On the seat, feet flat'); set('Pelvis', 'peak', 'Unchanged');
set('Lever', 'setup', `Pivot ${r1(R.cc[2])} cm from the followed point, level with the lower back`); set('Lever', 'peak', `Lever turns ${Math.abs(R.A1)}°; within ${rep.arms.arm.offArc} cm of the body`);
set('Tempo', 'setup', 'Pause 0.5 s sitting tall'); set('Tempo', 'peak', '1.3 s down, 0.5 s squeeze, 2 s up');
G3.fillDash(R.ex); L.write(R.ex);
