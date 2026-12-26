// Smith Unilateral Side Lunge: the authored free-barbell
// module barbell-lateral-lunge (bar on the upper traps, a wide step out to the right, hips sat back over the right foot,
// left leg straight, push back to the middle) turned into a Smith machine move (build/families/gear-g3lower.js smithify,
// mode 'root'). The Smith bar cannot move sideways, so every dense key moves the whole body (the feet staying on their
// targets) to keep the bar on the fixed rail line: the trunk stays over the middle while the hips sit toward the
// stepping leg. One side per set (unilateral); authored on the right (the player mirrors it).
const B7 = require('./families/b7-01');
B7.metaFrom({
  id: 'smith-unilateral-side-lunge', name: 'Smith Unilateral Side Lunge', base: 'barbell-lateral-lunge',
  url: '',
  aliases: ['Smith machine side lunge', 'Smith lateral lunge', 'Smith single-side lateral lunge'],
  set: {
    'exercise.equipment': ['Smith machine'], 'exercise.laterality': 'Unilateral (one side per set)',
    'exercise.safety.cautions': ['Set the safety stops just under the lowest bar position; unhook and rehook the bar with a small turn of the wrists.', 'Keep the bar on the muscle of the upper back, never on the neck.', 'The bar cannot move sideways: keep the trunk under it and let the hips travel; shorten the step if the bar pulls you off balance.', 'Groin or knee pain: shorten the step and reduce depth.', 'Stop if sharp pain, numbness, tingling or giving-way occurs.', 'Muscle glow colours and activation curves are illustrative, not measured EMG.'],
    'exercise.safety.regressions': ['Bodyweight side lunge.', 'Goblet lateral lunge.'],
    'exercise.safety.progressions': ['Heavier bar.', 'Pause at the bottom.', 'Barbell lateral lunge (free bar).'],
  },
  cues: ['Set the Smith bar on the upper traps, hands just outside the shoulders; unhook it and stand tall under it, feet hip width.', 'Take a wide step straight out to the right, toes pointing forward or slightly out; the bar stays over the middle.', 'Sit the hips back and toward the right foot, right knee over the toes, left leg straight with both heels down; chest up under the bar.', null, 'Stand tall, re-brace and repeat on the same side; switch sides next set.'],
  extraKin: [['Bar path', 'Fixed by the Smith rails: the bar moves only up and down, so the trunk stays under it (common coaching)', []]],
});
// Base: the free-bar loop from the wide stance on (feet already apart under the bar: the Smith bar cannot travel with a
// side step), with the trunk bent sideways toward the trailing leg in proportion to the hips' shift (up to about 24
// degrees over the three spine joints), so the bar stays near the middle; smithify then centres it exactly.
const L = require('./lib'), { clone, r1 } = L;
const G = require('./families/gear-g3lower');
const SG = require('./families/gear-smith');
const H = require('./families/hips');
const metaPath = require('path').join(__dirname, 'meta/smith-unilateral-side-lunge.json');
const meta = JSON.parse(require('fs').readFileSync(metaPath, 'utf8'));
// timeline: old base times -> new (the side step is gone; the 'step' phase is the start of the hip shift)
const OLD = [0, 0.8, 1.4, 2.6, 2.9, 4.3, 6], NEW = [0, 0.8, 1.05, 2.4, 2.7, 3.9, 4.8];
const remap = (t) => { for (let i = 0; i + 1 < OLD.length; i++) if (t <= OLD[i + 1] + 1e-9) return +(NEW[i] + ((t - OLD[i]) * (NEW[i + 1] - NEW[i])) / (OLD[i + 1] - OLD[i])).toFixed(3); return NEW[NEW.length - 1]; };
const PH = [[0, 0.8, 'Stand wide under the bar'], [0.8, 1.05, 'Start the hip shift'], [1.05, 2.4, 'Sit toward the right foot'], [2.4, 3.9, 'Push back to the middle'], [3.9, 4.8, 'Stand wide, reset']];
meta.timeline.duration = 4.8; meta.timeline.phases.forEach((p, i) => { p.start = PH[i][0]; p.end = PH[i][1]; p.label = PH[i][2]; });
for (const k in meta.activation) { const c = meta.activation[k].map(([t, v]) => [remap(t), v]); meta.activation[k] = c.filter((q, i) => i === 0 || q[0] > c[i - 1][0]); }
meta.guides = [{ id: 'hipPath', kind: 'path', joint: 'pelvis', from: 1.05, to: 2.7, label: 'Hips sit toward the right foot' }, { id: 'kneeAngle', kind: 'jointAngle', joint: 'knee_r', normBand: [80, 100], label: 'Working knee about 80-100' }];
meta.exercise.cues[1].text = 'Brace; start shifting the hips toward the right foot, toes pointing forward or slightly out; the bar stays over the middle.';
require('fs').writeFileSync(metaPath, JSON.stringify(require('./clean-meta')(meta), null, 1));
const base = G.fromBase('barbell-lateral-lunge');
const Z0 = base.poses.wide.root.pos[2], K = +(process.env.K ?? 0.9);
const keys = [['wide', 0], ['wide', 0.8], ['d15', 1.05], ['d33', 1.35], ['d66', 1.85], ['bottom', 2.4], ['settle', 2.55], ['bottom', 2.7], ['r50', 3.2], ['r20', 3.55], ['wide', 3.9], ['wide', 4.8]];
for (const nm of new Set(keys.map((k) => k[0]))) {
  const p = base.poses[nm], dz = p.root.pos[2] - Z0, lf = Math.max(-24, -K * dz);
  p.ch.spine_l5.latFlex = r1(lf * 0.4); p.ch.spine_t12.latFlex = r1(lf * 0.35); p.ch.spine_t6.latFlex = r1(lf * 0.25);
}
for (const [nm, d] of [['wide', 2.5], ['d15', 3], ['r20', 3], ['d33', 2.5]]) base.poses[nm].root.pos[1] = r1(base.poses[nm].root.pos[1] - d); // the hips stay nearer the middle, so they sit a little lower to keep both feet down
base.keyframes = keys.map(([pose, t]) => ({ t, pose }));
for (const k of Object.keys(base.poses)) if (!keys.some((x) => x[0] === k)) delete base.poses[k];
base.timeline = meta.timeline;
const r = G.smithify(base, { mode: 'root' }), ex = G.attachMeta(r.ex, meta);
G.kinFromBase(ex, base);
const sw = SG.sweep(ex, r.sm, { skip: /^(hand|thumb|forearm)_|^traps_|^chest$|^neck$|^deltoid_/ });
const rep = H.loopReport(ex, { planted: ['leg_r', 'leg_l'] });
const set = H.setKin(ex), P0 = ex.poses[ex.keyframes[0].pose], PB = Object.values(ex.poses).reduce((a, b) => (b.root.pos[1] < a.root.pos[1] ? b : a)), Wt = L.fk(P0, ex.contacts), Wb = L.fk(PB, ex.contacts);
set('Step width', 'setup', `${r1(Wt.ankle_r.p[2] - Wt.ankle_l.p[2])} cm between the ankle centres from the start (no side step under the fixed bar)`); set('Step width', 'peak', 'Unchanged (feet planted)');
set('Stepping knee', 'setup', `≈${Math.round(H.kneeOf(Wt, 'r'))}°`); set('Stepping knee', 'peak', `≈${Math.round(H.kneeOf(Wb, 'r'))}°`);
set('Straight leg', 'setup', `≈${Math.round(H.kneeOf(Wt, 'l'))}°`); set('Straight leg', 'peak', `≈${Math.round(H.kneeOf(Wb, 'l'))}°`);
set('Bar path', 'setup', `Smith rails ${Math.abs(r.sm.incline).toFixed(1)}° from vertical over the middle of the stance, bar ${r1(r.top)} cm high`); set('Bar path', 'peak', `${r1(r.bot)} cm at the bottom; the trunk bends sideways up to ≈${Math.round(Math.abs(PB.ch.spine_l5.latFlex + PB.ch.spine_t12.latFlex + PB.ch.spine_t6.latFlex))}° to stay under it`);
set('Tempo', 'setup', 'Hold 0.8 s'); set('Tempo', 'peak', '1.6 s down, 0.3 s pause, 1.2 s up, 0.9 s reset');
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  line ${JSON.stringify(r.line)} top ${r1(r.top)} bot ${r1(r.bot)} keyWorst ${r.fit.keyWorst}\n  sweep ${JSON.stringify(sw)}\n  ${JSON.stringify({ floor: rep.floor, slide: rep.slide })} knees ${Math.round(H.kneeOf(Wb, 'r'))}/${Math.round(H.kneeOf(Wb, 'l'))} pelvis z ${r1(Wt.pelvis.p[2])} -> ${r1(Wb.pelvis.p[2])}`);
SG.fail(sw, {});
if (rep.slide > 0.05) { console.error('FAIL: planted feet slide'); process.exitCode = 1; }
