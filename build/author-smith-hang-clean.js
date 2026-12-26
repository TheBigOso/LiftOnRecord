// Smith Hang Clean: the authored free-barbell
// module barbell-hang-power-clean turned into a Smith machine move (rail 8 degrees from vertical; the body shifts fore-aft over
// the planted feet by 60 percent of the free bar's distance from the rail line (dropping
// a little where needed so the legs keep their length), then gear-g3lower.js smithify, mode 'arms'): from the hang
// above the knees, jump and shrug, pull the elbows high and turn them over to catch the bar on the front of the shoulders
// in a quarter squat, stand, and lower to the thighs. The guide-rail line is fitted to the free-bar path and every dense key
// is corrected so the hands' midpoint sits on the rail line (the bar rides straight up the rails instead of looping).
// Same body motion, timing, stance and grip as the base otherwise. Bilateral.
const G = require('./families/gear-g3lower');
const X = require('./families/b8-01');
X.meta({
  id: 'smith-hang-clean', name: 'Smith Hang Clean', base: 'barbell-hang-power-clean',
  url: '',
  aliases: ['Smith machine hang clean', 'Smith hang power clean'],
  set: {
    'exercise.equipment': ['Smith machine'],
    'exercise.safety.cautions': ['Learn the clean with an empty bar or a dowel under coaching first.', 'The rails fix the bar path, so stand where the bar runs close to the body; the Smith version teaches the shrug and turnover but not the free bar path.', 'Wrist or elbow pain in the rack: widen the grip or work on mobility first.', 'Stop if sharp pain, numbness, tingling or giving-way occurs.', 'Muscle glow colours and activation curves are illustrative, not measured EMG.'],
  },
  cues: ['Stand tall under the Smith bar, overhand grip just outside the thighs, arms long, feet hip width.', 'Push the hips back and slide the bar to just above the knees; shoulders over the bar, back flat.', 'Jump: drive the hips through, rise onto the toes and shrug; pull yourself under with the elbows high and fast round to the front.', 'Catch the bar on the front of the shoulders in a quarter squat, elbows up, then stand tall.', 'Drop the elbows, lower the bar down the rails to the thighs under control and stand tall for the next rep.'],
});
// hybrid: the body first takes a share of the correction (root shifted fore-aft over the planted feet by FR of the bar's
// horizontal distance from the rail line), then the arms are re-solved onto the line (smithify mode 'arms')
const L = require('./lib'), EQ = require('./families/equip');
const FR = +(process.env.FR ?? 0.6), FRJ = +(process.env.FRJ ?? 0.6), INC = 8, X0 = +(process.env.X0 ?? 6.2);
const base = G.fromBase('barbell-hang-power-clean'), rs = G.resample(base, 0.1);
const slope = Math.tan(INC * Math.PI / 180);
const tOf = {}; for (const k of rs.keyframes) if (tOf[k.pose] == null) tOf[k.pose] = k.t;
const ramp = (t) => { const a = Math.min(1, Math.max(0, (t - 1.1) / 0.2)), b = Math.min(1, Math.max(0, (2.0 - t) / 0.2)); return Math.min(a, b); }; // 1 in the jump (clean phase)
for (const [k, p] of Object.entries(rs.poses)) { const W = L.fk(p, base.contacts), c = EQ.barAt(W, 'bar').c, dx = X0 + slope * c[1] - c[0]; const fr = FR + (FRJ - FR) * ramp(tOf[k] ?? 0), sx = fr * dx;
  // keep the hip-to-ankle length of the legs (the root drops a little instead of the legs stretching)
  let ny = 1e9; for (const sd of ['r', 'l']) { const A = p.ik && p.ik[`leg_${sd}`] && p.ik[`leg_${sd}`].target; if (!A) continue; const Hp = W[`hip_${sd}`].p, d0 = L.V.len(L.V.sub(Hp, A)), hx = Hp[0] + sx - A[0], dz = Hp[2] - A[2]; ny = Math.min(ny, A[1] + Math.sqrt(Math.max(0, d0 * d0 - hx * hx - dz * dz)) - Hp[1]); }
  p.root.pos[0] = +(p.root.pos[0] + sx).toFixed(2); if (ny < 0) p.root.pos[1] = +(p.root.pos[1] + ny).toFixed(2); }
base.poses = rs.poses; base.keyframes = rs.keyframes;
X.smithFromEx('smith-hang-clean', base, { mode: 'arms', incline: INC, x: X0, dt: 0.03, fail: { barBody: -0.5, width: 1.4 } });
