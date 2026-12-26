// Smith Incline Shoulder Raises:
// lying on a 30 degree incline bench under the Smith bar, overhand grip about
// shoulder width (46 cm between the bar grips), arms straight up over the shoulders. Only the shoulder blades move: they
// pinch back (bar sinks a few cm down the rails), then reach forward around the ribs (scapular protraction), raising the
// bar up the rails with the elbows straight; pause, lower under control. Body set-up from the Smith incline press
// (author-smith-incline-close-grip-bench-press.js: same bench, buttocks in the crease, feet planted, vertical rails); each
// key sets the shoulder-blade protraction and re-solves the arms so the hands' midpoint stays on the rail line with the
// grip width constant (gear-g3lower correct, mode 'arms'). Bilateral. Family build/families/b8-29.js.
const L = require('./lib');
const { R, V, rig, r1, clone } = L;
const F = require('./families/b8-29');
const G = require('./families/gear-g3lower');
const SG = require('./families/gear-smith');
const EQ = require('./families/equip');
const D = 4.4, PR = [-12, 20], GW = 46;
const ph = [['setup', 'Shoulder blades pinched, arms long', 0, 0.8, 'inhale'], ['raise', 'Reach the bar up', 0.8, 1.8, 'exhale'], ['hold', 'Hold, blades forward', 1.8, 2.4, 'hold'], ['lower', 'Pinch back down', 2.4, 3.8, 'inhale'], ['reset', 'Reset', 3.8, D, 'natural']];
const timeline = { duration: D, fps: 60, loop: true, interpolation: 'monotoneCubic', phases: ph.map(([id, label, start, end, breath], i) => ({ id, label, start, end, breath, cue: `c${i + 1}` })) };
const cur = (lo, hi) => [[0, lo], [0.8, lo], [1.8, hi], [2.4, hi], [3.8, lo], [D, lo]];
const activation = { serratus_r: cur(0.2, 0.85), serratus_l: cur(0.2, 0.85), pec_r: cur(0.15, 0.35), pec_l: cur(0.15, 0.35), ant_deltoid_r: cur(0.25, 0.4), ant_deltoid_l: cur(0.25, 0.4), triceps_r: cur(0.25, 0.3), triceps_l: cur(0.25, 0.3), rhomboids_midtrap_r: cur(0.35, 0.15), rhomboids_midtrap_l: cur(0.35, 0.15), core: cur(0.2, 0.25) };
const meta = F.meta('smith-incline-close-grip-bench-press', {
  id: 'smith-incline-shoulder-raises', name: 'Smith Incline Shoulder Raises', url: '',
  aliases: ['Smith incline scapular protraction', 'Smith incline serratus press', 'Smith machine incline shoulder-blade raise'],
  exercise: {
    bodyPart: 'Back (shoulder blades; serratus anterior)', secondaryBodyParts: ['Chest', 'Front shoulders'], mechanics: 'Isolation (shoulder blade protraction / retraction)',
    muscles: { target: ['serratus_r', 'serratus_l'], synergist: ['pec_r', 'pec_l', 'ant_deltoid_r', 'ant_deltoid_l'], stabilizer: ['triceps_r', 'triceps_l', 'core'], lengthened: ['rhomboids_midtrap_r', 'rhomboids_midtrap_l'] },
    muscleNotes: { serratus_r: 'Pulls the shoulder blade forward around the ribs, lifting the bar.', serratus_l: 'Pulls the shoulder blade forward around the ribs, lifting the bar.', pec_r: 'Helps reach the arm forward.', pec_l: 'Helps reach the arm forward.', ant_deltoid_r: 'Holds the arm up over the shoulder.', ant_deltoid_l: 'Holds the arm up over the shoulder.', triceps_r: 'Keeps the elbow straight.', triceps_l: 'Keeps the elbow straight.', rhomboids_midtrap_r: 'Lengthens as the shoulder blade reaches forward; pinches it back at the bottom.', rhomboids_midtrap_l: 'Lengthens as the shoulder blade reaches forward; pinches it back at the bottom.', core: 'Keeps the ribs down on the pad.' },
    kinematics: [
      { measure: 'Bench angle', setup: '', peak: '', norm: 'Low incline, about 30 degrees (common set-up)', sources: [] },
      { measure: 'Grip width', setup: '', peak: '', norm: 'About shoulder width, overhand (common coaching)', sources: [] },
      { measure: 'Shoulder blades', setup: '', peak: '', norm: 'Full retraction to full protraction with the elbows straight; the serratus anterior drives protraction (clinical opinion)', sources: [] },
      { measure: 'Bar path', setup: '', peak: '', norm: 'Fixed by the guide rails; a short travel of a few centimetres (machine design)', sources: [] },
      { measure: 'Tempo', setup: '', peak: '', norm: 'About 1 s up, a short hold, 1.4 s down (clinical opinion)', sources: [] },
    ],
  },
  cues: [
    'Set the bench at about 30 degrees under the Smith bar so the bar is over the shoulders. Overhand grip about shoulder width, turn the bar off the pegs and hold it with straight arms; pinch the shoulder blades back.',
    'Keeping the elbows straight, reach the bar up toward the ceiling by spreading the shoulder blades forward around the ribs.',
    'Hold the reach for a moment, ribs down on the pad, shoulders away from the ears.',
    'Let the shoulder blades slide back together slowly; the bar sinks a few centimetres.',
    'Keep the arms straight and start the next rep. After the last rep, turn the bar back onto the pegs.',
  ],
  mistakes: [['Bending the elbows (turning it into a press)', 'Lock the elbows softly; only the shoulder blades move.'], ['Shrugging toward the ears', 'Reach forward, not up toward the head.'], ['Arching off the pad', 'Keep the ribs and the upper back on the pad.'], ['Rushing the short range', 'Move slowly and pause at the top.']],
  safety: {
    cautions: ['Set the safety stops just under the lowest bar position.', 'Use a light load: the range is short and the shoulder blades, not the arms, move the bar.', 'Practise turning the bar on and off the pegs with an empty bar first.', 'Stop if sharp pain, numbness or tingling occurs.', 'Muscle glow colours and activation curves are illustrative, not measured EMG.'],
    modify: ['Shoulder discomfort: flat bench or a smaller range.'], regressions: ['Push-up plus on the knees.', 'Supine dumbbell protraction.'], progressions: ['Heavier load in small steps.', 'Pause 2 s at the top.'],
  },
  timeline, activation,
  checks: { stillJoints: ['ankle_r', 'ankle_l', 'pelvis'], plantedContacts: ['leg_r', 'leg_l'], measure: { name: 'trunkFlexion', min: 0, max: 180 }, floorTolerance: 0.5 },
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.8, to: 1.8, label: 'Bar up the rails' }],
});
const src = F.read('smith-incline-close-grip-bench-press');
const top = src.poses.top, smP = src.props.find((p) => p.kind === 'smith' && p.center);
const ln = { x0: smP.center[0], slope: 0, z: 0, width: GW };
const ease = (f) => f * f * (3 - 2 * f);
const prAt = (t) => (t <= 0.8 ? 0 : t <= 1.8 ? ease((t - 0.8) / 1.0) : t <= 2.4 ? 1 : t <= 3.8 ? 1 - ease((t - 2.4) / 1.4) : 0);
const poses = {}, keyframes = []; let prev = null, worst = { worst: 0, gripWorst: 0 };
for (let i = 0; i <= Math.round(D * 10); i++) {
  const t = +(i / 10).toFixed(2), f = prAt(t), p = clone(prev || top);
  for (const s of ['r', 'l']) p.ch[`sc_${s}`] = { protract: r1(PR[0] + (PR[1] - PR[0]) * f), elevate: r1(-2 + 3 * f) };
  const ps = { a: p }; const w = G.correct(ps, src.contacts, ln, 'arms'); worst.worst = Math.max(worst.worst, w.worst); worst.gripWorst = Math.max(worst.gripWorst, w.gripWorst);
  poses[`k${i}`] = ps.a; keyframes.push({ t, pose: `k${i}` }); prev = ps.a;
}
const ex = F.rebaseFrom('smith-incline-close-grip-bench-press', meta);
ex.poses = poses; ex.keyframes = keyframes; ex.timeline = timeline;
const W0 = L.fk(poses.k0, ex.contacts), Wt = L.fk(poses.k18, ex.contacts), b0 = EQ.barAt(W0, 'bar'), bt = EQ.barAt(Wt, 'bar');
const sm = SG.smith({ x: smP.center[0], hookY: Math.round(bt.c[1] - 3), restY: Math.round(bt.c[1] - 3), safetyY: Math.floor(b0.c[1] - 3) });
ex.props = [src.props.find((p) => p.kind === 'bench'), ...sm.props];
const set = (m, fld, v) => F.K9.setKin(ex, m, fld, v), elb = (W) => Math.round(180 - V.angle(V.sub(W.shoulder_r.p, W.elbow_r.p), V.sub(W.wrist_r.p, W.elbow_r.p)));
set('Bench angle', 'setup', `Back pad at ${src.props[0].backAngle}°`); set('Bench angle', 'peak', 'Unchanged');
set('Grip width', 'setup', `${GW} cm between the bar grips, overhand`); set('Grip width', 'peak', 'Constant');
set('Shoulder blades', 'setup', `Pinched back (clavicle protraction ${PR[0]}°), elbows ≈${elb(W0)}°`); set('Shoulder blades', 'peak', `Reached forward (protraction ${PR[1]}°), elbows ≈${elb(Wt)}°`);
set('Bar path', 'setup', `Vertical rails, bar ${r1(b0.c[1])} cm high with the blades pinched`); set('Bar path', 'peak', `${r1(bt.c[1])} cm with the blades forward (${r1(bt.c[1] - b0.c[1])} cm of travel)`);
set('Tempo', 'setup', 'Hold 0.8 s'); set('Tempo', 'peak', '1 s up, 0.6 s hold, 1.4 s down, 0.6 s reset');
const sw = SG.sweep(ex, sm, { planted: ['leg_r', 'leg_l'], fixed: ['pelvis'] });
console.log(`Smith Incline Shoulder Raises: wrote ${L.write(ex)}\n  correct ${JSON.stringify(worst)} bar ${r1(b0.c[1])} -> ${r1(bt.c[1])}\n  sweep ${JSON.stringify(sw)}`);
SG.fail(sw);
if (worst.gripWorst > 0.5) { console.error('FAIL: hands off the bar'); process.exitCode = 1; }
