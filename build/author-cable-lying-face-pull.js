// Cable Lying Face Pull: lying face up on a flat
// bench, head, upper back and hips on the pad, feet flat on the floor (planted leg contacts), the head toward a cable
// tower with the pulley set high beyond the head. Both hands hold a rope (overhand on the rope ends, thumbs toward the
// head). From the arms reaching up and back toward the pulley, the rope is pulled toward the forehead with the elbows
// flaring out to the sides and the shoulders turning out so the hands finish beside the head, shoulder blades drawn
// together into the pad; pause, then the arms reach back toward the pulley under control. Bilateral (right arm solved,
// left mirrored). The arm path is the b6-09 standing face pull solve, transferred onto the b3-chest flat-bench body.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const CH = require('./families/b3-chest');
const EQ = require('./families/equip');
const C = require('./families/eq-cable');
const B = require('./families/b5-cablepull');
const M = require('./families/b7-05');

const ID = 'cable-lying-face-pull';
const meta = M.meta({
  id: ID, name: 'Cable Lying Face Pull', url: '',
  aliases: ['Supine rope face pull', 'Lying cable rope face pull on a bench', 'Bench face pull'], bodyPart: 'Shoulders (posterior deltoid)', secondary: ['Upper back (rhomboids, middle trapezius)', 'Rotator cuff (infraspinatus)'], equipment: ['Cable machine (high pulley)', 'Rope attachment', 'Flat bench'],
  mechanics: 'Compound (horizontal abduction, external rotation, elbow flexion)', plane: 'Transverse', side: 'bilateral', cam: 'threeQuarter',
  muscles: { target: ['post_deltoid_r', 'post_deltoid_l', 'rhomboids_midtrap_r', 'rhomboids_midtrap_l'], synergist: ['infraspinatus_r', 'infraspinatus_l', 'biceps_r', 'biceps_l', 'lat_deltoid_r', 'lat_deltoid_l'], stabilizer: ['core', 'forearm_flexors_r', 'forearm_flexors_l'], lengthened: [] },
  notes: { post_deltoid_r: 'Horizontal abduction as the elbows flare out (Schoenfeld 2013).', post_deltoid_l: 'Horizontal abduction as the elbows flare out (Schoenfeld 2013).', rhomboids_midtrap_r: 'Draw the shoulder blades together into the pad (clinical opinion).', rhomboids_midtrap_l: 'Draw the shoulder blades together into the pad (clinical opinion).', infraspinatus_r: 'Turns the arm out as the hands finish beside the head (clinical opinion).', infraspinatus_l: 'Turns the arm out as the hands finish beside the head (clinical opinion).', biceps_r: 'Bend the elbows (clinical opinion).', biceps_l: 'Bend the elbows (clinical opinion).', lat_deltoid_r: 'Holds the elbows up at shoulder level (clinical opinion).', lat_deltoid_l: 'Holds the elbows up at shoulder level (clinical opinion).', core: 'Light bracing; the bench supports the trunk (clinical opinion).', forearm_flexors_r: 'Grip the rope (clinical opinion).', forearm_flexors_l: 'Grip the rope (clinical opinion).' },
  breathing: { pattern: 'Exhale as the rope comes to the forehead, inhale as the arms reach back.', cadence: 'About 1.4 s pull, 0.5 s hold, 1.9 s return' },
  rx: { reps: '12-15', tempo: '1-0.5-2-0', progression: 'Add a plate on the stack once 15 crisp reps are easy' },
  phases: M.phases5(['setup', 'pull', 'hold', 'return', 'reset'], ['Arms reaching to the pulley', 'Pull to the forehead', 'Hold', 'Reach back', 'Reset'],
    ['Lie on the bench with your head toward the high pulley; hold the rope ends, thumbs toward your head, arms reaching up and back to the pulley.', 'Breathe out and pull the rope toward your forehead, elbows flaring out to the sides at shoulder level.', 'Hands beside the forehead, elbows wide; squeeze the shoulder blades into the pad.', 'Breathe in and reach the arms back up toward the pulley slowly.', 'Let the shoulder blades spread a little; repeat.']),
  mistakes: [['Elbows dropping toward the ribs (rowing)', 'Keep the elbows out at shoulder level.'], ['Lifting the head off the bench', 'Keep the head down; the rope comes to the face.'], ['Arching the back off the pad', 'Keep the ribs down; lighten the stack.'], ['Letting the cable yank the arms back', 'Return in about 2 s.']],
  kin: [['Shoulder horizontal abduction', 'From the arms reaching to the pulley to the elbows out at shoulder level (clinical opinion; Schoenfeld 2013)', ['schoenfeld2013']], ['Elbow flexion', 'From near straight to about 90-110 degrees (clinical opinion)', []], ['Grip', 'Neutral on the rope, thumbs toward the head (clinical opinion)', []], ['Cable', 'High pulley beyond the head (standard setup)', []], ['Tempo', 'Controlled, slower return (clinical opinion)', []]],
  safety: { cautions: ['Set up so the rope and cable stay clear of the face.', 'Use a light load; this is a shoulder health drill as much as a strength move.'], modify: ['Shoulder discomfort: pull to the chin instead of the forehead.'], regressions: ['Band face pull.'], progressions: ['Heavier stack.', 'Pause at the face.'] },
  act: { post_deltoid_r: [0.1, 0.7], post_deltoid_l: [0.1, 0.7], rhomboids_midtrap_r: [0.1, 0.6], rhomboids_midtrap_l: [0.1, 0.6], infraspinatus_r: [0.08, 0.45], infraspinatus_l: [0.08, 0.45], biceps_r: [0.05, 0.3], biceps_l: [0.05, 0.3], lat_deltoid_r: [0.08, 0.35], lat_deltoid_l: [0.08, 0.35], core: [0.08, 0.14], forearm_flexors_r: [0.15, 0.28], forearm_flexors_l: [0.15, 0.28] },
  guides: [{ id: 'elbowPath', kind: 'path', joint: 'elbow_r', from: 0.6, to: 2.0, label: 'Elbows flare out' }],
  checks: { plantedContacts: ['leg_r', 'leg_l'], stillJoints: ['pelvis'] },
});

const { B: BB, base: b0, contacts } = CH.benchBase(0);
// The arm path is solved as a standing rope face pull from a pulley in front and above (build/families/b6-09.js facePull
// on the b3-shoulders standing base); its arm and shoulder-girdle channels are copied onto the lying body. The channels
// are relative to the trunk, so standing "up" becomes lying "toward the head" and standing "forward" becomes lying "up":
// the pulley sits high beyond the head (the head toward the tower), on the line the standing solve pulls along.
const F3 = require('./families/b3-shoulders'), X9 = require('./families/b6-09');
const ENV = (k, v) => +(process.env[k] ?? v);
const st = F3.standing({ stance: 12, knee: 6 });
const Wst = L.fk(st.pose, st.contacts), eyeY = Wst.head_c1.p[1] + 5, DX = ENV('DX', 120), RISE = ENV('RISE', 60);
const fp = X9.facePull({ base: st, meta, id: `${ID} (standing solve)`, anchorDX: DX, anchorDY: r1(Wst.shoulder_r.p[1] + RISE - eyeY), half: 20, reachFlex: 12 });
process.exitCode = 0; // the standing solve's own gates do not apply to the lying module; it is checked below
const ARMJ = ['shoulder_r', 'elbow_r', 'wrist_r', 'sc_r', 'shoulder_l', 'elbow_l', 'wrist_l', 'sc_l'];
const lyingPoses = {};
for (const [n, q] of Object.entries(fp.poses)) { const p = clone(b0); for (const j of ARMJ) p.ch[j] = clone(q.ch[j]); lyingPoses[n] = p; }
const W0 = L.fk(lyingPoses.start, contacts), S0 = W0.shoulder_r.p;
const dirS = V.norm(V.sub(fp.ANCHOR, fp.S0)), dirL = V.norm([-dirS[1], dirS[0], 0]); // standing (x, y) -> lying (-y, x)
const A = V.add([S0[0], S0[1], 0], V.scale(dirL, ENV('AD', 140))).map(r1);
const r = { ex: H.module_(meta, contacts, lyingPoses, fp.ex.keyframes), poses: lyingPoses, err: fp.err };
const { ex, poses } = r;
ex.props = [BB.prop, EQ.cableTower(A, { offset: [-12, 0], id: 'tower' }), { id: 'rope', kind: 'cable', attachment: 'rope', anchor: A, attach: { joint: 'wrist_r', with: 'wrist_l' } }];
const knot = (W) => EQ.attachPoint(W, { two: true, rope: true, anchor: A });
let ropeClr = { d: 1e9 }, handClr = { d: 1e9 }, w = [1e9, -1e9], elbPad = 1e9;
const rep = M.lineChecks(ex, [{ anchor: A, point: knot, skip: /^(hand|thumb|forearm)_/ }], { planted: ['leg_r', 'leg_l'], extra: (W, pz, t) => {
  const rc = B.ropeClear(W, A); if (rc.d < ropeClr.d) ropeClr = { d: +rc.d.toFixed(2), id: rc.id, t: +t.toFixed(2) };
  for (const s of ['r', 'l']) { const gp = EQ.gripPoint(W, s).p; for (const sid of ['head', 'jaw', 'nose', 'ear_r', 'ear_l', 'neck', 'chest', 'hair']) { const d = EQ.pointShape(W, gp, sid) - 2.5; if (d < handClr.d) handClr = { d: +d.toFixed(2), id: sid, t: +t.toFixed(2) }; } }
  const wd = V.len(V.sub(EQ.gripPoint(W, 'r').p, EQ.gripPoint(W, 'l').p)); w = [Math.min(w[0], wd), Math.max(w[1], wd)];
  for (const s of ['r', 'l']) if (Math.abs(W[`elbow_${s}`].p[2]) < BB.prop.size[2] / 2 + 5) elbPad = Math.min(elbPad, W[`elbow_${s}`].p[1] - BB.top - 4);
} });
const jump = M.jumps(ex);
M.gate(ID, rep, { jump });
C.limits(poses);
if (M.maxErr(r.err) > 1.5) M.fail(ID, `grip off target ${M.maxErr(r.err)}`);
if (ropeClr.d < 0) M.fail(ID, `rope into the body ${JSON.stringify(ropeClr)}`);
if (handClr.d < 0) M.fail(ID, `hands into the head ${JSON.stringify(handClr)}`);
if (w[1] - w[0] > 1.2) M.fail(ID, `grip width varies ${w.map(r1)}`);
if (elbPad < 0) M.fail(ID, `elbow into the bench ${elbPad.toFixed(2)}`);
const Ws = L.fk(poses.start, contacts), We = L.fk(poses.end, contacts), set = H.setKin(ex), d = M.deg;
const outOf = (W) => { const u = V.norm(V.sub(W.elbow_r.p, W.shoulder_r.p)); return Math.asin(Math.max(-1, Math.min(1, u[2]))) / L.R.DEG; };
set('Shoulder horizontal abduction', 'setup', `Upper arm ${d(outOf(Ws))} out to the side (arms reaching to the pulley)`); set('Shoulder horizontal abduction', 'peak', `${d(outOf(We))} out to the side, elbow ${r1(We.elbow_r.p[1] - We.shoulder_r.p[1])} cm from shoulder level`);
set('Elbow flexion', 'setup', d(C.elbowAng(Ws))); set('Elbow flexion', 'peak', d(C.elbowAng(We)));
set('Grip', 'setup', `Neutral on the rope, hands ${r1(w[0])} cm apart`); set('Grip', 'peak', `Unchanged; hands ${handClr.d} cm or more from the head`);
set('Cable', 'setup', `Pulley ${A[1]} cm high beyond the head`); set('Cable', 'peak', `Clears the body by at least ${rep.lineMin} cm; rope strands ${ropeClr.d} cm clear`);
set('Tempo', 'setup', 'Pause 0.6 s reaching'); set('Tempo', 'peak', '1.4 s pull, 0.5 s hold, 1.9 s return');
console.log(`${ID}: wrote ${L.write(ex)}\n  pulley ${A} err ${M.maxErr(r.err)} ${JSON.stringify(r.err.end)} ${JSON.stringify(rep.lines)} rope ${JSON.stringify(ropeClr)} hand ${JSON.stringify(handClr)} width ${w.map(r1)} jump ${JSON.stringify(jump)} elbPad ${elbPad.toFixed(1)} elbow ${C.elbowAng(We).toFixed(0)}`);
