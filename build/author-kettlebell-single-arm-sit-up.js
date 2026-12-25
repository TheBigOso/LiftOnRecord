// Kettlebell Single Arm Sit-Up:
// lying on the back on a mat, knees bent about 90 degrees, feet flat and anchored.
// One kettlebell pressed up over the right shoulder (grip 'rack': the bell on the back of the forearm, elbow locked), the
// left arm reaching toward the knees. Curl the head and shoulder blades up and sit all the way up while the loaded arm stays
// vertical, the bell pointing at the ceiling the whole time (it ends straight overhead), pause, and roll back down. Feet
// planted. Right arm loaded (the player mirrors). Body and left arm from the flexion-leg straight-arm sit-up author
// (captured); the right arm is solved in every key so the wrist stays straight above the shoulder (as the kettlebell arm
// bar).
const L = require('./lib');
const { V, r1, clone } = L;
const B = require('./families/b8-39');
const { D, T } = B;
const meta = D.mkMeta('flexion-leg-sit-up-straight-arm', {
  id: 'kettlebell-single-arm-sit-up', name: 'Kettlebell Single Arm Sit-Up', url: '',
  aliases: ['Kettlebell one-arm sit-up', 'Single-arm kettlebell overhead sit-up', 'Kettlebell press-up sit-up (one arm)'],
  exercise: { equipment: ['Kettlebell', 'Mat'], laterality: 'Unilateral load (right arm authored; switch sides)', authoredSide: 'right', bodyPart: 'Waist and hips (abdominals, hip flexors)', secondaryBodyParts: ['Shoulders (stability, isometric)', 'Upper arms (triceps, isometric)'] },
  addMuscles: { stabilizer: ['ant_deltoid_r', 'triceps_r', 'serratus_r', 'infraspinatus_r'] },
  labels: ['Lie back, bell pressed up', 'Curl up', 'Sit up', 'Sit tall, bell overhead', 'Roll down', 'Reset'],
  cues: [
    'Lie on your back, knees bent, feet flat and anchored. Press a kettlebell up over one shoulder, elbow locked, bell on the back of the forearm; the other arm reaches toward the knees.',
    'Breathe out and curl the head and shoulder blades off the mat, eyes on the bell.',
    'Keep curling and sit all the way up; the loaded arm stays vertical so the bell goes straight up toward the ceiling.',
    'Sit tall with the bell locked out straight overhead.',
    'Breathe in and roll back down one vertebra at a time, the arm still vertical.',
    'Settle on the mat; repeat, then switch arms.',
  ],
  mistakes: [
    ['Loaded arm drifting toward the knees', 'Keep the wrist stacked over the shoulder, pointing at the ceiling.'],
    ['Elbow bending', 'Lock the elbow for the whole set.'],
    ['Yanking up with the free arm or the neck', 'Curl smoothly from the abdominals.'],
    ['Feet lifting', 'Anchor the feet or use a lighter bell.'],
    ['Dropping back down', 'Roll down slowly.'],
  ],
  safety: { cautions: ['Use a bell you can control overhead; if the arm wobbles, stop.', 'Muscle glow colours and activation curves are illustrative, not measured EMG.'], regressions: ['Arm straight up with no weight.', 'Half sit-up.'], progressions: ['Heavier bell.', 'Kettlebell Turkish get-up.'] },
});
for (const id of ['ant_deltoid_r', 'triceps_r', 'serratus_r', 'infraspinatus_r']) B.actFrom(meta, id, 'core', 0.45);
B.saveMeta(meta);
const ex = D.rebase(D.runAuthor('flexion-leg-sit-up-straight-arm'), meta);
let g = [90, 90, 0]; const order = ['lie', 'touch', 'lowBack', 'curl', 'lower', 'rise', 'top', 'topHold'].filter((k) => ex.poses[k]);
for (const k of [...order, ...Object.keys(ex.poses).filter((k) => !order.includes(k))]) {
  const p = ex.poses[k]; p.ch.sc_r = { protract: 6, elevate: 2 };
  const S = L.fk(p, ex.contacts).shoulder_r.p;
  const q = L.armToTarget(p, V.add(S, [0, L.reach(3), 0]), { flex: 3, wrist: { pron: 0, flex: 0, dev: 0 }, axial: 0, axialW: 0.005, guess: g });
  g = [q.ch.shoulder_r.plane, q.ch.shoulder_r.elev, q.ch.shoulder_r.axial];
  ex.poses[k] = q;
}
ex.props = [...(ex.props || []).filter((p) => p.kind === 'mat'), T.kbRack('r')];
// arm verticality over the loop
const tl = L.R.buildTimeline(ex); let tilt = 0;
for (let i = 0; i <= 300; i++) { const W = L.R.evalPose(L.rig, tl.pose(ex.timeline.duration * i / 300), ex.contacts); tilt = Math.max(tilt, V.angle(V.sub(W.wrist_r.p, W.shoulder_r.p), [0, 1, 0])); }
const set = B.H.setKin(ex);
set('Arms', 'setup', 'Right arm vertical over the shoulder with the bell, left arm reaching to the knees'); set('Arms', 'peak', `Right arm within ${r1(tilt)}° of vertical through the sit-up (bell straight overhead at the top)`);
D.measureRange(ex, meta, { pad: 10 });
B.saveMeta(Object.assign(meta, { checks: clone(ex.checks) }));
B.gateAll(ex, { planted: ['leg_r', 'leg_l'], holds: [{ type: 'rack', side: 'r' }], extra: [tilt > 10 && `arm off vertical ${r1(tilt)}`] });
