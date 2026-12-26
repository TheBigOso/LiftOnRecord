// Kettlebell Neutral Grip Bench Press:
// lying on a flat bench, glutes on the seat, upper back and head on the pad, feet planted. A kettlebell in each hand with a
// neutral grip (palms facing), the bells resting on the outside of the forearms (grip 'rack': the bell behind the back of the
// hand), elbows tucked about 30 degrees; lower beside the lower chest and press straight up over the shoulders. Bilateral.
// The press path is the dumbbell lying hammer press's (b6-04.js benchPress); the kettlebells replace the dumbbells.
const L = require('./lib');
const { r1 } = L;
const F = require('./families/b6-04');
const H = require('./families/hips');
const T = require('./families/b7-10');
const meta = require('./meta/kettlebell-neutral-grip-bench-press.json');
const { ex, m } = F.benchPress(meta, { angle: 0, flare: 30, dip: 16, topTilt: [0.03, 1, 0.06], axAt: F.AX.neutral, label: 'Kettlebell Neutral Grip Bench Press (dumbbell path)', kin: (set, mm) => {
  const { W0, T: Tt } = mm, d = F.d0;
  set('Grip', 'setup', 'Neutral: palms facing, bells on the outside of the forearms'); set('Grip', 'peak', 'Neutral beside the chest');
  set('Elbow flexion', 'setup', `${d(mm.elbowTop)} (arms straight, not locked)`); set('Elbow flexion', 'peak', `${d(mm.elbowBot)} at the bottom`);
  set('Elbow tuck', 'setup', 'Arms vertical over the shoulders'); set('Elbow tuck', 'peak', `${d(mm.flare)} from the trunk at the bottom; upper arm ${d(mm.dip)} below the back plane`);
  set('Knee flexion', 'setup', `${d(H.kneeOf(W0, 'r'))}, feet ${2 * mm.foot[2]} cm apart`); set('Knee flexion', 'peak', 'Unchanged (feet planted)');
  set('Tempo', 'setup', `Top ${Tt.h} s`); set('Tempo', 'peak', `${r1(Tt.b - Tt.h)} s down, ${r1(Tt.p - Tt.b)} s pause, ${r1(Tt.r - Tt.p)} s up, ${r1(Tt.D - Tt.r)} s at the top`);
} });
ex.props = ex.props.filter((p) => p.kind !== 'dumbbell').concat([T.kbRack('r'), T.kbRack('l')]);
T.finishRef(ex);
const sc = T.holdScan(ex, [{ type: 'rack', side: 'r' }, { type: 'rack', side: 'l' }]);
// bells clear of each other
const tl = L.R.buildTimeline(ex); let gap = 1e9;
for (let i = 0; i <= 200; i++) { const W = L.R.evalPose(L.rig, tl.pose(ex.timeline.duration * i / 200), ex.contacts); const a = T.bellOf(W, { type: 'rack', side: 'r' }), b = T.bellOf(W, { type: 'rack', side: 'l' }); gap = Math.min(gap, L.V.len(L.V.sub(a.c, b.c)) - a.r - b.r); }
console.log(`Kettlebell Neutral Grip Bench Press: wrote ${L.write(ex)}\n  ${JSON.stringify(sc)} gap ${gap.toFixed(1)}`);
T.gate('kettlebell-neutral-grip-bench-press', sc, { extra: [gap < 0.5 && `bells touch (${gap.toFixed(1)})`] });
