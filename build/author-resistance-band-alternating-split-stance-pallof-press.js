// Resistance Band Alternating Split Stance Pallof Press:
// split stance side-on to a rack (planted leg contacts), hips and shoulders square to the front; the band is looped
// round the upright on the right at chest height and both hands hold it at the middle of the chest. The hands press
// straight out to long arms, hold against the band's pull toward the rack, and return. "Alternating": the lead leg and
// side are switched between sets (cued). Body and arm motion are the authored module src/exercises/
// cable-split-stance-horizontal-pallof-press.json (built by its author); here the cable stack is replaced by a band on a
// rack upright at the same anchor point. authoredSide 'right'.
const L = require('./lib');
const { clone } = L;
const Z = require('./families/b8-35');
const B5 = require('./families/b5-bandpush');
const meta = require('./meta/resistance-band-alternating-split-stance-pallof-press.json');
const src = require('../src/exercises/cable-split-stance-horizontal-pallof-press.json');

const A0 = src.props.find((p) => p.anchor).anchor;
const RK = Z.rackSide([A0[0], A0[1], A0[2] + 3]), A = RK.anchor;
const poses = clone(src.poses), contacts = clone(src.contacts);
const W0 = L.fk(poses.start, contacts), WN = L.fk(poses.out, contacts);
Z.finish(meta, contacts, poses, clone(src.keyframes), [RK.rack, B5.bandTwoHand({ anchor: A, color: B5.COLOR.medium })], {
  ctx: { W0, WN, p0: poses.start, pN: poses.out },
  bandWhere: `looped round the rack upright on the right at ${A[1]} cm, ${A[2]} cm from the midline`,
  text: { Knee: [`Split stance, soft knees (front ${Z.d0(require('./families/hips').kneeOf(W0, 'r'))}, back ${Z.d0(require('./families/hips').kneeOf(W0, 'l'))})`, 'Unchanged'], 'Trunk rotation': ['Square to the front', 'Square (the band does not turn the trunk)'] },
});
