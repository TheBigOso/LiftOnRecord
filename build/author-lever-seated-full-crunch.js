// Machine Seated Full Crunch: seated on an ab crunch
// machine (prop kind 'lever_machine' re-fitted as a crunch lever: one lever with a pad on the upper chest and a handle
// each side beside the shoulders), feet on the floor hooked under a fixed foot roller (planted leg contacts), hands on the
// handles. From sitting tall, the whole spine curls forward and down (lumbar and thoracic flexion, chin tucked) so the
// ribs move toward the pelvis and the pad and lever swing forward and down with the chest, then the trunk uncurls under
// control. The lever pivot is fitted so the pad rides on the sternum. Bilateral. Family build/families/b8-31.js
// seatedCrunch (author-lever-lying-crunch.js layout on a gear-lever.js seated base).
const L = require('./lib');
const H = require('./families/hips');
const K = require('./families/b8-31');
const M = K.M;
const ID = 'lever-seated-full-crunch';
const { CRUNCH } = K;
const meta = M.meta(CRUNCH({
  id: ID, name: 'Machine Seated Full Crunch', aliases: ['Seated ab crunch machine', 'Machine crunch (chest pad)', 'Lever ab crunch'],
  ref: ['', '', 'Machine Seated Full Crunch', false],
  phases: M.PULL([
    'Sit tall on the machine, feet hooked under the roller, chest against the pad, hands on the handles.',
    'Breathe out and curl the trunk forward and down, ribs toward the pelvis, chin tucked; the lever follows the chest.',
    'Squeeze the abdominals at the bottom of the curl.',
    'Breathe in and uncurl under control back to sitting tall.',
    'Pause tall with tension on the lever, then curl again.',
  ], { t: [0.5, 1.3, 0.5, 2.0, 0.5], labels: ['Sit tall', 'Crunch', 'Squeeze', 'Uncurl', 'Pause'], effort: [0.25, 0.9, 1, 0.6, 0.25] }),
  mistakes: [['Pulling the lever down with the arms', 'Hold the handles lightly; curl with the abdominals.'], ['Hinging at the hips with a flat back', 'Curl the spine: ribs toward the pelvis.'], ['Lifting the hips off the seat', 'Keep the hips down and the feet hooked.'], ['Letting the stack slam', 'Uncurl slowly.']],
  kin: [['Trunk flexion', 'From sitting tall to a full curl of the lumbar and thoracic spine (clinical opinion); machine crunches gave rectus activity comparable to floor crunches (Escamilla 2006)', ['escamilla2006']], ['Pelvis', 'On the seat, feet hooked (clinical opinion)'], ['Lever', 'Swings with the chest about a pivot near the low back (machine design)'], ['Tempo', 'About 1.3 s down, 2 s up (clinical opinion)']],
}));
const { ex, rep, Wf, Wc, A1 } = K.seatedCrunch(ID, meta, {});
const V = L.V, set = H.setKin(ex), d = K.d, tf = (W) => V.angle(V.sub(W.neck_c7.p, W.pelvis.p), [0, 1, 0]);
set('Trunk flexion', 'setup', `Sitting tall (${d(tf(Wf))} from vertical)`); set('Trunk flexion', 'peak', `Curled to ${d(tf(Wc))} from vertical (spine flexion)`);
set('Pelvis', 'setup', 'On the seat, feet under the roller'); set('Pelvis', 'peak', 'Unchanged');
set('Lever', 'setup', 'Pad on the upper chest, hands on the handles'); set('Lever', 'peak', `Lever turns ${Math.abs(A1)}°; pad within ${rep.arms.arm.offArc} cm of the chest`);
set('Tempo', 'setup', 'Pause 0.5 s tall'); set('Tempo', 'peak', '1.3 s down, 0.5 s squeeze, 2 s up');
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}`);
