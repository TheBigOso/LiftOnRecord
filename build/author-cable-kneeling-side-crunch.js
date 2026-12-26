// Cable Kneeling Side Crunch.
// Tall kneeling on both knees on a mat, toes tucked (planted leg contacts; hips
// stay over the knees), side-on to a cable tower with the pulley high on the athlete's right. The right hand holds a
// D-handle beside the right temple (grip point fixed in the head frame), the left hand rests on the left hip. The trunk
// bends sideways to the left (spine lateral flexion, about 30 degrees in total, with a little flexion), lengthening the
// cable, then comes back up against it under control. Authored right (the player mirrors the clip and the tower).
const L = require('./lib');
const { V, Q, r1, clone } = L;
const H = require('./families/hips');
const EQ = require('./families/equip');
const C = require('./families/eq-cable');
const B = require('./families/b5-cablearms');
const S2 = require('./families/b4-shoulders2');
const G = require('./families/b6-10');
const meta = require('./meta/cable-kneeling-side-crunch.json');
const ID = 'cable-kneeling-side-crunch';
const AT = [8, 6, 13];                                    // grip point in the head frame: beside the right temple
const SPLIT = { spine_l5: 0.35, spine_t12: 0.35, spine_t6: 0.3 };
const LAT = [0, -32], FLEX = [2, 8];
const ANCHOR = [0, 205, 34];
const k = B.tallKneel({ thigh: 0, toePitch: 76 });
const contacts = k.contacts;
const base = S2.leftOnHip(k.pose);
let guess = null;
function key(f) {
  const p = clone(base), e = G.ease(f), lat = LAT[0] + (LAT[1] - LAT[0]) * e, fl = FLEX[0] + (FLEX[1] - FLEX[0]) * e;
  for (const j in SPLIT) p.ch[j] = { rot: 0, flex: r1(fl * SPLIT[j]), latFlex: r1(lat * SPLIT[j]) };
  p.ch.neck_c7 = { rot: 0, flex: 2 }; p.ch.head_c1 = { rot: 0, flex: 2 };
  p.ch.sc_r = { protract: 2, elevate: 4 };
  const W = L.fk(p, contacts), target = B.headPt(W, AT);
  const g = guess || { plane: 50, elev: 140, axial: -40, pron: 80, flex: 140 };
  const q = C.armR(p, contacts, { grip: target, wGrip: 4, palm: Q.rot(W.head_c1.q, [0, 0, -1]), wPalm: 1.2, guess: g, axialRef: g.axial, wAxial: 0.02, wDev: 0.05 });
  guess = C.guessOf(q); q.__e = q.__err.grip; delete q.__err;
  return q;
}
const FS = [0, 0.2, 0.4, 0.6, 0.8, 1], keys = [], err = [];
for (const f of FS) { const q = key(f); err.push(q.__e); delete q.__e; keys.push(q); }
const { poses, keyframes } = G.repKeys(meta, keys, FS);
const ex = H.module_(meta, contacts, poses, keyframes);
const Wk = L.fk(base, contacts);
ex.props = [{ id: 'mat', kind: 'mat', center: [r1((Wk.knee_r.p[0] + Wk.toe_r.p[0]) / 2), 0, 0], size: [70, 1, 60] }, EQ.cableTower(ANCHOR, { offset: [-10, 14] }),
  { id: 'handle', kind: 'cable', attachment: 'handle', anchor: ANCHOR, attach: { joint: 'wrist_r' } }];
const rep = C.scan(ex, { line: (W) => [EQ.attachPoint(W, {}), ANCHOR] });
C.gate(ID, rep, { minLine: 0.5, checkWidth: false });
C.limits(poses);
let hc = { d: 1e9 };
H.loopReport(ex, { probe: (W, pz, t) => { const h = B.handleClear(W, { ids: ['head', 'hair', 'jaw', 'ear_r', 'brow_r'], r: 3.5 }); if (h.d < hc.d) hc = { d: +h.d.toFixed(2), id: h.id, t: +t.toFixed(2) }; } });
if (hc.d < 0) { console.error(`FAIL ${ID}: handle into the head ${JSON.stringify(hc)}`); process.exitCode = 1; }
const peak = require('./families/b7-07').measureRange(ex);
const W0 = L.fk(keys[0], contacts), WN = L.fk(keys[keys.length - 1], contacts), set = G.setter(ex), d = G.d0;
const lat = (p) => p.ch.spine_l5.latFlex + p.ch.spine_t12.latFlex + p.ch.spine_t6.latFlex;
const tilt = (W) => { const v = V.sub(W.neck_c7.p, W.pelvis.p); return Math.atan2(-v[2], v[1]) * 180 / Math.PI; };
set('Side bend', 'setup', `Upright (spine lateral flexion ${d(lat(keys[0]))})`); set('Side bend', 'peak', `${d(-lat(keys[keys.length - 1]))} to the left (lumbar ${d(-keys[5].ch.spine_l5.latFlex)}, thoracic ${d(-(keys[5].ch.spine_t12.latFlex + keys[5].ch.spine_t6.latFlex))}); C7 ${d(tilt(WN))} off vertical`);
set('Hand', 'setup', `Handle beside the right temple at ${Math.round(EQ.gripPoint(W0, 'r').p[1])} cm`); set('Hand', 'peak', 'Unchanged on the head (moves with it)');
set('Hips', 'setup', `Over the knees (knee ${d(H.kneeOf(W0, 'r'))})`); set('Hips', 'peak', 'Unchanged (pelvis still)');
set('Cable', 'setup', `High pulley ${ANCHOR[1]} cm up, ${ANCHOR[2]} cm to the right`); set('Cable', 'peak', `Cable at least ${r1(rep.line.d)} cm clear of the body`);
set('Tempo', 'setup', 'Pause 0.5 s tall'); set('Tempo', 'peak', '1.2 s down, 0.4 s squeeze, 1.9 s up, 0.5 s pause');
console.log(`Cable Kneeling Side Crunch: wrote ${L.write(ex)}\n  grip err ${JSON.stringify(err)} peak ${peak}\n  ${JSON.stringify(rep)}\n  handle-head ${JSON.stringify(hc)}`);
