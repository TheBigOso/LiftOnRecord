// Cable Side Bend Crunch (bosu ball): standing with both feet
// on the dome of a bosu ball (dome up; planted leg contacts, soles resting on the rubber), side-on to a low pulley on the
// right. The right hand holds a D-handle at the side with the arm long; the left fingertips rest behind the head, elbow
// out. From a side bend toward the pulley (the handle low, the left side of the waist stretched), the trunk crunches
// sideways up and over to the left, past upright, then lowers back toward the pulley under control. The unstable dome
// adds balance work for the hips and ankles. Listed under shoulders in the catalogue; the movement is a trunk side bend.
// authoredSide 'right' (cable on the right; the player mirrors it). Family build/families/b8-33.js.
const P = require('./families/b8-33');
const { K, L, V, r1, clone } = P;
const B3 = require('./families/b3-legs');
const CB = require('./families/core-b');

const ID = 'cable-side-bend-crunch-bosu-ball';
const meta = P.meta({
  id: ID, name: 'Cable Side Bend Crunch (bosu ball)', url: '',
  aliases: ['Bosu cable side bend', 'Standing cable oblique crunch on a bosu', 'Low-pulley side bend on a balance dome'],
  bodyPart: 'Waist (obliques)', secondary: ['Shoulders (stabilising the loaded arm)', 'Hips and ankles (balance)'], equipment: ['Cable machine (low pulley)', 'D-handle', 'Bosu ball (dome up)'],
  mechanics: 'Isolation (trunk side bend)', plane: 'Frontal', uni: true,
  muscles: { target: ['obliques_l'], synergist: ['core', 'spinal_extensors_l', 'obliques_r'], stabilizer: ['upper_traps_r', 'forearm_flexors_r', 'glute_med*', 'calves*', 'lat_deltoid_r'], lengthened: ['obliques_l'] },
  notes: { obliques_l: 'Prime mover: bends the trunk away from the cable (the far side does the lifting).', core: 'Quadratus lumborum and the deep trunk muscles share the side bend.', spinal_extensors_l: 'Help bend sideways and keep the trunk from folding forward.', obliques_r: 'Control the lowering toward the cable.', upper_traps_r: 'Hold the loaded shoulder from being pulled down.', forearm_flexors_r: 'Grip the handle.', glute_med: 'Keep the pelvis level on the dome.', calves: 'Balance on the unstable dome.', lat_deltoid_r: 'Keeps the loaded arm close to the side.' },
  phases: [
    ['setup', 'Bent toward the pulley', 0.5, 'Stand with both feet on the bosu dome, side-on to a low pulley on your right. Hold the handle in the right hand, arm long; left fingertips behind the head. Let the trunk bend toward the pulley.'],
    ['crunch', 'Side crunch away', 1.5, 'Breathe out and crunch sideways up and over to the left, a little past upright.'],
    ['hold', 'Squeeze the left side', 0.4, 'Squeeze the left side of the waist; hips stay over the dome.'],
    ['return', 'Lower toward the pulley', 2.0, 'Breathe in and bend slowly back toward the pulley.'],
    ['reset', 'Stretch', 0.5, 'Short pause in the stretch, then repeat; switch sides after the set.'],
  ],
  mistakes: [['Leaning forward or twisting', 'Bend straight sideways, chest facing forward.'], ['Shifting the hips instead of bending the trunk', 'Keep the hips over the middle of the dome.'], ['Pulling with the arm', 'Keep the arm long; the waist does the work.'], ['Rushing on the dome', 'Move slowly enough to keep balance.']],
  kin: [['Lateral flexion', 'From about 25-30 degrees toward the cable to about 10-15 degrees past upright (clinical opinion); side-lying and side-bend work loads the obliques and quadratus lumborum (McGill 1998)', ['mcgill1998']], ['Arm', 'Long at the side, holding the handle (clinical opinion)'], ['Stance', 'Both feet on the bosu dome; unstable surfaces raise trunk and leg muscle demand (Escamilla 2016 reviews side-position exercises)', ['escamilla2016']], ['Cable', 'Low pulley out to the right (clinical opinion)'], ['Tempo', 'Controlled, slower down (clinical opinion)']],
  sources: ['mcgill1998', 'escamilla2016'],
  safety: { cautions: ['Set the bosu on a non-slip floor clear of the cable tower; step off if it tips.', 'Low back pain: shorten the range.'], modify: ['Do it on the floor first.'], regressions: ['Lighter stack.', 'Cable standing side bend on the floor.'], progressions: ['Pause at the top.', 'Slower lowering (3 s).'] },
  measure: ['kneeFlexion', 0, 40], cameraOver: { threeQuarter: { yaw: 70, pitch: 10, label: '3/4' }, front: { yaw: 90, pitch: 10, label: 'Front' } }, camera: 'front',
});

const bs = P.bosuStand({ stance: 10, knee: 8 }), contacts = bs.contacts;
const SPLIT = { spine_l5: 0.38, spine_t12: 0.36, spine_t6: 0.26 };
let LREF = { shoulder: { plane: -5, elev: 126, axial: -125 }, elbow: { flex: 136 }, wrist: { pron: 35, flex: 16, dev: -20 }, sc: { protract: -2, elevate: 2 } };
const LAT0 = 28, LAT1 = -12;
function key(f) {
  const lat = LAT0 + (LAT1 - LAT0) * K.ease(f), p0 = clone(bs.pose);
  p0.root.pos[2] = r1(p0.root.pos[2] - lat * 0.07);
  for (const j in SPLIT) p0.ch[j] = { rot: 0, flex: 0, latFlex: r1(lat * SPLIT[j]) };
  p0.ch.neck_c7 = { rot: 0, flex: 0, latFlex: r1(-lat * 0.15) }; p0.ch.head_c1 = { rot: 0, flex: 0 };
  const p = P.F.plantLegs(p0, contacts);
  const cr = CB.cradle(p, { side: 'l', elbowAnt: -4, elbowOut: 18, guess: LREF, ref: LREF }); delete cr.__cost; LREF = CB.armOf(cr, 'l');
  const hang = B3.armsHang(p, { out: 8, fwd: 1, elbow: 6, elevate: -2 }); delete hang.__armCost;
  for (const j of ['shoulder', 'elbow', 'wrist', 'sc']) hang.ch[`${j}_l`] = clone(cr.ch[`${j}_l`]);
  return hang;
}
const keys = Array.from({ length: 9 }, (_, i) => key(i / 8));
const W0 = L.fk(keys[0], contacts);
const ANCHOR = [r1(W0.shoulder_r.p[0] + 4), 10, 85];
const ex = K.assemble(meta, contacts, keys, [bs.bosu.prop, K.tower(ANCHOR, [0, 12]), K.handle(ANCHOR)], { linear: true });
P.autoMeasure(ex);
let sole = [1e9, -1e9];
const rep = K.check(ID, ex, { minLine: 1, items: [K.handleClear('r')], probe: (W) => { const g = P.soleGap(W, bs.bosu); sole = [Math.min(sole[0], g[0]), Math.max(sole[1], g[1])]; } });
if (sole[0] < -3) { console.error(`FAIL ${ID}: feet sink into the dome ${sole}`); process.exitCode = 1; }
const latOf = (W) => { const d = V.sub(W.neck_c7.p, W.pelvis.p); return Math.atan2(d[2], d[1]) / L.R.DEG; };
const Wb = L.fk(keys[0], contacts), Wt = L.fk(keys[keys.length - 1], contacts);
P.finish(ID, meta.exercise.name, ex, rep, {
  'Lateral flexion': [`${K.deg(latOf(Wb))} toward the pulley (pelvis to C7)`, `${K.deg(-latOf(Wt))} past upright, away from the pulley`], Arm: ['Long at the side', 'Unchanged'],
  Stance: [`Both feet on the bosu dome (raised ${bs.lift} cm; sole gap ${sole[0]} to ${sole[1]} cm)`, 'Unchanged'], Cable: [`Low pulley ${ANCHOR[2]} cm out to the right`, `Clear of the body by at least ${rep.lines.handle_r.d} cm`], Tempo: K.tempoText(meta),
}, { lift: bs.lift, sole });
