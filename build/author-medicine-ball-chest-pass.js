// Medicine Ball Chest Pass:
// standing tall, feet about shoulder width (planted), a medicine ball held at the chest
// with the hands on its sides and the elbows down. Dip the knees slightly, then extend the legs and push the ball
// explosively straight forward from the chest to arm's length (the release point is drawn; the ball stays between the
// hands), recover to the chest. Bilateral.
// Gear: medicine ball (src/gear/g3attach-balls.js). Builder: b8-50.js standBall (b7-16 standBody + ballRun).
const F = require('./families/b8-50');
const { G } = F;
const ID = 'medicine-ball-chest-pass';
const meta = F.meta({
  id: ID, name: 'Medicine Ball Chest Pass', url: '',
  aliases: ['Standing chest pass', 'Med ball chest throw', 'Medicine ball chest push single response'], bodyPart: 'Chest (pectoralis major)', secondary: ['Triceps', 'Shoulders'], equipment: ['Medicine ball'],
  mechanics: 'Compound (push, power)', plane: 'Sagittal', side: 'bilateral', cam: 'side',
  muscles: { target: G.both('pec'), synergist: [...G.both('triceps'), ...G.both('ant_deltoid')], stabilizer: ['core', ...G.both('serratus'), ...G.both('quads'), ...G.both('glute_max')], lengthened: [] },
  notes: { pec_r: 'Drives the push from the chest (standard coaching).', pec_l: 'Drives the push from the chest (standard coaching).', triceps_r: 'Extends the elbows to finish (standard coaching).', triceps_l: 'Extends the elbows to finish (standard coaching).', serratus_r: 'Reaches the shoulder blades forward at release (clinical opinion).', serratus_l: 'Reaches the shoulder blades forward at release (clinical opinion).' },
  breathing: { pattern: 'Exhale sharply on the push.', cadence: 'Fast push, controlled reset' },
  rx: { sets: '3-5', reps: '5-10', tempo: 'explosive', rest: '60-90 s' },
  phases: [
    { id: 'setup', label: 'Ball at the chest', end: 0.6, cue: 'Stand tall, feet shoulder width, ball at the chest, elbows down.', w: 0.15 },
    { id: 'dip', label: 'Dip', end: 1.1, breath: 'inhale', cue: 'Breathe in and dip the knees slightly.', w: 0.3 },
    { id: 'push', label: 'Push', end: 1.45, breath: 'exhale', cue: 'Drive up through the legs and push the ball straight out from the chest, fast.', w: 1 },
    { id: 'release', label: 'Release', end: 1.9, cue: 'Arms long, thumbs down, as if releasing the ball to a partner or wall.', w: 0.8 },
    { id: 'return', label: 'Back to the chest', end: 3.0, breath: 'inhale', cue: 'Catch and bring the ball back to the chest.', w: 0.15 },
  ],
  mistakes: [['Pushing upward', 'Push straight out at chest height.'], ['Elbows flared high', 'Start with the elbows down beside the ribs.'], ['Arms only', 'Start the push with a leg drive.'], ['Leaning back', 'Brace and stay tall.']],
  kin: [['Push', 'From the chest to arm\'s length at chest height (standard coaching)', []], ['Legs', 'Small dip and drive (standard coaching)', []], ['Ball', 'Held between the hands; the release point is shown, not the flight', []], ['Power', 'The chest pass is a standard upper-body power test (Stockbrugger 2001)', ['stockbrugger2006']]],
  safety: { cautions: ['Throw only against a solid wall or to a partner, with clear space.'], modify: ['Lighter ball.'], regressions: ['Medicine ball half kneeling chest push.'], progressions: ['Step-in chest pass.'] },
  act: { pec_r: [0.12, 0.75], pec_l: [0.12, 0.75], triceps_r: [0.1, 0.65], triceps_l: [0.1, 0.65], ant_deltoid_r: [0.1, 0.55], ant_deltoid_l: [0.1, 0.55], serratus_r: [0.08, 0.45], serratus_l: [0.08, 0.45], core: [0.12, 0.35], quads_r: [0.1, 0.3], quads_l: [0.1, 0.3], glute_max_r: [0.08, 0.25], glute_max_l: [0.08, 0.25] },
  props: [],
  checks: { plantedContacts: ['leg_r', 'leg_l'] },
});
const K = {
  chest: { x: 0, y: 88.5, hinge: 3, spine: 0, neck: -2, elev: 4, prot: 2, ang: 64, reach: 34 },
  dip: { x: -2, y: 85, hinge: 8, spine: 2, neck: -4, elev: 3, prot: 0, ang: 60, reach: 32 },
  out: { x: 0, y: 89, hinge: 4, spine: 0, neck: -2, elev: 6, prot: 14, ang: 84, reach: 55 },
};
F.standBall(meta, K, 'chest', 0.6, [['chest', 'dip', 0.6, 1.1, 4], ['dip', 'out', 1.1, 1.45, 5], ['out', 'out', 1.45, 1.9, 0], ['out', 'chest', 1.9, 3.0, 6]], null, { measure: 'kneeFlexion' });
