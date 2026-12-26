// Machine Seated Hammer Grip Shoulder Press: seated on a
// lever shoulder press (prop kind 'lever_machine', type shoulder_press, iso-lateral arms with vertical handles), back on
// the 8 degree pad, feet flat. Palms facing in (hammer grip) on the vertical handles: from beside the shoulders, elbows
// forward of the trunk, the handles ride the lever arc up to the arms long overhead, then lower under control; the pivot
// sits low behind the seat. Bilateral, right arm solved on the arc and mirrored. Family gear-g3m.js (arcPress), b8-05.js.
const L = require('./lib');
const { V, r1 } = L;
const G3 = require('./families/gear-g3m');
const B = require('./families/b8-05');
const m = B.meta({
  id: 'lever-seated-hammer-grip-shoulder-press', name: 'Machine Seated Hammer Grip Shoulder Press', base: 'lever-military-press-plate-loaded',
  url: '',
  aliases: ['Machine neutral-grip shoulder press', 'Lever shoulder press, palms in', 'Seated hammer-grip machine press'],
  equipment: ['Lever shoulder press machine (iso-lateral arms, vertical neutral handles, back pad)', 'Weight plates'],
  cues: ['Sit with the back on the pad and the feet flat; take the vertical handles beside the shoulders, palms facing in, elbows a little forward.', 'Breathe in and lower the handles under control to about chin height, elbows in front of the trunk.', 'Pause briefly with the back on the pad and the ribs down.', 'Breathe out and press both handles up along their arc to the arms long overhead.', 'Keep the head neutral at the top and lower again.'],
  mistakes: [['Arching the low back off the pad', 'Ribs down; keep the back on the pad.'], ['Elbows flaring wide', 'Keep the elbows a little forward with the palms facing in.'], ['Shrugging at the top', 'Reach up but keep the shoulders away from the ears.'], ['Bouncing at the bottom', 'Pause briefly before each press.']],
  kin: [['Elbow flexion', 'From well bent at the shoulders to nearly straight overhead (clinical opinion)'], ['Shoulder elevation', 'From the upper arms about level with the shoulders to the arms overhead (clinical opinion)'], ['Grip', 'Neutral: palms facing in, elbows forward of the trunk (clinical opinion)'], ['Lever', 'The handles ride an arc up and slightly back over the head (clinical opinion)'], ['Trunk', 'Seated with back support; seated pressing loads the deltoids with less trunk demand than standing (Saeterbakken and Fimland 2013)', ['saeterbakken2013']], ['Tempo', 'Controlled, about 2 s down and 1-1.5 s press (clinical opinion)']],
});
const R = G3.arcPress(m, {
  type: 'shoulder_press', seq: true, NK: 18, params: { endRot: [90, 0, 0] },
  arc: (W0, S) => ({ G0: [r1(S[0] + 12), r1(S[1] + 16), r1(S[2] + 8)], G1: [r1(S[0] + 4), r1(S[1] + 54), r1(S[2] + 8)], radius: 85, side: 1 }),
  palm: () => [0, 0, -1], wPalm: 2, g0: { plane: 45, elev: 70, axial: -60, pron: 90, flex: 125 }, g1: { plane: 30, elev: 165, axial: 0, pron: 90, flex: 15 },
  elbow0: (W0, S) => V.add(S, V.scale(V.norm([0.6, -0.35, 0.7]), L.UA)),
  elbow1: (W0, S, Fr, G0, G1) => V.add(S, V.scale(V.norm(V.sub(V.add(G1, [0, -3, 0]), S)), L.UA)), wElbow: 1.5,
});
G3.kinPress(R, { grip: 'Palms facing in on vertical handles', top: 'overhead', bottom: 'at the shoulders', rows: { 'Shoulder elevation': [`${G3.deg(R.poses.top.ch.shoulder_r.elev)} overhead`, `${G3.deg(R.poses.bottom.ch.shoulder_r.elev)} at the shoulders`] }, tempo: ['Pause 0.5 s overhead', '2 s down, 0.3 s pause, 1.3 s press'] });
console.log(G3.summary(m.exercise.name, R));
