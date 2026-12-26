// Band Standing Single Arm Chest Fly: standing in a
// staggered stance (right foot forward, knees soft, planted leg contacts) with the back to a rack, left hand on the hip.
// One band is looped round the right rack upright behind the lifter at about shoulder height. From the right arm out to
// the side at shoulder height (a little behind the body line, elbow bent about 20 degrees, palm forward) the arm hugs
// forward in a wide arc until the hand reaches the midline in front of the chest, then opens again under control. The
// elbow angle stays fixed (a fly, not a press) and the trunk stays square against the one-sided pull. authoredSide
// 'right' (the player mirrors it). One-arm copy of b6-10 flyModule in build/families/b8-09.js singleFly.
const B8 = require('./families/b8-09');
const { V } = require('./lib');
const meta = B8.cloneMeta('band-chest-fly', 'band-standing-single-arm-chest-fly', {
  name: 'Band Standing Single Arm Chest Fly', aliases: ['One-arm standing band fly', 'Single-arm band chest fly', 'Standing unilateral band fly'],
  ref: B8.gv(19561, 'band-standing-single-arm-chest-fly-male', 'Band Standing Single Arm Chest Fly'),
  equipment: ['Resistance band', 'Rack (band anchor)'], laterality: 'Unilateral', authoredSide: 'right', plane: 'Transverse',
  muscles: { target: ['pec_r'], synergist: ['ant_deltoid_r', 'biceps_r'], stabilizer: ['serratus_r', 'forearm_flexors_r', 'infraspinatus_r', 'obliques*', 'core'], lengthened: ['pec_r'] },
  effort: [0.3, 0.9, 1, 0.6, 0.3],
  notes: { pec_r: 'Main mover: brings the arm across the body (horizontal adduction). Dumbbell flyes gave pectoral activity similar to the bench press (Solstad 2020).', ant_deltoid_r: 'Assists horizontal adduction.', biceps_r: 'Holds the slight elbow bend against the band (Solstad 2020).', serratus_r: 'Keeps the shoulder blade against the rib cage.', forearm_flexors_r: 'Grip the band.', infraspinatus_r: 'Rotator cuff: steadies the shoulder at the open position (clinical opinion).', obliques: 'Stop the trunk turning toward the working arm (clinical opinion).', core: 'Keeps the trunk still against the one-sided pull (clinical opinion).' },
  cues: ['Loop a band round the rack upright behind your right side at about shoulder height. Staggered stance, knees soft, chest up, left hand on the hip; band end in the right hand, arm out to the side at shoulder height, elbow slightly bent, palm forward.',
    'Breathe out and hug the arm forward in a wide arc until the hand is in front of the middle of the chest; keep the elbow bend fixed.',
    'Hand at the midline, shoulder down; squeeze the chest without turning the trunk.',
    'Breathe in and let the band draw the arm back out to the side, stopping with the hand level with the shoulder.'],
  mistakes: [['Bending and straightening the elbow (turning the fly into a press)', 'Lock the elbow angle and move only at the shoulder.'], ['Twisting the trunk toward the working arm', 'Keep the chest square; brace the trunk.'], ['Letting the hand drift behind the body at the open position', 'Stop with the hand about level with the shoulder.'], ['Shrugging or rolling the shoulder forward', 'Keep the chest up and the shoulder down.']],
  kin: [['Horizontal adduction', 'Arm from out to the side (about level with the body) to the midline in front of the chest (clinical opinion)']],
  rx: ['2-3', '10-15 per side', '1-0.4-2-0.4 (in-squeeze-out-pause, seconds)', '1-3 times a week', 'Stronger band, or step farther from the rack'],
});
B8.singleFly(meta, {
  d0: V.norm([-0.12, -0.05, 1]), d1: V.norm([1, -0.08, -0.38]),
  hint0: [-1, -0.45, 0], hint1: [0, -0.45, 1], lean: 4, rackX: -30,
  rows: (set, { Wb, Wt }) => {
    const hAbd = (W) => { const u = V.sub(W.wrist_r.p, W.shoulder_r.p); return Math.round(Math.abs(Math.atan2(u[0], u[2]) / Math.PI * 180)); };
    set('Horizontal adduction', 'setup', `Arm ≈${hAbd(Wb)}° behind the frontal plane, hand at shoulder height`);
    set('Horizontal adduction', 'peak', `Hand at the midline in front of the chest (${Math.round(Wt.wrist_r.p[2])} cm from it)`);
    set('Arm height', 'setup', 'About shoulder height'); set('Arm height', 'peak', 'About shoulder height');
  },
});
