// Cable Lying Incline Single Leg Kickback: lying face down
// on an adjustable bench set at about 45 degrees (chest on the pad, straddling the seat, the left foot planted on its ball
// behind: planted leg contact; b3/gear-g3-bars proneIncline base), the pulley low behind the feet with an ankle strap on
// the right ankle. From the right knee bent about 85 degrees under the hip, foot hovering, the right leg drives back and
// up: the hip extends to slightly past the line of the trunk while the knee straightens, then it returns under control.
// The pad holds the trunk still, so the work stays at the hip. Authored right (the player mirrors it). Family
// build/families/b8-08.js on b7-06.js.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const EQ = require('./families/equip');
const GA = require('./families/gear-attach');
const GB = require('./families/gear-g3-bars');
const K = require('./families/b7-06');
const P = require('./families/b8-08');

const ID = 'cable-lying-incline-single-leg-kickback';
const meta = P.meta({
  id: ID, aliases: ['Chest-supported cable glute kickback', 'Incline bench cable kickback', 'Prone incline ankle-strap kickback'],
  bodyPart: 'Hips', secondary: ['Hamstrings', 'Lower back (isometric)'], equipment: ['Cable machine (low pulley)', 'Ankle strap', 'Adjustable bench (about 45 degrees)'],
  mechanics: 'Isolation (hip extension)', plane: 'Sagittal', uni: true,
  muscles: { target: ['glute_max_r'], synergist: ['hamstrings_r'], stabilizer: ['spinal_extensors*', 'core', 'glute_med*', 'quads_l', 'forearm_flexors*'] },
  notes: { glute_max: 'Main mover: extends the hip to drive the leg back and up against the cable; hip-extension exercises load the gluteus maximus strongly (Contreras 2015).', hamstrings: 'Assist hip extension.', spinal_extensors: 'Hold the low back still; do not arch to lift the leg higher.', core: 'Keeps the trunk on the pad.', glute_med: 'Keeps the pelvis level.', quads_l: 'Hold the standing leg.', forearm_flexors: 'Grip the bench for balance.' },
  breathing: ['Breathe out as the leg drives back, breathe in as it returns.', 'About 1.2 s back, short squeeze, about 2 s in'],
  rx: ['2-3 per leg', '12-15', '1.2-0.5-2-0.5 (drive-squeeze-return-pause, seconds)', '1-2 times a week', 'Add reps, then load in small steps'],
  phases: [
    ['setup', 'Knee under the hip', 0.6, 'Lie face down on a bench set at about 45 degrees, chest on the pad, left foot on the floor behind. Right ankle strapped to a low pulley behind, right knee bent under the hip.'],
    ['drive', 'Kick back', 1.2, 'Breathe out and drive the right leg back and up, straightening the knee, until the leg is just past the line of the body.'],
    ['squeeze', 'Squeeze', 0.5, 'Squeeze the glute at the top without arching the low back.'],
    ['return', 'Return', 2.0, 'Bring the knee back under the hip under control.'],
    ['reset', 'Pause', 0.5, 'Short pause with the cable taut, then kick again; switch legs after the set.'],
  ],
  mistakes: [['Arching the low back to lift the leg higher', 'Stop when the leg reaches the line of the body; brace the abdominals.'], ['Swinging the leg', 'Drive back slowly and pause at the top.'], ['Turning the hip out', 'Keep the knee and toes pointing down.']],
  kin: [['Hip flexion', 'From about 40 degrees (knee under the hip) to about 10 degrees of extension (clinical opinion); hip extension loads the gluteus maximus (Contreras 2015)', ['contreras2015']], ['Knee flexion', 'From about 85 degrees to nearly straight (clinical opinion)'], ['Trunk', 'Chest on the pad, still (clinical opinion)'], ['Cable line', 'Low pulley behind the feet'], ['Tempo', 'About 1.2 s back and 2 s in (clinical opinion)']],
  sources: ['contreras2015', 'lehecka2017'],
  safety: { cautions: ['Low-back discomfort: shorten the range at the top.', 'Set the bench securely; check the pin before lying on it.'], modify: ['Bent-knee kickback (knee stays at 90 degrees).'], regressions: ['Lighter stack.', 'Quadruped cable kickback.'], progressions: ['Pause 2 s at the top.', 'Slower 3 s return.'] },
  measure: ['hipFlexion', 30, 50], planted: ['leg_l'], camera: 'side', cameraOver: { side: { yaw: -15, pitch: 10, label: 'Side' } },
});

const pr = GB.proneIncline({});
const contacts = pr.contacts.filter((c) => c.id === 'leg_l');
const base = clone(pr.body); delete base.ik.leg_r;
const A = { hip: { flex: 40, abd: 24, rot: 15 }, knee: 85, dorsi: 5 }, B = { hip: { flex: -10, abd: 12, rot: 0 }, knee: 8, dorsi: 0 };
const poseAt = (f) => {
  const q = clone(base), k = f;
  q.ch.hip_r = { flex: r1(A.hip.flex + (B.hip.flex - A.hip.flex) * k), abd: r1(A.hip.abd + (B.hip.abd - A.hip.abd) * k), rot: r1(A.hip.rot + (B.hip.rot - A.hip.rot) * k) };
  q.ch.knee_r = { flex: r1(A.knee + (B.knee - A.knee) * Math.min(1, k * 1.1)) }; q.ch.ankle_r = { dorsi: r1(A.dorsi + (B.dorsi - A.dorsi) * k) };
  return q;
};
const keys = K.seq(poseAt, 8);
const W0 = L.fk(keys[0], contacts), W1 = L.fk(keys[8], contacts);
const pulley = [r1(Math.min(W0.ankle_r.p[0], W1.ankle_r.p[0]) - 80), 12, r1(W1.ankle_r.p[2])];
const strap = GA.ankleStrap(pulley, { side: 'r', ring: [1, 0, 0], id: 'strap', schemaAttachment: 'ankle_strap' });
// moving leg clear of the bench boxes (seat, back pad, base): knee, ankle and toe points with limb radii
const legBench = (W) => { let best = { d: 1e9 }; for (const [j, rad] of [['knee_r', 6], ['ankle_r', 4], ['toe_r', 3]]) { for (let t = 0; t <= 1; t += 0.25) { const a = W.hip_r.p, pt = j === 'knee_r' ? V.add(a, V.scale(V.sub(W.knee_r.p, a), t)) : j === 'ankle_r' ? V.add(W.knee_r.p, V.scale(V.sub(W.ankle_r.p, W.knee_r.p), t)) : W.toe_r.p; for (const bx of pr.boxes) { const d = GB.obbDist(pt, bx) - rad; if (d < best.d) best = { d, id: `${j}-${bx.id}` }; } } } return best; };
const ex = K.assemble(meta, contacts, keys, [pr.bench.prop, EQ.cableTower(pulley, { offset: [-12, 0], id: 'tower' }), strap]);
const rep = K.check(ID, ex, { minLine: 0.5, planted: ['leg_l'], items: [legBench] });
K.fill(ex, {
  'Hip flexion': [P.deg(keys[0].ch.hip_r.flex), `${P.deg(-keys[8].ch.hip_r.flex)} of extension`], 'Knee flexion': [P.deg(H.kneeOf(W0, 'r')), P.deg(H.kneeOf(W1, 'r'))], Trunk: ['Chest on the 45 degree pad', 'Unchanged'],
  'Cable line': [`Pulley ${pulley[1]} cm high, behind the feet`, `Clear of the body by at least ${rep.lines.strap.d} cm`], Tempo: K.tempoText(meta),
});
console.log(K.summary('Cable Lying Incline Single Leg Kickback', ex, rep), '\n  ankle0', W0.ankle_r.p.map(r1), 'ankle1', W1.ankle_r.p.map(r1));
