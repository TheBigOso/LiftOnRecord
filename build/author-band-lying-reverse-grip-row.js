// Band Lying Reverse Grip Row:
// lying on the back on a mat under a pull-up bar, knees bent and feet flat. A band is looped
// over the bar above the chest and held in both hands, underhand (palms toward the head), arms reaching straight up.
// The elbows pull down and back close to the sides until the upper arms reach the floor beside the ribs and the hands
// are above the lower chest, the shoulder blades squeezing down and together, then the arms reach back up under control.
// Bilateral (right arm solved with b3-shoulders solveArm, left mirrored; build/families/b7-08.js armMod). Supine base:
// hips.js lieBase.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const F = require('./families/b3-shoulders');
const EQ = require('./families/equip');
const BC = require('./families/b5-bandcore');
const K = require('./families/b7-08');
const X = require('./families/b8-37');

const m = K.meta({
  id: 'band-lying-reverse-grip-row', name: 'Band Lying Reverse Grip Row', url: '',
  aliases: ['Supine band underhand row', 'Lying band row to the chest, palms up', 'Band supine reverse-grip pull'], bodyPart: 'Back (lats, mid back)', secondary: ['Upper arms (biceps)', 'Shoulders (rear delts)'],
  equipment: ['Resistance band', 'Pull-up bar (band anchor above the chest)', 'Mat'], mechanics: 'Compound (shoulder extension, elbow flexion)', plane: 'Sagittal', side: 'bilateral', cam: 'threeQuarter',
  muscles: { target: ['lats_r', 'lats_l', 'rhomboids_midtrap_r', 'rhomboids_midtrap_l'], synergist: ['biceps_r', 'biceps_l', 'post_deltoid_r', 'post_deltoid_l'], stabilizer: ['forearm_flexors_r', 'forearm_flexors_l', 'core', 'triceps_r', 'triceps_l'] },
  notes: { lats_r: 'Pull the upper arm down to the side (shoulder extension) against the band (clinical opinion).', rhomboids_midtrap_r: 'Squeeze the shoulder blades together at the end (clinical opinion).', biceps_r: 'Bend the elbow; the underhand grip raises biceps involvement (clinical opinion).', post_deltoid_r: 'Assists shoulder extension (clinical opinion).', forearm_flexors_r: 'Grip the band (clinical opinion).', core: 'Keeps the ribs down on the mat (clinical opinion).', triceps_r: 'Long head steadies the shoulder (clinical opinion).' },
  breathing: { pattern: 'Breathe out as the elbows pull down, breathe in as the arms reach up.', cadence: 'About 1.2 s pull, 0.5 s squeeze, 1.8 s up' },
  rx: { reps: '10-15', tempo: '1-1-2-0', progression: 'Stronger band, or a lower bar' },
  ph: [['Arms up, band taut', 0.6, 'Lie on your back under the bar, knees bent; band over the bar, hands underhand, arms reaching straight up.'], ['Pull down', 1.2, 'Breathe out and pull the elbows down to the floor beside the ribs, hands over the lower chest.'], ['Squeeze', 0.5, 'Squeeze the shoulder blades down and together.'], ['Reach up', 1.8, 'Breathe in and let the arms reach back up slowly against the band.'], ['Reset', 0.5, 'Arms long; repeat.']],
  mistakes: [['Arching the low back off the mat', 'Keep the ribs down and the back flat.'], ['Elbows flaring wide', 'Keep the elbows close to the sides.'], ['Curling the wrists', 'Wrists straight; pull with the back.'], ['Letting the band snap the arms up', 'Return over about 2 s.']],
  kin: [['Shoulder', 'From the arms vertical to the upper arms on the floor beside the ribs (clinical opinion)', []], ['Elbow flexion', 'From nearly straight to about 90 degrees or more (clinical opinion)', []], ['Band', 'Looped over a bar above the chest; elastic resistance (Andersen 2010)', ['andersen2010']], ['Tempo', 'Controlled, slower up (clinical opinion)', []]],
  safety: { cautions: ['Make sure the band is secure on the bar and keep the face out of the strands.'], modify: ['Lighter band.'], regressions: ['Lighter band.', 'Band seated underhand grip row.'], progressions: ['Stronger band.', 'Pause 2 s at the bottom.'] },
  act: { lats_r: [0.1, 0.65], lats_l: [0.1, 0.65], rhomboids_midtrap_r: [0.1, 0.55], rhomboids_midtrap_l: [0.1, 0.55], biceps_r: [0.1, 0.5], biceps_l: [0.1, 0.5], post_deltoid_r: [0.08, 0.35], post_deltoid_l: [0.08, 0.35], forearm_flexors_r: [0.15, 0.3], forearm_flexors_l: [0.15, 0.3], core: [0.1, 0.18], triceps_r: [0.08, 0.15], triceps_l: [0.08, 0.15] },
  props: [{ id: 'mat', kind: 'mat', center: [0, 0, 0], size: [190, 0.6, 70] }],
  guides: [{ id: 'elbowPath', kind: 'path', joint: 'elbow_r', from: 0.6, to: 1.8, label: 'Elbows pull down beside the ribs' }],
  checks: { stillJoints: ['pelvis'] },
});

const P0 = H.lieBase(); P0.root.pos[1] = r1(P0.root.pos[1] + 0.4);
const S0 = L.fk(P0).shoulder_r.p;
const spec = (f) => ({
  sc: { protract: r1(10 - 22 * f), elevate: 0 },
  at: (S) => {
    const w0 = V.add(S, V.scale(V.norm([0.06, 1, -0.06]), L.reach(10)));
    const E1 = V.add(S, V.scale(V.norm([0.62, X.ENV('EY', -0.03), 0.32]), L.UA)), w1 = V.add(E1, V.scale(V.norm([-0.08, 1, -0.12]), L.FA - 0.3));
    const e = f * f * (3 - 2 * f), wrist = V.lerp(w0, w1, e);
    return { wrist, elbow: F.elbowFor(S, wrist, [0.6, -0.2, 0.4]), wElbow: 1, palm: V.norm([-1, 0.1 * e, -0.1]), wPalm: 2, guess: { plane: 60, elev: 90, axial: 0, flex: 10, pron: 0 } };
  },
});
let ANCHOR = null, BAR = null;
const R = K.armMod(m, {
  base: { pose: P0, contacts: [] }, spec, planted: [], minLine: 0.5,
  props: (poses) => {
    const W0 = L.fk(poses.k0);
    const gx = r1((EQ.gripPoint(W0, 'r').p[0] + EQ.gripPoint(W0, 'l').p[0]) / 2);
    const H0 = X.ENV('BAR', 150); BAR = EQ.pullupBar({ x: gx, height: H0, width: 170 }); ANCHOR = [gx, H0 - 1.6, 0];
    return [BAR.prop, BC.band('band', { joint: 'wrist_r', with: 'wrist_l' }, ANCHOR)];
  },
});
const { ex, rep, Wb, Wt } = R;
const set = H.setKin(ex);
const uaFromUp = (W) => V.angle(V.sub(W.elbow_r.p, W.shoulder_r.p), [0, 1, 0]);
set('Shoulder', 'setup', `Arms reaching up, upper arm ${K.d0(uaFromUp(Wb))} from vertical`); set('Shoulder', 'peak', `Upper arm ${K.d0(uaFromUp(Wt))} from vertical, elbow ${r1(H.bottomOf(Wt, 'upperarm_r'))} cm off the floor`);
set('Elbow flexion', 'setup', K.d0(K.elbowAng(Wb))); set('Elbow flexion', 'peak', K.d0(K.elbowAng(Wt)));
set('Band', 'setup', `Looped over a bar ${ANCHOR[1] + 1.6} cm high above the chest; strands ${rep.strand[0]} cm`); set('Band', 'peak', `Strands ${rep.strand[1]} cm; at least ${r1(rep.line.d)} cm from the body`);
set('Tempo', 'setup', 'Pause 0.6 s with the arms up'); set('Tempo', 'peak', '1.2 s pull, 0.5 s squeeze, 1.8 s up');
console.log(`Band Lying Reverse Grip Row: wrote ${K.finish(ex, rep, { measure: 'hipFlexion' })}\n  err ${JSON.stringify(R.err)}\n  ${JSON.stringify(rep)}`);
