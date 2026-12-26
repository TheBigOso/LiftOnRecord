// Kettlebell Extended Range One Arm Press on Floor:
// lying on the mat, knees bent and feet flat (planted), the
// free left arm on the floor out to the side (planted). One kettlebell in the right hand, bell resting on the back of the
// forearm (rack grip), palm toward the feet. Lower with the elbow about 45 degrees from the trunk until the back of the
// upper arm rests on the floor, pause, press straight up, and at the top extend the range: reach the bell toward the
// ceiling by lifting the shoulder blade off the floor (protraction), then let it settle back before the next rep. The press
// path is the single-arm floor press (build/families/b6-04.js floorPress, single); the reach is a shoulder-blade
// protraction key added at the top. Authored right (the player mirrors).
const L = require('./lib');
const { V, r1 } = L;
const X = require('./families/b8-38');
const F = require('./families/b6-04');
const H = require('./families/hips');
const EQ = require('./families/equip');

const muscles = { target: ['pec_r', 'ant_deltoid_r', 'triceps_r', 'serratus_r'], synergist: ['infraspinatus_r', 'forearm_flexors_r'], stabilizer: ['biceps_r', 'rhomboids_midtrap_r', 'lat_deltoid_r', 'core', 'obliques_r', 'obliques_l'], lengthened: ['pec_r'] };
const meta = X.mkMeta('single-arm-dumbbell-floor-press', {
  id: 'kettlebell-extended-range-one-arm-press-on-floor', name: 'Kettlebell Extended Range One Arm Press on Floor', url: X.GV(2029, 'kettlebell-extended-range-one-arm-press-on-floor', true),
  aliases: ['Kettlebell floor press with reach', 'One-arm KB floor press plus', 'Single-arm kettlebell floor press, extended range'],
  exercise: { muscles, equipment: ['Kettlebell', 'Mat'], mechanics: 'Compound horizontal press with a shoulder-blade reach at the top', difficulty: 'Beginner' },
  labels: ['Arm straight over the shoulder', 'Lower', 'Upper arm on the floor', 'Press up', 'Reach the shoulder up, settle'],
  cues: [
    'Lie on the mat, knees bent, feet flat, left arm on the floor out to the side. Hold one kettlebell with the bell on the back of the forearm, arm straight over the shoulder, palm toward the feet.',
    'Breathe in and lower the bell with the elbow about 45 degrees from the side and the forearm vertical.',
    'The back of the upper arm touches the floor; brief pause, hips and shoulders square.',
    'Breathe out and press straight up.',
    'At the top keep the elbow straight and reach the bell a little higher, lifting the shoulder blade off the floor; then let it settle back.',
  ],
  mistakes: [
    ['Bending the elbow to make the reach', 'The reach comes from the shoulder blade; the elbow stays straight.'],
    ['Shrugging the shoulder toward the ear', 'Reach toward the ceiling, not toward the head.'],
    ['Body rolling toward the bell', 'Both hips and the free shoulder stay on the floor; brace.'],
    ['Wrist bent back under the bell', 'Wrist straight, knuckles to the ceiling.'],
    ['Dropping onto the elbow', 'Lower slowly until the upper arm just touches the floor.'],
  ],
  kinematics: [
    { measure: 'Elbow flexion', setup: '', peak: '', norm: 'Arm straight at the top; the floor stops the elbow at the bottom (clinical opinion)', sources: [] },
    { measure: 'Upper arm on the floor', setup: '', peak: '', norm: 'The back of the upper arm touches the floor at the bottom (clinical opinion)', sources: [] },
    { measure: 'Elbow flare', setup: '', peak: '', norm: 'About 45 degrees from the trunk (clinical opinion)', sources: [] },
    { measure: 'Shoulder-blade reach', setup: '', peak: '', norm: 'A few cm of extra reach from the shoulder blade at the top (protraction; clinical opinion)', sources: [] },
    { measure: 'Free arm', setup: '', peak: '', norm: 'Resting (clinical opinion)', sources: [] },
    { measure: 'Knee flexion', setup: '', peak: '', norm: 'Feet planted (clinical opinion)', sources: [] },
    { measure: 'Tempo', setup: '', peak: '', norm: 'Slow and controlled for balance (clinical opinion)', sources: [] },
  ],
  muscleNotes: {
    pec_r: 'Main presser of the arm across the chest (clinical opinion).', ant_deltoid_r: 'Raises the arm in the press (clinical opinion).', triceps_r: 'Straightens the elbow (clinical opinion).',
    serratus_r: 'Draws the shoulder blade forward round the rib cage for the reach at the top (clinical opinion).', infraspinatus_r: 'Steadies the shoulder (clinical opinion).', forearm_flexors_r: 'Hold the handle (clinical opinion).',
    biceps_r: 'Steadies the elbow (clinical opinion).', rhomboids_midtrap_r: 'Control the shoulder blade back down after the reach (clinical opinion).', lat_deltoid_r: 'Steadies the shoulder (clinical opinion).',
    core: 'Brace so the body does not roll toward the bell (clinical opinion).', obliques_r: 'Resist rolling (clinical opinion).', obliques_l: 'Resist rolling (clinical opinion).',
  },
  safety: { cautions: ['Choose a bell you can press with a straight wrist.', 'Stop if you feel sharp shoulder or wrist pain.'], regressions: ['Single-arm floor press without the reach.', 'Lighter bell.'], progressions: ['Bench press with a reach at the top.', 'Slower lowering with a pause on the floor.', 'Heavier bell.'] },
});
const d = F.d0;
const ex = X.capture(() => F.floorPress(meta, { mode: 'single', flare: 45, axAt: F.AX.pronated, topTilt: [0.02, 1, 0.03], label: 'kb', kin: (set, m) => {
  set('Elbow flexion', 'setup', `${d(m.elbowTop)} (arm straight, not locked)`); set('Elbow flexion', 'peak', `${d(m.elbowBot)} with the upper arm on the floor`);
  set('Elbow flare', 'setup', 'Arm vertical over the shoulder'); set('Elbow flare', 'peak', `${d(m.flare)} from the trunk at the bottom`);
  set('Upper arm on the floor', 'setup', '–'); set('Upper arm on the floor', 'peak', `Arm shapes ${r1(m.armFloor)} cm above the floor (resting)`);
  set('Free arm', 'setup', 'Left arm on the floor about 40° out from the side'); set('Free arm', 'peak', 'Unchanged (planted)');
  set('Knee flexion', 'setup', `${d(H.kneeOf(m.W0, 'r'))}, feet ${2 * m.foot[2]} cm apart`); set('Knee flexion', 'peak', 'Unchanged (feet planted)');
  set('Tempo', 'setup', `Top ${m.T.h} s`); set('Tempo', 'peak', `${r1(m.T.b - m.T.h)} s down, ${r1(m.T.p - m.T.b)} s on the floor, ${r1(m.T.r - m.T.p)} s up, ${r1(m.T.D - m.T.r)} s at the top`);
} }));
ex.props = ex.props.filter((p) => p.kind !== 'dumbbell').concat([X.kb('r', 'kbR', 'rack')]);
// reach: the top key with the shoulder blade protracted (extended range), held briefly in the reset phase
const reach = L.clone(ex.poses.top); reach.ch.sc_r = { protract: r1(ex.poses.top.ch.sc_r.protract + 16), elevate: r1(ex.poses.top.ch.sc_r.elevate + 2) };
ex.poses.reach = reach;
const phr = meta.timeline.phases.find((p) => p.id === 'reset');
ex.keyframes = ex.keyframes.filter((k) => !(k.t > phr.start && k.t < meta.timeline.duration)).concat([{ t: +(phr.start + 0.35).toFixed(2), pose: 'reach' }, { t: +(phr.start + 0.55).toFixed(2), pose: 'reach' }]).sort((a, b) => a.t - b.t);
const Wt = L.fk(ex.poses.top, ex.contacts), Wb = L.fk(ex.poses.bottom, ex.contacts);
const Wr = L.fk(ex.poses.reach, ex.contacts);
X.setKin(ex, 'Shoulder-blade reach', 'setup', `Shoulder blade on the floor at the top (hand ${r1(Wt.wrist_r.p[1])} cm up)`);
X.setKin(ex, 'Shoulder-blade reach', 'peak', `Protracted ${r1(ex.poses.reach.ch.sc_r.protract - ex.poses.top.ch.sc_r.protract)}°: hand ${r1(Wr.wrist_r.p[1] - Wt.wrist_r.p[1])} cm higher`);
const rep = X.check(ex, { planted: ex.checks.plantedContacts, kbs: [{ side: 'r', grip: 'rack' }] });
X.finish(ex, rep, 'Kettlebell Extended Range One Arm Press on Floor');
