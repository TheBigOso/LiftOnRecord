// Elbow Touch and Lift:
// standing tall, feet hip width (planted), fingertips resting on the front of the
// shoulders. The elbows open out to the sides at shoulder height, sweep forward until they nearly touch in front of the chest
// (horizontal adduction with the shoulder blades protracted), lift together toward the ceiling (shoulder flexion), lower to
// the front, open to the sides again and drop. Unloaded, controlled; bilateral and symmetric. The hands stay on the
// shoulders (elbow ~140 degrees, humeral rotation chosen per key so the wrist sits at the front of the shoulder).
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const S = require('./families/b6-18');
const B = require('./families/b7-30');
const ID = 'elbow-touch-and-lift';

const meta = B.meta({
  id: ID, name: 'Elbow Touch and Lift', aliases: ['Double elbow touch and elbow raise', 'Hands-on-shoulders elbow raise'],
  bodyPart: 'Shoulders (deltoids)', secondary: ['Upper back (trapezius, serratus)', 'Chest (upper)'], equipment: ['Body weight'],
  difficulty: 'Beginner', mechanics: 'Isolation (shoulder horizontal adduction and flexion, unloaded)', plane: 'Multiplanar', laterality: 'Bilateral (both arms together)',
  muscles: { target: ['ant_deltoid*', 'serratus*'], synergist: ['pec*', 'upper_traps*', 'lat_deltoid*'], stabilizer: ['rhomboids_midtrap*', 'biceps*', 'core'], lengthened: ['rhomboids_midtrap*', 'post_deltoid*'] },
  notes: { 'ant_deltoid*': 'The front deltoid lifts the bent arms forward and up (clinical opinion).', 'serratus*': 'Serratus anterior wraps the shoulder blades forward as the elbows meet and rotates them up as the elbows rise (clinical opinion; Ekstrom 2003).', 'pec*': 'The chest draws the elbows together in front (clinical opinion).' },
  breathing: ['Breathe in as the elbows open, breathe out as they meet and lift.', 'About 1 s per movement'],
  rx: ['1-2', '8-12', 'Smooth, about 1 s per movement', 'Daily or as a warm-up', 'Slower reps and a longer hold at the top'],
  phases: [
    ['setup', 'Hands on the shoulders', 0, 0.6, 'natural', 0.1, 'Stand tall, fingertips on the front of the shoulders, elbows down.'],
    ['open', 'Elbows out to the sides', 0.6, 1.4, 'inhale', 0.4, 'Lift the elbows out to the sides to shoulder height.'],
    ['touch', 'Elbows together in front', 1.4, 2.4, 'exhale', 0.8, 'Sweep the elbows forward until they nearly touch in front of the chest.'],
    ['lift', 'Lift the elbows', 2.4, 3.6, 'exhale', 1, 'Keep them together and lift the elbows toward the ceiling, ribs down.'],
    ['lower', 'Lower and open', 3.6, 5.4, 'inhale', 0.5, 'Lower the elbows to shoulder height, open them to the sides and drop them.'],
    ['reset', 'Reset', 5.4, 6.0, 'natural', 0.1, 'Relax the shoulders and repeat.'],
  ],
  mistakes: [['Arching the low back as the elbows lift', 'Ribs down, lift only as high as the trunk stays still.'], ['Shrugging hard', 'Let the shoulder blades move, but keep the neck long.'], ['Hands leaving the shoulders', 'Keep the fingertips lightly on the shoulders throughout.'], ['Rushing', 'Move slowly through each position.']],
  kin: [['Shoulder flexion', 'Elbows rise above shoulder height without trunk lean (clinical opinion)', []], ['Horizontal adduction', 'Elbows meet or nearly meet in front of the chest (clinical opinion)', []], ['Elbow', 'Fully bent, fingertips on the shoulders (clinical opinion)', []], ['Trunk', 'Upright and still (clinical opinion)', []], ['Tempo', 'About 1 s per movement (clinical opinion)', []]],
  sources: ['ekstrom2003'],
  safety: { cautions: ['Pinching pain at the top of the shoulder: lift the elbows only to a comfortable height.'], modify: ['Seated on a chair if balance or the low back is a concern.'], regressions: ['Elbow touch only (no lift).', 'One arm at a time.'], progressions: ['Hold 3 s at the top.', 'Light wrist weights.'] },
  camera: 'threeQuarter', cameraOver: { threeQuarter: { yaw: 50, pitch: 12, label: '3/4' } }, planted: ['leg_r', 'leg_l'], measure: 'trunkFlexion',
});

const ST = S.standing({ stance: 10, knee: 3 });
const base = ST.pose, contacts = ST.contacts;
const EL = 149;
// hand-on-shoulder arm for an upper-arm direction (plane, elev): pick the humeral rotation that puts the wrist nearest the
// front of the shoulder
let PREV = null;
function armAt(plane, elev, sc) {
  const p = clone(base); let best = null;
  const cost = (ax, pr, wf) => {
    B.arm(p, 'r', [plane, elev, ax], EL, [pr, wf, 0], sc); const W = L.fk(p, contacts);
    const d = V.len(V.sub(W.handtip_r.p, W.shoulder_r.p)), d2 = V.len(V.sub(W.handtip_r.p, V.add(W.shoulder_r.p, [3, 8, -1]))), up = Math.max(0, W.shoulder_r.p[1] - 4 - W.handtip_r.p[1]);
    const cont = PREV ? (Math.abs(L.wrap(ax - PREV.ax)) + Math.abs(L.wrap(pr - PREV.pr)) * 0.5) * 0.01 : 0;
    return { c: Math.max(0, d - 10.5) + 0.05 * d2 + up * 0.3 + cont, d };
  };
  for (let ax = -180; ax < 180; ax += 10) for (let pr = -180; pr < 180; pr += 20) for (let wf = -80; wf <= 60; wf += 20) { const r = cost(ax, pr, wf); if (!best || r.c < best.c) best = { ...r, ax, pr, wf }; }
  for (let k = 0; k < 2; k++) { const b0 = best; for (let ax = b0.ax - 6; ax <= b0.ax + 6; ax += 2) for (let pr = b0.pr - 12; pr <= b0.pr + 12; pr += 4) for (let wf = Math.max(-84, b0.wf - 12); wf <= Math.min(70, b0.wf + 12); wf += 4) { const r = cost(ax, pr, wf); if (r.c < best.c) best = { ...r, ax, pr, wf }; } }
  if (PREV) { best.ax = PREV.ax + L.wrap(best.ax - PREV.ax); best.pr = PREV.pr + L.wrap(best.pr - PREV.pr); }
  B.arm(p, 'r', [plane, elev, best.ax], EL, [best.pr, best.wf, 0], sc); B.mirrorArm(p);
  PREV = best; p.__d = best.d; return p;
}
const poses = {};
for (const [n, pl, el, sc] of [['down', 20, 18, [2, 0]], ['side', 0, 85, [0, 6]], ['mid', 60, 86, [6, 6]], ['touch', 118, 88, [16, 6]], ['lift50', 116, 118, [14, 14]], ['lift', 112, 148, [10, 22]]]) poses[n] = armAt(pl, el, sc);
PREV = { ax: (poses.down.ch.shoulder_r.axial + poses.touch.ch.shoulder_r.axial) / 2, pr: (poses.down.ch.wrist_r.pron + poses.touch.ch.wrist_r.pron) / 2 }; poses.side2 = armAt(55, 60, [4, 4]);
// keep humeral rotation continuous (unwrap toward the previous key)
const order = ['down', 'side', 'mid', 'touch', 'lift50', 'lift'];
const dists = Object.fromEntries(Object.entries(poses).map(([k, p]) => [k, r1(p.__d)])); for (const p of Object.values(poses)) delete p.__d;
const keyframes = [[0, 'down'], [0.6, 'down'], [1.4, 'side'], [1.9, 'mid'], [2.4, 'touch'], [3.0, 'lift50'], [3.6, 'lift'], [3.9, 'lift'], [4.4, 'lift50'], [4.8, 'touch'], [5.1, 'side2'], [5.4, 'down'], [6.0, 'down']].map(([t, pose]) => ({ t, pose }));
const ex = H.module_(meta, contacts, poses, keyframes);
const rep = H.loopReport(ex, { planted: ['leg_r', 'leg_l'] });
const Wt = L.fk(poses.touch, contacts), Wl = L.fk(poses.lift, contacts);
const humElev = (W) => V.angle(V.sub(W.elbow_r.p, W.shoulder_r.p), V.sub(W.pelvis.p, W.neck_c7.p));
const set = H.setKin(ex);
set('Shoulder flexion', 'setup', 'Elbows down by the ribs'); set('Shoulder flexion', 'peak', `Upper arm ${B.deg(humElev(Wl))} from the trunk with the elbows together`);
set('Horizontal adduction', 'setup', 'Elbows out to the sides at shoulder height'); set('Horizontal adduction', 'peak', `Elbows ${r1(V.len(V.sub(Wt.elbow_r.p, Wt.elbow_l.p)))} cm apart in front of the chest`);
set('Elbow', 'setup', `${EL}° (fingertips on the shoulders)`); set('Elbow', 'peak', 'Unchanged');
set('Trunk', 'setup', 'Upright'); set('Trunk', 'peak', 'Unchanged');
set('Tempo', 'setup', '0.6 s'); set('Tempo', 'peak', '0.8 s open, 1 s together, 1.2 s lift, 0.3 s hold, 1.5 s down and open');
B.setMeasure(ex, 'trunkFlexion');
const j = B.jumps(ex);
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify({ dists, slide: rep.slide, floor: rep.floor, jump: j, elbowGap: r1(V.len(V.sub(Wt.elbow_r.p, Wt.elbow_l.p))), lim: B.limits(poses) })}`);
B.fail(ID, [rep.slide > 0.05 && 'slide', rep.floor < -0.5 && 'floor', B.limits(poses).length && 'limits', Math.max(...Object.values(dists)) > 11 && 'hand off the shoulder', V.len(V.sub(Wt.elbow_r.p, Wt.elbow_l.p)) < 3 && 'elbows overlap']);
