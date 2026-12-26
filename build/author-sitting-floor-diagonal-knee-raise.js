// Sitting Floor Diagonal Knee Raise:
// the seated knee tuck with a diagonal path. Sit on the mat leaning back to about 50 degrees, balanced on the
// buttocks, hands planted behind and beside the hips, feet just off the floor. Draw both knees in toward the left
// shoulder, extend long and low again, then draw them in toward the right shoulder; the trunk stays at the same angle and
// the legs stay together. Built from author-ab-tuck.js (same seated base and planted hands), the legs swung to each side
// by hip adduction / abduction. Bilateral (both sides in one loop).
const L = require('./lib');
const { V, rig, r1, clone } = L;
const C = require('./families/core-b');
const CA = require('./families/core-a');
const H = require('./families/hips');
const B = require('./families/b7-36');
const { derive } = require('./families/b8-60');
const meta = derive('ab-tuck', {
  id: 'sitting-floor-diagonal-knee-raise', name: 'Sitting Floor Diagonal Knee Raise', url: '',
  aliases: ['Seated diagonal knee tuck', 'Seated oblique knee tuck', 'Floor diagonal knee-in', 'Seated cross knee raise'],
  muscles: { target: ['core', 'obliques_r', 'obliques_l', 'hip_flexors_r', 'hip_flexors_l'], synergist: ['quads_r', 'quads_l', 'adductors_r', 'adductors_l'], stabilizer: ['triceps_r', 'triceps_l', 'post_deltoid_r', 'post_deltoid_l'], lengthened: [] },
  rx: { reps: '8-12 per side', progression: 'Slower tempo, then hands off the floor' },
  cues: [['setup', 'Sit leaning back, hands on the mat behind the hips, legs long with the feet just off the floor.'], ['tuckL', 'Draw both knees in toward the left shoulder.'], ['extL', 'Extend the legs long and low again without touching down.'], ['tuckR', 'Now draw the knees in toward the right shoulder.'], ['extR', 'Extend again; the trunk stays still.'], ['reset', 'Keep the feet hovering and repeat.']],
  mistakes: [['Twisting the whole trunk', 'Keep the chest facing forward; only the legs travel diagonally.'], ['Feet dropping to the mat', 'Keep the heels hovering; shorten the extension if needed.'], ['Slumping onto the hands', 'Lift the chest and push the floor away lightly.'], ['Legs splitting apart', 'Keep the knees and ankles together.']],
  kin: [['Trunk lean', 'Trunk leaned back about 45-50 degrees from the floor (clinical opinion)'], ['Hip flexion', 'Knees drawn in toward one shoulder, then the legs extend long and low (clinical opinion)'], ['Knee flexion', 'Knees bend deeply in the tuck and nearly straighten in the extension (clinical opinion)'], ['Hands', 'Planted on the mat behind the hips, arms nearly straight (clinical opinion)'], ['Tempo', 'About 1 s in, a short squeeze, 1-1.5 s out (clinical opinion)']],
}, (m) => {
  const P = [['setup', 'Hover', 0.6], ['tuckL', 'Knees to the left', 1.9, 'exhale'], ['extL', 'Extend', 3.1, 'inhale'], ['tuckR', 'Knees to the right', 4.4, 'exhale'], ['extR', 'Extend', 5.6, 'inhale'], ['reset', 'Hover', 6.0]];
  let t0 = 0; m.timeline.phases = P.map(([id, label, end, breath], i) => { const ph = { id, label, start: t0, end, breath: breath || 'natural', cue: `c${i + 1}` }; t0 = end; return ph; });
  m.timeline.duration = 6.0;
  const curve = (lo, hi, sideW) => [[0, lo], [0.6, lo], [1.9, hi * (sideW ? sideW[0] : 1)], [3.1, lo + (hi - lo) * 0.3], [4.4, hi * (sideW ? sideW[1] : 1)], [5.6, lo + (hi - lo) * 0.3], [6.0, lo]].map(([t, v]) => [t, +Math.max(lo, v).toFixed(2)]);
  const A = { hip_flexors_r: [0.2, 0.55], hip_flexors_l: [0.2, 0.55], quads_r: [0.15, 0.25], quads_l: [0.15, 0.25], adductors_r: [0.1, 0.3], adductors_l: [0.1, 0.3], triceps_r: [0.2, 0.25], triceps_l: [0.2, 0.25], post_deltoid_r: [0.15, 0.2], post_deltoid_l: [0.15, 0.2] };
  m.activation = {}; for (const [k, [lo, hi]] of Object.entries(A)) m.activation[k] = curve(lo, hi);
  m.activation.core = curve(0.2, 0.55); m.activation.obliques_r = curve(0.15, 0.6, [1, 0.5]); m.activation.obliques_l = curve(0.15, 0.6, [0.5, 1]);
  m.guides = [{ id: 'kneePath', kind: 'path', joint: 'knee_r', from: 0.6, to: 1.9, label: 'Knees to one side' }];
  Object.assign(m.exercise.muscleNotes, { obliques_r: 'Pull the pelvis and legs toward the opposite shoulder in the diagonal tuck (clinical opinion).', obliques_l: 'Pull the pelvis and legs toward the opposite shoulder in the diagonal tuck (clinical opinion).', adductors_r: 'Keep the legs together as they swing to the side (clinical opinion).', adductors_l: 'Keep the legs together as they swing to the side (clinical opinion).' });
});
const lie = C.lie({ kneeFlex: 90, spine: { l5: 2, t12: 2, t6: 4 }, pitch: 93 });
const P0 = lie.root.rot.pitch, TRUNK = 50;
const sitBottom = (W) => Math.min(C.bottomOf(W, 'buttock_r'), C.bottomOf(W, 'buttock_l'), C.bottomOf(W, 'pelvis'));
const leg = (p, s, [thigh, knee], P, dorsi, side = 0) => { p.ch[`hip_${s}`] = { flex: r1(thigh + (P0 - P)), abd: r1(-2 + (s === 'r' ? -side : side)), rot: r1(s === 'r' ? -side * 0.4 : side * 0.4) }; p.ch[`knee_${s}`] = { flex: knee }; p.ch[`ankle_${s}`] = { dorsi }; };
// trunk set once (pitch for the trunk angle, small upper-back curl, chin neutral)
const T = clone(lie);
T.ch.spine_l5 = { rot: 0, latFlex: 0, flex: r1(lie.ch.spine_l5.flex + 2) }; T.ch.spine_t12 = { rot: 0, latFlex: 0, flex: r1(lie.ch.spine_t12.flex + 4) }; T.ch.spine_t6 = { rot: 0, latFlex: 0, flex: r1(lie.ch.spine_t6.flex + 4) };
C.neck(T, 12);
{ let lo = 0, hi = P0; for (let i = 0; i < 50; i++) { const P = (lo + hi) / 2; T.root.rot.pitch = P; if (CA.trunkFromFloor(L.fk(T)) > TRUNK) lo = P; else hi = P; } T.root.rot.pitch = r1((lo + hi) / 2); }
const P = T.root.rot.pitch;
leg(T, 'r', [30, 20], P, -20); leg(T, 'l', [30, 20], P, -20);
T.root.pos[1] = r1(T.root.pos[1] - sitBottom(L.fk(T)));
// hands planted behind and beside the hips
const contacts = CA.handContacts();
const W0 = L.fk(T);
const tgt = (s) => { const S = W0[`shoulder_${s}`].p, sg = s === 'r' ? 1 : -1; return [r1(S[0] - 22), 2.4, r1(S[2] + 9 * sg)]; };
const targets = { r: tgt('r'), l: tgt('l') };
T.ch.sc_r = { protract: -4, elevate: 4 }; T.ch.sc_l = { protract: -4, elevate: 4 };
let base = CA.plantHands(T, targets, contacts);
// legs: thigh angle above the floor and knee flexion; feet kept just off the mat
// side > 0 swings both knees toward the left shoulder (right hip adducts, left hip abducts), < 0 toward the right
function legs(thigh, knee, side = 0) {
  const p = clone(base); leg(p, 'r', [thigh, knee], P, -18, side); leg(p, 'l', [thigh, knee], P, -18, side);
  return p;
}
const SW = 16;
const ext = legs(8, 8), tuckL = legs(72, 122, SW), tuckR = legs(72, 122, -SW);
const poses = { ext, l25: legs(34, 45, SW * 0.35), l50: legs(50, 80, SW * 0.65), l75: legs(63, 106, SW * 0.88), tuckL, holdL: legs(74, 124, SW * 1.03),
  r25: legs(34, 45, -SW * 0.35), r50: legs(50, 80, -SW * 0.65), r75: legs(63, 106, -SW * 0.88), tuckR, holdR: legs(74, 124, -SW * 1.03) };
const seq = (s, t0) => [[`${s}25`, t0 + 0.25], [`${s}50`, t0 + 0.5], [`${s}75`, t0 + 0.75], [s === 'l' ? 'tuckL' : 'tuckR', t0 + 1.0], [s === 'l' ? 'holdL' : 'holdR', t0 + 1.3], [`${s}75`, t0 + 1.6], [`${s}50`, t0 + 1.9], [`${s}25`, t0 + 2.2], ['ext', t0 + 2.5]];
const keyframes = [['ext', 0], ['ext', 0.6], ...seq('l', 0.6), ...seq('r', 3.1), ['ext', 6.0]].map(([pose, t]) => ({ t: +t.toFixed(3), pose }));
const ex = H.module_(meta, contacts, poses, keyframes);
let footMin = 1e9, thighChest = 1e9;
const rep = H.loopReport(ex, { planted: ['arm_r', 'arm_l'], probe: (W) => { footMin = Math.min(footMin, C.bottomOf(W, 'foot_r'), C.bottomOf(W, 'calf_r'), C.bottomOf(W, 'shank_r')); } });
const sc = CA.scan(ex);
const Wt = L.fk(tuckL, contacts), We = L.fk(ext, contacts);
B.kinRow(ex, 'Trunk lean', `≈${Math.round(CA.trunkFromFloor(We))}° from the floor`, 'Held (pelvis and shoulders still)');
B.kinRow(ex, 'Hip flexion', `≈${Math.round(ext.ch.hip_r.flex)}° (legs long, feet ${r1(footMin)} cm off the mat at the lowest)`, `≈${Math.round(tuckL.ch.hip_r.flex)}° with the knees swung ≈${SW}° toward one shoulder (right hip adduction ${Math.round(-tuckL.ch.hip_r.abd)}°, left hip abduction ${Math.round(tuckL.ch.hip_l.abd)}°), then the other`);
B.kinRow(ex, 'Knee flexion', `≈${Math.round(H.kneeOf(We, 'r'))}°`, `≈${Math.round(H.kneeOf(Wt, 'r'))}°`);
B.kinRow(ex, 'Hands', `Planted behind the hips (${Math.round(V.len(V.sub(targets.r, targets.l)))} cm apart), elbows ≈${Math.round(require('./families/prone').elbowAngle(We, 'r'))}°`, 'Unchanged');
B.kinRow(ex, 'Tempo', 'Hover 0.6 s', 'Per side: 1 s in, 0.3 s squeeze, 1.2 s out');
const kPk = H.kneeOf(L.fk(poses.holdL, contacts), 'r');
ex.checks.measure = { name: 'kneeFlexion', min: Math.floor(kPk - 6), max: Math.ceil(kPk + 4) };
console.log(`Sitting Floor Diagonal Knee Raise: wrote ${L.write(ex)} pitch ${P}\n  ${JSON.stringify(rep)} scan ${JSON.stringify(sc)} footMin ${footMin.toFixed(1)}`);
if (rep.slide > 0.05 || sc.floor < -0.5 || sc.limits.length || sc.still > 0.05 || footMin < 0.5) { console.error('FAIL sitting-floor-diagonal-knee-raise'); process.exitCode = 1; }
