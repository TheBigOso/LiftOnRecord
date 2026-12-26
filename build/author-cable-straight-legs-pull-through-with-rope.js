// Cable Straight Legs Pull Through (with rope): standing
// facing away from a cable tower, feet wider than the hips with the toes turned out (planted leg contacts), the rope
// attachment clipped to a low pulley behind and running back between the legs. Holding the rope ends with straight arms,
// the athlete hinges at the hips with the knees almost straight (a stiff-legged pull-through), the hands drawn back
// between the thighs, then drives the hips forward to stand tall and squeezes the glutes. Hinge build from
// author-band-pull-through.js (build/families/b4-power.js); cable checks from build/families/b7-06.js.
const L = require('./lib');
const { V, r1 } = L;
const P = require('./families/b4-power');
const H = require('./families/hips');
const EQ = require('./families/equip');
const B5 = require('./families/b5-bandcore');
const K = require('./families/b7-06');
const ID = 'cable-straight-legs-pull-through-with-rope';
const meta = K.writeMeta({
  id: ID, name: 'Cable Straight Legs Pull Through (with rope)', url: '',
  aliases: ['Stiff-legged cable pull-through', 'Straight-leg rope pull-through', 'Cable pull-through, knees almost straight'],
  bodyPart: 'Hips (glutes)', secondary: ['Thighs (hamstrings)', 'Lower back (isometric)'], equipment: ['Cable machine (low pulley)', 'Rope attachment'],
  difficulty: 'Beginner', mechanics: 'Compound (hip hinge)', plane: 'Sagittal',
  muscles: { target: ['glute_max*', 'hamstrings*'], synergist: ['adductors*'], stabilizer: ['spinal_extensors*', 'core', 'forearm_flexors*', 'lats*'], lengthened: ['hamstrings*'] },
  notes: { glute_max: 'Prime mover: hip extension against the cable pulling back between the legs; the pull-through loads the glutes most near standing (Contreras 2015 compared hip extension exercises).', hamstrings: 'Hip extension with the knees almost straight puts the hamstrings at a long length at the bottom.', adductors: 'Help extend the hips from the hinge.', spinal_extensors: 'Hold the back flat in the hinge.', core: 'Braces the trunk.', forearm_flexors: 'Grip the rope.', lats: 'Keep the arms long.' },
  breathing: ['Breathe in as you hinge back, breathe out as you drive the hips forward.', 'About 1.4 s down, short pause, 1 s up'],
  rx: ['3', '12-15', '1.4-0.3-1-0.5 (hinge-pause-drive-squeeze, seconds)', '2 times a week', 'Add load on the stack, then reps'],
  phases: [
    ['setup', 'Stand tall', 0.6, 'Stand facing away from a low pulley, feet wide, rope between the legs, holding the ends with straight arms.'],
    ['hinge', 'Hinge back', 1.4, 'Push the hips back with the knees almost straight; let the rope draw the hands back between the thighs, back flat.'],
    ['bottom', 'Stretch', 0.3, 'Pause with the stretch in the backs of the thighs.'],
    ['drive', 'Drive the hips through', 1.0, 'Breathe out and drive the hips forward to stand tall.'],
    ['squeeze', 'Squeeze', 0.5, 'Squeeze the glutes at the top without leaning back.'],
  ],
  breaths: ['natural', 'inhale', 'hold', 'exhale', 'natural'], efforts: [0.15, 0.6, 0.7, 1, 0.5],
  mistakes: [['Squatting instead of hinging', 'Keep the knees almost straight; the hips go back, not down.'], ['Rounding the back', 'Hinge only as far as the back stays flat.'], ['Pulling with the arms', 'The arms are straight ropes; the hips do the work.'], ['Leaning back at the top', 'Finish tall with the ribs down.']],
  kin: [['Hip flexion', 'From standing to about 70-80 degrees (clinical opinion; Contreras 2015)', ['contreras2015']], ['Knee flexion', 'Almost straight, under about 15 degrees (clinical opinion)'], ['Hands', 'Drawn back between the thighs (clinical opinion)'], ['Stance', 'Wider than the hips, toes out (clinical opinion)'], ['Tempo', 'Controlled hinge, strong drive (clinical opinion)']],
  sources: ['contreras2015'],
  safety: { cautions: ['Hamstring strain history: shorten the range and bend the knees a little more.', 'Low back pain: stop the hinge where the back stays flat.'], modify: ['Soft knees (the standard pull-through).'], regressions: ['Band pull-through.', 'Lighter stack.'], progressions: ['Pause at the bottom.', 'Heavier stack.'] },
  measure: ['hipFlexion', 0, 0], camera: 'side', cameraOver: { side: { yaw: -15, pitch: 6, label: 'Side' } },
});

const env = (k, d) => +(process.env[k] ?? d);
const F = P.makeFamily({ toe: 14, half: env('HALF', 26) });
const ZW = 5, D2R = Math.PI / 180;
const flat = { r: { c: 'flat', x: 0 }, l: { c: 'flat', x: 0 } };
// straight arms at `a` degrees from hanging (+ forward), overhand (palms toward the body), as in the kettlebell swing
const arm = (a, flex = 6) => {
  const dir = (W) => { const S = W.shoulder_r.p, len = L.reach(flex), dz = ZW - S[2], ls = Math.sqrt(len * len - dz * dz); return [ls * Math.sin(a * D2R), -ls * Math.cos(a * D2R), dz]; };
  return { w: (W) => V.add(W.shoulder_r.p, dir(W)), elbow: (W) => V.add(W.shoulder_r.p, V.scale(V.norm(dir(W)), L.UA)), palm: [-Math.cos(a * D2R), -Math.sin(a * D2R), 0], thumb: [0, 0, -1], elbowW: 0.6 };
};
const sc = (e, p) => ({ protract: p, elevate: e });
const Bd = {
  stand: { feet: flat, knee: 5, pitch: 0, sc: sc(-2, 4) },
  mid: { feet: flat, knee: 8, pitch: -34, shX: 6, spine: { l5: -1, t12: 0, t6: 0.5 }, sc: sc(-3, 6), neck: [-8, -6] },
  bottom: { feet: flat, knee: env('KB', 10), pitch: env('PB', -60), shX: 9, spine: { l5: -2, t12: 0, t6: 1 }, sc: sc(-4, 7), neck: [-14, -10] },
};
const ANG = { stand: 6, mid: -6, bottom: env('AB', -16) };
const KEYS = [['stand', 0], ['stand', 0.6], ['mid', 1.3, 2], ['bottom', 2.0, 2], ['bottom', 2.3], ['mid', 2.8, 2], ['stand', 3.3, 2], ['stand', 3.8]];
const poses = {}, keyframes = [], err = {}, state = {}, cfgs = {};
const solveKey = (name, cfg, ang) => { const b = P.body(F, cfg), p = P.mirror(P.handArm(b, arm(ang), state)); delete p.__spec; err[name] = state.err; return p; };
for (const [n] of KEYS) if (!cfgs[n]) { cfgs[n] = JSON.parse(JSON.stringify(Bd[n])); P.body(F, cfgs[n]); }
let prev = null, mid = 0;
for (const [n, t, between] of KEYS) {
  if (prev && between) for (let i = 1; i <= between; i++) {
    const f = i / (between + 1), nm = `${n}_m${mid++}`;
    poses[nm] = solveKey(nm, P.lerpCfg(cfgs[prev.n], cfgs[n], f), ANG[prev.n] + (ANG[n] - ANG[prev.n]) * f);
    keyframes.push({ t: +(prev.t + (t - prev.t) * f).toFixed(3), pose: nm });
  }
  if (!poses[n]) poses[n] = solveKey(n, cfgs[n], ANG[n]);
  keyframes.push({ t, pose: n }); prev = { n, t };
}
// rack behind, turned side-on (uprights one behind the other on the midline); band tied low on the near upright
const ANCHOR_X = -95, ANCHOR_Y = env('AY', 22);
const ANCHOR = [ANCHOR_X, ANCHOR_Y, 0];
const ex = H.module_(meta, F.contacts, poses, keyframes);
ex.props = [K.tower(ANCHOR, [-10, 0]), K.rope(ANCHOR)];
{ const pk = require('./families/b6-08').measurePeak(ex), m = ex.checks.measure; m.min = Math.floor(pk - 6); m.max = Math.ceil(pk + 6); const fs = require('fs'), f = require('path').join(__dirname, `meta/${ID}.json`), mj = JSON.parse(fs.readFileSync(f, 'utf8')); mj.checks.measure = { ...m }; fs.writeFileSync(f, JSON.stringify(require('./clean-meta')(mj), null, 1)); }
const rep = K.check(ID, ex, { minLine: 0.5, width: true, skip: { rope: /^(hand|thumb|forearm)_|^(thigh|quad|adductor)_/ } });

const W = (n) => L.fk(poses[n], F.contacts), Wb = W('bottom'), Wt = W('stand'), set = H.setKin(ex), g = (Wx) => EQ.barAt(Wx).c;
set('Hip flexion', 'setup', `${B5.deg(poses.stand.ch.hip_r.flex)} standing tall`); set('Hip flexion', 'peak', `${B5.deg(poses.bottom.ch.hip_r.flex)} (joint channel), trunk ${B5.deg(P.trunkLean(Wb))} forward`);
set('Knee flexion', 'setup', B5.deg(P.kneeOf(Wt, 'r'))); set('Knee flexion', 'peak', B5.deg(P.kneeOf(Wb, 'r')));
set('Hands', 'setup', `In front of the hips, ${Math.round(g(Wt)[1])} cm high; low pulley ${ANCHOR_Y} cm up, ${-ANCHOR_X} cm behind the heels`); set('Hands', 'peak', `Drawn back between the thighs, ${Math.round(g(Wb)[0])} cm from the ankles (forward +), ${Math.round(g(Wb)[1])} cm high`);
set('Stance', 'setup', `Ankles ${Math.round(2 * F.half)} cm apart, toes out`); set('Stance', 'peak', 'Unchanged');
set('Tempo', 'setup', 'Stand 0.6 s'); set('Tempo', 'peak', '1.4 s down, 0.3 s pause, 1 s up, 0.5 s squeeze');
console.log(`${ID}: wrote ${L.write(ex)}\n  err ${JSON.stringify(err)}\n  ${JSON.stringify(rep)}\n  hands top ${g(Wt).map(Math.round)} bottom ${g(Wb).map(Math.round)}`);
