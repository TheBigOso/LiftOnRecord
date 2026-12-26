// Band Hip Lift:
// lying on the back on a mat, knees bent and feet flat about hip width (planted leg contacts), hands
// on the floor beside the hips (planted), a mini band looped just above both knees. Pressing the knees out against the
// band, drive through the heels and lift the pelvis until knees, hips and shoulders line up, squeeze, then lower slowly.
// Bilateral. Bridge solve from b6-14 makeBridge (as in author-resistance-band-single-leg-bridge.js, both feet down) with
// the knee poles pushed a little out; GA.bandLoop above the knees.
const L = require('./lib');
const { r1 } = L;
const H = require('./families/hips');
const X = require('./families/b6-14');
const GA = require('./families/gear-attach');
const G = require('./families/gear-g3attach');
const K = require('./families/b7-08');
const Y = require('./families/b8-37');

const m = K.meta({ band: false,
  id: 'band-hip-lift', name: 'Band Hip Lift', url: '',
  aliases: ['Banded glute bridge', 'Mini band hip lift', 'Glute bridge with knee band'], bodyPart: 'Hips (glutes)', secondary: ['Thighs (hamstrings)', 'Core'],
  equipment: ['Resistance band (mini loop above the knees)', 'Mat'], mechanics: 'Isolation (hip extension)', plane: 'Sagittal', side: 'bilateral', cam: 'side',
  muscles: { target: ['glute_max_r', 'glute_max_l'], synergist: ['hamstrings_r', 'hamstrings_l', 'glute_med_r', 'glute_med_l'], stabilizer: ['spinal_extensors_r', 'spinal_extensors_l', 'core', 'quads_r', 'quads_l'] },
  notes: { glute_max_r: 'Extends the hips; bridging is a staple gluteus maximus exercise (Neto 2020).', glute_max_l: 'Extends the hips (Neto 2020).', hamstrings_r: 'Assist hip extension (clinical opinion).', hamstrings_l: 'Assist hip extension (clinical opinion).', glute_med_r: 'Pushes the knee out against the band; abduction bands raise gluteus medius activity in bridging (Selkowitz 2013; Distefano 2009).', glute_med_l: 'Pushes the knee out against the band (Selkowitz 2013).', spinal_extensors_r: 'Hold the bridge (clinical opinion).', spinal_extensors_l: 'Hold the bridge (clinical opinion).', core: 'Keeps the ribs down so the hips, not the low back, do the lifting (clinical opinion).', quads_r: 'Steady the knee angle (clinical opinion).', quads_l: 'Steady the knee angle (clinical opinion).' },
  breathing: { pattern: 'Exhale as the hips lift, inhale as they lower.', cadence: 'About 1.2 s up, 0.5 s squeeze, 1.8 s down' },
  rx: { reps: '12-20', tempo: '1-1-2-0', progression: 'Stronger band, a 3 s squeeze, or single-leg' },
  phases: [
    { id: 'setup', label: 'Lie back, band on', end: 0.8, cue: 'Band just above the knees, feet flat hip width, hands by the hips; press the knees out a little.', w: 0.15 },
    { id: 'up', label: 'Lift the hips', end: 2.0, breath: 'exhale', cue: 'Breathe out, drive through the heels and lift until knees, hips and shoulders line up.', w: 1 },
    { id: 'hold', label: 'Squeeze', end: 2.5, cue: 'Squeeze the glutes, knees pressed out against the band.', w: 1 },
    { id: 'down', label: 'Lower', end: 4.3, breath: 'inhale', cue: 'Breathe in and lower slowly, keeping the band tight.', w: 0.2 },
    { id: 'reset', label: 'Reset', end: 5.0, cue: 'Touch down lightly and repeat.', w: 0.15 },
  ],
  mistakes: [['Knees caving in to the band', 'Keep the knees over the feet, pressing out.'], ['Arching the low back at the top', 'Stop when knees, hips and shoulders line up; ribs down.'], ['Pushing through the toes', 'Drive through the heels.']],
  kin: [['Hip extension', 'Lift until knees, hips and shoulders line up (Neto 2020)', ['neto2020']], ['Knee flexion', 'About 90 degrees at the top (clinical opinion)', []], ['Band', 'Mini loop above both knees; the knees press out (Selkowitz 2013; Andersen 2010)', ['selkowitz2013', 'andersen2010']], ['Tempo', 'Controlled (clinical opinion)', []]],
  safety: { cautions: ['Check the band for nicks before use; a snapping band can sting.', 'Hamstring cramp: walk the feet a little closer to the hips.'], modify: ['Neck discomfort: a thin pad under the head.'], regressions: ['Glute bridge without a band.'], progressions: ['Stronger band.', 'Resistance band single leg bridge.'] },
  act: { glute_max_r: [0.12, 0.75], glute_max_l: [0.12, 0.75], hamstrings_r: [0.1, 0.45], hamstrings_l: [0.1, 0.45], glute_med_r: [0.2, 0.55], glute_med_l: [0.2, 0.55], spinal_extensors_r: [0.1, 0.35], spinal_extensors_l: [0.1, 0.35], core: [0.12, 0.28], quads_r: [0.1, 0.2], quads_l: [0.1, 0.2] },
  props: [{ id: 'mat', kind: 'mat', center: [0, 0, 0], size: [180, 0.6, 70] }],
  guides: [{ id: 'hipPath', kind: 'path', joint: 'pelvis', from: 0.8, to: 2.0, label: 'Hips lift' }],
  checks: { plantedContacts: ['leg_r', 'leg_l', 'arm_r', 'arm_l'] },
});

const Bq = X.makeBridge({ kneeTop: 90, zFoot: 11, poles: { r: [0.15, 1, 0.25], l: [0.15, 1, -0.25] } });
const { poses, keyframes } = G.rep((f) => Bq.poseAt(f));
X.wrapPoses(poses);
const ex = H.module_(m, Bq.contacts, poses, keyframes);
const band = GA.bandLoop({ where: 'knees', id: 'miniband' });
ex.props = ex.props.concat([band]);
const B = G.bandProbe(band);
const rep = H.loopReport(ex, { planted: ['leg_r', 'leg_l', 'arm_r', 'arm_l'], probe: (W) => B.probe(W) });
const Wl = L.fk(poses.rest, Bq.contacts), Wt = L.fk(poses.top, Bq.contacts), set = H.setKin(ex);
set('Hip extension', 'setup', `Hip ≈${Math.round(poses.rest.ch.hip_r.flex)}° flexed, lying (hip joint ${r1(Wl.hip_r.p[1])} cm up)`); set('Hip extension', 'peak', `Hip ≈${Math.round(poses.top.ch.hip_r.flex)}°, knee-hip-shoulder line ${Math.round(Bq.lineAt(Wt))}°, hip joint ${r1(Wt.hip_r.p[1])} cm up`);
set('Knee flexion', 'setup', `≈${Math.round(H.kneeOf(Wl, 'r'))}°`); set('Knee flexion', 'peak', `≈${Math.round(H.kneeOf(Wt, 'r'))}°`);
set('Band', 'setup', `Above both knees (${Math.round(B.gap[0])} cm apart)`); set('Band', 'peak', `${Math.round(B.gap[1])} cm apart; legs ${B.clear.toFixed(1)} cm clear inside the band`);
set('Tempo', 'setup', 'Lying 0.8 s'); set('Tempo', 'peak', '1.2 s up, 0.5 s squeeze, 1.8 s down');
if (B.clear < 0) Y.fail(m.exercise.id, 'legs overlap inside the band');
console.log(`Band Hip Lift: wrote ${K.finish(ex, rep, { measure: 'hipFlexion' })}\n  ${JSON.stringify(rep)} band ${G.fmt(B.gap)} clear ${B.clear.toFixed(1)}`);
