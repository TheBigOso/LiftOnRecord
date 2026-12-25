// Machine Ab Coaster Oblique Crunch:
// the ab coaster crunch of author-lever-ab-coaster-crunch.js (kneeling on the
// carriage, forearms on the arm pads and hands on the handles, upper trunk still; curling the pelvis under drives the
// carriage up its curved track) with the hips turned so the knees travel up and across toward the right side: as the
// knees rise the pelvis rotates up to about 30 degrees about the vertical while the spine turns the same amount the other
// way, so the ribs and arms stay square on the pads. Each key is re-solved (root position, pitch and roll, and the spine
// rotation split over L5, T12 and T6) so the T6 joint and the upper-trunk frame stay where the straight crunch has them;
// the carriage pad follows the knees as before. Authored to the right (the player mirrors it for the left side).
// Family build/families/b8-29.js.
const L = require('./lib');
const { R, V, Q, rig, r1, clone } = L;
const F = require('./families/b8-29');
const YAW = +(process.env.YAW ?? 30);
const meta = F.meta('lever-ab-coaster-crunch', {
  id: 'lever-ab-coaster-oblique-crunch', name: 'Machine Ab Coaster Oblique Crunch', url: '',
  aliases: ['Ab coaster oblique crunch', 'Ab coaster twist', 'Kneeling ab coaster knee raise to the side'],
  oneSide: false,
  exercise: { laterality: 'Unilateral (one side per set)', authoredSide: 'right', plane: 'Multiplanar', secondaryBodyParts: ['Hip flexors', 'Abdominals'] },
  cues: [
    'Kneel on the carriage with the hips turned a little toward one side, forearms on the pads, hands on the handles, trunk leaning forward and square to the machine.',
    'Curl the pelvis under and draw the knees up and across toward the side; the carriage rides up the track while the shoulders stay square.',
    'Squeeze the side of the waist with the knees high.',
    'Let the carriage roll back down under control, hips turning back toward the middle.',
    'Pause before the next rep; switch sides after the set.',
  ],
  mistakes: [['Twisting the shoulders instead of the hips', 'Keep the arms still and square on the pads; the hips turn.'], ['Swinging the carriage up', 'Move smoothly, no momentum.'], ['Letting the carriage crash down', 'Lower over about 2 s.'], ['Pulling with the arms', 'Curl from the waist.']],
});
const ms = meta.exercise.muscles; ms.target = ['obliques_r', 'obliques_l', 'core']; ms.synergist = ['hip_flexors_r', 'hip_flexors_l'];
const act = meta.activation; act.obliques_r = act.core.map(([t, v]) => [t, +Math.min(1, v * 1.05).toFixed(2)]); act.obliques_l = act.obliques_r; act.core = act.core.map(([t, v]) => [t, +(v * 0.85).toFixed(2)]);
meta.exercise.muscleNotes = Object.assign({}, meta.exercise.muscleNotes, { obliques: undefined, obliques_r: 'Turns the pelvis and curls the trunk (the internal oblique on the side the knees travel to).', obliques_l: 'Works with the other side in the turn (external oblique).', core: 'Rectus abdominis curls the pelvis toward the ribs.' });
delete meta.exercise.muscleNotes.obliques;
meta.exercise.kinematics.splice(2, 0, { measure: 'Hip rotation', setup: '', peak: '', norm: 'The pelvis turns under a still upper trunk, bringing the knees toward one side (machine design, common coaching)', sources: [] });
require('fs').writeFileSync(require('path').join(__dirname, 'meta/lever-ab-coaster-oblique-crunch.json'), JSON.stringify(require('./clean-meta')(meta), null, 1));
const ex = F.rebaseFrom('lever-ab-coaster-crunch', meta);
const hA = ex.poses.top.ch.hip_r.flex, hB = ex.poses.bottom.ch.hip_r.flex;
const axes = (W) => [Q.rot(W.spine_t6.q, [1, 0, 0]), Q.rot(W.spine_t6.q, [0, 1, 0])];
let worst = 0;
for (const [nm, p0] of Object.entries(ex.poses)) {
  const f = Math.max(0, Math.min(1, (p0.ch.hip_r.flex - hA) / (hB - hA))), yaw = YAW * f * f * (3 - 2 * f);
  const W0 = L.fk(p0), T = W0.spine_t6.p, [ax0, ay0] = axes(W0);
  const mk = (x) => { const p = clone(p0); p.root.pos = [x[0], x[1], x[2]]; p.root.rot = { pitch: x[3], yaw: r1(yaw), roll: x[4] }; const sr = x[5]; p.ch.spine_l5 = Object.assign({}, p.ch.spine_l5, { rot: sr * 0.15 }); p.ch.spine_t12 = Object.assign({}, p.ch.spine_t12, { rot: sr * 0.45 }); p.ch.spine_t6 = Object.assign({}, p.ch.spine_t6, { rot: sr * 0.4 }); return p; };
  const res = (x) => { const W = L.fk(mk(x)), [ax, ay] = axes(W); return [...V.sub(W.spine_t6.p, T), ...V.sub(ax, ax0).map((v) => v * 60), ...V.sub(ay, ay0).map((v) => v * 60)]; };
  let best = null;
  for (const s0 of [-yaw, yaw]) { const s = R.solveLM([...p0.root.pos, p0.root.rot.pitch || 0, 0, s0], res, { iters: 300 }); if (!best || s.cost < best.cost) best = s; }
  const x = best.x, p = mk(x);
  p.root.pos = p.root.pos.map((v) => +v.toFixed(2)); p.root.rot = { pitch: r1(x[3]), yaw: r1(yaw), roll: r1(x[4]) };
  for (const j of ['spine_l5', 'spine_t12', 'spine_t6']) p.ch[j].rot = r1(p.ch[j].rot);
  const W = L.fk(p); worst = Math.max(worst, V.len(V.sub(W.spine_t6.p, T)), ...[0, 1].map((i) => V.len(V.sub(axes(W)[i], axes(W0)[i])) * 57.3));
  ex.poses[nm] = p;
}
const Wt = L.fk(ex.poses.top), Wb = L.fk(ex.poses.bottom);
F.K9.setKin(ex, 'Hip rotation', 'setup', 'Hips square'); F.K9.setKin(ex, 'Hip rotation', 'peak', `Pelvis turned ${YAW}° with the knees high; spine turned ${Math.abs(r1(ex.poses.bottom.ch.spine_l5.rot + ex.poses.bottom.ch.spine_t12.rot + ex.poses.bottom.ch.spine_t6.rot))}° the other way; knees ${r1(Math.abs(V.scale(V.add(Wb.knee_r.p, Wb.knee_l.p), 0.5)[2]))} cm to the side`);
console.log(`  upper trunk held within ${worst.toFixed(2)} (cm / deg)`);
F.finishVariant(ex, 'Machine Ab Coaster Oblique Crunch', { measurePad: 4, extra: [worst > 1 ? `upper trunk moves ${worst.toFixed(2)}` : null] });
