// Resistance Band Bent Over Neutral Grip Row.
// Standing on a band, feet hip width, a band end in each hand (each end
// under the ball of its own foot). Hip hinge with a flat back about 30 degrees above horizontal, knees bent about 22
// degrees (b3-shoulders hinge). From the arms hanging under the shoulders, palms facing each other (neutral grip), the
// elbows drive back close to the sides toward the hips until the hands reach the lower ribs and the shoulder blades
// squeeze together; then the arms lower under control. The trunk stays still. Bilateral (right arm solved, left
// mirrored; b7-07 build).
const L = require('./lib');
const { V, r1, clone } = L;
const F = require('./families/b3-shoulders');
const B5 = require('./families/b5-bandpush');
const G = require('./families/b6-10');
const X = require('./families/b7-07');
const B8 = require('./families/b8-36');
const ID = 'resistance-band-bent-over-neutral-grip-row';
const meta = B8.meta({
  id: ID, name: 'Resistance Band Bent Over Neutral Grip Row', url: '',
  aliases: ['Band bent-over hammer-grip row', 'Bent over band row (palms in)', 'Resistance band neutral row'],
  bodyPart: 'Back', secondary: ['Shoulders (rear)', 'Upper Arms (biceps)'], equipment: ['Resistance band'], difficulty: 'Beginner',
  mechanics: 'Compound (shoulder extension, scapular retraction, elbow flexion)', plane: 'Sagittal', laterality: 'Bilateral, symmetric',
  muscles: { target: ['lats*', 'rhomboids_midtrap*'], synergist: ['post_deltoid*', 'biceps*', 'forearm_flexors*'], stabilizer: ['spinal_extensors*', 'hamstrings*', 'glute_max*', 'core'], lengthened: ['rhomboids_midtrap*'] },
  notes: { lats: 'Pull the elbows back toward the hips.', rhomboids_midtrap: 'Squeeze the shoulder blades together at the top.', post_deltoid: 'Takes the arms back.', biceps: 'Bend the elbows; the neutral grip brings in the brachialis and brachioradialis.', forearm_flexors: 'Hold the band ends.', spinal_extensors: 'Hold the flat back in the hinge (isometric).', hamstrings: 'Hold the hips in the hinge.', glute_max: 'Holds the hips steady.', core: 'Braces the trunk.' },
  breathing: ['Breathe out as you row, in as the arms lower.', 'About 1.1 s up, short squeeze, about 1.8 s down'],
  rx: ['3', '10-15', '1 s up, 1 s squeeze, 2 s down', '2-3 times a week', 'Wider stance on the band or a heavier band'],
  phases: B8.phases5(['Arms hanging', 'Row', 'Squeeze', 'Lower', 'Pause'], [
    'Stand on the band, hinge to a flat back about 30 degrees above horizontal, knees soft; a band end in each hand, palms facing each other.',
    'Drive the elbows back close to the sides toward the hips.',
    'Hands at the lower ribs, shoulder blades squeezed; the trunk does not rise.',
    'Lower the hands under control until the arms hang straight.',
    'Short pause with the band still taut.']),
  mistakes: [['Standing up as you row', 'Hold the hinge angle; use a lighter band.'], ['Rounding the back', 'Chest open, back flat.'], ['Elbows flaring out', 'Keep the elbows close to the sides.'], ['Shrugging', 'Draw the shoulder blades back, not up.']],
  kin: [['Trunk', 'Hinged about 30 degrees above horizontal and held; bent rows load the trunk extensors (Fenwick 2009)', ['fenwick2009']], ['Elbow flexion', 'From nearly straight to about 90-100 degrees (common coaching)'], ['Grip', 'Neutral (palms facing) throughout (common coaching)'], ['Band', 'Under both feet; elastic resistance can match free weights (Andersen 2010)', ['andersen2010']], ['Tempo', 'About 1 s up, 2 s down (clinical opinion)']],
  sources: ['fenwick2009', 'andersen2010'],
  safety: { cautions: ['Keep the band well under the balls of the feet.', 'Low-back pain: raise the trunk higher (clinical opinion).'], modify: ['Higher trunk angle.'], regressions: ['Band straight back seated row.'], progressions: ['Heavier band.', 'Dumbbell bent over row.'] },
  camera: 'threeQuarter', planted: ['leg_r', 'leg_l'], measure: 'trunkFlexion',
});
const h = F.hinge({ stance: 13, knee: 22, trunk: 30 });
const spec = (f) => ({
  sc: { protract: r1(8 - 24 * G.ease(f)), elevate: 0 },
  at: (S) => {
    const w0 = V.add(S, [4, -L.reach(8), -2]);
    const E1 = V.add(S, V.scale(V.norm([-0.72, -0.62, 0.22]), L.UA)), w1 = V.add(E1, V.scale(V.norm([0.15, -1, -0.05]), L.FA - 0.3));
    const wrist = G.lerp(w0, w1, G.ease(f));
    return { wrist, elbow: F.elbowFor(S, wrist, G.lerp([0.2, 0, 0.5], [-0.8, 0.2, 0.3], f)), wElbow: 0.6, palm: [0, 0, -1], wPalm: 2, guess: { plane: 70, elev: 80, axial: 0, flex: 10, pron: 90 } };
  },
});
X.build(meta, {
  base: { pose: clone(h.pose), contacts: h.contacts }, spec, mode: 'mirror', minLine: 0.3, skip: /^(hand|thumb|forearm|foot|toe)_/,
  props: () => B5.bandProps({ anchorJoint: 'toe_r', color: B5.COLOR.medium }),
  rows: (set, { W0, WN, rep }) => {
    set('Trunk', 'setup', `Hinged, ${X.d0(90 - G.trunkFromVertical(W0))} above horizontal`); set('Trunk', 'peak', 'Unchanged');
    set('Elbow flexion', 'setup', `${X.d0(X.elbowAng(W0))} (arms hanging)`); set('Elbow flexion', 'peak', X.d0(X.elbowAng(WN)));
    set('Band', 'setup', `Under the balls of the feet; strands ${rep.strand ? rep.strand[0] : ''} cm`); set('Band', 'peak', `Strands ${rep.strand ? rep.strand[1] : ''} cm at the top of the row`);
    set('Tempo', 'setup', 'Pause 0.6 s'); set('Tempo', 'peak', '1.1 s row, 0.4 s squeeze, 1.8 s down');
  },
});
