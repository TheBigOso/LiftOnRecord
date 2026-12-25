// Smith Squat to Bench:
// the Smith back squat of author-smith-squat.js (bar on the upper traps, vertical rails, feet
// a little in front of the bar line, both feet planted) squatting down to a flat bench placed lengthwise behind the heels.
// The bench height is set from the loop: its top sits at the lowest point of the buttocks at the bottom, so the glutes
// just touch it (a light touch, no sitting back or relaxing), then the bar is driven back up the rails. Same timing, stance,
// grip and Smith set-up as the source module. Bilateral. Family build/families/b8-29.js.
const L = require('./lib');
const { R, V, rig, r1, clone } = L;
const F = require('./families/b8-29');
const DB = require('./families/dumbbell');
const SG = require('./families/gear-smith');
const meta = F.meta('smith-squat', {
  id: 'smith-squat-to-bench', name: 'Smith Squat to Bench', url: '',
  aliases: ['Smith machine box squat', 'Smith squat to a bench', 'Smith bench squat'],
  exercise: { equipment: ['Smith machine', 'Flat bench'] },
  cues: [
    'Bar on the upper traps, hands just outside the shoulders, feet a little in front of the bar and a little wider than the hips; a flat bench lengthwise behind the heels. Unhook the bar by turning it off the pegs.',
    'Big breath, brace, then sit down and back toward the bench while the rails carry the bar straight down; chest tall.',
    'Touch the bench lightly with the glutes: stay braced and keep the weight on the feet, do not sit down or rock back.',
    'Push the floor away and drive the bar straight up the rails, knees out over the toes; breathe out past the hardest part.',
    'Stand tall, new breath and brace. After the last rep, turn the bar back onto the pegs.',
  ],
  mistakes: [['Sitting down and relaxing on the bench', 'Only brush the bench; keep the brace and the weight on the feet.'], ['Rocking back off the bench to stand up', 'Drive straight up with the chest tall; lighten the load.'], ['Bench too low or too far back', 'Set it so the glutes touch with the thighs about parallel, just behind the heels.'], ['Knees caving in on the way up', 'Push the knees out over the toes.']],
});
const ex = F.K9.rebase(F.read('smith-squat'), meta, { keepTimeline: true });
ex.timeline.phases = meta.timeline.phases.map((p) => Object.assign({}, p));
ex.timeline.phases[2].label = 'Glutes touch the bench';
// depth: the descent and the rise are time-warped so the lowest point of the buttocks stops at bench height (a standard
// 43 cm flat bench), i.e. the source squat cut short where the glutes reach the bench
const BENCH_H = +(process.env.BH ?? 43);
const butLow = (W) => Math.min(...['buttock_r', 'buttock_l'].map((id) => { const g = R.shapeWorld(W, rig.shapes.find((s) => s.id === id)); return g.c[1] - Math.hypot(g.axes[0][1], g.axes[1][1], g.axes[2][1]); }));
const tl0 = R.buildTimeline(ex), at = (t) => R.evalPose(rig, tl0.pose(t), ex.contacts);
const cross = (a, b) => { let lo = a, hi = b; const down = butLow(at(a)) > butLow(at(b)); for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2, y = butLow(at(m)); if ((y > BENCH_H) === down) lo = m; else hi = m; } return (lo + hi) / 2; };
const t1 = cross(0.8, 2.8), t2 = cross(3.2, 4.4);
const warp = (t) => (t <= 0.8 ? t : t <= 2.8 ? 0.8 + ((t - 0.8) * (t1 - 0.8)) / 2.0 : t <= 3.2 ? t1 + ((t - 2.8) * (t2 - t1)) / 0.4 * 0 : t <= 4.4 ? t2 + ((t - 3.2) * (4.4 - t2)) / 1.2 : t);
const poses = {}, keyframes = []; let n = 0;
for (let i = 0; i <= 60; i++) { const t = +(i * 0.1).toFixed(2); const nm = `k${n++}`; poses[nm] = F.round(clone(tl0.pose(warp(t)))); keyframes.push({ t, pose: nm }); }
ex.poses = poses; ex.keyframes = keyframes;
const tl = R.buildTimeline(ex);
let low = { y: 1e9 };
for (let i = 0; i <= 600; i++) { const t = (i / 600) * ex.timeline.duration, W = R.evalPose(rig, tl.pose(t), ex.contacts); for (const id of ['buttock_r', 'buttock_l']) { const g = R.shapeWorld(W, rig.shapes.find((s) => s.id === id)), y = g.c[1] - Math.hypot(g.axes[0][1], g.axes[1][1], g.axes[2][1]); if (y < low.y) low = { y: +y.toFixed(2), x: +g.c[0].toFixed(1), t: +t.toFixed(2) }; } }
const TOP = r1(low.y - 0.2);
const bx = r1(low.x - 4);  // seat centre a little behind the lowest buttock point
const bench = DB.bench({ x: bx, seat: 40, height: TOP, width: 30, angle: 0, back: 60, side: -1 });
ex.props = [...ex.props, bench.prop];
ex.props[0].params.safetyY = Math.floor(R.evalPose(rig, tl.pose(3.0), ex.contacts) && require('./families/equip').barAt(R.evalPose(rig, tl.pose(3.0), ex.contacts), 'bar').c[1] - 4);
// the bench must stay clear of the legs (calves / thighs) and the buttocks may only touch it
const EQ = require('./families/equip');
let pen = { d: 1e9 };
for (let i = 0; i <= 300; i++) {
  const t = (i / 300) * ex.timeline.duration, W = R.evalPose(rig, tl.pose(t), ex.contacts);
  for (let x = bx - 20 - 60; x <= bx + 20; x += 2) for (let z = -15; z <= 15; z += 3) {
    const p = [x, TOP - 0.3, z];
    for (const id of ['buttock_r', 'buttock_l', 'thigh_r', 'thigh_l', 'calf_r', 'calf_l', 'shank_r', 'shank_l', 'hand_r', 'hand_l']) { const d = EQ.pointShape(W, p, id); if (d < pen.d) pen = { d: +d.toFixed(2), id, t: +t.toFixed(2) }; }
  }
}
const sw0 = () => { const W = R.evalPose(rig, tl.pose(3.0), ex.contacts); return r1(EQ.barAt(W, 'bar').c[1]); };
const t1b = () => 3.0;
const trunkAt = (tl, t) => { const W = R.evalPose(rig, tl.pose(t), ex.contacts); return V.angle(V.sub(W.neck_c7.p, W.pelvis.p), [0, 1, 0]); };
const set = (m, f, v) => F.K9.setKin(ex, m, f, v);
F.K9.measureRange(ex, meta, { pad: 6 });
set('Knee flexion', 'peak', `≈${Math.round(F.K9.peakMeasure(ex))}° with the glutes on the bench`);
set('Bar path', 'peak', `${sw0()} cm at the bottom with the glutes on the bench; bar on the rail line`);
set('Trunk inclination', 'peak', `≈${Math.round(trunkAt(tl, t1b()))}° forward of vertical on the bench`);
const sw = SG.sweep(ex, { ...SG.smith({ x: ex.props[0].center[0], incline: ex.props[0].params.incline || 0, plates: ex.props[0].params.plates ?? 1, plateD: ex.props[0].params.plateD ?? 45 }), barMin: 0, barMax: 999 }, { planted: ['leg_r', 'leg_l'] });
console.log(`Smith Squat to Bench: wrote ${L.write(ex)}\n  bench top ${TOP} seat x ${bx} (lowest buttock ${JSON.stringify(low)}) penetration ${JSON.stringify(pen)}\n  sweep ${JSON.stringify(sw)}`);
if (pen.d < -0.6) { console.error('FAIL: bench through the body'); process.exitCode = 1; }
