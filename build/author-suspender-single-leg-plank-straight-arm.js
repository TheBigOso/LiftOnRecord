// Suspender Single Leg Plank (straight arm):
// high plank on straight arms, hands under the shoulders, the right foot in a suspension foot cradle
// (one strap from a pull-up bar; src/gear/g3-bars.js 'cradle') about 50 cm off the floor. From the set-up with the left
// foot resting beside the right, lift the left leg straight up a little above the body line and hold it there with the
// hips square and level, then lower it. Each key solves root x / y / pitch with straight arms on the hand targets and the
// right cradle on its strap sphere (gear-g3-bars ringPlank, sphere: right only). Authored with the right foot in the
// strap; the player mirrors it.
const L = require('./lib');
const { R, r1 } = L;
const H = require('./families/hips');
const X = require('./families/gear-g3-bars');
const K = require('./families/b7-18');
const F = require('./families/b7-17');
const ID = 'suspender-single-leg-plank-straight-arm', ENV = (k, d) => +(process.env[k] ?? d);

const meta = F.meta({
  id: ID, name: 'Suspender Single Leg Plank (straight arm)', url: '', refTitle: 'Suspender Single Leg Plank (straight arm)',
  aliases: ['Suspension single-leg high plank', 'TRX one-leg plank', 'Suspended plank with leg lift'], bodyPart: 'Waist (core)', secondary: ['Glutes', 'Shoulders'],
  equipment: ['Suspension trainer (foot cradle)', 'Pull-up bar (anchor)'], mechanics: 'Isometric (anti-extension and anti-rotation)', plane: 'Sagittal', side: 'right', laterality: 'Unilateral', cam: 'threeQuarter', difficulty: 'Advanced',
  muscles: { target: ['rectus_abdominis', 'obliques*'], synergist: ['glute_max_l', 'hamstrings_l', 'transverse_abdominis'], stabilizer: ['serratus*', 'ant_deltoid*', 'triceps*', 'pec*', 'glute_med_r', 'quads_r'] },
  notes: { rectus_abdominis: 'Stops the hips sagging (Behm 2010).', obliques: 'Stop the pelvis rotating toward the lifted leg.', glute_max_l: 'Lifts and holds the left leg.', hamstrings_l: 'Help hold the left leg up.', transverse_abdominis: 'Braces the trunk.', serratus: 'Holds the shoulder blades on the ribs.', ant_deltoid: 'Holds the arms in support.', triceps: 'Keep the elbows straight.', pec: 'Steadies the shoulders.', glute_med_r: 'Keeps the pelvis level over the strap leg.', quads_r: 'Keep the strap leg straight.' },
  breathing: ['Breathe out to brace as the leg lifts, then breathe steadily through the hold.', 'Hold 4 s or longer'],
  rx: { sets: '3', reps: '15-30 s hold per leg', tempo: 'hold', progression: 'Longer hold, then add a push-up' },
  phases: [
    { id: 'setup', label: 'High plank', end: 0.8, cue: 'Right foot in the cradle, left foot beside it, hands under the shoulders, body straight.', w: 0.5 },
    { id: 'lift', label: 'Lift the leg', end: 1.8, breath: 'exhale', cue: 'Lift the straight left leg a little above the body line.', w: 0.85 },
    { id: 'hold', label: 'Hold', end: 5.8, cue: 'Hips square and level; push the floor away; breathe.', w: 0.9 },
    { id: 'lower', label: 'Lower the leg', end: 6.6, breath: 'inhale', cue: 'Lower the left leg back beside the right.', w: 0.6 },
    { id: 'reset', label: 'Plank', end: 7.2, cue: 'Reset; repeat, then switch legs.', w: 0.5 },
  ],
  mistakes: [['Hips rotating open', 'Keep both hip bones facing the floor.'], ['Lifting the leg too high', 'Just above the body line; do not arch the back.'], ['Hips sagging', 'Brace the abs and squeeze the glutes.'], ['Shoulders behind the hands', 'Keep the shoulders over the wrists.']],
  kin: [['Lifted leg', 'Left leg straight, a little above the body line (standard technique)', []], ['Body line', 'Head, hips and strap foot in one line (standard technique)', []], ['Straps', 'One strap; the cradle stays on its strap arc (geometry)', []]],
  sources: ['behm2010', 'escamilla2006'],
  safety: { cautions: ['Check the anchor and the strap before each set.', 'Lower-back pain: lower the leg and shorten the hold (clinical opinion).'], modify: ['Both feet in the cradles.'], regressions: ['Suspension plank with both feet.', 'Floor high plank with a leg lift.'], progressions: ['Longer holds.', 'Add a push-up.'] },
  checks: { plantedContacts: ['arm_r', 'arm_l'], stillJoints: [] },
});
const RP = X.ringPlank({ hc: ENV('HC', 50), d: ENV('D', 24), armFlex: ENV('AF', 6) });
const LIFT = ENV('LIFT', -14);
const key = (f, guess, settle = 0) => RP.solveKey({ legs: { r: { hip: 0 }, l: { hip: r1(LIFT * f), knee: 2 } }, offX: settle, sphere: ['r'], guess, sc: { protract: r1(6 + 6 * f), elevate: 0 } });
const k0 = key(0, RP.plank), kh = key(0.5, k0), k1 = key(1, kh), km = key(0.85, k1, 1.5);
const poses = { k0, kh, k1, km }, costs = {};
for (const [k, p] of Object.entries(poses)) { costs[k] = +(p.__cost || 0).toFixed(3); delete p.__cost; p.ik = { arm_r: { target: RP.WR.slice(), weight: 1 }, arm_l: { target: RP.WL.slice(), weight: 1 } }; }
K.wrapAll(poses);
const keyframes = K.kfAt(meta, [['setup', 0, 'k0'], ['setup', 1, 'k0'], ['lift', 0.5, 'kh'], ['lift', 1, 'k1'], ['hold', 0.4, 'km'], ['hold', 0.75, 'k1'], ['hold', 1, 'k1'], ['lower', 0.5, 'kh'], ['lower', 1, 'k0']]);
const ex = H.module_(meta, RP.contacts, poses, keyframes);
const bar = require('./families/equip').pullupBar({ x: RP.anchors.r[0], height: RP.anchors.r[1], width: 120 });
ex.props = [bar.prop, RP.cradles()[0]];
const tl = R.buildTimeline(ex), Ws = [];
for (let i = 0; i <= 160; i++) Ws.push(R.evalPose(L.rig, tl.pose((i / 160) * ex.timeline.duration), RP.contacts));
const cl = X.cradleLoop(Ws, { r: RP.anchors.r, l: RP.anchors.r }, RP.Ls);
let lenR = [1e9, -1e9]; for (const W of Ws) { const l = L.V.len(L.V.sub(X.cradlePoint(W, 'r'), RP.anchors.r)); lenR = [Math.min(lenR[0], l), Math.max(lenR[1], l)]; }
const rep = H.loopReport(ex, { planted: ['arm_r', 'arm_l'] });
const W0 = L.fk(k0, RP.contacts), W1 = L.fk(k1, RP.contacts);
const lift = (W) => r1(H.bottomOf(W, 'foot_l') - H.bottomOf(W, 'foot_r'));
const line = (W) => Math.round(L.V.angle(L.V.sub(W.neck_c7.p, W.pelvis.p), L.V.sub(W.pelvis.p, W.ankle_r.p)));
const set = H.setKin(ex);
set('Lifted leg', 'setup', `Left foot beside the right (${lift(W0)} cm)`); set('Lifted leg', 'peak', `Left hip ${LIFT}°, foot ${lift(W1)} cm above the strap foot`);
set('Body line', 'setup', `Neck-hip-ankle within ${line(W0)}° of straight`); set('Body line', 'peak', `Within ${line(W1)}° of straight in the hold`);
set('Straps', 'setup', `One strap, ${r1(RP.Ls)} cm from an anchor ${RP.anchors.r[1]} cm up; cradle ${r1(X.cradlePoint(W0, 'r')[1])} cm off the floor`); set('Straps', 'peak', `Strap at least ${cl.clear.d} cm off the body`);
K.measureFit(ex, 'rootTravel', 2);
const fails = [];
if (lenR[1] - lenR[0] > 1.5) fails.push(`strap changes length ${lenR}`);
if (cl.clear.d < 0) fails.push(`strap through the body ${JSON.stringify(cl.clear)}`);
if (rep.slide > 0.05) fails.push(`hands slide ${rep.slide}`);
if (rep.floor < -0.5) fails.push(`floor ${rep.floor}`);
if (lift(W1) < 8) fails.push(`left leg barely lifts ${lift(W1)}`);
if (Math.max(...Object.values(costs)) > 0.5) fails.push(`keys not solved ${JSON.stringify(costs)}`);
console.log(`${ID}: wrote ${L.write(ex)}\n  ${JSON.stringify({ costs, lenR: lenR.map(r1), clear: cl.clear, lift: [lift(W0), lift(W1)], line: [line(W0), line(W1)], rep: { floor: rep.floor, slide: rep.slide } })}`);
K.report(ID, fails);
