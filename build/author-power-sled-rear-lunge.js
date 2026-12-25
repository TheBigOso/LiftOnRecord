// Power Sled Rear Lunge: facing a power sled (prop
// kind 'sled', type power_sled, style drag: strap handles to the sled's front ring) and dragging it backward with reverse
// lunges. Holding the handle in both hands in front at a constant height (the arms long when standing, reaching forward at
// the bottom), the right foot steps back into a lunge (back heel up, back knee lowering toward the floor), the body rises
// and the front foot steps back beside it, then the left. The steps are the authored walking lunge played backward in time
// (two reverse lunges per loop, 160 cm of travel); the arms are re-solved onto the handle each key; the sled, 1.2 m in
// front of the hands, follows the hands along the floor and the loop restarts at the start mark. Bilateral.
// Family build/families/b8-06.js (gear-g3lower.js sled helpers).
const L = require('./lib');
const { V, R, r1, clone } = L;
const H = require('./families/hips');
const G = require('./families/gear-g3lower');
const GL = require('./families/gear-lever');
const EQ = require('./families/equip');
const F = require('./families/b8-06');
const ID = 'power-sled-rear-lunge';
const base = clone(require('../src/exercises/walking-lunge.json')), D = base.timeline.duration;
const phases = [['lungeR', 'Right foot back, lunge down', 0, 1.9, 'inhale', 'Holding the handle in front, step the right foot back and lower the back knee toward the floor; the sled comes with you.'],
  ['riseR', 'Rise, front foot back', 1.9, 3.6, 'exhale', 'Drive through the front heel to rise and bring the front foot back beside the other.'],
  ['lungeL', 'Left foot back, lunge down', 3.6, 5.5, 'inhale', 'Step the left foot back and lower under control, arms reaching forward to the handle.'],
  ['riseL', 'Rise, front foot back', 5.5, 7.2, 'exhale', 'Rise and bring the front foot back; keep the strap taut.'],
  ['reset', 'Stand tall', 7.2, 8, 'natural', 'Stand tall with the strap taut, ready for the next step back.']];
const m0 = require('./meta/walking-lunge.json');
const meta = F.meta({
  id: ID, name: 'Power Sled Rear Lunge', base: 'walking-lunge', url: F.gv('animated-gifs', 6717, 'power-sled-rear-lunge'),
  aliases: ['Sled drag reverse lunge', 'Backward sled lunge', 'Reverse lunge sled pull'], difficulty: 'Intermediate', bodyPart: 'Hips (glutes)',
  equipment: ['Power sled (plate-loaded)', 'Drag strap with handle'],
  set: {
    'timeline.phases': phases.map(([id, label, start, end, breath], i) => ({ id, label, start, end, breath, cue: `c${i + 1}` })),
    'exercise.cues': phases.map(([id, , , , , text], i) => ({ id: `c${i + 1}`, phase: id, text })),
    activation: Object.fromEntries(Object.entries(m0.activation).map(([k, c]) => [k, c.map(([t, v]) => [+(D - t).toFixed(3), v]).reverse()])),
    guides: [{ id: 'hipPath', kind: 'path', joint: 'pelvis', from: 0, to: 3.6, label: 'Hips travel back and dip each step' }, { id: 'kneeAngle', kind: 'jointAngle', joint: 'knee_r', normBand: [85, 100], label: 'Front knee about 90' }],
    'exercise.safety.cautions': ['Clear the path behind you and use a surface the sled slides on evenly.', 'Look over a shoulder now and then to check the path.', 'Start with a light sled to learn the steps.', 'Stop if sharp pain, numbness, tingling or giving-way occurs.', 'Muscle glow colours and activation curves are illustrative, not measured EMG.'],
    'exercise.safety.regressions': ['Bodyweight reverse lunge.', 'Power sled rear drag (walking).'], 'exercise.safety.progressions': ['Heavier sled.', 'Longer distance.'],
    'camera.default': 'threeQuarter', 'camera.presets.threeQuarter': { yaw: 60, pitch: 14, label: '3/4' },
  },
  mistakes: [['Short steps back', 'Step back far enough that the front shin stays nearly vertical at the bottom.'], ['Letting the strap go slack', 'Keep the arms reaching and the strap taut.'], ['Trunk folding forward', 'Stay tall; a slight forward lean is fine.'], ['Back knee slamming down', 'Lower under control to just above the floor.']],
  kin: [['Step length (ankle centres)', 'A step back about one leg length (Song 2023)', ['song2023']], ['Front knee flexion', 'About 90 degrees at the bottom (clinical opinion)'], ['Back knee', 'Lowers to just above the floor (clinical opinion)'], ['Trunk inclination', 'Upright to slightly forward (clinical opinion)'], ['Sled', 'Strap handle held in front at a constant height; the sled follows the hands'], ['Travel', 'Two steps back per loop; the loop restarts at the start mark']],
});
// keys reversed in time
const keyframes = base.keyframes.map((k) => ({ t: +(D - k.t).toFixed(3), pose: k.pose })).reverse();
const contacts = base.contacts, poses = base.poses;
// hands on the handle: constant height HY, FWD cm ahead of the shoulder line, out a little; solved per pose from the
// previous one (both arms)
const HY = +(process.env.HY ?? 96), FWD = +(process.env.FWD ?? 34);
let prev = null, worst = 0;
for (const k of keyframes) {
  const nm = k.pose; if (poses[nm].__done) continue;
  let p = clone(poses[nm]); const W = L.fk(p, contacts), sx = (W.shoulder_r.p[0] + W.shoulder_l.p[0]) / 2;
  for (const sd of ['r', 'l']) {
    const g = [r1(sx + FWD), HY, r1(W.pelvis.p[2] + (sd === 'r' ? 11 : -11))];
    const start = clone(p); if (prev) for (const j of [`shoulder_${sd}`, `elbow_${sd}`, `wrist_${sd}`]) start.ch[j] = clone(prev.ch[j]);
    p = G.armTo(start, sd, g, { axis: [0, 0, 1], palm: [0, -1, 0], dirW: 0.4, contacts, iters: 250, guesses: prev ? null : [[0, 30, 0, 90, 20], [20, 50, 0, 90, 40], [60, 60, -40, 90, 30]], grip: 'handle' });
    worst = Math.max(worst, p.__err); delete p.__err;
  }
  p.ch.sc_r = { protract: 6, elevate: 0 }; p.ch.sc_l = clone(p.ch.sc_r);
  p.__done = true; poses[nm] = p; prev = p;
}
for (const p of Object.values(poses)) delete p.__done;
const ex = H.module_(meta, contacts, poses, keyframes);
ex.checks = clone(base.checks); ex.checks.measure = { name: 'kneeFlexion', min: 85, max: 110 };
const W0 = L.fk(poses[keyframes[0].pose], contacts), g0 = V.scale(V.add(EQ.gripPoint(W0, 'r', 'handle').p, EQ.gripPoint(W0, 'l', 'handle').p), 0.5);
const S = G.sled('power_sled', { o: [r1(g0[0]), r1(g0[1])], range: [-400, 400], sled: { style: 'drag' }, follow: { grip: 'handle', side: 'both' }, dirDeg: 0 });
S.prop.size = [r1(2 * (g0[0] + 230)), 90, 90];
ex.props = [S.prop, ...GL.handProps()];
const rep = G.sledTrack(ex, S, { planted: ['leg_r', 'leg_l', 'ball_r', 'ball_l'], skip: { car: /^(hand|thumb|forearm)_/ } });
const set = H.setKin(ex), d = (v) => `≈${Math.round(v)}°`;
set('Sled', 'setup', `Handle ${r1(g0[1])} cm high, ${FWD} cm ahead of the shoulders`); set('Sled', 'peak', `Sled travels ${r1(rep.sled.travel[1] - rep.sled.travel[0])} cm backward per loop; hands within ${rep.sled.offLine} cm of the handle line`);
require('./families/gear-g3lower').kinFromBase(ex, base);
require('./families/gear-g3m').fillDash(ex);
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  hand err ${worst.toFixed(2)}\n  ${JSON.stringify({ floor: rep.floor, slide: rep.slide, sled: rep.sled, knee: rep.kneeR })}`);
G.sledGate(ID, rep, { maxOff: 1.0, minCar: -1.0, minFixed: -1.0 });
if (worst > 1) { console.error('FAIL: hands off the handle'); process.exitCode = 1; }
