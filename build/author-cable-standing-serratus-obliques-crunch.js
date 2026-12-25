// Cable Standing Serratus (Obliques) crunch:
// standing tall, feet about hip width (planted leg contacts), knees soft, side-on to a cable tower with the pulley high on
// the athlete's right. The right hand holds a D-handle beside the right temple (grip point fixed in the head frame), the
// left hand rests on the left hip. The pelvis stays still while the trunk crunches down and across to the left (spine
// lateral flexion about 28 degrees with about 18 degrees of flexion: a diagonal crunch that pulls the ribs on the left
// side toward the left hip and drags the handle down and away from the pulley), then rises back against the cable under
// control. Authored right (the player mirrors the clip and the tower). Family build/families/b8-31.js; the head-frame
// handle solve of author-cable-kneeling-side-crunch.js on the b3-shoulders standing base.
const L = require('./lib');
const { V, Q, r1, clone } = L;
const H = require('./families/hips');
const EQ = require('./families/equip');
const C = require('./families/eq-cable');
const B = require('./families/b5-cablearms');
const F = require('./families/b3-shoulders');
const S2 = require('./families/b4-shoulders2');
const X6 = require('./families/b7-06');
const K = require('./families/b8-31');
const M = K.M;
const ID = 'cable-standing-serratus-obliques-crunch';
const meta = M.meta({
  id: ID, name: 'Cable Standing Serratus (Obliques) crunch', aliases: ['Standing cable oblique crunch', 'Standing high-cable diagonal crunch', 'Cable standing side crunch (handle at the head)'],
  ref: K.ref('', 'Cable Standing Serratus (Obliques) crunch'),
  bodyPart: 'Waist (obliques)', secondary: ['Waist (abdominals)', 'Chest (serratus anterior)'], difficulty: 'Intermediate',
  mechanics: 'Isolation (trunk side bend and flexion)', plane: 'Multiplanar', laterality: 'Unilateral', side: 'right',
  equipment: ['Cable machine (high pulley)', 'D-handle'],
  muscles: { target: ['obliques_l', 'core'], synergist: ['obliques_r', 'serratus_l'], stabilizer: ['glute_med*', 'lat_deltoid_r', 'forearm_flexors_r', 'spinal_extensors*'] },
  notes: { obliques_l: 'Prime movers: bend the trunk down and across to the left against the high cable.', core: 'Rectus abdominis adds the forward curl.', obliques_r: 'Help curl the trunk and control the return.', serratus_l: 'The serratus and the oblique slips interlock on the side of the rib cage, which is why this is called a serratus crunch.', glute_med: 'Keep the pelvis level and still.', lat_deltoid_r: 'Holds the handle at the head.', forearm_flexors_r: 'Grip the handle.', spinal_extensors: 'Control the return to tall standing.' },
  breathing: ['Breathe out as you crunch down and across, breathe in as you rise.', 'About 1.2 s down, short squeeze, about 1.9 s up'],
  rx: ['2-3', '10-15 per side', '1.2-0.4-1.9-0.5 (down-squeeze-up-pause, seconds)', '2 times a week', 'Add reps, then one plate on the stack'],
  sources: ['escamilla2006', 'konrad2001'],
  phases: M.PULL([
    'Stand side-on to the high pulley (on your right), feet hip width, knees soft; hold the handle beside the right temple, left hand on the hip.',
    'Breathe out and crunch down and across to the left, ribs toward the left hip; the hips stay still.',
    'Squeeze the side of the waist at the bottom.',
    'Breathe in and rise back to tall standing under control.',
    'Pause tall with the cable taut, then crunch again.',
  ], { t: [0.5, 1.2, 0.4, 1.9, 0.5], labels: ['Stand tall', 'Crunch across', 'Squeeze', 'Rise', 'Pause'], effort: [0.25, 0.9, 1, 0.6, 0.25] }),
  mistakes: [['Pulling with the arm', 'Keep the hand fixed beside the head; the trunk does the work.'], ['Shifting the hips sideways', 'Keep the pelvis still and level over the feet.'], ['Bending the knees to get lower', 'Keep the knees soft and still.'], ['Rushing back up', 'Rise slowly against the cable.']],
  kin: [['Side bend', 'Lateral flexion of the trunk, about 25-35 degrees in total (clinical opinion); side-bending exercises load the obliques (Konrad 2001)', ['konrad2001']], ['Trunk flexion', 'A small forward curl added to the side bend (clinical opinion)'], ['Hand', 'Fixed beside the head (clinical opinion)'], ['Hips', 'Still over the feet (clinical opinion)'], ['Cable', 'High pulley on the working side (clinical opinion)'], ['Tempo', 'About 1 s down, 2 s up (clinical opinion)']],
  safety: { cautions: ['Stop if you feel sharp, radiating or nerve-type pain.', 'Low-back pain with side bending or flexion: reduce the range or choose a Pallof press.'], modify: ['Smaller range.'], regressions: ['Lighter stack.', 'Kneeling cable side crunch.'], progressions: ['Slower 3 s return.', 'Pause 1 s at the bottom.'] },
  camera: 'front', planted: ['leg_r', 'leg_l'], measure: 'trunkFlexion',
});
const AT = [8, 6, 13], SPLIT = { spine_l5: 0.35, spine_t12: 0.35, spine_t6: 0.3 }, LAT = -28, FLEX = 18, ROT = 6;
const st = F.standing({ stance: 12, knee: 6 }), contacts = st.contacts;
const base = S2.leftOnHip(st.pose);
let guess = null; const err = [];
function key(f) {
  const p = clone(base), e = X6.ease(f);
  for (const j in SPLIT) p.ch[j] = { rot: r1(ROT * e * SPLIT[j]), flex: r1(FLEX * e * SPLIT[j]), latFlex: r1(LAT * e * SPLIT[j]) };
  p.ch.neck_c7 = { rot: 0, flex: r1(2 + 6 * e) }; p.ch.head_c1 = { rot: 0, flex: 2 };
  p.ch.sc_r = { protract: 2, elevate: 4 };
  const W = L.fk(p, contacts), target = B.headPt(W, AT);
  const g = guess || { plane: 50, elev: 140, axial: -40, pron: 80, flex: 140 };
  const q = C.armR(p, contacts, { grip: target, wGrip: 4, palm: Q.rot(W.head_c1.q, [0, 0, -1]), wPalm: 1.2, guess: g, axialRef: g.axial, wAxial: 0.02, wDev: 0.05 });
  guess = C.guessOf(q); err.push(+q.__err.grip.toFixed(2));
  return C.strip(q);
}
const keys = [0, 0.2, 0.4, 0.6, 0.8, 1].map(key);
const W0 = L.fk(keys[0], contacts), WN = L.fk(keys[keys.length - 1], contacts), g0 = EQ.gripPoint(W0, 'r').p;
const ANCHOR = [r1(g0[0]), 215, r1(g0[2] + 30)];
const ex = X6.assemble(meta, contacts, keys, [EQ.cableTower(ANCHOR, { offset: [-10, 14], height: 225 }), M.handle(ANCHOR)], { linear: true });
let hc = { d: 1e9 };
const { rep, fail } = M.check(ID, ex, { lines: [{ anchor: ANCHOR, side: 'r' }], minLine: 0.5, measure: 'trunkFlexion', probe: (W, pz, t) => { const h = B.handleClear(W, { ids: ['head', 'hair', 'jaw', 'ear_r', 'brow_r'], r: 3.5 }); if (h.d < hc.d) hc = { d: +h.d.toFixed(2), id: h.id, t: +t.toFixed(2) }; } });
if (hc.d < 0) fail(`handle into the head ${JSON.stringify(hc)}`);
if (Math.max(...err) > 0.8) fail(`hand off the head point ${Math.max(...err)}`);
const set = H.setKin(ex), d = K.d, sum = (p, c) => p.ch.spine_l5[c] + p.ch.spine_t12[c] + p.ch.spine_t6[c], pk = keys[keys.length - 1];
set('Side bend', 'setup', 'Upright'); set('Side bend', 'peak', `${d(-sum(pk, 'latFlex'))} to the left (spine channels)`);
set('Trunk flexion', 'setup', 'Upright'); set('Trunk flexion', 'peak', `${d(sum(pk, 'flex'))} forward curl`);
set('Hand', 'setup', `Handle beside the right temple at ${Math.round(g0[1])} cm`); set('Hand', 'peak', 'Unchanged on the head (moves with it)');
set('Hips', 'setup', `Over the feet (knees ${d(H.kneeOf(W0, 'r'))})`); set('Hips', 'peak', 'Unchanged (pelvis still)');
set('Cable', 'setup', `High pulley ${ANCHOR[1]} cm up, ${Math.round(ANCHOR[2] - g0[2])} cm to the right of the hand`); set('Cable', 'peak', `Clear of the body by at least ${rep.line.d} cm`);
set('Tempo', 'setup', 'Pause 0.5 s tall'); set('Tempo', 'peak', '1.2 s down, 0.4 s squeeze, 1.9 s up');
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  err ${err} anchor ${ANCHOR}\n  ${JSON.stringify(rep)}\n  handle ${JSON.stringify(hc)}`);
