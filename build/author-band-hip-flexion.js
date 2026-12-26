// Band Hip Flexion:
// standing tall on the left leg (planted contact), hands on the hips, back to a rack. A band looped
// low round the rack upright behind is cuffed round the right shin just above the ankle. From the right leg a little
// behind the body, the leg swings forward and up with the knee almost straight to about 50 degrees of hip flexion,
// pause, then returns slowly against the band. The trunk stays tall. The band version of author-cable-standing-hip-
// flexion.js. Authored on the right. Poses from gear-g3attach standLeg; band end body-mounted on the shin (b8-37.js).
const L = require('./lib');
const { V, Q, r1 } = L;
const H = require('./families/hips');
const G = require('./families/gear-g3attach');
const BC = require('./families/b5-bandcore');
const K = require('./families/b7-08');
const X = require('./families/b8-37');

const m = K.meta({
  id: 'band-hip-flexion', name: 'Band Hip Flexion', url: '',
  aliases: ['Standing band hip flexion', 'Banded straight-leg raise, standing', 'Band front leg raise'], bodyPart: 'Hips (hip flexors)', secondary: ['Thighs (quadriceps)', 'Core'],
  equipment: ['Resistance band', 'Rack upright (low band anchor behind)'], mechanics: 'Isolation (hip flexion)', plane: 'Sagittal', side: 'right', cam: 'side',
  muscles: { target: ['hip_flexors_r'], synergist: ['quads_r'], stabilizer: ['glute_med_l', 'core', 'quads_l', 'calves_l'], lengthened: ['hamstrings_r', 'glute_max_r'] },
  notes: { hip_flexors_r: 'Iliopsoas and the other hip flexors swing the leg forward against the band (clinical opinion).', quads_r: 'Rectus femoris flexes the hip and keeps the knee straight (clinical opinion).', glute_med_l: 'Holds the pelvis level over the stance leg (Boren 2011).', core: 'Stops the trunk leaning back (clinical opinion).', quads_l: 'Steady the stance knee (clinical opinion).', calves_l: 'Balance on the stance foot (clinical opinion).', hamstrings_r: 'Lengthen as the straight leg rises (clinical opinion).', glute_max_r: 'Lengthens as the hip flexes (clinical opinion).' },
  breathing: { pattern: 'Breathe out as the leg swings up, breathe in as it returns.', cadence: 'About 1.2 s up, 0.5 s hold, 1.8 s back' },
  rx: { reps: '12-15 per side', tempo: '1-1-2-0', progression: 'Stronger band, or step farther from the rack' },
  ph: [['Stand, leg back', 0.8, 'Stand tall on the left leg, back to the rack, band cuffed round the right shin; right leg a little behind you.'], ['Swing forward', 1.2, 'Breathe out and swing the straight leg forward and up against the band.'], ['Hold', 0.5, 'Pause at about hip-flexion 50 degrees; trunk tall.'], ['Return', 1.8, 'Breathe in and let the leg swing back slowly.'], ['Reset', 0.7, 'Leg a little behind; repeat, then switch legs.']],
  mistakes: [['Leaning back to lift the leg', 'Stand tall; lift only as high as the trunk stays still.'], ['Bending the knee', 'Keep the knee almost straight.'], ['Letting the band yank the leg back', 'Return over about 2 s.']],
  kin: [['Hip flexion', 'From a little behind to about 50 degrees in front (clinical opinion)', []], ['Knee', 'Soft at the back, almost straight at the top (clinical opinion)', []], ['Band', 'Low anchor behind, cuffed above the ankle (elastic resistance, Andersen 2010)', ['andersen2010']], ['Tempo', 'Controlled (clinical opinion)', []]],
  safety: { cautions: ['Pinch at the front of the hip: lift less high.'], modify: ['Poor balance: one hand on a wall.'], regressions: ['Standing knee raise without a band.'], progressions: ['Stronger band.', 'Cable standing hip flexion.'] },
  act: { hip_flexors_r: [0.12, 0.72], quads_r: [0.1, 0.4], glute_med_l: [0.25, 0.38], core: [0.12, 0.25], quads_l: [0.15, 0.2], calves_l: [0.15, 0.2] },
  guides: [{ id: 'anklePath', kind: 'path', joint: 'ankle_r', from: 0.8, to: 2.0, label: 'Straight leg swings forward' }],
  checks: { stillJoints: ['ankle_l'], plantedContacts: ['leg_l'] },
});

const H0 = -6, H1 = 50;
const S = G.standLeg({ leg: (f) => ({ hip: { flex: H0 + (H1 - H0) * f, abd: 3, rot: 0 }, knee: 40 - 34 * Math.min(1, f * 1.3), ankle: 4 }), lift: 3 });
const { poses, keyframes } = G.repDense(S.poseAt, {}, 6);
const ex = H.module_(m, S.contacts, poses, keyframes);
const W0 = L.fk(poses.rest, S.contacts), Wt = L.fk(poses.top, S.contacts);
const e0 = V.add(W0.ankle_r.p, Q.rot(W0.ankle_r.q, X.OFF));
const rk = BC.uprightX(r1(e0[0] - X.ENV('AXD', 45)), r1(e0[2]), { toward: -1, hookY: 140 }), ANCHOR = rk.anchor(X.ENV('AY', 14));
ex.props = [rk.prop, X.ankleBand(ANCHOR)];
const P = X.ankleProbe(ANCHOR); let footMin = 1e9;
const rep = H.loopReport(ex, { planted: S.planted, probe: (W, pz, t) => { P.probe(W, pz, t); footMin = Math.min(footMin, H.bottomOf(W, 'foot_r')); } });
const set = H.setKin(ex);
set('Hip flexion', 'setup', `≈${Math.round(G.legFwd(W0))}° (leg behind the body)`); set('Hip flexion', 'peak', `≈${Math.round(G.legFwd(Wt))}° (hip ${poses.top.ch.hip_r.flex}°)`);
set('Knee', 'setup', `≈${Math.round(H.kneeOf(W0, 'r'))}°`); set('Knee', 'peak', `≈${Math.round(H.kneeOf(Wt, 'r'))}°`);
set('Band', 'setup', `Looped round the upright ${Math.round(e0[0] - ANCHOR[0])} cm behind the foot at ${ANCHOR[1]} cm; strand ${Math.round(P.len[0])} cm`); set('Band', 'peak', `Strand ${Math.round(P.len[1])} cm at the top; at least ${r1(P.line.d)} cm from the body`);
set('Tempo', 'setup', 'Stand 0.8 s'); set('Tempo', 'peak', '1.2 s up, 0.5 s hold, 1.8 s back');
if (P.line.d < 0.3) X.fail(m.exercise.id, `band through the body ${JSON.stringify(P.line)}`);
if (footMin < 1) X.fail(m.exercise.id, `foot scuffs the floor ${footMin}`);
if (rep.slide > 0.05) X.fail(m.exercise.id, 'planted foot slides');
console.log(`Band Hip Flexion: wrote ${K.finish(ex, rep, { measure: 'hipFlexion' })}\n  ${JSON.stringify(rep)} line ${JSON.stringify(P.line)} len ${P.len.map(Math.round)} foot ${footMin.toFixed(1)}`);
