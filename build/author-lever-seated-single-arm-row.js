// Machine Seated Single Arm Row: seated on a plate-loaded
// iso-lateral row machine (prop kind 'lever_machine', type seated_row re-fitted: arms hanging from a pivot high above, chest pad),
// feet flat, chest against the pad. Only the right lever is worked: from the arm reaching forward the vertical handle
// (neutral grip) is rowed back along the lever arc to beside the lower ribs, elbow travelling back close to the body,
// then returned; the left hand rests on the left thigh and the left lever stays on its stop. Authored on the right side
// (the player mirrors it). Family build/families/gear-g3m.js (arcPress, restHandOnThigh).
const L = require('./lib');
const { V, r1, clone } = L;
const C = require('./families/eq-cable');
const G3 = require('./families/gear-g3m');
const B7 = require('./families/b7-01');
const meta = B7.metaFrom({
  id: 'lever-seated-single-arm-row', name: 'Machine Seated Single Arm Row', base: 'lever-lying-t-bar-row',
  url: '',
  aliases: ['Iso-lateral seated row, one arm', 'Machine one-arm seated row', 'Plate-loaded single-arm row'],
  uni: true, addStab: ['obliques_r', 'obliques_l', 'core'], keepLeft: ['obliques_l'],
  set: {
    'exercise.equipment': ['Plate-loaded seated row machine (iso-lateral lever arms, chest pad, vertical handles)', 'Weight plates'],
    'exercise.muscleNotes.obliques_r': 'Keep the trunk square against the one-sided pull.', 'exercise.muscleNotes.obliques_l': 'Keep the trunk square against the one-sided pull.', 'exercise.muscleNotes.core': 'Holds the trunk upright against the pad.',
    'exercise.safety.cautions': ['Stop if sharp pain, numbness or tingling occurs.', 'Plate load is user-chosen: start light and keep the chest on the pad.', 'Let the lever come back onto its stop before letting go.', 'Muscle glow colours and activation curves are illustrative, not measured EMG.'],
    'exercise.safety.modify': ['Shoulder discomfort: shorten the range at the back.'],
    'exercise.safety.regressions': ['Lighter plates.', 'Seated cable row, one arm.'],
    'exercise.safety.progressions': ['Heavier plates.', 'Pause rows with a 2 s squeeze.'],
    'checks.measure': { name: 'hipFlexion', min: 70, max: 100 },
  },
  cues: ['Sit with the chest against the pad and the feet flat; reach forward and take the right handle (palm facing in), left hand resting on the left thigh.', 'Breathe out and row the handle back to beside the lower ribs, elbow travelling back close to the body.', 'Squeeze the right shoulder blade back with the chest still on the pad; trunk square.', 'Breathe in and let the handle go forward along its arc until the arm is long.', 'Let the shoulder blade reach forward at the end without twisting off the pad; switch sides after the set.'],
  mistakes: [['Twisting the trunk to pull', 'Keep both shoulders square to the pad; lighten the plates.'], ['Shrugging the handle back', 'Drive the elbow back, shoulder down.'], ['Short range', 'Let the arm go long each rep.'], ['Chest leaving the pad', 'Keep the chest on the pad through the whole rep.']],
  kin: [
    ['Elbow flexion', 'From nearly straight to well bent at the lower ribs (clinical opinion)'],
    ['Shoulder extension', 'Elbow travels from in front of the shoulder to beside the trunk (clinical opinion)'],
    ['Grip', 'Neutral: palm facing in on a vertical handle (clinical opinion)'],
    ['Lever', 'The handle rides an arc about a pivot high above the athlete (machine design)'],
    ['Trunk', 'Chest supported: little spinal load compared with bent-over rowing (Fenwick 2009)', ['fenwick2009']],
    ['Tempo', 'About 1.2 s back and 2 s forward (clinical opinion)'],
  ],
});
let rest = null, padX = 0;
const R = G3.arcPress(meta, {
  type: 'seated_row', seq: true, NK: 14, params: { load: 'plates', endRot: [90, 0, 0], seat: { x: 0, y: 46, d: 40, w: 38, t: 8 } },
  prep: (b) => { rest = G3.restHandOnThigh(b); const W = L.fk(b), S0 = W.shoulder_r.p; padX = r1(Math.max(...[-24, -14, -6].map((dy) => B7.chestFrontX(W, S0[1] + dy))) + 4.3); },
  arc: (W0, S) => { const z = r1(S[2] + 3); return { G0: [r1(S[0] + (+(process.env.GX ?? 10))), r1(S[1] - 20), z], G1: [r1(S[0] + 58), r1(S[1] - 10), z], radius: +(process.env.RAD ?? 110), side: +(process.env.SIDE ?? 1) }; },
  extra: (W0, S) => ({ pads: [{ c: [padX, r1(S[1] - 14), 0], size: [8, 28, 30], kind: 'box', post: false }] }),
  range: (A1) => G3.rangeOf(0, A1, 3),
  palm: () => [0, 0, -1], wPalm: +(process.env.WP ?? 2), g0: { plane: -40, elev: 30, axial: 20, pron: 90, flex: 110 }, g1: { plane: 80, elev: 80, axial: 0, pron: 90, flex: 10 },
  elbow0: (W0, S) => V.add(S, V.scale(V.norm([-0.6, -0.75, 0.25]), L.UA)),
  elbow1: (W0, S, Fr, G0, G1) => V.add(S, V.scale(V.norm(V.sub(V.add(G1, [-4, -4, 0]), S)), L.UA)),
  uni: (p) => { const q = clone(p); for (const j of ['shoulder', 'elbow', 'wrist']) q.ch[`${j}_l`] = clone(rest.ch[`${j}_l`]); return q; },
  partSkip: { seat: /^(hand|thumb|forearm)_/, pad0: /^(hand|thumb|forearm|upperarm|elbow|biceps|triceps)_/ },
});
const { set, Wt, Wb, M, rep } = R, d = G3.deg;
set('Elbow flexion', 'setup', `${d(C.elbowAng(Wt))} with the arm reaching forward`); set('Elbow flexion', 'peak', `${d(C.elbowAng(Wb))} at the end of the row`);
set('Shoulder extension', 'setup', 'Arm reaching forward at chest height'); set('Shoulder extension', 'peak', `Elbow ${r1(R.S[0] - Wb.elbow_r.p[0])} cm behind the shoulder, beside the trunk`);
set('Grip', 'setup', 'Right palm facing in on the vertical handle; left hand on the thigh'); set('Grip', 'peak', 'Unchanged');
set('Lever', 'setup', `Pivot ${M.P.pivot[1]} cm high, ${r1(M.P.pivot[0] - R.S[0])} cm ahead of the shoulders`); set('Lever', 'peak', `Lever swings ${Math.abs(R.A1)}°; hand within ${G3.offArcOf({ arms: { arm_r: rep.arms.arm_r } })} cm of the arc`);
set('Trunk', 'setup', 'Upright, chest on the pad'); set('Trunk', 'peak', 'Unchanged');
set('Tempo', 'setup', 'Pause 0.5 s with the arm long'); set('Tempo', 'peak', '1.3 s back, 0.4 s squeeze, 2 s forward');
G3.fillDash(R.ex);
console.log(G3.summary('Machine Seated Single Arm Row', R));
