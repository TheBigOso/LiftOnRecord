// Kettlebell Incline Alternating Row:
// adjustable bench at 40 degrees. Straddle the seat, chest on the pad
// with the chin just over the top, balls of the feet planted behind. A kettlebell in each hand by the handle, arms hanging
// straight outside the pad (bells below the fists). Row the right bell to the lower ribs, elbow up and back close to the
// body, squeeze, lower slowly; then the left. The chest stays on the pad; only the arms and shoulder blades move. Built on
// the chest-supported dumbbell row author (author-chest-supported-dumbbell-row.js, captured: bench, body and row path);
// the row keys are split into one-arm keys with the other arm hanging, and kettlebells replace the dumbbells.
// Alternating (bilateral loop).
const L = require('./lib');
const { clone, r1 } = L;
const X = require('./families/b8-38');
const B = require('./families/b3-back');
const DBH = require('./families/dumbbell');

const src = require('./meta/chest-supported-dumbbell-row.json').exercise;
const muscles = clone(src.muscles);
const P = X.phased([
  ['setup', 'Chest on the pad, arms hanging', 0.8, 'inhale', 0.2, 'Straddle the seat, chest on the 40 degree pad, chin just over the top, balls of the feet planted behind. A kettlebell in each hand, arms hanging straight.'],
  ['pullR', 'Row right', 1.0, 'exhale', 0.85, 'Row the right bell to the lower ribs, elbow up and back close to the body; the left arm stays long.'],
  ['squeezeR', 'Squeeze', 0.3, 'hold', 0.9, 'Squeeze the right shoulder blade back for a moment.'],
  ['lowerR', 'Lower right', 1.4, 'inhale', 0.45, 'Lower the right bell slowly until the arm is straight.'],
  ['pullL', 'Row left', 1.0, 'exhale', 0.85, 'Row the left bell the same way; the right arm stays long.'],
  ['squeezeL', 'Squeeze', 0.3, 'hold', 0.9, 'Squeeze the left shoulder blade back.'],
  ['lowerL', 'Lower left', 1.4, 'inhale', 0.45, 'Lower the left bell slowly.'],
  ['reset', 'Arms straight', 0.4, 'natural', 0.2, 'Both arms long, chest still on the pad; repeat.'],
], muscles, { lats: 0.7, rhomboids_midtrap: 0.7 });
// one-sided curves: each side works in its own half of the loop
const half = (side) => (side === 'r' ? ['pullR', 'squeezeR', 'lowerR'] : ['pullL', 'squeezeL', 'lowerL']);
const G = require('./families/g3-meta');
const act = {};
for (const side of ['r', 'l']) {
  const phs = P.phases.map((p) => Object.assign({}, p, { e: half(side).includes(p.id) ? p.e : 0.15 }));
  const a = G.activation({ target: muscles.target.filter((m) => m.endsWith(`_${side}`)), synergist: muscles.synergist.filter((m) => m.endsWith(`_${side}`)), stabilizer: [] }, phs, { lats: 0.7, rhomboids_midtrap: 0.7 });
  Object.assign(act, a);
}
act.core = P.activation.core;
const meta = X.mkMeta('chest-supported-dumbbell-row', {
  id: 'kettlebell-incline-alternating-row', name: 'Kettlebell Incline Alternating Row', url: X.GV(25615, 'kettlebell-incline-alternating-row'),
  aliases: ['Chest-supported alternating kettlebell row', 'Incline bench alternating KB row', 'Kettlebell seal-style alternating row'],
  exercise: { equipment: ['Kettlebells (two)', 'Adjustable bench (40 degrees)'], laterality: 'Alternating arms' },
  cues: P.cues, timeline: P.timeline, activation: act,
  mistakes: [
    ['Lifting the chest off the pad to finish the row', 'Keep the chest on the pad; the arm and shoulder blade do the work.'],
    ['Twisting toward the working arm', 'Both shoulders stay level on the pad.'],
    ['Elbow flaring out wide', 'Elbow close to the side, pulled back toward the hip.'],
    ['Dropping the bell', 'Lower over 1-2 s until the arm is straight.'],
    ['Shrugging', 'Shoulders away from the ears; squeeze the shoulder blade back and down.'],
  ],
  guides: [{ id: 'rowPath', kind: 'path', joint: 'wrist_r', from: 0.8, to: 1.8, label: 'Right bell rows to the lower ribs' }],
  safety: { progressions: ['Heavier bells.', 'Pause 2 s at the top of each row.', 'Both arms together.'], regressions: ['Lighter bells.', 'One arm at a time for a full set.'] },
});
const ex = X.rebase(X.runAuthor('chest-supported-dumbbell-row'), meta);
const ARM = ['sc', 'shoulder', 'elbow', 'wrist'], N = 5, hang = ex.poses.r0;
const mix = (rp, lp) => { const q = clone(hang); for (const j of ARM) { q.ch[`${j}_r`] = clone(rp.ch[`${j}_r`]); q.ch[`${j}_l`] = clone(lp.ch[`${j}_l`]); } return q; };
const poses = { both: clone(hang) };
for (let i = 1; i <= N; i++) { poses[`R${i}`] = mix(ex.poses[`r${i}`], hang); poses[`L${i}`] = mix(hang, ex.poses[`r${i}`]); }
ex.poses = poses;
const ph = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, p]));
const ease = (u) => u * u * (3 - 2 * u), inv = (y) => { let a = 0, b = 1; for (let k = 0; k < 40; k++) { const m = (a + b) / 2; if (ease(m) < y) a = m; else b = m; } return (a + b) / 2; };
const FS = [0, 0.2, 0.4, 0.6, 0.8, 1];
const up = (S, a, b) => FS.slice(1).map((f, i) => ({ t: +(a + (b - a) * inv(f)).toFixed(3), pose: `${S}${i + 1}` }));
const down = (S, a, b) => FS.slice(0, N).reverse().map((f, i) => ({ t: +(a + (b - a) * inv(1 - f)).toFixed(3), pose: f === 0 ? 'both' : `${S}${N - 1 - i}` }));
ex.keyframes = [{ t: 0, pose: 'both' }, { t: ph.pullR.start, pose: 'both' }, ...up('R', ph.pullR.start, ph.pullR.end), { t: ph.squeezeR.end, pose: 'R5' }, ...down('R', ph.lowerR.start, ph.lowerR.end),
  ...up('L', ph.pullL.start, ph.pullL.end), { t: ph.squeezeL.end, pose: 'L5' }, ...down('L', ph.lowerL.start, ph.lowerL.end), { t: meta.timeline.duration, pose: 'both' }];
ex.props = ex.props.filter((p) => p.kind !== 'dumbbell').concat([X.kb('r'), X.kb('l')]);
const bench = DBH.bench({ x: -20, z: 0, seat: 40, height: 45, width: 28, angle: 40, back: 80, side: 1 });
const boxGap = X.bellBoxGap(ex, [{ side: 'r' }, { side: 'l' }], B.benchBoxes(bench));
const set = (p, f, v) => X.setKin(ex, p, f, v);
set('Tempo', 'setup', 'Hang 0.8 s'); set('Tempo', 'peak', 'Per arm: 1.0 s up, 0.3 s squeeze, 1.4 s down');
set('Elbow flexion', 'peak', `${ex.exercise.kinematics.find((k) => k.measure.startsWith('Elbow')).peak.replace(/^/, 'Working arm ')}; the other arm hangs straight`);
const rep = X.check(ex, { planted: ['leg_r', 'leg_l'], kbs: [{ side: 'r', skip: /^(hand|thumb|forearm)_r$/ }, { side: 'l', skip: /^(hand|thumb|forearm)_l$/ }] });
rep.benchGap = boxGap;
if (boxGap.d < -0.3) rep.bad.push(`kettlebell into the bench ${JSON.stringify(boxGap)}`);
X.finish(ex, rep, 'Kettlebell Incline Alternating Row');
