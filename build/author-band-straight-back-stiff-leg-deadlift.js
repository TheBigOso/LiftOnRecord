// Band Straight Back Stiff Leg Deadlift.
// Standing on a band, feet hip width, a band end in each hand (each
// end anchored under the ball of its own foot), arms hanging straight in front of the thighs, palms facing back. Knees
// stay almost straight (about 12 degrees) while the hips hinge back and the straight back tips forward to about 20
// degrees above horizontal, the hands travelling straight down past the knees toward the shins; then the hips drive
// forward to stand tall. Body per fraction from b3-shoulders hinge (flat back, centre of mass over the mid-foot); arms
// hang under the shoulders (right solved, left mirrored; b7-07 build). Bilateral.
const L = require('./lib');
const { V, r1 } = L;
const F = require('./families/b3-shoulders');
const B5 = require('./families/b5-bandpush');
const G = require('./families/b6-10');
const X = require('./families/b7-07');
const B8 = require('./families/b8-36');
const ID = 'band-straight-back-stiff-leg-deadlift';
const meta = B8.meta({
  id: ID, name: 'Band Straight Back Stiff Leg Deadlift', url: '',
  aliases: ['Band stiff-legged deadlift', 'Band straight-leg deadlift', 'Resistance band Romanian deadlift'],
  bodyPart: 'Hips', secondary: ['Thighs (hamstrings)', 'Back (spinal erectors)'], equipment: ['Resistance band'], difficulty: 'Beginner',
  mechanics: 'Compound (hip hinge)', plane: 'Sagittal', laterality: 'Bilateral, symmetric',
  muscles: { target: ['hamstrings*', 'glute_max*'], synergist: ['spinal_extensors*', 'adductors*'], stabilizer: ['core', 'forearm_flexors*', 'upper_traps*', 'lats*'], lengthened: ['hamstrings*'] },
  notes: { hamstrings: 'Lengthen as the hips hinge back and drive the hips forward to stand.', glute_max: 'Extends the hips to stand tall.', spinal_extensors: 'Hold the back straight throughout (isometric).', adductors: 'The adductor magnus helps extend the hips.', core: 'Braces the trunk.', forearm_flexors: 'Hold the band ends.', upper_traps: 'Hold the shoulders as the arms hang.', lats: 'Keep the hands close to the legs.' },
  breathing: ['Breathe in as you hinge down, out as you stand.', 'About 1.8 s down, about 1.1 s up'],
  rx: ['3', '12-15', '2 s down, 1 s up', '2-3 times a week', 'Wider stance on the band or a heavier band'],
  phases: B8.phases5(['Stand tall', 'Hinge down', 'Bottom', 'Stand up', 'Lockout'], [
    'Stand on the band, feet hip width, knees almost straight; a band end in each hand, arms hanging in front of the thighs.',
    'Push the hips back and tip the straight back forward, hands sliding down past the knees.',
    'Stop when the back is about 20 degrees above horizontal or the hamstrings are fully stretched; back still flat.',
    'Drive the hips forward and stand tall against the band.',
    'Squeeze the glutes at the top without leaning back.'], { breath: ['natural', 'inhale', 'hold', 'exhale', 'natural'], t: [0.5, 1.8, 0.4, 1.1, 0.5] }),
  mistakes: [['Rounding the back', 'Keep the chest open and the back flat; shorten the range.'], ['Bending the knees into a squat', 'Keep the knees almost straight; move at the hips.'], ['Leaning back at the top', 'Finish tall with the glutes squeezed.'], ['Hands drifting away from the legs', 'Keep the hands close to the legs.']],
  kin: [['Trunk', 'From upright to about 20 degrees above horizontal with a straight back (common coaching)'], ['Knee flexion', 'Almost straight, about 10-15 degrees (common coaching)'], ['Hip flexion', 'Most of the motion is at the hip; the back stays flat (McGill 1998)', ['mcgill1998']], ['Band', 'Under both feet; tension is highest at lockout (Andersen 2010)', ['andersen2010']], ['Tempo', 'About 2 s down, 1 s up (clinical opinion)']],
  sources: ['mcgill1998', 'andersen2010'],
  safety: { cautions: ['Keep the band well under the balls of the feet so it cannot slip off.', 'Low-back pain: shorten the range and keep the back flat (clinical opinion).'], modify: ['Soft knees for tight hamstrings.'], regressions: ['Hip hinge with a dowel along the back.'], progressions: ['Heavier band.', 'Single-leg band deadlift.'] },
  camera: 'side', planted: ['leg_r', 'leg_l'], measure: 'trunkFlexion',
});
const bodyAt = (f) => F.hinge({ stance: 13, knee: 12, trunk: r1(84 - 64 * G.ease(f)) }).pose;
const contacts = F.hinge({ stance: 13, knee: 12, trunk: 80 }).contacts;
const spec = (f) => ({
  sc: { protract: 4, elevate: 0 },
  at: (S, ff, W) => {
    const wrist = V.add(S, [3 + 2 * f, -L.reach(6), -3]);
    return { wrist, elbow: F.elbowFor(S, wrist, [0.3, 0, 0.6]), wElbow: 0.3, palm: [-1, 0, 0], wPalm: 2, guess: { plane: 60, elev: 15 + 50 * f, axial: 0, flex: 6, pron: 40 } };
  },
});
X.build(meta, {
  bodyAt, contacts, spec, mode: 'mirror', minLine: 0.3, skip: /^(hand|thumb|forearm|foot|toe|shin|calf|shank)_/,
  props: () => B5.bandProps({ anchorJoint: 'toe_r', color: B5.COLOR.heavy }),
  rows: (set, { W0, WN, rep }) => {
    set('Trunk', 'setup', `${X.d0(G.trunkFromVertical(W0))} from vertical`); set('Trunk', 'peak', `${X.d0(G.trunkFromVertical(WN))} from vertical, back flat`);
    set('Knee flexion', 'setup', X.d0(G.kneeOf ? G.kneeOf(W0, 'r') : 12)); set('Knee flexion', 'peak', 'Unchanged (about 12 degrees)');
    set('Band', 'setup', `Under the balls of the feet; strands ${rep.strand ? rep.strand[1] : ''} cm at lockout`); set('Band', 'peak', `Strands ${rep.strand ? rep.strand[0] : ''} cm at the bottom`);
    set('Tempo', 'setup', 'Stand 0.5 s'); set('Tempo', 'peak', '1.8 s down, 0.4 s bottom, 1.1 s up');
  },
});
