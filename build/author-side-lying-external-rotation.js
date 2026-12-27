// Side Lying External Rotation:
// the bodyweight version of the side-lying external rotation. Authored on the right: lying on the left side on a mat, hips
// and knees bent and stacked, the bottom (left) hand under the side of the head. The right upper arm rests along the side
// of the trunk with the elbow bent 90 degrees; the forearm starts across the belly and turns up about the upper arm (humeral
// external rotation only; the elbow stays on the ribs) until it points almost straight up, then lowers slowly. No weight
// (the dumbbell version is dumbbell-external-rotation). Side-lying base and rotation keys from b6-06 (sideLie, rotKeys).
const L = require('./lib');
const { V, Q, r1 } = L;
const H = require('./families/hips');
const K = require('./families/b4-shoulders3');
const G = require('./families/b6-06');
const B = require('./families/b7-30');
const ID = 'side-lying-external-rotation';

const meta = B.meta({
  id: ID, name: 'Side Lying External Rotation', aliases: ['Bodyweight Side Lying Shoulder External Rotation', 'Side-lying shoulder external rotation (no weight)', 'Side-lying ER', 'Lying rotator cuff external rotation'],
  bodyPart: 'Shoulders (rotator cuff)', secondary: ['Shoulders (rear deltoid)'], equipment: ['Body weight', 'Mat'],
  difficulty: 'Beginner', mechanics: 'Isolation (shoulder external rotation)', plane: 'Transverse', laterality: 'Unilateral (authored on the right)', side: 'right',
  muscles: { target: ['infraspinatus_r'], synergist: ['post_deltoid_r'], stabilizer: ['rhomboids_midtrap_r', 'lat_deltoid_r', 'obliques*', 'core'] },
  notes: { infraspinatus_r: 'Prime mover (with teres minor): external rotation; side-lying gave the highest infraspinatus and teres minor activity of the external rotation exercises tested (Reinold 2004).', post_deltoid_r: 'Assists external rotation in side-lying (Reinold 2004).', rhomboids_midtrap_r: 'Keeps the shoulder blade set back (clinical opinion).', lat_deltoid_r: 'Light: keeps the elbow at the side (clinical opinion).' },
  breathing: ['Breathe out as the forearm turns up, breathe in as it lowers.', 'About 2 s up, 0.5 s pause, 2.5 s down'],
  rx: ['2-3', '15-20', '2-0.5-2.5 (up-pause-down, seconds)', '3 times a week', 'More reps, then a light dumbbell (dumbbell external rotation)'],
  phases: [
    ['setup', 'Side-lying, elbow at the side', 0, 0.6, 'natural', 0.15, 'Lie on the left side, knees bent, head on the left hand; right elbow bent 90 degrees on the side, forearm across the belly.'],
    ['rotate', 'Rotate up', 0.6, 2.6, 'exhale', 1, 'Keep the elbow on the ribs and turn the forearm up toward the ceiling.'],
    ['top', 'Top', 2.6, 3.1, 'hold', 1, 'Pause with the shoulder blade drawn back; do not roll the trunk back.'],
    ['lower', 'Lower slowly', 3.1, 5.6, 'inhale', 0.5, 'Lower the forearm back across the belly under control.'],
    ['reset', 'Reset', 5.6, 6.0, 'natural', 0.15, 'Relax and repeat.'],
  ],
  mistakes: [['Elbow lifting off the side', 'Keep the elbow on the ribs; a rolled towel between the elbow and side helps.'], ['Rolling the trunk back to turn further', 'Stay stacked on the side; turn only as far as the shoulder allows.'], ['Bending the wrist instead of rotating', 'Keep the wrist straight; the whole forearm turns.'], ['Rushing the lowering', 'Slow, 2-3 s down.']],
  kin: [['External rotation', 'From across the belly to the forearm pointing up; side-lying external rotation gave the highest infraspinatus and teres minor activity of the ER exercises tested (Reinold 2004)', ['reinold2004']], ['Elbow position', 'Elbow bent 90 degrees, upper arm along the side (clinical opinion)', []], ['Body position', 'Side-lying, knees bent, head supported (clinical opinion)', []], ['Tempo', 'Slow and controlled (clinical opinion)', []]],
  sources: ['reinold2004'],
  safety: { cautions: ['Pain at the front of the shoulder: reduce the range.'], modify: ['Rolled towel between the elbow and the side.'], regressions: ['Smaller range.'], progressions: ['Light dumbbell (dumbbell external rotation).', 'Slower 4 s lowering.'] },
  camera: 'threeQuarter', cameraOver: { threeQuarter: { yaw: 60, pitch: 30, label: '3/4' } }, measure: 'trunkFlexion',
});

const PHI0 = -45, PHI1 = 80, LIFT = 0.32;
const side = G.sideLie();
const base = side.pose;
base.ch.sc_r = { protract: 0, elevate: 0 };
const W0 = L.fk(base);
const down = V.norm(V.sub(W0.pelvis.p, W0.neck_c7.p)), fwd = Q.rot(W0.spine_t6.q, [1, 0, 0]);
const uaDir = V.norm(V.add(down, V.scale([0, 1, 0], LIFT)));
const E = V.add(W0.shoulder_r.p, V.scale(uaDir, L.UA - 0.05));
const f0 = V.norm(V.sub(fwd, V.scale(uaDir, V.dot(fwd, uaDir))));
let s0 = V.norm(V.cross(uaDir, f0)); if (s0[1] < 0) s0 = V.scale(s0, -1);
const D2R = Math.PI / 180;
const d = (ph) => V.add(V.scale(f0, Math.cos(ph * D2R)), V.scale(s0, Math.sin(ph * D2R)));
const palm = (ph) => V.add(V.scale(s0, -Math.cos(ph * D2R)), V.scale(f0, Math.sin(ph * D2R)));
const FS = [0, 0.25, 0.5, 0.75, 1];
const rk = G.rotKeys(base, E, d, palm, 20, FS.map((f) => G.lerp(PHI0, PHI1, f)), { guess: { plane: 10, elev: 20, axial: 0, flex: 90, pron: 90 } });
const poses = rk.poses;
const up = G.easeTimes([0.25, 0.5, 0.75, 1], 0.6, 2.6), dn = G.easeTimes([0.25, 0.5, 0.75, 1], 3.1, 5.6);
const keyframes = [{ t: 0, pose: 'r0' }, { t: 0.6, pose: 'r0' }, ...up.map((t, i) => ({ t, pose: `r${i + 1}` })), { t: 3.1, pose: 'r4' }, ...dn.map((t, i) => ({ t, pose: `r${3 - i}` })), { t: 6.0, pose: 'r0' }];
const ex = H.module_(meta, [], poses, keyframes);
ex.props = [{ id: 'mat', kind: 'mat', center: [r1(W0.pelvis.p[0] - 4), 0, r1(W0.pelvis.p[2])], size: [190, 0.6, 62] }];
ex.checks.stillJoints = ['pelvis', 'elbow_r'];
const rep = H.loopReport(ex, {});
const Wa = L.fk(poses.r0), Wb = L.fk(poses.r4);
const set = H.setKin(ex), dg = G.deg;
set('External rotation', 'setup', `Forearm ${dg(-rk.phiOf(Wa))} below horizontal, across the belly`); set('External rotation', 'peak', `Forearm ${dg(rk.phiOf(Wb))} above horizontal (${dg(rk.phiOf(Wb) - rk.phiOf(Wa))} of rotation); elbow fixed`);
set('Elbow position', 'setup', `Elbow ${dg(K.elbowAng(Wa))}, resting on the ribs`); set('Elbow position', 'peak', 'Unchanged (shoulder plane, elevation and elbow constant)');
set('Body position', 'setup', `On the left side, hips ${dg(base.ch.hip_l.flex)}, knees ${dg(base.ch.knee_l.flex)}, left hand under the head`); set('Body position', 'peak', 'Unchanged');
set('Tempo', 'setup', 'Pause 0.6 s'); set('Tempo', 'peak', '2.0 s up, 0.5 s at the top, 2.5 s down');
B.setMeasure(ex, 'trunkFlexion');
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify({ err: rk.err, phi: [rk.phiOf(Wa), rk.phiOf(Wb)].map(r1), floor: rep.floor, jump: B.jumps(ex), lim: B.limits(poses) })}`);
B.fail(ID, [rep.floor < -0.5 && 'below floor', B.limits(poses).length && 'limits']);
