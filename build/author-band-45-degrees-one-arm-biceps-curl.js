// Band 45 degrees One Arm Biceps Curl:
// standing tall, feet about hip width (planted leg contacts), the band
// under the ball of the right foot (anchorJoint toe_r), handle in the right hand. The right upper arm is held raised about
// 45 degrees out to the side (between the side and the front) and stays there; only the elbow bends, curling the
// supinated hand up toward the head, short squeeze, slow lower. The left hand rests at the side. Unilateral, right side
// authored. Built with the standing band curl builder (build/families/b6-11.js standingCurl) with a raised, fixed upper
// arm; the left arm parked and its band removed (build/families/b7-09.js).
const D = require('./families/b7-09');
const F = require('./families/b6-11');
const C = require('./families/b3-curls');
const L = require('./lib');
const ENV = (k, d) => +(process.env[k] ?? d);

const meta = D.mkMeta('band-standing-hammer-curl', {
  id: 'band-45-degrees-one-arm-biceps-curl', name: 'Band 45 degrees One Arm Biceps Curl', url: '',
  aliases: ['Band 45-degree curl', 'One-arm band curl, arm raised 45 degrees', 'Band raised-arm curl'],
  oneSide: true,
  exercise: { bodyPart: 'Upper arms (biceps)', secondaryBodyParts: ['Shoulders', 'Forearms'], laterality: 'Unilateral (right arm authored; switch sides)', authoredSide: 'right', plane: 'Sagittal', muscles: { target: ['biceps_r'], synergist: ['forearm_extensors_r', 'forearm_flexors_r'], stabilizer: ['lat_deltoid_r', 'ant_deltoid_r', 'upper_traps_r', 'core'] } },
  labels: ['Arm raised 45 degrees, straight', 'Curl up', 'Squeeze', 'Lower slowly', 'Straight arm'],
  guideLabels: ['The hand curls up toward the head; the upper arm stays raised', 'Elbow bends through a full range'],
  cues: [
    'Stand on the band with the right foot; raise the right arm about 45 degrees, out between the side and the front, palm up, elbow nearly straight.',
    'Breathe out and curl the hand toward your head; keep the upper arm where it is.',
    'Squeeze the biceps at the top, where the band is tightest; shoulder down, wrist straight.',
    'Breathe in and straighten the elbow slowly against the band; the upper arm stays raised.',
    'Arm straight, keep a little band tension and repeat; switch sides after the set.',
  ],
  mistakes: [
    ['Upper arm dropping as you curl', 'Hold the arm at 45 degrees; use a lighter band if it sinks.'],
    ['Shrugging the shoulder up to the ear', 'Keep the shoulder blade down and back.'],
    ['Leaning away from the band', 'Stand tall and square.'],
    ['Letting the band snap the hand down', 'Take 2-3 s to straighten the elbow.'],
    ['Wrist bending back', 'Keep the wrist in line with the forearm.'],
  ],
  safety: {
    cautions: ['Shoulder pain with the arm raised: lower the arm toward the side or use a lighter band (clinical opinion).', 'Elbow pain: shorten the range and use a lighter band; stop if pain is sharp (clinical opinion).', 'Check the band for nicks or tears before each set and keep the foot firmly on it so it cannot slip out.'],
    modify: ['Arm tires before the biceps: rest the elbow lower, or curl with the arm by the side.'],
    regressions: ['Lighter band.', 'Standing single-arm curl with the elbow by the side.'],
    progressions: ['Stronger band.', 'Slower lowering with a pause at the top.'],
  },
  muscleNotes: {
    biceps_r: 'Prime elbow flexor and supinator; with the arm raised it works at a shorter length than in a curl with the arm by the side.',
    forearm_extensors_r: 'Brachioradialis (mapped to the forearm extensor region) assists the elbow flexion.',
    forearm_flexors_r: 'Hold the handle and keep the wrist straight.',
    lat_deltoid_r: 'Holds the upper arm up at about 45 degrees for the whole set (isometric).',
    ant_deltoid_r: 'Helps hold the raised arm in front of the side.',
    upper_traps_r: 'Supports the raised shoulder girdle.',
    core: 'Keeps the trunk square against the one-sided pull.',
  },
});
const actAdd = (v) => ex0 => ex0;
const PL = ENV('PL', 35), EL = ENV('EL', 45), TW = ENV('TW', 35);
const ex0 = D.capture(() => F.standingCurl(meta, {
  label: '45',
  BOT: { plane: PL, elev: EL, twist: TW, flex: 10, pron: 10 },
  TOP: { plane: PL, elev: EL + 2, twist: TW, flex: 125, pron: 2 },
  tempo: ['Arm raised, straight, 0.6 s', '1.2 s up, 0.3 s squeeze, 2.4 s down'],
}));
const ex = D.rebase(ex0, meta);
// activation curves for the shoulder holders (isometric hold the whole set)
const T = meta.activation.biceps_r.map(([t]) => t);
ex.activation = Object.assign({}, ex.activation, { lat_deltoid_r: T.map((t) => [t, 0.35]), upper_traps_r: T.map((t) => [t, 0.2]) });
D.parkArm(ex, 'l', 'bottom');
// the left arm hangs relaxed (the builder's bottom arm is raised)
D.setArmAll(ex, 'l', { shoulder: { plane: 20, elev: 8, axial: -20 }, elbow: { flex: 10 }, wrist: { pron: 60, flex: 0, dev: 0 } });
ex.props = ex.props.filter((p) => !(p.attach && p.attach.joint === 'wrist_l'));
ex.props.forEach((p) => { if (p.kind === 'band') p.id = 'band'; });
const rep = D.check(ex, { planted: ['leg_r', 'leg_l'], bands: true, bandSkip: /^(hand|thumb|forearm|foot)_r$/ });
const Wb = L.fk(ex.poses.bottom, ex.contacts), Wt = L.fk(ex.poses.squeeze, ex.contacts);
C.fillCurlKin(ex, Wb, Wt, ex.poses.bottom, ex.poses.squeeze, 'r', ['Arm raised, straight, 0.6 s', '1.2 s up, 0.3 s squeeze, 2.4 s down']);
D.setKin(ex, 'Upper arm', 'setup', `Raised about ${EL} degrees, ${PL} degrees forward of the side (held)`);
D.setKin(ex, 'Band', 'setup', 'One band under the ball of the right foot to the right hand');
D.setKin(ex, 'Band', 'peak', 'Most stretch at the top of the curl');
D.finish(ex, rep, 'Band 45 degrees One Arm Biceps Curl');
