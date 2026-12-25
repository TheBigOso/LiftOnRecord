// Suspended Reverse Crunch: feet
// in suspension foot cradles (one strap per foot from a pull-up bar; src/gear/g3-bars.js 'cradle'), hands planted under
// the shoulders in a high plank with the feet about 50 cm off the floor. Curl the pelvis under and draw both knees in
// toward the chest, the feet riding forward in the straps and the hips rising a little; pause, then push the legs back
// out to the plank. Each key solves root x / y / pitch with straight arms on the hand targets and both cradles on their
// strap spheres (gear-g3-bars ringPlank, as author-suspender-push-up-with-knee-tuck.js). Bilateral.
const L = require('./lib');
const { R, r1 } = L;
const H = require('./families/hips');
const X = require('./families/gear-g3-bars');
const K = require('./families/b7-18');
const F = require('./families/b7-17');
const ID = 'suspended-reverse-crunch', ENV = (k, d) => +(process.env[k] ?? d);

const meta = F.meta({
  id: ID, name: 'Suspended Reverse Crunch', url: '', refTitle: 'Suspended Reverse Crunch',
  aliases: ['Suspension knee tuck', 'TRX reverse crunch', 'Suspended knee tuck from plank'], bodyPart: 'Waist (abs)', secondary: ['Hip flexors', 'Shoulders', 'Chest'],
  equipment: ['Suspension trainer (foot cradles)', 'Pull-up bar (anchor)'], mechanics: 'Compound (hip and trunk flexion)', plane: 'Sagittal', side: 'bilateral', cam: 'side', difficulty: 'Intermediate',
  muscles: { target: ['rectus_abdominis'], synergist: ['hip_flexors*', 'obliques*'], stabilizer: ['serratus*', 'ant_deltoid*', 'pec*', 'triceps*', 'quads*'] },
  notes: { rectus_abdominis: 'Curls the pelvis under as the knees come in (Escamilla 2006).', hip_flexors: 'Draw the knees toward the chest.', obliques: 'Help curl the trunk and keep it square.', serratus: 'Holds the shoulder blades on the ribs in the plank.', ant_deltoid: 'Holds the arms in support.', pec: 'Steadies the shoulders.', triceps: 'Keep the elbows straight.', quads: 'Keep the legs long between reps.' },
  breathing: ['Breathe out as the knees come in, breathe in as the legs go back.', 'About 1.2 s in, short pause, 1.5 s out'],
  rx: { sets: '3', reps: '10-15', tempo: '1-1-2-0', progression: 'Pike instead of tuck' },
  phases: [
    { id: 'setup', label: 'High plank', end: 0.6, cue: 'Feet in the cradles, hands under the shoulders, body straight.', w: 0.35 },
    { id: 'tuck', label: 'Knees in', end: 1.8, breath: 'exhale', cue: 'Curl the pelvis under and draw both knees in toward the chest.', w: 1 },
    { id: 'hold', label: 'Pause', end: 2.2, breath: 'hold', cue: 'Knees under the chest, shoulders over the hands.', w: 0.95 },
    { id: 'extend', label: 'Legs back', end: 3.7, breath: 'inhale', cue: 'Push the feet back out to a straight plank without letting the hips sag.', w: 0.5 },
    { id: 'reset', label: 'Plank', end: 4.2, cue: 'Brace; repeat.', w: 0.35 },
  ],
  mistakes: [['Hips sagging on the way back', 'Stop the legs in a straight plank, abs tight.'], ['Shoulders drifting behind the hands', 'Keep them over the wrists.'], ['Swinging the feet', 'Move slowly so the straps stay still.'], ['Only bending the knees', 'Curl the pelvis under as well.']],
  kin: [['Knee tuck', 'Hips and knees bend to about 90-100 degrees, knees under the chest (standard technique)', []], ['Straps', 'Feet swing forward on the strap arcs (geometry)', []], ['Tempo', 'About 1 s in, 2 s out (clinical opinion)', []]],
  sources: ['escamilla2006'],
  safety: { cautions: ['Check the anchor and the straps before each set.', 'Lower-back pain as the legs extend: shorten the range (clinical opinion).'], modify: ['Forearms on the floor.'], regressions: ['Plank hold with the feet in the straps.'], progressions: ['Suspended pike.', 'Add a push-up between tucks.'] },
  checks: { plantedContacts: ['arm_r', 'arm_l'], stillJoints: [] },
});
const RP = X.ringPlank({ hc: ENV('HC', 50), d: ENV('D', 24), armFlex: ENV('AF', 10) });
const HIP = ENV('HIP', 98), KNEE = ENV('KNEE', 110);
const TF = [0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.88, 1], poses = {}, costs = {};
let prev = RP.plank;
TF.forEach((f, i) => { const q = i === 0 ? RP.plank : RP.solveKey({ legs: { r: { hip: HIP * f, knee: KNEE * f }, l: { hip: HIP * f, knee: KNEE * f } }, offX: 3 * f, guess: prev, sc: { protract: r1(6 + 8 * f), elevate: 0 }, neck: -6 * f }); q.ch.spine_l5 = { rot: 0, flex: r1(10 * f), latFlex: 0 }; poses[`p${i}`] = q; prev = q; });
// the spine curl was added after the solve: re-solve with it in place
TF.forEach((f, i) => { if (!i) return; const q = RP.solveKey({ legs: { r: { hip: HIP * f, knee: KNEE * f }, l: { hip: HIP * f, knee: KNEE * f } }, offX: 3 * f, guess: poses[`p${i}`], sc: { protract: r1(6 + 8 * f), elevate: 0 }, neck: -6 * f }); poses[`p${i}`] = q; });
for (const [k, p] of Object.entries(poses)) { costs[k] = +(p.__cost || 0).toFixed(3); delete p.__cost; }
for (const p of Object.values(poses)) p.ik = { arm_r: { target: RP.WR.slice(), weight: 1 }, arm_l: { target: RP.WL.slice(), weight: 1 } };
K.wrapAll(poses);
const kf = K.downUp(meta, TF, ['tuck', 'hold', 'extend']);
const ex = H.module_(meta, RP.contacts, poses, kf.keyframes);
const bar = require('./families/equip').pullupBar({ x: RP.anchors.r[0], height: RP.anchors.r[1], width: 120 });
ex.props = [bar.prop, ...RP.cradles()];
const tl = R.buildTimeline(ex), Ws = [];
for (let i = 0; i <= 160; i++) Ws.push(R.evalPose(L.rig, tl.pose((i / 160) * kf.D), RP.contacts));
const cl = X.cradleLoop(Ws, RP.anchors, RP.Ls), rep = H.loopReport(ex, { planted: ['arm_r', 'arm_l'] });
const N = TF.length - 1, W0 = L.fk(poses.p0, RP.contacts), Wt = L.fk(poses[`p${N}`], RP.contacts);
const set = H.setKin(ex);
set('Knee tuck', 'setup', 'Legs straight in the plank'); set('Knee tuck', 'peak', `Hips ${HIP}°, knees ${KNEE}°, pelvis ${r1(Wt.pelvis.p[1] - W0.pelvis.p[1])} cm higher`);
set('Straps', 'setup', `One strap per foot, ${r1(RP.Ls)} cm from anchors ${RP.anchors.r[1]} cm up; cradles ${r1(X.cradlePoint(W0, 'r')[1])} cm off the floor`); set('Straps', 'peak', `Feet swing ${r1(X.cradlePoint(Wt, 'r')[0] - X.cradlePoint(W0, 'r')[0])} cm forward; straps at least ${cl.clear.d} cm off the body`);
set('Tempo', 'setup', `Plank ${kf.t0} s`); set('Tempo', 'peak', `${r1(kf.t1 - kf.t0)} s in, ${r1(kf.t2 - kf.t1)} s pause, ${r1(kf.t3 - kf.t2)} s out`);
K.measureFit(ex, 'hipFlexion', 6);
const fails = [];
if (cl.len[1] - cl.len[0] > 1.5) fails.push(`foot straps change length ${r1(cl.len[1] - cl.len[0])}`);
if (cl.clear.d < 0) fails.push(`foot strap through the body ${JSON.stringify(cl.clear)}`);
if (rep.slide > 0.05) fails.push(`hands slide ${rep.slide}`);
if (rep.floor < -0.5) fails.push(`floor ${rep.floor}`);
if (Math.max(...Object.values(costs)) > 0.5) fails.push(`keys not solved ${JSON.stringify(costs)}`);
console.log(`${ID}: wrote ${L.write(ex)}\n  ${JSON.stringify({ costs, cl, rep: { floor: rep.floor, slide: rep.slide } })}`);
K.report(ID, fails);
