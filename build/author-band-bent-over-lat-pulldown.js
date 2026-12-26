// Band Bent Over Lat Pulldown.
// Facing a rack, feet hip width, hips hinged with a flat back about 25 degrees
// above horizontal and soft knees (b3-shoulders hinge). A band is looped round the rack upright in the midline at about
// shoulder height of the hinged body, a band end in each hand (two strands). From the arms reaching forward along the
// line of the trunk toward the upright (the overhead position of a pulldown, tipped forward), the elbows drive down and
// back to the sides of the ribs, forearms staying in line with the band, the shoulder blades drawing down; then the arms
// reach forward again under control. The trunk stays still. Bilateral (right arm solved, left mirrored; b7-07 build).
const L = require('./lib');
const { V, r1, clone } = L;
const F = require('./families/b3-shoulders');
const B5 = require('./families/b5-bandpush');
const G = require('./families/b6-10');
const X = require('./families/b7-07');
const B8 = require('./families/b8-36');
const ID = 'band-bent-over-lat-pulldown';
const meta = B8.meta({
  id: ID, name: 'Band Bent Over Lat Pulldown', url: '',
  aliases: ['Hinged band pulldown', 'Band bent-over pull-down', 'Bent over band lat pull'],
  bodyPart: 'Back', secondary: ['Upper Arms (biceps)', 'Shoulders (rear)'], equipment: ['Resistance band', 'Rack (band anchor)'], difficulty: 'Beginner',
  mechanics: 'Compound (shoulder extension, elbow flexion)', plane: 'Sagittal', laterality: 'Bilateral, symmetric',
  muscles: { target: ['lats*'], synergist: ['rhomboids_midtrap*', 'post_deltoid*', 'biceps*', 'forearm_flexors*'], stabilizer: ['spinal_extensors*', 'hamstrings*', 'core'], lengthened: ['lats*'] },
  notes: { lats: 'Pull the elbows from overhead (in line with the trunk) down to the ribs against the band.', rhomboids_midtrap: 'Draw the shoulder blades down and together.', post_deltoid: 'Helps take the arms back.', biceps: 'Bend the elbows.', forearm_flexors: 'Hold the band ends.', spinal_extensors: 'Hold the flat back in the hinge.', hamstrings: 'Hold the hips in the hinge.', core: 'Braces the trunk.' },
  breathing: ['Breathe out as you pull, in as the arms reach forward.', 'About 1.1 s pull, short squeeze, about 1.8 s back'],
  rx: ['3', '12-15', '1 s pull, 1 s squeeze, 2 s back', '2-3 times a week', 'Step back from the rack or use a heavier band'],
  phases: B8.phases5(['Arms reaching forward', 'Pull down', 'Squeeze', 'Reach forward', 'Stretch'], [
    'Face the rack, hinge to a flat back about 25 degrees above horizontal, knees soft; a band end in each hand, arms reaching forward in line with the trunk.',
    'Drive the elbows down and back to the sides of the ribs.',
    'Shoulder blades down and together; the trunk stays still.',
    'Let the arms reach forward again under control.',
    'Reach long, shoulder blades gliding forward.']),
  mistakes: [['Standing up as you pull', 'Hold the hinge angle; use a lighter band.'], ['Rounding the back', 'Chest open, back flat.'], ['Shrugging', 'Draw the shoulders away from the ears first.'], ['Letting the band snap the arms forward', 'Reach forward over about 2 s.']],
  kin: [['Shoulder elevation', 'From in line with the trunk (overhead) to beside the ribs (common coaching)'], ['Elbow flexion', 'From nearly straight to about 90-110 degrees (common coaching)'], ['Trunk', 'Hinged and held; the pulldown pattern loads the lats (Lehman 2004)', ['lehman2004']], ['Band', 'Two strands from the upright (Andersen 2010)', ['andersen2010']], ['Tempo', 'About 1 s pull, 2 s back (clinical opinion)']],
  sources: ['lehman2004', 'andersen2010'],
  safety: { cautions: ['Low-back pain: hinge less (clinical opinion).'], modify: ['Higher trunk angle.'], regressions: ['Resistance band standing lat pulldown.'], progressions: ['Heavier band.', 'Pause 2 s at the ribs.'] },
  camera: 'threeQuarter', planted: ['leg_r', 'leg_l'], measure: 'trunkFlexion',
});
const h = F.hinge({ stance: 13, knee: 20, trunk: 25 });
const W0 = L.fk(h.pose, h.contacts), S0 = W0.shoulder_r.p, T = V.norm(V.sub(W0.neck_c7.p, W0.pelvis.p));
const RK = G.rackAt({ x: r1(S0[0] + 110), z: 0, y: r1(S0[1] + 110 * T[1] / T[0] + 6) }), ANCHOR = RK.anchor;
const U0 = V.norm(V.add(V.norm(V.sub(ANCHOR, S0)), [0, -0.05, -0.08])), U1 = V.norm([-0.25, -0.95, 0.2]);
const spec = (f) => ({
  sc: { protract: r1(6 - 14 * G.ease(f)), elevate: r1(12 - 16 * G.ease(f)) },
  at: (S) => {
    const u = V.norm(G.lerp(U0, U1, G.ease(f))), E = V.add(S, V.scale(u, L.UA));
    const fa = V.norm(G.lerp(u, V.norm(V.sub(ANCHOR, E)), Math.min(1, 0.15 + 1.4 * f)));
    const wrist = V.add(E, V.scale(fa, L.FA - 0.3));
    return { wrist, elbow: E, wElbow: 0.8, palm: [0, 0, -1], wPalm: 1.5, guess: { plane: 60, elev: 150 - 80 * f, axial: 0, flex: 10 + 90 * f, pron: 90 } };
  },
});
X.build(meta, {
  base: { pose: clone(h.pose), contacts: h.contacts }, spec, mode: 'mirror', minLine: 0.5, skip: /^(hand|thumb|forearm)_/,
  props: () => [RK.rack, B5.bandTwoHand({ anchor: ANCHOR, color: B5.COLOR.medium })],
  rows: (set, { W0: A, WN, rep }) => {
    set('Shoulder elevation', 'setup', `${X.d0(G.humElev(A))} from the trunk (reaching forward)`); set('Shoulder elevation', 'peak', `${X.d0(G.humElev(WN))} from the trunk`);
    set('Elbow flexion', 'setup', X.d0(X.elbowAng(A))); set('Elbow flexion', 'peak', X.d0(X.elbowAng(WN)));
    set('Trunk', 'setup', `Hinged, ${X.d0(90 - G.trunkFromVertical(A))} above horizontal`); set('Trunk', 'peak', 'Unchanged');
    set('Band', 'setup', `Round the rack upright ${ANCHOR[1]} cm up; strands ${rep.strand ? rep.strand[0] : ''} cm`); set('Band', 'peak', `Strands ${rep.strand ? rep.strand[1] : ''} cm`);
    set('Tempo', 'setup', 'Stretch 0.6 s'); set('Tempo', 'peak', '1.1 s pull, 0.4 s squeeze, 1.8 s back');
  },
});
