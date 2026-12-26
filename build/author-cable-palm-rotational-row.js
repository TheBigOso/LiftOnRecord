// Cable Palm Rotational Row: seated on a box facing a low
// pulley, feet braced on a box foot plate (knees bent about 25 degrees, planted leg contacts). Two D-handles clipped to the
// one cable (one 'handle' prop per hand, both on the same pulley). At full reach the palms face down (pronated, handles
// across); as the handles are rowed to the sides of the waist the forearms turn so the palms finish facing each other
// (neutral), the elbows driving back close to the sides and the shoulder blades drawing together; the palms turn back
// down as the arms reach forward again. Built like author-cable-dual-handle-seated-neutral-grip-row.js with the palm
// direction interpolated along the pull. Bilateral (right arm solved, left mirrored).
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const EQ = require('./families/equip');
const C = require('./families/eq-cable');
const B = require('./families/b5-cablepull');
const X = require('./families/b6-08');
const M = require('./families/b7-04');


const ID = 'cable-palm-rotational-row';
const meta = M.meta(M.ROW_BASE({
  id: ID, name: 'Cable Palm Rotational Row', aliases: ['Seated cable row with palm rotation', 'Rotating-grip cable row', 'Pronated-to-neutral seated cable row'],
  ref: M.gv(5112, 'cable-palm-rotational-row', 'Cable Palm Rotational Row'),
  phases: M.PULL([
    'Sit facing the low pulley, feet on the plate, knees soft; one D-handle in each hand, palms facing down, arms long toward the pulley with the back flat.',
    'Breathe out; sit tall and row the handles to the sides of the waist, turning the palms in as the elbows drive back close to the body.',
    'Palms facing each other at the waist, shoulder blades squeezed together, chest up, trunk upright.',
    'Breathe in and let the arms reach forward under control, turning the palms back down, hinging slightly from the hips with a flat back.',
    'Let the shoulder blades slide forward for a full stretch, then row again.',
  ], { t: [0.5, 1.2, 0.4, 2.0, 0.5], labels: ['Full reach, palms down', 'Row and rotate', 'Squeeze, palms in', 'Reach forward', 'Stretch'] }),
  mistakes: [['Rocking far back to move the load', 'Finish upright; the arms and shoulder blades do the work.'], ['Rounding the back at the reach', 'Hinge from the hips with a flat back.'], ['Shrugging as you row', 'Keep the shoulders down.'], ['Rotating only at the end', 'Turn the palms smoothly through the whole pull.']],
  kin: [['Trunk lean', 'From slightly forward to upright; keep the spine neutral (clinical opinion; Fenwick 2009)', ['fenwick2009']], ['Elbow flexion', 'From nearly straight to about 100-120 degrees (clinical opinion)'], ['Shoulder extension', 'Elbows to just behind the trunk (clinical opinion)'], ['Shoulder blades', 'From protracted to retracted (clinical opinion)'], ['Grip', 'Palms down at the reach, turning to neutral (palms in) at the waist (clinical opinion)'], ['Tempo', 'Controlled, about 1 s pull and 2 s return (clinical opinion)']],
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.5, to: 1.7, label: 'Handles to the waist' }, { id: 'elbowAngle', kind: 'jointAngle', joint: 'elbow_r', normBand: [95, 125], label: 'Elbows bent at the finish' }],
}));

const ENV = (k, v) => +(process.env[k] ?? v);
const LEAN0 = 12, LEAN1 = -2, Z0 = 8, Z1 = 17, REACH = L.reach(16) + 7;
const base = B.seatedBox({ toeUp: 90, dorsi: 28, knee: 25 });
const plate = base.plate, top = plate.size[1];
const ANCHOR = [r1(plate.center[0] + plate.size[0] / 2 + 6), r1(top + 5), 0];
const trunkAt = (f, k) => {
  const lean = LEAN0 + (LEAN1 - LEAN0) * k, p = B.leanTo(base, lean);
  p.ch.sc_r = { protract: r1(10 - 22 * k), elevate: r1(1 - 3 * k) }; p.ch.sc_l = clone(p.ch.sc_r);
  p.ch.neck_c7 = { rot: 0, flex: r1(-0.6 * lean) }; p.ch.head_c1 = { rot: 0, flex: r1(-0.3 * lean) };
  return p;
};
const W0 = L.fk(trunkAt(0, 0), base.contacts), W1 = L.fk(trunkAt(1, 1), base.contacts);
const S0 = W0.shoulder_r.p, toA = V.norm([ANCHOR[0] - S0[0], ANCHOR[1] - S0[1], 0]);
const G0 = V.add([S0[0], S0[1], Z0], V.scale(toA, Math.sqrt(REACH * REACH - (S0[2] - Z0) ** 2)));
const G1 = [r1(B.extreme(W1, 'abdomen', [1, 0, 0])[0] + ENV('GX', 3)), r1(W1.shoulder_r.p[1] - ENV('GY', 31)), Z1];
const D0 = V.norm(V.sub(G0, S0)), D1 = B.armDir(ENV('PL', -50), ENV('EL', 28));
const { poses, err, names } = B.pullKeys({
  contacts: base.contacts, trunkAt, guess: { plane: 85, elev: 75, axial: -100, pron: 105, flex: 20 },
  gripAt: (f, k) => B.lerpV(G0, G1, k),
  elbowAt: (f, k, W) => V.add(W.shoulder_r.p, V.scale(V.norm(B.lerpV(D0, D1, k)), L.UA)), wElbowAt: (k) => 0.3 + 0.9 * k,
  palmAt: (f, k) => { const g = k * k * (3 - 2 * k); return V.norm(B.lerpV([0, -1, 0], [0, 0, -1], g)); },
});
const keyframes = B.pullFrames(meta, names, { go: 'pull', hold: 'squeeze', back: 'return', rest: 'reset' });

const ex = H.module_(meta, base.contacts, poses, keyframes);
ex.props = [base.seat, plate, EQ.cableTower(ANCHOR, { offset: [6, -40] }), ...M.handlesFrom(ANCHOR)];
let gap = 1e9, hb = { d: 1e9 }, seatLow = 1e9, plateClr = 1e9;
const { rep, fail } = M.check(ID, ex, { lines: [{ anchor: ANCHOR, side: 'r' }, { anchor: ANCHOR, side: 'l' }], measure: 'trunkFlexion', probe: (W) => {
  gap = Math.min(gap, V.len(V.sub(EQ.gripPoint(W, 'r').p, EQ.gripPoint(W, 'l').p)));
  for (const s of ['r', 'l']) { const c = M.gripClear(W, s, ['abdomen', 'pelvis', 'ribcage', 'thigh_r', 'thigh_l', 'quad_r', 'quad_l']); if (c.d < hb.d) hb = c; plateClr = Math.min(plateClr, B.segBox(ANCHOR, EQ.gripPoint(W, s).p, plate)); }
  seatLow = Math.min(seatLow, B.thighOnSeat(W, base.seat));
} });
if (gap < 12) fail(`handles only ${gap.toFixed(1)} cm apart`);
if (hb.d < 0) fail(`handle into the body ${JSON.stringify(hb)}`);
if (seatLow < -1.5) fail(`thighs into the seat ${seatLow.toFixed(2)}`);
if (plateClr < 1) fail(`cable into the foot plate ${plateClr.toFixed(2)}`);

const Wr = L.fk(poses.start, base.contacts), Wf = L.fk(poses.end, base.contacts), set = H.setKin(ex), d = M.d;
const wd = (W) => Math.round(V.len(V.sub(EQ.gripPoint(W, 'r').p, EQ.gripPoint(W, 'l').p)));
set('Trunk lean', 'setup', `${d(B.trunkDeg(Wr))} forward of upright at the reach`); set('Trunk lean', 'peak', `${d(Math.abs(B.trunkDeg(Wf)))} from upright at the finish`);
set('Elbow flexion', 'setup', `${d(C.elbowAng(Wr))} (arms long)`); set('Elbow flexion', 'peak', `${d(C.elbowAng(Wf))}`);
set('Shoulder extension', 'setup', `Upper arm ${d(X.shExt(Wr))} from the trunk line, in front`); set('Shoulder extension', 'peak', `Elbows ${Math.round(Wf.shoulder_r.p[0] - Wf.elbow_r.p[0])} cm behind the shoulders`);
set('Shoulder blades', 'setup', 'Protracted (reaching forward)'); set('Shoulder blades', 'peak', 'Retracted (drawn together)');
set('Grip', 'setup', `Palms down, hands ${wd(Wr)} cm apart at the reach (forearm channel ${Math.round(poses.start.ch.wrist_r.pron)})`); set('Grip', 'peak', `Palms in, hands ${wd(Wf)} cm apart beside the waist (channel ${Math.round(poses.end.ch.wrist_r.pron)})`);
set('Tempo', 'setup', 'Stretch 0.5 s at full reach'); set('Tempo', 'peak', '1.2 s pull, 0.4 s squeeze, 2 s return');
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  keys ${JSON.stringify(err)}\n  ${JSON.stringify(rep)}\n  gap ${gap.toFixed(1)} hb ${JSON.stringify(hb)} seat ${seatLow.toFixed(2)} plate ${plateClr.toFixed(2)}`);
