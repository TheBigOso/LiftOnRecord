// Barbell Decline Bent Arm Pullover:
// lying on a 25-degree decline bench (gear pack decline_bench), feet hooked under the roller, a barbell held
// with an overhand grip (grip points 42 cm apart) above the lower face with the elbows bent about 90 degrees, upper arms
// angled toward the feet. Keeping the elbows bent (opening only to about 75 degrees), the upper arms swing back over the
// head until they are angled well past the head and the bar is behind and below the top of the head, then pull back over
// the chest. Each key places the elbow (upper arm angle phi from vertical, toward the head) and the grip point on the arm
// chain; g3-benches.declineArms solves both hands onto the bar at a constant width (grip 'bar'). Bilateral.
const L = require('./lib');
const { V, R } = L;
const G = require('./families/g3-benches');
const meta = require('./meta/barbell-decline-bent-arm-pullover.json');
const FS = [0, 0.2, 0.4, 0.6, 0.8, 1], GW = 42, names = FS.map((f, i) => `k${i}`), UA = 24.4;
const PHI0 = +(process.env.PHI0 ?? -35), PHI1 = +(process.env.PHI1 ?? 72), E0 = +(process.env.E0 ?? 92), E1 = +(process.env.E1 ?? 76);
const keys = (c) => {
  const out = {}, headH = [-1, 0, 0], dir = (a) => V.add(V.scale(c.up, Math.cos(a * R.DEG)), V.scale(headH, Math.sin(a * R.DEG)));
  FS.forEach((f, i) => {
    const phi = PHI0 + (PHI1 - PHI0) * f, E = E0 + (E1 - E0) * f, d = c.gripReach(E);
    // forearm-to-grip length from the measured reach (law of cosines), then the grip point on the arm chain
    const ce = Math.cos(E * R.DEG), fr = -UA * ce + Math.sqrt(Math.max(1, UA * UA * ce * ce - (UA * UA - d * d)));
    const S0 = [c.S[0], c.S[1], GW / 2 + 2];
    const el = V.add(S0, V.scale(dir(phi), UA)), g0 = V.add(el, V.scale(dir(phi + E), fr));
    const g = [g0[0], g0[1], GW / 2];
    const fa = dir(phi + E), palm = V.scale([fa[1], -fa[0], 0], -1); // palm faces away from the face side of the forearm
    out[names[i]] = { g, palm: V.add(V.scale([1, 0, 0], Math.cos((phi + E) * R.DEG)), V.scale(c.up, Math.sin((phi + E) * R.DEG))), thumb: [0, 0, -1], elbow: [el[0], el[1], GW / 2 + 4], wElbow: 0.8 };
    void palm;
  });
  return out;
};
const rows = (set, c, poses, W) => {
  const fl = (Wx) => V.angle(V.sub(Wx.elbow_r.p, Wx.shoulder_r.p), [0, 1, 0]);
  const n1 = names[names.length - 1];
  set('Shoulder flexion', 'setup', `Upper arms ${G.dg(fl(W('k0')))} from vertical, angled toward the feet, bar above the lower face`); set('Shoulder flexion', 'peak', `${G.dg(fl(W(n1)))} from vertical, past the head`);
  set('Elbow', 'setup', G.dg(poses.k0.ch.elbow_r.flex)); set('Elbow', 'peak', `${G.dg(poses[n1].ch.elbow_r.flex)} (kept bent)`);
  set('Muscles', 'setup', 'Lats and chest lengthen as the bar goes behind the head'); set('Muscles', 'peak', 'Both pull the bar back over the chest');
};
module.exports = { ex: G.declineArms(meta, { item: 'barbell', grip: 'bar', keys, kf: G.kfDownUp(meta, names, FS), rows }) };
