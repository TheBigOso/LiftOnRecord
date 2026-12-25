// Pulsing Squat Step Back:
// hands on the hips, feet hip width. Sit down into a squat to about thighs-parallel, pulse twice (rise a
// few centimetres and sink again), stand up, then step the left foot straight back into a reverse lunge (front knee about
// 90 degrees, back knee just above the floor), drive back up and step in. Squat keys from the single-leg family balance
// (centre of mass between the feet), lunge keys from the lunge family as in author-bodyweight-rear-lunge.js; the right foot
// stays planted the whole loop. Authored right leg in front (left steps back); the player mirrors.
const L = require('./lib');
const { r1, clone } = L;
const { makeSingle } = require('./families/single');
const H = require('./families/hips');
const M = require('./families/b8-54');
const ID = 'pulsing-squat-step-back';
const meta = M.meta({
  id: ID, name: 'Pulsing Squat Step Back', url: '',
  aliases: ['Pulse squat to reverse lunge', 'Squat pulse and step back', 'Squat pulses with rear lunge'], bodyPart: 'Hips', secondary: ['Thighs', 'Calves'], side: 'right',
  difficulty: 'Beginner', mechanics: 'Compound (squat with pulses, then a reverse lunge)', laterality: 'Bilateral squat, then a reverse lunge stepping back with the left (switch sides)', camera: 'threeQuarter',
  muscles: { target: ['glute_max*', 'quads*'], synergist: ['adductors*', 'hamstrings*', 'calves*'], stabilizer: ['glute_med*', 'core', 'spinal_extensors*'] },
  notes: { glute_max: 'Extends the hips; the pulses keep it under tension at the bottom.', quads: 'Hold the squat through the pulses and straighten the knees.', glute_med: 'Keeps the pelvis level in the step back and lunge.', core: 'Keeps the trunk steady through the step.' },
  breathing: ['Breathe in as you lower, short breaths through the pulses, breathe out as you stand and drive out of the lunge.', 'About 6 s per squat-and-lunge combo'],
  rx: ['2-3', '6-10 combos per side', 'Controlled; small, quick pulses', '2-3 times a week', 'More pulses, then a deeper lunge'],
  phases: [
    ['setup', 'Stand', 0, 0.6, 'natural', 0.3, 'Feet hip width, hands on the hips, chest up.'],
    ['squat', 'Squat down', 0.6, 2.0, 'inhale', 0.7, 'Sit the hips down and back to about thighs-parallel, knees over the toes.'],
    ['pulse', 'Pulse twice', 2.0, 3.2, 'natural', 0.9, 'Rise a few centimetres and sink again, twice, staying low.'],
    ['stand', 'Stand', 3.2, 4.0, 'exhale', 0.6, 'Drive through the whole foot to stand tall.'],
    ['lunge', 'Step back and lunge', 4.0, 7.0, 'inhale', 0.9, 'Step the left foot straight back onto its ball, lower until the front knee is about 90 degrees, drive up through the front heel.'],
    ['reset', 'Step in', 7.0, 7.9, 'natural', 0.3, 'Step back in beside the right foot; repeat.'],
  ],
  mistakes: [['Pulses too big or too fast', 'Keep them small and controlled, staying in the squat.'], ['Heels lifting in the squat', 'Sit back, weight over the mid-foot.'], ['Front knee caving in on the lunge', 'Keep the knee over the 2nd-3rd toe.'], ['Leaning far forward in the lunge', 'Chest up, trunk tall.']],
  kin: [['Knee flexion (squat)', 'About 100-120 degrees at thighs-parallel (clinical opinion; Zawadka 2020)', ['zawadka2020']], ['Pulse range', 'A few centimetres up and down at the bottom (clinical opinion)', []], ['Front knee (lunge)', 'About 90 degrees at the bottom of the lunge (clinical opinion)', []], ['Step length', 'Long enough for both knees to reach about 90 degrees (clinical opinion)', []], ['Tempo', 'About 1.4 s down, 0.6 s per pulse, 3 s per lunge (clinical opinion)', []]],
  sources: ['zawadka2020'],
  safety: { cautions: ['Knee pain: squat and lunge to a shallower depth.'], regressions: ['Squat pulses only.', 'Reverse lunge holding a support.'], progressions: ['Add a third pulse.', 'Hold dumbbells.'] },
  planted: ['leg_r'], still: ['ankle_r', 'toe_r'], measure: 'kneeFlexion',
});
const F = makeSingle({ toe: 6, half: 9 });
const FR = { c: 'flat', x: 0, z: 9 }, FL0 = { c: 'flat', x: 0, z: -9 };
const hips = (s) => Object.assign(s, { arms: F.handsOnHips });
const sq = (g) => {
  const knee = 4 + (96 - 4) * g;
  const s = { root: [r1(-16 * g), 85, 0], pitch: r1(-3 - 40 * g), spine: { l5: r1(-3 * g), t12: r1(-2 * g), t6: r1(g) }, feet: { r: FR, l: FL0 }, arms: F.handsOnHips };
  return F.pose(knee < 20 ? F.balanceTall(s, { knee, cx: 4, cz: 0 }) : F.balance(s, { knee, cx: 4, cz: 0 }));
};
const BACK = -80;
const S = F.split('r', 0, BACK);
const swing = (lf, x, knee, z = 1.5, pitch = -4) => F.rootY({ root: [x, 85, z], pitch, spine: { l5: -1, t12: 0, t6: 0 }, feet: { r: { c: 'flat', x: 0 }, l: lf } }, knee, 'r');
const P = (s) => F.pose(hips(clone(s)));
const PU = 0.84;   // pulse top depth
const poses = {
  stand: sq(0), q1: sq(0.3), q2: sq(0.65), bottom: sq(1), pulse: sq(PU), r1: sq(0.45),
  lift: P(swing({ c: 'flat', x: -8, lift: 5, w: 0 }, -1, 8)),
  reach: P(swing({ c: 'ball', x: -55, lift: 6, w: 0 }, r1(S.top.root[0] * 0.6), 14, 1, -10)),
  touch: P(Object.assign(clone(S.top), { feet: { r: { c: 'flat', x: 0 }, l: { c: 'ball', x: BACK, w: 0 } } })),
  ltop: P(S.top), l33: P(S.at(0.33)), l66: P(S.at(0.66)), lbot: P(S.bottom), lr50: P(S.at(0.5)),
  unload: P(Object.assign(clone(S.top), { root: [r1(S.top.root[0] + 4), S.top.root[1], 0], feet: { r: { c: 'flat', x: 0 }, l: { c: 'ball', x: BACK + 2, lift: 2, w: 0 } } })),
  swingIn: P(swing({ c: 'flat', x: -35, lift: 8, w: 0 }, -6, 12, 1.5, -8)),
  preLand: P(swing({ c: 'flat', x: 0, lift: 0.8, w: 0 }, -1, 6)),
};
poses.land = clone(poses.stand);
const keyframes = [[0, 'stand'], [0.6, 'stand'], [1.05, 'q1'], [1.5, 'q2'], [2.0, 'bottom'], [2.3, 'pulse'], [2.6, 'bottom'], [2.9, 'pulse'], [3.2, 'bottom'], [3.6, 'r1'], [4.0, 'stand'],
  [4.2, 'lift'], [4.45, 'reach'], [4.65, 'touch'], [4.8, 'ltop'], [5.15, 'l33'], [5.5, 'l66'], [5.8, 'lbot'], [6.0, 'lbot'], [6.4, 'lr50'], [6.75, 'ltop'],
  [6.95, 'unload'], [7.2, 'swingIn'], [7.45, 'preLand'], [7.6, 'land'], [7.9, 'stand']].map(([t, pose]) => ({ t, pose }));
const ex = { schemaVersion: '1.0.0', rig: { ref: L.rigDef.rigId }, exercise: clone(meta.exercise), camera: meta.camera, props: meta.props, contacts: F.contacts,
  timeline: meta.timeline, poses, keyframes, activation: meta.activation, guides: meta.guides, checks: meta.checks };
const rep = F.report(ex);
const Wb = F.fk(poses.bottom), Wp = F.fk(poses.pulse), Wl = F.fk(poses.lbot), Wt = F.fk(poses.stand);
const set = H.setKin(ex);
set('Knee flexion (squat)', 'setup', `≈${Math.round(F.kneeOf(Wt, 'r'))}°`); set('Knee flexion (squat)', 'peak', `≈${Math.round(F.kneeOf(Wb, 'r'))}°`);
set('Pulse range', 'setup', `Hips ${r1(Wb.pelvis.p[1])} cm at the bottom`); set('Pulse range', 'peak', `Rise ${r1(Wp.pelvis.p[1] - Wb.pelvis.p[1])} cm per pulse`);
set('Front knee (lunge)', 'setup', '–'); set('Front knee (lunge)', 'peak', `≈${Math.round(F.kneeOf(Wl, 'r'))}°; back knee ${r1(Wl.knee_l.p[1])} cm above the floor`);
set('Step length', 'setup', 'Feet together (hip width)'); set('Step length', 'peak', `${-BACK} cm back between ankle centres`);
set('Tempo', 'setup', 'Stand 0.6 s'); set('Tempo', 'peak', '1.4 s down, two 0.6 s pulses, 0.8 s up, 3.6 s step-back lunge');
const kneePk = Math.max(...Object.values(poses).map((p) => F.kneeOf(F.fk(p), 'r')));
ex.checks.measure = { name: 'kneeFlexion', min: Math.floor(kneePk - 6), max: Math.ceil(kneePk + 6) };
const lim = require('./families/core-a').scan(ex).limits;
console.log(`${ID}: wrote ${L.write(ex)}\n  ${JSON.stringify(rep).slice(0, 300)} kneePk ${kneePk.toFixed(1)} lim ${lim.slice(0, 3)}`);
if (rep.slide > 0.05 || lim.length || rep.floor < -0.5) { console.error(`FAIL ${ID}`); process.exitCode = 1; }
