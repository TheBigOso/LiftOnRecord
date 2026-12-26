// Cable Dual Handle Lat Pulldown: seated on a box under a
// high pulley, feet flat on the floor (planted leg contacts). Two D-handles clipped to the one cable (one 'handle' prop per
// hand, both on the same pulley), so each hand moves freely. From the arms long overhead, hands close together under the
// pulley with the palms forward and the shoulder blades lifted, the elbows drive down and out to the sides of the ribs as
// the hands separate to just outside the shoulders and turn in to a neutral grip at the chest; the trunk leans back from
// about 5 to 12 degrees. Then the arms rise under control. Bilateral (right arm solved, left mirrored). Family b7-04.js.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const EQ = require('./families/equip');
const C = require('./families/eq-cable');
const B = require('./families/b5-cablepull');
const X = require('./families/b6-08');
const M = require('./families/b7-04');

const ID = 'cable-dual-handle-lat-pulldown';
const meta = M.meta(M.LAT_BASE({
  id: ID, name: 'Cable Dual Handle Lat Pulldown', aliases: ['Two-handle lat pulldown', 'Independent-handle pulldown', 'D-handle lat pulldown'],
  ref: M.gv(24032, 'cable-dual-handle-lat-pulldown-male', 'Cable Dual Handle Lat Pulldown'),
  equipment: ['Cable machine (high pulley)', 'Two D-handles on one cable', 'Box or bench seat'],
  phases: M.PULL([
    'Sit tall under the high pulley, feet flat; one D-handle in each hand, hands close together overhead, palms forward, arms long.',
    'Breathe out; set the shoulder blades down, then drive the elbows down to the sides, letting the hands separate and turn in.',
    'Hands just outside the shoulders at chest height, palms facing in, chest up.',
    'Breathe in and let the handles rise and come together under control.',
    'Let the shoulder blades lift for a full stretch, then pull again.',
  ], { labels: ['Arms long overhead', 'Pull down', 'Handles at the chest', 'Rise under control', 'Stretch'] }),
  mistakes: [['Leaning far back and rowing', 'Keep the lean small (under about 15-20 degrees).'], ['Handles crashing together at the top', 'Let them meet softly under the pulley.'], ['Shrugging at the bottom', 'Keep the shoulders down away from the ears.'], ['One arm doing more', 'Pull both handles evenly to the same height.']],
  kin: [['Grip', 'Free handles: the forearms turn from palms forward to neutral, a natural path for the shoulder (clinical opinion; forearm orientation changes lat activation little, Lusk 2010)', ['lusk2010']], ['Elbow flexion', 'From nearly straight to about 110-130 degrees (clinical opinion)'],
    ['Shoulder elevation', 'From overhead to the upper arms beside the trunk (clinical opinion)'], ['Trunk lean', 'A small lean back (about 5-15 degrees) (clinical opinion; Lehman 2004)', ['lehman2004']], ['Tempo', 'Controlled, about 1 s down and 2 s up (clinical opinion)']],
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.5, to: 1.8, label: 'Hands apart and down' }, { id: 'elbowAngle', kind: 'jointAngle', joint: 'elbow_r', normBand: [100, 135], label: 'Elbows well bent at the bottom' }],
}));

const ENV = (k, v) => +(process.env[k] ?? v);
const LEAN0 = -5, LEAN1 = -12, Z0 = 8, Z1 = 26, TOPFLEX = 12;
const base = B.seatedBox({ feet: 'floor', stance: 16, seatH: 46 });
const trunkAt = (f, k) => {
  const lean = LEAN0 + (LEAN1 - LEAN0) * k, p = B.leanTo(base, lean, { spine: { spine_t6: { flex: r1(2 - 6 * k) } } });
  p.ch.sc_r = { protract: r1(4 - 12 * k), elevate: r1(16 - 22 * k) }; p.ch.sc_l = clone(p.ch.sc_r);
  p.ch.neck_c7 = { rot: 0, flex: r1(-0.5 * lean) }; p.ch.head_c1 = { rot: 0, flex: r1(-6 - 0.3 * lean) };
  return p;
};
const W0 = L.fk(trunkAt(0, 0), base.contacts), W1 = L.fk(trunkAt(1, 1), base.contacts), S0 = W0.shoulder_r.p, S1 = W1.shoulder_r.p;
const R0 = L.reach(TOPFLEX) + 7;
const G0 = [r1(S0[0] + 8), r1(S0[1] + Math.sqrt(R0 * R0 - 64 - (Z0 - S0[2]) ** 2)), Z0];
const G1 = [r1(B.extreme(W1, 'chest', [1, 0, 0])[0] + ENV('GX', 2)), r1(S1[1] + ENV('GY', -4)), Z1];
const D0 = B.armDir(45, 160), D1 = B.armDir(ENV('PL', 10), ENV('EL', 35));
const gripAt = (f, k) => { const g = B.lerpV(G0, G1, k); g[0] += 5 * Math.sin(Math.PI * k); return g; };
const elbowAt = (f, k, W) => V.add(W.shoulder_r.p, V.scale(V.norm(B.lerpV(D0, D1, k)), L.UA));
// palm forward at the top turning to face in (neutral) at the bottom, square to the forearm
const palmAt = (f, k, W) => { const u = V.norm(V.sub(gripAt(f, k), elbowAt(f, k, W))), w = V.norm(B.lerpV([1, 0, 0], [0, 0, -1], k)); return V.norm(V.sub(w, V.scale(u, V.dot(w, u)))); };
const { poses, err, names } = X.pullKeys2({ reverse: true, wAxial: 0.01,
  contacts: base.contacts, trunkAt, guess: { plane: 10, elev: 40, axial: 40, pron: 90, flex: 120 },
  gripAt, elbowAt, wElbowAt: () => 0.3, palmAt, wPalm: 3, N: 14,
});
const keyframes = B.pullFrames(meta, names, { go: 'pull', hold: 'squeeze', back: 'return', rest: 'reset' });

const ex = H.module_(meta, base.contacts, poses, keyframes);
const ANCHOR = [r1(G0[0] + 2), 238, 0];
ex.props = [base.seat, EQ.cableTower(ANCHOR, { offset: [-45, 0], height: 248 }), ...M.handlesFrom(ANCHOR)];
let gap = 1e9, hb = { d: 1e9 }, seatLow = 1e9;
const { rep, fail } = M.check(ID, ex, { lines: [{ anchor: ANCHOR, side: 'r' }, { anchor: ANCHOR, side: 'l' }], measure: 'trunkFlexion', probe: (W) => {
  gap = Math.min(gap, V.len(V.sub(EQ.gripPoint(W, 'r').p, EQ.gripPoint(W, 'l').p)));
  for (const s of ['r', 'l']) { const c = M.gripClear(W, s, ['head', 'jaw', 'chest', 'ribcage']); if (c.d < hb.d) hb = c; }
  seatLow = Math.min(seatLow, B.thighOnSeat(W, base.seat));
} });
if (gap < 12) fail(`handles only ${gap.toFixed(1)} cm apart`);
if (hb.d < 0) fail(`handle into the body ${JSON.stringify(hb)}`);
if (seatLow < -1.5) fail(`thighs into the seat ${seatLow.toFixed(2)}`);

const Wt = L.fk(poses.start, base.contacts), Wb = L.fk(poses.end, base.contacts), set = H.setKin(ex), d = M.d;
const wd = (W) => Math.round(V.len(V.sub(EQ.gripPoint(W, 'r').p, EQ.gripPoint(W, 'l').p)));
set('Grip', 'setup', `Palms forward, hands ${wd(Wt)} cm apart under the pulley`); set('Grip', 'peak', `Neutral (palms in), hands ${wd(Wb)} cm apart`);
set('Elbow flexion', 'setup', `${d(C.elbowAng(Wt))} (arms long)`); set('Elbow flexion', 'peak', `${d(C.elbowAng(Wb))}`);
set('Shoulder elevation', 'setup', `${d(B.armTrunk(Wt))} from the trunk (overhead)`); set('Shoulder elevation', 'peak', `${d(B.armTrunk(Wb))}`);
set('Trunk lean', 'setup', `${d(-B.trunkDeg(Wt))} back`); set('Trunk lean', 'peak', `${d(-B.trunkDeg(Wb))} back`);
set('Tempo', 'setup', 'Stretch 0.5 s at the top'); set('Tempo', 'peak', '1.3 s down, 0.4 s hold, 2 s up');
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  keys ${JSON.stringify(err)}\n  ${JSON.stringify(rep)}\n  gap ${gap.toFixed(1)} hb ${JSON.stringify(hb)} seat ${seatLow.toFixed(2)}`);
