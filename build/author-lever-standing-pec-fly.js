// Machine Standing Pec Fly: standing tall between the two
// lever arms of a standing fly machine (prop kind 'lever_machine', type pec_deck re-fitted with no seat or back pad: two
// arms with vertical handles hanging from overhead axles), feet hip width. Arms at shoulder height with a soft elbow bend,
// palms facing forward-in on the handles; each axle is lined up over its shoulder joint, so the handles turn with the
// hands about the shoulder. From the arms out to the sides the hands sweep together in front of the chest, squeeze, and
// open under control. Bilateral, arms posed directly. Family build/families/b7-02.js standingFly (gear-g3m.js fly).
const L = require('./lib');
const { r1 } = L;
const EQ = require('./families/equip');
const G3 = require('./families/gear-g3m');
const F = require('./families/b7-02');
const meta = require('./meta/lever-standing-pec-fly.json');

const R = F.standingFly(meta, { planeStart: -4, planeTurn: 96, elbow: 15, stance: 12 });
const { set, Wt, Wb, rep, M } = R, d = G3.deg;
const gap = (W) => r1(EQ.gripPoint(W, 'r').p[2] - EQ.gripPoint(W, 'l').p[2]);
set('Horizontal adduction', 'setup', `Shoulder plane ${d(R.poses.top.ch.shoulder_r.plane)}, arms out to the sides, hands ${gap(Wt)} cm apart`); set('Horizontal adduction', 'peak', `Shoulder plane ${d(R.poses.bottom.ch.shoulder_r.plane)}, hands ${gap(Wb)} cm apart in front of the chest`);
set('Elbow', 'setup', `${d(R.poses.top.ch.elbow_r.flex)} (soft bend)`); set('Elbow', 'peak', 'Unchanged');
set('Shoulder elevation', 'setup', `${d(R.poses.top.ch.shoulder_r.elev)} (arms at shoulder height)`); set('Shoulder elevation', 'peak', 'Unchanged');
set('Lever', 'setup', `Axles over the shoulders (${M.P.pivot[0]}, ±${M.P.pivot[2]} cm), standing, no seat`); set('Lever', 'peak', `Arms turn ${Math.abs(R.A1)}°; handles within ${G3.offArcOf(rep)} cm of the hands`);
set('Tempo', 'setup', 'Pause 0.5 s open'); set('Tempo', 'peak', '1.3 s in, 0.5 s squeeze, 2 s out');
G3.fillDash(R.ex);
console.log(G3.summary('Machine Standing Pec Fly', { ...R, worstGrip: 0 }));
