// Meta specs for package b8-49 (suspension straps, rings, balls). write(id) builds build/meta/<id>.json with the
// g3-meta generator (reference block, activation curves, camera, checks) and returns it; the authors fill in the
// measured kinematics rows. Sources are reused by id from metas already in the repo. movement reference is a movement reference
// only: no page could be read from this environment, so every movement follows the exercise name and standard coaching.
const GM = require('./g3-meta');

const NOTES = {
  core: 'Braces the trunk so the body stays in one line.', obliques: 'Turn and brace the trunk.', spinal_extensors: 'Hold the spine long.',
  rhomboids_midtrap: 'Draws the shoulder blade back.', post_deltoid: 'Pulls the upper arm back.', infraspinatus: 'Steadies the ball of the shoulder.',
  serratus: 'Holds the shoulder blade to the ribs and pushes it forward.', triceps: 'Straightens the elbow.', glute_med: 'Holds the pelvis level.',
  pec: 'Brings the upper arm forward and in.', ant_deltoid: 'Raises the upper arm forward.', quads: 'Straighten the knee.',
  hamstrings: 'Bend the knee and help extend the hip.', glute_max: 'Extends the hip.', adductors: 'Draw the legs together.', hip_flexors: 'Bend the hip.',
  calves: 'Steady the ankles.', lats: 'Pull the upper arm down and back toward the trunk.', biceps: 'Bends the elbow; steadies the straight arm.',
  forearm_flexors: 'Grip.', forearm_extensors: 'Steady the wrist.', lat_deltoid: 'Raises the upper arm out to the side.', upper_traps: 'Lifts and steadies the shoulder girdle.',
};
const GV = (num, slug, kind = 'videos') => [String(num), ''];
const RINGS = ['Gymnastic rings (one strap per ring)', 'Pull-up bar or ring frame (anchor)'];
const STRAPS = ['Suspension trainer straps (handles)', 'Pull-up bar (anchor)'];
const CRADLES = ['Suspension trainer with foot cradles', 'Pull-up bar (anchor)'];
const HOLD = (label = 'Hold', e = 0.85) => [['setup', 'Set up', 0, 0.8, 'natural', 0.5, null], ['brace', 'Brace', 0.8, 1.6, 'exhale', 0.8, null], ['hold', label, 1.6, 5.6, 'natural', e, null], ['release', 'Ease off', 5.6, 6.4, 'inhale', 0.6, null], ['reset', 'Reset', 6.4, 7, 'natural', 0.5, null]];
const withCues = (phases, cues) => phases.map((p, i) => { const q = p.slice(); q[6] = cues[i]; return q; });
const STRAP_CAUTIONS = ['Check the anchor, straps and buckles before each set.', 'Stop if sharp pain, numbness or tingling occurs.'];
const BALL_CAUTIONS = ['Use a burst-resistant exercise ball, firmly inflated, on a non-slip floor.', 'Stop if sharp pain, numbness or tingling occurs.'];

const S = {};
const add = (spec) => { S[spec.id] = Object.assign({ type: 'Strength', plane: 'Sagittal', laterality: 'Bilateral, symmetric', side: 'bilateral', camera: 'side' }, spec); };

function build(id) {
  const s = S[id]; if (!s) throw new Error(`b8-49-meta: no spec ${id}`);
  const base = {}; for (const [k, v] of Object.entries(NOTES)) base[k === 'core' ? k : `${k}*`] = v;
  const spec = Object.assign({}, s, { notes: Object.assign(base, s.notes || {}) });
  const m = GM.build(spec);
  const listed = new Set([...m.exercise.muscles.target, ...m.exercise.muscles.synergist, ...m.exercise.muscles.stabilizer]);
  for (const k of Object.keys(m.exercise.muscleNotes)) if (!listed.has(k)) delete m.exercise.muscleNotes[k];
  m.exercise.prescription.load = s.load || (/Body weight|Gymnastic|Suspension|Exercise ball|Stability ball/.test(s.equipment.join(' ')) ? 'Bodyweight (RIR 1-3, clinical opinion)' : 'Light to moderate (RIR 1-3, clinical opinion)');
  if (s.props) m.props = s.props;
  return m;
}
function write(id) {
  const fs = require('fs'), path = require('path');
  const m = build(id); fs.writeFileSync(path.join(__dirname, '../meta', `${id}.json`), JSON.stringify(require('../clean-meta')(m), null, 1));
  return m;
}
module.exports = { build, write, S, add, GV, RINGS, STRAPS, CRADLES, HOLD, withCues, STRAP_CAUTIONS, BALL_CAUTIONS };
require('./b8-49-specs');
