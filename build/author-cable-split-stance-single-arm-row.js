// Cable Split Stance Single Arm Row:
// split stance facing a cable column, left foot forward and right foot back,
// knees soft (planted leg contacts, b5-bandpush staggered), trunk tall. The right hand holds a D-handle on a cable from a
// pulley at about lower-chest height, in line with the right shoulder, the arm reaching long; the left hand rests on the
// hip. Row the elbow straight back close to the side until the hand reaches the lower ribs, shoulder blade drawn back,
// hips and shoulders square, then reach forward again under control. The forearm stays in line with the cable.
// authoredSide 'right' (the player mirrors). Family b7-03.js oneArmCableRow.
const B7 = require('./families/b7-03');
const B5 = require('./families/b5-bandpush');
const ID = 'cable-split-stance-single-arm-row';
const meta = B7.meta(B7.oneArmRowSpec({
  id: ID, name: 'Cable Split Stance Single Arm Row', url: B7.gv(ID, 18146), aliases: ['Staggered-stance one-arm cable row', 'Split-stance cable row', 'Standing single-arm cable row'],
  equipment: ['Cable machine (pulley at chest height)', 'D-handle'],
  phases: B7.oneArmPhases('Stand in a split stance facing the cable, left foot forward; hold the handle in the right hand, arm long, left hand on the hip.',
    'Breathe out; drive the elbow straight back close to the side until the hand reaches the lower ribs.', 'Squeeze the shoulder blade back; hips and shoulders stay square.',
    'Breathe in and let the arm reach forward slowly.', 'Brief pause with the arm long.'),
}));
const st = B5.staggered({ front: -22, back: -24, stance: 13, knee: 10 });
B7.oneArmCableRow(meta, { base: st.pose, contacts: st.contacts, AX: +(process.env.AX ?? 104), AD: +(process.env.AD ?? 18), stanceRow: ['Split stance: left foot about 24 cm forward, right foot about 22 cm back, knees soft, left hand on the hip', 'Unchanged (hips and shoulders square)'] });
