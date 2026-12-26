// Resistance Band Front Plank With Kicked Leg:
// forearm plank on a mat (elbows under the shoulders, body in one line,
// on the balls of the feet), a mini band looped round both ankles. Keeping the pelvis square and still, the straight
// right leg kicks up and back against the band to about 20 degrees above the body line, short squeeze, and lowers under
// control until the toes almost touch; repeat, then switch legs. Authored on the right. Plank base and leg lift from
// b6-18 forearmPlank / liftLeg (as in author-front-plank-with-leg-lift.js); GA.bandLoop round the ankles.
const L = require('./lib');
const { V } = L;
const H = require('./families/hips');
const B = require('./families/b6-18');
const PR = require('./families/prone');
const GA = require('./families/gear-attach');
const G = require('./families/gear-g3attach');
const K = require('./families/b7-08');
const X = require('./families/b8-37');

const m = K.meta({ band: false,
  id: 'resistance-band-front-plank-with-kicked-leg', name: 'Resistance Band Front Plank With Kicked Leg', url: '',
  aliases: ['Banded plank leg kick', 'Forearm plank glute kick with mini band', 'Plank kickback with band'], bodyPart: 'Hips (glutes)', secondary: ['Waist (core)', 'Shoulders'],
  equipment: ['Resistance band (mini loop around the ankles)', 'Mat'], mechanics: 'Compound (hip extension in an anti-extension hold)', plane: 'Sagittal', side: 'right', cam: 'side', difficulty: 'Intermediate',
  muscles: { target: ['glute_max_r', 'core'], synergist: ['hamstrings_r', 'obliques_r', 'obliques_l'], stabilizer: ['glute_med_l', 'serratus_r', 'serratus_l', 'ant_deltoid_r', 'ant_deltoid_l', 'quads_l', 'spinal_extensors_r', 'spinal_extensors_l'] },
  notes: { glute_max_r: 'Kicks the straight leg up and back against the band (Macadam 2019).', core: 'Rectus abdominis holds the plank line; lifting a leg raises the demand (Escamilla 2016; Oliva-Lozano 2020).', hamstrings_r: 'Assist hip extension (clinical opinion).', obliques_r: 'Stop the pelvis rotating toward the lifted leg (clinical opinion).', obliques_l: 'Stop the pelvis rotating (clinical opinion).', glute_med_l: 'Holds the pelvis level over the supporting leg (clinical opinion).', serratus_r: 'Keeps the shoulder blades on the ribs (clinical opinion).', ant_deltoid_r: 'Holds the forearm support (clinical opinion).', quads_l: 'Keep the supporting knee straight (clinical opinion).', spinal_extensors_r: 'Hold the neutral spine (clinical opinion).' },
  breathing: { pattern: 'Breathe out as the leg kicks up, breathe in as it lowers.', cadence: 'About 0.8 s up, 0.4 s squeeze, 1.2 s down' },
  rx: { reps: '10-15 per side', tempo: '1-0-1-0', progression: 'Stronger band, or a high plank on the hands' },
  ph: [['Plank, band on', 0.8, 'Forearm plank, elbows under the shoulders, body in one line, mini band round both ankles.'], ['Kick up', 0.8, 'Breathe out and kick the straight right leg up and back against the band.'], ['Squeeze', 0.4, 'Squeeze the glute at the top; hips stay square and level.'], ['Lower', 1.2, 'Breathe in and lower the leg under control.'], ['Reset', 0.6, 'Toes almost touch; repeat, then switch legs.']],
  mistakes: [['Hips rotating open toward the kicking leg', 'Keep both hip bones pointing at the floor.'], ['Arching the low back to kick higher', 'Kick only as high as the plank line holds.'], ['Hips sagging', 'Brace the abs and squeeze the supporting glute.'], ['Bending the kicking knee', 'Keep the leg long.']],
  kin: [['Body line', 'Shoulders, hips and the supporting ankle in line (Escamilla 2016)', ['escamilla2016']], ['Hip extension', 'Kick to about 15-25 degrees above the body line (clinical opinion; Macadam 2019)', ['macadam2019']], ['Band', 'Mini loop round both ankles (elastic resistance, Andersen 2010)', ['andersen2010']], ['Tempo', 'Brisk up, controlled down (clinical opinion)', []]],
  safety: { cautions: ['Check the band for nicks before use; a snapping band can sting.', 'Low-back discomfort: lower the kick height or drop to the knees.'], modify: ['Kneeling plank with the kick.'], regressions: ['Front plank with leg lift (no band).'], progressions: ['Stronger band.', 'High plank on the hands.'] },
  act: { glute_max_r: [0.15, 0.75], core: [0.45, 0.65], hamstrings_r: [0.1, 0.4], obliques_r: [0.3, 0.45], obliques_l: [0.3, 0.45], glute_med_l: [0.2, 0.35], serratus_r: [0.25, 0.3], serratus_l: [0.25, 0.32], ant_deltoid_r: [0.2, 0.25], ant_deltoid_l: [0.2, 0.28], quads_l: [0.2, 0.28], spinal_extensors_r: [0.15, 0.25], spinal_extensors_l: [0.15, 0.25] },
  props: [{ id: 'mat', kind: 'mat', center: [0, 0, 0], size: [190, 0.6, 70] }],
  guides: [{ id: 'footPath', kind: 'path', joint: 'ankle_r', from: 0.8, to: 1.6, label: 'Straight leg kicks up and back' }],
  checks: { plantedContacts: ['leg_l'] },
});

const F = B.forearmPlank();
const { plank0, contacts, E } = F;
const W0 = L.fk(plank0, contacts);
const LIFT = X.ENV('LIFT', 20), lineHip = plank0.ch.hip_r.flex;
const opt = { hipTop: B.r3(lineHip - LIFT), knee0: plank0.ch.knee_r.flex, ankle0: plank0.ch.ankle_r.dorsi, kneeTop: 2, ankleTop: -28 };
const { poses, keyframes } = G.rep((f) => B.liftLeg(plank0, 'r', f, opt), { rest: 0.8, top: 1.6, hold: 2.0, back: 3.2, end: 3.8 });
const ex = H.module_(m, contacts, poses, keyframes);
const mat = ex.props.find((p) => p.kind === 'mat'); mat.center = [Math.round((W0.head_c1.p[0] + W0.ankle_r.p[0]) / 2), 0, 0];
const band = GA.bandLoop({ where: 'ankles', id: 'miniband' });
ex.props = ex.props.concat([band]);
const Bp = G.bandProbe(band);
const trunkV = V.angle(V.sub(W0.neck_c7.p, W0.pelvis.p), [0, 1, 0]);
ex.checks.measure = { name: 'trunkFlexion', min: Math.floor(trunkV - 1), max: Math.ceil(trunkV + 1) };
const sw = PR.sweep(ex, ['r', 'l'].map((s) => ({ joint: `elbow_${s}`, p: E[s] })));
let footMin = 1e9;
const rep = H.loopReport(ex, { planted: ['leg_l'], probe: (W, pz) => { Bp.probe(W); if (pz.ik.leg_r.weight < 0.999) footMin = Math.min(footMin, H.bottomOf(W, 'foot_r')); } });
const Wt = L.fk(poses.top, contacts), set = H.setKin(ex);
const legAbove = (W) => V.angle(V.sub(W.ankle_r.p, W.hip_r.p), V.sub(W0.ankle_r.p, W0.hip_r.p));
set('Body line', 'setup', `${B.deg(B.bodyLine(W0))} off straight (shoulder-hip-ankle)`); set('Body line', 'peak', 'Unchanged on the supporting leg (pelvis fixed)');
set('Hip extension', 'setup', `Hip ${B.deg(lineHip)} (in line with the trunk)`); set('Hip extension', 'peak', `Leg ${B.deg(legAbove(Wt))} above the body line, foot ${Math.round(Wt.ankle_r.p[1] - W0.ankle_r.p[1])} cm up`);
set('Band', 'setup', `Round both ankles (${Math.round(Bp.gap[0])} cm apart)`); set('Band', 'peak', `Stretched to ${Math.round(Bp.gap[1])} cm`);
set('Tempo', 'setup', '0.8 s plank'); set('Tempo', 'peak', '0.8 s up, 0.4 s squeeze, 1.2 s down');
if (sw.slide > 0.05 || sw.drift > 0.05) X.fail(m.exercise.id, `forearms move ${JSON.stringify(sw)}`);
if (Bp.clear < 0) X.fail(m.exercise.id, 'legs overlap inside the band');
console.log(`Band Plank Kicked Leg: wrote ${K.finish(ex, rep)}\n  ${JSON.stringify(rep)} sweep ${JSON.stringify(sw)} band ${G.fmt(Bp.gap)} footMin ${footMin.toFixed(1)}`);
