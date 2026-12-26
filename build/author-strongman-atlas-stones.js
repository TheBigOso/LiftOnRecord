// StrongMan Atlas Stones:
// an atlas stone load onto a platform. The round stone sits on the floor between wide feet. Squat down over it
// with a rounded upper back and the palms pressed on its sides, lift it off the floor and "lap" it on the thighs, re-grip,
// then drive the hips forward to stand tall with the stone hugged high on the chest, and push it forward onto the platform
// in front at about chest height. It is then lowered back down to the floor the same way to start the next rep. Bilateral.
// The stone is a stone-coloured ball between the hands (src/gear/g3attach-balls.js medicine ball, params.shape 'ball',
// seams off, as author-weighted-stone-standing-power-overhead-press.js); arms solved onto its sides with gear-g3attach
// armsOnBall (grip points a constant width apart); body from b7-16 standBody (feet planted wide, hinge, spine flexion and
// squat depth per key). The platform is a box.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const B7 = require('./families/b7-16');
const GA = require('./families/gear-g3attach');
const M = require('./families/b8-54');
const ID = 'strongman-atlas-stones';
const meta = M.meta({
  id: ID, name: 'StrongMan Atlas Stones', url: '',
  aliases: ['Atlas stone load', 'Stone to platform', 'Atlas stone lift'], bodyPart: 'Weightlifting', secondary: ['Hips', 'Back', 'Thighs', 'Upper Arms'], equipment: ['Atlas stone', 'Loading platform'],
  difficulty: 'Advanced', mechanics: 'Compound (floor-to-platform lift: squat, hip extension and hug)', camera: 'threeQuarter', cameraOver: { threeQuarter: { yaw: -25, pitch: 14, label: '3/4' } },
  muscles: { target: ['glute_max*', 'spinal_extensors*', 'hamstrings*'], synergist: ['quads*', 'biceps*', 'lats*', 'upper_traps*', 'rhomboids_midtrap*', 'pec*'], stabilizer: ['core', 'obliques*', 'forearm_flexors*', 'calves*', 'adductors*'] },
  notes: { glute_max: 'Drives the hips forward to stand the stone up off the lap.', spinal_extensors: 'Hold the back against the load; the upper back stays rounded over the stone.', hamstrings: 'Extend the hips out of the lap.', quads: 'Stand up out of the squat.', biceps: 'Hug the stone in; elbows bent around it.', lats: 'Squeeze the stone into the body.', pec: 'Press the palms into the sides of the stone.', core: 'Braces the trunk against the heavy load.' },
  breathing: ['Big breath and brace before the lift; hold it through the lap, breathe between the lap and the stand if needed, breathe out once the stone is on the platform.', 'About 7 s per rep'],
  rx: ['3-5', '1-3', 'Explosive from the lap, controlled lowering', '1 time a week', 'Heavier stone or a higher platform'],
  phases: [
    ['setup', 'Over the stone', 0, 0.8, 'hold', 0.4, 'Stone between wide feet; squat down, round the upper back over it and press the palms into its sides.'],
    ['lap', 'Lift to the lap', 0.8, 2.4, 'hold', 0.9, 'Pull the stone off the floor and roll it up onto the thighs, hips low.'],
    ['stand', 'Stand it up', 2.4, 3.7, 'hold', 1, 'Re-grip high, drive the hips forward hard and stand tall with the stone hugged to the chest.'],
    ['load', 'Load', 3.7, 4.6, 'exhale', 0.8, 'Push the stone forward onto the platform.'],
    ['lower', 'Lower back down', 4.6, 7.2, 'inhale', 0.5, 'Take the stone back, lower it to the lap and set it down between the feet.'],
  ],
  mistakes: [['Lifting with straight legs from the floor', 'Squat down to the stone and lap it first.'], ['Hands slipping to the top of the stone', 'Keep the palms low on the sides, fingers spread.'], ['Leaning back to finish', 'Drive the hips forward and push the stone onto the platform.'], ['Losing the brace', 'Big breath before each lift.']],
  kin: [['Hip flexion', 'Deep at the floor and in the lap, extended to stand (clinical opinion)', []], ['Knee flexion', 'Deep squat at the floor and in the lap (clinical opinion)', []], ['Trunk', 'Upper back rounded over the stone at the floor; tall at the top (clinical opinion)', []], ['Stone path', 'Floor - lap - chest - platform (common strongman technique)', []], ['Tempo', 'About 1.6 s to the lap, 1.3 s to stand, 0.9 s to load (clinical opinion)', []]],
  sources: [],
  safety: { cautions: ['Specialist lift: learn it with a light stone and a coach.', 'Use tacky only on the stone, never on the floor; clear the area around the platform.', 'Back or biceps pain: stop.'], regressions: ['Sandbag to shoulder.', 'Lighter stone to a lower platform.'], progressions: ['Heavier stone.', 'Higher platform.'] },
  planted: ['leg_r', 'leg_l'], measure: 'hipFlexion',
});
const D = 40, WIDTH = D + 3;
const stone = Object.assign(GA.medBall({ d: D, id: 'stone', color: '#8f8a80' }), { params: { shape: 'ball', seams: false } });
const S = B7.standBody({ half: 27, toe: 15 });
const BOX_X = 54, BOX_H = 112;
// keys: body params and the stone centre
const K = {
  floor: { o: { x: -24, y: 60, hinge: 55, spine: 28, neck: -10, prot: 14, elev: 6 }, C: [8, D / 2 + 0.2, 0] },
  pull: { o: { x: -20, y: 66, hinge: 48, spine: 26, neck: -8, prot: 14, elev: 6 }, C: [10, 36, 0] },
  lap: { o: { x: -26, y: 62, hinge: 22, spine: 16, neck: -4, prot: 12, elev: 6 }, C: [21, 72, 0] },
  rise: { o: { x: -10, y: 80, hinge: 4, spine: 6, neck: 0, prot: 10, elev: 6 }, C: [24, 102, 0] },
  tall: { o: { x: -3, y: 88, hinge: -6, spine: 2, neck: 2, prot: 8, elev: 10 }, C: [25, 124, 0] },
  over: { o: { x: 0, y: 88, hinge: 0, spine: 2, neck: 0, prot: 12, elev: 14 }, C: [33, 136, 0] },
  push: { o: { x: 10, y: 87, hinge: 6, spine: 2, neck: -14, prot: 20, elev: 12 }, C: [BOX_X + 6, BOX_H + D / 2 + 0.2, 0] },
};
let g = { plane: 80, elev: 60, axial: 0, elbow: 60, pron: 0, flex: 0, dev: 0 };
const poses = {}, info = {}, CC = {};
const FRONT = ['ribcage', 'chest', 'pecs_r', 'pecs_l', 'abdomen'];
function key(name, o, C) {
  const b = S.body(o);
  if (C[1] > 80) { const W = L.fk(b, S.contacts), f = Math.max(...FRONT.map((id) => H.frontOf(W, id))); C = [Math.max(C[0], r1(f + D / 2 + 1)), C[1], C[2]]; }
  const q = GA.armsOnBall(b, C, WIDTH, { guess: g, cont: 0.004 });
  info[name] = +q.__err.toFixed(2); delete q.__err; CC[name] = C.map(Math.round);
  g = { plane: q.ch.shoulder_r.plane, elev: q.ch.shoulder_r.elev, axial: q.ch.shoulder_r.axial, elbow: q.ch.elbow_r.flex, pron: q.ch.wrist_r.pron, flex: q.ch.wrist_r.flex, dev: q.ch.wrist_r.dev };
  poses[name] = q; return q;
}
const lerpO = (a, b, f) => { const o = {}; for (const k of Object.keys(a)) o[k] = a[k] + (b[k] - a[k]) * f; return o; };
const HOFF = { lap: [5, 0, 0], pull: [2, 0, 0] };
const order = ['floor', 'pull', 'lap', 'rise', 'tall', 'over', 'push'];
key('floor', K.floor.o, K.floor.C);
for (let i = 1; i < order.length; i++) { const a = K[order[i - 1]], b = K[order[i]]; key(`${order[i]}h`, lerpO(a.o, b.o, 0.5), V.add(V.lerp(a.C, b.C, 0.5), HOFF[order[i]] || [0, 0, 0])); key(order[i], b.o, b.C); }
B7.wrapAll(poses);
const kf = [[0, 'floor'], [0.8, 'floor'], [1.2, 'pullh'], [1.5, 'pull'], [1.95, 'laph'], [2.4, 'lap'], [2.85, 'riseh'], [3.2, 'rise'], [3.45, 'tallh'], [3.7, 'tall'], [4.0, 'overh'], [4.25, 'over'], [4.45, 'pushh'], [4.6, 'push'], [4.9, 'push'],
  [5.05, 'pushh'], [5.2, 'over'], [5.4, 'overh'], [5.55, 'tall'], [5.8, 'rise'], [6.1, 'lap'], [6.5, 'pull'], [6.9, 'floor'], [7.2, 'floor']].map(([t, pose]) => ({ t, pose }));
const ex = H.module_(meta, S.contacts, poses, kf);
ex.props = [stone, { id: 'platform', kind: 'box', center: [BOX_X + 22, 0, 0], size: [44, BOX_H, 60] }];
let ballClr = { d: 1e9 }, floorBall = 1e9, boxPen = 1e9;
const rep = H.loopReport(ex, { planted: ['leg_r', 'leg_l'], probe: (W, pz, t) => {
  const c = GA.medBallClear(W, stone); if (c.d < ballClr.d) ballClr = { d: +c.d.toFixed(2), id: c.id, t: +t.toFixed(2) };
  const b = GA.medBallAt(W, stone); floorBall = Math.min(floorBall, b.c[1] - b.r);
  if (b.c[0] + b.r > BOX_X && b.c[1] - b.r - BOX_H < boxPen) { boxPen = b.c[1] - b.r - BOX_H; CC.boxAt = +t.toFixed(2); }
} });
const set = H.setKin(ex), Wf = L.fk(poses.floor, S.contacts), Wl = L.fk(poses.lap, S.contacts), Wt = L.fk(poses.tall, S.contacts);
set('Hip flexion', 'setup', `≈${Math.round(poses.floor.ch.hip_r.flex)}° at the floor`); set('Hip flexion', 'peak', `≈${Math.round(poses.lap.ch.hip_r.flex)}° in the lap, ≈${Math.round(poses.tall.ch.hip_r.flex)}° standing`);
set('Knee flexion', 'setup', `≈${Math.round(H.kneeOf(Wf, 'r'))}° at the floor`); set('Knee flexion', 'peak', `≈${Math.round(H.kneeOf(Wl, 'r'))}° in the lap, ≈${Math.round(H.kneeOf(Wt, 'r'))}° standing`);
set('Trunk', 'setup', `Hinge ${K.floor.o.hinge}°, spine flexion ${K.floor.o.spine}° over the stone`); set('Trunk', 'peak', 'Tall, stone hugged to the chest');
set('Stone path', 'setup', `${D} cm stone on the floor between the feet`); set('Stone path', 'peak', `Lap ${Math.round(K.lap.C[1])} cm, chest ${Math.round(K.tall.C[1])} cm, platform top ${BOX_H} cm`);
set('Tempo', 'setup', '0.8 s set'); set('Tempo', 'peak', '1.6 s to the lap, 1.3 s to stand, 0.9 s to load, 2.6 s back down');
{ const pk = Math.max(...Object.values(poses).map((p) => p.ch.hip_r.flex)); ex.checks.measure = { name: 'hipFlexion', min: Math.floor(pk - 8), max: Math.ceil(pk + 5) }; }
const lim = require('./families/core-a').scan(ex).limits;
console.log(`${ID}: wrote ${L.write(ex)}\n  ${JSON.stringify(rep).slice(0, 260)} err ${JSON.stringify(info)} C ${JSON.stringify(CC)} ballClr ${JSON.stringify(ballClr)} floorBall ${floorBall.toFixed(2)} boxPen ${boxPen === 1e9 ? '-' : boxPen.toFixed(2)} lim ${lim.slice(0, 4)}`);
const bad = [rep.slide > 0.05 && 'slide', rep.floor < -0.5 && 'floor', Math.max(...Object.values(info)) > 1.5 && 'arm solve', ballClr.d < -2.5 && 'stone into the body', floorBall < -0.5 && 'stone into the floor', boxPen < -0.5 && 'stone into the platform', lim.length && 'limits'].filter(Boolean);
if (bad.length) { console.error(`FAIL ${ID}: ${bad.join('; ')}`); process.exitCode = 1; }
