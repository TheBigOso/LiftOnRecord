// Dumbbell Single Arms Pullover:
// lying along a flat bench with the head near its end, glutes on the seat, feet planted (leg
// contacts). One dumbbell in the right hand by the handle with a neutral grip (palm toward the midline), arm straight up
// over the shoulder with a soft elbow (fixed 12 degrees). The dumbbell lowers in a long arc beside the head until the arm is
// about in line with the body, pauses in the stretch, then is pulled back over the chest. The left hand rests on the
// stomach (constant channels). Authored right (the player mirrors). Bench base from b3-chest.js benchBase (as the
// two-hand pullover), arm keys solved with b3-shoulders.js solveArm, rest hand from b4-benchpress.js.
const L = require('./lib');
const { V, R, r1, clone } = L;
const C = require('./families/b3-chest');
const H = require('./families/hips');
const P = require('./families/b4-benchpress');
const F3 = require('./families/b3-shoulders');
const { derive, rightOnly, GV } = require('./families/b8-18');
const meta = derive('dumbbell-straight-arm-pullover', {
  id: 'dumbbell-single-arms-pullover', name: 'Dumbbell Single Arms Pullover', url: GV(17151, 'dumbbell-single-arms-pullover-male'),
  aliases: ['One-arm dumbbell pullover', 'Single-arm lying pullover', 'Unilateral dumbbell pullover'],
  cues: {
    setup: 'Lie along a flat bench with your head near the end, feet planted. Hold one dumbbell by the handle straight up over the right shoulder, palm facing in, elbow soft; rest the left hand on your stomach.',
    lower: 'Breathe in and lower the dumbbell in a long arc beside your head, elbow bend fixed, ribs down.',
    bottom: 'Stop when the arm is about in line with the body and the lat stretches; the low back stays on the bench.',
    pull: 'Breathe out and pull the dumbbell back along the same arc to over the shoulder.',
    reset: 'Pause with the dumbbell over the shoulder; repeat, then switch arms.',
  },
  mistakes: [['Bending the elbow on the way down', 'Keep the same soft elbow bend; the arm moves as one lever.'], ['Low back arching off the bench at the bottom', 'Brace the abs, keep the ribs down and stop where the back stays flat.'], ['Trunk rolling toward the dumbbell', 'Keep both shoulder blades on the bench; brace with the free hand on the stomach.'], ['Lowering too far, too fast', 'Lower slowly; go only as deep as the shoulder allows comfortably.']],
  kin: { Grip: ['Grip', 'One dumbbell held by the handle, neutral grip (palm toward the midline) (clinical opinion)', []], 'Elbow flexion': ['Elbow flexion', 'Nearly straight with a soft fixed bend (clinical opinion); Pezarat-Correia 2020 kept a slight elbow flexion', ['pezarat2020']], 'Free arm': ['Free arm', 'Rests on the stomach (clinical opinion)', []] },
  mod: (m) => { rightOnly(m); m.props = [m.props[0], { id: 'dbR', kind: 'dumbbell', size: [32, 12, 12], attach: { joint: 'wrist_r', grip: 'handle' } }]; },
});
const ELBOW = 12, DIP = +(process.env.DIP ?? -10), N = 7;
const T = C.phaseT(meta), bb = C.benchBase(0, { hipX: 2 }), { B, contacts, foot } = bb;
const rest = P.restHand(bb.base, { lift: 2.5 }), base = rest.pose;
const W0 = L.fk(base, contacts), F = C.trunkFrame(W0);
const dTop = [0, 1, 0], dBot = V.norm(V.sub(F.u, V.scale(F.v, Math.tan(DIP * R.DEG))));
let g = { plane: 90, elev: 90, axial: 0, flex: ELBOW, pron: 90 };
function key(f) {
  const p = clone(base); p.ch.sc_r = { protract: r1(C.SC.protract + 6 * (1 - f)), elevate: r1(4 + 28 * f) };
  const Sh = L.fk(p, contacts).shoulder_r.p, d = C.slerpV(dTop, dBot, f);
  const wrist = V.add(Sh, V.scale(d, L.reach(ELBOW))), side = V.norm(V.add([0, 0, 1], V.scale(d, -d[2])));
  const elbow = F3.elbowFor(Sh, wrist, V.norm(V.add(side, V.scale(F.v, 0.3))));
  const q = F3.solveArm(p, { wrist, elbow, wElbow: 1, palm: [0, 0, -1], wPalm: 4, guess: g });
  g = F3.armGuess(q); const c = q.__err.cost; delete q.__err;
  for (const j of ['shoulder_l', 'elbow_l', 'wrist_l', 'sc_l']) q.ch[j] = clone(base.ch[j]);
  return { pose: q, cost: c };
}
const path = []; for (let i = 0; i <= N; i++) { const k = key(i / N); path.push({ f: 1 - i / N, pose: k.pose, cost: k.cost }); }
path.reverse();
const settle = key(0.985).pose;
const { poses, keyframes } = C.repKeys(path, T, settle);
const ex = H.module_(meta, contacts, poses, keyframes);
ex.props.find((p) => p.id === 'bench').center = B.prop.center;
let sh = [999, -999], el = [999, -999];
const flexOf = (W) => { const F2 = C.trunkFrame(W), ua = V.norm(V.sub(W.elbow_r.p, W.shoulder_r.p)); return Math.atan2(V.dot(ua, F2.u), V.dot(ua, F2.v)) / R.DEG + 90; };
const sw = C.sweep(ex, B, { grips: [{ side: 'r', grip: 'handle' }], probe: (W) => { const s = flexOf(W), e = C.elbowFlexOf(W); sh = [Math.min(sh[0], s), Math.max(sh[1], s)]; el = [Math.min(el[0], e), Math.max(el[1], e)]; } });
const headTop = Math.min(...L.rig.shapes.filter((s) => /^(hair|head)$/.test(s.id)).map((s) => { const gg = R.shapeWorld(W0, s); return gg.c[0] - Math.hypot(gg.axes[0][0], gg.axes[1][0], gg.axes[2][0]); }));
const Wt = L.fk(poses.top, contacts), Wb = L.fk(poses.bottom, contacts), set = H.setKin(ex), d = P.d0, dbB = C.dbAt(Wb, 'r');
set('Bench position', 'setup', `Along the bench, top of the head at the end of the pad (${r1(B.tip[0] - headTop)} cm past it)`); set('Bench position', 'peak', 'Glutes and upper back on the bench, back of the head just off the pad with a neutral neck');
set('Shoulder flexion', 'setup', `${d(flexOf(Wt))} (arm over the shoulder)`); set('Shoulder flexion', 'peak', `${d(flexOf(Wb))} at the bottom (arm aimed ${Math.abs(DIP)}° above the line of the back)`);
set('Elbow flexion', 'setup', `${d(C.elbowFlexOf(Wt))}`); set('Elbow flexion', 'peak', `${r1(el[0])}-${r1(el[1])}° through the arc`);
set('Grip', 'setup', 'Neutral, palm toward the midline'); set('Grip', 'peak', `Dumbbell beside the head, lowest point ${r1(Math.min(...dbB.ends.map((e) => e[1])) - dbB.r)} cm above the floor`);
set('Free arm', 'setup', 'Left hand resting on the stomach'); set('Free arm', 'peak', 'Unchanged');
set('Knee flexion', 'setup', `${d(H.kneeOf(W0, 'r'))}, feet ${2 * foot[2]} cm apart`); set('Knee flexion', 'peak', 'Unchanged (feet planted)');
set('Tempo', 'setup', `Top ${T.h} s`); set('Tempo', 'peak', `${r1(T.b - T.h)} s down, ${r1(T.p - T.b)} s stretch, ${r1(T.r - T.p)} s up, ${r1(T.D - T.r)} s over the shoulder`);
P.finish(ex, 'Dumbbell Single Arms Pullover', { W0, sw, fit: C.benchFit(B, W0) }, `shoulder ${sh.map(r1)} elbow ${el.map(r1)} costs ${path.map((k) => k.cost.toFixed(3)).join(',')}`);
