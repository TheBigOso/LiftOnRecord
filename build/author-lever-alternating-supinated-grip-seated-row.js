// Machine Alternating Supinated Grip Seated Row:
// seated on a plate-loaded iso-lateral row machine (prop kind
// 'lever_machine', type seated_row re-fitted as in author-lever-seated-single-arm-row.js: one lever per side hanging from a
// pivot high above, chest pad), feet flat, chest against the pad, an underhand (palms-up) grip on horizontal handles. One
// arm at a time: the right handle is rowed back along its lever arc to beside the lower ribs, elbow close to the body, and
// returned while the left arm stays long holding its handle forward; then the left arm rows. The rep is solved on the
// right arm (gear-g3m arcPress, sequential keys, left mirrored) and turned into the alternating loop with the resting arm
// held at its start (build/families/b8-29.js alternate); each lever follows its own hand. Bilateral (alternating).
const L = require('./lib');
const { V, r1, clone } = L;
const C = require('./families/eq-cable');
const G3 = require('./families/gear-g3m');
const B7 = require('./families/b7-01');
const F = require('./families/b8-29');
const ov = {
  id: 'lever-alternating-supinated-grip-seated-row', name: 'Machine Alternating Supinated Grip Seated Row', url: '',
  aliases: ['Alternating underhand machine row', 'Iso-lateral seated row, alternating, palms up', 'Plate-loaded alternating reverse-grip row'],
  exercise: { equipment: ['Plate-loaded seated row machine (iso-lateral lever arms, chest pad, horizontal handles)', 'Weight plates'], laterality: 'Bilateral (alternating)' },
  cues: [
    'Sit with the chest against the pad and the feet flat; reach forward and take both handles with the palms up, arms long.',
    'Breathe out and row the right handle back to beside the lower ribs, elbow close to the body; the left arm stays long.',
    'Squeeze the right shoulder blade back with the chest still on the pad; trunk square.',
    'Breathe in and let the handle go forward along its arc until the arm is long; then row with the left arm.',
    'Let the shoulder blade reach forward at the end without twisting off the pad.',
  ],
  mistakes: [['Twisting the trunk toward the rowing arm', 'Keep both shoulders square to the pad.'], ['Curling the handle with the wrist', 'Keep the wrist straight; pull with the elbow.'], ['Letting the resting arm drop', 'Keep holding the resting handle forward with a long arm.'], ['Chest leaving the pad', 'Keep the chest on the pad through every rep.']],
  safety: { cautions: ['Stop if sharp pain, numbness or tingling occurs.', 'Plate load is user-chosen: start light and keep the chest on the pad.', 'Elbow or biceps discomfort with the underhand grip: use the neutral handles.', 'Let each lever come back onto its stop before letting go.'], modify: ['Shoulder discomfort: shorten the range at the back.'], regressions: ['Lighter plates.', 'Seated cable row, underhand grip.'], progressions: ['Heavier plates.', 'Pause rows with a 2 s squeeze.'] },
};
const base = F.meta('lever-lying-t-bar-row', ov);
base.exercise.muscles = { target: ['lats_r', 'lats_l', 'rhomboids_midtrap_r', 'rhomboids_midtrap_l'], synergist: ['biceps_r', 'biceps_l', 'post_deltoid_r', 'post_deltoid_l'], stabilizer: ['forearm_flexors_r', 'forearm_flexors_l', 'obliques_r', 'obliques_l', 'core'], lengthened: ['lats_r', 'lats_l'] };
for (const k of ['obliques_r', 'obliques_l', 'core']) base.activation[k] = [[0, 0.2], [base.timeline.duration, 0.2]];
base.exercise.muscleNotes = { lats_r: 'Pull the elbow back close to the body; the underhand grip keeps it in.', lats_l: 'Pull the elbow back close to the body; the underhand grip keeps it in.', rhomboids_midtrap_r: 'Squeeze the shoulder blade back at the end of each row.', rhomboids_midtrap_l: 'Squeeze the shoulder blade back at the end of each row.', biceps_r: 'Works harder with the palm up.', biceps_l: 'Works harder with the palm up.', post_deltoid_r: 'Draws the upper arm back.', post_deltoid_l: 'Draws the upper arm back.', forearm_flexors_r: 'Hold the handle.', forearm_flexors_l: 'Hold the handle.', obliques_r: 'Keep the trunk square against the one-sided pull.', obliques_l: 'Keep the trunk square against the one-sided pull.', core: 'Holds the trunk upright against the pad.' };
base.exercise.kinematics = [
  { measure: 'Elbow flexion', setup: '', peak: '', norm: 'From nearly straight to well bent at the lower ribs (clinical opinion)', sources: [] },
  { measure: 'Shoulder extension', setup: '', peak: '', norm: 'Elbow travels from in front of the shoulder to beside the trunk (clinical opinion)', sources: [] },
  { measure: 'Grip', setup: '', peak: '', norm: 'Supinated: palms up on horizontal handles (clinical opinion)', sources: [] },
  { measure: 'Lever', setup: '', peak: '', norm: 'Each handle rides an arc about a pivot high above the athlete (machine design)', sources: [] },
  { measure: 'Tempo', setup: '', peak: '', norm: 'About 1.2 s back and 2 s forward per arm (clinical opinion)', sources: [] },
];
base.checks.measure = { name: 'hipFlexion', min: 70, max: 100 };
require('fs').writeFileSync(require('path').join(__dirname, 'meta/lever-alternating-supinated-grip-seated-row.json'), JSON.stringify(require('./clean-meta')(base), null, 1));
delete require.cache[require.resolve('./meta/lever-alternating-supinated-grip-seated-row.json')];
const meta = require('./meta/lever-alternating-supinated-grip-seated-row.json');
let padX = 0, RR = null;
{
  RR = G3.arcPress(meta, {
    type: 'seated_row', seq: true, NK: 14, maxOffArc: 1.2, params: { load: 'plates', endRot: [0, 0, 0], seat: { x: 0, y: 46, d: 40, w: 38, t: 8 } },
    prep: (b) => { const W = L.fk(b), S0 = W.shoulder_r.p; padX = r1(Math.max(...[-24, -14, -6].map((dy) => B7.chestFrontX(W, S0[1] + dy))) + 4.3); },
    arc: (W0, S) => { const z = r1(S[2] + 2); return { G0: [r1(S[0] + 10), r1(S[1] - 22), z], G1: [r1(S[0] + 58), r1(S[1] - 12), z], radius: 110, side: 1 }; },
    extra: (W0, S) => ({ pads: [{ c: [padX, r1(S[1] - 14), 0], size: [8, 28, 30], kind: 'box', post: false }] }),
    range: (A1) => G3.rangeOf(0, A1, 3),
    palm: () => [0, 1, 0], wPalm: 2, g0: { plane: -40, elev: 30, axial: 20, pron: 5, flex: 110 }, g1: { plane: 80, elev: 80, axial: 0, pron: 5, flex: 10 },
    elbow0: (W0, S) => V.add(S, V.scale(V.norm([-0.6, -0.75, 0.15]), L.UA)),
    elbow1: (W0, S, Fr, G0, G1) => V.add(S, V.scale(V.norm(V.sub(V.add(G1, [-4, -4, 0]), S)), L.UA)),
    partSkip: { seat: /^(hand|thumb|forearm)_/, pad0: /^(hand|thumb|forearm|upperarm|elbow|biceps|triceps)_/ },
  });
}
const ex = RR.ex;
const { Wt, Wb, M, rep } = RR, d = G3.deg;
const set = (m, f, v) => F.K9.setKin(ex, m, f, v);
set('Elbow flexion', 'setup', `${d(C.elbowAng(Wt))} with the arm reaching forward`); set('Elbow flexion', 'peak', `${d(C.elbowAng(Wb))} at the end of the row`);
set('Shoulder extension', 'setup', 'Arm reaching forward at chest height'); set('Shoulder extension', 'peak', `Elbow ${r1(RR.S[0] - Wb.elbow_r.p[0])} cm behind the shoulder, beside the trunk`);
set('Grip', 'setup', 'Palms up on the horizontal handles'); set('Grip', 'peak', 'Unchanged; the resting hand keeps its handle forward');
set('Lever', 'setup', `Pivot ${M.P.pivot[1]} cm high, ${r1(M.P.pivot[0] - RR.S[0])} cm ahead of the shoulders`); set('Lever', 'peak', `Each lever swings ${Math.abs(RR.A1)}° with its own hand`);
set('Tempo', 'setup', 'Pause 0.5 s with the arm long'); set('Tempo', 'peak', '1.3 s back, 0.4 s squeeze, 2 s forward, then the other arm');
F.alternate(ex);
const am = F.altMeta(clone(meta));
ex.timeline = Object.assign({}, ex.timeline, { phases: am.timeline.phases }); ex.activation = am.activation;
ex.guides = [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.5, to: 1.8, label: 'Right handle back along its arc' }];
const mm = clone(meta); mm.timeline = ex.timeline; mm.activation = ex.activation; mm.guides = ex.guides;
require('fs').writeFileSync(require('path').join(__dirname, 'meta/lever-alternating-supinated-grip-seated-row.json'), JSON.stringify(require('./clean-meta')(mm), null, 1));
G3.fillDash && G3.fillDash(ex);
console.log(`  arc: ${JSON.stringify({ arms: rep.arms, clear: rep.clear })}`);
F.finishVariant(ex, 'Machine Alternating Supinated Grip Seated Row');
