// Band Straight Back Standing Row.
// Standing tall facing a rack, feet hip width, knees soft (planted
// leg contacts). A band is looped round the rack upright in the midline at lower-chest height, a band end in each hand
// (two strands from the upright). From the arms reaching forward toward the upright (palms facing in), the elbows drive
// straight back close to the sides until the hands reach the lower ribs and the shoulder blades squeeze together; then the
// arms reach forward again under control. The back stays straight and still. Bilateral (right arm solved, left mirrored;
// b7-07 build as author-band-straight-back-seated-row.js on a standing base).
const L = require('./lib');
const { V, r1, clone } = L;
const F = require('./families/b3-shoulders');
const B5 = require('./families/b5-bandpush');
const G = require('./families/b6-10');
const X = require('./families/b7-07');
const B8 = require('./families/b8-36');
const ID = 'band-straight-back-standing-row';
const meta = B8.meta({
  id: ID, name: 'Band Straight Back Standing Row', url: '',
  aliases: ['Standing band row', 'Band standing low row', 'Resistance band standing row'],
  bodyPart: 'Back', secondary: ['Shoulders (rear)', 'Upper Arms (biceps)'], equipment: ['Resistance band', 'Rack (band anchor)'], difficulty: 'Beginner',
  mechanics: 'Compound (shoulder extension, scapular retraction, elbow flexion)', plane: 'Sagittal', laterality: 'Bilateral, symmetric',
  muscles: { target: ['lats*', 'rhomboids_midtrap*'], synergist: ['post_deltoid*', 'biceps*', 'forearm_flexors*'], stabilizer: ['core', 'spinal_extensors*', 'glute_max*'], lengthened: ['rhomboids_midtrap*'] },
  notes: { lats: 'Draw the upper arms back to the sides.', rhomboids_midtrap: 'Squeeze the shoulder blades together at the end of the row.', post_deltoid: 'Take the arms back.', biceps: 'Bend the elbows.', forearm_flexors: 'Hold the band ends.', core: 'Keeps the trunk still as the band pulls forward.', spinal_extensors: 'Hold the back straight.', glute_max: 'Keep the hips steady.' },
  breathing: ['Breathe out as you row, in as the arms reach forward.', 'About 1.1 s row, short squeeze, about 1.8 s back'],
  rx: ['3', '12-15', '1 s row, 1 s squeeze, 2 s back', '2-3 times a week', 'Step back from the rack or use a heavier band'],
  phases: B8.phases5(['Arms forward', 'Row', 'Squeeze', 'Reach forward', 'Pause'], [
    'Stand facing the rack, feet hip width, knees soft; a band end in each hand, arms long toward the upright, palms facing in.',
    'Drive the elbows straight back close to the sides until the hands reach the lower ribs.',
    'Squeeze the shoulder blades together, chest up, back straight.',
    'Let the arms reach forward again under control.',
    'Short pause with the band still taut.']),
  mistakes: [['Leaning back to finish the row', 'Keep the trunk still; step closer or use a lighter band.'], ['Shrugging', 'Keep the shoulders down as the elbows go back.'], ['Elbows flaring out', 'Keep the elbows close to the sides.'], ['Letting the band snap the arms forward', 'Reach forward over about 2 s.']],
  kin: [['Elbow flexion', 'From nearly straight to about 90-100 degrees (common coaching)'], ['Trunk', 'Upright and still; the band rows load the trunk muscles less than free-standing bent rows (Fenwick 2009)', ['fenwick2009']], ['Shoulder blades', 'From drawn forward to squeezed together (common coaching)'], ['Band', 'Two strands from the upright; elastic resistance can match free weights at a matched effort (Andersen 2010)', ['andersen2010']], ['Tempo', 'About 1 s row and 2 s return (clinical opinion)']],
  sources: ['fenwick2009', 'andersen2010'],
  safety: { cautions: [], modify: ['Lighter band.', 'Staggered stance for balance.'], regressions: ['Band straight back seated row.'], progressions: ['Heavier band.', 'Pause 2 s at the ribs.'] },
  camera: 'threeQuarter', planted: ['leg_r', 'leg_l'], measure: 'kneeFlexion',
});
const st = F.standing({ stance: 13, knee: 8 });
const P0 = clone(st.pose); P0.ch.neck_c7 = { rot: 0, flex: 0 }; P0.ch.head_c1 = { rot: 0, flex: 2 };
const S0 = L.fk(P0, st.contacts).shoulder_r.p;
const RK = G.rackAt({ x: r1(S0[0] + 100), z: 0, y: r1(S0[1] - 22) }), ANCHOR = RK.anchor;
const spec = (f) => ({
  sc: { protract: r1(12 - 27 * G.ease(f)), elevate: 0 },
  at: (S) => {
    const w0 = V.add(S, V.scale(V.norm([1, -0.22, -0.12]), L.reach(8)));
    const E1 = V.add(S, V.scale(V.norm([-0.5, -0.86, 0.12]), L.UA)), w1 = V.add(E1, V.scale(V.norm([1, 0.12, -0.08]), L.FA - 0.3));
    const wrist = G.lerp(w0, w1, G.ease(f));
    return { wrist, elbow: F.elbowFor(S, wrist, [-0.4, -1, 0.15]), wElbow: 1, palm: [0, 0, -1], wPalm: 2, guess: { plane: 70, elev: 60, axial: 0, flex: 10, pron: 90 } };
  },
});
X.build(meta, {
  base: { pose: P0, contacts: st.contacts }, spec, mode: 'mirror', minLine: 0.5, skip: /^(hand|thumb|forearm)_/,
  props: () => [RK.rack, B5.bandTwoHand({ anchor: ANCHOR, color: B5.COLOR.medium })],
  rows: (set, { W0, WN, rep }) => {
    set('Elbow flexion', 'setup', `${X.d0(X.elbowAng(W0))} (arms reaching forward)`); set('Elbow flexion', 'peak', `${X.d0(X.elbowAng(WN))} with the hands at the lower ribs`);
    set('Trunk', 'setup', `Upright: ${X.d0(G.trunkFromVertical(W0))} from vertical`); set('Trunk', 'peak', 'Unchanged (back straight, no leaning back)');
    set('Shoulder blades', 'setup', 'Drawn forward (protraction 12 degrees)'); set('Shoulder blades', 'peak', 'Squeezed together (retraction 15 degrees)');
    set('Band', 'setup', `Round the rack upright ${ANCHOR[1]} cm up; strands ${rep.strand ? rep.strand[0] : ''} cm`); set('Band', 'peak', `Strands ${rep.strand ? rep.strand[1] : ''} cm at the end of the row`);
    set('Tempo', 'setup', 'Pause 0.6 s reaching'); set('Tempo', 'peak', '1.1 s row, 0.4 s squeeze, 1.8 s back, 0.4 s pause');
  },
});
