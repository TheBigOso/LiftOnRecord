// Cable Half Kneeling External Rotation Press: half
// kneeling (right knee down under the hip, toes tucked; left foot flat in front, knee at about 90 degrees: both legs
// planted) facing a pulley set at shoulder height, trunk tall, left hand on the hip. The right hand holds a D-handle with
// the upper arm out at shoulder height in the scapular plane and the elbow bent 90 degrees, forearm pointing at the
// pulley. The shoulder turns out until the forearm is vertical (palm forward), then the hand presses overhead; the
// return reverses the path (lower to 90/90, rotate back). Authored right (the player mirrors it). Family b7-06.js.
const L = require('./lib');
const { r1 } = L;
const S2 = require('./families/b4-shoulders2');
const KN = require('./families/b4-shoulders3');
const K = require('./families/b7-06');

const ID = 'cable-half-kneeling-external-rotation-press';
const meta = K.writeMeta({
  id: ID, name: 'Cable Half Kneeling External Rotation Press', url: '',
  aliases: ['Half-kneeling cable 90/90 external rotation to press', 'Cable Cuban press, half kneeling, one arm', 'Half-kneeling cable rotate and press'],
  bodyPart: 'Shoulders (rotator cuff, deltoids)', secondary: ['Upper back (trapezius)', 'Core', 'Hips (stability)'], equipment: ['Cable machine', 'D-handle'],
  difficulty: 'Intermediate', mechanics: 'Compound (rotate and press)', plane: 'Multiplanar', uni: true,
  muscles: { target: ['infraspinatus*', 'ant_deltoid*'], synergist: ['post_deltoid*', 'lat_deltoid*', 'triceps*', 'upper_traps*', 'serratus*'], stabilizer: ['rhomboids_midtrap*', 'core', 'obliques*', 'glute_max*', 'forearm_flexors*'] },
  notes: { infraspinatus: 'Prime mover of the turn: rotates the shoulder out against the cable from the front (Reinold 2004).', ant_deltoid: 'Drives the press overhead.', post_deltoid: 'Helps the external rotation and holds the arm up.', lat_deltoid: 'Holds the arm at shoulder height and helps the press.', triceps: 'Straightens the elbow in the press.', upper_traps: 'Upward rotation of the shoulder blade overhead.', serratus: 'Upward rotation and holds the shoulder blade to the ribs.', rhomboids_midtrap: 'Set the shoulder blade back for the turn.', core: 'Half kneeling: keeps the ribs down and the trunk tall.', obliques: 'Resist the trunk turning toward the pulley.', glute_max: 'The down-side glute keeps the hip extended under the trunk.', forearm_flexors: 'Grip the handle.' },
  breathing: ['Breathe out through the rotation and press, breathe in on the way back.', 'About 2 s rotate and press, short hold, 2.5 s back'],
  rx: ['2-3 per arm', '8-12', '2-0.4-2.5-0.5 (rotate and press, hold, back, pause; seconds)', '2-3 times a week', 'Add reps before load; light loads only'],
  phases: [
    ['setup', '90/90, forearm to the pulley', 0.5, 'Half kneel facing a pulley at shoulder height, right knee down, left foot in front. Upper arm out at shoulder height, elbow bent 90 degrees, forearm pointing at the pulley; left hand on the hip.'],
    ['rotate_press', 'Turn out, then press', 2.0, 'Breathe out, turn the shoulder out until the forearm is vertical, then press the handle overhead.'],
    ['top', 'Arm overhead', 0.4, 'Brief hold with the arm long overhead, ribs down.'],
    ['return', 'Lower and turn back', 2.5, 'Lower back to 90/90, then let the forearm turn forward under control.'],
    ['reset', 'Pause, cable taut', 0.5, 'Short pause with the forearm toward the pulley, then repeat; switch sides after the set.'],
  ],
  efforts: [0.15, 0.8, 0.9, 0.6, 0.15],
  mistakes: [['Dropping the elbow during the turn', 'Keep the elbow at shoulder height until the forearm is vertical.'], ['Arching the lower back to press', 'Squeeze the down-side glute and keep the ribs down.'], ['Using a heavy stack', 'The rotator cuff limits the load: choose a light weight.'], ['Rushing the way back', 'Control the forward turn in about 1 s.']],
  kin: [['External rotation', 'Forearm from pointing forward (horizontal) to vertical at 90 degrees of elevation; Reinold 2004 reported high infraspinatus activity in external rotation exercises', ['reinold2004']], ['Shoulder elevation', 'About 85-90 degrees in the turn, about 160 degrees at the top of the press (clinical opinion)'], ['Elbow flexion', 'About 90 degrees in the turn, nearly straight at the top (clinical opinion)'], ['Half kneeling', 'Down knee under the hip, front knee about 90 degrees, trunk tall (clinical opinion)'], ['Cable', 'Pulley in front at about shoulder height (clinical opinion)'], ['Tempo', 'Slow and controlled (clinical opinion)']],
  sources: ['reinold2004', 'saeterbakken2012'],
  safety: { cautions: ['Pain or clicking in the turn: shorten the rotation and keep the load very light.', 'Use a pad under the down knee.'], modify: ['Stop after the rotation (no press).', 'Standing version if kneeling is uncomfortable.'], regressions: ['Band external rotation at 90 degrees.', 'Side-lying dumbbell external rotation.'], progressions: ['Slower return (3 s).', 'Tall kneeling version.'] },
  measure: ['kneeFlexion', 80, 120], cameraOver: { threeQuarter: { yaw: 50, pitch: 14, label: '3/4' } },
});

const hk = KN.halfKneel({ down: 'r', toePitch: 80, frontKnee: 90, width: 10, thigh: 4 });
const base = S2.leftOnHip(hk.pose);
const S = L.fk(base, hk.contacts).shoulder_r.p;
const ANCHOR = [r1(S[0] + 110), r1(S[1] - 2), r1(S[2] - 5)];
const A = { plane: 25, elev: 85, axial: 0, flex: 90, pron: 90, sc: [4, 2] }, Bk = { plane: 30, elev: 86, axial: -85, flex: 90, pron: 90, sc: [-6, 4] }, Ck = { plane: 32, elev: 160, axial: -85, flex: 12, pron: 90, sc: [-2, 12] };
const keys = K.seq((f) => K.setArm(L.clone(base), 'r', K.through([[0, A], [0.45, Bk], [1, Ck]], f)), 10);
const ex = K.assemble(meta, hk.contacts, keys, [K.tower(ANCHOR, [10, 14]), K.handle(ANCHOR)], { linear: true });
const rep = K.check(ID, ex, { minLine: 1, items: [K.handleClear('r')] });
const W0 = L.fk(keys[0], hk.contacts), Wm = L.fk(keys[4], hk.contacts), Wt = L.fk(keys[10], hk.contacts);
const foreUp = (W) => L.V.angle(L.V.sub(W.wrist_r.p, W.elbow_r.p), [0, 1, 0]);
K.fill(ex, {
  'External rotation': [`Forearm ${K.deg(foreUp(W0))} from vertical (toward the pulley)`, `Forearm ${K.deg(foreUp(Wm))} from vertical after the turn`],
  'Shoulder elevation': [K.deg(K.humElev(W0)), `${K.deg(K.humElev(Wt))} at the top of the press`], 'Elbow flexion': [K.deg(K.elbowAng(W0)), K.deg(K.elbowAng(Wt))],
  'Half kneeling': [`Front knee ${K.deg(hk.info.kneeU)}, down knee ${K.deg(hk.info.kneeD)}`, 'Unchanged'],
  Cable: [`Pulley ${ANCHOR[1]} cm high, ${Math.round(ANCHOR[0] - S[0])} cm in front`, `Clear of the body by at least ${rep.lines.handle_r.d} cm`], Tempo: K.tempoText(meta),
});
console.log(K.summary('Cable Half Kneeling External Rotation Press', ex, rep));
