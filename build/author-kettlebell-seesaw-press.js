// Kettlebell Seesaw Press:
// standing tall, feet about hip width, a kettlebell racked at each shoulder (grip
// 'rack', elbows tucked). The right bell is pressed to lockout; then, like a seesaw, the right bell comes down as the left
// goes up, so the two pass each other at the face; the left bell is lowered back to the rack to finish the loop. No leg
// drive, trunk tall and square. Both feet planted. Alternating arms (one rep each side per loop). The rack and press arm
// keys are re-solved on the double push press standing pose with the bell clearing the face (build/families/b8-11.js
// pressKeys); the left arm uses the same channels (the rig mirrors channels by side).
const L = require('./lib');
const { clone } = L;
const B = require('./families/b8-11');
const PH = [['setup', 'Both bells racked', 0, 0.6, 'inhale'], ['right', 'Press the right bell', 0.6, 1.8, 'exhale'], ['hold', 'Right lockout', 1.8, 2.1, 'natural'],
  ['switch', 'Seesaw: right down, left up', 2.1, 3.6, 'exhale'], ['hold2', 'Left lockout', 3.6, 3.9, 'natural'], ['lower', 'Lower the left bell', 3.9, 5.1, 'inhale'], ['reset', 'Rack', 5.1, 5.6, 'natural']];
const DUR = 5.6;
const meta = B.meta('kettlebell-double-push-press', {
  id: 'kettlebell-seesaw-press', name: 'Kettlebell Seesaw Press', phases: PH, duration: DUR,
  aliases: ['Kettlebell see-saw press', 'Alternating double kettlebell press', 'Double kettlebell alternating strict press'],
  exercise: { laterality: 'Alternating', authoredSide: 'bilateral', type: 'Strength', difficulty: 'Intermediate', bodyPart: 'Shoulders', secondaryBodyParts: ['Upper arms (triceps)', 'Core (obliques)', 'Upper back'] },
  cues: [
    'Feet about hip width, both kettlebells racked: fists in front of the collarbones, elbows tucked, wrists straight.',
    'Brace and press the right bell straight up; the left stays tight in the rack.',
    'Lock out the right arm, biceps by the ear.',
    'Seesaw: lower the right bell as the left goes up; they pass at the face. Stay square, no side lean.',
    'Lock out the left arm.',
    'Lower the left bell back to the rack under control.',
    'Re-brace with both bells racked and repeat.',
  ],
  mistakes: [
    ['Leaning away from the pressing arm', 'Squeeze the glutes and brace the obliques; shoulders stay level.'],
    ['Using the legs', 'No knee dip: the arms do the work.'],
    ['Racked elbow drifting forward', 'Keep the waiting bell tight in the rack, elbow tucked.'],
    ['Bell flopping onto the wrist', 'Keep the wrist straight, handle deep in the palm.'],
  ],
  safety: { cautions: ['Stop if sharp pain, a pinching feeling in the shoulder, numbness or tingling occurs.', 'The kettlebell load is user-chosen: pick bells you can press with control.'], modify: ['Shoulder discomfort overhead: palms facing in, stop at the top of the head.'], regressions: ['Kettlebell strict press (one bell).', 'Half-kneeling kettlebell press.'], progressions: ['Heavier bells.', 'Double kettlebell strict press.'] },
  prescription: { sets: '3-4', reps: '5-8 per arm', tempo: 'Controlled, about 1.2 s up and 1.2 s down', rest: '60-120 s', load: 'User-chosen pair of kettlebells; leave 1-3 reps in reserve', progression: 'Add reps, then heavier bells; then the double strict press' },
  breathing: { pattern: 'Breathe in with both bells racked, short breaths out as each arm passes the face, keep the brace.', cadence: 'About 1.2 s per press, 1.5 s for the seesaw switch' },
  kinematics: [['Rack', 'Bells on the backs of the forearms in front of the shoulders, elbows down (clinical opinion)'], ['Shoulder elevation at lockout', 'Arm fully extended overhead, the bell stacked over the shoulder and hip (clinical opinion)'], ['Trunk', 'Square and upright; the opposite obliques resist the lean (clinical opinion)'], ['Tempo', 'Controlled, no leg drive (clinical opinion)']],
  muscles: { target: B.both(['ant_deltoid', 'lat_deltoid', 'triceps']), synergist: B.both(['upper_traps', 'serratus']), stabilizer: ['core', ...B.both(['obliques', 'spinal_extensors', 'forearm_flexors', 'glute_max'])] },
  activation: B.act({ ant_deltoid_r: [0.25, 0.8, [[0.7, 1.9], [2.1, 2.8]]], ant_deltoid_l: [0.25, 0.8, [[2.4, 3.9], [3.9, 4.6]]], lat_deltoid_r: [0.15, 0.65, [[1.1, 2.1]]], lat_deltoid_l: [0.15, 0.65, [[3.0, 4.1]]],
    triceps_r: [0.15, 0.75, [[1.3, 2.3]]], triceps_l: [0.15, 0.75, [[3.1, 4.1]]], upper_traps_r: [0.15, 0.5, [[1.4, 2.4]]], upper_traps_l: [0.15, 0.5, [[3.2, 4.2]]], serratus_r: [0.15, 0.5, [[1.3, 2.3]]], serratus_l: [0.15, 0.5, [[3.1, 4.1]]],
    obliques_l: [0.2, 0.45, [[0.8, 2.6]]], obliques_r: [0.2, 0.45, [[2.8, 4.6]]], core: [0.3, 0.5, [[0.6, 5.1]]], forearm_flexors_r: [0.4, 0.45, [[0.6, 5.1]]], forearm_flexors_l: [0.4, 0.45, [[0.6, 5.1]]], glute_max_r: [0.2, 0.3, [[0.6, 5.1]]], glute_max_l: [0.2, 0.3, [[0.6, 5.1]]],
    spinal_extensors_r: [0.15, 0.3, [[0.6, 5.1]]], spinal_extensors_l: [0.15, 0.3, [[0.6, 5.1]]] }, DUR),
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.6, to: 1.8, label: 'Straight up past the face' }, { id: 'elbowAngle', kind: 'jointAngle', joint: 'elbow_r', normBand: [0, 20], label: 'Elbow locked at the top' }],
  checks: { stillJoints: ['ankle_r', 'ankle_l', 'toe_r', 'toe_l', 'pelvis'], plantedContacts: ['leg_r', 'leg_l'] },
});
const { arms: a0, base, ex: src } = B.pressArms();
const arms = Object.assign({ rack: a0.rack }, B.pressKeys(base));
const mk = (r, l) => B.setArm(B.setArm(clone(base), 'r', arms[r]), 'l', arms[l]);
const poses = { rack: mk('rack', 'rack'), r1: mk('p1', 'rack'), r2: mk('p2', 'rack'), rL: mk('lock', 'rack'), rH: mk('lockHold', 'rack'),
  s1: mk('p2', 'p1'), s2: mk('p1', 'p2'), lL: mk('rack', 'lock'), lH: mk('rack', 'lockHold'), l2: mk('rack', 'p2'), l1: mk('rack', 'p1') };
const keyframes = B.keysFrom([[0, 'rack'], [0.6, 'rack'], [1.0, 'r1'], [1.4, 'r2'], [1.8, 'rL'], [1.95, 'rH'], [2.1, 'rL'], [2.6, 's1'], [3.1, 's2'], [3.6, 'lL'], [3.75, 'lH'], [3.9, 'lL'],
  [4.3, 'l2'], [4.7, 'l1'], [5.1, 'rack'], [5.6, 'rack']]);
const ex = B.T.finishRef(B.T.modOf(meta, src.contacts, poses, keyframes, [B.kbR('r'), B.kbR('l')]));
const Wr = L.fk(poses.rack, src.contacts), Wl = L.fk(poses.rL, src.contacts);
const elev = (W) => Math.round(L.V.angle(L.V.sub(W.elbow_r.p, W.shoulder_r.p), [0, -1, 0]));
const set = B.T.setKin(ex);
set('Rack', 'setup', 'Fists in front of the shoulders, bells on the backs of the forearms, elbows tucked'); set('Rack', 'peak', 'The waiting bell stays here');
set('Shoulder elevation', 'setup', `≈${elev(Wr)}° in the rack`); set('Shoulder elevation', 'peak', `≈${elev(Wl)}° at lockout, elbow ≈${Math.round(poses.rL.ch.elbow_r.flex)}° from straight`);
set('Trunk', 'setup', 'Upright'); set('Trunk', 'peak', 'Unchanged (no side lean)');
set('Tempo', 'setup', 'Rack 0.6 s'); set('Tempo', 'peak', '1.2 s right press, 1.5 s seesaw switch, 1.2 s left lowering');
const SK = (s) => new RegExp(`^(hand|thumb|forearm|upperarm|deltoid)_${s}$`);
const out = B.done(ex, 'Kettlebell Seesaw Press', { planted: ['leg_r', 'leg_l'], kbs: [{ side: 'r', grip: 'rack', skip: SK('r') }, { side: 'l', grip: 'rack', skip: SK('l') }] }, { name: 'shoulderLineIncl', pad: 4 });
// the two bells must not pass through each other when they cross at the face
const EQ = B.EQ; let gap = 1e9; { const tl = L.R.buildTimeline(ex); for (let i = 0; i <= 400; i++) { const W = L.R.evalPose(L.rig, tl.pose((i / 400) * DUR), ex.contacts), a = EQ.kettlebellAt(W, 'r', { grip: 'rack' }), b = EQ.kettlebellAt(W, 'l', { grip: 'rack' }); gap = Math.min(gap, L.V.len(L.V.sub(a.c, b.c)) - a.r - b.r); } }
console.log(`  bell gap ${gap.toFixed(1)}`); if (gap < 0) { console.error('FAIL bells overlap'); process.exitCode = 1; }
