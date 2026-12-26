// Kettlebell Strict Press:
// standing tall, feet about hip width, one kettlebell racked at the right shoulder
// (grip 'rack': handle in the palm, bell on the back of the forearm, elbow tucked), the left hand on the hip. No leg drive:
// press the bell straight up, the forearm vertical under it and the elbow moving out as it passes the face, to lockout over
// the shoulder with the biceps by the ear, pause, lower back to the rack under control. Legs and trunk stay still. Both
// feet planted. Unilateral, authored on the right (the player mirrors). The rack and press arm keys are the double push
// press solves (author-kettlebell-double-push-press.js, captured) put on its standing legs (build/families/b8-11.js).
const L = require('./lib');
const { clone } = L;
const B = require('./families/b8-11');
const PH = [['setup', 'Rack', 0, 0.8, 'inhale'], ['press', 'Press up', 0.8, 2.2, 'exhale'], ['lockout', 'Lockout', 2.2, 2.7, 'natural'], ['lower', 'Lower to the rack', 2.7, 4.4, 'inhale'], ['reset', 'Rack', 4.4, 5.0, 'natural']];
const DUR = 5.0;
const meta = B.meta('kettlebell-double-push-press', {
  id: 'kettlebell-strict-press', name: 'Kettlebell Strict Press', phases: PH, duration: DUR,
  aliases: ['Kettlebell military press', 'Single-arm kettlebell overhead press', 'Kettlebell standing press'],
  exercise: { equipment: ['Kettlebell'], laterality: 'Unilateral', authoredSide: 'right', type: 'Strength', difficulty: 'Beginner', bodyPart: 'Shoulders', secondaryBodyParts: ['Upper arms (triceps)', 'Core (obliques)', 'Upper back'] },
  cues: [
    'Feet about hip width, kettlebell racked at the right shoulder: fist in front of the collarbone, elbow tucked, wrist straight; left hand on the hip.',
    'Squeeze the glutes and brace, then press the bell straight up; the forearm stays vertical under it.',
    'Lock out over the shoulder, biceps by the ear, ribs down; no lean away from the bell.',
    'Pull the bell back down to the rack under control, elbow tucking in.',
    'Re-brace in the rack and repeat; switch arms after the set.',
  ],
  mistakes: [
    ['Using the legs', 'Knees stay locked: a strict press has no dip.'],
    ['Leaning back or away from the bell', 'Squeeze the glutes, ribs down, shoulders level.'],
    ['Bell flopping onto the wrist', 'Keep the wrist straight, handle deep in the palm.'],
    ['Pressing forward of the head', 'Finish with the bell over the shoulder and the biceps by the ear.'],
  ],
  safety: { cautions: ['Stop if sharp pain, a pinching feeling in the shoulder, numbness or tingling occurs.', 'The kettlebell load is user-chosen: pick a bell you can press with control.'], modify: ['Shoulder discomfort overhead: press with the palm facing in and stop at the top of the head.'], regressions: ['Half-kneeling kettlebell press.', 'Seated kettlebell press.'], progressions: ['Heavier bell.', 'Double kettlebell strict press.', 'Kettlebell push press.'] },
  prescription: { sets: '3-4', reps: '5-8 per arm', tempo: '1-1-2-0', rest: '60-120 s', load: 'User-chosen kettlebell; leave 1-3 reps in reserve', progression: 'Add reps, then a heavier bell; then the push press' },
  breathing: { pattern: 'Breathe in and brace in the rack, breathe out through the press, breathe in on the way down.', cadence: 'About 1.4 s up, 0.5 s lockout, 1.7 s down' },
  kinematics: [['Rack', 'Bell on the back of the forearm in front of the shoulder, elbow down (clinical opinion)'], ['Shoulder elevation at lockout', 'Arm fully extended overhead, the bell stacked over the shoulder and hip (clinical opinion)'], ['Legs and trunk', 'Still: no knee dip and no lean (clinical opinion)'], ['Tempo', 'Controlled, about 1-1.5 s up and 2 s down (clinical opinion)']],
  muscles: { target: ['ant_deltoid_r', 'lat_deltoid_r', 'triceps_r'], synergist: ['upper_traps_r', 'serratus_r'], stabilizer: ['core', 'obliques_l', 'obliques_r', 'spinal_extensors_r', 'spinal_extensors_l', 'forearm_flexors_r', 'glute_max_r', 'glute_max_l'] },
  activation: B.act({ ant_deltoid_r: [0.25, 0.8, [[0.9, 2.2]]], lat_deltoid_r: [0.15, 0.65, [[1.3, 2.5]]], triceps_r: [0.15, 0.75, [[1.5, 2.7]]], upper_traps_r: [0.15, 0.55, [[1.6, 2.7]]], serratus_r: [0.15, 0.55, [[1.5, 2.7]]],
    obliques_l: [0.2, 0.45, [[1, 3.5]]], core: [0.3, 0.5, [[0.8, 4]]], forearm_flexors_r: [0.35, 0.45, [[0.8, 4.4]]], glute_max_r: [0.2, 0.35, [[0.9, 3.5]]], glute_max_l: [0.2, 0.35, [[0.9, 3.5]]] }, DUR),
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.8, to: 2.2, label: 'Straight up past the face' }, { id: 'elbowAngle', kind: 'jointAngle', joint: 'elbow_r', normBand: [0, 20], label: 'Elbow locked at the top' }],
  checks: { stillJoints: ['ankle_r', 'ankle_l', 'toe_r', 'toe_l', 'pelvis'], plantedContacts: ['leg_r', 'leg_l'] },
});
const { arms: a0, base, ex: src } = B.pressArms();
const rack = B.handsHip(base);
const env = (k, d) => (process.env[k] ? JSON.parse(process.env[k]) : d);
// Rack (GYM-242 review): the captured push press rack holds the fist out ahead of the shoulder with the forearm pointing
// forward, so the bell stood out in front of the chest. Re-solved here: elbow down and tucked in front of the ribs, forearm
// near vertical, fist at the collarbone with the palm facing in; the bell (turned onto the back of the forearm, below)
// then rests against the outside of the forearm and upper arm.
const CB = require('./families/eq-cable');
const W0r = L.fk(rack, src.contacts), S0 = W0r.shoulder_r.p;
const RACK_G = env('RACK_G', [14, 6, -10]), RACK_E = L.V.scale(L.V.norm(env('RACK_E', [0.25, -0.95, -0.1])), L.UA); // grip point from the shoulder [fwd, up, out] (cm), elbow direction from it
const rackArm = (() => {
  const q = CB.armR(setArmR(clone(rack), a0.rack), src.contacts, { grip: L.V.add(S0, RACK_G), elbow: L.V.add(S0, RACK_E), wElbow: 1.5, palm: env('RACK_PALM', [0.25, 0.1, -1]), wPalm: 2, wGrip: 4, guess: { plane: 20, elev: 25, axial: 60, pron: 80, flex: 135 } });
  if (process.env.DBG) console.log('rack err', JSON.stringify(q.__err), JSON.stringify(q.ch.shoulder_r), JSON.stringify(q.ch.elbow_r), JSON.stringify(q.ch.wrist_r));
  return { sc: clone(a0.rack.sc), shoulder: q.ch.shoulder_r, elbow: q.ch.elbow_r, wrist: q.ch.wrist_r };
})();
function setArmR(p, ch) { return B.setArm(p, 'r', ch); }
setArmR(rack, rackArm);
const arms = Object.assign({ rack: rackArm }, B.pressKeys(rack, { p1: env('P1', [22, 12, 18]), p2: env('P2', [8, 34, 8]) }));
const mk = (n) => B.setArm(clone(rack), 'r', arms[n]);
const poses = { rack, p1: mk('p1'), p2: mk('p2'), lock: mk('lock'), lockHold: mk('lockHold') };
const keyframes = B.keysFrom([[0, 'rack'], [0.8, 'rack'], [1.3, 'p1'], [1.8, 'p2'], [2.2, 'lock'], [2.45, 'lockHold'], [2.7, 'lock'], [3.3, 'p2'], [3.9, 'p1'], [4.4, 'rack'], [5.0, 'rack']]);
// Bell on the back of the forearm (GYM-242 review): the held bell is turned about its handle from the back of the hand toward
// the forearm (src/gear/b8-11-kbtilt.js params.tilt), so it rests against the forearm in the rack and hangs behind the
// wrist at lockout instead of standing out in front of the fist or on top of it.
const TILT = +(process.env.TILT ?? 60);
const ex = B.T.finishRef(B.T.modOf(meta, src.contacts, poses, keyframes, [{ ...B.kbR('r'), params: { tilt: TILT } }]));
const Wr = L.fk(poses.rack, src.contacts), Wl = L.fk(poses.lock, src.contacts);
const elev = (W) => Math.round(L.V.angle(L.V.sub(W.elbow_r.p, W.shoulder_r.p), [0, -1, 0]));
const set = B.T.setKin(ex);
set('Rack', 'setup', 'Right fist in front of the shoulder, bell on the back of the forearm, elbow tucked; left hand on the hip'); set('Rack', 'peak', 'The bell returns here after each rep');
set('Shoulder elevation', 'setup', `≈${elev(Wr)}° in the rack`); set('Shoulder elevation', 'peak', `≈${elev(Wl)}° at lockout, elbow ≈${Math.round(poses.lock.ch.elbow_r.flex)}° from straight`);
set('Legs and trunk', 'setup', 'Standing tall, knees nearly straight'); set('Legs and trunk', 'peak', 'Unchanged');
set('Tempo', 'setup', 'Rack 0.8 s'); set('Tempo', 'peak', '1.4 s up, 0.5 s lockout, 1.7 s down');
B.done(ex, 'Kettlebell Strict Press', { planted: ['leg_r', 'leg_l'], kbs: [{ side: 'r', grip: 'rack', skip: /^(hand|thumb|forearm|upperarm|deltoid)_r$/ }] }, { name: 'shoulderLineIncl', pad: 4 });
