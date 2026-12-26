// Machine Seated Upper Back Row: seated on a
// plate-loaded iso-lateral row machine (prop kind 'lever_machine', type seated_row re-fitted: arms hanging from a pivot
// high above, chest pad), feet flat, chest against the pad. Both hands take the horizontal handles overhand (palms down),
// wider than the shoulders, at shoulder height. From the arms reaching forward the handles are rowed back along the lever
// arcs with the elbows high and wide (upper arms about level with the shoulders) until the elbows are just behind the
// trunk, the shoulder blades squeezing together, then returned. Bilateral, right arm solved on the arc and mirrored.
// Family build/families/gear-g3m.js (arcPress); set-up from author-lever-seated-single-arm-row.js; meta from it
// (b7-01 metaFrom).
const L = require('./lib');
const { V, r1, clone } = L;
const C = require('./families/eq-cable');
const G3 = require('./families/gear-g3m');
const B7 = require('./families/b7-01');
const Bp = require('./families/b5-cablepull');
const E = (k, d) => +(process.env[k] ?? d);
const meta = B7.metaFrom({
  id: 'lever-seated-upper-back-row', name: 'Machine Seated Upper Back Row', base: 'lever-seated-single-arm-row',
  url: '',
  aliases: ['Machine high row, elbows wide', 'Plate-loaded upper back row', 'Seated wide-grip lever row'],
  cues: ['Sit with the chest against the pad and the feet flat; reach forward and take both handles overhand, wider than the shoulders, at shoulder height.',
    'Breathe out and row the handles back with the elbows high and wide, about level with the shoulders.',
    'Squeeze the shoulder blades together with the elbows just behind the trunk; chest still on the pad.',
    'Breathe in and let the handles go forward along their arcs until the arms are long.',
    'Let the shoulder blades reach forward at the end without lifting off the pad.'],
  mistakes: [['Elbows dropping to the sides', 'Keep the upper arms about level with the shoulders.'], ['Shrugging the handles back', 'Shoulders down; squeeze the blades together.'], ['Chest leaving the pad', 'Keep the chest on the pad through the whole rep.'], ['Short range', 'Let the arms go long each rep.']],
  set: {
    'exercise.laterality': 'Bilateral', 'exercise.authoredSide': 'bilateral',
    'exercise.bodyPart': 'Back (upper back: rhomboids, middle trapezius)', 'exercise.secondaryBodyParts': ['Shoulders (posterior deltoid)'],
    'exercise.equipment': ['Plate-loaded seated row machine (iso-lateral lever arms, chest pad, horizontal handles)', 'Weight plates'],
    'exercise.muscles': { target: ['rhomboids_midtrap_r', 'rhomboids_midtrap_l', 'post_deltoid_r', 'post_deltoid_l'], synergist: ['lats_r', 'lats_l', 'infraspinatus_r', 'infraspinatus_l', 'biceps_r', 'biceps_l', 'upper_traps_r', 'upper_traps_l'], stabilizer: ['forearm_flexors_r', 'forearm_flexors_l', 'core'], lengthened: ['rhomboids_midtrap_r', 'rhomboids_midtrap_l'] },
    'exercise.muscleNotes': { rhomboids_midtrap_r: 'Prime movers: squeeze the shoulder blades together at the end of the row.', rhomboids_midtrap_l: 'Prime movers: squeeze the shoulder blades together at the end of the row.', post_deltoid_r: 'Pulls the upper arm back with the elbow high (horizontal abduction).', post_deltoid_l: 'Pulls the upper arm back with the elbow high (horizontal abduction).', lats_r: 'Help pull the arm back.', lats_l: 'Help pull the arm back.', infraspinatus_r: 'Holds the shoulder centred.', infraspinatus_l: 'Holds the shoulder centred.', biceps_r: 'Bends the elbow.', biceps_l: 'Bends the elbow.', upper_traps_r: 'Steady the shoulder blades; avoid shrugging.', upper_traps_l: 'Steady the shoulder blades; avoid shrugging.', forearm_flexors_r: 'Grip the handles.', forearm_flexors_l: 'Grip the handles.', core: 'Holds the trunk against the pad.' },
    'exercise.safety.cautions': ['Stop if sharp pain, numbness or tingling occurs.', 'Plate load is user-chosen: start light and keep the chest on the pad.', 'Let the levers come back onto their stops before letting go.', 'Muscle glow colours and activation curves are illustrative, not measured EMG.'],
    'exercise.safety.regressions': ['Lighter plates.', 'Cable high row.'],
    'exercise.safety.progressions': ['Heavier plates.', 'Pause rows with a 2 s squeeze.'],
  },
  kin: [
    ['Elbow flexion', 'From nearly straight to about 90 degrees at the end of the row (clinical opinion)'],
    ['Shoulder abduction', 'Upper arms about level with the shoulders; horizontal abduction with the arm raised works the posterior deltoid (clinical opinion)'],
    ['Grip', 'Overhand (pronated) on horizontal handles, wider than the shoulders (clinical opinion)'],
    ['Lever', 'Each handle rides an arc about a pivot high above the athlete (machine design)'],
    ['Shoulder blades', 'Protracted at the reach, retracted at the end; retraction drives the middle trapezius and rhomboids (clinical opinion)'],
    ['Tempo', 'About 1.2 s back and 2 s forward (clinical opinion)'],
  ],
});
let padX = 0;
const R = G3.arcPress(meta, {
  type: 'seated_row', seq: true, NK: 14, params: { load: 'plates', endRot: [0, 0, 0], seat: { x: 0, y: 46, d: 40, w: 38, t: 8 } },
  prep: (b) => { const W = L.fk(b), S0 = W.shoulder_r.p; padX = r1(Math.max(...[-24, -14, -6].map((dy) => B7.chestFrontX(W, S0[1] + dy))) + 4.3); },
  arc: (W0, S) => ({ G0: [r1(S[0] + E('GX', 12)), r1(S[1] + E('GY', -2)), r1(S[2] + E('GZ', 16))], G1: [r1(S[0] + 56), r1(S[1] - 2), r1(S[2] + E('GZ', 16))], radius: E('RAD', 110), side: E('SIDE', 1) }),
  extra: (W0, S) => ({ pads: [{ c: [padX, r1(S[1] - 14), 0], size: [8, 28, 30], kind: 'box', post: false }] }),
  range: (A1) => G3.rangeOf(0, A1, 3),
  palm: () => [0, -1, 0], wPalm: 2, g0: { plane: -10, elev: 85, axial: 0, pron: 170, flex: 100 }, g1: { plane: 85, elev: 85, axial: -60, pron: 170, flex: 10 },
  elbow0: (W0, S) => V.add(S, V.scale(V.norm(Bp.armDir(E('EP', -15), E('EE', 82))), L.UA)),
  elbow1: (W0, S, Fr, G0, G1) => V.add(S, V.scale(V.norm(V.sub(G1, S)), L.UA)),
  partSkip: { seat: /^(hand|thumb|forearm)_/, pad0: /^(hand|thumb|forearm|upperarm|elbow|biceps|triceps)_/ },
});
const { set, Wt, Wb, M, rep } = R, d = G3.deg;
set('Elbow flexion', 'setup', `${d(C.elbowAng(Wt))} with the arms reaching forward`); set('Elbow flexion', 'peak', `${d(C.elbowAng(Wb))} at the end of the row`);
set('Shoulder abduction', 'setup', 'Arms reaching forward at shoulder height'); set('Shoulder abduction', 'peak', `Elbows ${Math.round(Wb.elbow_r.p[1] - R.S[1])} cm from shoulder height, ${r1(R.S[0] - Wb.elbow_r.p[0])} cm behind the shoulders`);
set('Grip', 'setup', `Overhand, handles ${r1(2 * R.arc.G1[2])} cm apart`); set('Grip', 'peak', 'Unchanged');
set('Lever', 'setup', `Pivot ${M.P.pivot[1]} cm high, ${r1(M.P.pivot[0] - R.S[0])} cm ahead of the shoulders`); set('Lever', 'peak', `Levers swing ${Math.abs(R.A1)}°; hands within ${G3.offArcOf(rep)} cm of the arcs`);
set('Shoulder blades', 'setup', 'Protracted (reaching)'); set('Shoulder blades', 'peak', 'Retracted (squeezed)');
set('Tempo', 'setup', 'Pause 0.5 s with the arms long'); set('Tempo', 'peak', '1.3 s back, 0.4 s squeeze, 2 s forward');
G3.fillDash(R.ex);
console.log(G3.summary('Machine Seated Upper Back Row', R));
