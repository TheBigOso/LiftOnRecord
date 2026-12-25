// Neck Bridge Prone:
// the wrestler's front neck bridge. Face down in an inverted V: the balls of the feet planted wide (leg
// contacts, heels up), hips high, the top of the forehead on the mat, hands planted on the mat either side of the head
// for support (the beginner version). Rock the body slowly forward so the head rolls toward the crown (neck flexing), then
// back so it rolls toward the brow (neck extending), and return to the middle. Every key is solved for root x / y / pitch
// and the thoracic curve so the head's lowest point rests on the mat at a rolling contact point; the legs follow by IK and
// the hands are planted with core-a plantHands.
const B = require('./families/b8-57');
const { L, H, V, R, rig, r1, clone, keys, deg } = B;
const C = require('./families/core-a');

const meta = B.bm({
  id: 'neck-bridge-prone', name: 'Neck Bridge Prone', url: '',
  aliases: ['Front neck bridge', "Wrestler's front bridge", 'Prone neck bridge rocks'], bodyPart: 'Neck', secondary: ['Upper back', 'Core'],
  difficulty: 'Advanced', mechanics: 'Isometric and dynamic cervical flexion and extension under body weight', camera: 'side', sources: [], props: [B.MAT(0, 200, 80)],
  muscles: { target: ['upper_traps*'], synergist: ['spinal_extensors*'], stabilizer: ['core', 'triceps*', 'ant_deltoid*', 'quads*', 'calves*'] },
  notes: { 'upper_traps*': 'Stands in for the neck muscles (flexors and extensors) that hold and rock the head under load; the rig has no separate neck muscles (clinical opinion).', 'spinal_extensors*': 'Upper fibres help extend the neck as the head rolls toward the brow (clinical opinion).', core: 'Holds the inverted V (clinical opinion).', 'triceps*': 'The hands take part of the load (clinical opinion).', 'ant_deltoid*': 'Steady the arms on the mat (clinical opinion).', 'quads*': 'Hold the legs long (clinical opinion).', 'calves*': 'Hold the heels up on the balls of the feet (clinical opinion).' },
  breathing: ['Breathe slowly and steadily; never hold the breath.', 'About 1 s per rock'],
  rx: ['2-3', '6-10 slow rocks', 'Slow and controlled', '2-3 times a week', 'Less help from the hands over weeks, only with good tolerance'],
  phases: [['setup', 'Set the bridge', 0, 0.8, 'natural', 0.6, 'Feet wide on the balls, hips high, forehead on the mat, hands either side of the head.'],
    ['forward', 'Rock forward', 0.8, 1.9, 'natural', 1, 'Shift the body slowly forward so the head rolls toward the crown.'],
    ['back', 'Rock back', 1.9, 3.6, 'natural', 1, 'Shift back so the head rolls toward the brow.'],
    ['centre', 'Centre', 3.6, 4.5, 'natural', 0.7, 'Return to the forehead and breathe.']],
  mistakes: [['Too much weight on the head too soon', 'Keep the hands taking load until the neck is well conditioned.'], ['Fast or jerky rocking', 'Move slowly and stay in a small range.'], ['Feet too close', 'Walk the feet back so the hips are high and the head takes only part of the load.']],
  kin: [['Neck angle', 'Small, controlled range either side of neutral (clinical opinion)'], ['Head contact', 'Rolls between the crown and the brow; never onto the face (clinical opinion)'], ['Hip height', 'Hips high in an inverted V (clinical opinion)'], ['Tempo', 'About 1 s per rock (clinical opinion)']],
  safety: { cautions: ['Advanced: only for people with healthy, conditioned necks, ideally under coaching.', 'Neck pain, dizziness, headache or arm symptoms: stop at once.', 'Use a soft mat.'], modify: ['More weight on the hands; smaller rocks.'], regressions: ['Prone cervical extension.', 'Isometric neck holds against the hand.'], progressions: ['Hands lighter on the mat.'] },
  planted: ['arm_r', 'arm_l', 'leg_r', 'leg_l'],
});

const HEADS = ['hair', 'head', 'brow_r', 'brow_l', 'nose'];
const low = (W) => { let b = { y: 1e9 }; for (const id of HEADS) { const lp = H.lowPoint(W, id); if (lp[1] < b.y) b = { y: lp[1], x: lp[0], id }; } return b; };
const z0 = () => ({ rot: 0, flex: 0, latFlex: 0 });
const PF = 55, fq = H.footQ(PF);
const legs = ['r', 'l'].map((s) => H.legC(s, { rot: s === 'r' ? fq : L.Q.mirrorZ(fq), pole: [1, 0.3, s === 'r' ? 0.15 : -0.15] }));
const HC = C.handContacts().map((c) => Object.assign(c, { pole: [-0.2, 1, c.id.endsWith('_r') ? 1 : -1] }));
const contacts = [...HC, ...legs];
const p0 = { root: { pos: [0, 100, 0], rot: { pitch: -130 } }, ch: { spine_l5: z0(), spine_t12: z0(), spine_t6: z0(), neck_c7: { rot: 0, flex: 0 }, head_c1: { rot: 0, flex: 0 }, sc_r: { protract: 12, elevate: 14 }, sc_l: { protract: 12, elevate: 14 },
  hip_r: { flex: 80, abd: 10, rot: 0 }, hip_l: { flex: 80, abd: 10, rot: 0 }, knee_r: { flex: 20 }, knee_l: { flex: 20 }, ankle_r: { dorsi: 0 }, ankle_l: { dorsi: 0 },
  shoulder_r: { plane: 60, elev: 120, axial: 0 }, shoulder_l: { plane: 60, elev: 120, axial: 0 }, elbow_r: { flex: 90 }, elbow_l: { flex: 90 }, wrist_r: { pron: 0, flex: 0, dev: 0 }, wrist_l: { pron: 0, flex: 0, dev: 0 } } };
const AY = (() => { const t = clone(p0); t.ik = { leg_r: { target: [0, 40, 15], weight: 1 } }; return r1(40 - H.bottomOf(L.fk(t, [legs[0]]), 'foot_r') + 0.1); })();
const HX = 40, FX = -70, FZ = 22;
const FT = { r: [FX, AY, FZ], l: [FX, AY, -FZ] };
const TORSO = ['chest', 'ribcage', 'abdomen', 'pecs_r', 'pecs_l', 'traps_r', 'traps_l', 'deltoid_r', 'deltoid_l', 'neck'];
let HT = null;
function solve(neck) {
  const p = clone(p0); p.ch.neck_c7.flex = r1(neck * 0.5); p.ch.head_c1.flex = r1(neck * 0.5); p.ik = { leg_r: { target: FT.r, weight: 1 }, leg_l: { target: FT.l, weight: 1 } };
  const hx = HX + 0.12 * neck;   // rolling contact: the head rolls toward the crown (+X) as the neck flexes
  const sol = L.solvePose(p, ['root.pos.0', 'root.pos.1', 'root.rot.pitch', 'ch.spine_t12.flex'], [
    (W) => { const lo = low(W); return [(lo.y - 0.5) * 5, (lo.x - hx) * 2]; },
    (W, q) => [(q.root.rot.pitch + 132) * 0.1, q.ch.spine_t12.flex * 0.1],
    (W) => ['r', 'l'].map((s) => Math.max(0, V.len(V.sub(W[`hip_${s}`].p, FT[s])) - 77) * 4),
    (W) => TORSO.map((id) => Math.min(0, H.bottomOf(W, id) - 1) * 5)], { iters: 500, contacts: legs });
  let q = sol.pose;
  for (const s of ['r', 'l']) q = H.fitLeg(q, s, legs.find((c) => c.id === `leg_${s}`), FT[s], { abd: 10 });
  if (!HT) { const W = L.fk(q, legs); HT = { r: [r1(W.shoulder_r.p[0] - 4), 2.6, r1(W.shoulder_r.p[2] + 12)] }; HT.l = [HT.r[0], 2.6, -HT.r[2]]; }
  q = C.plantHands(q, HT, HC);
  q.ik = { arm_r: { target: HT.r.slice(), weight: 1 }, arm_l: { target: HT.l.slice(), weight: 1 }, leg_r: { target: FT.r.slice(), weight: 1 }, leg_l: { target: FT.l.slice(), weight: 1 } };
  delete q.__cost;
  return q;
}
const N = { mid: 0, f1: 7, fwd: 14, b1: -8, back: -16 };
const poses = { mid: solve(0) };
for (const [k, v] of Object.entries(N)) if (k !== 'mid') poses[k] = solve(v);
poses.fwdH = solve(15); poses.backH = solve(-17);
const seq = [['mid', 0], ['mid', 0.8], ['f1', 1.15], ['fwd', 1.5], ['fwdH', 1.7], ['fwd', 1.9], ['f1', 2.2], ['mid', 2.5], ['b1', 2.8], ['back', 3.1], ['backH', 3.35], ['back', 3.6], ['b1', 3.85], ['mid', 4.1], ['mid', 4.5]];
const Wm = L.fk(poses.mid, contacts), Wf = L.fk(poses.fwd, contacts), Wb = L.fk(poses.back, contacts);
B.run(meta, contacts, poses, keys(seq), {
  measure: 'trunkFlexion', pad: 3,
  kin: {
    'Neck angle': ['Neutral on the forehead (C7 0°, C1 0°)', `Flexed ${N.fwd}° rocking forward, extended ${-N.back}° rocking back`],
    'Head contact': [`Top of the forehead (${low(Wm).id})`, `Rolls ${r1(low(Wf).x - low(Wb).x)} cm along the mat (crown forward, brow back)`],
    'Hip height': [`Pelvis ${r1(Wm.pelvis.p[1])} cm up, knees ${deg(H.kneeOf(Wm, 'r'))}`, `${r1(Wb.pelvis.p[1])} to ${r1(Wf.pelvis.p[1])} cm through the rocks`],
    'Tempo': ['Set 0.8 s', 'About 1 s per rock'],
  },
  extra: (rep, ex) => {
    const tl = R.buildTimeline(ex); let nose = 1e9, torso = 1e9, head = [1e9, -1e9];
    for (let i = 0; i <= 400; i++) { const W = R.evalPose(rig, tl.pose((i / 400) * ex.timeline.duration), contacts); nose = Math.min(nose, H.bottomOf(W, 'nose')); torso = Math.min(torso, ...TORSO.map((id) => H.bottomOf(W, id))); const lo = low(W); head = [Math.min(head[0], lo.y), Math.max(head[1], lo.y)]; }
    console.log('  nose min', r1(nose), 'torso min', r1(torso), 'head low', head.map(r1), 'hands', JSON.stringify(HT), 'feet', JSON.stringify(FT));
    return [nose < 0.5 && `face on the mat ${nose}`, head[1] > 1.5 && `head off the mat ${head[1]}`, torso < 0.5 && `torso on the mat ${torso}`];
  },
});
