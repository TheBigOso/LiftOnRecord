// Side Lying Clam and Kick:
// lying on the left side on a mat, head on the outstretched left arm, right hand planted in front of the chest, hips
// flexed about 45 degrees and knees about 90 degrees, knees and feet stacked. One clam (top knee opens about 40 degrees with
// the feet together, closes), then the kick: the top leg straightens out long, hovering just above the bottom leg at hip
// height, and bends back to the stacked start. Authored on the right (top) leg. Base solve: b7-29 sideBase (as
// author-band-clamshell.js).
const F = require('./families/b7-29');
const { L, V, Q, r1, clone, H } = F;

const meta = F.meta({
  id: 'side-lying-clam-and-kick', name: 'Side Lying Clam and Kick', url: '',
  aliases: ['Clamshell and kick', 'Side-lying clam to leg extension', 'Clam and kick-out'],
  bodyPart: 'Hips (gluteus medius)', secondary: ['Glutes (gluteus maximus)', 'Thighs (quadriceps)', 'Core'], equipment: ['Body weight', 'Exercise mat'],
  difficulty: 'Beginner', mechanics: 'Isolation (hip abduction and external rotation, knee extension)', plane: 'Multiplanar', laterality: 'Unilateral', side: 'right',
  muscles: { target: ['glute_med_r'], synergist: ['glute_max_r', 'quads_r'], stabilizer: ['core', 'obliques_r', 'obliques_l', 'glute_med_l'] },
  notes: { glute_med_r: 'Opens the knee in the clam and holds the long leg up in the kick; the clam is a staple gluteus medius drill (Distefano 2009; Selkowitz 2013).', glute_max_r: 'Upper fibres help the external rotation of the clam and the hip extension of the kick (Selkowitz 2013).', quads_r: 'Straighten the knee for the kick.', core: 'Keeps the pelvis stacked and still.', obliques_r: 'Stop the pelvis rolling back as the knee opens.', obliques_l: 'Hold the side of the trunk long on the mat.', glute_med_l: 'Bottom hip steadies the pelvis.' },
  breathing: ['Breathe out as the knee opens and as the leg kicks out; breathe in as it returns.', 'About 1 s each movement'],
  rx: ['2-3', '8-12 per side', '1 s open, 1 s close, 1 s kick, 1 s back', '2-3 times a week', 'Slower tempo, then a mini band above the knees'],
  phases: [['setup', 'Stacked', 0, 0.6, 'natural', 0.15, 'Lie on your left side, hips bent about 45 degrees and knees about 90, knees and feet stacked; right hand on the floor in front of you.'],
    ['clam', 'Clam open', 0.6, 1.9, 'exhale', 0.85, 'Keep the feet together and open the top knee toward the ceiling without rolling the pelvis back.'],
    ['close', 'Close', 1.9, 2.8, 'inhale', 0.4, 'Lower the knee slowly back onto the bottom knee.'],
    ['kick', 'Kick out', 2.8, 4.2, 'exhale', 1, 'Straighten the top leg out long, hovering at hip height; pause with the toes forward.'],
    ['return', 'Bend back', 4.2, 5.4, 'inhale', 0.4, 'Bend the knee and bring the leg back to the stacked start.'],
    ['reset', 'Reset', 5.4, 6.0, 'natural', 0.15, 'Stay stacked and repeat; switch sides after the set.']],
  mistakes: [['Rolling the pelvis back as the knee opens', 'Keep the top hip stacked over the bottom one; open only as far as the pelvis stays still.'], ['Feet coming apart in the clam', 'Keep the heels touching.'], ['Kicking the leg down onto the mat', 'Hold the long leg at hip height, just above the bottom leg.']],
  kin: [['Clam opening', 'Top knee opens about 30-45 degrees with the feet together (clinical opinion; Selkowitz 2013 used the side-lying clam)', ['selkowitz2013']],
    ['Kick', 'Leg straight, in line with the hip, hovering above the bottom leg (clinical opinion)'], ['Hip flexion', 'Hips about 45 degrees in the stacked start (clinical opinion)'], ['Tempo', 'Controlled, about 1 s per movement (clinical opinion)']],
  sources: ['distefano2009', 'selkowitz2013'],
  safety: { modify: ['A folded towel under the head.'], regressions: ['Clam only.', 'Smaller kick.'], progressions: ['Mini band above the knees.', 'Pause 2 s in the kick.'] },
  camera: 'threeQuarter', cameraOver: { threeQuarter: { yaw: 30, pitch: 22, label: '3/4' } }, planted: ['arm_r'], still: ['pelvis'], props: [F.MAT(0, 190, 80)],
});

const S = F.sideBase({ hf: 45, kf: 90 });
const closed = S.stacked(S.base);
const Wc = L.fk(closed);
const A_TOP = Wc.ankle_r.p, OPEN = 40;
// clam: knee rotates about the hip-ankle axis (toward the ceiling), ankle stays
function clam(f) {
  if (f < 0.001) return clone(closed);
  const ax = V.norm(V.sub(A_TOP, Wc.hip_r.p));
  let kn = F.rotAbout(Wc.knee_r.p, Wc.hip_r.p, ax, OPEN * f);
  if (kn[1] < Wc.knee_r.p[1]) kn = F.rotAbout(Wc.knee_r.p, Wc.hip_r.p, ax, -OPEN * f);
  const q = F.F4.legTo(closed, 'r', { knee: kn, ankle: A_TOP }); delete q.__cost; return q;
}
// kick: straight leg at hip flexion KF_HIP, abduction just enough to hover clear of the bottom leg
const KF_HIP = 18;
function kickAt(abd) { const p = clone(closed); p.ch.hip_r = { flex: KF_HIP, abd, rot: 0 }; p.ch.knee_r = { flex: 3 }; p.ch.ankle_r = { dorsi: -20 }; return p; }
let ABD = -10; for (let a = -20; a <= 30; a += 0.5) { if (F.legGap(L.fk(kickAt(a))).d > 2.5) { ABD = a; break; } }
const kick = kickAt(r1(ABD + 3));
// halfway: knee partly straight, a little more lift so the shin clears the bottom knee
const mid = F.lerpLeg(closed, kick, 'r', 0.5); mid.ch.hip_r.abd = r1(Math.max(mid.ch.hip_r.abd, kick.ch.hip_r.abd) + 4);
const poses = { rest: S.hand(closed), c50: S.hand(clam(0.5)), open: S.hand(clam(1)), openH: S.hand(clam(1.03)), k30: S.hand(F.lerpLeg(closed, mid, 'r', 0.5)), kmid: S.hand(mid), kick: S.hand(kick), kickH: S.hand(kickAt(r1(ABD + 3.5))) };
const keyframes = F.keys([['rest', 0], ['rest', 0.6], ['c50', 1.05], ['open', 1.5], ['openH', 1.9], ['c50', 2.35], ['rest', 2.8], ['k30', 3.1], ['kmid', 3.4], ['kick', 3.8], ['kickH', 4.2], ['kmid', 4.7], ['k30', 5.05], ['rest', 5.4], ['rest', 6.0]]);
const ex = H.module_(meta, S.contacts, poses, keyframes);
let gap = 1e9;
const rep = F.CA.scan(ex, { gap: (W) => F.legGap(W).d, feet: (W) => V.len(V.sub(W.ankle_r.p, W.ankle_l.p)) });
const Wo = L.fk(poses.open, S.contacts), Wk = L.fk(poses.kick, S.contacts);
const set = H.setKin(ex);
set('Clam opening', 'setup', 'Knees and feet stacked'); set('Clam opening', 'peak', `Top knee opens ${OPEN}° about the hip-ankle axis (knee ${r1(Wo.knee_r.p[1] - Wc.knee_r.p[1])} cm higher)`);
set('Kick', 'setup', 'Knee bent ≈90°'); set('Kick', 'peak', `Knee ${poses.kick.ch.knee_r.flex}°, hip flexion ${KF_HIP}°, foot ${r1(H.bottomOf(Wk, 'foot_r'))} cm off the mat`);
set('Hip flexion', 'setup', '≈45° both hips'); set('Hip flexion', 'peak', `Top hip ${KF_HIP}° in the kick`);
set('Tempo', 'setup', 'Stacked 0.6 s'); set('Tempo', 'peak', '1.3 s clam, 0.9 s close, 1.4 s kick and pause, 1.2 s back');
F.finish(ex, rep, { extra: [rep.gap[0] < -0.5 && `legs interpenetrate ${rep.gap[0]}`] });
if (process.env.DBG) for (const [n, p] of Object.entries(poses)) console.log(n, JSON.stringify(F.legGap(L.fk(p, S.contacts))), JSON.stringify(p.ch.hip_r), p.ch.knee_r.flex);
