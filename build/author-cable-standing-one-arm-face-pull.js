// Cable Standing One Arm Face Pull: standing tall facing a
// cable pulley set a little above eye level, feet hip width (planted leg contacts), knees soft, left hand on the hip. The
// right hand holds a D-handle with a neutral grip (palm in). From the arm long toward the pulley, the elbow travels out
// and back at about shoulder height while the shoulder blade draws back, and the hand finishes beside the right side of
// the face with the forearm turned up (upper arm out to the side, shoulder turned out). Slow return. Unlike the
// standing single delt row (hand to the chest, elbow out) the hand ends at the face with the shoulder rotated out.
// authoredSide 'right' (the player mirrors it). Family build/families/b8-33.js.
const P = require('./families/b8-33');
const { K, L, V, r1 } = P;

const ID = 'cable-standing-one-arm-face-pull';
const meta = P.meta({
  id: ID, name: 'Cable Standing One Arm Face Pull', url: '',
  aliases: ['Single-arm cable face pull', 'One-arm face pull (D-handle)', 'Unilateral standing face pull'],
  bodyPart: 'Shoulders (rear deltoid, rotator cuff)', secondary: ['Upper back'], equipment: ['Cable machine (pulley at face height)', 'D-handle'],
  mechanics: 'Compound (pull)', plane: 'Transverse', uni: true,
  muscles: { target: ['post_deltoid_r', 'infraspinatus_r'], synergist: ['rhomboids_midtrap_r', 'lat_deltoid_r', 'upper_traps_r', 'biceps_r'], stabilizer: ['core', 'obliques*', 'forearm_flexors_r'] },
  notes: { post_deltoid_r: 'Prime mover: draws the upper arm back at shoulder height.', infraspinatus_r: 'Turns the shoulder out at the finish.', rhomboids_midtrap_r: 'Draw the shoulder blade back.', lat_deltoid_r: 'Holds the elbow up at shoulder height.', upper_traps_r: 'Steady the shoulder blade; should not shrug hard.', biceps_r: 'Bends the elbow.', core: 'Holds the trunk still.', obliques: 'Stop the trunk turning toward the pulley side.', forearm_flexors_r: 'Grip the handle.' },
  phases: [
    ['setup', 'Arm long toward the pulley', 0.5, 'Stand tall facing a pulley set a little above eye level, feet hip width, left hand on the hip. Hold the handle in the right hand, palm in, arm long toward the pulley.'],
    ['pull', 'Pull to the face', 1.3, 'Breathe out; draw the shoulder blade back and pull the elbow out and back at shoulder height.'],
    ['hold', 'Hand beside the face', 0.5, 'Hand beside the face, forearm turned up, elbow out to the side; squeeze the back of the shoulder.'],
    ['return', 'Reach back', 2.0, 'Breathe in and let the arm reach back toward the pulley under control.'],
    ['reset', 'Arm long', 0.5, 'Short pause with the arm long, then pull again; switch arms after the set.'],
  ],
  mistakes: [['Pulling the elbow down to the ribs', 'Keep the elbow up at shoulder height.'], ['Turning the trunk away from the pulley', 'Keep the chest square; left hand on the hip.'], ['Shrugging', 'Keep the shoulder down away from the ear.'], ['Letting the arm snap forward', 'Return in about 2 s.']],
  kin: [['Shoulder horizontal abduction', 'From the arm reaching forward to the elbow out to the side, about in line with the shoulders (clinical opinion); posterior deltoid activity depends on arm position (Schoenfeld 2013)', ['schoenfeld2013']], ['Shoulder external rotation', 'Forearm turns from forward to about vertical at the finish (clinical opinion)'], ['Elbow flexion', 'From nearly straight to about 90-110 degrees (clinical opinion)'], ['Cable', 'Pulley a little above eye level, straight ahead (clinical opinion)'], ['Tempo', 'Controlled, slower back (clinical opinion)']],
  sources: ['schoenfeld2013', 'campos2020'],
  safety: { cautions: ['Shoulder pain at the finish: stop short of full rotation.'], modify: ['Staggered stance for balance.'], regressions: ['Lighter stack.', 'Two-hand rope face pull.'], progressions: ['Pause 2 s at the face.', 'Slower return (3 s).'] },
  measure: ['kneeFlexion', 0, 40], cameraOver: { threeQuarter: { yaw: 40, pitch: 14, label: '3/4' } },
});

const st = P.standHip();
const base = L.clone(st.pose), contacts = st.contacts;
const trunkAt = (f, k) => { const p = L.clone(base); p.ch.sc_r = { protract: r1(10 - 18 * k), elevate: r1(4 + 4 * k) }; return p; };
const W0 = L.fk(trunkAt(0, 0), contacts), S = W0.shoulder_r.p, W1 = L.fk(trunkAt(1, 1), contacts), S1 = W1.shoulder_r.p;
const ANCHOR = [r1(S[0] + 125), r1(S[1] + 20), r1(S[2] - 2)];
const G0 = V.add(S, V.scale(V.norm(V.sub(ANCHOR, S)), L.reach(10) + 7));
const G1 = V.add(S1, [3, 18, 1]), E1 = V.add(S1, [-6, 2, 23.5]);
const { keys, err } = P.keys({
  base, contacts, trunkAt, guess: { plane: 85, elev: 95, axial: 0, pron: 90, flex: 10 },
  gripAt: (f, k) => { const g = K.lerp(G0, G1, k); g[2] += 10 * Math.sin(Math.PI * k); return g; },
  elbowAt: (f, k, W) => (k > 0.45 ? V.add(W.shoulder_r.p, V.sub(E1, S1)) : null), wElbowAt: (k) => 0.4 * k,
  palmAt: () => [0, 0, -1], wPalm: 1.2,
});
const ex = K.assemble(meta, contacts, keys, [K.tower(ANCHOR, [12, 0]), K.handle(ANCHOR)], { linear: true });
P.autoMeasure(ex);
const rep = K.check(ID, ex, { minLine: 1, items: [K.handleClear('r')] });
const Wb = L.fk(keys[0], contacts), Wt = L.fk(keys[keys.length - 1], contacts);
const hab = (W) => { const u = V.sub(W.elbow_r.p, W.shoulder_r.p); return Math.atan2(u[2], u[0]) / L.R.DEG; };
P.finish(ID, meta.exercise.name, ex, rep, {
  'Shoulder horizontal abduction': [`Upper arm ${K.deg(hab(Wb))} from straight ahead`, `${K.deg(hab(Wt))} from straight ahead, elbow ${r1(Wt.elbow_r.p[1] - Wt.shoulder_r.p[1])} cm from shoulder height`],
  'Shoulder external rotation': ['Forearm pointing at the pulley', `Hand ${r1(Wt.wrist_r.p[1] - Wt.elbow_r.p[1])} cm above the elbow`],
  'Elbow flexion': [K.deg(K.elbowAng(Wb)), K.deg(K.elbowAng(Wt))], Cable: [`Pulley ${ANCHOR[1]} cm high, ${r1(ANCHOR[0] - S[0])} cm in front`, `Clear of the body by at least ${rep.lines.handle_r.d} cm`], Tempo: K.tempoText(meta),
}, err);
