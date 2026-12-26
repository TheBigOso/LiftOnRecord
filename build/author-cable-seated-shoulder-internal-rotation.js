// Cable Seated Shoulder Internal Rotation: sitting
// tall on the end of a flat bench, feet flat (planted leg contacts), side-on to a cable tower on the right with the pulley
// at elbow height. The right hand holds a D-handle, the elbow bent 90 degrees and tucked at the side; the left hand rests
// on the left hip. With the upper arm still (the elbow does not move), the forearm swings in from about 50 degrees out to
// the right to across the stomach (about 40 degrees past straight ahead), then back out under control. The cable runs from
// the hand out to the right. Authored right (the player mirrors the clip and the tower for the left arm). Family
// build/families/b8-31.js sideRotation (the kneeling external rotation's arm solve on a seated base).
const L = require('./lib');
const K = require('./families/b8-31');
const H = require('./families/hips');
const S3 = require('./families/b4-shoulders3');
const C = require('./families/eq-cable');
const M = K.M;
const ID = 'cable-seated-shoulder-internal-rotation';
const meta = M.meta({
  id: ID, name: 'Cable Seated Shoulder Internal Rotation', aliases: ['Seated cable internal rotation', 'Cable internal rotation sitting, elbow at the side', 'Seated cable IR'],
  ref: K.ref('', 'Cable Seated Shoulder Internal Rotation'),
  bodyPart: 'Chest (pectoral) and rotator cuff', secondary: ['Back (lats)', 'Shoulders (front deltoid)'], difficulty: 'Beginner',
  mechanics: 'Isolation (shoulder internal rotation, arm at the side)', plane: 'Transverse', laterality: 'Unilateral', side: 'right',
  equipment: ['Cable machine (pulley at elbow height)', 'D-handle', 'Flat bench'],
  muscles: { target: ['pec_r', 'lats_r'], synergist: ['ant_deltoid_r'], stabilizer: ['infraspinatus_r', 'rhomboids_midtrap_r', 'core', 'obliques_l', 'forearm_flexors_r'], lengthened: ['pec_r'] },
  notes: { pec_r: 'Rotates the arm in across the stomach (subscapularis, the deep internal rotator of the cuff, works with it).', lats_r: 'Rotates the arm in.', ant_deltoid_r: 'Helps rotate the arm in.', infraspinatus_r: 'Brakes the return out and centres the shoulder.', rhomboids_midtrap_r: 'Keep the shoulder blade set back.', core: 'Holds the trunk upright and square.', obliques_l: 'Resist the trunk turning toward the pulley.', forearm_flexors_r: 'Grip the handle.' },
  breathing: ['Breathe out as you rotate in, breathe in as the forearm swings back out.', 'About 1.5 s in, short hold, about 2 s out'],
  rx: ['2-3', '12-15 per side', '1.5-0.5-2-0.5 (in-hold-out-pause, seconds)', '2-3 times a week (shoulder health)', 'Add reps, then a small load step'],
  sources: ['impinge2014'],
  phases: M.PULL([
    'Sit tall side-on to the pulley (on your right), feet flat; elbow bent 90 degrees and tucked at your side, forearm out to the right, handle in the hand. Left hand on the hip.',
    'Breathe out and rotate the forearm in across the stomach, the elbow staying at your side.',
    'Hold briefly with the forearm across the stomach and the chest tall.',
    'Breathe in and let the forearm swing back out under control.',
    'Pause with the forearm out and the cable taut, then rotate in again.',
  ], { t: [0.5, 1.5, 0.5, 2.0, 0.5], labels: ['Forearm out', 'Rotate in', 'Hold', 'Return under control', 'Pause'], effort: [0.3, 0.9, 1, 0.6, 0.3] }),
  mistakes: [['Elbow leaving the side', 'Keep the elbow tucked by the ribs (a small towel between elbow and ribs helps).'], ['Turning the trunk to move the handle', 'Sit square; only the forearm moves.'], ['Rolling the shoulder forward at the end', 'Keep the chest open and the shoulder blade back.'], ['Letting the cable snap the forearm out', 'Return slowly.']],
  kin: [['Upper arm', 'Hanging by the side, elbow tucked and still (clinical opinion)'], ['Internal rotation', 'From about 45-60 degrees of external rotation to the forearm across the stomach (clinical opinion)'], ['Elbow flexion', 'Fixed at about 90 degrees (clinical opinion)'], ['Cable', 'Pulley at elbow height on the working side, cable square to the forearm in mid-range (mechanics)'], ['Tempo', 'Slow and controlled, about 1.5-2 s each way (clinical opinion)']],
  safety: { cautions: ['Stop if sharp pain, numbness or tingling occurs.', 'Use a light load; this is control work for the shoulder, not a strength lift (shoulder pain is common in recreational weight trainers, J Strength Cond Res 2014).'], modify: ['Smaller range out if the front of the shoulder is sore.'], regressions: ['Band version.', 'Standing version with a lighter load.'], progressions: ['Slower 3 s return.', '90/90 internal rotation (arm at shoulder height).'] },
  camera: 'front', planted: ['leg_r', 'leg_l'], measure: 'trunkFlexion',
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.5, to: 2.0, label: 'Forearm swings in, elbow still' }],
});
const s = S3.seatedFlat({ seatH: 45, stance: 16 });
const { ex, rep, ANCHOR, foreAng, Ws, We, drift } = K.sideRotation(ID, meta, { st: s, rot: [50, 30, 10, -10, -28, -40], anchorAt: (g0, g1) => [(g0[0] + g1[0]) / 2 + 2, g0[1], 85], towerOffset: [0, 12], extraProps: [s.bench.prop] });
const set = H.setKin(ex), d = K.d;
set('Upper arm', 'setup', `${d(S3.humElev(Ws))} from the trunk, elbow at the side`); set('Upper arm', 'peak', `Unchanged (elbow moves ${drift.toFixed(2)} cm over the loop)`);
set('Internal rotation', 'setup', `Forearm ${d(foreAng(Ws))} out from straight ahead`); set('Internal rotation', 'peak', `Forearm ${d(Math.abs(foreAng(We)))} across the body (range ${d(foreAng(Ws) - foreAng(We))})`);
set('Elbow flexion', 'setup', d(C.elbowAng(Ws))); set('Elbow flexion', 'peak', d(C.elbowAng(We)));
set('Cable', 'setup', `Pulley on the right at ${ANCHOR[1]} cm (elbow height)`); set('Cable', 'peak', `Clear of the body by at least ${rep.line.d} cm`);
set('Tempo', 'setup', 'Pause 0.5 s, forearm out'); set('Tempo', 'peak', '1.5 s in, 0.5 s hold, 2 s out');
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}`);
