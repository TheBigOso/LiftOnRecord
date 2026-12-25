// Kettlebell Bottom Up One Arm Bench Press:
// lying on a flat bench, glutes on the seat, upper back and head on
// the pad, feet planted. One kettlebell held upside down by the handle in the right hand (bell balanced above the fist:
// the player draws a one-hand bell past the knuckles, which with a vertical forearm and a straight wrist is exactly the
// bottoms-up position), palm facing in (neutral), crushing the handle; the left hand rests on the stomach. Lower with the
// elbow tucked about 30 degrees from the trunk and the forearm vertical to beside the chest, then press straight up over
// the shoulder. The press path is the dumbbell lying one-arm press (build/families/b6-04.js benchPress, single) with a
// neutral handle axis and a tighter elbow; the kettlebell replaces the dumbbell. Authored right (the player mirrors).
const L = require('./lib');
const { V, r1 } = L;
const X = require('./families/b8-38');
const F = require('./families/b6-04');
const H = require('./families/hips');
const EQ = require('./families/equip');

const muscles = { target: ['pec_r', 'ant_deltoid_r', 'triceps_r'], synergist: ['serratus_r', 'infraspinatus_r', 'forearm_flexors_r'], stabilizer: ['biceps_r', 'rhomboids_midtrap_r', 'lat_deltoid_r', 'core', 'obliques_r', 'obliques_l'], lengthened: ['pec_r'] };
const meta = X.mkMeta('dumbbell-lying-one-arm-press', {
  id: 'kettlebell-bottom-up-one-arm-bench-press', name: 'Kettlebell Bottom Up One Arm Bench Press', url: X.GV(8926, 'kettlebell-bottom-up-one-arm-bench-press', true),
  aliases: ['Bottoms-up kettlebell bench press', 'Single-arm bottoms-up KB bench press', 'KB bottoms-up press on bench'],
  exercise: { muscles, equipment: ['Kettlebell', 'Flat bench'], mechanics: 'Compound horizontal press with a balance (grip and rotator cuff) demand', difficulty: 'Intermediate' },
  labels: ['Bell upside down over the shoulder', 'Lower, forearm vertical', 'Beside the chest', 'Press straight up', 'Re-balance at the top'],
  cues: [
    'Lie on the flat bench, glutes on the seat, feet planted. Hold one kettlebell upside down by the handle, bell above the fist, arm straight over the shoulder, palm facing in; left hand on the stomach.',
    'Crush the handle and lower slowly, elbow tucked about 30 degrees from the side, forearm vertical so the bell stays balanced.',
    'Bell beside the chest, wrist straight and stacked over the elbow; brief pause.',
    'Breathe out and press straight up, keeping the forearm vertical and the bell upright.',
    'Re-balance the bell at the top; switch arms after the set.',
  ],
  mistakes: [
    ['Bell tipping over', 'Crush the handle harder, slow down, keep the forearm vertical and the wrist straight.'],
    ['Elbow flaring wide', 'Keep the elbow about 30 degrees from the side.'],
    ['Wrist bent back', 'Knuckles to the ceiling, wrist straight under the bell.'],
    ['Body rolling toward the bell', 'Both shoulder blades stay on the pad; brace.'],
    ['Going too heavy', 'Bottoms-up work uses a much lighter bell than a normal press.'],
  ],
  kinematics: [
    { measure: 'Bench angle', setup: '', peak: '', norm: 'Flat bench (clinical opinion)', sources: [] },
    { measure: 'Elbow flexion', setup: '', peak: '', norm: 'Arm straight at the top, about 90 degrees or more at the bottom (clinical opinion)', sources: [] },
    { measure: 'Elbow flare', setup: '', peak: '', norm: 'Elbow tucked, about 30 degrees from the trunk, for balance (clinical opinion)', sources: [] },
    { measure: 'Bell orientation', setup: '', peak: '', norm: 'Bell upside down above the fist, forearm vertical (clinical opinion)', sources: [] },
    { measure: 'Free arm', setup: '', peak: '', norm: 'Resting (clinical opinion)', sources: [] },
    { measure: 'Knee flexion', setup: '', peak: '', norm: 'Feet planted (clinical opinion)', sources: [] },
    { measure: 'Tempo', setup: '', peak: '', norm: 'Slow and controlled for balance (clinical opinion)', sources: [] },
  ],
  muscleNotes: {
    pec_r: 'Main presser of the arm across the chest (clinical opinion).', ant_deltoid_r: 'Raises the arm in the press (clinical opinion).', triceps_r: 'Straightens the elbow (clinical opinion).',
    serratus_r: 'Keeps the shoulder blade on the rib cage at the top (clinical opinion).', infraspinatus_r: 'Steadies the shoulder against the bell tipping (clinical opinion).', forearm_flexors_r: 'Crush grip keeps the bell upright (clinical opinion).',
    biceps_r: 'Steadies the elbow (clinical opinion).', rhomboids_midtrap_r: 'Hold the shoulder blade back on the pad (clinical opinion).', lat_deltoid_r: 'Steadies the shoulder (clinical opinion).',
    core: 'Brace so the body does not roll toward the bell (clinical opinion).', obliques_r: 'Resist rolling (clinical opinion).', obliques_l: 'Resist rolling (clinical opinion).',
  },
  safety: { cautions: ['Use a light bell: bottoms-up work needs far less load than a normal press.', 'If the bell tips, let it fall safely to the side; do not fight it at the wrist.', 'Stop if you feel sharp shoulder or wrist pain.'], regressions: ['Kettlebell or dumbbell one-arm press, bell hanging normally.', 'Floor press bottoms-up (shorter range).'], progressions: ['Slower lowering.', 'Pause at the bottom.', 'Heavier bell.'] },
});
const d = F.d0;
const ex = X.capture(() => F.benchPress(meta, { angle: 0, flare: 30, dip: 14, topTilt: [0.02, 1, 0.03], axAt: F.AX.neutral, single: true, label: 'kb', kin: (set, m) => {
  set('Bench angle', 'setup', 'Flat (0°)'); set('Bench angle', 'peak', 'Glutes on the seat, upper back and head on the pad');
  set('Elbow flexion', 'setup', `${d(m.elbowTop)} (arm straight, not locked)`); set('Elbow flexion', 'peak', `${d(m.elbowBot)} at the bottom`);
  set('Elbow flare', 'setup', 'Arm vertical over the shoulder'); set('Elbow flare', 'peak', `${d(m.flare)} at the bottom; upper arm ${d(m.dip)} below the back plane`);
  set('Free arm', 'setup', 'Left hand resting on the stomach'); set('Free arm', 'peak', 'Unchanged');
  set('Knee flexion', 'setup', `${d(H.kneeOf(m.W0, 'r'))}, feet ${2 * m.foot[2]} cm apart`); set('Knee flexion', 'peak', 'Unchanged (feet planted)');
  set('Tempo', 'setup', `Top ${m.T.h} s`); set('Tempo', 'peak', `${r1(m.T.b - m.T.h)} s down, ${r1(m.T.p - m.T.b)} s pause, ${r1(m.T.r - m.T.p)} s up, ${r1(m.T.D - m.T.r)} s at the top`);
} }));
ex.props = ex.props.filter((p) => p.kind !== 'dumbbell').concat([X.kb('r')]);
const Wt = L.fk(ex.poses.top, ex.contacts), Wb = L.fk(ex.poses.bottom, ex.contacts);
const tilt = (W) => V.angle(V.sub(W.wrist_r.p, W.elbow_r.p), [0, 1, 0]);
X.setKin(ex, 'Bell orientation', 'setup', `Upside down above the fist, forearm ${Math.round(tilt(Wt))}° off vertical at the top`);
X.setKin(ex, 'Bell orientation', 'peak', `Forearm ${Math.round(tilt(Wb))}° off vertical at the bottom; bell centre ${r1(EQ.kettlebellAt(Wb, 'r').c[1] - Wb.wrist_r.p[1])} cm above the wrist`);
const bench = ex.props.find((p) => p.kind === 'bench');
const rep = X.check(ex, { planted: ex.checks.plantedContacts, kbs: [{ side: 'r' }] });
X.finish(ex, rep, 'Kettlebell Bottom Up One Arm Bench Press');
