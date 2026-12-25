// Barbell Wide Pullover:
// lying along a flat bench with the head near its end, glutes on the seat, feet planted.
// A straight barbell held overhand with a wide grip (handle centres about 80 cm apart, outside the shoulders), arms straight
// over the chest with a small fixed elbow bend. The bar travels in a long arc over and past the head until the arms are about
// in line with the body, pauses in the stretch, and is pulled back over the chest. Bilateral. Same construction as the EZ bar
// straight-arm pullover author (b3-chest benchBase, gear-bars armTo onto grip points on the arc, the left arm mirrored), with a
// straight bar (no camber) and the wide grip; barbell clearance and grip width from barbell.js / b5-extra.
const L = require('./lib');
const { V, R, r1, clone } = L;
const C = require('./families/b3-chest');
const G = require('./families/gear-bars');
const T = require('./families/b7-10');
const GG = require('./families/b8-42');
const meta = GG.mkMeta('ez-bar-lying-straight-arms-pullover', {
  id: 'barbell-wide-pullover', name: 'Barbell Wide Pullover', url: '',
  aliases: ['Wide-grip barbell pullover', 'Barbell straight-arm pullover (wide grip)', 'Lying wide-grip barbell pullover'],
  exercise: { equipment: ['Barbell', 'Flat bench'], bodyPart: 'Back', secondaryBodyParts: ['Chest', 'Upper arms'] },
  labels: ['Bar over the chest, wide grip'],
  cues: [
    'Lie along a flat bench, feet planted; hold a barbell over the chest with a wide overhand grip (hands well outside the shoulders), arms straight.',
    'Breathe in and lower the bar in a long arc behind the head, arms straight, until the arms are about in line with the body.',
    'Pause in the stretch with the ribs down and the lower back on the bench.',
    'Breathe out and pull the bar back over the chest with straight arms.',
    'Hold over the chest and repeat.',
  ],
  mistakes: [
    ['Bending the elbows to lower further', 'Keep the small elbow bend fixed; the shoulders do the work.'],
    ['Arching the lower back in the stretch', 'Keep the ribs down; stop where the back starts to arch.'],
    ['Lowering too fast', 'Lower over about two seconds; control the stretch.'],
    ['Grip too narrow for a straight bar', 'Hands well outside the shoulders so the bar clears the head.'],
    ['Hitting the head', 'Keep the arms straight and lower in a wide arc past the head.'],
  ],
  safety: { cautions: ['Start with an empty bar or a light one: the long lever loads the shoulders in the stretch.', 'Shoulder pain overhead: shorten the range (clinical opinion).', 'Have a spotter hand you the bar, or start from the floor with a light bar.', 'Stop if sharp pain, numbness or tingling occurs.'], regressions: ['Dumbbell straight-arm pullover.', 'EZ bar pullover.'], progressions: ['Heavier bar in small steps.', 'Pause longer in the stretch.', 'Decline barbell pullover.'] },
});

const { B, base, contacts, foot } = C.benchBase(0, { hipX: 2 });
const W0 = L.fk(base, contacts), S = W0.shoulder_r.p, GW = +(process.env.GW ?? 80), FLEX = 8, BOT = +(process.env.BOT ?? 96);
const reach = (() => { const q = clone(base); q.ch.elbow_r = { flex: FLEX }; q.ch.wrist_r = { pron: 0, flex: 0, dev: 0 }; const W = L.fk(q); return V.len(V.sub(G.handFrame(W, 'r', 'bar').p, W.shoulder_r.p)) - 0.5; })();
const cam = 0; // straight bar
let guess = null, worst = 0;
// f = 0 bottom ... 1 top; th = arm angle from vertical toward the head
function key(f) {
  const th = (BOT - (BOT - 2) * f) * R.DEG, dir = [-Math.sin(th), Math.cos(th), 0];
  const p = clone(base); p.ch.sc_r = { protract: r1(-6 + 10 * f), elevate: r1(-2 + 26 * (1 - f)) };
  const Sx = L.fk(p, contacts).shoulder_r.p;
  const dz = GW / 2 - Sx[2], g = V.add([Sx[0], Sx[1], GW / 2], V.scale(dir, Math.sqrt(Math.max(1, reach * reach - dz * dz))));
  const P = [Math.cos(th), Math.sin(th), 0]; // palm toward the feet over the chest, toward the ceiling overhead
  const thumb = V.add(V.scale([0, 0, -1], Math.cos(cam)), V.scale(P, Math.sin(cam))), palm = V.add(V.scale(P, Math.cos(cam)), V.scale([0, 0, 1], Math.sin(cam)));
  const q = G.armTo(p, g, { grip: 'bar', thumb, palm, wDir: 1, guesses: guess ? [guess] : undefined, extra: [(W, qq) => [(qq.ch.elbow_r.flex - FLEX) * 0.5]], mirror: true, contacts });
  worst = Math.max(worst, q.__err); guess = G.guessOf(q); delete q.__err; delete q.__cost;
  return q;
}
const N = +(process.env.N ?? 12), path = [];
for (let i = N; i >= 0; i--) path.unshift({ f: i / N, pose: key(i / N) }); // solved from the top down (seeded from the previous key)
const settle = key(0.012);
const { poses, keyframes } = C.repKeys(path, C.phaseT(meta), settle);
const bench = meta.props.find((pp) => pp.id === 'bench'); bench.center = B.prop.center;
const ex = T.finishRef(T.modOf(meta, contacts, poses, keyframes, [bench, GG.BB.barbellProp()]));
// loop: body and limits (b7-09 check), bar grip width / clearance (barbell sweep)
const sw = GG.X.barSweep(ex, { grip: 'bar', skip: /^(hand|thumb|forearm)_/, planted: [], n: 400 });
const fl = (W) => V.angle(V.sub(W.elbow_r.p, W.shoulder_r.p), [0, 1, 0]);
const Wt = L.fk(poses.top, contacts), Wb = L.fk(poses.bottom, contacts), set = T.setKin(ex), d = (v) => `≈${Math.round(v)}°`;
set('Bench position', 'setup', 'Along the bench, head near the end of the pad'); set('Bench position', 'peak', 'Glutes and upper back on the bench, back of the head just off the pad');
set('Shoulder flexion', 'setup', `Arms ${d(fl(Wt))} from vertical over the chest`); set('Shoulder flexion', 'peak', `${d(fl(Wb))} from vertical, behind the head`);
set('Elbow flexion', 'setup', d(poses.top.ch.elbow_r.flex)); set('Elbow flexion', 'peak', `${d(poses.bottom.ch.elbow_r.flex)} (held nearly straight)`);
set('Grip', 'setup', `Overhand, wide: ${r1(sw.width[0])} cm between the handle centres`); set('Grip', 'peak', `Bar ${sw.barBody} cm or more clear of the head and body, ${r1(sw.barFloor)} cm min above the floor`);
set('Knee flexion', 'setup', `${d(require('./families/hips').kneeOf(W0, 'r'))}, feet ${2 * foot[2]} cm apart`); set('Knee flexion', 'peak', 'Unchanged (feet planted)');
const Tt = C.phaseT(meta); set('Tempo', 'setup', `Top ${Tt.h} s`); set('Tempo', 'peak', `${r1(Tt.b - Tt.h)} s down, ${r1(Tt.p - Tt.b)} s stretch, ${r1(Tt.r - Tt.p)} s up, ${r1(Tt.D - Tt.r)} s over the chest`);
GG.measureRange(ex, meta, { name: 'trunkFlexion', pad: 3 });
const rep = GG.check(ex, { planted: ['leg_r', 'leg_l'] });
GG.barGate(ex, rep);
rep.gripErr = +worst.toFixed(2); if (worst > 1) rep.bad.push('hands off the bar');
GG.finish(ex, rep, 'Barbell Wide Pullover');
