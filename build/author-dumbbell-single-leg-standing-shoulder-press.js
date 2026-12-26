// Dumbbell Single Leg Standing Shoulder Press:
// balance on the left leg (planted leg contact, knee soft) with the right knee lifted to hip height
// (thigh about level, knee bent about 90 degrees, right leg free), dumbbells at the shoulders, palms forward. Press both
// dumbbells overhead (about 1.5 s), short lockout, lower in about 2 s; the trunk and the lifted leg stay still. The press
// path is the shared standing press (b4-shoulders2.js pressKeys). Authored standing on the left leg; the player mirrors.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const F = require('./families/b3-shoulders');
const S = require('./families/b4-shoulders2');
const B = require('./families/b8-22');
const ID = 'dumbbell-single-leg-standing-shoulder-press';
const meta = require('./families/b8-22-meta').write(ID);

const st = F.standing({ stance: 11, knee: 7 });
st.pose.ch.spine_l5 = { rot: 0, flex: 1, latFlex: 0 };
const base = B.kneeUp(st.pose, 'r', { hip: 88, knee: 95, shift: 3 });
const { poses, err } = S.pressKeys(base, { bottom: 0, p25: 0.25, p50: 0.5, p75: 0.75, top: 1 }, { plane: 30, elev0: 82 });
poses.topHold = clone(poses.top); poses.topHold.ch.elbow_r.flex = poses.topHold.ch.elbow_l.flex = r1(poses.top.ch.elbow_r.flex + 2);
const P = B.ph(meta);
const keyframes = [{ t: 0, pose: 'bottom' }, { t: P.press.start, pose: 'bottom' }, { t: 1.2, pose: 'p25' }, { t: 1.55, pose: 'p50' }, { t: 1.9, pose: 'p75' }, { t: P.top.start, pose: 'top' },
  { t: P.top.end, pose: 'topHold' }, { t: 3.25, pose: 'p75' }, { t: 3.75, pose: 'p50' }, { t: 4.2, pose: 'p25' }, { t: P.reset.start, pose: 'bottom' }, { t: P.reset.end, pose: 'bottom' }];
const ex = H.module_(meta, st.contacts, poses, keyframes);
ex.props = clone(F.DUMBBELLS);
const rep = F.scan(ex, { planted: ['leg_l'] });
F.gate(ID, rep);
B.fit(ex, 'hipFlexion', 4);
const Wb = L.fk(poses.bottom, st.contacts), Wt = L.fk(poses.top, st.contacts), set = H.setKin(ex);
set('Shoulder elevation', 'setup', `≈${Math.round(S.humElev(Wb))}° (upper arm vs trunk)`); set('Shoulder elevation', 'peak', `≈${Math.round(S.humElev(Wt))}°`);
set('Elbow flexion', 'setup', `≈${Math.round(S.elbowAng(Wb))}°, forearm vertical`); set('Elbow flexion', 'peak', `≈${Math.round(S.elbowAng(Wt))}°`);
set('Lifted leg', 'setup', `right hip ${base.ch.hip_r.flex}°, knee ${base.ch.knee_r.flex}°, foot ${r1(Wb.ankle_r.p[1])} cm up`); set('Lifted leg', 'peak', 'unchanged');
set('Stance', 'setup', `left knee ≈${Math.round(H.kneeOf(Wb, 'l'))}°, pelvis 3 cm over the left foot`); set('Stance', 'peak', 'unchanged');
set('Tempo', 'setup', 'Balance 0.8 s'); set('Tempo', 'peak', '1.5 s up, 0.4 s lockout, 2.0 s down');
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify({ err, ...rep })} measure ${JSON.stringify(ex.checks.measure)}`);
