// Cable Seated Chest Fly: seated upright on an
// adjustable bench (back pad at about 85 degrees, back on the pad, feet flat; planted leg contacts) placed midway between
// two cable towers with the pulleys at about shoulder height. A D-handle in each hand. From the arms open wide, a little
// behind the shoulder line (stretch across the chest), the arms hug forward on a wide horizontal arc with a soft fixed
// elbow until the hands nearly meet in front of the chest, squeeze, then open back under control. The back stays on the
// pad. Bilateral (right arm on a fly arc about the shoulder, left mirrored). Built with build/families/b7-05.js flyArc on
// the b3-shoulders seated bench.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const F = require('./families/b3-shoulders');
const EQ = require('./families/equip');
const C = require('./families/eq-cable');
const M = require('./families/b7-05');

const ID = 'cable-seated-chest-fly';
const meta = M.meta({
  id: ID, name: 'Cable Seated Chest Fly', url: '',
  aliases: ['Seated cable fly', 'Seated cable pec fly (bench between towers)', 'Back-supported cable chest fly'], bodyPart: 'Chest (pectoralis major)', secondary: ['Front of the shoulders', 'Biceps (isometric)'], equipment: ['Cable crossover (pulleys at shoulder height)', 'D-handle x2', 'Adjustable bench (upright)'],
  mechanics: 'Isolation (shoulder horizontal adduction)', plane: 'Transverse', side: 'bilateral', cam: 'top',
  muscles: { target: ['pec_r', 'pec_l'], synergist: ['ant_deltoid_r', 'ant_deltoid_l', 'serratus_r', 'serratus_l'], stabilizer: ['biceps_r', 'biceps_l', 'forearm_flexors_r', 'forearm_flexors_l', 'core'], lengthened: ['pec_r', 'pec_l', 'ant_deltoid_r', 'ant_deltoid_l'] },
  notes: { pec_r: 'Prime mover of horizontal adduction across the arc (Welsch 2005 for fly-type activation).', pec_l: 'Prime mover of horizontal adduction across the arc (Welsch 2005).', ant_deltoid_r: 'Assists horizontal adduction (Welsch 2005).', ant_deltoid_l: 'Assists horizontal adduction (Welsch 2005).', serratus_r: 'Wraps the shoulder blade forward as the hands meet (clinical opinion).', serratus_l: 'Wraps the shoulder blade forward as the hands meet (clinical opinion).', biceps_r: 'Hold the soft elbow bend (clinical opinion).', biceps_l: 'Hold the soft elbow bend (clinical opinion).', forearm_flexors_r: 'Grip the handle (clinical opinion).', forearm_flexors_l: 'Grip the handle (clinical opinion).', core: 'Keeps the back on the pad (clinical opinion).' },
  breathing: { pattern: 'Exhale as the hands come together, inhale as the arms open.', cadence: 'About 1.4 s in, 0.5 s squeeze, 1.9 s out' },
  rx: { reps: '10-15', tempo: '2-0-1.5-0.5', progression: 'Add a plate on each stack once 15 controlled reps are easy' },
  phases: M.phases5(['setup', 'close', 'squeeze', 'open', 'reset'], ['Arms open', 'Hug forward', 'Squeeze', 'Open with control', 'Stretch'],
    ['Sit back on the upright bench between the towers, a handle in each hand, arms open wide at shoulder height, elbows soft.', 'Breathe out and hug the arms forward on a wide arc until the hands nearly meet in front of the chest.', 'Squeeze the chest with the hands just apart; keep the elbows soft.', 'Breathe in and let the arms open back out slowly.', 'Stop in a comfortable stretch with the arms just behind the shoulder line.']),
  mistakes: [['Pressing instead of hugging', 'Hold the same soft elbow bend throughout.'], ['Leaning forward off the pad', 'Keep the back and head on the pad.'], ['Letting the stacks pull the arms far back', 'Stop the stretch just behind the shoulder line.'], ['Shrugging', 'Keep the shoulders down.']],
  kin: [['Shoulder horizontal adduction', 'From about 10-20 degrees behind the frontal plane to the hands nearly together in front (clinical opinion; Welsch 2005)', ['welsch2005']], ['Elbow flexion', 'Soft and fixed, about 15-25 degrees (clinical opinion)', []], ['Cable', 'Pulleys at shoulder height on both sides (standard setup)', []], ['Trunk', 'Seated upright, back on the pad (clinical opinion)', []], ['Tempo', 'Controlled, slower opening (clinical opinion)', []]],
  safety: { cautions: ['Open only into a comfortable stretch; the front of the shoulder is exposed at the wide position.'], modify: ['Shoulder discomfort: smaller arc, lighter stacks.'], regressions: ['Machine pec deck.'], progressions: ['Heavier stacks.', 'Pause in the squeeze.'] },
  act: { pec_r: [0.12, 0.78], pec_l: [0.12, 0.78], ant_deltoid_r: [0.1, 0.42], ant_deltoid_l: [0.1, 0.42], serratus_r: [0.08, 0.3], serratus_l: [0.08, 0.3], biceps_r: [0.08, 0.15], biceps_l: [0.08, 0.15], forearm_flexors_r: [0.15, 0.25], forearm_flexors_l: [0.15, 0.25], core: [0.08, 0.15] },
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.6, to: 2.0, label: 'Hands hug forward' }],
  checks: { stillJoints: ['pelvis'], plantedContacts: ['leg_r', 'leg_l'] },
});

const ENV = (k, v) => +(process.env[k] ?? v);
const b = F.seated({ angle: 85 });
const base = { pose: clone(b.pose), contacts: b.contacts };
const trunkAt = (f, k) => { const p = clone(base.pose); p.ch.sc_r = { protract: r1(-4 + 12 * k), elevate: 0 }; p.ch.sc_l = clone(p.ch.sc_r); return p; };
const S0 = L.fk(trunkAt(0, 0), base.contacts).shoulder_r.p;
const r = M.flyArc({ meta, base, trunkAt, mirror: true, d0: [-0.22, -0.06, 1], d1: [1, -0.08, ENV('DZ', -0.22)], flex: 18, guess: { plane: 0, elev: 88, axial: 0, pron: 90, flex: 18 }, palmAt: (f, k, W, tg) => tg });
const { ex, poses, contacts } = r;
const AR = [r1(S0[0] - 6), r1(S0[1] + 4), r1(S0[2] + 95)], AL = [AR[0], AR[1], -AR[2]];
ex.props = [b.bench.prop, EQ.cableTower(AR, { offset: [-6, 12], id: 'tower_r' }), EQ.cableTower(AL, { offset: [-6, -12], id: 'tower_l' }),
  { id: 'handle_r', kind: 'cable', attachment: 'handle', anchor: AR, attach: { joint: 'wrist_r' } }, { id: 'handle_l', kind: 'cable', attachment: 'handle', anchor: AL, attach: { joint: 'wrist_l' } }];
let gap = 1e9, elb = [1e9, -1e9];
const rep = M.lineChecks(ex, [{ anchor: AR, side: 'r' }, { anchor: AL, side: 'l' }], { planted: ['leg_r', 'leg_l'], extra: (W) => { gap = Math.min(gap, V.len(V.sub(EQ.gripPoint(W, 'r').p, EQ.gripPoint(W, 'l').p))); const e = C.elbowAng(W); elb = [Math.min(elb[0], e), Math.max(elb[1], e)]; } });
const jump = M.jumps(ex);
M.gate(ID, rep, { jump });
C.limits(poses);
if (M.maxErr(r.err) > 1.5) M.fail(ID, `grip off target ${M.maxErr(r.err)}`);
if (gap < 8) M.fail(ID, `handles only ${gap.toFixed(1)} cm apart`);
const W0 = L.fk(poses.start, contacts), We = L.fk(poses.end, contacts), set = H.setKin(ex), d = M.deg;
set('Shoulder horizontal adduction', 'setup', `Upper arm ${d(M.horiz(W0))} from straight ahead (just behind the shoulder line)`); set('Shoulder horizontal adduction', 'peak', `${d(M.horiz(We))} from straight ahead (hands ${Math.round(gap)} cm apart)`);
set('Elbow flexion', 'setup', `${d(elb[0])}-${d(elb[1]).slice(1)} over the loop`); set('Elbow flexion', 'peak', 'Unchanged');
set('Cable', 'setup', `Pulleys ${AR[1]} cm high, ${2 * AR[2]} cm apart`); set('Cable', 'peak', `Both cables clear of the body by at least ${rep.lineMin} cm`);
set('Trunk', 'setup', 'Seated upright, back on the 85-degree pad'); set('Trunk', 'peak', 'Unchanged');
set('Tempo', 'setup', 'Stretch 0.6 s with the arms open'); set('Tempo', 'peak', '1.4 s in, 0.5 s squeeze, 1.9 s out');
console.log(`${ID}: wrote ${L.write(ex)}\n  err ${M.maxErr(r.err)} ${JSON.stringify(rep.lines)} gap ${gap.toFixed(1)} jump ${JSON.stringify(jump)} floor ${rep.floor} slide ${rep.slide}`);
