// Band Two Legs Calf Raise - (Band under both legs) VERSION 2.
// Standing on the middle of a band with both feet, hip
// width, toes forward, knees straight but soft; a band end in each hand, arms hanging straight at the sides (each strand
// runs from under the ball of its own foot up to the hand). Both heels rise together onto the balls of the feet (about
// 1 s), pause, and lower slowly until the heels are back on the floor. Each foot pivots about a fixed point under its
// ball (b4-calvesglutes ballPivot, as author-barbell-standing-leg-calf-raise.js); the root keeps the centre of mass over
// mid-foot moving onto the balls of the feet at the top. Arms solved to hang beside the thighs. Bilateral.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const CG = require('./families/b4-calvesglutes');
const F = require('./families/b3-shoulders');
const B5 = require('./families/b5-bandpush');
const G = require('./families/b6-10');
const B8 = require('./families/b8-36');
const ID = 'band-two-legs-calf-raise-band-under-both-legs-version-2';
const meta = B8.meta({
  id: ID, name: 'Band Two Legs Calf Raise - (Band under both legs) VERSION 2', url: '',
  aliases: ['Band standing calf raise', 'Resistance band calf raise', 'Banded double-leg calf raise'],
  bodyPart: 'Calves', secondary: [], equipment: ['Resistance band'], difficulty: 'Beginner',
  mechanics: 'Isolation (ankle plantarflexion)', plane: 'Sagittal', laterality: 'Bilateral, symmetric',
  muscles: { target: ['calves*'], synergist: [], stabilizer: ['quads*', 'glute_med*', 'core', 'forearm_flexors*', 'upper_traps*'] },
  notes: { calves: 'Gastrocnemius and soleus raise the heels against the band; with the knees straight the gastrocnemius works fully (Kinoshita 2023).', quads: 'Keep the knees straight but soft.', glute_med: 'Keeps the pelvis level.', core: 'Holds the body tall over the balls of the feet.', forearm_flexors: 'Hold the band ends.', upper_traps: 'Hold the shoulders as the band pulls the hands down.' },
  breathing: ['Breathe out as you rise, in as you lower.', 'About 1 s up, short pause, about 1.8 s down'],
  rx: ['3', '15-20', '1 s up, 1 s pause, 2 s down', '2-3 times a week', 'Heavier band, then single-leg calf raises'],
  phases: [['setup', 'Stand on the band', 0, 0.8, 'natural', 0.3, 'Stand on the middle of the band, feet hip width, a band end in each hand, arms at the sides.'],
    ['rise', 'Rise', 0.8, 1.8, 'exhale', 1, 'Push through the balls of the feet and rise as high as you can.'],
    ['top', 'Top', 1.8, 2.6, 'hold', 1, 'Pause high on the balls of the feet, ankles straight, not rolling out.'],
    ['lower', 'Lower', 2.6, 4.4, 'inhale', 0.6, 'Lower the heels slowly back to the floor.'],
    ['reset', 'Reset', 4.4, 5.0, 'natural', 0.3, 'Heels down, band still taut.']],
  mistakes: [['Bouncing', 'Pause at the top and lower slowly.'], ['Rolling onto the outer edges of the feet', 'Push through the big toe.'], ['Bending the knees', 'Keep the knees straight but soft.'], ['Short range', 'Rise all the way and lower the heels fully.']],
  kin: [['Ankle plantarflexion', 'From flat to about 30 degrees heel-up (common coaching)'], ['Heel height', 'About 8-10 cm (common coaching)'], ['Knee', 'Straight but soft; standing calf raises grew the calves more than seated ones (Kinoshita 2023)', ['kinoshita2023']], ['Band', 'Under the balls of both feet; tension is highest at the top (Andersen 2010)', ['andersen2010']], ['Tempo', 'About 1 s up and 2 s down (clinical opinion)']],
  sources: ['kinoshita2023', 'andersen2010'],
  safety: { cautions: ['Keep the band flat under the balls of the feet so it cannot slip out.'], modify: ['Hold a wall or chair for balance (keep the band under the feet).'], regressions: ['Calf raise without the band.'], progressions: ['Heavier band.', 'Single-leg band calf raise.'] },
  camera: 'side', planted: [], measure: 'rootTravel',
});

const TOE = 5, HALF = 10, PITCH_TOP = 30;
const st = L.POSES.standing({ stance: HALF, toeOut: TOE }).pose;
const contacts = [H.legC('r', { rot: H.footQ(0, -TOE) }), H.legC('l', { rot: H.footQ(0, TOE) })];
const ball = { r: CG.ballPivot([0, L.ANKLE_H, HALF], -TOE), l: CG.ballPivot([0, L.ANKLE_H, -HALF], TOE) };
const comX = (W) => W.pelvis.p[0] * 0.55 + W.spine_t12.p[0] * 0.25 + W.neck_c7.p[0] * 0.2;
let g = { plane: 10, elev: 8, axial: 0, flex: 6, pron: 80 };
function poseAt(pitch) {
  const f = pitch / PITCH_TOP, tr = ball.r.ankleFor(pitch), tl = ball.l.ankleFor(pitch), footMid = V.add(tr, [5, 0, 0]);
  const wantX = footMid[0] + (ball.r.B[0] - 2 - footMid[0]) * f;
  const p = clone(st); delete p.ik;
  p.root.pos = [tr[0], 90, 0]; p.root.rot = { pitch: 0 };
  Object.assign(p.ch, { spine_l5: { rot: 0, flex: 1, latFlex: 0 }, spine_t12: { rot: 0, flex: 0, latFlex: 0 }, spine_t6: { rot: 0, flex: 0, latFlex: 0 }, neck_c7: { rot: 0, flex: 1 }, head_c1: { rot: 0, flex: 2 } });
  p.ch.sc_r = { protract: 0, elevate: 2 }; p.ch.sc_l = clone(p.ch.sc_r);
  let q = p;
  for (let it = 0; it < 4; it++) {
    q = clone(p); q.ik = { leg_r: { target: tr, weight: 1, handRot: ball.r.rotFor(pitch) }, leg_l: { target: tl, weight: 1, handRot: ball.l.rotFor(pitch) } };
    let a = 70, b = 110;
    for (let i = 0; i < 40; i++) { const y = (a + b) / 2; q.root.pos[1] = y; if (H.kneeOf(L.fk(q, contacts), 'r') > 4) a = y; else b = y; }
    q.root.pos[1] = +((a + b) / 2).toFixed(2);
    q = H.fitLeg(q, 'r', contacts[0], tr, { handRot: q.ik.leg_r.handRot, rot: -TOE });
    q = H.fitLeg(q, 'l', contacts[1], tl, { handRot: q.ik.leg_l.handRot, rot: -TOE });
    p.root.pos[0] = +(p.root.pos[0] + (wantX - comX(L.fk(q, contacts)))).toFixed(2);
  }
  const W = L.fk(q, contacts), S = W.shoulder_r.p;
  const wrist = V.add(S, [3, -L.reach(8), 9]);
  q = F.solveArm(q, { wrist, elbow: F.elbowFor(S, wrist, [-0.3, 0, 1]), wElbow: 0.3, palm: [0, 0, -1], wPalm: 2, guess: g });
  g = F.armGuess(q); F.mirrorArm(q);
  return q;
}
const N = 10, poses = {};
for (let i = 0; i <= N; i++) poses[`p${i}`] = poseAt(r1(PITCH_TOP * i / N));
poses.top2 = poseAt(PITCH_TOP + 0.6);
const keyframes = CG.raiseKeys(N, { hold: 2.2 });
CG.wrapAll(poses);
const ex = H.module_(meta, contacts, poses, keyframes);
ex.props = B5.bandProps({ anchorJoint: 'toe_r', color: B5.COLOR.heavy });
const rep = G.bandCheck(ID, ex, { planted: [], minLine: 0.3, skip: /^(hand|thumb|forearm|foot|toe)_/ });
let ballDrift = 0;
const Wb0 = L.fk(poses.p0, contacts), Wt = L.fk(poses[`p${N}`], contacts);
const R = L.R, tl = R.buildTimeline(ex);
for (let i = 0; i <= 200; i++) { const W = R.evalPose(L.rig, tl.pose(ex.timeline.duration * i / 200), ex.contacts); ballDrift = Math.max(ballDrift, ball.r.drift(W, 'r'), ball.l.drift(W, 'l')); }
const heel = r1(ball.r.heelY(Wt, 'r') - ball.r.heelY(Wb0, 'r'));
const set = H.setKin(ex), d = (v) => `≈${Math.round(v)}°`;
set('Ankle plantarflexion', 'setup', `${d(-H.dorsiOf(Wb0, 'r'))} (feet flat)`); set('Ankle plantarflexion', 'peak', `${d(-H.dorsiOf(Wt, 'r'))} (feet ${PITCH_TOP}° heel-up)`);
set('Heel height', 'setup', '0 cm'); set('Heel height', 'peak', `≈${heel} cm`);
set('Knee', 'setup', `${d(H.kneeOf(Wb0, 'r'))} (straight but soft)`); set('Knee', 'peak', d(H.kneeOf(Wt, 'r')));
set('Band', 'setup', `Under the balls of both feet, ends in the hands at the sides; strands ${rep.strand ? rep.strand[0] : ''} cm`); set('Band', 'peak', `Strands ${rep.strand ? rep.strand[1] : ''} cm at the top`);
set('Tempo', 'setup', 'Stand 0.8 s'); set('Tempo', 'peak', '1.0 s up, 0.8 s pause, 1.8 s down, 0.6 s reset');
const travel = V.len(V.sub(Wt.pelvis.p, Wb0.pelvis.p));
ex.checks.measure = { name: 'rootTravel', min: Math.floor(travel - 2), max: Math.ceil(travel + 2) };
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ballDrift ${ballDrift.toFixed(3)} heel ${heel} travel ${r1(travel)}\n  ${JSON.stringify(rep)}`);
if (ballDrift > 0.05) { console.error('FAIL: ball of the foot slides'); process.exitCode = 1; }
