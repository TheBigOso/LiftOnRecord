// Machine Stack Seated Decline Single Arm Chest Press:
// seated on a selectorized decline press (prop kind 'lever_machine', type chest_press, weight stack behind the seat), back
// on the pad, feet flat. The lever pivot sits high behind the athlete, so the handle travels on a decline arc. Only the
// right lever is worked: from the arm extended forward and down (hand well below the shoulder) the handle comes back to
// beside the lower chest and is pressed out again; the left hand rests on the left thigh and the left lever stays on its
// stop. Palm down. Authored on the right side (the player mirrors it). Family build/families/gear-g3m.js (arcPress).
const L = require('./lib');
const { V, r1, clone } = L;
const CH = require('./families/b3-chest');
const G3 = require('./families/gear-g3m');
const B7 = require('./families/b7-01');
const meta = B7.metaFrom({
  id: 'lever-stack-seated-decline-single-arm-chest-press', name: 'Machine Stack Seated Decline Single Arm Chest Press', base: 'lever-stack-seated-single-arm-chest-press',
  url: '',
  aliases: ['Selectorized single-arm decline chest press', 'One-arm machine decline press (weight stack)', 'Iso-lateral decline press, one arm'],
  set: { 'exercise.equipment': ['Selectorized decline chest press (iso-lateral lever arms, high rear pivot, weight stack)'] },
  cues: ['Sit with the back on the pad and both feet flat; right hand on the right handle, left hand resting on the left thigh; arm extended forward and down, palm down.', 'Breathe in and let the handle come back and up along its arc to beside the lower chest, elbow about 45 degrees from the trunk.', null, 'Breathe out and press the handle forward and down until the arm is long; do not let the trunk twist toward the handle.', null],
  kin: [
    ['Elbow flexion', 'From well bent with the hand beside the lower chest to nearly straight (clinical opinion)'],
    ['Elbow flare', 'About 45 degrees from the trunk at the chest (clinical opinion)'],
    ['Grip', 'Pronated: palm down on a horizontal handle (clinical opinion)'],
    ['Lever', 'Decline arc: the hand finishes well below the shoulder (machine design)'],
    ['Trunk', 'Back on the pad, little trunk work compared with free-weight or standing presses (Saeterbakken and Fimland 2012)', ['saeterbakken2012']],
    ['Anti-rotation', 'Unilateral pressing asks more of the trunk muscles than bilateral pressing (Saeterbakken and Fimland 2012)', ['saeterbakken2012']],
    ['Tempo', 'Controlled, about 2 s back and 1-1.5 s press (clinical opinion)'],
  ],
});
let rest = null;
const R = G3.arcPress(meta, {
  type: 'chest_press', params: {},
  prep: (b) => { rest = G3.restHandOnThigh(b); },
  arc: (W0, S) => { const z = r1(S[2] + 3); return { G0: [r1(S[0] + 18), r1(S[1] - 20), z], G1: [r1(S[0] + 44), r1(S[1] - 30), z], radius: 95, side: 1 }; },
  palm: (Fr) => V.norm(V.add(V.scale(Fr.u, -1), V.scale(Fr.v, 0.1))),
  elbow0: (W0, S, Fr) => V.add(S, V.scale(CH.upperArmDir(Fr, 40, 35), L.UA)),
  elbow1: (W0, S, Fr, G0, G1) => V.add(S, V.scale(V.norm(V.sub(V.add(G1, [0, -6, 0]), S)), L.UA)),
  uni: (p) => { const q = clone(p); for (const j of ['shoulder', 'elbow', 'wrist']) q.ch[`${j}_l`] = clone(rest.ch[`${j}_l`]); return q; },
});
G3.kinPress(R, { grip: 'Right palm down on the handle; left hand on the left thigh', bottom: 'with the hand beside the lower chest', rows: { Lever: [`Pivot ${R.M.P.pivot[1]} cm high behind the athlete`, `Hand ends ${r1(R.S[1] - R.arc.G1[1])} cm below the shoulder; within ${G3.offArcOf({ arms: { arm_r: R.rep.arms.arm_r } })} cm of the arc`], 'Anti-rotation': ['Both shoulder blades on the pad', 'Trunk square, hips level'] } });
console.log(G3.summary('Machine Stack Seated Decline Single Arm Chest Press', R));
