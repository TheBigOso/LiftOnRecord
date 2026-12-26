// Kneeling Fire Hydrant Cross Knee Tap:
// all fours on a mat (the bird dog's base). The bent right leg (knee about 90 degrees) lifts out to the side
// in a fire hydrant (hip abduction with the hip flexed, shin level), then sweeps back in and across behind the left leg
// to tap the right knee just behind the left knee (hip adduction), and returns to the start. Pelvis and trunk stay still
// and square. authoredSide 'right'. Hydrant keys from author-fire-hydrant.js (prone.allFours, right leg weight 0 while
// lifted); the cross keys solve the right hip channels so the knee reaches its tap point.
const L = require('./lib');
const { R, V, r1, clone } = L;
const P = require('./families/prone');
const H = require('./families/hips');
const F = require('./families/b4-calvesglutes');
const M = require('./families/b8-58');
const meta = M.fromMeta('fire-hydrant', {
  id: 'kneeling-fire-hydrant-cross-knee-tap', name: 'Kneeling Fire Hydrant Cross Knee Tap', url: '',
  aliases: ['Fire hydrant with cross knee tap', 'Hydrant to cross-behind tap', 'Quadruped hip abduction and adduction tap'],
  ex: { muscles: { target: ['glute_med_r'], synergist: ['glute_max_r', 'adductors_r'], stabilizer: ['glute_med_l', 'core', 'obliques_r', 'obliques_l', 'serratus_r', 'serratus_l', 'triceps_r', 'triceps_l'], lengthened: [] },
    breathing: { pattern: 'Breathe out as the knee lifts out, breathe in as it sweeps across, steady through the tap.', cadence: 'About 1 s out, 1.2 s across, 1 s back' } },
  phases: [['setup', 'All fours', 0.8], ['lift', 'Knee out to the side', 1.9, 'exhale'], ['hold', 'Pause', 2.3, 'natural'], ['cross', 'Sweep across behind', 3.5, 'inhale'], ['tap', 'Tap', 3.9, 'natural'], ['back', 'Back to all fours', 5.0, 'exhale'], ['reset', 'Reset', 5.6, 'natural']],
  cues: ['Hands under the shoulders, knees under the hips, back flat.', 'Lift the bent right leg out to the side, shin level with the floor.', 'Pause at the top; hips stay square.', 'Sweep the knee back in and across behind the left leg.', 'Tap the right knee just behind the left knee.', 'Bring the knee back under the hip.', 'Reset and repeat; then switch sides.'],
  kin: [['Hands and knees', 'Hands under the shoulders, knees under the hips (clinical opinion)'], ['Hip abduction', 'Thigh out to the side in the hydrant, then across the midline for the tap (clinical opinion)'], ['Knee flexion', 'About 90 degrees throughout (clinical opinion)'], ['Pelvis and trunk', 'Square and still (Selkowitz 2013)', ['selkowitz2013']], ['Tempo', 'About 1 s out, 1.2 s across, 1 s back (clinical opinion)']],
  mistakes: [['Leaning away from the lifting leg', 'Keep the weight even on both hands and the left knee.'], ['Twisting the hips on the cross', 'Keep the pelvis square; the thigh moves under it.'], ['Rushing the sweep', 'Move slowly through the full arc.'], ['Arching the low back', 'Brace and keep the back flat.']],
});
meta.activation.adductors_r = meta.activation.glute_max_r.map(([t, v]) => [t, +(t > 2.3 && t < 4.6 ? 0.4 : 0.12).toFixed(2)]);
const A = P.allFours(), { fours, contacts, Wf } = A;
const ABD_TOP = 44;
const h0 = fours.ch.hip_r, k0 = fours.ch.knee_r.flex, a0 = fours.ch.ankle_r.dorsi;
// f: 0 = planted, 1 = top. Hip rotation per key keeps the shin level (ankle at knee height) once the knee is off the mat.
function lift(f) {
  const q = clone(fours);
  q.ch.hip_r = { flex: r1(h0.flex - 2 * f), abd: r1(h0.abd + (ABD_TOP - h0.abd) * f), rot: h0.rot };
  q.ch.knee_r = { flex: r1(k0 + 4 * Math.sin(Math.PI * Math.min(1, f))) };
  q.ch.ankle_r = { dorsi: r1(a0 + (-50 - a0) * f) };
  q.ik.leg_r.weight = f > 0 ? 0 : 1;
  if (f > 0) { // shin level: ankle height = knee height, blended in over the first 30% so lift-off stays continuous
    const g = Math.min(1, f / 0.3);
    const tgt = (W) => [(W.ankle_r.p[1] - (W.knee_r.p[1] * g + Wf.ankle_r.p[1] * (1 - g) + 0.6 * Math.sin(Math.PI * Math.min(1, f / 0.3)))) * 2];
    const s = L.solvePose(q, ['ch.hip_r.rot'], [tgt, L.obj.reg('ch.hip_r.rot', h0.rot, 0.01)]);
    q.ch.hip_r.rot = s.pose.ch.hip_r.rot;
  }
  return q;
}
// cross: right knee from its own spot (under the hip, just off the mat) to the tap point just behind and beside the left
// knee, raised above the left calf; hip channels solved for the knee point, knee bend kept, foot pointing back
const KL = Wf.knee_l.p, KR = Wf.knee_r.p;
const TAP = [r1(KL[0] - +(process.env.KTX || 8)), r1(KL[1] + +(process.env.KTY || 10)), r1(KL[2] + +(process.env.KTZ || 11))];
function cross(f, seed) {
  const q = clone(seed || fours);
  q.ik.leg_r.weight = 0;
  const tgt = V.add(V.add(KR, V.scale(V.sub(TAP, KR), f)), [0, 4 * (1 - f) + 4 * Math.sin(Math.PI * f), 0]);
  const s = L.solvePose(q, ['ch.hip_r.flex', 'ch.hip_r.abd', 'ch.hip_r.rot'], [(W) => V.sub(W.knee_r.p, tgt).map((v) => v * 3), (W) => [Math.min(0, W.ankle_r.p[1] - (Wf.ankle_r.p[1] + 3)) * 4, Math.min(0, H.bottomOf(W, 'foot_r') - 1) * 4], L.obj.reg('ch.hip_r.rot', h0.rot, 0.02), (W, qq) => [Math.max(0, -23 - qq.ch.hip_r.abd) * 6, Math.max(0, Math.abs(qq.ch.hip_r.rot) - 38) * 6]], { iters: 400 });
  const p = s.pose; p.ch.knee_r = { flex: r1(k0 + 4 * f) }; p.ch.ankle_r = { dorsi: r1(a0 + (-40 - a0) * Math.min(1, f * 2)) };
  for (const c of ['flex', 'abd', 'rot']) p.ch.hip_r[c] = r1(p.ch.hip_r[c]);
  return p;
}
const x1 = cross(0.35), x2 = cross(0.7, x1), xt = cross(1, x2), xh = cross(1.02, xt);
const poses = { fours, peel: lift(0.06), k1: lift(0.25), k2: lift(0.5), k3: lift(0.75), top: lift(1), squeeze: lift(1.0), mid: lift(0.12), x1, x2, xt, xh, near: lift(0.03) };
poses.squeeze.ch.hip_r.abd = 45;
const keyframes = [{ t: 0, pose: 'fours' }, { t: 0.8, pose: 'fours' }, { t: 0.92, pose: 'peel' }, { t: 1.15, pose: 'k1' }, { t: 1.4, pose: 'k2' }, { t: 1.65, pose: 'k3' }, { t: 1.9, pose: 'top' }, { t: 2.1, pose: 'squeeze' }, { t: 2.3, pose: 'top' },
  { t: 2.6, pose: 'k2' }, { t: 2.85, pose: 'mid' }, { t: 3.1, pose: 'x1' }, { t: 3.3, pose: 'x2' }, { t: 3.5, pose: 'xt' }, { t: 3.9, pose: 'xh' }, { t: 4.2, pose: 'x2' }, { t: 4.5, pose: 'x1' }, { t: 4.8, pose: 'near' }, { t: 5.0, pose: 'fours' }, { t: 5.6, pose: 'fours' }];
F.wrapAll(poses);
const ex = H.module_(meta, contacts, poses, keyframes);
const sw = P.sweep(ex, [{ joint: 'knee_l', p: Wf.knee_l.p }]);
const Wx = L.fk(poses.xt, contacts), tapErr = r1(V.len(V.sub(Wx.knee_r.p, TAP)));
const gapLeg = Math.min(...['shank_l', 'calf_l', 'foot_l', 'thigh_l'].filter((id) => L.rig.shapes.some((s) => s.id === id)).map((id) => require('./families/equip').pointShape(Wx, Wx.knee_r.p, id)));
const Wt = L.fk(poses.top, contacts);
const thighOut = (W) => V.angle(V.sub(W.knee_r.p, W.hip_r.p), [0, -1, 0]);
const shinTilt = (W) => Math.atan2(W.ankle_r.p[1] - W.knee_r.p[1], V.len([W.ankle_r.p[0] - W.knee_r.p[0], 0, W.ankle_r.p[2] - W.knee_r.p[2]])) / R.DEG;
const set = H.setKin(ex);
set('Hands and knees', 'setup', `Hands under the shoulders, knees under the hips (hip ${Math.round(h0.flex)}°, knee ${Math.round(k0)}°)`); set('Hands and knees', 'peak', 'Hands and the left knee stay planted');
set('Hip abduction', 'setup', `≈${Math.round(h0.abd)}°`); set('Hip abduction', 'peak', `${ABD_TOP}° in the hydrant (knee ${r1(Wt.knee_r.p[1] - Wf.knee_r.p[1])} cm up); ${poses.xt.ch.hip_r.abd}° (adduction) at the cross tap`);
set('Knee flexion', 'setup', `≈${Math.round(P.kneeAngle(Wf, 'r'))}°`); set('Knee flexion', 'peak', `≈${Math.round(P.kneeAngle(Wt, 'r'))}°, shin ${Math.round(Math.abs(shinTilt(Wt)))}° from level`);
set('Pelvis and trunk', 'setup', `Trunk ${Math.round(-fours.root.rot.pitch)}° from vertical`); set('Pelvis and trunk', 'peak', 'Unchanged (pelvis fixed, no lean)');
set('Tempo', 'setup', '0.8 s on all fours'); set('Tempo', 'peak', '1.1 s out, 0.4 s pause, 1.2 s across, 0.4 s tap, 1.1 s back');
console.log(`Kneeling Fire Hydrant Cross Knee Tap: tapErr ${tapErr} gapLeg ${r1(gapLeg)} xt ${JSON.stringify(poses.xt.ch.hip_r)}\n wrote ${L.write(ex)}\n  sweep ${JSON.stringify(sw)} thighOut ${r1(thighOut(Wt))} shinTilt ${r1(shinTilt(Wt))} rotTop ${poses.top.ch.hip_r.rot} kneeUp ${r1(Wt.knee_r.p[1])}`);
if (sw.slide > 0.05 || sw.drift > 0.05) { console.error('FAIL: planted hand or knee slides'); process.exitCode = 1; }
