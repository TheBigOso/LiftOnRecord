// Band standing leg extension:
// standing tall on the left leg (planted contact), hands on the hips, back to a rack. A band
// looped low round the rack upright behind is cuffed round the right shin just above the ankle. The right thigh is held
// up in front at about 55 degrees of hip flexion; from the knee bent about 95 degrees the knee straightens against the
// band until the leg is nearly straight, short squeeze, then bends back slowly. Only the shin moves. Authored on the
// right. Poses from gear-g3attach standLeg; band end body-mounted on the shin (build/families/b8-37.js ankleBand).
const L = require('./lib');
const { V, Q, r1 } = L;
const H = require('./families/hips');
const G = require('./families/gear-g3attach');
const BC = require('./families/b5-bandcore');
const K = require('./families/b7-08');
const X = require('./families/b8-37');

const m = K.meta({
  id: 'band-standing-leg-extension', name: 'Band standing leg extension', url: '',
  aliases: ['Standing banded knee extension', 'Standing band quad extension', 'Single-leg band leg extension, standing'], bodyPart: 'Thighs (quadriceps)', secondary: ['Hips (hip flexors)'],
  equipment: ['Resistance band', 'Rack upright (low band anchor behind)'], mechanics: 'Isolation (knee extension)', plane: 'Sagittal', side: 'right', cam: 'side',
  muscles: { target: ['quads_r'], synergist: ['hip_flexors_r'], stabilizer: ['glute_med_l', 'quads_l', 'calves_l', 'core'], lengthened: ['hamstrings_r'] },
  notes: { quads_r: 'Straighten the knee against the band; open-chain knee extension isolates the quadriceps (Escamilla 1998).', hip_flexors_r: 'Hold the thigh up in front (clinical opinion).', glute_med_l: 'Holds the pelvis level over the stance leg (Boren 2011).', quads_l: 'Keep the stance knee soft and steady (clinical opinion).', calves_l: 'Balance on the stance foot (clinical opinion).', core: 'Keeps the trunk tall against the band pull (clinical opinion).', hamstrings_r: 'Lengthen as the knee straightens with the hip flexed (clinical opinion).' },
  breathing: { pattern: 'Breathe out as the knee straightens, breathe in as it bends.', cadence: 'About 1.2 s out, 0.5 s squeeze, 1.8 s back' },
  rx: { reps: '12-15 per side', tempo: '1-1-2-0', progression: 'Stronger band, or step farther from the rack' },
  ph: [['Stand, thigh up', 0.8, 'Stand tall on the left leg, back to the rack, band cuffed round the right shin; lift the right thigh in front, knee bent.'], ['Straighten', 1.2, 'Breathe out and straighten the right knee against the band; the thigh stays up.'], ['Squeeze', 0.5, 'Squeeze the quads with the leg almost straight.'], ['Bend back', 1.8, 'Breathe in and let the band bend the knee slowly.'], ['Reset', 0.7, 'Keep the thigh up; repeat, then switch legs.']],
  mistakes: [['Thigh dropping as the knee straightens', 'Hold the thigh at the same height; only the shin moves.'], ['Leaning back', 'Stand tall over the stance foot.'], ['Snapping the knee straight', 'Stop just short of locking.']],
  kin: [['Knee flexion', 'From about 95 degrees to about 10 degrees (open-chain knee extension, Escamilla 1998)', ['escamilla1998']], ['Hip', 'Thigh held at about 50-60 degrees of flexion (clinical opinion)', []], ['Band', 'Low anchor behind, cuffed above the ankle (elastic resistance, Andersen 2010)', ['andersen2010']], ['Tempo', 'Controlled (clinical opinion)', []]],
  safety: { cautions: ['Front-of-knee pain: a shorter range or lighter band.'], modify: ['Poor balance: one hand on a wall or the rack.'], regressions: ['Seated band knee extension.'], progressions: ['Stronger band.', 'A 2 s hold at the top.'] },
  act: { quads_r: [0.12, 0.75], hip_flexors_r: [0.25, 0.35], glute_med_l: [0.25, 0.35], quads_l: [0.15, 0.2], calves_l: [0.15, 0.2], core: [0.1, 0.18] },
  guides: [{ id: 'anklePath', kind: 'path', joint: 'ankle_r', from: 0.8, to: 2.0, label: 'Shin swings forward and up' }, { id: 'kneeAngle', kind: 'jointAngle', joint: 'knee_r', normBand: [5, 15], label: 'Knee almost straight' }],
  checks: { stillJoints: ['ankle_l', 'knee_r'], plantedContacts: ['leg_l'] },
});

const K0 = 95, K1 = 10, HF = 55;
const S = G.standLeg({ leg: (f) => ({ hip: { flex: HF, abd: 3, rot: 0 }, knee: K0 + (K1 - K0) * f, ankle: 0 }), lift: null });
const { poses, keyframes } = G.rep(S.poseAt);
const ex = H.module_(m, S.contacts, poses, keyframes);
const W0 = L.fk(poses.rest, S.contacts), Wt = L.fk(poses.top, S.contacts), Wm = L.fk(S.poseAt(0.5), S.contacts);
const em = V.add(Wm.ankle_r.p, Q.rot(Wm.ankle_r.q, X.OFF));
const rk = BC.uprightX(r1(W0.pelvis.p[0] - X.ENV('AXD', 55)), r1(em[2]), { toward: -1, hookY: 140 }), ANCHOR = rk.anchor(X.ENV('AY', 30));
ex.props = [rk.prop, X.ankleBand(ANCHOR)];
const P = X.ankleProbe(ANCHOR); let footMin = 1e9;
const rep = H.loopReport(ex, { planted: S.planted, probe: (W, pz, t) => { P.probe(W, pz, t); footMin = Math.min(footMin, H.bottomOf(W, 'foot_r')); } });
const set = H.setKin(ex);
set('Knee flexion', 'setup', `≈${Math.round(H.kneeOf(W0, 'r'))}°`); set('Knee flexion', 'peak', `≈${Math.round(H.kneeOf(Wt, 'r'))}°`);
set('Hip', 'setup', `Thigh up at ${HF}° of hip flexion (${Math.round(G.thighFwd(W0))}° from vertical)`); set('Hip', 'peak', 'Unchanged');
set('Band', 'setup', `Looped round the upright ${Math.round(W0.pelvis.p[0] - ANCHOR[0])} cm behind the hips at ${ANCHOR[1]} cm; strand ${Math.round(P.len[0])} cm`); set('Band', 'peak', `Strand ${Math.round(P.len[1])} cm with the knee straight; at least ${r1(P.line.d)} cm from the body`);
set('Tempo', 'setup', 'Stand 0.8 s'); set('Tempo', 'peak', '1.2 s out, 0.5 s squeeze, 1.8 s back');
if (P.line.d < 0.3) X.fail(m.exercise.id, `band through the body ${JSON.stringify(P.line)}`);
if (footMin < 3) X.fail(m.exercise.id, `foot low ${footMin}`);
if (rep.slide > 0.05) X.fail(m.exercise.id, 'planted foot slides');
console.log(`Band standing leg extension: wrote ${K.finish(ex, rep, { measure: 'kneeFlexion' })}\n  ${JSON.stringify(rep)} line ${JSON.stringify(P.line)} len ${P.len.map(Math.round)} foot ${footMin.toFixed(1)}`);
