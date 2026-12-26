// Barbell Incline Rear Delt Row:
// adjustable bench at 40 degrees, straddling the seat with the chest on the pad, chin just over the top, the balls of the
// feet planted behind (the body solve of author-chest-supported-dumbbell-row.js). Wide overhand grip (palms back, right
// thumb in; 72 cm between the handle centres); the bar hangs from straight arms in front of the pad, then is rowed up with
// the elbows flared out to the sides, about level with the shoulders, so the upper arms travel out and back (horizontal
// abduction) and the rear deltoids and upper back do the work; the bar stops just under the pad near the upper chest;
// squeeze; lower slowly. The chest stays on the pad. b6-02.js inclineRow (top point found along the bar path against the
// bench solids, arms by b5-bbhinge.js barArms from the top down) with the elbow target out at shoulder level. Bilateral.
const L = require('./lib');
const W6 = require('./families/b6-02');
const H = require('./families/hips');
const meta = require('./meta/barbell-incline-rear-delt-row.json');
const ENV = (k, d) => +(process.env[k] ?? d);
const GW = ENV('GW', 72);
const r = W6.inclineRow(meta, { name: 'Barbell Incline Rear Delt Row', gw: GW, thumb: [0, 0, -1], elbow: [ENV('EU', -4), ENV('EZ', 26)], back: ENV('BK', -0.1), slack: ENV('SL', -1), dx: ENV('DX', 12), pron: ENV('PR', 150), guesses: [[90, 80, 0, 10, 150], [70, 70, -20, 20, 170], [100, 90, 20, 10, 130]] });
// the family's row text says underhand: restate it for the wide overhand grip
const set = H.setKin(r.ex), N = Object.keys(r.poses).length - 1, Wb = L.fk(r.poses.r0, r.ex.contacts), Wt = L.fk(r.poses[`r${N}`], r.ex.contacts);
const el = (W) => 180 - L.V.angle(L.V.sub(W.shoulder_r.p, W.elbow_r.p), L.V.sub(W.wrist_r.p, W.elbow_r.p));
set('Elbow flexion', 'setup', `≈${Math.round(el(Wb))}°, wide overhand grip, ${GW} cm between the handle centres, arms hanging in front of the pad`);
set('Elbow flexion', 'peak', `≈${Math.round(el(Wt))}°, elbows flared ${L.r1(Wt.elbow_r.p[2] - Wt.shoulder_r.p[2])} cm out from the shoulders; upper arm ≈${Math.round(L.V.angle(L.V.sub(Wt.elbow_r.p, Wt.shoulder_r.p), [0, 0, 1]))}° from straight out to the side`);
L.write(r.ex);
