// Dumbbell Incline One Arm Fly:
// lying on an adjustable bench with the back pad at 30 degrees, glutes in the crease, upper back and head on the pad, feet
// planted a little wide (leg contacts). One dumbbell in the right hand, neutral grip; the arm opens in a wide arc with the
// elbow held at a soft fixed bend (about 22 degrees of flexion, Solstad 2020) until the upper arm is about level with the
// pad, then sweeps back over the upper chest. The left hand rests on the stomach (constant channels). Authored right.
// Same build as the flat single-arm fly (families b3-chest.js flyPath, b4-benchpress.js restHand) on the 30-degree bench.
const L = require('./lib');
const { V, r1 } = L;
const C = require('./families/b3-chest');
const H = require('./families/hips');
const P = require('./families/b4-benchpress');
const { derive, GV } = require('./families/b8-18');
const meta = derive('single-arm-dumbbell-fly', {
  id: 'dumbbell-incline-one-arm-fly', name: 'Dumbbell Incline One Arm Fly', url: GV(21341, 'dumbbell-incline-one-arm-fly'),
  aliases: ['Incline single-arm dumbbell fly', 'One-arm incline flye', 'Unilateral incline dumbbell fly'],
  ex: { equipment: ['Dumbbell', 'Adjustable bench (30 degrees)'] },
  cues: {
    setup: 'Set the bench to about 30 degrees and lie back, glutes in the crease, feet planted wide; hold one dumbbell over the upper chest, palm facing in, elbow softly bent; rest the other hand on your stomach.',
    bottom: 'Stop with the upper arm about level with the pad, palm to the ceiling, chest stretched.',
  },
  mistakes: [['Trunk rolling toward the dumbbell', 'Brace, plant both feet wide and keep both shoulder blades on the pad.'], ['Turning it into a press', 'Keep the same soft elbow bend all the way down and up.'], ['Lowering too far', 'Stop with the upper arm about level with the pad.'], ['Bench set too steep', 'About 30 degrees keeps the work on the upper chest rather than the front shoulder.'], ['Rushing the stretch', 'Lower slowly and pause briefly at the bottom.']],
  kin: { 'Upper arm depth': ['Upper arm depth', 'Upper arm about level with the pad at the bottom, no lower (clinical opinion)', []], Bench: ['Bench angle', 'Low incline of about 30 degrees: Rodríguez-Ridao 2020 found the highest upper-pectoralis activity near 30 degrees (barbell press)', ['rodriguez2020']] }, addSources: ['rodriguez2020'],
  mod: (m) => { m.props.find((p) => p.id === 'bench').backAngle = 30; },
});

const ELBOW = 22, DIP = +(process.env.DIP ?? 4), TO_FEET = 12, ANGLE = 30;
const T = C.phaseT(meta), bb = C.benchBase(ANGLE, { footZ: 28 }), { B, contacts, foot } = bb;
const rest = P.restHand(bb.base, { lift: +(process.env.LIFT ?? 2.5) }), base = rest.pose;
const W0 = L.fk(base, contacts), F = C.trunkFrame(W0);
const dTop = V.norm(V.add([0, 1, 0], V.scale(F.w, 0.06))), dBot = C.upperArmDir(F, 90 - TO_FEET, DIP);
const path = C.flyPath(base, { dTop, dBot, elbow: ELBOW, n: 6 }).map((k) => ({ f: 1 - k.f, pose: C.strip(k.pose) })).reverse();
const settle = C.strip(C.flyPath(base, { dTop, dBot: C.upperArmDir(F, 90 - TO_FEET, DIP - 1.5), elbow: ELBOW, n: 1 })[1].pose);
const { poses, keyframes } = C.repKeys(path, T, settle);
const ex = H.module_(meta, contacts, poses, keyframes);
ex.props.find((p) => p.id === 'bench').center = B.prop.center;
let elbowR = [999, -999];
const sw = C.sweep(ex, B, { grips: [{ side: 'r', grip: 'handle' }], probe: (W) => { const e = C.elbowFlexOf(W); elbowR = [Math.min(elbowR[0], e), Math.max(elbowR[1], e)]; } });
// free hand vs the body: wrist above the abdomen surface
const Wt = L.fk(poses.top, contacts), Wb = L.fk(poses.bottom, contacts), set = H.setKin(ex), d = P.d0;
const fromVert = (W) => V.angle(V.sub(W.elbow_r.p, W.shoulder_r.p), [0, 1, 0]);
set('Elbow flexion', 'setup', `${d(C.elbowFlexOf(Wt))} flexion (elbow angle ${d(180 - C.elbowFlexOf(Wt))})`); set('Elbow flexion', 'peak', `${d(C.elbowFlexOf(Wb))} at the bottom; ${r1(elbowR[0])}-${r1(elbowR[1])}° through the loop`);
set('Arm opening', 'setup', `Upper arm ${d(fromVert(Wt))} from vertical`); set('Arm opening', 'peak', `${d(fromVert(Wb))} from vertical at the bottom, ${TO_FEET}° toward the hips`);
set('Bench angle', 'setup', `${ANGLE}° back pad, flat seat`); set('Bench angle', 'peak', 'Glutes in the crease, upper back and head on the pad'); set('Upper arm depth', 'setup', '–'); set('Upper arm depth', 'peak', `${d(C.armDip(Wb))} below the back plane`);
set('Free arm', 'setup', 'Left hand resting on the stomach'); set('Free arm', 'peak', 'Unchanged');
set('Knee flexion', 'setup', `${d(H.kneeOf(W0, 'r'))}, feet ${2 * foot[2]} cm apart`); set('Knee flexion', 'peak', 'Unchanged (feet planted)');
set('Tempo', 'setup', `Top ${T.h} s`); set('Tempo', 'peak', `${r1(T.b - T.h)} s down, ${r1(T.p - T.b)} s stretch, ${r1(T.r - T.p)} s up, ${r1(T.D - T.r)} s squeeze`);
P.finish(ex, 'Dumbbell Incline One Arm Fly', { W0, sw, fit: C.benchFit(B, W0) }, `elbow ${elbowR.map(r1)} fromVert ${fromVert(Wb).toFixed(0)} rest cost ${rest.cost.toFixed(3)} left ${JSON.stringify(base.ch.shoulder_l)} ${JSON.stringify(base.ch.elbow_l)} ${JSON.stringify(base.ch.wrist_l)}`);
