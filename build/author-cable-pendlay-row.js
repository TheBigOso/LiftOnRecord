// Cable Pendlay Row: a Pendlay-style row on a low pulley.
// Feet hip width and planted, knees bent about 25 degrees, hip hinge with a flat back until the trunk is nearly level
// (about 10-15 degrees above the floor), facing a low pulley well in front of the feet; a straight cable bar (cable
// attachment 'bar'), overhand grip a little wider than the shoulders (58 cm between the grip points). From the arms long
// under the shoulders the bar is rowed explosively to the lower chest, elbows out about 60 degrees from the trunk and the
// shoulder blades squeezing; brief squeeze, controlled return to straight arms and a short pause (the cable keeps the
// tension on, standing in for the floor dead stop of the barbell version). The hinge is held still. Built like
// author-barbell-bent-over-wide-grip-row.js (barbell.js armsOnBar via b5-bbhinge.js barArms) with the cable bar and
// tower in place of the barbell. Bilateral.
const L = require('./lib');
const { V, r1, clone } = L;
const { makeFamily } = require('./families/lunge');
const B = require('./families/b3-back');
const BB = require('./families/barbell');
const EQ = require('./families/equip');
const H = require('./families/hips');
const X = require('./families/b5-bbhinge');
const B8 = require('./families/b8-09');
const M7 = require('./families/b7-04');
const meta = B8.cloneMeta('barbell-bent-over-wide-grip-row', 'cable-pendlay-row', {
  name: 'Cable Pendlay Row', aliases: ['Low-pulley Pendlay row', 'Cable bent-over row, back level', 'Strict cable bent-over bar row'],
  ref: B8.gv(23089, 'cable-pendlay-row', 'Cable Pendlay Row'),
  equipment: ['Cable machine (low pulley)', 'Straight bar attachment'],
  muscles: { target: ['lats*', 'rhomboids_midtrap*'], synergist: ['post_deltoid*', 'biceps*', 'forearm_flexors*', 'upper_traps*'], stabilizer: ['spinal_extensors*', 'hamstrings*', 'glute_max*', 'core'] },
  effort: [0.4, 1, 1, 0.6, 0.4],
  notes: { lats: 'Pull the upper arms back beside the trunk.', rhomboids_midtrap: 'Draw the shoulder blades together.', post_deltoid: 'Helps pull the arms back.', biceps: 'Bend the elbows.', forearm_flexors: 'Grip the bar.', upper_traps: 'Steady the shoulder girdle.', spinal_extensors: 'Hold the nearly level back still; bent-over rows load the back extensors (Fenwick 2009).', hamstrings: 'Hold the hinge.', glute_max: 'Hold the hips in the hinge.', core: 'Braces the trunk.' },
  cues: ['Face a low pulley with a straight bar; feet hip width, knees bent, hinge until the back is nearly level with the floor, overhand grip a little wider than the shoulders, arms long under the shoulders.',
    'Row the bar fast to the lower chest, elbows back and a little out, without lifting the chest.',
    'Squeeze the shoulder blades together for a moment; the back stays level and still.',
    'Return the bar under control to straight arms.',
    'Pause with the arms long and the back flat, then row again.'],
  mistakes: [['Standing up as you row', 'Keep the back nearly level the whole set.'], ['Rounding the back to reach the bar', 'Hinge from the hips with a flat back; bend the knees a little more.'], ['Shrugging the shoulders to the ears', 'Pull the elbows back, shoulders down.'], ['Letting the cable pull you forward', 'Weight on the mid-foot, brace the trunk.']],
  kin: [['Trunk angle', 'Nearly level, about 0-15 degrees above horizontal (Pendlay style; common coaching); bent-over rows load the lumbar extensors (Fenwick 2009)'], ['Elbow flexion', 'From nearly straight to about 90-100 degrees, elbows out about 45-70 degrees from the trunk (clinical opinion)']],
  phaseLabels: ['Back level, arms long', 'Row fast', 'Squeeze', 'Return', 'Pause'],
});

const F = makeFamily({ toe: 6, half: 11 });
const feet = { r: { c: 'flat', x: 0 }, l: { c: 'flat', x: 0 } };
const GW = +(process.env.GW ?? 58), KG = 6, PITCH = +(process.env.P ?? -80), KNEE = +(process.env.KN ?? 26);
const PALM = [-1, 0, 0], THUMB = [0, 0, -1];   // overhand: palms back toward the shins, right thumb toward the midline
const SC = [{ protract: 6, elevate: -2 }, { protract: -14, elevate: -1 }];
const st0 = {};
const base = B.hinge(F, { pitch: PITCH, knee: KNEE, feet, spine: { l5: -3, t12: 0, t6: 1 }, sc: SC[0], kg: KG, midfoot: 5,
  arms: (p) => { const q = X.hangBar(p, F.contacts, { gw: GW, palm: PALM, thumb: THUMB, clear: 1.5, state: st0, guesses: [[60, 20, 30, 5, 150], [80, 40, 0, 5, 100], [40, 10, 20, 5, 160], [0, 10, 0, 5, 90]] }); return q; } });
const P0 = base.pose, C0 = P0.__bar; delete P0.__bar;
// top: bar against the lower belly, found from inside the trunk along the belly's outward normal
const W0 = F.fk(P0), UP = +(process.env.UP ?? 0.55);
const inside = V.lerp(W0.pelvis.p, W0.neck_c7.p, UP);
const C1 = X.touchAlong(W0, [inside[0], inside[1], 0], L.Q.rot(W0.spine_l5.q, [1, 0, 0]), GW / 2 - 6, { margin: 0.8 });
const state = {};
function at(f) {
  const g = f * f * (3 - 2 * f) * 0.4 + f * 0.6;
  const p = clone(P0);
  p.ch.sc_r = { protract: r1(SC[0].protract + (SC[1].protract - SC[0].protract) * g), elevate: r1(SC[0].elevate + (SC[1].elevate - SC[0].elevate) * g) }; p.ch.sc_l = clone(p.ch.sc_r);
  // bar path: up first, then in toward the belly (a slight bow away from the thighs)
  const c = V.add(V.lerp(C0, C1, g), [3 * Math.sin(Math.PI * g), 0, 0]);
  const W = L.fk(p, F.contacts), E = X.elbowAt(W, +(process.env.EU ?? 2), +(process.env.EZ ?? 28));
  return X.barArms(p, c, GW, { palm: null, thumb: THUMB, elbow: g > 0.05 ? E : null, elbowW: 0.8 * g * g, dirW: 1.0, wristW: 0.3 }, state);
}
const FS = [0, 0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.35, 0.4, 0.45, 0.5, 0.55, 0.6, 0.7, 0.8, 0.9, 1], N = FS.length - 1;
const poses = {};
state.guess = st0.guess; state.keep = true; state.nearest = false;   // one continuous branch from the hang (re-solved with the row objectives)
for (let i = 0; i <= N; i++) poses[`r${i}`] = B.wrapPose(at(FS[i]));
const ph = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, [p.start, p.end]])), D = meta.timeline.duration;
const keyframes = [{ t: 0, pose: 'r0' }, ...X.eased('r', FS, ph.pull[0], ph.pull[1]), ...X.eased('r', FS, ph.lower[0], ph.lower[1], true), { t: D, pose: 'r0' }];
const ex = H.module_(meta, F.contacts, poses, keyframes);
ex.props = [BB.barbellProp()];
const sw = BB.sweep(ex, { fixed: ['ankle_r', 'ankle_l', 'pelvis'] });
const ANCHOR = [r1(C0[0] + +(process.env.AXD ?? 85)), 8, 0];
ex.props = [EQ.cableTower(ANCHOR), { id: 'bar', kind: 'cable', attachment: 'bar', size: [GW + 14, 3, 3], anchor: ANCHOR.slice(), attach: { joint: 'wrist_r', with: 'wrist_l', grip: 'bar' } }];
const crep = M7.check('cable-pendlay-row', ex, { lines: [{ anchor: ANCHOR, side: 'r' }, { anchor: ANCHOR, side: 'l' }], measure: 'rootTravel' });
const Wt = F.fk(poses[`r${N}`]), bt = EQ.barAt(Wt, BB.GRIP);
const set = H.setKin(ex), d = (v) => `≈${Math.round(v)}°`;
set('Trunk angle', 'setup', `${d(90 - B.trunkLean(W0))} above level (hip channel ${d(P0.ch.hip_r.flex)}), spine neutral`); set('Trunk angle', 'peak', 'Unchanged (held)');
set('Knee flexion', 'setup', d(B.kneeOf(W0, 'r'))); set('Knee flexion', 'peak', 'Unchanged');
set('Elbow flexion', 'setup', `${d(B.elbowOf(W0, 'r'))}, overhand ${GW} cm grip (handle centres)`); set('Elbow flexion', 'peak', `${d(B.elbowOf(Wt, 'r'))}, bar at the lower chest; shoulder blades retracted (clavicle protraction ${SC[0].protract}° to ${SC[1].protract}°)`);
set('Tempo', 'setup', `Hold ${ph.setup[1]} s`); set('Tempo', 'peak', `${r1(ph.pull[1] - ph.pull[0])} s up, ${r1(ph.squeeze[1] - ph.squeeze[0])} s squeeze, ${r1(ph.lower[1] - ph.lower[0])} s down, ${r1(D - ph.lower[1])} s reset`);
console.log(`Cable Pendlay Row: lines ${JSON.stringify(crep.rep)}\n  wrote ${L.write(ex)}\n  trunk ${r1(90 - B.trunkLean(W0))} above level, elbow ${r1(B.elbowOf(W0, 'r'))}->${r1(B.elbowOf(Wt, 'r'))}, bar ${C0.map(r1)} -> ${bt.c.map(r1)} (target ${C1.map(r1)})\n  sweep ${JSON.stringify(sw)} gripErr ${state.err.toFixed(2)} hangErr ${st0.err.toFixed(2)}`);
if (sw.widthRange > 1.0 || state.err > 0.5) { console.error('FAIL: hands do not stay on the bar at a constant grip width'); process.exitCode = 1; }
if (sw.barBody < -0.3) { console.error('FAIL: bar through the body'); process.exitCode = 1; }
if (sw.slide > 0.05 || sw.drift > 0.05) { console.error('FAIL: planted feet move'); process.exitCode = 1; }
