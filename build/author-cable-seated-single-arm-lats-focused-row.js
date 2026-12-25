// Cable Seated Single Arm Lats Focused Row: seated on a box
// facing a low pulley, feet braced on a foot plate (planted leg contacts), left hand on the hip. The right hand holds a
// D-handle with a neutral grip (palm in). From a reach toward the pulley with the trunk inclined forward about 15
// degrees and the shoulder blade drawn forward, the elbow sweeps down and back close to the side in an arc toward the
// hip (the lat line) while the trunk comes upright, finishing with the hand beside the hip and the elbow behind the
// trunk; then the arm reaches forward again under control. authoredSide 'right'. Family build/families/b8-33.js.
const P = require('./families/b8-33');
const { K, L, V, B, r1 } = P;

const ID = 'cable-seated-single-arm-lats-focused-row';
const meta = P.meta({
  id: ID, name: 'Cable Seated Single Arm Lats Focused Row', url: '',
  aliases: ['Seated one-arm cable row to the hip', 'Single-arm lat row (seated cable)', 'Unilateral seated cable row, elbow tucked'],
  bodyPart: 'Back (lats)', secondary: ['Upper arms (biceps)', 'Shoulders (rear)'], equipment: ['Cable machine (low pulley)', 'D-handle', 'Box seat and foot plate'],
  mechanics: 'Compound (pull)', plane: 'Sagittal', uni: true,
  muscles: { target: ['lats_r'], synergist: ['rhomboids_midtrap_r', 'post_deltoid_r', 'biceps_r', 'forearm_flexors_r'], stabilizer: ['core', 'obliques*', 'spinal_extensors*', 'upper_traps_r'], lengthened: ['lats_r'] },
  notes: { lats_r: 'Prime mover: sweeps the upper arm down and back to the side.', rhomboids_midtrap_r: 'Draw the shoulder blade back.', post_deltoid_r: 'Helps take the arm back.', biceps_r: 'Bends the elbow.', forearm_flexors_r: 'Grip the handle.', core: 'Controls the small trunk lean.', obliques: 'Stop the trunk twisting toward the working arm.', spinal_extensors: 'Keep the back long.', upper_traps_r: 'Should stay quiet: no shrug.' },
  phases: [
    ['setup', 'Reach toward the pulley', 0.5, 'Sit facing a low pulley, feet on the foot plate, left hand on the hip. Hold the handle in the right hand, palm in, arm long, trunk inclined a little forward.'],
    ['pull', 'Row to the hip', 1.3, 'Breathe out; sit tall and sweep the elbow down and back close to the side toward the hip.'],
    ['hold', 'Hand at the hip', 0.4, 'Hand beside the hip, elbow behind the body; squeeze under the armpit.'],
    ['return', 'Reach forward', 2.0, 'Breathe in and let the arm reach forward, the shoulder blade drawing forward.'],
    ['reset', 'Stretch', 0.5, 'Short pause in the stretch, then row again; switch arms after the set.'],
  ],
  mistakes: [['Pulling the hand to the chest with the elbow high', 'Aim the hand at the hip and keep the elbow close to the side.'], ['Rocking far back', 'Only a small lean: forward at the reach, upright at the finish.'], ['Twisting toward the working arm', 'Keep the chest square to the pulley.'], ['Shrugging', 'Keep the shoulder down.']],
  kin: [['Elbow path', 'Elbow sweeps down and back close to the side to behind the trunk (clinical opinion; rows load the lats and trunk, Fenwick 2009)', ['fenwick2009']], ['Elbow flexion', 'From nearly straight to about 70-90 degrees (clinical opinion)'], ['Trunk lean', 'From about 15 degrees forward to upright (clinical opinion)'], ['Grip', 'Neutral D-handle, palm in (clinical opinion; Lusk 2010)', ['lusk2010']], ['Cable', 'Low pulley in front just above the foot plate (clinical opinion)'], ['Tempo', 'Controlled, slower back (clinical opinion)']],
  sources: ['fenwick2009', 'lusk2010', 'lehman2004'],
  safety: { cautions: ['Keep the back long when reaching; do not round to chase range.'], modify: ['Shorter reach.'], regressions: ['Lighter stack.', 'Two-hand seated cable row.'], progressions: ['Pause at the hip.', 'Slower return (3 s).'] },
  measure: ['trunkFlexion', 0, 40], cameraOver: { threeQuarter: { yaw: 15, pitch: 14, label: '3/4' } },
});

const b = P.seatBox({ feet: 'plate', toeUp: 90, dorsi: 28, knee: 25, stance: 15 });
const contacts = b.contacts;
const trunkAt = (f, k) => { const p = P.S2.leftOnHip(B.leanTo(b, 12 * (1 - k))); p.ch.sc_r = { protract: r1(12 - 22 * k), elevate: r1(-2 * k) }; p.ch.neck_c7 = { rot: 0, flex: r1(6 * (1 - k)) }; return p; };
const W0 = L.fk(trunkAt(0, 0), contacts), S0 = W0.shoulder_r.p, W1 = L.fk(trunkAt(1, 1), contacts), S1 = W1.shoulder_r.p;
const ANCHOR = [r1(b.plate.center[0] + 14), r1(b.plate.size[1] + 8), r1(S0[2])];
const G0 = V.add(S0, V.scale(V.norm(V.sub(ANCHOR, S0)), L.reach(10) + 7));
const fr = P.trunkFrame(W1), G1 = P.at(S1, fr, -36, 4, 7), E1 = V.add(S1, V.scale(V.norm(V.add(V.scale(fr.up, -0.75), V.add(V.scale(fr.fw, -0.62), [0, 0, 0.12]))), L.UA));
const { keys, err } = P.keys({
  base: W0, contacts, trunkAt, guess: { plane: 85, elev: 70, axial: 0, pron: 90, flex: 10 },
  gripAt: (f, k) => { const g = K.lerp(G0, G1, k); g[1] += 7 * Math.sin(Math.PI * k); g[2] += 6 * Math.sin(Math.PI * k); return g; },
  elbowAt: (f, k, W) => (k > 0.55 ? V.add(W.shoulder_r.p, V.sub(E1, S1)) : null), wElbowAt: (k) => 0.4 * k,
  palmAt: () => [0, 0, -1], wPalm: 1.2,
});
const ex = K.assemble(meta, contacts, keys, [b.seat, b.plate, K.tower(ANCHOR, [16, 0]), K.handle(ANCHOR)], { linear: true });
P.autoMeasure(ex);
let seatLow = 1e9;
const rep = K.check(ID, ex, { minLine: 1, items: [K.handleClear('r')], probe: (W) => { seatLow = Math.min(seatLow, B.thighOnSeat(W, b.seat)); } });
if (seatLow < -1.5) { console.error(`FAIL ${ID}: thighs into the seat ${seatLow}`); process.exitCode = 1; }
const Wb = L.fk(keys[0], contacts), Wt = L.fk(keys[keys.length - 1], contacts);
P.finish(ID, meta.exercise.name, ex, rep, {
  'Elbow path': ['Arm reaching toward the pulley', `Elbow ${r1(Wt.shoulder_r.p[0] - Wt.elbow_r.p[0])} cm behind the shoulder, hand beside the hip`],
  'Elbow flexion': [K.deg(K.elbowAng(Wb)), K.deg(K.elbowAng(Wt))], 'Trunk lean': [K.leanText(Wb), K.leanText(Wt)], Grip: ['Neutral D-handle, palm in', 'Unchanged'],
  Cable: [`Low pulley ${ANCHOR[1]} cm high, just above the foot plate`, `Clear of the body by at least ${rep.lines.handle_r.d} cm`], Tempo: K.tempoText(meta),
}, Object.fromEntries(Object.entries(err).map(([k, e]) => [k, e.grip])));
