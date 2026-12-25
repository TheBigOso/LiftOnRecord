// Suspender Abdominal Rollout with Pillow:
// kneeling on a pillow (a soft pad under the knees, toes tucked; planted leg contacts), facing away from a
// suspension trainer anchored on a pull-up bar behind and above, handles in front at about chest height with straight
// arms, hips slightly bent. Lean forward in one line from the knees while the straight arms rise overhead (the handles
// swing forward and up on the strap arcs about the anchor), hold, then press the handles down to pull back up.
// Kneeling base: b7-16.js kneelBase; the handles ride the strap spheres (gear-bars.js onSphere / armTo) in
// b8-22.js kneelRollout. author-ring-reverse-ab-rollout.js reuses this build on rings without the pillow. Bilateral.
const L = require('./lib');
const { r1 } = L;
const H = require('./families/hips');
const B = require('./families/b8-22');
const ID = process.env.B822_ID || 'suspender-abdominal-rollout-with-pillow';
const RING = ID === 'ring-reverse-ab-rollout';
const meta = require('./families/b8-22-meta').write(ID);
const ENV = (k, d) => +(process.env[k] ?? d);
const R = B.kneelRollout(meta, { style: RING ? 'ring' : 'handle', A1: ENV('A1', 46), E0: ENV('E0', 115), E1: ENV('E1', 168), z: ENV('Z', 18), out: ENV('OUT', 8) });
const { ex, KB, poses, N } = R;
const knee = KB.K0;
ex.props.push(RING ? { id: 'mat', kind: 'mat', center: [r1(knee[0] + 30), 0, 0], size: [180, 0.6, 70] } : { id: 'pillow', kind: 'mat', center: [r1(knee[0]), 0, 0], size: [40, 3, 52] });
const rep = H.loopReport(ex, { planted: KB.planted });
const L0 = (W) => Math.round(180 - L.V.angle(L.V.sub(W.knee_r.p, W.hip_r.p), L.V.sub(W.shoulder_r.p, W.hip_r.p)));
const fl = (W) => Math.round(L.V.angle(L.V.sub(W.wrist_r.p, W.shoulder_r.p), L.V.sub(W.pelvis.p, W.neck_c7.p)));
const W0 = L.fk(poses.k0, KB.contacts), W1 = L.fk(poses[`k${N}`], KB.contacts), set = H.setKin(ex);
set('Body line', 'setup', `Hips ≈${L0(W0)}° short of straight`); set('Body line', 'peak', `≈${L0(W1)}° short of straight, thighs ${46}° forward`);
set('Shoulder flexion', 'setup', `Arms ${fl(W0)}° from the trunk, straight`); set('Shoulder flexion', 'peak', `${fl(W1)}° (beside the head); elbows bend at most ${R.elMax}°`);
set('Straps', 'setup', `${RING ? 'Rings' : 'Handles'} on ${r1(R.Ls)} cm straps from anchors behind and above (${R.anchor.map(Math.round)})`); set('Straps', 'peak', `Strap length ${R.lens[0]}-${R.lens[1]} cm; at least ${R.clear.d} cm off the body`);
set('Anti-extension', 'setup', 'Braced'); set('Anti-extension', 'peak', 'Longest lever at the far point');
set('Tempo', 'setup', 'Set 0.8 s'); set('Tempo', 'peak', '2 s out, 0.4 s hold, 1.5 s back');
require('./families/b7-18').measureFit(ex, 'rootTravel', 3);
const fails = [];
if (rep.slide > 0.05) fails.push(`knees slide ${rep.slide}`);
if (rep.floor < -3.2) fails.push(`below the floor ${JSON.stringify(rep.floorAt)}`);
if (R.worst > 0.8) fails.push(`hands off the strap circle ${r1(R.worst)}`);
if (R.lens[1] - R.lens[0] > 1.5) fails.push(`straps change length ${R.lens}`);
if (R.clear.d < -0.5) fails.push(`strap through the body ${JSON.stringify(R.clear)}`);
if (R.elMax > 25) fails.push(`elbows bend ${R.elMax}`);
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify({ anchor: R.anchor, Ls: r1(R.Ls), worst: r1(R.worst), lens: R.lens, clear: R.clear, elMax: R.elMax, rep: { floor: rep.floor, at: rep.floorAt, slide: rep.slide }, H0: R.H0.map(Math.round), H1: R.H1.map(Math.round) })}`);
B.fail(ID, fails);
