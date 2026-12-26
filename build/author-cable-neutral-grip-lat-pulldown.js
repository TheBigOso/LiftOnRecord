// Cable Neutral Grip Lat Pulldown: seated on a box under a
// high pulley, feet flat on the floor (planted leg contacts). A close-grip V-handle (drawn as a 20 cm cable 'bar'
// attachment, b6-08 VBAR, held with a neutral, palms-facing grip, 16 cm between the grip points) is pulled from the arms
// long overhead (shoulder blades lifted) down in front of the face to the upper chest, the elbows driving down close to
// the sides while the trunk leans back from about 5 to 14 degrees; then the handle rises under control. The machine's
// thigh pads are not modelled (plain box seat). Bilateral (right arm solved, left mirrored). Family b7-04.js; built like
// author-cable-close-grip-front-lat-pulldown.js.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const EQ = require('./families/equip');
const C = require('./families/eq-cable');
const B = require('./families/b5-cablepull');
const X = require('./families/b6-08');
const M = require('./families/b7-04');

const ID = 'cable-neutral-grip-lat-pulldown';
const meta = M.meta(M.LAT_BASE({
  id: ID, name: 'Cable Neutral Grip Lat Pulldown', aliases: ['V-handle lat pulldown', 'Close neutral-grip pulldown', 'Parallel-grip lat pulldown'],
  ref: M.gv(18164, 'cable-neutral-grip-lat-pulldown-male', 'Cable Neutral Grip Lat Pulldown'),
  equipment: ['Cable machine (high pulley)', 'V-handle (close neutral grip)', 'Box or bench seat'],
  phases: M.PULL([
    'Sit tall under the high pulley, feet flat; hold the V-handle with the palms facing each other, arms long overhead.',
    'Breathe out; set the shoulder blades down, then pull the handle in front of the face to the upper chest, elbows driving down beside the ribs.',
    'Handle at the top of the chest, chest up, a small lean back from the hips.',
    'Breathe in and let the handle rise under control until the arms are long.',
    'Let the shoulder blades lift for a full stretch, then pull again.',
  ], { labels: ['Arms long overhead', 'Pull down', 'Handle at the chest', 'Rise under control', 'Stretch'] }),
  mistakes: [['Leaning far back and rowing the handle', 'Keep the lean small (under about 15-20 degrees).'], ['Pulling with the hands only, elbows flaring', 'Lead with the elbows down beside the ribs.'], ['Shrugging at the bottom', 'Keep the shoulders down away from the ears.'], ['Letting the handle yank the arms up', 'Control it all the way up.']],
  kin: [['Grip', 'Neutral, close (about 15 cm); forearm orientation changes lat activation little (Lusk 2010)', ['lusk2010']], ['Elbow flexion', 'From nearly straight to about 110-130 degrees (clinical opinion)'],
    ['Shoulder elevation', 'From overhead to the upper arms beside the trunk (clinical opinion)'], ['Trunk lean', 'A small lean back (about 5-15 degrees) (clinical opinion; Lehman 2004)', ['lehman2004']], ['Tempo', 'Controlled, about 1 s down and 2 s up (clinical opinion)']],
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.5, to: 1.8, label: 'Handle to the upper chest' }, { id: 'elbowAngle', kind: 'jointAngle', joint: 'elbow_r', normBand: [100, 135], label: 'Elbows well bent at the chest' }],
}));

const ENV = (k, v) => +(process.env[k] ?? v);
const LEAN0 = -5, LEAN1 = -14, HALF = X.VBAR.half, BAR = X.VBAR.len, TOPFLEX = 12;
const base = B.seatedBox({ feet: 'floor', stance: 16, seatH: 46 });
const trunkAt = (f, k) => {
  const lean = LEAN0 + (LEAN1 - LEAN0) * k, p = B.leanTo(base, lean, { spine: { spine_t6: { flex: r1(2 - 6 * k) } } });
  p.ch.sc_r = { protract: r1(4 - 12 * k), elevate: r1(16 - 22 * k) }; p.ch.sc_l = clone(p.ch.sc_r);
  p.ch.neck_c7 = { rot: 0, flex: r1(-0.5 * lean) }; p.ch.head_c1 = { rot: 0, flex: r1(-6 - 0.3 * lean) };
  return p;
};
const W0 = L.fk(trunkAt(0, 0), base.contacts), W1 = L.fk(trunkAt(1, 1), base.contacts), S0 = W0.shoulder_r.p, S1 = W1.shoulder_r.p;
const R0 = L.reach(TOPFLEX) + 7;
const G0 = [r1(S0[0] + 8), r1(S0[1] + Math.sqrt(R0 * R0 - 64 - (HALF - S0[2]) ** 2)), HALF];
const G1 = [r1(B.extreme(W1, 'chest', [1, 0, 0])[0] + ENV('GX', 8)), r1(S1[1] + ENV('GY', -2)), HALF];
const D0 = B.armDir(40, 160), D1 = B.armDir(ENV('PL', 45), ENV('EL', 30));
const gripAt = (f, k) => { const g = B.lerpV(G0, G1, k); g[0] += 7 * Math.sin(Math.PI * k); g[2] = HALF; return g; };
const elbowAt = (f, k, W) => V.add(W.shoulder_r.p, V.scale(V.norm(B.lerpV(D0, D1, k)), L.UA));
const palmAt = () => [0, 0, -1];
const axisAt = (f, k, W) => { const u = V.sub(gripAt(f, k), elbowAt(f, k, W)), n = Math.hypot(u[0], u[1]) || 1; return [-u[1] / n, u[0] / n, 0]; };
const { poses, err, names } = X.pullKeys2({ reverse: true, wAxial: 0.01,
  contacts: base.contacts, trunkAt, guess: { plane: 45, elev: 40, axial: 40, pron: 80, flex: 120 },
  gripAt, elbowAt, wElbowAt: () => 0.25, palmAt, axisAt, wPalm: 3, N: 16,
});
const keyframes = B.pullFrames(meta, names, { go: 'pull', hold: 'squeeze', back: 'return', rest: 'reset' });

const ex = H.module_(meta, base.contacts, poses, keyframes);
const ANCHOR = [r1(G0[0] + 2), 238, 0];
ex.props = [base.seat, EQ.cableTower(ANCHOR, { offset: [-45, 0], height: 248 }), X.vbarProp(ANCHOR)];
ex.checks.measure = { name: 'trunkFlexion', min: 0, max: 1e6 };
const ck = X.twoHandChecks(ID, ex, { anchor: ANCHOR, barLen: BAR, seat: base.seat, bodyIds: ['chest', 'head', 'jaw'] });
const rep = ck.rep;
ex.checks.measure = { name: 'trunkFlexion', min: Math.floor(ck.peak - 3), max: Math.ceil(ck.peak + 3) };

const Wt = L.fk(poses.start, base.contacts), Wb = L.fk(poses.end, base.contacts), set = H.setKin(ex), d = M.d;
set('Grip', 'setup', `Neutral on a V-handle, ${Math.round(EQ.barAt(Wt).width)} cm between the hands`); set('Grip', 'peak', `Unchanged (${rep.gripWidth.join('-')} cm)`);
set('Elbow flexion', 'setup', `${d(C.elbowAng(Wt))} (arms long)`); set('Elbow flexion', 'peak', `${d(C.elbowAng(Wb))} (handle at the upper chest)`);
set('Shoulder elevation', 'setup', `${d(B.armTrunk(Wt))} from the trunk (overhead)`); set('Shoulder elevation', 'peak', `${d(B.armTrunk(Wb))}`);
set('Trunk lean', 'setup', `${d(-B.trunkDeg(Wt))} back`); set('Trunk lean', 'peak', `${d(-B.trunkDeg(Wb))} back`);
set('Tempo', 'setup', 'Stretch 0.5 s at the top'); set('Tempo', 'peak', '1.3 s down, 0.4 s at the chest, 2 s up');
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  keys ${JSON.stringify(err)}\n  ${JSON.stringify(rep)}\n  bar ${JSON.stringify(ck.barClr)} hand ${JSON.stringify(ck.hand)} seat ${ck.seatLow} peak ${ck.peak}`);
