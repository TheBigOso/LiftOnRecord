// Suspender Single Leg Split Squat (self assisted):
// facing a suspension anchor on a pull-up bar, a handle in each hand with the arms long in front and
// the straps taut, in a long split stance: right foot forward and flat, left foot back on its ball. Most of the weight
// stays on the front leg; the hands on the straps help with balance and a little lift. Lower straight down until the
// front knee is about 90 degrees and the back knee is near the floor, then drive up through the front foot. Drawn as a
// stationary split stance (lunge family split solve); each hand rides its own strap sphere at a nearly straight arm's
// reach (b8-48 strapLunge). Authored right leg forward; the player mirrors it.
const L = require('./lib');
const { r1, clone } = L;
const H = require('./families/hips');
const LU = require('./families/lunge');
const F = require('./families/b7-17');
const P = require('./families/b8-48');
const ID = 'suspender-single-leg-split-squat-self-assisted', ENV = (k, d) => +(process.env[k] ?? d);

const meta = F.meta({
  id: ID, name: 'Suspender Single Leg Split Squat (self assisted)', url: '', refTitle: 'Suspender Single Leg Split Squat (self assisted)',
  aliases: ['Suspension assisted split squat', 'TRX assisted split squat', 'Strap-assisted single-leg split squat'], bodyPart: 'Hips (glutes)', secondary: ['Quadriceps', 'Hamstrings', 'Core'], equipment: ['Suspension trainer (straps with handles)', 'Pull-up bar (anchor)'],
  mechanics: 'Compound (hip and knee extension, one leg)', plane: 'Sagittal', side: 'right', laterality: 'Unilateral', cam: 'threeQuarter', difficulty: 'Beginner',
  muscles: { target: ['glute_max_r', 'quads_r'], synergist: ['hamstrings_r', 'adductors_r', 'quads_l'], stabilizer: ['glute_med_r', 'core', 'calves*', 'lats*', 'forearm_flexors*'] },
  notes: { glute_max_r: 'Extends the front hip out of the bottom (Farrokhi 2008).', quads_r: 'Straightens the front knee.', hamstrings_r: 'Help extend the hip.', adductors_r: 'Help from the bottom.', quads_l: 'The back leg helps a little.', glute_med_r: 'Keeps the front knee in line.', core: 'Holds the trunk upright.', calves: 'Balance on the back ball of the foot.', lats: 'Pull on the straps to assist.', forearm_flexors: 'Grip the handles.' },
  breathing: ['Breathe in as you lower, breathe out as you drive up.', 'About 1.6 s down, 1.2 s up'],
  rx: { sets: '3', reps: '8-12 per leg', tempo: '2-1-1-0', progression: 'Use the straps less, then rear foot elevated' },
  phases: [
    { id: 'setup', label: 'Split stance', end: 0.6, cue: 'Face the anchor, right foot forward, left heel up behind, handles in front with long arms, straps taut.', w: 0.15 },
    { id: 'lower', label: 'Lower', end: 2.2, breath: 'inhale', cue: 'Lower straight down until the front knee is about 90 degrees; weight on the front foot.', w: 0.75 },
    { id: 'bottom', label: 'Bottom', end: 2.5, breath: 'hold', cue: 'Back knee just off the floor, trunk tall.', w: 0.8 },
    { id: 'rise', label: 'Drive up', end: 3.7, breath: 'exhale', cue: 'Drive through the front heel; pull on the straps only as much as needed.', w: 1 },
    { id: 'reset', label: 'Top', end: 4.2, cue: 'Straps taut; repeat, then switch legs.', w: 0.15 },
  ],
  mistakes: [['Pulling up mostly with the arms', 'Let the front leg do the work; the straps only assist.'], ['Front knee caving in', 'Keep the knee over the middle of the foot.'], ['Pushing off the back foot', 'Keep the weight on the front foot.'], ['Leaning back on the straps', 'Stay tall.']],
  kin: [['Front knee', 'About 90 degrees at the bottom (Farrokhi 2008)', ['farrokhi2008']], ['Back knee', 'Lowers toward the floor (standard technique)', []], ['Straps', 'Arms long, straps taut; each hand on its strap arc (geometry)', []]],
  sources: ['farrokhi2008'],
  safety: { cautions: ['Check the anchor and the straps before each set; anchor only to a sturdy bar.', 'Knee pain: shorten the range (clinical opinion).'], modify: ['Shorter stance, shallower range.'], regressions: ['Assisted squat on the straps.'], progressions: ['Hands off the straps.', 'Rear-foot-elevated split squat.'] },
  props: [],
  checks: { plantedContacts: ['leg_r', 'ball_l'], stillJoints: ['ankle_r', 'ankle_l'] },
});
const LF = LU.makeFamily({ toe: 6, half: 9 });
const SP = LF.split('r', ENV('FR', 34), ENV('BK', -36), { backKneeY: ENV('BKY', 14), pitchTop: 0, pitchBottom: -2, kneeTop: ENV('KT', 18), backTop: ENV('BT', 30) });
const res = P.strapLunge(meta, { LF, specs: (f) => clone(SP.at(f)), AD: ENV('AD', 80), AZ: ENV('AZ', 14), barY: ENV('BY', 215), reachFlex: 14, phaseIds: ['lower', 'bottom', 'rise'] });
const { ex, Wt, Wb, lp, rep } = res;
const fails = res.fails.slice();
const set = H.setKin(ex);
set('Front knee', 'setup', `≈${Math.round(LU.kneeOf(Wt, 'r'))}° in the split stance`); set('Front knee', 'peak', `≈${Math.round(LU.kneeOf(Wb, 'r'))}° at the bottom`);
set('Back knee', 'setup', `≈${Math.round(LU.kneeOf(Wt, 'l'))}°, ${r1(Wt.knee_l.p[1])} cm up`); set('Back knee', 'peak', `${r1(Wb.knee_l.p[1])} cm off the floor`);
set('Straps', 'setup', `One strap per hand, ${res.Ls} cm, anchors ${2 * res.A.r[2]} cm apart`); set('Straps', 'peak', `Length held within ${r1(lp.strap[1] - lp.strap[0])} cm; at least ${lp.clear.d} cm off the body`);
const pk = F.fit(ex, 'kneeFlexion', 3);
console.log(`${ID}: wrote ${L.write(ex)} knee ${Math.round(LU.kneeOf(Wt, 'r'))}->${Math.round(LU.kneeOf(Wb, 'r'))} armErr ${res.worst} peak ${pk.toFixed(1)}\n  ${JSON.stringify(rep)} ${JSON.stringify(lp)}`);
F.fail(ID, fails);
