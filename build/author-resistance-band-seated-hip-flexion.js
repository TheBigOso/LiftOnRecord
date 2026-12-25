// Resistance Band Seated Hip Flexion:
// seated tall on the end of a flat bench, hands on the bench behind the hips
// (planted), feet flat about hip width, a mini band looped round both ankles. The left foot stays planted and anchors the
// band; the right knee lifts straight up toward the chest (knee bent about 90 degrees) until the thigh is about 25-30
// degrees above the bench, pause, then lowers slowly until the foot hovers just off the floor. Trunk tall, no leaning
// back. Authored on the right. Seat from gear-g3attach seatedBase / handsOn; GA.bandLoop round the ankles.
const L = require('./lib');
const { r1, clone } = L;
const H = require('./families/hips');
const GA = require('./families/gear-attach');
const G = require('./families/gear-g3attach');
const K = require('./families/b7-08');
const X = require('./families/b8-37');

const m = K.meta({
  id: 'resistance-band-seated-hip-flexion', name: 'Resistance Band Seated Hip Flexion', url: '',
  aliases: ['Seated banded knee lift', 'Seated mini band hip flexion', 'Seated band march'], bodyPart: 'Hips (hip flexors)', secondary: ['Core'],
  equipment: ['Resistance band (mini loop around the ankles)', 'Flat bench'], mechanics: 'Isolation (hip flexion)', plane: 'Sagittal', side: 'right', cam: 'side',
  muscles: { target: ['hip_flexors_r'], synergist: ['quads_r'], stabilizer: ['core', 'quads_l', 'hamstrings_l'] },
  notes: { hip_flexors_r: 'Iliopsoas lifts the thigh against the band; in sitting the hip flexors work in their short range (clinical opinion).', quads_r: 'Rectus femoris assists hip flexion (clinical opinion).', core: 'Keeps the trunk tall instead of leaning back (clinical opinion).', quads_l: 'Hold the left foot down against the band (clinical opinion).', hamstrings_l: 'Steady the planted leg (clinical opinion).' },
  breathing: { pattern: 'Breathe out as the knee lifts, breathe in as it lowers.', cadence: 'About 1.2 s up, 0.5 s hold, 1.8 s down' },
  rx: { reps: '12-15 per side', tempo: '1-1-2-0', progression: 'Stronger band, or a 2 s hold at the top' },
  ph: [['Seated, band on', 0.8, 'Sit tall on the end of the bench, mini band round both ankles, hands on the bench behind you.'], ['Lift the knee', 1.2, 'Breathe out and lift the right knee straight up against the band.'], ['Hold', 0.5, 'Pause with the thigh up; trunk tall.'], ['Lower', 1.8, 'Breathe in and lower the foot slowly.'], ['Reset', 0.7, 'Foot just off the floor; repeat, then switch legs.']],
  mistakes: [['Leaning back to lift the knee', 'Sit tall; the hands only steady you.'], ['Dropping the foot', 'Lower over about 2 s.'], ['Rounding the low back', 'Lift only as high as the back stays tall.']],
  kin: [['Hip flexion', 'From about 90 degrees (thigh on the bench) to about 115-120 degrees (clinical opinion)', []], ['Knee', 'Held at about 90 degrees (clinical opinion)', []], ['Band', 'Mini loop round both ankles (elastic resistance, Andersen 2010)', ['andersen2010']], ['Tempo', 'Controlled (clinical opinion)', []]],
  safety: { cautions: ['Pinching at the front of the hip: lift less high.'], modify: ['Lighter band.'], regressions: ['Seated knee lift without a band.'], progressions: ['Stronger band.', 'Band standing hip flexion.'] },
  act: { hip_flexors_r: [0.12, 0.72], quads_r: [0.1, 0.3], core: [0.12, 0.25], quads_l: [0.1, 0.18], hamstrings_l: [0.08, 0.12] },
  guides: [{ id: 'kneePath', kind: 'path', joint: 'knee_r', from: 0.8, to: 2.0, label: 'Knee lifts toward the chest' }],
  checks: { stillJoints: ['pelvis', 'ankle_l'], plantedContacts: ['arm_r', 'arm_l', 'leg_l'] },
});

const S = G.seatedBase({ half: 11, toe: 4, hipAbd: 3, pitch: 0, handBack: 15, handZ: 12.5, benchLen: 70 });
const contacts = [...S.contacts.arms, S.contacts.legs[1]];
const H0 = X.ENV('H0', 92), H1 = X.ENV('H1', 118);
function poseAt(f) {
  let p = clone(S.pose);
  p.ik = { leg_l: { target: S.FOOT.l.slice(), weight: 1 } };
  p = H.fitLeg(p, 'l', S.contacts.legs[1], S.FOOT.l, { rot: -4 });
  p.ch.hip_r = { flex: r1(H0 + (H1 - H0) * f), abd: 3, rot: -4 }; p.ch.knee_r = { flex: 88 }; p.ch.ankle_r = { dorsi: 0 };
  return G.handsOn(p, S.contacts.arms, S.HAND, { protract: -8, elevate: -8 });
}
const { poses, keyframes } = G.rep(poseAt);
const ex = H.module_(m, contacts, poses, keyframes);
const band = GA.bandLoop({ where: 'ankles', id: 'miniband' });
ex.props = [S.bench.prop, band];
const B = G.bandProbe(band); let footMin = 1e9;
const rep = H.loopReport(ex, { planted: ['arm_r', 'arm_l', 'leg_l'], probe: (W) => { B.probe(W); footMin = Math.min(footMin, H.bottomOf(W, 'foot_r')); } });
const W0 = L.fk(poses.rest, contacts), Wt = L.fk(poses.top, contacts), set = H.setKin(ex);
set('Hip flexion', 'setup', `≈${poses.rest.ch.hip_r.flex}° (thigh on the bench, foot ${Math.round(footMin)} cm off the floor)`); set('Hip flexion', 'peak', `≈${poses.top.ch.hip_r.flex}°, knee ${Math.round(Wt.knee_r.p[1] - W0.knee_r.p[1])} cm higher`);
set('Knee', 'setup', `≈${Math.round(H.kneeOf(W0, 'r'))}°`); set('Knee', 'peak', `≈${Math.round(H.kneeOf(Wt, 'r'))}°`);
set('Band', 'setup', `Round both ankles (${Math.round(B.gap[0])} cm apart)`); set('Band', 'peak', `Stretched to ${Math.round(B.gap[1])} cm`);
set('Tempo', 'setup', 'Seated 0.8 s'); set('Tempo', 'peak', '1.2 s up, 0.5 s hold, 1.8 s down');
if (footMin < 0.5) X.fail(m.exercise.id, `foot scuffs the floor ${footMin}`);
if (B.clear < 0) X.fail(m.exercise.id, 'legs overlap inside the band');
console.log(`Seated Hip Flexion: wrote ${K.finish(ex, rep, { measure: 'hipFlexion' })}\n  ${JSON.stringify(rep)} band ${G.fmt(B.gap)} foot ${footMin.toFixed(1)}`);
