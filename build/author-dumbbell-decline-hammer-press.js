// Dumbbell Decline Hammer Press:
// lying on a 25-degree decline bench (gear pack decline_bench), feet hooked under the roller, a dumbbell in each hand with
// a neutral grip (palms facing, handles along the body). The dumbbells lower beside the lower chest with the elbows tucked
// about 30 degrees from the trunk, pause, and press straight back up over the lower chest. Bilateral. Built by
// g3-benches.declineArms (grip targets on the press path, palm and thumb wishes).
const L = require('./lib');
const { V } = L;
const G = require('./families/g3-benches');
const meta = require('./meta/dumbbell-decline-hammer-press.json');
const FS = [0, 0.25, 0.5, 0.75, 1], names = FS.map((f, i) => `k${i}`);
const GZT = +(process.env.GZT ?? 15), GZB = +(process.env.GZB ?? 22), UP = +(process.env.UP ?? 10);
const keys = (c) => {
  const out = {}, bot = c.T6([c.chestTop + UP, -8, 0]); bot[2] = GZB;
  const dTop = c.gripReach(8), topX = bot[0], dz = GZT - c.S[2], dx = topX - c.S[0], top = [topX, c.S[1] + Math.sqrt(dTop * dTop - dx * dx - dz * dz), GZT];
  FS.forEach((f, i) => { // f = 0 at the top (arms straight), 1 at the bottom
    const g = V.lerp(top, bot, f), E = V.add(g, [0, -L.FA * 0.9, 9]);
    out[names[i]] = { g, palm: [0, 0, -1], thumb: c.head, elbow: f > 0.3 ? E : undefined, wElbow: 0.4 };
  });
  return out;
};
const rows = (set, c, poses, W) => {
  const el = (Wx) => 180 - V.angle(V.sub(Wx.shoulder_r.p, Wx.elbow_r.p), V.sub(Wx.wrist_r.p, Wx.elbow_r.p));
  const tuck = (Wx) => V.angle(V.sub(Wx.elbow_r.p, Wx.shoulder_r.p), c.head.map((v) => -v));
  set('Elbow flexion', 'setup', `${G.dg(el(W('k0')))} (arms straight)`); set('Elbow flexion', 'peak', `${G.dg(el(W('k4')))} beside the lower chest`);
  set('Grip', 'setup', `Neutral (palms facing), hands ${2 * GZT} cm apart at the top`); set('Grip', 'peak', `Neutral, ${2 * GZB} cm apart at the bottom; upper arm ${G.dg(tuck(W('k4')))} from the line to the feet`);
  set('Decline', 'setup', '25° decline, head low, feet hooked'); set('Decline', 'peak', 'Body still on the board');
};
module.exports = { ex: G.declineArms(meta, { item: 'dumbbells', keys, kf: G.kfDownUp(meta, names, FS), rows }) };
