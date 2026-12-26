// Resistance Band Glute Bridge Side Tap:
// lying on the back, a mini band just above both knees, feet flat
// (planted leg contacts), hands on the floor beside the hips (planted). Bridge up until knee, hip and shoulder line up;
// holding the hips up, the left foot lifts a little and steps out to the side against the band, taps the floor and comes
// back in; then the hips lower. The pelvis stays level throughout (the right glute holds the bridge and keeps the pelvis
// from dropping). Bridge solve from b6-14 makeBridge (as author-resistance-band-single-leg-bridge.js); the tapping leg is
// FK (contact weight 0) from its fitted channels with extra hip abduction. authoredSide 'right' (stance leg).
const L = require('./lib');
const { r1, clone } = L;
const H = require('./families/hips');
const X = require('./families/b6-14');
const GA = require('./families/gear-attach');
const G = require('./families/gear-g3attach');
const K = require('./families/b7-08');
const B8 = require('./families/b8-36');
const ID = 'resistance-band-glute-bridge-side-tap';
const meta = B8.meta({
  id: ID, name: 'Resistance Band Glute Bridge Side Tap', url: '', band: false,
  aliases: ['Banded bridge side tap', 'Mini band glute bridge foot tap-out', 'Glute bridge with lateral foot tap'],
  bodyPart: 'Hips', secondary: ['Thighs (hamstrings)', 'Core'], equipment: ['Resistance band (mini loop above the knees)', 'Mat'], difficulty: 'Intermediate',
  mechanics: 'Isolation (hip extension hold with hip abduction)', plane: 'Multiplanar', laterality: 'Unilateral (left foot taps; mirrored for the right)', side: 'right',
  muscles: { target: ['glute_max_r', 'glute_med_l'], synergist: ['hamstrings_r', 'glute_med_r', 'glute_max_l'], stabilizer: ['spinal_extensors*', 'core', 'obliques*', 'hip_flexors_l'] },
  notes: { glute_max_r: 'Holds the bridge on the stance leg while the other foot is off the floor (Lehecka 2017).', glute_med_l: 'Takes the tapping leg out to the side against the band.', hamstrings_r: 'Assist the stance-leg bridge.', glute_med_r: 'Keeps the pelvis level and pushes the stance knee out against the band.', glute_max_l: 'Helps hold the hips up and abducts the leg.', spinal_extensors_r: 'Hold the bridge.', spinal_extensors_l: 'Hold the bridge.', core: 'Stops the pelvis dropping or turning as the foot moves.', obliques_r: 'Resist pelvic rotation.', obliques_l: 'Resist pelvic rotation.', hip_flexors_l: 'Lift the tapping foot.' },
  breathing: ['Breathe out as the hips lift, breathe steadily through the tap, in as the hips lower.', 'About 1 s up, 2 s out and back, 1.5 s down'],
  rx: ['3', '8-10 taps each side', '1 s up, 1 s out, 1 s in, 1.5 s down', '2-3 times a week', 'Stronger band, then hold the bridge for several taps'],
  phases: [['setup', 'Lie back', 0, 0.7, 'inhale', 0.1, 'Band above the knees, feet flat about hip width, hands by the hips.'],
    ['up', 'Bridge up', 0.7, 1.7, 'exhale', 0.9, 'Press through the heels and lift the hips until knee, hip and shoulder line up.'],
    ['out', 'Tap out', 1.7, 2.8, 'natural', 1, 'Keeping the hips up and level, lift the left foot a little and step it out to the side against the band; tap the floor.'],
    ['in', 'Back in', 2.8, 3.8, 'natural', 1, 'Bring the foot back in and set it down where it started.'],
    ['down', 'Lower', 3.8, 5.3, 'inhale', 0.2, 'Lower the hips slowly to the mat; repeat, then tap with the other foot.']],
  mistakes: [['Pelvis dropping on the tapping side', 'Keep both hip bones level; tap a shorter distance.'], ['Hips sagging during the tap', 'Squeeze the stance-side glute and keep the line.'], ['Knees caving in to the band', 'Press the knees apart.'], ['Arching the low back', 'Ribs down; lift only until knee, hip and shoulder line up.']],
  kin: [['Hip extension', 'Bridge until knee, hip and shoulder line up; single-leg support raises glute demand (Lehecka 2017)', ['lehecka2017']], ['Knee flexion', 'About 90 degrees at the top (common coaching)'], ['Tapping leg', 'Steps out to the side by hip abduction; side-lying and band abduction exercises load the gluteus medius (Boren 2011)', ['boren2011']], ['Band', 'Mini loop above both knees (Andersen 2010)', ['andersen2010']], ['Tempo', 'Controlled (clinical opinion)']],
  sources: ['lehecka2017', 'boren2011', 'andersen2010'],
  safety: { cautions: ['Check the band for nicks before use.', 'Hamstring cramp: walk the feet a little closer to the hips.'], modify: ['Smaller tap distance.'], regressions: ['Resistance band glute bridge (both feet down).'], progressions: ['Stronger band.', 'Several taps per bridge.'] },
  camera: 'threeQuarter', planted: ['leg_r', 'arm_r', 'arm_l'], measure: 'hipFlexion',
});
meta.props = [{ id: 'mat', kind: 'mat', center: [0, 0, 0], size: [180, 0.6, 70] }];
const Bq = X.makeBridge({ kneeTop: 90 });
const top = Bq.poseAt(1), hl = top.ch.hip_l, kl = top.ch.knee_l, al = top.ch.ankle_l;
const ABD = +(process.env.ABD ?? 26), LIFT = +(process.env.LIFT ?? 10);
// tapping leg: f in [0, 1] out (lift then out), tap: foot back down at the side
const leg = (abd, lift) => ({ s: 'l', ch: { hip: { flex: r1(hl.flex + lift), abd: r1((hl.abd || 0) + abd), rot: r1(hl.rot || 0) }, knee: clone(kl), ankle: clone(al) } });
const poses = { rest: Bq.poseAt(0), u33: Bq.poseAt(0.33), u66: Bq.poseAt(0.66), top: clone(top) };
const OUT = [[0.1, 0.4], [0.35, 0.8], [0.65, 1], [0.9, 0.8], [1, 0.25]];
OUT.forEach(([a, l], i) => { poses[`o${i}`] = Bq.poseAt(1, { lift: leg(ABD * a, LIFT * l) }); });
poses.tap = Bq.poseAt(1, { lift: leg(ABD, 2.8) });
const IN = [[0.9, 0.7], [0.6, 1], [0.3, 0.8], [0.08, 0.35]];
IN.forEach(([a, l], i) => { poses[`i${i}`] = Bq.poseAt(1, { lift: leg(ABD * a, LIFT * l) }); });
poses.set = Bq.poseAt(1, { lift: leg(0, 0) }); poses.top2 = clone(top);
const keyframes = [['rest', 0], ['rest', 0.7], ['u33', 1.05], ['u66', 1.4], ['top', 1.7], ['o0', 1.9], ['o1', 2.1], ['o2', 2.3], ['o3', 2.5], ['o4', 2.65], ['tap', 2.8],
  ['i0', 3.0], ['i1', 3.2], ['i2', 3.4], ['i3', 3.6], ['set', 3.75], ['top2', 3.8], ['u66', 4.3], ['u33', 4.8], ['rest', 5.3]].map(([pose, t]) => ({ t, pose }));
X.wrapPoses(poses);
const ex = H.module_(meta, Bq.contacts, poses, keyframes);
const band = GA.bandLoop({ where: 'knees', id: 'miniband' });
ex.props = ex.props.concat([band]);
const B = G.bandProbe(band); let footMin = 1e9, footMax = 0;
const rep = H.loopReport(ex, { planted: ['leg_r', 'arm_r', 'arm_l'], probe: (W, pz, t) => { B.probe(W); if (t > 1.85 && t < 3.7) { const fy = H.bottomOf(W, 'foot_l'); footMin = Math.min(footMin, fy); footMax = Math.max(footMax, fy); } } });
const Wl = L.fk(poses.rest, Bq.contacts), Wt = L.fk(poses.top, Bq.contacts), Wp = L.fk(poses.tap, Bq.contacts), set = H.setKin(ex);
set('Hip extension', 'setup', `Hip ≈${Math.round(poses.rest.ch.hip_r.flex)}° flexed, lying`); set('Hip extension', 'peak', `Hip ≈${Math.round(poses.top.ch.hip_r.flex)}°, knee-hip-shoulder line ${Math.round(Bq.lineAt(Wt))}°, held through the tap`);
set('Knee flexion', 'setup', `≈${Math.round(H.kneeOf(Wl, 'r'))}°`); set('Knee flexion', 'peak', `≈${Math.round(H.kneeOf(Wt, 'r'))}°`);
set('Tapping leg', 'setup', 'Foot flat beside the right foot'); set('Tapping leg', 'peak', `Out ${ABD}° of extra hip abduction, foot ${r1(Wp.ankle_l.p[2] - Wt.ankle_l.p[2])} cm to the side, lifted up to ${Math.round(footMax)} cm, tap ${r1(footMin)} cm above the mat`);
set('Band', 'setup', `Above both knees (${Math.round(B.gap[0])} cm apart)`); set('Band', 'peak', `Up to ${Math.round(B.gap[1])} cm apart at the tap`);
set('Tempo', 'setup', 'Lying 0.7 s'); set('Tempo', 'peak', '1 s up, 1.1 s out, 1 s in, 1.5 s down');
if (footMin < -0.3) { console.error('FAIL: tapping foot through the floor'); process.exitCode = 1; }
if (B.clear < 0) { console.error('FAIL: legs overlap inside the band'); process.exitCode = 1; }
console.log(`${meta.exercise.name}: wrote ${K.finish(ex, rep, { measure: 'hipFlexion' })}\n  ${JSON.stringify(rep)} foot ${r1(footMin)}..${r1(footMax)} band ${G.fmt(B.gap)} clear ${B.clear.toFixed(1)}`);
