// Bodyweight Side Lying Shoulder External Rotation:
// the side-lying external rotation without a weight (the forearm's own weight is the load). Authored
// on the right: lying on the left side on a mat, hips and knees bent and stacked, the left hand under the head as a
// pillow. The right upper arm rests along the side of the trunk with the elbow bent 90 degrees; the forearm starts across
// the belly and turns up about the upper arm (humeral external rotation only, the elbow stays on the ribs) until it
// points nearly straight up, then lowers slowly. Built as author-dumbbell-external-rotation.js (b6-06 sideLie and
// rotKeys) with an open, empty hand.
const L = require('./lib');
const { V, Q, r1 } = L;
const H = require('./families/hips');
const G = require('./families/b6-06');
const F = require('./families/b7-22');

const ID = 'bodyweight-side-lying-shoulder-external-rotation';
const meta = F.meta({
  id: ID, name: 'Bodyweight Side Lying Shoulder External Rotation', url: '',
  aliases: ['Side-lying external rotation (no weight)', 'Side-lying ER, bodyweight', 'Lying shoulder external rotation'], bodyPart: 'Back (rotator cuff)', secondary: ['Rear shoulder', 'Mid-back'],
  equipment: ['Body weight', 'Mat'], difficulty: 'Beginner', mechanics: 'Isolation (shoulder external rotation)', plane: 'Transverse', side: 'right', cam: 'threeQuarter',
  muscles: { target: ['infraspinatus_r'], synergist: ['post_deltoid_r'], stabilizer: ['rhomboids_midtrap_r', 'lat_deltoid_r', 'obliques_r', 'obliques_l', 'core'], lengthened: [] },
  notes: { infraspinatus_r: 'Infraspinatus and teres minor turn the arm out; side-lying is among the highest-activation positions (Reinold 2004).', post_deltoid_r: 'Helps the external rotation (Reinold 2004).', rhomboids_midtrap_r: 'Hold the shoulder blade back (clinical opinion).', lat_deltoid_r: 'Keeps the upper arm on the side (clinical opinion).', obliques_r: 'Keep the body stacked on its side (clinical opinion).', obliques_l: 'Keep the body stacked on its side (clinical opinion).', core: 'Stops the trunk rolling back (clinical opinion).' },
  breathing: { pattern: 'Breathe out as the forearm turns up, breathe in as it lowers.', cadence: 'About 2 s up, 2.5 s down' },
  rx: { sets: '2-3', reps: '12-20', tempo: '2-1-3-0', rest: '30-45 s', load: 'Bodyweight (forearm only)', progression: 'Light dumbbell (side-lying dumbbell external rotation)' },
  phases: [
    { id: 'setup', label: 'Set', end: 0.6, cue: 'Lie on the left side, right elbow bent 90 degrees on the ribs, forearm across the belly.', w: 0.1 },
    { id: 'up', label: 'Rotate up', end: 2.6, breath: 'exhale', cue: 'Turn the forearm up like a door opening; the elbow stays pinned to the side.', w: 1 },
    { id: 'top', label: 'Top', end: 3.1, breath: 'hold', cue: 'Pause with the forearm pointing up; do not roll the body back.', w: 1 },
    { id: 'down', label: 'Lower', end: 5.6, breath: 'inhale', cue: 'Lower slowly back across the belly.', w: 0.4 },
    { id: 'reset', label: 'Rest', end: 6.0, cue: 'Brief rest, keep the elbow in place.', w: 0.1 },
  ],
  mistakes: [['Elbow lifting off the side', 'Keep the elbow on the ribs (a folded towel under the elbow helps).'], ['Rolling the trunk back', 'Stay stacked on the side; turn only the arm.'], ['Rushing', 'Slow and controlled, especially on the way down.'], ['Bending the wrist', 'Wrist straight, in line with the forearm.']],
  kin: [['External rotation', 'From across the belly to about 70-90 degrees of turn (clinical opinion)', ['reinold2004']], ['Elbow position', 'Bent about 90 degrees, on the side (clinical opinion)', []], ['Body position', 'Side-lying, hips and knees bent (clinical opinion)', []], ['Tempo', 'About 2 s up, 2.5 s down (clinical opinion)', []]],
  safety: { cautions: ['Shoulder pain: smaller range (clinical opinion).'], modify: ['Smaller range.'], regressions: ['Standing isometric external rotation against a wall.'], progressions: ['Dumbbell external rotation (side-lying).', 'Band external rotation.'] },
  act: { infraspinatus_r: [0.05, 0.4], post_deltoid_r: [0.05, 0.25], rhomboids_midtrap_r: [0.05, 0.2], lat_deltoid_r: [0.05, 0.15], obliques_r: [0.1, 0.12], obliques_l: [0.1, 0.12], core: [0.08, 0.1] },
  cite: ['reinold2004'],
  guides: [{ id: 'hand', kind: 'path', joint: 'wrist_r', from: 0.6, to: 2.6, label: 'Forearm turns up' }],
  checks: { stillJoints: ['pelvis', 'elbow_r'] },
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
const rep = H.loopReport(ex, {});
const Wa = L.fk(poses.r0), Wb = L.fk(poses.r4);
const set = H.setKin(ex), dg = G.deg;
const elb = (W) => 180 - V.angle(V.sub(W.shoulder_r.p, W.elbow_r.p), V.sub(W.wrist_r.p, W.elbow_r.p));
set('External rotation', 'setup', `Forearm ${dg(-rk.phiOf(Wa))} below horizontal, across the belly`); set('External rotation', 'peak', `Forearm ${dg(rk.phiOf(Wb))} above horizontal (${dg(rk.phiOf(Wb) - rk.phiOf(Wa))} of rotation); elbow fixed`);
set('Elbow position', 'setup', `Elbow ${dg(elb(Wa))}, upper arm resting on the ribs`); set('Elbow position', 'peak', 'Unchanged (shoulder plane, elevation and elbow constant)');
set('Body position', 'setup', `On the left side, hips ${dg(base.ch.hip_l.flex)}, knees ${dg(base.ch.knee_l.flex)}, left hand under the head`); set('Body position', 'peak', 'Unchanged');
set('Tempo', 'setup', 'Pause 0.6 s'); set('Tempo', 'peak', '2.0 s up, 0.5 s at the top, 2.5 s down');
F.setMeasure(ex, 'hipFlexion', 6);
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify({ err: rk.err, phi: [rk.phiOf(Wa), rk.phiOf(Wb)].map(r1), floor: rep.floor })}`);
F.gate(ID, [rep.floor < -0.5 && 'below floor', ...G.limits(poses)]);
