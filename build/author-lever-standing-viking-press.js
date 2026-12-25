// Machine Standing Viking Press: standing under the two
// handles of a plate-loaded viking press (prop kind 'lever_machine', type shoulder_press re-fitted with no seat or back
// pad: iso-lateral lever arms pivoting low behind the athlete, fore-aft neutral handles), feet hip width. From the hands
// just in front of the shoulders, palms facing in, the handles are pressed up along the lever arc to the arms overhead
// (the arc carries them up and a little back over the head), then lowered under control. The pivot is put through the
// bottom and top hand positions; the right arm is solved on the arc at every key, the left mirrored. Bilateral.
// Family build/families/gear-g3m.js (arcPress with a standing base).
const L = require('./lib');
const { V, r1, clone } = L;
const G3 = require('./families/gear-g3m');
const meta = require('./meta/lever-standing-viking-press.json');

const R = G3.arcPress(meta, {
  type: 'shoulder_press', seq: true, NK: 10, ease: (f) => f, params: { seat: null, back: null, endRot: [0, 90, 0] },
  base: () => { const st = L.POSES.standing({ stance: 12, toeOut: 6 }); return { pose: clone(st.pose), contacts: st.contacts, planted: ['leg_r', 'leg_l'] }; },
  arc: (W0, S) => ({ G0: [r1(S[0] + 10), r1(S[1] + 12), r1(S[2] + 12)], G1: [r1(S[0] - 4), r1(S[1] + 52), r1(S[2] + 14)], radius: 115, side: 1 }),
  palm: () => [0, 0.1, -1], wPalm: 2, g0: { plane: 40, elev: 70, axial: -60, pron: 90, flex: 125 }, g1: { plane: 25, elev: 165, axial: 0, pron: 90, flex: 15 },
  elbow0: (W0, S) => V.add(S, V.scale(V.norm([0.45, -0.85, 0.25]), L.UA)),
  elbow1: (W0, S, Fr, G0, G1) => V.add(S, V.scale(V.norm(V.sub(G1, S)), L.UA)),
  partSkip: {},
});
G3.kinPress(R, { grip: 'Neutral grip (palms facing) on fore-aft handles', top: 'overhead', bottom: 'in front of the shoulders', rows: { 'Shoulder elevation': [`${G3.deg(R.poses.top.ch.shoulder_r.elev)} overhead`, `${G3.deg(R.poses.bottom.ch.shoulder_r.elev)} at the shoulders`], Trunk: ['Standing tall, ribs down', 'Unchanged (no lean back)'] }, tempo: ['Pause 0.5 s overhead', '2 s down, 0.3 s pause, 1.3 s press'] });
console.log(G3.summary('Machine Standing Viking Press', R));
