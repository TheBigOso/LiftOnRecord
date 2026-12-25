// Barbell Banded Romanian Deadlift:
// a barbell Romanian deadlift with a resistance band looped over each
// end of the bar (on the sleeve, just inside the plates) and run down under the feet, so the band tension rises as the bar
// rises. Stand tall with the bar in front of the thighs, overhand grip just outside the legs (50 cm between the handle
// centres), feet hip width. Unlock the knees (about 20 degrees, then fixed), push the hips back with a flat back and slide
// the bar down the front of the legs to just below the knees, then drive the hips forward to stand tall against the
// bands. Built on the barbell stiff-legged deadlift author (b3-back hinge, b5-bbhinge hangBar: the bar hangs from straight
// arms just clear of the legs, the root balanced over mid-foot) with more knee bend and a shorter range; band ends as in
// author-barbell-banded-bench-press.js (one-hand band props whose end sits out along the bar on the sleeve). Bilateral.
const L = require('./lib');
const { r1 } = L;
const { makeFamily } = require('./families/lunge');
const B = require('./families/b3-back');
const BB = require('./families/barbell');
const EQ = require('./families/equip');
const H = require('./families/hips');
const { V } = L;
const X = require('./families/b5-bbhinge');
const Z = require('./families/b8-38');
const meta = Z.mkMeta('barbell-stiff-legged-deadlift', {
  id: 'barbell-banded-romanian-deadlift', name: 'Barbell Banded Romanian Deadlift', url: Z.GV(10205, 'barbell-banded-romanian-deadlift', true),
  aliases: ['Banded RDL', 'Barbell RDL with bands', 'Band-resisted Romanian deadlift', 'Accommodating-resistance RDL'],
  exercise: { equipment: ['Barbell', 'Resistance bands (two, under the feet)'], bodyPart: 'Hips (glutes and hamstrings)', mechanics: 'Compound hip hinge with accommodating band resistance' },
  labels: ['Stand tall', 'Hinge, knees soft', 'Just below the knees', 'Hips forward, stand', 'Tall, reset'],
  cues: [
    'Stand on the bands, feet hip width, bar in front of the thighs with a band looped over each sleeve; overhand grip just outside the legs, arms straight. Unlock the knees.',
    'Push the hips straight back and slide the bar down the front of the thighs with a flat back; the knees keep their small bend.',
    'Stop just below the knees, or when the hamstrings are fully stretched, before the back starts to round.',
    'Drive the hips forward and stand up tall against the bands, the bar close to the legs.',
    'Squeeze the glutes at the top without leaning back; the bands are tightest here.',
  ],
  mistakes: [
    ['Squatting the bar down (knees travel forward)', 'Keep the shins nearly vertical; the hips go back, not down.'],
    ['Rounding the back to reach lower', 'Stop where the back stays flat; just below the knee is plenty.'],
    ['Letting the bands pull the bar away from the legs', 'Keep the lats tight and the bar brushing the thighs.'],
    ['Leaning back at the top against the bands', 'Finish tall with the glutes, ribs down.'],
    ['Bands set up uneven', 'Same band and the same loop length on both sides; check before each set.'],
  ],
  safety: { cautions: ['Stop if you feel sharp, radiating or nerve-type pain.', 'Check both bands before each set: a band that slips off the sleeve or snaps can hit you.', 'Choose a bar load and band you can control with a flat back.'], regressions: ['Barbell Romanian deadlift without bands.', 'Lighter bands.', 'Dumbbell Romanian deadlift.'], progressions: ['Stronger bands.', 'Slower lowering (3 s).', 'A pause just below the knees.'] },
});

const HALF = 11, GW = 50, KG = 25, MIDFOOT = 5;
const F = makeFamily({ toe: 6, half: HALF });
const feet = { r: { c: 'flat', x: 0 }, l: { c: 'flat', x: 0 } };
const state = {};
const arms = (p) => { const q = X.hangBar(p, F.contacts, { gw: GW, clear: 1.0, state }); delete q.__bar; return q; };
function hinge(pitch, knee, g) {
  return B.hinge(F, { pitch: r1(pitch), knee: r1(knee), feet, spine: { l5: r1(-3 * g), t12: r1(1 * g), t6: r1(2 * g) }, sc: { protract: r1(2 + 4 * g), elevate: r1(-2 - 3 * g) }, kg: KG, midfoot: MIDFOOT, arms });
}
const KNEE_TOP = 5, KNEE_B = 20, HIP_MAX = +(process.env.HIPMAX ?? 98);
// bottom: deepest pitch with hip flexion at HIP_MAX (the bar then sits around mid-shin)
let pa = -40, pb = -110;
for (let i = 0; i < 20; i++) { const pm = (pa + pb) / 2, r = hinge(pm, KNEE_B, 1); if (r.pose.ch.hip_r.flex < HIP_MAX) pa = pm; else pb = pm; }
const PITCH_B = r1((pa + pb) / 2);
function at(f) { const g = f * f * (3 - 2 * f) * 0.35 + f * 0.65; return hinge(PITCH_B * g, KNEE_TOP + (KNEE_B - KNEE_TOP) * Math.min(1, f / 0.3), g).pose; }
const FS = [0, 0.12, 0.25, 0.38, 0.5, 0.62, 0.75, 0.88, 1], N = FS.length - 1;
const poses = {};
FS.forEach((f, i) => { poses[`h${i}`] = at(f); });
const ph = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, [p.start, p.end]])), D = meta.timeline.duration;
const keyframes = [{ t: 0, pose: 'h0' }, ...X.eased('h', FS, ph.lower[0], ph.lower[1]), ...X.eased('h', FS, ph.rise[0], ph.rise[1], true), { t: D, pose: 'h0' }];
const ex = H.module_(meta, F.contacts, poses, keyframes);
// bands: from under the arch of each foot (floor) up to the sleeve, OUT cm outside the hand along the bar
const SLEEVE_Z = 67, OUT = r1(SLEEVE_Z - GW / 2), BAR_OFF = [4.2, 2.6, 0];
const W0f = F.fk(poses.h0), footX = r1((W0f.ankle_r.p[0] + W0f.toe_r.p[0]) / 2), footZ = r1(W0f.ankle_r.p[2] + 3);
const band = (s) => ({ id: `band_${s}`, kind: 'band', color: '#d9534f', attach: { joint: `wrist_${s}`, grip: 'bar', offset: [BAR_OFF[0], BAR_OFF[1], OUT] }, anchor: [footX, 0.5, s === 'r' ? footZ : -footZ] });
ex.props = [BB.barbellProp(), band('r'), band('l')];
let line = { d: 1e9 }, stretch = [1e9, -1e9];
const bandProbe = (W) => { const b = EQ.barAt(W, BB.GRIP); for (const s of ['r', 'l']) { const g = s === 'r' ? b.r : b.l, end = V.add(g, V.scale(b.ax, (s === 'r' ? 1 : -1) * OUT)), anc = ex.props.find((p) => p.id === `band_${s}`).anchor;
  const c = EQ.lineClear(W, anc, end, 0.6, { skip: /^(foot|toe)_/ }); if (c.d < line.d) line = { d: +c.d.toFixed(2), id: c.id }; const len = V.len(V.sub(end, anc)); stretch = [Math.min(stretch[0], len), Math.max(stretch[1], len)]; } };
const sw = BB.sweep(ex, { fixed: ['ankle_r', 'ankle_l', 'toe_r', 'toe_l'], probe: bandProbe });
const Wt = F.fk(poses.h0), Wb = F.fk(poses[`h${N}`]), bb = EQ.barAt(Wb, BB.GRIP), pB = poses[`h${N}`];
const set = H.setKin(ex), d = (v) => `≈${Math.round(v)}°`;
set('Hip flexion', 'setup', `${d(poses.h0.ch.hip_r.flex)} standing`); set('Hip flexion', 'peak', `${d(pB.ch.hip_r.flex)} (joint channel) at the bottom`);
set('Knee flexion', 'setup', d(B.kneeOf(Wt, 'r'))); set('Knee flexion', 'peak', `${d(B.kneeOf(Wb, 'r'))}, soft and fixed`);
set('Trunk inclination', 'setup', `${d(B.trunkLean(Wt))} from vertical`); set('Trunk inclination', 'peak', `${d(B.trunkLean(Wb))} from vertical (${d(90 - B.trunkLean(Wb))} from level), back flat`);
set('Bar path', 'setup', `Bar against the thighs, grip ${GW} cm (handle centres)`); set('Bar path', 'peak', `Bar ${r1(bb.c[1])} cm up at the bottom (shin top ${r1(Wb.knee_r.p[1])} cm), plates ${r1(EQ.barMinY(Wb, { grip: BB.GRIP }))} cm off the floor, ${r1(bb.c[0] - MIDFOOT)} cm from mid-foot`);
set('Bar path', 'peak', `Bar ${r1(bb.c[1])} cm up at the bottom (knee joint ${r1(Wb.knee_r.p[1])} cm), ${r1(bb.c[0] - MIDFOOT)} cm from mid-foot; bands ${r1(stretch[0])} cm long at the bottom to ${r1(stretch[1])} cm standing`);
set('Tempo', 'setup', `Stand ${ph.setup[1]} s`); set('Tempo', 'peak', `${r1(ph.lower[1] - ph.lower[0])} s down, ${r1(ph.bottom[1] - ph.bottom[0])} s pause, ${r1(ph.rise[1] - ph.rise[0])} s up, ${r1(D - ph.rise[1])} s reset`);
Z.measureRange(ex, meta, { pad: 6 });
console.log(`Barbell Banded Romanian Deadlift: band ${JSON.stringify(line)} wrote ${L.write(ex)}\n  bottom pitch ${PITCH_B}, hip ${pB.ch.hip_r.flex}, knee ${r1(B.kneeOf(Wb, 'r'))}, trunk ${r1(B.trunkLean(Wb))}, bar ${bb.c.map(r1)}\n  sweep ${JSON.stringify(sw)} gripErr ${state.err.toFixed(2)}`);
if (sw.widthRange > 1.0 || state.err > 0.5) { console.error('FAIL: hands do not stay on the bar at a constant grip width'); process.exitCode = 1; }
if (sw.barFloor < 0 || sw.barBody < 0) { console.error('FAIL: plates through the floor or bar through the body'); process.exitCode = 1; }
if (sw.slide > 0.05 || sw.drift > 0.05) { console.error('FAIL: planted feet move'); process.exitCode = 1; }
if (line.d < 0.3) { console.error('FAIL: band through the body'); process.exitCode = 1; }
if (pB.ch.hip_r.flex > 139) { console.error('FAIL: hip flexion at the rig limit'); process.exitCode = 1; }
