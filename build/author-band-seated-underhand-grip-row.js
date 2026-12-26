// Band Seated Underhand Grip Row.
// Long sit on a mat: legs straight in front (knees soft), heels down, trunk tall and
// straight (planted leg contacts). A band is looped round the ball of each foot, one band end per hand, palms up
// (underhand). From the arms reaching forward toward the feet the elbows drive back close to the sides until the hands
// reach the waist and the shoulder blades squeeze together; then the arms reach forward again under control. The back
// stays straight and still. Bilateral (right arm solved, left mirrored). The band straight-back seated row's base and
// path (author-band-straight-back-seated-row.js, b7-07 build) with the palms turned up and the elbows kept tighter in.
const L = require('./lib');
const { V, r1, clone } = L;
const F = require('./families/b3-shoulders');
const B5 = require('./families/b5-bandpush');
const S2 = require('./families/b4-shoulders2');
const G = require('./families/b6-10');
const X = require('./families/b7-07');
const D = require('./families/b7-09');

const meta = D.mkMeta('band-straight-back-seated-row', {
  id: 'band-seated-underhand-grip-row', name: 'Band Seated Underhand Grip Row', url: '',
  aliases: ['Seated band reverse-grip row', 'Long-sit band supinated row', 'Underhand band row, seated on the floor'],
  cues: [
    'Sit tall on a mat, legs straight, knees soft. A band looped round each foot; hold a band end in each hand, arms reaching forward, palms up, back straight.',
    'Breathe out and pull the elbows straight back, close to the ribs, until the hands reach the waist; squeeze the shoulder blades together.',
    'Short squeeze, chest up, palms still facing up.',
    'Breathe in and let the arms reach forward under control, back still straight.',
    'Short pause, then row again.',
  ],
  mistakes: [['Rounding the back or rocking', 'Sit tall; only the arms move.'], ['Shrugging', 'Keep the shoulders down away from the ears.'], ['Elbows flaring out', 'Brush the ribs with the elbows; the underhand grip keeps them in.'], ['Curling the wrists', 'Keep the wrists straight; pull with the back, not the hands.'], ['Letting the band snap the arms forward', 'Return over about 2 s.']],
  addMuscles: { synergist: ['biceps_r', 'biceps_l'] },
  muscleNotes: Object.assign({}, require('./meta/band-straight-back-seated-row.json').exercise.muscleNotes, { biceps_r: 'Work harder with the palms up (supinated) than with a neutral grip (clinical opinion).', biceps_l: 'Work harder with the palms up (clinical opinion).' }),
  safety: { regressions: ['Lighter band.', 'Band straight back seated row (palms in).'], progressions: ['Stronger band.', 'Pause 2 s at the waist.'] },
});
const ls = S2.longSit({ hipFlex: 88, knee: 6, dorsi: -4 });
const P0 = clone(ls.pose); P0.ch.head_c1 = { rot: 0, flex: 4 };
const spec = (f) => ({
  sc: { protract: r1(12 - 27 * G.ease(f)), elevate: 0 },
  at: (S) => {
    const w0 = V.add(S, V.scale(V.norm([1, -0.5, -0.1]), L.reach(8)));
    const E1 = V.add(S, V.scale(V.norm([-0.5, -0.86, 0.12]), L.UA)), w1 = V.add(E1, V.scale(V.norm([1, 0.18, -0.12]), L.FA - 0.3));
    const wrist = G.lerp(w0, w1, G.ease(f));
    return { wrist, elbow: F.elbowFor(S, wrist, [-0.4, -1, 0.15]), wElbow: 1, palm: V.norm([0.1 * f, 1, -0.2 - 0.3 * f]), wPalm: 2, guess: { plane: 70, elev: 60, axial: 0, flex: 10, pron: 0 } };
  },
});
X.build(meta, {
  base: { pose: P0, contacts: ls.contacts }, FS: [0, 0.2, 0.4, 0.6, 0.8, 1], spec, mode: 'mirror', minLine: 0.5, skip: /^(hand|thumb|forearm|foot|toe)_/,
  props: ({ W0 }) => [{ id: 'mat', kind: 'mat', center: [r1(W0.pelvis.p[0] + 35), 0, 0], size: [170, 1, 70] }, ...B5.bandProps({ anchorJoint: 'toe_r', color: B5.COLOR.medium })],
  rows: (set, { W0, WN, rep }) => {
    set('Elbow flexion', 'setup', `${X.d0(X.elbowAng(W0))} (arms reaching toward the feet, palms up)`); set('Elbow flexion', 'peak', `${X.d0(X.elbowAng(WN))} with the hands at the waist`);
    set('Trunk', 'setup', `Upright: ${X.d0(G.trunkFromVertical(W0))} from vertical, legs straight (knees ${Math.round(G.kneeOf(W0, 'r'))} degrees)`); set('Trunk', 'peak', 'Unchanged (back straight, no rocking)');
    set('Shoulder blades', 'setup', 'Drawn forward (protraction 12 degrees)'); set('Shoulder blades', 'peak', 'Squeezed together (retraction 15 degrees)');
    set('Band', 'setup', `Looped round the balls of the feet; strands ${rep.strand[0]} cm`); set('Band', 'peak', `Strands ${rep.strand[1]} cm at the end of the row; at least ${r1(rep.line.d)} cm from the legs`);
    set('Tempo', 'setup', 'Pause 0.6 s reaching'); set('Tempo', 'peak', '1.1 s row, 0.4 s squeeze, 1.8 s back, 0.4 s pause');
  },
});
