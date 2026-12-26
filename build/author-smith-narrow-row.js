// Smith Narrow Row: a bent-over row in the Smith
// machine with a narrow overhand grip (40 cm between the bar grips, hands about shoulder-joint width): feet hip width and
// planted, soft knees, hip hinge with a flat back until the trunk is about 30 degrees above level. The bar hangs from
// straight arms in front of the knees and is rowed to the lower belly with the elbows close to the sides (brushing the
// ribs), shoulder blades squeezing; pause, lower slowly. The body set-up and arm path are those of
// author-barbell-bent-over-wide-grip-row.js (balanced hinge, b5-bbhinge.js barArms) with the narrow grip and tucked elbow
// target; the free-bar loop is then turned into a Smith move (gear-g3lower.js smithify, mode 'arms': the rail line is
// fitted to the bar path and the arms re-solved so the hands' midpoint sits on it). Bilateral. Family b8-01.js.
const X8 = require('./families/b8-01');
X8.meta({
  id: 'smith-narrow-row', name: 'Smith Narrow Row', base: 'barbell-bent-over-wide-grip-row',
  url: '',
  aliases: ['Smith machine close-grip bent-over row', 'Smith narrow-grip row', 'Smith bent-over row (narrow grip)'],
  set: {
    'exercise.equipment': ['Smith machine'],
    'exercise.muscles': { target: ['lats_r', 'lats_l', 'rhomboids_midtrap_r', 'rhomboids_midtrap_l'], synergist: ['biceps_r', 'biceps_l', 'post_deltoid_r', 'post_deltoid_l', 'forearm_flexors_r', 'forearm_flexors_l'], stabilizer: ['spinal_extensors_r', 'spinal_extensors_l', 'glute_max_r', 'glute_max_l', 'hamstrings_r', 'hamstrings_l', 'core'] },
  },
  cues: ['Stand under the Smith bar, feet hip width, overhand grip about shoulder width; turn the bar off the pegs, soften the knees and hinge forward with a flat back, arms long.', 'Breathe out and row the bar straight up the rails to the lower belly, elbows close to the sides.', 'Squeeze the shoulder blades together for a moment at the top.', 'Breathe in and lower the bar under control to long arms.', 'Keep the hinge and the flat back; reset the brace before the next rep.'],
  mistakes: [['Standing up as you row', 'Hold the hinge still; only the arms and shoulder blades move.'], ['Rounding the back', 'Brace and keep the chest proud.'], ['Elbows flaring out', 'Keep the elbows close to the ribs with the narrow grip.'], ['Jerking the bar', 'Row smoothly and lower slowly.']],
  post: (m) => { for (const k of m.exercise.kinematics) if (/^Elbow/.test(k.measure)) k.norm = 'From long arms to about 90 degrees or more with the elbows close to the trunk (clinical opinion)'; },
});
const L = require('./lib');
const { V, r1, clone } = L;
const { makeFamily } = require('./families/lunge');
const B = require('./families/b3-back');
const BB = require('./families/barbell');
const EQ = require('./families/equip');
const H = require('./families/hips');
const X = require('./families/b5-bbhinge');
const meta = require('./meta/smith-narrow-row.json');

const F = makeFamily({ toe: 6, half: 11 });
const feet = { r: { c: 'flat', x: 0 }, l: { c: 'flat', x: 0 } };
const GW = 40, KG = 25, PITCH = +(process.env.P ?? -62), KNEE = 22;
const PALM = [-1, 0, 0], THUMB = [0, 0, -1];   // overhand: palms back toward the shins, right thumb toward the midline
const SC = [{ protract: 6, elevate: -2 }, { protract: -14, elevate: -1 }];
const st0 = {};
const base = B.hinge(F, { pitch: PITCH, knee: KNEE, feet, spine: { l5: -3, t12: 0, t6: 1 }, sc: SC[0], kg: KG, midfoot: 5,
  arms: (p) => { const q = X.hangBar(p, F.contacts, { gw: GW, palm: PALM, thumb: THUMB, clear: 1.5, state: st0, guesses: [[60, 20, 30, 5, 150], [80, 40, 0, 5, 100], [40, 10, 20, 5, 160], [0, 10, 0, 5, 90]] }); return q; } });
const P0 = base.pose, C0 = P0.__bar; delete P0.__bar;
// top: bar against the lower belly, found from inside the trunk along the belly's outward normal
const W0 = F.fk(P0), UP = +(process.env.UP ?? 0.55);
const inside = V.lerp(W0.pelvis.p, W0.neck_c7.p, UP);
const C1 = X.touchAlong(W0, [inside[0], inside[1], 0], L.Q.rot(W0.spine_l5.q, [1, 0, 0]), GW / 2 - 6, { margin: 2.5 });
const state = {};
function at(f) {
  const g = f * f * (3 - 2 * f) * 0.4 + f * 0.6;
  const p = clone(P0);
  p.ch.sc_r = { protract: r1(SC[0].protract + (SC[1].protract - SC[0].protract) * g), elevate: r1(SC[0].elevate + (SC[1].elevate - SC[0].elevate) * g) }; p.ch.sc_l = clone(p.ch.sc_r);
  // bar path: up first, then in toward the belly (a slight bow away from the thighs)
  const c = V.add(V.lerp(C0, C1, g), [3 * Math.sin(Math.PI * g), 0, 0]);
  const W = L.fk(p, F.contacts), E = X.elbowAt(W, -14, 6);
  return X.barArms(p, c, GW, { palm: null, thumb: THUMB, elbow: g > 0.4 ? E : null, elbowW: 0.8 * (g - 0.4) / 0.6, dirW: 1.0, wristW: 0.3 }, state);
}
const FS = [0, 0.08, 0.15, 0.22, 0.3, 0.37, 0.45, 0.52, 0.6, 0.7, 0.8, 0.9, 1], N = FS.length - 1;
const poses = {};
state.guess = st0.guess; state.keep = true;   // one continuous branch from the hang (re-solved with the row objectives)
for (let i = 0; i <= N; i++) poses[`r${i}`] = B.wrapPose(at(FS[i]));
const D = meta.timeline.duration, ph0 = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, [p.start, p.end]]));
const keyframes = [{ t: 0, pose: 'r0' }, ...X.eased('r', FS, ph0.pull[0], ph0.pull[1]), ...X.eased('r', FS, ph0.lower[0], ph0.lower[1], true), { t: D, pose: 'r0' }];
const ex = H.module_(meta, F.contacts, poses, keyframes);
ex.props = [BB.barbellProp()];
const Wt = F.fk(poses[`r${N}`]);
const R8 = X8.smithFromEx('smith-narrow-row', ex, { mode: 'arms', dt: 0.05, planted: ['leg_r', 'leg_l'] });
const set = X8.tolerantSet(R8.ex), d = (v) => `≈${Math.round(v)}°`;
set('Trunk angle', 'setup', `${d(90 - B.trunkLean(W0))} above level, spine neutral`); set('Trunk angle', 'peak', 'Unchanged (held)');
set('Knee flexion', 'setup', d(B.kneeOf(W0, 'r'))); set('Knee flexion', 'peak', 'Unchanged');
set('Elbow flexion', 'setup', `${d(B.elbowOf(W0, 'r'))}, overhand ${GW} cm grip`); set('Elbow flexion', 'peak', `${d(B.elbowOf(Wt, 'r'))}, elbows ${r1(Wt.elbow_r.p[2] - Wt.shoulder_r.p[2])} cm out from the shoulders`);
const ph = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, [p.start, p.end]])), D2 = meta.timeline.duration;
set('Tempo', 'setup', `Hold ${ph.setup[1]} s`); set('Tempo', 'peak', `${r1(ph.pull[1] - ph.pull[0])} s up, ${r1(ph.squeeze[1] - ph.squeeze[0])} s squeeze, ${r1(ph.lower[1] - ph.lower[0])} s down`);
L.write(R8.ex);

