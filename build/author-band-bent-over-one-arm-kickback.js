// Band Bent over One Arm Kickback:
// standing on the band, feet about hip width (planted leg contacts), the
// band under the ball of the right foot (anchorJoint toe_r), handle in the right hand. Hip hinge with a flat back (trunk
// about 35 degrees above horizontal, soft knees); the left hand rests on the left thigh above the knee for support. The
// right upper arm is drawn back along the side of the trunk and held still; only the elbow moves, from about 95 degrees
// to straight back, short squeeze, slow return. Neutral grip. Unilateral, right side authored. Built from the band
// triceps kickback author (bent-over base and arm path) with the left arm moved to the thigh and its band removed
// (build/families/b7-09.js).
const L = require('./lib');
const { clone } = L;
const D = require('./families/b7-09');
const K = require('./families/b6-12');

const meta = D.mkMeta('band-triceps-kickback', {
  id: 'band-bent-over-one-arm-kickback', name: 'Band Bent over One Arm Kickback', url: '',
  aliases: ['One-arm band kickback', 'Single-arm band triceps kickback', 'Bent-over band kickback, one arm'],
  oneSide: true,
  exercise: { laterality: 'Unilateral (right arm authored; switch sides)', authoredSide: 'right' },
  labels: ['Elbow bent, upper arm along the side', 'Straighten the elbow', 'Squeeze, arm straight', 'Return under control', 'Reset'],
  guideLabels: ['The forearm swings back, upper arm still', 'Arm straight at the top'],
  cues: [
    'Stand on the band with the right foot, handle in the right hand; hinge forward with a flat back, knees soft, left hand on the left thigh. Draw the right elbow back by your side, forearm hanging, palm facing in.',
    'Breathe out and straighten the elbow, pushing the hand back; the upper arm stays still.',
    'Squeeze the back of the arm with the arm straight, where the band is tightest.',
    'Breathe in and let the forearm swing slowly back down against the band.',
    'Elbow still tucked, back flat; repeat, then switch sides.',
  ],
  mistakes: [
    ['Swinging the whole arm instead of hinging at the elbow', 'Pin the upper arm to the side; only the forearm moves.'],
    ['Twisting the trunk open toward the working arm', 'Keep both shoulders level and square to the floor.'],
    ['Rounding the back', 'Hinge from the hips with a long, flat back; the hand on the thigh takes some weight.'],
    ['Letting the band snap the hand forward', 'Return slowly, 1.5-2 s.'],
    ['Dropping the elbow below the trunk', 'Keep the upper arm in line with the trunk or a little above it.'],
  ],
  safety: { regressions: ['Lighter band.', 'Support the trunk with the free hand on a bench.'], progressions: ['Stronger band.', 'A pause with the arm straight.', 'Both arms at once.'] },
});

const ex = D.rebase(D.runAuthor('band-triceps-kickback'), meta);
// left hand on the left thigh above the knee (palm on the front of the thigh); the base (legs, trunk) does not move
const W = L.fk(ex.poses.bottom, ex.contacts), kn = W.knee_l.p, hp = W.hip_l.p;
const tgt = [kn[0] + (hp[0] - kn[0]) * 0.35 + 7.5, kn[1] + (hp[1] - kn[1]) * 0.35 + 6.5, kn[2] + (hp[2] - kn[2]) * 0.35 - 1];
const q = K.leftTo(ex.poses.bottom, tgt, [70, 50, 0], { wrist: { pron: 80, flex: 20, dev: 0 } });
D.setArmAll(ex, 'l', { shoulder: q.ch.shoulder_l, elbow: q.ch.elbow_l, wrist: q.ch.wrist_l });
ex.props = ex.props.filter((p) => !(p.attach && p.attach.joint === 'wrist_l'));
ex.props.forEach((p) => { if (p.kind === 'band') p.id = 'band'; });
const Wq = L.fk(ex.poses.bottom, ex.contacts);
const rep = D.check(ex, { planted: ['leg_r', 'leg_l'], bands: true, bandSkip: /^(hand|thumb|forearm|foot)_r$/ });
rep.leftWrist = Wq.wrist_l.p.map(Math.round); rep.tgt = tgt.map(Math.round);
D.finish(ex, rep, 'Band Bent over One Arm Kickback');
