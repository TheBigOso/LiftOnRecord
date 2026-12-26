// Push-Up Jack: from a high plank with
// the feet together, hop the feet out wide (a jumping-jack with the legs) as you start the push-up, lower the chest toward
// the floor and press up with the feet wide, then hop the feet back together at the top. Bilateral. Palms planted all
// through (arm contacts); feet planted on the balls (leg contacts) except in the two short hops, where the legs go FK
// (contact weight 0) with the knees softly bent so the feet clear the floor. Keys: push.js makePush with the feet together
// and with the feet wide.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const X = require('./families/b6-14');
const { makePush } = require('./families/push');
const F8 = require('./families/b8-63');

const ID = 'push-up-jack';
const T = { hold: 0.75, down: 1.3, pause: 0.15, up: 1.0, D: 3.6 };
const t3 = T.hold + T.down + T.pause + T.up;
const meta = F8.pushSpec({
  id: ID, name: 'Push-Up Jack', url: '', camera: 'threeQuarter',
  aliases: ['Jumping jack push-up', 'Push-up with feet jack', 'Plank jack push-up'], secondary: ['Upper Arms', 'Shoulders', 'Hips (abductors)'],
  muscles: { target: ['pec*', 'triceps*', 'ant_deltoid*'], synergist: ['serratus*', 'glute_med*', 'core'], stabilizer: ['obliques*', 'rhomboids_midtrap*', 'glute_max*', 'quads*', 'adductors*', 'calves*'] },
  notes: { pec: 'Main mover: presses the body away from the floor.', triceps: 'Straightens the elbows.', ant_deltoid: 'Flexes the shoulders in the press.', serratus: 'Holds the shoulder blades on the ribs.', glute_med: 'Hops the legs out wide.', adductors: 'Bring the legs back together.', core: 'Keeps the body in one line while the feet hop.', obliques: 'Resist the trunk twisting.', rhomboids_midtrap: 'Control the shoulder blades as the body lowers.', glute_max: 'Keeps the hips from sagging.', quads: 'Keep the legs straight.', calves: 'Spring the feet off the floor.' },
  breathing: ['Breathe in as you hop out and lower, breathe out as you press up and hop in.', 'About 3.6 s per rep'],
  rx: ['3', '6-12', 'Controlled push-up, quick hops', '2-3 times a week', 'Faster hops, then more reps'],
  phases: [
    ['setup', 'Plank, feet together', 0, 0.4, 'natural', 0.35, 'High plank, hands a little wider than the shoulders, feet together on the balls.'],
    ['hopOut', 'Hop the feet out', 0.4, T.hold, 'inhale', 0.5, 'Hop both feet out wide; the hands and body stay put.'],
    ['lower', 'Lower', T.hold, T.hold + T.down, 'inhale', 0.75, 'Lower the chest toward the floor as one piece, elbows about 45 degrees.'],
    ['bottom', 'Bottom', T.hold + T.down, T.hold + T.down + T.pause, 'inhale', 0.85, 'Chest just above the floor, body straight.'],
    ['press', 'Press up', T.hold + T.down + T.pause, t3, 'exhale', 0.9, 'Push the floor away until the arms are straight.'],
    ['hopIn', 'Hop the feet in', t3, T.D, 'exhale', 0.45, 'Hop the feet back together; repeat.'],
  ],
  mistakes: [['Hips bouncing up on the hops', 'Brace; only the legs move.'], ['Landing heavily', 'Land softly on the balls of the feet.'], ['Hips sagging at the bottom', 'Squeeze the glutes and brace.'], ['Elbows flaring wide', 'Keep them about 45 degrees from the body.']],
  kin: [['Hand width', 'Shoulder width or a little wider (Kim 2016)', ['kim2016']], ['Feet', 'Together, then hopped out to about twice hip width (from the exercise name)'], ['Elbow flexion', 'Arms straight but not locked at the top, about 90 degrees or more at the bottom (clinical opinion)'], ['Body line', 'Head, trunk, hips and ankles in one straight line (clinical opinion)'], ['Tempo', 'Controlled, about 2 s down and 1 s up (Marcolin 2015)', ['marcolin2015']]],
  planted: ['arm_r', 'arm_l'],
  safety: { cautions: ['Wrists and shoulders take the landing jolts: keep the hops small.'], regressions: ['Step the feet out and in instead of hopping.', 'Plank jacks without the push-up.'], progressions: ['Faster hops.', 'Clap push-up jack.'] },
});
const HAND_X = 46, HAND_Z = 24, BOT = 11, ZN = 6, ZW = 27;
const Fn = makePush({ handY: 0, handZ: HAND_Z, ankleZ: ZN, footTilt: -8, flarePole: [-1, 0.4, 0.45] });
const Fw = makePush({ handY: 0, handZ: HAND_Z, ankleZ: ZW, footTilt: -8, flarePole: [-1, 0.4, 0.45] });
const topN = Fn.key(HAND_X, { armD: L.reach(8), u: 0 }).pose;
const rep = Fw.rep(HAND_X, { topElbow: 8, botChest: BOT, T });
const topW = rep.poses.top;
// hop: legs FK, between the two stances, knees softly bent so the feet lift
function hop(a, b, f, lift) {
  const q = clone(a), mix = (x, y) => x + (y - x) * f;
  for (const s of ['r', 'l']) {
    const ha = a.ch[`hip_${s}`], hb = b.ch[`hip_${s}`];
    q.ch[`hip_${s}`] = { flex: r1(mix(ha.flex, hb.flex) + 4 * lift), abd: r1(mix(ha.abd || 0, hb.abd || 0)), rot: r1(mix(ha.rot || 0, hb.rot || 0)) };
    q.ch[`knee_${s}`] = { flex: r1(mix(a.ch[`knee_${s}`].flex, b.ch[`knee_${s}`].flex) + 22 * lift) };
    q.ch[`ankle_${s}`] = { dorsi: r1(mix(a.ch[`ankle_${s}`].dorsi, b.ch[`ankle_${s}`].dorsi) - 10 * lift) };
    q.ik[`leg_${s}`].weight = 0;
  }
  q.root = clone(f < 0.5 ? a.root : b.root);
  return q;
}
const poses = Object.assign({ topN }, rep.poses);
poses.out1 = hop(topN, topW, 0.33, 1); poses.out2 = hop(topN, topW, 0.75, 0.8);
poses.in1 = hop(topW, topN, 0.33, 1); poses.in2 = hop(topW, topN, 0.75, 0.8);
const keyframes = [{ t: 0, pose: 'topN' }, { t: 0.4, pose: 'topN' }, { t: 0.5, pose: 'out1' }, { t: 0.6, pose: 'out2' }];
for (const k of rep.keyframes) if (k.t >= T.hold && k.t <= t3 + 1e-6) keyframes.push(k);
keyframes.push({ t: +(t3 + 0.12).toFixed(3), pose: 'in1' }, { t: +(t3 + 0.24).toFixed(3), pose: 'in2' }, { t: +(t3 + 0.38).toFixed(3), pose: 'topN' }, { t: T.D, pose: 'topN' });
for (const p of Object.values(poses)) { p.root.rot = Object.assign({ yaw: 0, roll: 0 }, p.root.rot); }
const ex = H.module_(meta, Fn.contacts, poses, keyframes);
X.wrapPoses(ex.poses);
const lp = F8.legProbe(ex, Fn.contacts), ps = F8.plantSlide(ex, Fn.contacts), st = Fw.stats(topW), bot = Fw.stats(rep.poses.bottom);
const set = F8.trySet(ex);
X.pushKin(set, st, bot, { T, botNote: `chest ${BOT} cm above the floor`, handNote: (s) => `Wrists ${2 * HAND_Z} cm apart (shoulder joints ${Math.round(s.shW)} cm)` });
set('Feet', 'setup', `Ankles ${2 * ZN} cm apart`); set('Feet', 'peak', `Hopped out to ${2 * ZW} cm apart for the push-up`);
set('Tempo', 'setup', 'Plank 0.4 s, hop out 0.35 s'); set('Tempo', 'peak', `${T.down} s down, ${T.pause} s pause, ${T.up} s up, hop in 0.4 s`);
F8.dashKin(ex);
const pk = X.fitMeasure(ex, 'trunkFlexion');
let fmin = 1e9; for (const n of ['out1', 'out2', 'in1', 'in2']) { const W = L.fk(poses[n], Fn.contacts); fmin = Math.min(fmin, H.bottomOf(W, 'foot_r'), H.bottomOf(W, 'foot_l')); }
console.log(`Push-Up Jack: wrote ${L.write(ex)}\n  probe ${JSON.stringify(lp)} slide ${JSON.stringify(ps)} hop foot min ${r1(fmin)} peak ${pk.toFixed(1)}`);
X.finishChecks(ex, ID, { slide: ps.slide, floor: 0 });
if (fmin < 0.5) { console.error('FAIL: feet do not leave the floor in the hop'); process.exitCode = 1; }
if (lp.legGap < -0.3) { console.error('FAIL: legs cross'); process.exitCode = 1; }
