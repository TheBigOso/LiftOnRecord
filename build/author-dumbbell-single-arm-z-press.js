// Dumbbell Single Arm Z Press:
// seated on the floor (a mat) with the legs straight in front, about hip width, heels down and toes up (planted leg
// contacts), trunk tall over the sit bones with no back support, left hand on the hip. One dumbbell at the right shoulder,
// palm forward, elbow under the wrist and a little in front (scapular plane); press up and slightly in to a nearly straight
// arm (about 1.6 s), short pause, lower in about 2.1 s. Authored right (the player mirrors). Long-sit base and press path
// from family b4-shoulders2.js (as the two-arm Z press), the left arm kept on the hip.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const F = require('./families/b3-shoulders');
const S = require('./families/b4-shoulders2');
const { derive, rightOnly, GV } = require('./families/b8-18');
const meta = derive('dumbbell-z-press', {
  id: 'dumbbell-single-arm-z-press', name: 'Dumbbell Single Arm Z Press', url: GV(22004, 'dumbbell-single-arm-z-press'),
  aliases: ['One-arm Z press', 'Single-arm seated floor dumbbell press', 'Unilateral long-sit press'],
  cues: {
    setup: 'Sit on the floor, legs straight and about hip width, toes up. Sit tall over the sit bones. One dumbbell at the right shoulder, palm forward; left hand on the hip.',
    press: 'Brace and breathe out as you press up and slightly in; do not lean back or sideways.',
    top: 'Arm nearly straight overhead, biceps by the ear, ribs down, trunk square.',
    lower: 'Lower in about 2 s to shoulder height, trunk still tall.',
    reset: 'Reset the brace and repeat; switch sides after the set.',
  },
  mistakes: [['Rounding the low back and slumping', 'Sit on a folded mat or bend the knees slightly if the hamstrings are tight.'], ['Leaning away from the dumbbell', 'Keep the ribs stacked over the pelvis and the shoulders level; lighter dumbbell.'], ['Pressing forward of the head', 'Finish with the dumbbell over the shoulder, head beside the arm.']],
  mod: (m) => { rightOnly(m, ['spinal_extensors', 'obliques', 'hip_flexors']); m.props = m.props.filter((p) => p.id !== 'dbL'); },
});
const base = S.longSit({ lean: Number(process.env.LEAN ?? 0), l5: Number(process.env.L5 ?? 2), hipFlex: Number(process.env.HF ?? 89.5) });
const b0 = S.leftOnHip(base.pose);
const { poses: raw, err } = S.pressKeys(b0, { bottom: 0, p25: 0.25, p50: 0.5, p75: 0.75, top: 1 }, { plane: 30, elev0: 82 });
const keepLeft = (p) => { const q = clone(p); for (const j of ['shoulder', 'elbow', 'wrist', 'sc']) q.ch[`${j}_l`] = clone(b0.ch[`${j}_l`]); return q; };
const poses = Object.fromEntries(Object.entries(raw).map(([k, p]) => [k, keepLeft(p)]));
poses.topHold = clone(poses.top); poses.topHold.ch.elbow_r.flex = r1(poses.top.ch.elbow_r.flex + 2);
const ph = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, p]));
const at = (id, f) => +(ph[id].start + (ph[id].end - ph[id].start) * f).toFixed(3);
const keyframes = [{ t: 0, pose: 'bottom' }, { t: ph.press.start, pose: 'bottom' }, { t: at('press', 0.28), pose: 'p25' }, { t: at('press', 0.52), pose: 'p50' }, { t: at('press', 0.76), pose: 'p75' }, { t: ph.top.start, pose: 'top' },
  { t: ph.top.end, pose: 'topHold' }, { t: at('lower', 0.27), pose: 'p75' }, { t: at('lower', 0.52), pose: 'p50' }, { t: at('lower', 0.76), pose: 'p25' }, { t: ph.reset.start, pose: 'bottom' }, { t: meta.timeline.duration, pose: 'bottom' }];
const ex = H.module_(meta, base.contacts, poses, keyframes);
ex.props = [...meta.props.filter((p) => p.kind === 'mat'), ...S.handProps(['r'])];
const rep = S.scan(ex, { sides: ['r'] });
F.gate('dumbbell-single-arm-z-press', rep);
const Wb = L.fk(poses.bottom, base.contacts), Wt = L.fk(poses.top, base.contacts), set = H.setKin(ex);
const tf = V.angle(V.sub(Wb.neck_c7.p, Wb.pelvis.p), [0, 1, 0]);
ex.checks.measure = { name: 'trunkFlexion', min: Math.max(0, Math.floor(tf - 3)), max: Math.ceil(tf + 3) };
set('Sitting posture', 'setup', `hips flexed ≈${Math.round(180 - V.angle(V.sub(Wb.neck_c7.p, Wb.pelvis.p), V.sub(Wb.knee_r.p, Wb.hip_r.p)))}° (trunk to thigh), trunk ≈${Math.round(tf)}° from vertical, left hand on the hip`); set('Sitting posture', 'peak', 'unchanged (no lean back or sideways)');
set('Shoulder elevation', 'setup', `≈${Math.round(S.humElev(Wb))}° (upper arm vs trunk)`); set('Shoulder elevation', 'peak', `≈${Math.round(S.humElev(Wt))}°`);
set('Elbow flexion', 'setup', `≈${Math.round(S.elbowAng(Wb))}°, forearm vertical`); set('Elbow flexion', 'peak', `≈${Math.round(S.elbowAng(Wt))}° (nearly straight)`);
set('Knee flexion', 'setup', `≈${Math.round(H.kneeOf(Wb, 'r'))}°, heels ${Math.round(2 * Wb.ankle_r.p[2])} cm apart`); set('Knee flexion', 'peak', 'unchanged (legs still)');
set('Tempo', 'setup', 'Pause 0.8 s at the shoulder'); set('Tempo', 'peak', '1.6 s up, 0.4 s at the top, 2.1 s down');
console.log(`Dumbbell Single Arm Z Press: wrote ${L.write(ex)}\n  ${JSON.stringify({ err, tf: +tf.toFixed(1), ...rep })}`);
