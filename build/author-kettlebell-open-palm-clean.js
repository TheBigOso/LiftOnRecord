// Kettlebell Open Palm Clean:
// a one-arm kettlebell clean drill. From standing with the bell in the right hand
// in front of the thigh, hinge to the hang, drive the hips so the bell floats up close to the body, slip the hand around
// the handle and receive the bell in the rack (bell on the back of the forearm, elbow on the ribs, soft knees), stand tall
// and open the palm: the fingers relax and the bell rests on the forearm and the heel of the hand, then re-grip and drop
// the bell back to the hang with a hinge. The left arm stays relaxed at the side. Feet planted. Unilateral, authored on
// the right (the player mirrors). Copied from author-kettlebell-clean-and-push-press.js (b4-power clean keys and chain,
// grip 'rack' for the whole loop) without the press. The open palm itself is a finger action the rig does not draw
// (the hand stays closed on the handle); the cues describe it.
const L = require('./lib');
const { V, r1, clone } = L;
const P = require('./families/b4-power');
const H = require('./families/hips');
const T = require('./families/b7-10');
const B = require('./families/b8-11');
const PH = [['setup', 'Stand, bell in the right hand', 0, 0.5, 'inhale'], ['hinge', 'Hinge to the hang', 0.5, 1.32, 'hold'], ['explode', 'Drive the hips', 1.32, 1.63, 'hold'], ['catch', 'Receive in the rack', 1.63, 2.02, 'exhale'],
  ['stand', 'Stand tall, open the palm', 2.02, 3.25, 'natural'], ['lower', 'Re-grip, drop to the hang', 3.25, 4.4, 'inhale'], ['reset', 'Stand', 4.4, 5.0, 'natural']];
const meta = B.meta('kettlebell-clean-and-push-press', {
  id: 'kettlebell-open-palm-clean', name: 'Kettlebell Open Palm Clean', phases: PH, duration: 5.0,
  aliases: ['Kettlebell open-hand clean', 'Open palm kettlebell clean drill', 'One-arm kettlebell clean (open palm rack)'],
  exercise: { type: 'Power (clean)', bodyPart: 'Hips, thighs and upper back (weightlifting)', secondaryBodyParts: ['Upper back (trapezius)', 'Forearms', 'Shoulders'] },
  cues: ['Stand with feet hip width, a kettlebell in the right hand in front of the thigh, left arm relaxed.',
    'Hinge the hips back to the hang, bell between the knees, back flat.',
    'Drive the hips and legs hard; the bell floats up close to the body, elbow bending.',
    'Slip the hand around the handle and receive the bell softly in the rack, knees soft.',
    'Stand tall, elbow on the ribs, and open the palm: the bell rests on the forearm, fingers relaxed.',
    'Close the hand on the handle again and drop the bell back to the hang with a hinge.',
    'Stand tall and repeat; switch arms after the set.'],
  mistakes: [['Bell crashing onto the forearm', 'Slip the hand around the handle early and keep the bell close to the body.'], ['Squeezing the handle in the rack', 'Open the palm: the bell rests on the forearm, the hand relaxes.'], ['Elbow away from the ribs in the rack', 'Rest the elbow on the hip and ribs so the legs carry the bell.'], ['Pulling with the arm', 'The hip drive moves the bell; the arm guides it.']],
  safety: { regressions: ['Kettlebell deadlift.', 'Kettlebell swing.'], progressions: ['Kettlebell clean (closed grip).', 'Kettlebell clean and press.', 'Double kettlebell clean.'] },
  prescription: { sets: '3-5', reps: '5-8 per arm', tempo: 'Explosive up, controlled drop', load: 'User-chosen kettlebell; light enough to receive softly in the rack', progression: 'Smoother racks, then a heavier bell, then double cleans' },
  breathing: { pattern: 'Breathe in at the top, brace through the hinge, breathe out sharply as the bell lands in the rack, breathe in the rack.', cadence: 'About 0.8 s hinge, 0.7 s drive and rack, 1.2 s in the rack' },
  kinematics: [['Catch', 'Bell received in the rack with soft knees (clinical opinion)'], ['Rack', 'Elbow on the ribs, bell on the back of the forearm, palm open (clinical opinion)'], ['Tempo', 'Explosive hip drive, short rack hold (clinical opinion)']],
  muscles: { target: ['glute_max_r', 'glute_max_l', 'hamstrings_r', 'hamstrings_l', 'upper_traps_r'], synergist: ['quads_r', 'quads_l', 'calves_r', 'calves_l', 'biceps_r', 'post_deltoid_r', 'ant_deltoid_r'], stabilizer: ['spinal_extensors_r', 'spinal_extensors_l', 'forearm_flexors_r', 'core', 'obliques_r', 'obliques_l'] },
  activation: B.act({ glute_max_r: [0.15, 0.85, [[1.25, 1.65]]], glute_max_l: [0.15, 0.85, [[1.25, 1.65]]], hamstrings_r: [0.15, 0.75, [[0.9, 1.6], [3.6, 4.2]]], hamstrings_l: [0.15, 0.75, [[0.9, 1.6], [3.6, 4.2]]], upper_traps_r: [0.15, 0.7, [[1.5, 1.8]]],
    quads_r: [0.15, 0.6, [[1.3, 1.6], [1.85, 2.3]]], quads_l: [0.15, 0.6, [[1.3, 1.6], [1.85, 2.3]]], calves_r: [0.1, 0.5, [[1.4, 1.65]]], calves_l: [0.1, 0.5, [[1.4, 1.65]]], biceps_r: [0.15, 0.5, [[1.6, 2.0]]], post_deltoid_r: [0.1, 0.45, [[1.5, 1.8]]], ant_deltoid_r: [0.15, 0.4, [[1.8, 3.2]]],
    spinal_extensors_r: [0.2, 0.6, [[0.8, 1.6], [3.5, 4.3]]], spinal_extensors_l: [0.2, 0.6, [[0.8, 1.6], [3.5, 4.3]]], forearm_flexors_r: [0.3, 0.6, [[0.5, 1.9], [3.2, 4.4]]], core: [0.3, 0.55, [[0.8, 3.2]]], obliques_r: [0.15, 0.4, [[1.3, 3.2]]], obliques_l: [0.15, 0.4, [[1.3, 3.2]]] }, 5.0),
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 1.32, to: 2.02, label: 'Close to the body into the rack' }, { id: 'elbowAngle', kind: 'jointAngle', joint: 'elbow_r', normBand: [120, 150], label: 'Elbow folded in the rack' }],
});

const F = P.makeFamily({ toe: 8, half: 11 });
const Bd = P.cleanBodies(F), A = Object.assign({}, P.CLEAN_ARMS);
const KR = { w: (W) => V.add(W.shoulder_r.p, [15, -6, 0]), elbow: (W) => V.add(W.shoulder_r.p, [8, -26, 4]), thumb: [-1, 0, 0], elbowW: 1 };
for (const k of ['catch', 'absorb', 'rise', 'rack']) A[k] = KR;
A.stand = P.hangKey(4, 4, 5); A.h50 = P.hangKey(4, 4, 5); A.hang = P.hangKey(2, 3, 5);
const flat = Bd.stand.feet;
const K = (name, t, n) => ({ name, t, cfg: Bd[name], arm: A[name], n });
const keys = [K('stand', 0), { same: 'stand', t: 0.5 }, K('h50', 0.85), K('hang', 1.2), { same: 'hang', t: 1.32 }, K('ext', 1.5, 2), K('pull', 1.63, 2), K('turn', 1.74, 1), K('catch', 1.85, 1),
  K('absorb', 2.02), K('rise', 2.45), K('rack', 2.85), { same: 'rack', t: 3.25 }, K('low1', 3.65, 1), K('low2', 4.0, 1), { ref: 'stand', t: 4.4, n: 1 }, { same: 'stand', t: 5.0 }];
const { poses, keyframes, err } = P.chain(F, keys, { both: false });
// left arm relaxed at the side: the standing key's left arm and clavicle in every key (no re-solve)
const LEFT = P.leftRelaxed(poses.stand);
for (const k of Object.keys(poses)) for (const j of ['sc_l', 'shoulder_l', 'elbow_l', 'wrist_l']) poses[k].ch[j] = clone(LEFT.ch[j] || { protract: 2, elevate: -2 });
const ex = T.finishRef(T.modOf(meta, F.contacts, poses, keyframes, [T.kbRack('r')]));
const sc = T.holdScan(ex, [{ type: 'rack', side: 'r', skip: /^(hand|thumb|forearm|upperarm|deltoid)_r$/ }]);
const jump = P.jumps(ex);
const rep = F.report(ex);
const W = (n) => L.fk(poses[n], F.contacts), set = T.setKin(ex);
const Wc = W('absorb'), Wr = W('rack');
set('Catch', 'setup', `Knees ≈${Math.round(P.kneeOf(Wc, 'r'))}°, trunk ≈${Math.round(P.trunkLean(Wc))}° forward`); set('Catch', 'peak', `Bell racked on the forearm, elbow ≈${Math.round(P.B.elbowOf(Wc, 'r'))}°`);
set('Rack', 'setup', `Standing tall, elbow ≈${Math.round(P.B.elbowOf(Wr, 'r'))}°`); set('Rack', 'peak', 'Palm open for about 0.8 s (finger action, not drawn by the rig)');
set('Tempo', 'setup', 'Hinge 0.8 s'); set('Tempo', 'peak', '0.3 s drive, 0.4 s into the rack, 1.2 s in the rack, 1.15 s back to the hang');
console.log(`  err ${JSON.stringify(err)} jump ${JSON.stringify(jump)}`);
B.done(ex, 'Kettlebell Open Palm Clean', { planted: ['leg_r', 'leg_l'], maxJump: 40, kbs: [{ side: 'r', grip: 'rack', skip: /^(hand|thumb|forearm|upperarm|deltoid)_r$/ }] }, { name: 'kneeFlexion', pad: 6 });
