// Machine Single Arm Reverse Grip High Row (plate loaded):
// seated on a plate-loaded iso-lateral row machine (prop kind 'lever_machine', type seated_row re-fitted: a
// lever arm from a pivot high in front, only the right lever drawn, chest pad), feet flat, chest against the pad. The
// right hand holds the horizontal handle with a reverse (underhand) grip, palm up toward the face, arm reaching up and
// forward; it pulls the handle down and back along the lever arc to beside the shoulder, the elbow travelling down and
// back close to the body, then returns. The left hand rests on the left thigh. One-sided, authored on the right (the
// player mirrors it). Family build/families/gear-g3m.js (arcPress, restHandOnThigh), as author-lever-seated-single-arm-row.js.
const L = require('./lib');
const { V, r1, clone } = L;
const C = require('./families/eq-cable');
const G3 = require('./families/gear-g3m');
const B7 = require('./families/b7-01');
const K = require('./families/b7-06');

const ID = 'lever-single-arm-reverse-grip-high-row-plate-loaded';
const meta = K.writeMeta({
  id: ID, name: 'Machine Single Arm Reverse Grip High Row (plate loaded)', url: '', uni: true, noCable: true,
  aliases: ['Plate-loaded one-arm underhand high row', 'Iso-lateral high row, reverse grip', 'Machine single-arm supinated high row'],
  bodyPart: 'Back (lats)', secondary: ['Biceps', 'Rear shoulders'], equipment: ['Plate-loaded high row machine (iso-lateral lever arms, chest pad)', 'Weight plates'],
  difficulty: 'Beginner', mechanics: 'Compound', plane: 'Sagittal',
  muscles: { target: ['lats_r', 'rhomboids_midtrap_r'], synergist: ['biceps_r', 'post_deltoid_r', 'forearm_flexors_r'], stabilizer: ['core', 'obliques*', 'upper_traps_r'], lengthened: ['lats_r'] },
  notes: { lats: 'Prime mover: pulls the arm down and back from overhead; an underhand grip keeps the elbow close and the lats working (Lehman et al. 2004).', rhomboids_midtrap: 'Draw the shoulder blade down and back at the end.', biceps: 'The underhand grip puts the biceps in a strong position to bend the elbow.', post_deltoid: 'Takes the arm back at the end of the pull.', forearm_flexors: 'Grip the handle.', core: 'Keeps the trunk upright against the pad.', obliques: 'Keep the trunk square against the one-sided pull.', upper_traps: 'Keep the shoulder down; do not shrug.' },
  breathing: ['Breathe out as you pull down, breathe in as the arm goes back up.', 'About 1.3 s down, short squeeze, 2 s up'],
  rx: ['3', '10-12 per arm', '1.3-0.4-2-0.5 (pull-hold-return-pause, seconds)', '1-2 times a week', 'Add reps, then plates'],
  phases: [
    ['setup', 'Arm reaching up', 0.5, 'Sit with the chest on the pad, right hand underhand on the handle with the arm reaching up and forward, left hand on the thigh.'],
    ['pull', 'Pull down and back', 1.3, 'Breathe out and pull the handle down and back to beside the shoulder, elbow close to the body.'],
    ['hold', 'Squeeze', 0.4, 'Squeeze the shoulder blade down and back, chest on the pad.'],
    ['return', 'Arm back up', 2.0, 'Breathe in and let the handle travel back up its arc until the arm is long.'],
    ['reset', 'Stretch', 0.5, 'Let the shoulder blade reach up without twisting; switch arms after the set.'],
  ],
  mistakes: [['Twisting the trunk to pull', 'Keep both shoulders square to the pad; lighten the plates.'], ['Shrugging as you pull', 'Lead with the elbow, shoulder down.'], ['Short range', 'Let the arm go long overhead each rep.'], ['Chest leaving the pad', 'Keep the chest on the pad.']],
  kin: [['Elbow flexion', 'From nearly straight to well bent beside the shoulder (clinical opinion)', ['lehman2004']], ['Shoulder extension', 'Arm from up and forward to beside the trunk (clinical opinion)'], ['Grip', 'Reverse (underhand), palm up toward the face'], ['Lever', 'The handle rides an arc about a pivot in front (machine design)'], ['Trunk', 'Chest supported: little spinal load (Fenwick et al. 2009)', ['fenwick2009']], ['Tempo', 'About 1.3 s down and 2 s up (clinical opinion)']],
  sources: ['lehman2004', 'fenwick2009'],
  safety: { cautions: ['Plate load is user-chosen: start light and keep the chest on the pad.', 'Let the lever come back onto its stop before letting go.'], modify: ['Shoulder discomfort overhead: start with the arm lower.'], regressions: ['Lighter plates.', 'Cable single-arm pulldown.'], progressions: ['Heavier plates.', 'Pause 2 s at the bottom.'] },
  measure: ['hipFlexion', 70, 100],
});
let rest = null, padX = 0;
const R = G3.arcPress(meta, {
  type: 'seated_row', seq: true, NK: 14, params: { load: 'plates', endRot: [0, 0, 0], seat: { x: 0, y: 46, d: 40, w: 38, t: 8 } },
  prep: (b) => { rest = G3.restHandOnThigh(b); const W = L.fk(b), S0 = W.shoulder_r.p; padX = r1(Math.max(...[-24, -14, -6].map((dy) => B7.chestFrontX(W, S0[1] + dy))) + 4.3); },
  arc: (W0, S) => { const z = r1(S[2] + 4); return { G0: [r1(S[0] + 14), r1(S[1] - 4), z], G1: [r1(S[0] + 44), r1(S[1] + 40), z], radius: 105, side: -1 }; },
  extra: (W0, S) => ({ pads: [{ c: [padX, r1(S[1] - 18), 0], size: [8, 26, 30], kind: 'box', post: false }] }),
  range: (A1) => G3.rangeOf(0, A1, 3),
  palm: () => V.norm([-0.7, 0.7, 0]), wPalm: 1.5, g0: { plane: -30, elev: 40, axial: 40, pron: 0, flex: 130 }, g1: { plane: 80, elev: 130, axial: 0, pron: 0, flex: 12 },
  elbow0: (W0, S) => V.add(S, V.scale(V.norm([-0.25, -0.85, 0.45]), L.UA)),
  elbow1: (W0, S, Fr, G0, G1) => V.add(S, V.scale(V.norm(V.sub(V.add(G1, [-4, -4, 0]), S)), L.UA)),
  uni: (p) => { const q = clone(p); for (const j of ['shoulder', 'elbow', 'wrist']) q.ch[`${j}_l`] = clone(rest.ch[`${j}_l`]); return q; },
  partSkip: { seat: /^(hand|thumb|forearm)_/, pad0: /^(hand|thumb|forearm|upperarm|elbow|biceps|triceps)_/ },
});
const { Wt, Wb, M, rep } = R, d = G3.deg;
K.fill(R.ex, {
  'Elbow flexion': [`${d(C.elbowAng(Wt))} with the arm reaching up`, `${d(C.elbowAng(Wb))} at the end of the pull`],
  'Shoulder extension': ['Arm reaching up and forward', `Elbow ${r1(R.S[1] - Wb.elbow_r.p[1])} cm below the shoulder, beside the trunk`],
  Grip: ['Right hand underhand on the handle; left hand on the thigh', 'Unchanged'],
  Lever: [`Pivot ${M.P.pivot[1]} cm high, ${r1(M.P.pivot[0] - R.S[0])} cm ahead of the shoulders`, `Lever swings ${Math.abs(R.A1)}°; hand within ${G3.offArcOf({ arms: { arm_r: rep.arms.arm_r } })} cm of the arc`],
  Trunk: ['Upright, chest on the pad', 'Unchanged'], Tempo: ['Pause 0.5 s with the arm long', '1.3 s down, 0.4 s squeeze, 2 s up'],
});
G3.fillDash(R.ex);
console.log(G3.summary('Machine Single Arm Reverse Grip High Row (plate loaded)', R));
