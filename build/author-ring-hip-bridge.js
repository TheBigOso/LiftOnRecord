// Ring Hip Bridge: lying on the
// back under a pull-up bar, the heels resting in suspension foot cradles (one strap per foot, src/gear/g3-bars.js
// 'cradle') about 40 cm off the mat, knees bent about 90 degrees, arms beside the hips. Press the heels down into the
// straps and lift the hips until knees, hips and shoulders line up, squeeze, lower. The straps hang straight down and the
// cradles stay put: each key solves the FK legs (hip, knee, ankle) so the cradle point stays at its start point while
// the trunk rolls up (b6-14 makeBridge trunk solve). Hands planted (arm contacts). Bilateral.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const X = require('./families/b6-14');
const EQ = require('./families/equip');
const GB = require('./families/gear-g3-bars');
const F = require('./families/b7-17');

const meta = F.meta({
  id: 'ring-hip-bridge', name: 'Ring Hip Bridge', url: '', refTitle: 'Ring Hip Bridge',
  aliases: ['Suspended hip bridge', 'Feet-in-straps glute bridge', 'Suspension trainer hip press'], bodyPart: 'Hips (glutes, hamstrings)', secondary: ['Core'], equipment: ['Suspension straps with foot cradles', 'Pull-up bar (anchor)', 'Exercise mat'],
  mechanics: 'Isolation (hip extension)', plane: 'Sagittal', side: 'bilateral', cam: 'side', difficulty: 'Intermediate',
  muscles: { target: ['glute_max*', 'hamstrings*'], synergist: ['adductors*'], stabilizer: ['glute_med*', 'core', 'obliques*', 'spinal_extensors*', 'quads*'] },
  notes: { glute_max: 'Drives the hips up (Lehecka 2017).', hamstrings: 'Press the heels down into the straps and help extend the hips.', adductors: 'Help hip extension and keep the knees in line.', glute_med: 'Keeps the knees from drifting and the straps from swinging (Boren 2011).', core: 'Holds the trunk steady on the unstable straps.', obliques: 'Resist side-to-side sway.', spinal_extensors: 'Hold the spine long at the top.', quads: 'Steady the knees.' },
  breathing: ['Breathe out as the hips lift, breathe in as you lower.', 'About 1.4 s up, 1 s squeeze, 2 s down'],
  rx: { sets: '2-4', reps: '8-15', tempo: '1-1-2-0', progression: 'Straighter knees; single leg' },
  phases: [
    { id: 'setup', label: 'Heels in the straps', end: 0.8, cue: 'Lie under the anchor, heels in the foot cradles, knees bent about 90 degrees, arms beside you.', w: 0.12 },
    { id: 'lift', label: 'Lift the hips', end: 2.2, breath: 'exhale', cue: 'Press the heels down into the straps and lift until knees, hips and shoulders line up.', w: 0.9 },
    { id: 'hold', label: 'Squeeze', end: 3.2, cue: 'Squeeze the glutes; keep the straps still.', w: 1 },
    { id: 'lower', label: 'Lower slowly', end: 5.2, breath: 'inhale', cue: 'Lower the hips slowly to the mat.', w: 0.3 },
    { id: 'reset', label: 'Touch down', end: 5.8, cue: 'Touch down and repeat.', w: 0.12 },
  ],
  mistakes: [['Straps swinging', 'Press straight down; move slowly.'], ['Arching the low back at the top', 'Ribs down; stop when the body is in line.'], ['Knees falling in or out', 'Keep the knees over the feet.'], ['Lifting with the arms', 'Arms rest lightly; drive with the hips.']],
  kin: [['Hip flexion', 'Hips extended in line with the thighs at the top (Lehecka 2017)', ['lehecka2017']], ['Knee flexion', 'About 90 degrees: glute emphasis; straighter knees shift work to the hamstrings (clinical opinion)', []], ['Hip height', 'Hips rise until shoulders, hips and knees line up', []], ['Straps', 'Straps hang straight down; the cradles stay still (geometry)', []], ['Tempo', 'About 1.5 s up, 1 s squeeze, 2 s down (clinical opinion)', []]],
  safety: { cautions: ['Check the anchor and the straps before each set.', 'Lower to the mat before taking the feet out of the cradles.'], modify: ['Lower the cradles.'], regressions: ['Glute bridge on the floor.'], progressions: ['Single-leg ring hip bridge.', 'Pause 2 s at the top.'] },
  props: [{ id: 'mat', kind: 'mat', center: [-5, 0, 0], size: [190, 0.6, 62] }],
  checks: { stillJoints: ['wrist_r', 'wrist_l'], plantedContacts: ['arm_r', 'arm_l'] },
});

const Bq = X.makeBridge({ kneeTop: 90 });
const contacts = [H.handC('r', [0, 0.5, 1]), H.handC('l', [0, 0.5, -1])];
const ARM_GUESS = (s) => [{ [`shoulder_${s}`]: { plane: 30, elev: 15, axial: 0 }, [`elbow_${s}`]: { flex: 10 }, [`wrist_${s}`]: { pron: 80, flex: 0, dev: 0 } }, { [`shoulder_${s}`]: { plane: -20, elev: 20, axial: 60 }, [`elbow_${s}`]: { flex: 10 }, [`wrist_${s}`]: { pron: 0, flex: 0, dev: 0 } }];
const CY = 40, ANK = -10, BAR_Y = 215;
const cradle = (W, s) => GB.cradlePoint(W, s);
const legPaths = ['ch.hip_r.flex', 'ch.knee_r.flex', 'ch.ankle_r.dorsi'];
const mirrorLeg = (p) => { p.ch.hip_l = clone(p.ch.hip_r); p.ch.knee_l = clone(p.ch.knee_r); p.ch.ankle_l = clone(p.ch.ankle_r); return p; };
const legLim = (W, q) => [Math.max(0, q.ch.knee_r.flex - 145) * 5, Math.min(0, q.ch.knee_r.flex) * 5, Math.max(0, q.ch.ankle_r.dorsi - 30) * 5, Math.min(0, q.ch.ankle_r.dorsi + 60) * 5, (q.ch.ankle_r.dorsi - ANK) * 0.05];
// lying: cradle CY above the floor with the knee bent 90
function lieLegs() {
  const p = Bq.trunk(0, Bq.l5At(0)); delete p.ik;
  p.ch.hip_r = { flex: 60, abd: 0, rot: 0 }; p.ch.knee_r = { flex: 90 }; p.ch.ankle_r = { dorsi: ANK };
  const s = L.solvePose(p, legPaths, [(W) => [(cradle(W, 'r')[1] - CY) * 3], (W, q) => [(q.ch.knee_r.flex - 90) * 0.5], legLim], { iters: 400 });
  return mirrorLeg(s.pose);
}
const P0 = lieLegs(), W0 = L.fk(P0), C0 = cradle(W0, 'r').map((v) => +v.toFixed(2));
function legsTo(p) {
  const s = L.solvePose(p, legPaths, [(W) => V.sub(cradle(W, 'r'), C0).map((v) => v * 3), legLim], { iters: 400 });
  return { pose: mirrorLeg(s.pose), cost: s.cost };
}
function bodyAt(dP, f) {
  const p = Bq.trunk(dP, Bq.l5At(f)); delete p.ik;
  p.ch.hip_r = clone(P0.ch.hip_r); p.ch.knee_r = clone(P0.ch.knee_r); p.ch.ankle_r = clone(P0.ch.ankle_r);
  return legsTo(p);
}
let lo = 5, hi = 80; for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2, W = L.fk(bodyAt(m, 1).pose); if (Bq.sagBelow(W) > 0) lo = m; else hi = m; }
const DP = r1((lo + hi) / 2);
let worst = 0;
function at(f) {
  const b = bodyAt(DP * f, Math.min(1, f)); worst = Math.max(worst, b.cost);
  let p = b.pose; p.ch.sc_r = { protract: 0, elevate: 0 }; p.ch.sc_l = { protract: 0, elevate: 0 };
  p.ik = {};
  for (const s of ['r', 'l']) { p = H.fitArm(p, s, contacts.find((c) => c.id === `arm_${s}`), Bq.HAND[s], ARM_GUESS(s)); delete p.__cost; }
  p.ik = { arm_r: { target: Bq.HAND.r.slice(), weight: 1 }, arm_l: { target: Bq.HAND.l.slice(), weight: 1 } };
  return p;
}
const poses = { lie: at(0), u25: at(0.25), u50: at(0.5), u75: at(0.75), top: at(1), squeeze: at(1.03), touch: at(0.03) };
const keyframes = [['lie', 0], ['lie', 0.8], ['u25', 1.15], ['u50', 1.5], ['u75', 1.85], ['top', 2.2], ['squeeze', 2.7], ['top', 3.2], ['u75', 3.7], ['u50', 4.2], ['u25', 4.7], ['touch', 5.2], ['lie', 5.5], ['lie', 5.8]].map(([pose, t]) => ({ t, pose }));
X.wrapPoses(poses);
const ex = H.module_(meta, contacts, poses, keyframes);
const anchors = { r: [C0[0], BAR_Y, C0[2]], l: [C0[0], BAR_Y, -C0[2]] };
const PB = EQ.pullupBar({ x: C0[0], height: BAR_Y + 1.6, width: 120 });
ex.props = ex.props.concat([PB.prop, ...GB.cradleProps(anchors)]);
const tl = L.R.buildTimeline(ex), Ws = []; for (let i = 0; i <= 200; i++) Ws.push(L.R.evalPose(L.rig, tl.pose((i / 200) * ex.timeline.duration), contacts));
const cl = GB.cradleLoop(Ws, anchors, BAR_Y - C0[1]);
const rep = H.loopReport(ex, { planted: ['arm_r', 'arm_l'] });
const Wl = L.fk(poses.lie, contacts), Wt = L.fk(poses.top, contacts);
const set = H.setKin(ex);
set('Hip flexion', 'setup', `≈${Math.round(poses.lie.ch.hip_r.flex)}° (lying)`); set('Hip flexion', 'peak', `≈${Math.round(poses.top.ch.hip_r.flex)}° (line ${Math.round(Bq.lineAt(Wt))}°)`);
set('Knee flexion', 'setup', `≈${Math.round(H.kneeOf(Wl, 'r'))}°, heels ${CY} cm up in the cradles`); set('Knee flexion', 'peak', `≈${Math.round(H.kneeOf(Wt, 'r'))}° at the top`);
set('Hip height', 'setup', `Hip joint ${r1(Wl.hip_r.p[1])} cm above the floor`); set('Hip height', 'peak', `${r1(Wt.hip_r.p[1])} cm (+${r1(Wt.hip_r.p[1] - Wl.hip_r.p[1])} cm)`);
set('Straps', 'setup', `One strap per foot, ${r1(BAR_Y - C0[1])} cm, hanging straight down`); set('Straps', 'peak', `Cradles move at most ${cl.err} cm; straps clear the legs by ${cl.clear.d} cm`);
set('Tempo', 'setup', 'Lying 0.8 s'); set('Tempo', 'peak', '1.4 s up, 1.0 s squeeze, 2.0 s down, 0.6 s reset');
const pk = F.fit(ex, 'hipFlexion');
console.log(`Ring Hip Bridge: roll ${DP} C0 ${C0} wrote ${L.write(ex)}\n  ${JSON.stringify(rep)} legCost ${worst.toFixed(3)} cradle ${JSON.stringify(cl)} peak ${pk.toFixed(1)}`);
X.finishChecks(ex, 'ring-hip-bridge', rep);
F.fail('ring-hip-bridge', [...(cl.err > 1 ? [`cradles move ${cl.err} cm`] : []), ...(cl.clear.d < 0 ? ['strap through the body'] : [])]);
