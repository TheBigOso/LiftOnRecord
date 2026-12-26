// Cable Half Kneeling Single Arm Row:
// half kneeling on a mat facing a cable column, the right knee down under the
// hip with the toes tucked and the left foot flat in front, knee about 90 degrees (planted leg contacts, b4-shoulders3
// halfKneel), trunk tall. The right hand holds a D-handle on a cable from a pulley at about lower-chest height, in line
// with the right shoulder; the left hand rests on the hip. Row the elbow back close to the side until the hand reaches
// the lower ribs, shoulder blade drawn back, trunk square, then reach forward again under control. The forearm stays in
// line with the cable. authoredSide 'right' (the player mirrors). Family b7-03.js oneArmCableRow.
const B7 = require('./families/b7-03');
const K = require('./families/b4-shoulders3');
const ID = 'cable-half-kneeling-single-arm-row';
const meta = B7.meta(B7.oneArmRowSpec({
  id: ID, name: 'Cable Half Kneeling Single Arm Row', url: B7.gv(ID, 18211), aliases: ['Half-kneeling one-arm cable row', 'Kneeling single-arm cable row', 'Tall half-kneeling cable row'],
  equipment: ['Cable machine (pulley at chest height)', 'D-handle', 'Mat'],
  phases: B7.oneArmPhases('Half kneel facing the cable, right knee down, left foot forward; hold the handle in the right hand, arm long, trunk tall.',
    'Breathe out; drive the elbow back close to the side until the hand reaches the lower ribs.', 'Squeeze the shoulder blade back; keep the pelvis and trunk square.',
    'Breathe in and let the arm reach forward slowly.', 'Brief pause with the arm long.'),
}));
const kn = K.halfKneel({ down: 'r', width: 11, toePitch: 78 });
const Wk = require('./lib').fk(kn.pose, kn.contacts);
B7.oneArmCableRow(meta, { base: kn.pose, contacts: kn.contacts, AX: +(process.env.AX ?? 100), AD: +(process.env.AD ?? 16), props: [{ id: 'mat', kind: 'mat', center: [Math.round(Wk.knee_r.p[0]), 0, 0], size: [90, 0.6, 60] }], stanceRow: ['Half kneeling: right knee down under the hip, left foot flat in front, knee about 90 degrees, left hand on the hip', 'Unchanged (pelvis and trunk square)'] });
