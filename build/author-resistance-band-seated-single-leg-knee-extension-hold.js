// Resistance Band Seated Single Leg Knee Extension Hold:
// seated tall on the end of a flat bench, hands on the bench behind the hips (planted), left foot flat on the floor
// (planted), a mini band looped around both ankles. The right knee straightens from about 90 degrees to nearly straight
// against the band (thigh stays on the bench), is held there for 3 s with the quadriceps squeezed, then lowers slowly.
// Authored on the right. Seat and arms as in author-cable-seated-leg-extension.js (gear-g3attach seatedBase / handsOn);
// GA.bandLoop around the ankles.
const L = require('./lib');
const { r1, clone } = L;
const H = require('./families/hips');
const GA = require('./families/gear-attach');
const G = require('./families/gear-g3attach');
const K = require('./families/b7-08');

const m = K.meta({
  id: 'resistance-band-seated-single-leg-knee-extension-hold', name: 'Resistance Band Seated Single Leg Knee Extension Hold', url: '',
  aliases: ['Seated banded knee extension hold', 'Mini band seated leg extension isometric', 'Seated quad set with band'], bodyPart: 'Thighs (quadriceps)', secondary: ['Hips (hip flexors)'],
  equipment: ['Resistance band (mini loop around the ankles)', 'Flat bench'], mechanics: 'Isolation (knee extension, isometric hold)', plane: 'Sagittal', side: 'right', cam: 'side',
  muscles: { target: ['quads_r'], synergist: ['hip_flexors_r'], stabilizer: ['core', 'quads_l', 'hamstrings_l'], lengthened: ['hamstrings_r'] },
  notes: { quads_r: 'Straighten the knee and hold it against the band; open-chain knee extension isolates the quadriceps (Escamilla 1998).', hip_flexors_r: 'Keep the thigh pressed up against the band pull (clinical opinion).', quads_l: 'Hold the left foot down as the band pulls it (clinical opinion).', hamstrings_l: 'Steady the planted leg (clinical opinion).', core: 'Keeps the trunk tall on the bench (clinical opinion).', hamstrings_r: 'Lengthen as the knee straightens (clinical opinion).' },
  breathing: { pattern: 'Breathe out as the knee straightens, breathe steadily through the hold, breathe in as it lowers.', cadence: '1.2 s up, 3 s hold, 1.5 s down' },
  rx: { reps: '8-12 per side', tempo: '1-3-2-0', progression: 'Longer hold (5-10 s), or a stronger band' },
  ph: [['Seated, band on', 0.8, 'Sit tall at the end of the bench, both feet on the floor, band around both ankles, hands on the bench behind you.'], ['Straighten', 1.2, 'Breathe out and straighten the right knee against the band.'], ['Hold', 3.0, 'Hold the knee nearly straight, toes up, quads squeezed; keep breathing.', 'natural'], ['Lower', 1.5, 'Breathe in and bend the knee slowly back to 90 degrees.'], ['Reset', 0.5, 'Keep a little band tension; repeat, then switch legs.']],
  mistakes: [['Leaning back', 'Sit tall; the hands only steady you.'], ['Thigh lifting off the bench', 'Keep the thigh down; only the shin moves.'], ['Holding the breath', 'Breathe steadily through the hold.'], ['Dropping the foot', 'Lower slowly against the band.']],
  kin: [['Knee flexion', 'From about 90 degrees to about 10 degrees, held (open-chain knee extension, Escamilla 1998)', ['escamilla1998']], ['Hip', 'Thigh on the bench, trunk tall (clinical opinion)', []], ['Band', 'Mini loop around both ankles (elastic resistance, Andersen 2010)', ['andersen2010']], ['Tempo', 'Isometric hold at the top (clinical opinion)', []]],
  safety: { cautions: ['Check the band for nicks before use.', 'Knee pain at the front: hold a little short of straight.'], modify: ['Weak quads: a lighter band or no band.'], regressions: ['Seated knee extension without a band.'], progressions: ['Longer holds.', 'Stronger band.'] },
  act: { quads_r: [0.12, 0.8], hip_flexors_r: [0.1, 0.3], quads_l: [0.1, 0.18], hamstrings_l: [0.08, 0.12], core: [0.1, 0.18] },
  guides: [{ id: 'anklePath', kind: 'path', joint: 'ankle_r', from: 0.8, to: 2.0, label: 'Shin swings up and holds' }, { id: 'kneeAngle', kind: 'jointAngle', joint: 'knee_r', normBand: [5, 15], label: 'Knee almost straight' }],
  checks: { stillJoints: ['pelvis', 'ankle_l'], plantedContacts: ['arm_r', 'arm_l', 'leg_l'] },
});

const K0 = +(process.env.K0 ?? 83), K1 = 10;
const S = G.seatedBase({ half: 11, toe: 4, hipAbd: 3, pitch: 12, handBack: 14, handZ: 12.5, benchLen: 70 });
const contacts = [...S.contacts.arms, S.contacts.legs[1]];
function poseAt(f) {
  let p = clone(S.pose);
  p.ik = { leg_l: { target: S.FOOT.l.slice(), weight: 1 } };
  p = H.fitLeg(p, 'l', S.contacts.legs[1], S.FOOT.l, { rot: -4 });
  p.ch.hip_r = clone(p.ch.hip_l); p.ch.knee_r = { flex: r1(K0 + (K1 - K0) * f) }; p.ch.ankle_r = { dorsi: r1(p.ch.ankle_l.dorsi + (10 - p.ch.ankle_l.dorsi) * f) };
  return G.handsOn(p, S.contacts.arms, S.HAND, { protract: -8, elevate: -8 });
}
const ph = m.timeline.phases.map((p) => p.end);
const { poses, keyframes } = G.rep(poseAt, { rest: ph[0], top: ph[1], hold: ph[2], back: ph[3], end: ph[4], holdF: 1.01 });
const ex = H.module_(m, contacts, poses, keyframes);
const band = GA.bandLoop({ where: 'ankles', id: 'miniband' });
ex.props = [S.bench.prop, band];
const B = G.bandProbe(band); let footMin = 1e9;
const rep = H.loopReport(ex, { planted: ['arm_r', 'arm_l', 'leg_l'], probe: (W) => { B.probe(W); footMin = Math.min(footMin, H.bottomOf(W, 'foot_r')); } });
const Wr = L.fk(poses.rest, contacts), Wt = L.fk(poses.top, contacts), set = H.setKin(ex);
set('Knee flexion', 'setup', `≈${Math.round(H.kneeOf(Wr, 'r'))}°`); set('Knee flexion', 'peak', `≈${Math.round(H.kneeOf(Wt, 'r'))}°, held 3 s`);
set('Hip', 'setup', `≈${poses.rest.ch.hip_r.flex}° flexion, trunk ${Math.round(G.trunkLean(Wr))}° back of vertical`); set('Hip', 'peak', 'Unchanged');
set('Band', 'setup', `Around both ankles (${Math.round(B.gap[0])} cm apart)`); set('Band', 'peak', `Stretched to ${Math.round(B.gap[1])} cm with the knee straight`);
set('Tempo', 'setup', 'Seated 0.8 s'); set('Tempo', 'peak', '1.2 s up, 3 s hold, 1.5 s down, 0.5 s reset');
if (footMin < -0.3) { console.error('FAIL: moving foot into the floor'); process.exitCode = 1; }
if (B.clear < 0) { console.error('FAIL: legs overlap inside the band'); process.exitCode = 1; }
console.log(`Seated Knee Extension Hold: wrote ${K.finish(ex, rep, { measure: 'kneeFlexion' })}\n  ${JSON.stringify(rep)} footR ${footMin.toFixed(2)} band ${G.fmt(B.gap)}`);
