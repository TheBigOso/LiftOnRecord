// Medicine Ball Chest Push from 3 Point Stance:
// a low crouched start like a lineman's three-point stance, feet
// planted about shoulder width, hips back and trunk leaning well forward, both hands on a medicine ball resting on the
// floor just ahead of the feet (feet and ball are the three points). Explode up and forward: legs and hips extend while
// the ball is pulled to the chest and pushed out forward and slightly up to arm's length (the release point is drawn;
// the ball stays between the hands), then lower back into the crouch with the ball to the floor. Bilateral.
// Gear: medicine ball (src/gear/g3attach-balls.js). Builder: b8-50.js standBall (b7-16 standBody + ballRun).
const F = require('./families/b8-50');
const { G } = F;
const ID = 'medicine-ball-chest-push-from-3-point-stance';
const meta = F.meta({
  id: ID, name: 'Medicine Ball Chest Push from 3 Point Stance', url: '',
  aliases: ['Three-point stance chest push', 'Lineman medicine ball push', 'Crouch-start chest pass'], bodyPart: 'Chest (pectoralis major)', secondary: ['Triceps', 'Shoulders', 'Glutes', 'Quadriceps'], equipment: ['Medicine ball'],
  mechanics: 'Compound (triple extension and push, power)', plane: 'Sagittal', side: 'bilateral', cam: 'side',
  muscles: { target: G.both('pec'), synergist: [...G.both('triceps'), ...G.both('ant_deltoid')], stabilizer: ['core', ...G.both('serratus'), ...G.both('quads'), ...G.both('glute_max')], lengthened: [] },
  notes: { pec_r: 'Drives the push from the chest (standard coaching).', pec_l: 'Drives the push from the chest (standard coaching).', triceps_r: 'Extends the elbows to finish (standard coaching).', triceps_l: 'Extends the elbows to finish (standard coaching).', serratus_r: 'Reaches the shoulder blades forward at release (clinical opinion).', serratus_l: 'Reaches the shoulder blades forward at release (clinical opinion).' },
  breathing: { pattern: 'Exhale sharply on the push.', cadence: 'Fast push, controlled reset' },
  rx: { sets: '3-5', reps: '5-10', tempo: 'explosive', rest: '60-90 s' },
  phases: [
    { id: 'setup', label: 'Three-point crouch', end: 0.7, cue: 'Crouch low, hips back, back flat, both hands on the ball on the floor in front of the feet.', w: 0.25 },
    { id: 'drive', label: 'Drive up', end: 1.2, breath: 'exhale', cue: 'Explode up and forward through the legs, bringing the ball to the chest.', w: 0.8 },
    { id: 'push', label: 'Push', end: 1.5, breath: 'exhale', cue: 'Push the ball out forward and slightly up, arms long.', w: 1 },
    { id: 'release', label: 'Release', end: 1.9, cue: 'Finish tall and leaning forward, arms reaching after the ball.', w: 0.7 },
    { id: 'return', label: 'Back to the crouch', end: 3.4, breath: 'inhale', cue: 'Bring the ball in and sink back into the crouch, ball to the floor.', w: 0.25 },
  ],
  mistakes: [['Rounding the back in the crouch', 'Hips back, back flat, chest over the ball.'], ['Elbows flared high', 'Start with the elbows down beside the ribs.'], ['Arms only', 'Start the push with a leg drive.'], ['Standing up before pushing', 'Drive forward and push in one motion.']],
  kin: [['Push', 'Ball from the floor to the chest and out to arm\'s length, forward and slightly up (standard coaching)', []], ['Legs', 'Deep crouch to near full extension (triple extension) (standard coaching)', []], ['Ball', 'Held between the hands; the release point is shown, not the flight', []], ['Power', 'The chest pass is a standard upper-body power test (Stockbrugger 2001)', ['stockbrugger2006']]],
  safety: { cautions: ['Throw only against a solid wall or to a partner, with clear space.'], modify: ['Lighter ball.'], regressions: ['Medicine ball chest pass.'], progressions: ['Push and sprint forward.'] },
  act: { pec_r: [0.12, 0.75], pec_l: [0.12, 0.75], triceps_r: [0.1, 0.65], triceps_l: [0.1, 0.65], ant_deltoid_r: [0.1, 0.55], ant_deltoid_l: [0.1, 0.55], serratus_r: [0.08, 0.45], serratus_l: [0.08, 0.45], core: [0.12, 0.35], quads_r: [0.2, 0.6], quads_l: [0.2, 0.6], glute_max_r: [0.2, 0.6], glute_max_l: [0.2, 0.6] },
  props: [],
  checks: { plantedContacts: ['leg_r', 'leg_l'] },
});
const K = {
  crouch: { x: -12, y: 64, hinge: 66, spine: 16, neck: -36, elev: 4, prot: 8, ang: 4, reach: 57 },
  chest: { x: 0, y: 80, hinge: 26, spine: 4, neck: -12, elev: 4, prot: 0, ang: 60, reach: 32 },
  out: { x: 2, y: 88, hinge: 16, spine: 0, neck: -6, elev: 6, prot: 14, ang: 98, reach: 55 },
};
F.standBall(meta, K, 'crouch', 0.7, [['crouch', 'chest', 0.7, 1.2, 5], ['chest', 'out', 1.2, 1.5, 4], ['out', 'out', 1.5, 1.9, 0], ['out', 'chest', 1.9, 2.6, 4], ['chest', 'crouch', 2.6, 3.4, 5]], null, { measure: 'kneeFlexion', gates: () => [] });
