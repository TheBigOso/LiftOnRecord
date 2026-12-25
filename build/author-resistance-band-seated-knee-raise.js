// Resistance Band Seated Knee Raise:
// seated tall on the end of a flat bench, hands on the bench behind the
// hips (planted), a mini band looped around both ankles, left foot flat on the floor (planted). The right knee lifts toward
// the chest (hip flexion, knee kept bent) against the band, the foot leaving the floor, pauses, and lowers slowly until the
// foot nearly touches the floor. The trunk stays tall. Authored on the right (the player mirrors).
// Seat and hands: build/families/gear-g3attach.js seatedBase / handsOn (as author-cable-seated-leg-extension.js); band:
// GA.bandLoop around the ankles (src/gear/attach.js).
const L = require('./lib');
const { r1, clone } = L;
const H = require('./families/hips');
const GA = require('./families/gear-attach');
const G = require('./families/gear-g3attach');

const meta = G.meta({
  id: 'resistance-band-seated-knee-raise', name: 'Resistance Band Seated Knee Raise', url: '',
  aliases: ['Banded seated knee lift', 'Seated hip flexion with mini band', 'Mini band seated march'], bodyPart: 'Hips (hip flexors)', secondary: ['Core'], equipment: ['Resistance band (mini loop around the ankles)', 'Flat bench'],
  mechanics: 'Isolation (hip flexion)', plane: 'Sagittal', side: 'right', cam: 'side', difficulty: 'Beginner',
  muscles: { target: ['hip_flexors_r'], synergist: ['quads_r'], stabilizer: ['core', 'obliques_r', 'obliques_l', 'spinal_extensors_r', 'spinal_extensors_l'], lengthened: ['glute_max_r'] },
  notes: { hip_flexors_r: 'Iliopsoas lifts the thigh off the bench against the band (clinical opinion).', quads_r: 'Rectus femoris crosses the hip and helps lift the thigh (clinical opinion).', core: 'Keeps the trunk tall while the knee rises (clinical opinion).', obliques_r: 'Stop the trunk tipping (clinical opinion).', obliques_l: 'Stop the trunk tipping (clinical opinion).', spinal_extensors_r: 'Hold the trunk tall (clinical opinion).', spinal_extensors_l: 'Hold the trunk tall (clinical opinion).', glute_max_r: 'Lengthens as the knee comes up (clinical opinion).' },
  breathing: { pattern: 'Exhale as the knee rises, inhale as it lowers.', cadence: 'About 1 s up, 0.5 s hold, 1.5 s down' },
  rx: { reps: '10-15 per side', tempo: '1-0.5-1.5-0', progression: 'Stronger band, longer hold at the top' },
  phases: [
    { id: 'setup', label: 'Seated, band on', end: 0.8, cue: 'Sit tall at the end of the bench, mini band around both ankles, hands on the bench behind you, feet flat.', w: 0.1 },
    { id: 'up', label: 'Knee up', end: 1.8, breath: 'exhale', cue: 'Breathe out and lift the right knee toward the chest against the band, knee bent.', w: 1 },
    { id: 'hold', label: 'Hold', end: 2.3, cue: 'Hold the knee up with the trunk tall; do not lean back further.', w: 1 },
    { id: 'down', label: 'Lower with control', end: 3.8, breath: 'inhale', cue: 'Breathe in and lower the foot slowly until it nearly touches the floor.', w: 0.2 },
    { id: 'reset', label: 'Reset', end: 4.4, cue: 'Keep the band taut; repeat, then switch legs.', w: 0.1 },
  ],
  mistakes: [['Leaning far back to lift the knee', 'Sit tall; the hands just steady you.'], ['Letting the band pull the foot down fast', 'Lower over about 1.5 s.'], ['Rounding the back', 'Chest up, spine long.'], ['Swinging the leg', 'Lift smoothly and pause at the top.']],
  kin: [['Hip flexion', 'Thigh lifts about 30-40 degrees above the seated position (clinical opinion)', []], ['Knee flexion', 'Knee stays bent, about 90 degrees (clinical opinion)', []], ['Band', 'Mini loop around both ankles; tension grows as the feet separate (elastic resistance, Andersen 2010)', ['andersen2010']], ['Tempo', 'Controlled, slower down (clinical opinion)', []]],
  safety: { cautions: ['Check the band for nicks before use; a snapping band can sting.', 'Use a stable bench.'], modify: ['Hip pinching at the top: lift less high.'], regressions: ['Seated knee raise without the band.', 'Smaller lift.'], progressions: ['Stronger band.', 'Both knees together (seated tuck).'] },
  act: { hip_flexors_r: [0.08, 0.72], quads_r: [0.06, 0.35], core: [0.1, 0.3], obliques_r: [0.05, 0.18], obliques_l: [0.05, 0.18], spinal_extensors_r: [0.15, 0.22], spinal_extensors_l: [0.15, 0.22] },
  guides: [{ id: 'kneePath', kind: 'path', joint: 'knee_r', from: 0.8, to: 1.8, label: 'Right knee lifts toward the chest' }],
  checks: { stillJoints: ['pelvis', 'ankle_l'], plantedContacts: ['arm_r', 'arm_l', 'leg_l'] },
});

const S = G.seatedBase({ half: 11, toe: 4, hipAbd: 3, pitch: 10, handBack: 14, handZ: 12.5, benchLen: 70 });
const contacts = [...S.contacts.arms, S.contacts.legs[1]];
const P0 = H.fitLeg(clone(S.pose), "l", S.contacts.legs[1], S.FOOT.l, { rot: -4 }), H0 = P0.ch.hip_l.flex, K0 = P0.ch.knee_l.flex, A0 = P0.ch.ankle_l.dorsi, LIFT = +(process.env.LIFT ?? 36);
function poseAt(f) {
  let p = clone(S.pose);
  p.ik = { leg_l: { target: S.FOOT.l.slice(), weight: 1 } };
  p = H.fitLeg(p, 'l', S.contacts.legs[1], S.FOOT.l, { rot: -4 });
  const g = 0.08 + 0.92 * f; // foot just off the floor at rest
  p.ch.hip_r = { flex: r1(H0 + LIFT * g), abd: r1(S.pose.ch.hip_r.abd ?? 3), rot: r1(S.pose.ch.hip_r.rot ?? -4) }; p.ch.knee_r = { flex: r1(K0 + 4 * g) }; p.ch.ankle_r = { dorsi: r1(A0 - 6 * g) };
  return G.handsOn(p, S.contacts.arms, S.HAND, { protract: -8, elevate: -8 });
}
const { poses, keyframes } = G.rep(poseAt);
const ex = H.module_(meta, contacts, poses, keyframes);
const band = GA.bandLoop({ where: 'ankles', id: 'miniband' });
ex.props = [S.bench.prop, band];
const Bp = G.bandProbe(band); let footMin = 1e9;
const rep = H.loopReport(ex, { planted: ['arm_r', 'arm_l', 'leg_l'], probe: (W) => { Bp.probe(W); footMin = Math.min(footMin, H.bottomOf(W, 'foot_r')); } });
const Wr = L.fk(poses.rest, contacts), Wt = L.fk(poses.top, contacts);
const set = H.setKin(ex);
set('Hip flexion', 'setup', `≈${Math.round(poses.rest.ch.hip_r.flex)}° seated, foot just off the floor`); set('Hip flexion', 'peak', `≈${Math.round(poses.top.ch.hip_r.flex)}° (thigh ${LIFT}° higher)`);
set('Knee flexion', 'setup', `≈${Math.round(H.kneeOf(Wr, 'r'))}°`); set('Knee flexion', 'peak', `≈${Math.round(H.kneeOf(Wt, 'r'))}°`);
set('Band', 'setup', `Around both ankles (${Math.round(Bp.gap[0])} cm apart)`); set('Band', 'peak', `Stretched to ${Math.round(Bp.gap[1])} cm between the ankles`);
set('Tempo', 'setup', 'Seated 0.8 s'); set('Tempo', 'peak', '1.0 s up, 0.5 s hold, 1.5 s down');
const pk = poses.top.ch.hip_r.flex;
ex.checks.measure = { name: 'hipFlexion', min: Math.floor(pk - 5), max: Math.ceil(pk + 5) };
console.log(`Resistance Band Seated Knee Raise: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)} footR ${footMin.toFixed(2)} band ${G.fmt(Bp.gap)} clear ${Bp.clear.toFixed(1)}`);
if (rep.slide > 0.05) { console.error('FAIL: planted hands or foot slide'); process.exitCode = 1; }
if (footMin < 0.3) { console.error('FAIL: moving foot scuffs the floor'); process.exitCode = 1; }
if (Bp.clear < 0) { console.error('FAIL: legs overlap inside the band'); process.exitCode = 1; }
if (pk > 139) { console.error('FAIL: hip flexion at the rig limit'); process.exitCode = 1; }
