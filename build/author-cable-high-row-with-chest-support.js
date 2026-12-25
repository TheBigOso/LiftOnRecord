// Cable High Row with Chest Support: seated on a
// box facing a pulley set above head height, feet flat and apart (planted leg contacts), trunk leaning about 10 degrees
// forward with the sternum against a chest pad (a padded block on a post standing between the knees). A straight bar (cable
// attachment 'bar', 100 cm) is held overhand wider than the shoulders and rowed from the arms long, reaching up toward the
// pulley with the shoulder blades forward, to just in front of the pad at upper-chest height with the elbows high and out
// to the sides; the chest stays on the pad so the trunk cannot swing. Bilateral (right arm solved, left mirrored). Model:
// author-cable-high-row.js with the pad added; meta from it via b7-01 metaFrom.
const B7 = require('./families/b7-01');
const ID = 'cable-high-row-with-chest-support';
const meta = B7.metaFrom({
  id: ID, name: 'Cable High Row with Chest Support', base: 'cable-high-row',
  url: '',
  aliases: ['Chest-supported cable high row', 'Cable high row against a chest pad', 'Seated supported high row (cable)'],
  cues: ['Sit facing a pulley set above head height with the sternum against the chest pad and the feet flat; hold the bar overhand, wider than the shoulders, arms long and reaching up toward the pulley.',
    'Breathe out; draw the shoulder blades together and row the bar down to just in front of the pad, elbows high and out to the sides.',
    'Bar at upper-chest height, elbows about shoulder height and slightly behind the trunk; the chest stays on the pad.',
    'Breathe in and let the arms reach back up toward the pulley under control.',
    'Brief stretch with the arms long, then row again.'],
  mistakes: [['Chest coming off the pad to heave the bar', 'Keep the sternum on the pad; lighten the stack.'], ['Elbows dropping to the sides', 'Keep the elbows high and wide for the upper back.'], ['Shrugging', 'Keep the shoulders down as you row.'], ['Short range at the top', 'Let the arms reach long toward the pulley each rep.']],
  set: {
    'exercise.equipment': ['Cable machine (high pulley)', 'Straight bar attachment', 'Box seat', 'Chest pad'],
    'exercise.muscles.stabilizer': ['upper_traps_r', 'upper_traps_l', 'core'],
    'checks.measure': { name: 'trunkFlexion', min: 4, max: 18 },
  },
  kin: [
    ['Shoulder abduction', 'Elbows about shoulder height at the finish (clinical opinion); horizontal abduction with the arm raised works the posterior deltoid (Schoenfeld 2013)', ['schoenfeld2013']],
    ['Elbow flexion', 'From nearly straight to about 90-120 degrees (clinical opinion)'],
    ['Shoulder blades', 'Protracted with the arms long, retracted at the finish; retraction drives the middle trapezius and rhomboids (Oyama 2010)', ['oyama2010']],
    ['Grip', 'Overhand, wider than the shoulders (clinical opinion)'],
    ['Trunk', 'Leaning slightly forward onto the chest pad and still: the support takes the low-back demand out of the row (clinical opinion)'],
    ['Tempo', 'Controlled, about 1 s pull and 2 s return (clinical opinion)'],
  ],
});
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const EQ = require('./families/equip');
const C = require('./families/eq-cable');
const B = require('./families/b5-cablepull');

const LEAN = 10, HALF = 31, BAR = 100, REACH = L.reach(15) + 7;
const base = B.seatedBox({ feet: 'floor', stance: 22, seatH: 46 });
const trunkAt = (f, k) => {
  const p = B.leanTo(base, LEAN);
  p.ch.sc_r = { protract: r1(12 - 26 * k), elevate: r1(10 - 12 * k) }; p.ch.sc_l = clone(p.ch.sc_r);
  p.ch.neck_c7 = { rot: 0, flex: -3 }; p.ch.head_c1 = { rot: 0, flex: -4 };
  return p;
};
const W0 = L.fk(trunkAt(0, 0), base.contacts), W1 = L.fk(trunkAt(1, 1), base.contacts), S0 = W0.shoulder_r.p, S1 = W1.shoulder_r.p;
const ANCHOR = [r1(S0[0] + 110), 185, 0];
const toA = V.norm([ANCHOR[0] - S0[0], ANCHOR[1] - S0[1], 0]);
const G0 = V.add([S0[0], S0[1], HALF], V.scale(toA, Math.sqrt(REACH * REACH - (HALF - S0[2]) ** 2)));
const B7c = require('./families/b7-01');
const PADX = r1(Math.max(...[-22, -16, -10].map((dy) => B7c.chestFrontX(W1, S1[1] + dy))) + 6), PADY = r1(S1[1] - 16);
const PAD = { id: 'chest_pad', kind: 'box', center: [PADX, r1(PADY - 14), 0], size: [8, 28, 30] }, POST = { id: 'pad_post', kind: 'box', center: [PADX - 1, 0, 0], size: [5, r1(PADY - 14), 5] };
const G1 = [r1(PADX + 4 + 5), r1(S1[1] - 5), HALF];
const D0 = V.norm(V.sub(G0, S0)), D1 = B.armDir(-18, 84);
const gripAt = (f, k) => { const g = B.lerpV(G0, G1, k); g[2] = HALF; return g; };
const elbowAt = (f, k, W) => V.add(W.shoulder_r.p, V.scale(V.norm(B.lerpV(D0, D1, k)), L.UA));
// overhand: palm square to the forearm, facing down and forward
const palmAt = (f, k, W) => { const u = V.norm(V.sub(gripAt(f, k), elbowAt(f, k, W))), P = V.norm([0.3, -1, 0]); return V.norm(V.sub(P, V.scale(u, V.dot(u, P)))); };
const { poses, err, names } = B.pullKeys({
  contacts: base.contacts, trunkAt, guess: { plane: 75, elev: 115, axial: -40, pron: 170, flex: 12 },
  gripAt, elbowAt, wElbowAt: (k) => 0.3 + 0.7 * k, palmAt, axis: [0, 0, 1], wPalm: 2,
});
const keyframes = B.pullFrames(meta, names, { go: 'pull', hold: 'squeeze', back: 'return', rest: 'reset' });

const ex = H.module_(meta, base.contacts, poses, keyframes);
ex.props = [base.seat, POST, PAD, EQ.cableTower(ANCHOR, { height: 200 }), { id: 'bar', kind: 'cable', attachment: 'bar', size: [BAR, 3, 3], anchor: ANCHOR, attach: { joint: 'wrist_r', with: 'wrist_l' } }];

// loop checks: feet, floor, jumps, grip width, the cable clear of the head, the bar clear of the body, thighs on the seat
const rep = C.scan(ex, { line: (W) => [ANCHOR, EQ.attachPoint(W, { two: true })] });
let barClr = { d: 1e9 }, seatLow = 1e9;
H.loopReport(ex, { probe: (W, pz, t) => {
  const b = EQ.barAt(W), c = EQ.segmentClear(W, V.add(b.c, V.scale(b.ax, BAR / 2)), V.sub(b.c, V.scale(b.ax, BAR / 2)), 1.5, { skip: /^(hand|thumb|forearm)_/ });
  if (c.d < barClr.d) barClr = { d: +c.d.toFixed(2), id: c.id, t: +t.toFixed(2) };
  seatLow = Math.min(seatLow, B.thighOnSeat(W, base.seat));
  for (const bx of [PAD, POST]) { const c = B.segBox ? null : null; }
} });
C.gate(ID, rep, { minLine: 1 });
C.limits(poses);
const fail = (m) => { console.error(`FAIL ${ID}: ${m}`); process.exitCode = 1; };
if (barClr.d < 0.5) fail(`bar into the body ${JSON.stringify(barClr)}`);
if (seatLow < -1.5) fail(`thighs into the seat ${seatLow.toFixed(2)}`);

const Ws = L.fk(poses.start, base.contacts), We = L.fk(poses.end, base.contacts), set = H.setKin(ex), d = (v) => `≈${Math.round(v)}°`;
set('Shoulder abduction', 'setup', `Upper arm ${d(B.armTrunk(Ws))} from the trunk, reaching up toward the pulley`); set('Shoulder abduction', 'peak', `${d(B.armTrunk(We))} from the trunk (elbow ${Math.round(We.elbow_r.p[1] - We.shoulder_r.p[1])} cm from shoulder height, ${Math.round(We.shoulder_r.p[0] - We.elbow_r.p[0])} cm behind)`);
set('Elbow flexion', 'setup', `${d(C.elbowAng(Ws))} (arms long)`); set('Elbow flexion', 'peak', `${d(C.elbowAng(We))}`);
set('Shoulder blades', 'setup', 'Protracted, slightly raised (reaching)'); set('Shoulder blades', 'peak', 'Retracted, shoulders down');
set('Grip', 'setup', `Overhand, ${Math.round(EQ.barAt(Ws).width)} cm between the hands on a ${BAR} cm bar`); set('Grip', 'peak', `Unchanged (${rep.gripWidth.join('-')} cm)`);
set('Trunk', 'setup', `${d(Math.abs(B.trunkDeg(Ws)))} from upright, seated tall`); set('Trunk', 'peak', 'Unchanged');
set('Tempo', 'setup', 'Stretch 0.5 s with the arms long'); set('Tempo', 'peak', '1.2 s pull, 0.4 s squeeze, 2 s return');
const padClr = (() => { let m = { d: 1e9 }; for (const bx of [PAD, POST]) { const [cx, cy, cz] = bx.center, [sx, sy, sz] = bx.size; for (let i = 0; i <= 6; i++) for (let j = 0; j <= 6; j++) for (const fx of [-1, 1]) { const pts = [[cx + fx * sx / 2, cy + sy * i / 6, cz - sz / 2 + sz * j / 6], [cx - sx / 2 + sx * i / 6, cy + sy * j / 6, cz + fx * sz / 2]]; for (const p of pts) for (const k of Object.values(ex.poses)) { const W = L.fk(k, base.contacts); for (const sh of L.rig.shapes) for (const id of sh.bilateral ? [`${sh.id}_r`, `${sh.id}_l`] : [sh.id]) { const d = EQ.pointShape(W, p, id); if (d < m.d) m = { d: +d.toFixed(2), id, box: bx.id }; } } } } return m; })();
if (padClr.d < -1.0) fail(`body into the pad/post ${JSON.stringify(padClr)}`);
console.log(`pad ${JSON.stringify(padClr)} padX ${PADX}`);
console.log(`Cable High Row with Chest Support: wrote ${L.write(ex)}\n  keys ${JSON.stringify(err)}\n  G0 ${G0.map(r1)} G1 ${G1} anchor ${ANCHOR}\n  ${JSON.stringify(rep)}\n  bar ${JSON.stringify(barClr)} seat ${seatLow.toFixed(2)}`);
