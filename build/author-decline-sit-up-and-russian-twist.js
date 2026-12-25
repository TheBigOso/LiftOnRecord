// Decline Sit-up and Russian Twist:
// feet hooked on the decline bench, hands crossed at the chest. Sit up, turn the chest to the right, through
// the middle to the left, back to the middle, and roll down. Bilateral. Decline bench set-up and sit-up solve copied from
// author-decline-sit-up.js (g3-benches declineSitup); the twist is thoracic-heavy rotation as in author-russian-twist.js.
const B = require('./families/b8-53');
const { r1, dg, L } = B;
const meta = B.meta('decline-sit-up-and-russian-twist');
const S = B.src('decline-sit-up'), P = S.poses, C = S.contacts, TW = 38;
const poses = { lie: P.lie, curl: P.curl, rise: P.rise, top: P.top, tr: B.twist(P.top, TW), tl: B.twist(P.top, -TW), tr5: B.twist(P.top, TW * 0.5), tl5: B.twist(P.top, -TW * 0.5), lower: P.lower, lowBack: P.lowBack, touch: P.touch };
const list = [['lie', 'setup', 0], ['lie', 'setup', 1], ['curl', 'up', 0.44], ['rise', 'up', 0.72], ['top', 'up', 1],
  ['tr5', 'twistR', 0.45], ['tr', 'twistR', 1], ['tr5', 'twistL', 0.3], ['tl5', 'twistL', 0.65], ['tl', 'twistL', 1], ['tl5', 'center', 0.5], ['top', 'center', 1],
  ['lower', 'down', 0.48], ['lowBack', 'down', 0.81], ['touch', 'down', 1], ['lie', 'rest', 0.6], ['lie', 'end']];
const ex = B.build(meta, { contacts: C, poses, list, props: S.props });
const AG = require('./families/b6-20');
let gap = 1e9; for (const n of ['tr', 'tl']) gap = Math.min(gap, AG.shapeGap(L.fk(poses[n], C), ['upperarm_r', 'upperarm_l', 'forearm_r', 'forearm_l', 'hand_r', 'hand_l'], ['thigh_r', 'thigh_l', 'quad_r', 'quad_l']).d);
B.finish(ex, { kinRows: {
  'Hip flexion': [`≈${Math.round(P.lie.ch.hip_r.flex)}° lying on the board`, `≈${Math.round(P.top.ch.hip_r.flex)}° sitting up`],
  'Trunk rotation': ['None', `Thoracic rotation ${dg(TW)} to each side at the top (head turns with the chest)`],
  Tempo: ['Lying 0.8 s', '1.6 s up, 0.8 s right, 1 s to the left, 0.6 s centre, 1.6 s down'],
}, extra: [[gap > -1, `arms into the thighs (${gap})`]] });
console.log('  arm-thigh gap', gap);
