// Band Lying Reverse Grip Pressdown.
// Lying on the back on a mat, knees bent and
// feet flat, head toward a rack. A band looped round the rack upright behind the head, a little above floor level, is
// held in both hands, underhand (palms toward the head). The upper arms lie along the floor at the sides and stay still;
// only the elbows move: from about 90 degrees (forearms pointing up) the elbows straighten until the hands are beside the
// hips, palms up, squeeze, then the forearms come back up under control. Bilateral (right arm solved with b3-shoulders
// solveArm, left mirrored; build/families/b7-08.js armMod). Supine base: hips.js lieBase.
const L = require('./lib');
const { V, r1 } = L;
const H = require('./families/hips');
const F = require('./families/b3-shoulders');
const BC = require('./families/b5-bandcore');
const K = require('./families/b7-08');
const X = require('./families/b8-37');

const m = K.meta({
  id: 'band-lying-reverse-grip-pressdown', name: 'Band Lying Reverse Grip Pressdown', url: '',
  aliases: ['Supine band reverse-grip triceps pressdown', 'Lying underhand band triceps extension to the hips', 'Floor band reverse pressdown'], bodyPart: 'Upper arms (triceps)', secondary: ['Forearms'],
  equipment: ['Resistance band', 'Rack upright (band anchor behind the head)', 'Mat'], mechanics: 'Isolation (elbow extension)', plane: 'Sagittal', side: 'bilateral', cam: 'side',
  muscles: { target: ['triceps_r', 'triceps_l'], synergist: [], stabilizer: ['lats_r', 'lats_l', 'forearm_flexors_r', 'forearm_flexors_l', 'core'] },
  notes: { triceps_r: 'Straighten the elbow against the band; the reverse grip is often felt more in the medial head (clinical opinion).', triceps_l: 'Straighten the elbow against the band (clinical opinion).', lats_r: 'Hold the upper arm down on the floor (clinical opinion).', forearm_flexors_r: 'Grip the band palms up (clinical opinion).', core: 'Keeps the ribs down (clinical opinion).' },
  breathing: { pattern: 'Breathe out as the arms straighten, breathe in as they bend.', cadence: 'About 1 s down, 0.5 s squeeze, 2 s back' },
  rx: { reps: '12-15', tempo: '1-1-2-0', progression: 'Stronger band, or slide farther from the rack' },
  ph: [['Elbows bent, forearms up', 0.6, 'Lie on your back, head toward the rack, knees bent; band from behind the head in both hands, palms toward the head, upper arms on the floor, forearms pointing up.'], ['Press down', 1.0, 'Breathe out and straighten the elbows until the hands are beside the hips, palms up.'], ['Squeeze', 0.5, 'Squeeze the backs of the arms; the upper arms stay on the floor.'], ['Return', 2.0, 'Breathe in and let the forearms come back up slowly against the band.'], ['Reset', 0.5, 'Forearms pointing up; repeat.']],
  mistakes: [['Lifting the upper arms off the floor', 'Keep the elbows down by the sides; only the forearms move.'], ['Bending the wrists back', 'Keep the wrists straight.'], ['Letting the band snap the hands back', 'Return over about 2 s.']],
  kin: [['Elbow flexion', 'From about 90 degrees to nearly straight (clinical opinion)', []], ['Upper arm', 'On the floor at the sides, still (clinical opinion)', []], ['Band', 'Anchored behind the head a little above the floor; elastic resistance (Andersen 2010)', ['andersen2010']], ['Tempo', 'Controlled, slower back (clinical opinion)', []]],
  safety: { cautions: ['Make sure the band is secure on the upright and keep the face out of the strands.', 'Elbow pain at full extension: stop just short of straight.'], modify: ['Lighter band.'], regressions: ['Lighter band.'], progressions: ['Stronger band.', 'Resistance band triceps pushdown.'] },
  act: { triceps_r: [0.1, 0.75], triceps_l: [0.1, 0.75], lats_r: [0.08, 0.2], lats_l: [0.08, 0.2], forearm_flexors_r: [0.15, 0.3], forearm_flexors_l: [0.15, 0.3], core: [0.08, 0.15] },
  props: [{ id: 'mat', kind: 'mat', center: [0, 0, 0], size: [190, 0.6, 70] }],
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.6, to: 1.6, label: 'Forearms press down to the hips' }],
  checks: { stillJoints: ['pelvis'] },
});

const P0 = H.lieBase(); P0.root.pos[1] = r1(P0.root.pos[1] + 0.4);
const S0 = L.fk(P0).shoulder_r.p;
const E = V.add(S0, V.scale(V.norm([1, X.ENV('EY', 0.02), 0.3]), L.UA)); // elbow beside the ribs, upper arm on the floor
const spec = (f) => ({
  sc: { protract: 0, elevate: 0 },
  at: () => {
    const e = f, a = (90 - 82 * e) * Math.PI / 180; // forearm angle up from the floor line
    const d = V.norm([Math.cos(a) * 0.98, Math.sin(a) + 0.08, -0.12 * Math.cos(a)]);
    const wrist = V.add(E, V.scale(d, L.FA - 0.3));
    return { wrist, elbow: E, wElbow: 3, palm: V.norm(V.lerp([-1, 0, -0.1], [0, 1, -0.1], e)), wPalm: 2, guess: { plane: 10, elev: 15, axial: 0, flex: 90, pron: 0 } };
  },
});
let ANCHOR = null;
const R = K.armMod(m, {
  base: { pose: P0, contacts: [] }, spec, planted: [], minLine: 0.5,
  props: (poses) => {
    const W0 = L.fk(poses.k0), hx = W0.head_c1.p[0];
    const rk = BC.uprightX(r1(hx - X.ENV('AXD', 45)), 0, { toward: -1, hookY: 120 }); ANCHOR = rk.anchor(X.ENV('AY', 45), [3, 0]);
    return [rk.prop, BC.band('band', { joint: 'wrist_r', with: 'wrist_l' }, ANCHOR)];
  },
});
const { ex, rep, Wb, Wt, poses } = R;
let elbowMove = 0; for (const k of Object.keys(poses)) elbowMove = Math.max(elbowMove, V.len(V.sub(L.fk(poses[k]).elbow_r.p, Wb.elbow_r.p)));
if (elbowMove > 0.3) X.fail(m.exercise.id, `elbows move ${elbowMove.toFixed(2)}`);
const set = H.setKin(ex);
set('Elbow flexion', 'setup', `${K.d0(K.elbowAng(Wb))} (forearms pointing up)`); set('Elbow flexion', 'peak', `${K.d0(K.elbowAng(Wt))} (hands beside the hips)`);
set('Upper arm', 'setup', `On the floor beside the ribs (${r1(H.bottomOf(Wb, 'upperarm_r'))} cm up)`); set('Upper arm', 'peak', `Unchanged (elbow moves ${elbowMove.toFixed(2)} cm)`);
set('Band', 'setup', `Looped round the upright ${Math.round(Wb.head_c1.p[0] - ANCHOR[0])} cm beyond the head at ${ANCHOR[1]} cm; strands ${rep.strand[0]} cm`); set('Band', 'peak', `Strands ${rep.strand[1]} cm; at least ${r1(rep.line.d)} cm from the face and body`);
set('Tempo', 'setup', 'Pause 0.6 s with the elbows bent'); set('Tempo', 'peak', '1 s down, 0.5 s squeeze, 2 s back');
console.log(`Band Lying Reverse Grip Pressdown: wrote ${K.finish(ex, rep, { measure: 'hipFlexion' })}\n  err ${JSON.stringify(R.err)}\n  ${JSON.stringify(rep)}`);
