// Cable Seated Scapular Retraction: seated on a box facing a
// low pulley, feet braced on a box foot plate (knees bent about 25 degrees, planted leg contacts), trunk tall and still
// (about 2 degrees forward). Both hands hold a close-grip V-handle (drawn as a short cable 'bar' attachment, neutral grip)
// with straight arms. Only the shoulder blades move: from reaching forward (protracted 12) they draw back and together
// (retracted 14), carrying the straight arms and the handle back a few centimetres, then glide forward under control. The
// arms are solved per key onto the handle that follows the shoulders. Bilateral. After author-cable-low-seated-row.js;
// family b5-cablepull.js / b6-08.js.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const EQ = require('./families/equip');
const C = require('./families/eq-cable');
const B = require('./families/b5-cablepull');
const X = require('./families/b6-08');
const meta = require('./meta/cable-seated-scapular-retraction.json');

const ID = 'cable-seated-scapular-retraction';
const LEAN0 = 2, LEAN1 = 2, HALF = X.VBAR.half, REACH = L.reach(6) + 7;
const base = B.seatedBox({ toeUp: 90, dorsi: 28, knee: 25 });
const plate = base.plate, top = plate.size[1];
const ANCHOR = [r1(plate.center[0] + plate.size[0] / 2 + 6), r1(top + 5), 0];
const trunkAt = (f, k) => {
  const lean = LEAN0 + (LEAN1 - LEAN0) * k, p = B.leanTo(base, lean);
  p.ch.sc_r = { protract: r1(12 - 26 * k), elevate: r1(0 - 3 * k) }; p.ch.sc_l = clone(p.ch.sc_r);
  p.ch.neck_c7 = { rot: 0, flex: r1(-0.6 * lean) }; p.ch.head_c1 = { rot: 0, flex: r1(-0.3 * lean) };
  return p;
};
const W0 = L.fk(trunkAt(0, 0), base.contacts), W1 = L.fk(trunkAt(1, 1), base.contacts);
const S0 = W0.shoulder_r.p, toA = V.norm([ANCHOR[0] - S0[0], ANCHOR[1] - S0[1], 0]);
const G0 = V.add([S0[0], S0[1], HALF], V.scale(toA, Math.sqrt(REACH * REACH - (S0[2] - HALF) ** 2)));
const S1 = W1.shoulder_r.p, G1 = V.add(G0, [S1[0] - S0[0], S1[1] - S0[1], 0]); // straight arms: the handle moves with the shoulders
// elbows: along the arm at the reach; back, close to the sides at the finish
const D0 = V.norm(V.sub(G0, S0)), D1 = D0;
const { poses, err, names } = B.pullKeys({
  contacts: base.contacts, trunkAt, guess: { plane: 85, elev: 75, axial: -100, pron: 105, flex: 20 },
  gripAt: (f, k, W) => { const S = (W || L.fk(trunkAt(f, k), base.contacts)).shoulder_r.p; return [G0[0] + S[0] - S0[0], G0[1] + S[1] - S0[1], HALF]; },
  elbowAt: (f, k, W) => V.add(W.shoulder_r.p, V.scale(V.norm(B.lerpV(D0, D1, k)), L.UA)), wElbowAt: () => 1.0,
  palmAt: () => [0, 0, -1], axis: [0, 1, 0],
});
const keyframes = B.pullFrames(meta, names, { go: 'pull', hold: 'squeeze', back: 'return', rest: 'reset' });

const ex = H.module_(meta, base.contacts, poses, keyframes);
ex.props = [base.seat, plate, EQ.cableTower(ANCHOR, { offset: [6, -40] }), X.vbarProp(ANCHOR)];
const ck = X.twoHandChecks(ID, ex, { anchor: ANCHOR, barLen: X.VBAR.len, seat: base.seat, plate, bodyIds: ['abdomen', 'pelvis', 'ribcage', 'thigh_r', 'thigh_l', 'quad_r', 'quad_l'] });
const rep = ck.rep;

const Wr = L.fk(poses.start, base.contacts), Wf = L.fk(poses.end, base.contacts), set = H.setKin(ex), d = X.d;
set('Trunk lean', 'setup', `${d(B.trunkDeg(Wr))} forward of upright`); set('Trunk lean', 'peak', 'Unchanged');
set('Elbow flexion', 'setup', `${d(C.elbowAng(Wr))} (arms straight)`); set('Elbow flexion', 'peak', `${d(C.elbowAng(Wf))} (still straight)`);
set('Hand travel', 'setup', 'Handle at arm\'s length, shoulders forward'); set('Hand travel', 'peak', `${r1(EQ.barAt(Wr).c[0] - EQ.barAt(Wf).c[0])} cm back with the shoulder blades`);
set('Shoulder blades', 'setup', `Protracted ${poses.start.ch.sc_r.protract} (reaching forward)`); set('Shoulder blades', 'peak', `Retracted ${poses.end.ch.sc_r.protract} (drawn together)`);
set('Grip', 'setup', `Neutral on a V-handle, ${Math.round(EQ.barAt(Wr).width)} cm between the hands`); set('Grip', 'peak', `Unchanged (${rep.gripWidth.join('-')} cm)`);
set('Tempo', 'setup', 'Pause 0.5 s shoulders forward'); set('Tempo', 'peak', '1.2 s back, 0.4 s squeeze, 2 s forward');
console.log(`Cable Seated Scapular Retraction: wrote ${L.write(ex)}\n  keys ${JSON.stringify(err)}\n  anchor ${ANCHOR} G0 ${G0.map(r1)} G1 ${G1}\n  ${JSON.stringify(rep)}\n  ${JSON.stringify({ bar: ck.barClr, seat: ck.seatLow, plate: ck.plateClr, hand: ck.hand, peak: ck.peak })}`);
