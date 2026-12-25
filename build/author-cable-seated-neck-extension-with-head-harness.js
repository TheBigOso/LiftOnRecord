// Cable Seated Neck Extension (with head harness):
// seated on the end of a flat bench facing a low pulley, feet flat (planted leg contacts), trunk leaning about 20 degrees
// forward with both hands resting on the thighs. A head harness (drawn as the gear-pack strap cuff sized as a band round
// the head, src/gear/attach.js, body-mounted on head_c1 with its D-ring at the front of the forehead) is clipped to the
// cable, which runs forward and down to the pulley. From the chin drawn toward the chest the head and neck extend back
// to a little past neutral, pause, and come forward slowly; the trunk does not move. Bilateral. Bench base b4-shoulders2
// benchEnd; strap helpers gear-attach.js.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const EQ = require('./families/equip');
const C = require('./families/eq-cable');
const GA = require('./families/gear-attach');
const S2 = require('./families/b4-shoulders2');
const X = require('./families/b5-extra');
const meta = require('./meta/cable-seated-neck-extension-with-head-harness.json');

const LEAN = 20, N = 6;
const sb = S2.benchEnd({ footAhead: 2 });
let body = X.leanBack(sb, -LEAN);
// hands resting on the thighs (solved on the right, copied to the left)
const Wq = L.fk(body, sb.contacts), mid = V.scale(V.add(Wq.hip_r.p, Wq.knee_r.p), 0.5);
const topT = EQ.pointShape(Wq, V.add(mid, [0, 30, 0]), 'thigh_r');
const qa = C.armR(body, sb.contacts, { grip: [r1(mid[0] + 8), r1(mid[1] + 30 - topT + 3), r1(mid[2] + 1)], palm: [0, -1, 0], guess: { plane: 60, elev: 30, axial: 0, pron: 90, flex: 40 } });
for (const j of ['shoulder', 'elbow', 'wrist']) { body.ch[`${j}_r`] = clone(qa.ch[`${j}_r`]); body.ch[`${j}_l`] = clone(qa.ch[`${j}_r`]); }
const handErr = qa.__err.grip;
// neck: flexed (chin toward the chest) -> a little past neutral relative to the trunk
const NECK0 = { c7: 26, c1: 18 }, NECK1 = { c7: -12, c1: -12 };
const at = (f) => { const p = clone(body); p.ch.neck_c7 = { rot: 0, flex: r1(NECK0.c7 + (NECK1.c7 - NECK0.c7) * f) }; p.ch.head_c1 = { rot: 0, flex: r1(NECK0.c1 + (NECK1.c1 - NECK0.c1) * f) }; return p; };
// head band: axis along the head frame's Y through the head shape's centre (which sits 10 cm in front of head_c1), 3 cm
// above that centre (forehead level), radius from the head shape (+0.6 cm)
const HS = L.rig.shapes.find((s) => s.id === 'head'), CX = HS.c[0], UP = r1(HS.c[1] + 3), W0 = L.fk(at(0.5), sb.contacts), hq = W0.head_c1;
const center = GA.fromFrame(W0, 'head_c1', [CX, UP, 0]);
let R0 = 0; for (let a = 0; a < 360; a += 15) { const d = GA.fromFrame(W0, 'head_c1', [CX + Math.cos(a * Math.PI / 180), UP, Math.sin(a * Math.PI / 180)]), u = V.norm(V.sub(d, center)); let lo = 0, hi = 20; for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2, pt = V.add(center, V.scale(u, m)); const inside = EQ.pointShape(W0, pt, 'head') < 0; if (inside) lo = m; else hi = m; } R0 = Math.max(R0, hi); }
void hq;
const cuffR = r1(R0 + 0.6), cuffH = 4;
const strapAt = (anchor) => { const s = GA.ankleStrap(anchor, { side: 'r', ring: [1, 0, 0], cuffR, cuffH, up: UP, id: 'harness' }); s.attach.joint = 'head_c1'; s.attach.offset[0] = r1(s.attach.offset[0] + CX); return s; };
// the low pulley in front, below the line of the cable at mid-range
const Wm = L.fk(at(0.5), sb.contacts), ring0 = GA.fromFrame(Wm, 'head_c1', [CX + cuffR + 2.2, UP, 0]);
const ANCHOR = [r1(ring0[0] + 90), 30, 0];
const strap = strapAt(ANCHOR);
const path = []; for (let i = 0; i <= N; i++) path.push({ f: i / N, pose: at(1 - i / N) }); // f = 0 head back (turnaround) ... 1 chin down (start)
const CH = require('./families/b3-chest');
const { poses, keyframes } = CH.repKeys(path, CH.phaseT(meta), null);
const ex = H.module_(meta, sb.contacts, poses, keyframes);
ex.props = [sb.bench.prop, EQ.cableTower(ANCHOR, { offset: [8, 0], id: 'tower' }), strap];
let line = { d: 1e9 }, band = { d: 1e9 };
const rep = H.loopReport(ex, { planted: ['leg_r', 'leg_l'], probe: (W, pz, t) => {
  const pt = GA.strapPoint(W, strap), c = EQ.segmentClear(W, ANCHOR, pt.ring, 0.4, { skip: /^(head|hair|brow_r|brow_l|ear_r|ear_l|nose|jaw)$/, n: 24 }); if (c.d < line.d) line = { d: +c.d.toFixed(2), id: c.id, t: +t.toFixed(2) };
  for (let a = 0; a < 360; a += 30) { const p = GA.fromFrame(W, 'head_c1', [CX + cuffR * Math.cos(a * Math.PI / 180), UP, cuffR * Math.sin(a * Math.PI / 180)]); for (const id of ['head']) { const d = EQ.pointShape(W, p, id); if (d < band.d) band = { d: +d.toFixed(2), id, t: +t.toFixed(2) }; } }
} });
C.limits(poses);
const fail = (m) => { console.error(`FAIL ${meta.exercise.id}: ${m}`); process.exitCode = 1; };
if (line.d < 0.5) fail(`cable into the body ${JSON.stringify(line)}`);
if (band.d < -0.3) fail(`head band into the head ${JSON.stringify(band)}`);
if (handErr > 1) fail(`hands off the thighs ${handErr}`);
const Wt = L.fk(poses.top, sb.contacts), Wb = L.fk(poses.bottom, sb.contacts), set = H.setKin(ex), d = (v) => `≈${Math.round(v)}°`;
const headAng = (W) => V.angle(V.sub(W.head_c1.p, W.neck_c7.p), V.sub(W.neck_c7.p, W.pelvis.p));
set('Neck extension', 'setup', `Head ${d(NECK0.c7 + NECK0.c1)} flexed from the trunk line (chin toward the chest)`); set('Neck extension', 'peak', `${d(-(NECK1.c7 + NECK1.c1))} extended past the trunk line`);
set('Trunk', 'setup', `≈${LEAN}° forward, hands on the thighs`); set('Trunk', 'peak', 'Unchanged');
set('Cable', 'setup', `Low pulley ${r1(ANCHOR[0] - ring0[0])} cm in front, ${ANCHOR[1]} cm high; harness ring at the forehead`); set('Cable', 'peak', `Clear of the body by at least ${line.d} cm`);
set('Tempo', 'setup', 'Pause 0.8 s chin down'); set('Tempo', 'peak', '1.8 s back, 0.4 s pause, 2.4 s forward');
void headAng; void Wt; void Wb;
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  cuffR ${cuffR} hand ${handErr.toFixed(2)} anchor ${ANCHOR}\n  ${JSON.stringify(rep)} line ${JSON.stringify(line)} band ${JSON.stringify(band)}`);
