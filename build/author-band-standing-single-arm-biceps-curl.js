// Band Standing Single Arm Biceps Curl:
// standing tall, feet about hip width (planted leg contacts), the
// band looped under the ball of the right foot (anchorJoint toe_r) with its handle in the right hand. Supinated grip (palm
// forward and up); the right arm curls with the elbow by the side, short squeeze at the top where the band is most
// stretched, slow lower. The left arm hangs relaxed at the side. Unilateral, right side authored (the player mirrors it).
// Built with the standing band curl builder (build/families/b6-11.js standingCurl), the left arm parked and its band
// removed (build/families/b7-09.js).
const D = require('./families/b7-09');
const F = require('./families/b6-11');
const C = require('./families/b3-curls');
const L = require('./lib');

const meta = D.mkMeta('band-standing-hammer-curl', {
  id: 'band-standing-single-arm-biceps-curl', name: 'Band Standing Single Arm Biceps Curl', url: '',
  aliases: ['Single-arm band curl', 'One-arm resistance band curl', 'Standing band curl, one arm'],
  oneSide: true,
  exercise: { bodyPart: 'Upper arms (biceps)', secondaryBodyParts: ['Forearms'], laterality: 'Unilateral (right arm authored; switch sides)', authoredSide: 'right', muscles: { target: ['biceps_r'], synergist: ['forearm_extensors_r', 'forearm_flexors_r'], stabilizer: ['ant_deltoid_r', 'core'] } },
  labels: ['Arm straight, palm forward', 'Curl up', 'Squeeze', 'Lower slowly', 'Straight arm'],
  guideLabels: ['The hand curls up toward the shoulder', 'Elbow bends through a full range'],
  cues: [
    'Stand on the band with the right foot, feet hip width; hold the handle in the right hand at your side, palm facing forward.',
    'Breathe out and curl the hand up toward the shoulder, palm turning up to face you.',
    'Squeeze at the top, where the band is tightest; elbow still by your side, wrist straight.',
    'Breathe in and lower slowly against the band to a straight arm.',
    'Arm straight with a little tension left in the band, repeat; switch sides after the set.',
  ],
  mistakes: [
    ['Leaning away from the working arm or swinging the hips', 'Stand tall and square; use a lighter band.'],
    ['Elbow drifting forward or out', 'Keep the elbow pinned by the side; only the forearm moves.'],
    ['Letting the band snap the hand down', 'Take 2-3 s to lower all the way to a straight arm.'],
    ['Half reps', 'Straighten the elbow at the bottom of every rep.'],
    ['Wrist bending back under the band', 'Keep the wrist straight, in line with the forearm.'],
  ],
  safety: {
    modify: ['Wrist or elbow discomfort with the palm-up grip: try the neutral (hammer) grip.', 'Too hard at the top: hold the band a little longer (less stretch).'],
    regressions: ['Lighter band.', 'Seated, the band under the foot.'],
    progressions: ['Stronger band, or shorten the band under the foot.', 'Slower lowering.', 'Both arms together with a band under each foot.'],
  },
  muscleNotes: {
    biceps_r: 'Prime elbow flexor and forearm supinator; the supinated grip gave the highest biceps activity in the lifting phase among curl grips (Coratella 2023).',
    forearm_extensors_r: 'Brachioradialis (mapped to the forearm extensor region) assists the elbow flexion, less than with a hammer grip (Coratella 2023).',
    forearm_flexors_r: 'Wrist and finger flexors hold the handle and keep the wrist straight.',
    ant_deltoid_r: 'Steadies the shoulder so the elbow stays by the side.',
    core: 'Keeps the trunk square and still against the one-sided pull (anti-lean).',
  },
});

const ex0 = D.capture(() => F.standingCurl(meta, {
  label: 'single arm',
  BOT: { plane: 20, elev: 11, flex: 9, pron: 12 },
  TOP: { plane: 85, elev: 16, flex: 128, pron: 4 },
  tempo: ['Arm straight 0.6 s', '1.2 s up, 0.3 s squeeze, 2.4 s down, 0.9 s at the bottom'],
}));
const ex = D.rebase(ex0, meta);
D.parkArm(ex, 'l', 'bottom');
ex.props = ex.props.filter((p) => !(p.attach && p.attach.joint === 'wrist_l'));
ex.props.forEach((p) => { if (p.kind === 'band') p.id = 'band'; });
const rep = D.check(ex, { planted: ['leg_r', 'leg_l'], bands: true, bandSkip: /^(hand|thumb|forearm|foot)_r$/ });
const Wb = L.fk(ex.poses.bottom, ex.contacts), Wt = L.fk(ex.poses.squeeze, ex.contacts);
C.fillCurlKin(ex, Wb, Wt, ex.poses.bottom, ex.poses.squeeze, 'r', ['Arm straight 0.6 s', '1.2 s up, 0.3 s squeeze, 2.4 s down, 0.9 s at the bottom']);
D.setKin(ex, 'Band', 'setup', 'One band under the ball of the right foot to the right hand');
D.setKin(ex, 'Band', 'peak', 'Most stretch (most tension) at the top of the curl');
D.finish(ex, rep, 'Band Standing Single Arm Biceps Curl');
