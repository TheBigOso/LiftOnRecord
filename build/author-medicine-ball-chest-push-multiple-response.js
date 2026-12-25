// Medicine Ball Chest Push Multiple Response:
// standing tall, feet about shoulder width (planted), a medicine ball held at the chest
// with the hands on its sides and the elbows down. Dip the knees slightly, then extend the legs and push the ball
// explosively straight forward from the chest to arm's length, then catch it back at the chest and push again at once:
// three rapid pushes in a row with a short knee dip before each (multiple response: rebound off a wall or partner; the
// release point is drawn and the ball stays between the hands). Bilateral.
// Gear: medicine ball (src/gear/g3attach-balls.js). Builder: b8-50.js standBall (b7-16 standBody + ballRun).
const F = require('./families/b8-50');
const { G } = F;
const ID = 'medicine-ball-chest-push-multiple-response';
const meta = F.meta({
  id: ID, name: 'Medicine Ball Chest Push Multiple Response', url: '',
  aliases: ['Rapid medicine ball chest pushes', 'Repeated chest pass', 'Wall rebound chest push'], bodyPart: 'Chest (pectoralis major)', secondary: ['Triceps', 'Shoulders'], equipment: ['Medicine ball'],
  mechanics: 'Compound (push, power)', plane: 'Sagittal', side: 'bilateral', cam: 'side',
  muscles: { target: G.both('pec'), synergist: [...G.both('triceps'), ...G.both('ant_deltoid')], stabilizer: ['core', ...G.both('serratus'), ...G.both('quads'), ...G.both('glute_max')], lengthened: [] },
  notes: { pec_r: 'Drives the push from the chest (standard coaching).', pec_l: 'Drives the push from the chest (standard coaching).', triceps_r: 'Extends the elbows to finish (standard coaching).', triceps_l: 'Extends the elbows to finish (standard coaching).', serratus_r: 'Reaches the shoulder blades forward at release (clinical opinion).', serratus_l: 'Reaches the shoulder blades forward at release (clinical opinion).' },
  breathing: { pattern: 'Exhale sharply on the push.', cadence: 'Fast push, controlled reset' },
  rx: { sets: '3-5', reps: '3 pushes x 3-4 bursts', tempo: 'explosive, minimal pause', rest: '60-90 s' },
  phases: [
    { id: 'setup', label: 'Ball at the chest', end: 0.5, cue: 'Stand tall, feet shoulder width, ball at the chest, elbows down.', w: 0.2 },
    { id: 'push1', label: 'Push 1', end: 1.1, breath: 'exhale', cue: 'Dip and push the ball straight out from the chest, fast.', w: 1 },
    { id: 'catch1', label: 'Catch', end: 1.6, cue: 'Catch it back to the chest, elbows down.', w: 0.35 },
    { id: 'push2', label: 'Push 2', end: 2.2, breath: 'exhale', cue: 'Push again at once: no pause at the chest.', w: 1 },
    { id: 'catch2', label: 'Catch', end: 2.7, cue: 'Absorb the catch with the arms.', w: 0.35 },
    { id: 'push3', label: 'Push 3', end: 3.3, breath: 'exhale', cue: 'Third push, as fast as the first.', w: 1 },
    { id: 'recover', label: 'Recover', end: 4.2, breath: 'inhale', cue: 'Bring the ball back to the chest and reset.', w: 0.2 },
  ],
  mistakes: [['Pushing upward', 'Push straight out at chest height.'], ['Elbows flared high', 'Start with the elbows down beside the ribs.'], ['Pausing at the chest', 'Turn the catch straight into the next push.'], ['Leaning back', 'Brace and stay tall.']],
  kin: [['Push', 'From the chest to arm\'s length at chest height (standard coaching)', []], ['Legs', 'Small dip and drive (standard coaching)', []], ['Ball', 'Held between the hands; the release point is shown, not the flight', []], ['Power', 'The chest pass is a standard upper-body power test (Stockbrugger 2001)', ['stockbrugger2006']]],
  safety: { cautions: ['Throw only against a solid wall or to a partner, with clear space.'], modify: ['Lighter ball.'], regressions: ['Medicine ball chest pass (single push).'], progressions: ['More pushes per burst.'] },
  act: { pec_r: [0.12, 0.75], pec_l: [0.12, 0.75], triceps_r: [0.1, 0.65], triceps_l: [0.1, 0.65], ant_deltoid_r: [0.1, 0.55], ant_deltoid_l: [0.1, 0.55], serratus_r: [0.08, 0.45], serratus_l: [0.08, 0.45], core: [0.12, 0.35], quads_r: [0.1, 0.3], quads_l: [0.1, 0.3], glute_max_r: [0.08, 0.25], glute_max_l: [0.08, 0.25] },
  props: [],
  checks: { plantedContacts: ['leg_r', 'leg_l'] },
});
const K = {
  chest: { x: 0, y: 88.5, hinge: 3, spine: 0, neck: -2, elev: 4, prot: 2, ang: 64, reach: 34 },
  dip: { x: -2, y: 85, hinge: 8, spine: 2, neck: -4, elev: 3, prot: 0, ang: 60, reach: 32 },
  out: { x: 0, y: 89, hinge: 4, spine: 0, neck: -2, elev: 6, prot: 14, ang: 84, reach: 55 },
};
const rep = (t0) => [['chest', 'dip', t0, t0 + 0.25, 2], ['dip', 'out', t0 + 0.25, t0 + 0.6, 4], ['out', 'catch', t0 + 0.6, t0 + 1.1, 4]];
K.catch = Object.assign({}, K.chest, { y: 87, ang: 62, reach: 33 });
const plan = [...rep(0.5), ['catch', 'dip', 1.6, 1.85, 2], ['dip', 'out', 1.85, 2.2, 4], ['out', 'catch', 2.2, 2.7, 4], ['catch', 'dip', 2.7, 2.95, 2], ['dip', 'out', 2.95, 3.3, 4], ['out', 'chest', 3.3, 4.2, 6]];
F.standBall(meta, K, 'chest', 0.5, plan, null, { measure: 'kneeFlexion' });
