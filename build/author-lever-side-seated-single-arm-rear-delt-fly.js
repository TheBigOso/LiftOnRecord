// Machine Side Seated Single Arm Rear Delt Fly: seated
// side-on to a rear-delt / pec deck machine (prop kind 'lever_machine', type pec_deck re-fitted: one lever arm with a
// vertical handle hanging from an overhead axle lined up over the right shoulder, the frame and stack on the athlete's
// left), feet flat, left hand resting on the left thigh. The right arm reaches across the chest at shoulder height, elbow
// soft, and sweeps out and back until it is in line with the shoulders, then returns across under control. Authored on the
// right arm (the player mirrors it). Family build/families/b7-02.js sideFly.
const L = require('./lib');
const { r1 } = L;
const G3 = require('./families/gear-g3m');
const F = require('./families/b7-02');
const meta = require('./meta/lever-side-seated-single-arm-rear-delt-fly.json');

const R = F.sideFly(meta, { planeStart: 118, planeTurn: -6, elbow: 12 });
const { set, rep, M } = R, d = G3.deg;
set('Horizontal abduction', 'setup', `Shoulder plane ${d(R.poses.top.ch.shoulder_r.plane)}, the hand across in front of the left shoulder`); set('Horizontal abduction', 'peak', `Shoulder plane ${d(R.poses.bottom.ch.shoulder_r.plane)}, the arm in line with the shoulders`);
set('Elbow', 'setup', `${d(R.poses.top.ch.elbow_r.flex)} (soft bend)`); set('Elbow', 'peak', 'Unchanged');
set('Shoulder elevation', 'setup', `${d(R.poses.top.ch.shoulder_r.elev)} (arm at shoulder height)`); set('Shoulder elevation', 'peak', 'Unchanged');
set('Lever', 'setup', `One axle over the right shoulder (${M.P.pivot[0]}, ${M.P.pivot[2]} cm); machine on the athlete's left`); set('Lever', 'peak', `Arm turns ${Math.abs(R.A1)}°; handle within ${rep.arms.arm_r.offArc} cm of the hand`);
set('Tempo', 'setup', 'Pause 0.5 s across the body'); set('Tempo', 'peak', '1.3 s out, 0.5 s squeeze, 2 s back');
G3.fillDash(R.ex);
console.log(G3.summary('Machine Side Seated Single Arm Rear Delt Fly', { ...R, worstGrip: 0 }));
