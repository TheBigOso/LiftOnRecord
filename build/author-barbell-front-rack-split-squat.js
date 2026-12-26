// Barbell Front Rack Split Squat:
// a barbell in the front rack (across the front delts in the fingers, hands a little wider than the
// shoulders, elbows forward and up) in a long static split stance: right foot forward and flat, left heel up on the ball
// of the foot, feet hip width apart sideways. The hips drop straight down with the trunk upright until the front thigh is
// about parallel and the back knee just off the floor, then drive back up; the feet never move. Legs from
// author-barbell-low-split-squat.js (lunge.js split stance, both feet planted), front-rack arms from
// author-barbell-front-rack-lunge.js (b5-extra frontRack: solved once relative to the upper trunk, so the bar rides with the
// trunk and the grip width is constant). Authored right leg in front (the player mirrors).
const L = require('./lib');
const { r1, clone } = L;
const { makeFamily } = require('./families/lunge');
const X = require('./families/b5-extra');
const M8 = require('./families/b8-15');
const ID = 'barbell-front-rack-split-squat';
const meta = M8.derive({
  id: ID, base: 'barbell-low-split-squat', name: 'Barbell Front Rack Split Squat', url: '',
  aliases: ['Barbell front split squat', 'Front-loaded barbell split squat', 'Front rack static lunge'],
  cues: ['Bar in the front rack: across the front of the shoulders in the fingers, elbows forward and up, chest tall. Take a long split stance, right foot forward and flat, left heel up on the ball of the foot, feet hip width apart sideways.', 'Brace and drop the hips straight down, trunk upright, elbows high.', 'Front thigh about parallel, back knee just off the floor, front heel down.', 'Drive through the front foot to stand back up; elbows stay up; breathe out as you rise.', 'Stand tall in the split stance, re-brace, repeat, then switch legs.'],
  mistakes: [['Elbows dropping so the bar rolls forward', 'Drive the elbows up and keep the chest tall.'], ['Back knee banging the floor', 'Stop just above the floor under control.'], ['Front knee caving in', 'Knee tracks over the second toe.'], ['Leaning forward', 'The front load wants an upright trunk; stay tall over the hips.']],
  kin: { 'Front knee flexion': { norm: 'Front thigh about parallel, about 90-105 degrees (clinical opinion)' }, 'Front rack': { norm: 'Bar across the front delts in the fingers, hands just outside the shoulders, elbows forward and up; the bar should not rest on the throat (clinical opinion)', sources: [] }, 'Trunk inclination': { norm: 'Upright: the front-loaded bar keeps the trunk more vertical than a back-loaded split squat (clinical opinion; Gullett 2009 for front vs back loading)', sources: ['frontsquat2009'] } },
  safety: { cautions: ['Unrack the bar from a squat rack at about shoulder height and re-rack it after the set.', 'If the wrists will not allow the front rack, use a cross-arm grip or straps on the bar.', 'Knee pain at depth: shorten the range.', 'Stop if sharp pain, numbness, tingling or giving-way occurs.', 'Muscle glow colours and activation curves are illustrative, not measured EMG.'], regressions: ['Goblet split squat.', 'Dumbbell split squat.'], progressions: ['Heavier bar.', 'Barbell front rack lunge.'] },
  muscles: { stabilizer: ['glute_med_r', 'glute_med_l', 'core', 'spinal_extensors_r', 'spinal_extensors_l', 'rhomboids_midtrap_r', 'rhomboids_midtrap_l', 'ant_deltoid_r', 'ant_deltoid_l'] },
  act: { glute_med_r: [0.1, 0.3], glute_med_l: [0.1, 0.3], core: [0.15, 0.35], spinal_extensors_r: [0.15, 0.35], spinal_extensors_l: [0.15, 0.35], rhomboids_midtrap_r: [0.15, 0.3], rhomboids_midtrap_l: [0.15, 0.3], ant_deltoid_r: [0.15, 0.3], ant_deltoid_l: [0.15, 0.3] }, actRef: 'quads_r',
  checks: { measure: { name: 'kneeFlexion', min: 88, max: 108 } },
  replace: [[/under the bar/g, 'under the front load']],
});
const F = makeFamily({ toe: 6, half: 9 });
const KB = JSON.parse(process.env.KB || '[98, 14]');
const FRONT = +(process.env.FR ?? 42), BACK = +(process.env.BA ?? -46);
const stand = F.stand({ r: { c: 'flat', x: 0 }, l: { c: 'flat', x: 0 } }, { knee: 4 });
const RACK = X.frontRack(F.pose(stand), { gw: 66, contacts: F.contacts });
const base = (pitch) => ({ root: [5, 80, 0], pitch, spine: { l5: -2, t12: 0, t6: 0 }, feet: { r: { c: 'flat', x: FRONT }, l: { c: 'ball', x: BACK } } });
const top = F.solveRoot(base(-8), { knee: 20, side: 'r', paths: ['root.0', 'root.1'], extra: [(W) => [(F.kneeOf(W, 'l') - 30) * 0.5]] });
const bot = F.solveRoot(base(-6), { knee: KB[0], side: 'r', paths: ['root.0', 'root.1'], extra: [(W) => [(W.knee_l.p[1] - KB[1]) * 0.5]] });
const at = (f) => { const s = clone(top); s.root = top.root.map((v, i) => r1(v + (bot.root[i] - v) * f)); s.pitch = r1(top.pitch + (bot.pitch - top.pitch) * f); s.arms = RACK.apply; return F.pose(s); };
const poses = { top: at(0), d25: at(0.25), d50: at(0.5), d75: at(0.75), bottom: at(1), r50: at(0.5) };
poses.settle = at(0.99);
const keyframes = [{ t: 0, pose: 'top' }, { t: 0.8, pose: 'top' }, { t: 1.25, pose: 'd25' }, { t: 1.7, pose: 'd50' }, { t: 2.15, pose: 'd75' }, { t: 2.6, pose: 'bottom' },
  { t: 2.75, pose: 'settle' }, { t: 2.9, pose: 'bottom' }, { t: 3.45, pose: 'r50' }, { t: 4.0, pose: 'top' }, { t: 5.0, pose: 'top' }];
const ex = { schemaVersion: '1.0.0', rig: { ref: L.rigDef.rigId }, exercise: clone(meta.exercise), camera: meta.camera, props: [RACK.prop()], contacts: F.contacts,
  timeline: meta.timeline, poses, keyframes, activation: meta.activation, guides: meta.guides, checks: meta.checks };

const sw = X.barSweep(ex, { grip: RACK.grip, skip: /^(hand|thumb|forearm)_|^deltoid_/ });
const rest = X.barSweep(ex, { grip: RACK.grip, n: 150 }).barBody;
const lim = X.limits(poses), rep = F.report(ex), Wt = F.fk(poses.top), Wb = F.fk(poses.bottom);
M8.fit(ex, 'kneeFlexion', 4);
const kin = ex.exercise.kinematics, set = (p, f, v) => { const k = kin.find((x) => x.measure.startsWith(p)); if (k) k[f] = v; };
set('Step length', 'setup', `${FRONT - BACK} cm between ankle centres, feet 18 cm apart sideways`); set('Step length', 'peak', 'Unchanged');
set('Front knee', 'setup', `≈${Math.round(F.kneeOf(Wt, 'r'))}°`); set('Front knee', 'peak', `≈${Math.round(F.kneeOf(Wb, 'r'))}°`);
set('Back knee', 'setup', `≈${Math.round(F.kneeOf(Wt, 'l'))}°`); set('Back knee', 'peak', `≈${Math.round(F.kneeOf(Wb, 'l'))}°, ${r1(Wb.knee_l.p[1])} cm above the floor (knee joint centre)`);
set('Trunk inclination', 'setup', `≈${Math.round(F.trunkLean(Wt))}°`); set('Trunk inclination', 'peak', `≈${Math.round(F.trunkLean(Wb))}°`);
set('Front rack', 'setup', `Bar across the front delts in the fingers, ${Math.round(RACK.width)} cm between the hands`); set('Front rack', 'peak', `Unchanged: the bar rides with the trunk (grip width ${sw.width.join('-')} cm)`);
set('Tempo', 'setup', 'Hold 0.8 s'); set('Tempo', 'peak', '1.8 s down, 0.3 s pause, 1.1 s up, 1.0 s reset');
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)}\n  sweep ${JSON.stringify(sw)} rest ${rest} limits ${JSON.stringify(lim)} measure ${JSON.stringify(ex.checks.measure)}`);
const bad = [];
if (sw.widthRange > 1.0) bad.push('grip width varies');
if (sw.barFloor < 0 || sw.barBody < 0 || rest < -1.5) bad.push('bar or plates through the floor or the body');
if (rep.slide > 0.05) bad.push('planted foot slides');
if (lim.length) bad.push(`joint limits ${lim.slice(0, 4)}`);
M8.fail(ID, bad);
