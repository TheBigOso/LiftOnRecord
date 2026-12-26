// Side Plank Single Knee Drive:
// forearm side plank on the right side (the player mirrors), right elbow under the shoulder, legs straight and stacked.
// From the hips resting on the mat, the hips lift into one straight line; holding that line, the top (left) knee drives
// forward and up toward the chest (hip and knee flexion, the thigh about level with the hip), then the leg extends back to
// the stacked position; twice, then the hips lower. Built from author-side-plank-leg-lift.js (b7-38 side plank engine):
// right forearm and both feet planted; the top foot's contact is released (weight 0, FK channels) while the knee drives.
const F = require('./families/b7-38');
const { L, V, r1, clone } = F;
const M = require('./families/b8-26');
const meta = M.metaFrom('side-plank-leg-lift', {
  id: 'side-plank-single-knee-drive', name: 'Side Plank Single Knee Drive', url: '',
  guides: [{ id: 'kneePath', kind: 'path', joint: 'knee_l', from: 2, to: 2.9, label: 'Top knee drives in' }],
  breathing: { pattern: 'Exhale as the knee drives in, inhale as the leg extends; keep breathing, never hold the breath.', cadence: 'One breath per knee drive' },
  rx: { reps: '6-10 knee drives per side', tempo: '1 s in, 1 s out', progression: 'Pause 2 s with the knee in, then an ankle weight' },
  aliases: ['Side plank knee tuck', 'Side plank knee drive', 'Forearm side plank knee pull'],
  muscles: { target: ['obliques_r', 'obliques_l', 'glute_med_r'], synergist: ['hip_flexors_l', 'core', 'quads_l'], stabilizer: ['serratus_r', 'ant_deltoid_r', 'post_deltoid_r', 'lats_r', 'adductors_r', 'quads_r', 'spinal_extensors_r'] },
  notes: { obliques_r: 'Bottom side: holds the hips up off the mat.', obliques_l: 'Top side: curls the pelvis toward the driving knee.', glute_med_r: 'Bottom hip: holds the pelvis up in the side plank.', hip_flexors_l: 'Drive the top knee forward.', core: 'Keeps the trunk still while the leg moves.', quads_l: 'Extend the knee as the leg returns.' },
  labels: { raise: 'Knee drives in', lower: 'Leg extends back', raise2: 'Knee drives in', lower2: 'Leg extends back' },
  cues: {
    setup: 'Lie on the right side, right elbow under the shoulder, legs straight and stacked, left hand on the hip.',
    lift: 'Breathe out and lift the hips until the body is one straight line.',
    raise: 'Keeping the hips up, drive the top knee forward toward the chest.',
    lower: 'Extend the leg back and stack it on the bottom leg without letting the hips drop.',
    down: 'Lower the hips to the mat; switch sides after the set.',
  },
  mistakes: [['Hips dropping as the knee moves', 'Press the forearm and bottom foot down and keep the hips lifted.'], ['Rolling forward', 'Keep the chest and hips stacked.'], ['Shoulder sinking', 'Push the mat away with the forearm.'], ['Rushing', 'Drive in and extend under control.']],
  kin: { 'Top leg': ['Top leg', 'Knee drives to about hip height, hip flexed about 90 degrees (clinical opinion)'] },
  safety: { regressions: ['Side plank hold.', 'Kneeling side plank.'], progressions: ['Side Plank Leg Lift.', 'More reps per side.'] },
});

const S = F.sidePlank({ feet: 'stack' });
const ph = F.phaseEnds(meta);
const FLEX_TOP = +(process.env.FLEX || 88), KNEE_TOP = +(process.env.KNEE || 100), ABD_ADD = +(process.env.ABD || 8);
// top leg: hip abduction from the stacked hold (feet together) to ABD_TOP, knee straight, ankle relaxed (toes forward)
// top leg: the knee drives forward (hip flexion to FLEX_TOP, knee to KNEE_TOP); a little abduction early so the top foot clears the bottom leg
const legUp = (p, f) => { const q = clone(p), h = q.ch.hip_l, k0 = q.ch.knee_l.flex, a = Math.sin(Math.PI * Math.min(1, f * 1.3) / 2); q.ch.hip_l = { flex: r1(h.flex + (FLEX_TOP - h.flex) * f), abd: r1(h.abd + ABD_ADD * a), rot: r1(h.rot) }; q.ch.knee_l = { flex: r1(k0 + (KNEE_TOP - k0) * Math.min(1, f * 1.15)) }; q.ch.ankle_l = { dorsi: r1(q.ch.ankle_l.dorsi + (10 - q.ch.ankle_l.dorsi) * f) }; q.ik.leg_l = Object.assign({}, q.ik.leg_l, { weight: f > 0 ? 0 : 1 }); return q; };
const hold = S.hold;
const N = 12, lift = [];
for (let i = 1; i < N; i++) lift.push(S.between(F.ease(i / N)));
const list = [[0, 'setup', S.setup], [ph.setup, 'setup']];
lift.forEach((p, i) => list.push([ph.setup + (ph.lift - ph.setup) * (i + 1) / N, `lift${i + 1}`, p]));
list.push([ph.lift, 'hold', hold]);
const up = [0.3, 0.7, 1].map((f) => legUp(hold, F.ease(f)));
const W2 = (p) => L.fk(p, S.contacts);
let minGap = 1e9; for (const f of [0.1, 0.2, 0.3, 0.5, 0.7, 1]) { const Wx = W2(legUp(hold, f)); minGap = Math.min(minGap, F.P.bottomOf(Wx, 'foot_l') - F.P.bottomOf(Wx, 'foot_r')); }
for (const [a, b, c] of [[ph.lift, ph.raise, ph.lower], [ph.lower, ph.raise2, ph.lower2]]) {
  list.push([a + (b - a) * 0.35, 'up1', up[0]], [a + (b - a) * 0.7, 'up2', up[1]], [b, 'top', up[2]], [b + (c - b) * 0.3, 'up2'], [b + (c - b) * 0.65, 'up1'], [c, 'hold']);
}
for (let i = N - 1; i >= 1; i--) list.push([ph.lower2 + (ph.down - ph.lower2) * (N - i) / N, `lift${i}`]);
list.push([ph.down, 'setup'], [ph.rest, 'setup']);
const { poses, keyframes } = F.timeline(list);
const ex = F.H.module_(meta, S.contacts, poses, keyframes);
const sw = F.P.sweep(ex, [{ joint: 'elbow_r', p: S.E }]);
const W = (n) => L.fk(poses[n], S.contacts);
const line = (Wx) => { const mid = (a, b) => V.scale(V.add(Wx[a].p, Wx[b].p), 0.5); return V.angle(V.sub(mid('shoulder_r', 'shoulder_l'), Wx.pelvis.p), V.sub(Wx.pelvis.p, Wx.ankle_r.p)); };
const set = F.H.setKin(ex), Wh = W('hold'), Wt = W('top');
const legAng = (Wx) => V.angle(V.sub(Wx.ankle_l.p, Wx.hip_l.p), V.sub(Wx.ankle_r.p, Wx.hip_r.p));
set('Body line', 'setup', 'Hips on the mat, trunk side-bent toward the ceiling'); set('Body line', 'peak', `${F.deg(line(Wh))} off straight (shoulders-pelvis vs pelvis-ankle) in the hold`);
set('Support', 'setup', 'Elbow on the mat under the shoulder, forearm pointing forward'); set('Support', 'peak', `Unchanged (elbow drift ${sw.drift} cm)`);
set('Top leg', 'setup', 'Stacked on the bottom leg'); set('Top leg', 'peak', `Hip flexion ${F.deg(poses.top.ch.hip_l.flex)}, knee ${F.deg(poses.top.ch.knee_l.flex)}: knee ${r1(Wt.knee_l.p[0] - Wt.hip_l.p[0])} cm in front of the hip`);
set('Tempo', 'setup', `${ph.setup} s resting`); set('Tempo', 'peak', '1.2 s lift; two knee drives of 0.9 s in and 0.9 s out; 1 s lower, 0.6 s rest');
console.log('  minGap', minGap.toFixed(1));
F.finish(ex, 'side-plank-single-knee-drive', { measure: 'rootTravel', bad: [sw.drift > 0.3 && `elbow drifts ${sw.drift}`].filter(Boolean) });
