// Cable Reverse Grip Front Raise: standing with
// the back to a cable tower, feet a little wider than hip width (planted leg contacts), knees soft. Both hands hold a
// straight cable bar with an underhand (supinated, palms up / forward) grip about shoulder width; the cable runs from the
// low pulley behind, forward between the legs to the bar. From the bar hanging in front of the thighs, the long arms
// (soft fixed elbows) raise the bar in an arc to shoulder height, pause, and lower it under control. The trunk stays tall.
// Bilateral (right arm solved, left mirrored). Built with build/families/b7-05.js armModule (b5-cablepull pullKeys) on the
// b3-shoulders standing base.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const F = require('./families/b3-shoulders');
const EQ = require('./families/equip');
const C = require('./families/eq-cable');
const M = require('./families/b7-05');

const ID = 'cable-reverse-grip-front-raise';
const meta = M.meta({
  id: ID, name: 'Cable Reverse Grip Front Raise', url: '',
  aliases: ['Cable underhand front raise', 'Supinated cable bar front raise', 'Cable front raise, palms up'], bodyPart: 'Shoulders (anterior deltoid)', secondary: ['Upper chest (clavicular pectoralis)', 'Biceps (long head)'], equipment: ['Cable machine (low pulley)', 'Straight cable bar'],
  mechanics: 'Isolation (shoulder flexion)', plane: 'Sagittal', side: 'bilateral', cam: 'side',
  muscles: { target: ['ant_deltoid_r', 'ant_deltoid_l'], synergist: ['pec_r', 'pec_l', 'biceps_r', 'biceps_l', 'serratus_r', 'serratus_l'], stabilizer: ['core', 'spinal_extensors_r', 'spinal_extensors_l', 'forearm_flexors_r', 'forearm_flexors_l', 'upper_traps_r', 'upper_traps_l'], lengthened: ['lats_r', 'lats_l'] },
  notes: { ant_deltoid_r: 'Prime mover of shoulder flexion (Campos 2020; Franke 2015).', ant_deltoid_l: 'Prime mover of shoulder flexion (Campos 2020; Franke 2015).', pec_r: 'Clavicular fibres assist flexion (clinical opinion).', pec_l: 'Clavicular fibres assist flexion (clinical opinion).', biceps_r: 'The long head helps flex the shoulder more with the palm up (clinical opinion).', biceps_l: 'The long head helps flex the shoulder more with the palm up (clinical opinion).', serratus_r: 'Rotates the shoulder blade upward (clinical opinion).', serratus_l: 'Rotates the shoulder blade upward (clinical opinion).', core: 'Stops the trunk leaning back (clinical opinion).', spinal_extensors_r: 'Keep the trunk tall (clinical opinion).', spinal_extensors_l: 'Keep the trunk tall (clinical opinion).', forearm_flexors_r: 'Grip the bar palms up (clinical opinion).', forearm_flexors_l: 'Grip the bar palms up (clinical opinion).', upper_traps_r: 'Keep low; no shrug (clinical opinion).', upper_traps_l: 'Keep low; no shrug (clinical opinion).', lats_r: 'Lengthen as the arms rise (clinical opinion).', lats_l: 'Lengthen as the arms rise (clinical opinion).' },
  breathing: { pattern: 'Exhale as the bar rises, inhale as it lowers.', cadence: 'About 1.4 s up, 0.5 s hold, 1.9 s down' },
  rx: { reps: '10-15', tempo: '1-0.5-2-0', progression: 'Add a plate on the stack once 15 strict reps are easy' },
  phases: M.phases5(['setup', 'raise', 'hold', 'lower', 'reset'], ['Bar at the thighs', 'Raise', 'Hold at shoulder height', 'Lower with control', 'Reset'],
    ['Stand with your back to the low pulley, the cable between your legs; hold the bar underhand, shoulder width, arms long.', 'Breathe out and raise the bar in an arc to shoulder height, elbows soft, palms up.', 'Hold with the bar at shoulder height; do not lean back.', 'Breathe in and lower the bar back to the thighs slowly.', 'Keep the bar just off the thighs; repeat.']),
  mistakes: [['Leaning back to swing the bar up', 'Stand tall; brace the trunk; lighten the stack.'], ['Curling the bar', 'Keep the same soft elbow bend.'], ['Raising above shoulder height with a shrug', 'Stop at shoulder height.'], ['Letting the cable pull the bar back fast', 'Lower in about 2 s.']],
  kin: [['Shoulder flexion', 'From the arms hanging to about 90 degrees (bar at shoulder height) (clinical opinion); the anterior deltoid is the prime mover (Campos 2020)', ['campos2020', 'franke2015']], ['Elbow flexion', 'Soft and fixed, about 10 degrees (clinical opinion)', []], ['Grip', 'Underhand (supinated), about shoulder width (clinical opinion)', []], ['Cable', 'Low pulley behind, running between the legs (standard setup)', []], ['Trunk', 'Tall (clinical opinion)', []], ['Tempo', 'Controlled, slower down (clinical opinion)', []]],
  safety: { cautions: ['Stand far enough forward that the cable has tension with the bar at the thighs.', 'Wrist or elbow discomfort with the palms up: use a lighter load or an overhand grip.'], modify: ['Shoulder discomfort: stop below shoulder height.'], regressions: ['Dumbbell front raise (light).'], progressions: ['Heavier stack.', 'Pause at the top.'] },
  act: { ant_deltoid_r: [0.1, 0.72], ant_deltoid_l: [0.1, 0.72], pec_r: [0.08, 0.36], pec_l: [0.08, 0.36], biceps_r: [0.08, 0.3], biceps_l: [0.08, 0.3], serratus_r: [0.08, 0.28], serratus_l: [0.08, 0.28], core: [0.12, 0.28], spinal_extensors_r: [0.12, 0.25], spinal_extensors_l: [0.12, 0.25], forearm_flexors_r: [0.15, 0.3], forearm_flexors_l: [0.15, 0.3], upper_traps_r: [0.08, 0.2], upper_traps_l: [0.08, 0.2] },
  guides: [{ id: 'barPath', kind: 'path', joint: 'wrist_r', from: 0.6, to: 2.0, label: 'Bar arcs up to shoulder height' }],
  checks: { stillJoints: ['pelvis'], plantedContacts: ['leg_r', 'leg_l'] },
});

const base = F.standing({ stance: 17, knee: 8 });
const FLEX = 10, TH0 = +(process.env.TH0 ?? -76), TH1 = 0, Z = 21, D2R = Math.PI / 180, R0 = L.reach(FLEX) + 7.2;
const trunkAt = (f, k) => { const p = clone(base.pose); p.ch.sc_r = { protract: r1(2 + 4 * k), elevate: r1(2 * k) }; p.ch.sc_l = clone(p.ch.sc_r); return p; };
const th = (k) => (TH0 + (TH1 - TH0) * k) * D2R;
const gripAt = (f, k, W) => { const S = W.shoulder_r.p, h = Math.sqrt(R0 * R0 - (Z - S[2]) ** 2); return [S[0] + h * Math.cos(th(k)), S[1] + h * Math.sin(th(k)), Z]; };
const palmAt = (f, k) => [-Math.sin(th(k)), Math.cos(th(k)), 0]; // supinated: the palm faces the way the bar travels (forward, then up)
const r = M.armModule({ meta, base, trunkAt, gripAt, palmAt, flexAt: () => FLEX, guess: { plane: 90, elev: 15, axial: 0, pron: -5, flex: FLEX }, N: 10 });
const { ex, poses, contacts } = r;
const Ws = L.fk(poses.start, contacts);
const A = [-55, 10, 0];
ex.props = [EQ.cableTower(A, { offset: [-12, 0], id: 'tower' }), { id: 'bar', kind: 'cable', attachment: 'bar', size: [60, 3, 3], anchor: A, attach: { joint: 'wrist_r', with: 'wrist_l' } }];
const mid = (W) => V.scale(V.add(EQ.gripPoint(W, 'r').p, EQ.gripPoint(W, 'l').p), 0.5);
let barClr = { d: 1e9 }, w = [1e9, -1e9];
const rep = M.lineChecks(ex, [{ anchor: A, point: mid, skip: /^(hand|thumb|forearm)_/ }], { planted: ['leg_r', 'leg_l'], extra: (W, pz, t) => {
  const a = EQ.gripPoint(W, 'r').p, b = EQ.gripPoint(W, 'l').p, c = mid(W), ax = V.norm(V.sub(a, b));
  const s = EQ.segmentClear(W, V.add(c, V.scale(ax, 24)), V.sub(c, V.scale(ax, 24)), 1.5, { skip: /^(hand|thumb|forearm)_/ }); if (s.d < barClr.d) barClr = { d: +s.d.toFixed(2), id: s.id, t: +t.toFixed(2) };
  const wd = V.len(V.sub(a, b)); w = [Math.min(w[0], wd), Math.max(w[1], wd)];
} });
const jump = M.jumps(ex);
M.gate(ID, rep, { jump });
C.limits(poses);
if (M.maxErr(r.err) > 1.5) M.fail(ID, `grip off target ${M.maxErr(r.err)}`);
if (barClr.d < 0.5) M.fail(ID, `bar into the body ${JSON.stringify(barClr)}`);
if (w[1] - w[0] > 1.2) M.fail(ID, `grip width varies ${w.map(r1)}`);
const We = L.fk(poses.end, contacts), set = H.setKin(ex), d = M.deg;
set('Shoulder flexion', 'setup', `${d(M.armTrunk(Ws))} (bar in front of the thighs)`); set('Shoulder flexion', 'peak', `${d(M.armTrunk(We))} (bar at shoulder height)`);
set('Elbow flexion', 'setup', d(C.elbowAng(Ws))); set('Elbow flexion', 'peak', d(C.elbowAng(We)));
set('Grip', 'setup', `Underhand, hands ${r1(w[0])} cm apart`); set('Grip', 'peak', 'Unchanged (palms up)');
set('Cable', 'setup', `Low pulley ${-A[0]} cm behind, ${A[1]} cm high; cable between the legs`); set('Cable', 'peak', `Clears the body by at least ${rep.lineMin} cm; bar ${barClr.d} cm clear`);
set('Trunk', 'setup', `${d(M.trunkDeg(Ws))} from upright`); set('Trunk', 'peak', 'Unchanged');
set('Tempo', 'setup', 'Pause 0.6 s at the bottom'); set('Tempo', 'peak', '1.4 s up, 0.5 s hold, 1.9 s down');
console.log(`${ID}: wrote ${L.write(ex)}\n  err ${M.maxErr(r.err)} ${JSON.stringify(rep.lines)} bar ${JSON.stringify(barClr)} width ${w.map(r1)} jump ${JSON.stringify(jump)}`);
