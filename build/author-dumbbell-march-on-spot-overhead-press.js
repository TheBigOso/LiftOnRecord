// Dumbbell March on Spot Overhead Press:
// standing tall with dumbbells at the shoulders, palms forward. Lift the right knee to about hip height while
// pressing both dumbbells overhead, put the foot down as the dumbbells come back to the shoulders, then the same with the
// left knee. The stance foot stays planted (leg contact); the lifting leg leaves its contact (weight 0) and is driven by
// its channels from the fitted standing pose to the knee-up pose (b8-22.js kneeUp). Press path: b4-shoulders2.js
// pressKeys. Alternating; both sides authored in one loop.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const F = require('./families/b3-shoulders');
const S = require('./families/b4-shoulders2');
const B = require('./families/b8-22');
const ID = 'dumbbell-march-on-spot-overhead-press';
const meta = require('./families/b8-22-meta').write(ID);

const st = F.standing({ stance: 11, knee: 6 });
st.pose.ch.spine_l5 = { rot: 0, flex: 1, latFlex: 0 };
const FS = { a0: 0, a1: 0.33, a2: 0.67, a3: 1 };
const arms = S.pressKeys(st.pose, FS, { plane: 30, elev0: 82 });
const poses = {};
const withArms = (p, a) => { const q = clone(p); for (const j of ['shoulder', 'elbow', 'wrist', 'sc']) for (const s of ['r', 'l']) q.ch[`${j}_${s}`] = clone(a.ch[`${j}_${s}`]); return q; };
for (const [n, f] of Object.entries(FS)) {
  poses[`r${n}`] = withArms(f > 0 ? B.kneeUp(st.pose, 'r', { hip: 85, knee: 90, shift: 2, f }) : st.pose, arms.poses[n]);
  poses[`l${n}`] = withArms(f > 0 ? B.kneeUp(st.pose, 'l', { hip: 85, knee: 90, shift: 2, f }) : st.pose, arms.poses[n]);
}
const P = B.ph(meta);
const seg = (side, t0, t1, up) => ['a0', 'a1', 'a2', 'a3'].map((n, i) => ({ t: +(t0 + (t1 - t0) * (up ? i : 3 - i) / 3).toFixed(3), pose: `${side}${n}` }));
const keyframes = [{ t: 0, pose: 'ra0' }, ...seg('r', P.right.start, P.right.end, true).slice(0), ...seg('r', P.down1.start, P.down1.end, false).sort((a, b) => a.t - b.t).slice(1),
  ...seg('l', P.left.start, P.left.end, true).slice(1), ...seg('l', P.down2.start, P.down2.end, false).sort((a, b) => a.t - b.t).slice(1)];
// make times strictly increasing and unique
const kf = []; for (const k of keyframes) { if (kf.length && k.t <= kf[kf.length - 1].t) continue; kf.push(k); }
const ex = H.module_(meta, st.contacts, poses, kf);
ex.props = clone(F.DUMBBELLS);
const rep = F.scan(ex, { planted: [] });
F.gate(ID, rep);
B.fit(ex, 'hipFlexion', 4);
const Wb = L.fk(poses.ra0, st.contacts), Wt = L.fk(poses.ra3, st.contacts), set = H.setKin(ex);
set('Shoulder elevation', 'setup', `≈${Math.round(S.humElev(Wb))}°`); set('Shoulder elevation', 'peak', `≈${Math.round(S.humElev(Wt))}° with the knee up`);
set('Hip flexion', 'setup', 'both feet down'); set('Hip flexion', 'peak', `${poses.ra3.ch.hip_r.flex}° (thigh about level), knee ${poses.ra3.ch.knee_r.flex}°`);
set('Elbow flexion', 'setup', `≈${Math.round(S.elbowAng(Wb))}°`); set('Elbow flexion', 'peak', `≈${Math.round(S.elbowAng(Wt))}°`);
set('Tempo', 'setup', 'Pause 0.5 s'); set('Tempo', 'peak', '1.1 s knee up and press, 1.0 s down and lower, each side');
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify({ err: arms.err, ...rep })} kf ${kf.map((k) => k.t + k.pose).join(' ')}`);
