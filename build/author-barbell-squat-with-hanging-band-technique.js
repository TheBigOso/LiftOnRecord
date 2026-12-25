// Barbell Squat (with hanging band technique):
// a high-bar back squat with an empty bar and a
// kettlebell hanging from a band looped over each sleeve (hanging band technique), so the load sways and the lifter has to
// control the descent and keep the bar level. Bar on the upper traps just below C7, hands about 80 cm apart, elbows down;
// feet a little wider than the hips, toes out, both feet planted. About 2 s down to just below parallel, short pause,
// 1.2 s up. The bells hang 30 cm below the sleeves (src/gear/b8-36-hbt.js), outside the rack uprights and clear of the
// floor at the bottom. Squat family and arms as author-barbell-full-squat.js. Bilateral.
const B8 = require('./families/b8-36');
const ID = 'barbell-squat-with-hanging-band-technique';
const meta = B8.meta({
  id: ID, name: 'Barbell Squat (with hanging band technique)', url: '',
  aliases: ['Hanging band squat', 'Back squat with band-suspended kettlebells', 'Earthquake bar style squat'],
  bodyPart: 'Thighs', secondary: ['Hips (glutes)', 'Core', 'Back (spinal erectors)'], equipment: ['Barbell (empty)', 'Resistance band (two)', 'Kettlebell (two)', 'Squat rack'], difficulty: 'Advanced',
  mechanics: 'Compound (knee and hip extension)', plane: 'Sagittal', laterality: 'Bilateral, symmetric',
  muscles: { target: ['quads*', 'glute_max*'], synergist: ['adductors*', 'hamstrings*', 'spinal_extensors*'], stabilizer: ['core', 'obliques*', 'glute_med*', 'calves*', 'upper_traps*', 'forearm_flexors*'] },
  level: { core: 0.4, obliques: 0.35 },
  notes: { quads: 'Straighten the knees out of the squat.', glute_max: 'Extends the hips to stand.', adductors: 'The adductor magnus helps extend the hips at depth.', hamstrings: 'Assist hip extension.', spinal_extensors: 'Hold the back flat under the bar.', core: 'Braces the trunk; unstable squats raise trunk muscle activity (Anderson and Behm 2005).', obliques: 'Resist the bar tilting as the bells sway.', glute_med: 'Keeps the knees over the feet.', calves: 'Steady the ankles.', upper_traps: 'Form the shelf for the bar.', forearm_flexors: 'Hold the bar steady on the back.' },
  breathing: ['Breathe in and brace before descending, hold through the bottom, breathe out near the top.', 'About 2 s down, short pause, about 1.2 s up'],
  rx: ['3', '6-10', '2-3 s down, pause, controlled up', '1-2 times a week', 'Heavier bells, then longer bands'],
  phases: [['setup', 'Stand tall, bar on the upper back', 0, 0.8, 'inhale', 0.3, 'Bar on the upper traps, bells hanging still; feet a little wider than the hips, toes out; brace.'],
    ['lower', 'Squat down', 0.8, 2.8, 'hold', 0.8, 'Sit down between the heels slowly, knees over the toes, chest up, bar level.'],
    ['bottom', 'Bottom', 2.8, 3.2, 'hold', 1, 'Pause just below parallel and let the bells settle.'],
    ['rise', 'Drive up', 3.2, 4.4, 'exhale', 1, 'Drive up smoothly so the bells do not swing.'],
    ['reset', 'Stand, reset', 4.4, 6.0, 'natural', 0.3, 'Stand tall and steady the bar.']],
  mistakes: [['Dropping fast so the bells swing', 'Lower over 2-3 s and pause at the bottom.'], ['Bar tilting', 'Grip evenly and keep the elbows down on both sides.'], ['Knees caving in', 'Push the knees out over the toes.'], ['Chest collapsing', 'Brace and keep the chest up.']],
  kin: [['Knee flexion', 'Nearly straight to about 115-125 degrees at the bottom (common coaching)'], ['Hip flexion', 'Deep, with a neutral back (Straub and Powers 2024)', ['straub2024']], ['Stance width', 'A little wider than the hips, toes out (Lorenzetti 2018)', ['lorenzetti2018']], ['Trunk inclination', 'About 30-40 degrees forward at the bottom in a high-bar squat (Straub and Powers 2024)', ['straub2024']], ['Load', 'Unstable load: trunk muscle activity rises with unstable squats (Anderson and Behm 2005)', ['anderson2005']], ['Bar position', 'High bar on the upper traps (common coaching)'], ['Tempo', 'About 2-3 s down, 1-1.5 s up (clinical opinion)']],
  sources: ['straub2024', 'lorenzetti2018', 'anderson2005'],
  safety: { cautions: ['Squat inside a rack with the safety arms set just below the bottom position.', 'Check that the bands are looped securely on the sleeves.'], modify: ['Shorter bands (less sway).', 'Box squat to a set depth.'], regressions: ['Barbell full squat with an empty bar.', 'Goblet squat.'], progressions: ['Heavier bells.', 'Pause 2 s at the bottom.'] },
  camera: 'threeQuarter', planted: ['leg_r', 'leg_l'], still: ['ankle_r', 'ankle_l', 'toe_r', 'toe_l'], measure: 'kneeFlexion',
});
const L = require('./lib');
const { V, Q, r1, clone } = L;
const F = require('./families/squat');
const BB = require('./families/barbell');
const EQ = require('./families/equip');
const H = require('./families/hips');

const STANCE = 22, TOE = 28, GW = 80;            // ankle centres 44 cm apart; grip width (handle centres) 80 cm
const BAR_T6 = [-5.2, 14.4, 0];                   // bar centre in the spine_t6 frame: on top of the upper traps, below C7
const ELBOW_T6 = [-8, -20, 10];                   // elbows down, a little back and out (spine_t6 frame direction)
const SC = { protract: -8, elevate: 4 };          // shoulder blades squeezed back: the shelf for the bar
let gripWorst = 0;
const barOn = (W) => V.add(W.spine_t6.p, Q.rot(W.spine_t6.q, BAR_T6));
const armsFn = (p) => {
  p.ch.sc_r = clone(SC); p.ch.sc_l = clone(SC);
  const W = L.fk(p), c = barOn(W), grips = EQ.barGrips(c, BB.AX, GW), fwd = Q.rot(W.spine_t6.q, [1, 0, 0]);
  const E = V.add(W.shoulder_r.p, V.scale(V.norm(Q.rot(W.spine_t6.q, ELBOW_T6)), L.UA));
  const q = BB.armsOnBar(p, grips.r, { palm: fwd, thumb: [0, 0, -1], elbow: E, elbowW: 0.3, dirW: 1.5, guesses: [[-20, 20, -120, 135, 0], [-30, 40, -100, 130, 60], [0, 50, -110, 120, 0], [-40, 50, -60, 130, 0]] });
  gripWorst = Math.max(gripWorst, BB.gripErr(L.fk(q), grips)); delete q.__cost;
  return q;
};
const { ex, report: r, contacts, poses } = F.author({
  stance: STANCE, toe: TOE, kneeTop: 3, kneeBottom: 122, pitchBottom: -36, backBottom: -30, footX: -12, kneeOut: 1.5,
  spine: { l5: 12, t12: 4, t6: 0 }, arms: 'none', armsFn, lead: 1.5, settle: 0.3,
  depths: { stand: 0, l25: 0.25, l50: 0.5, l75: 0.75, bottom: 1, rise50: 0.5 },
  keyframes: [{ t: 0, pose: 'stand' }, { t: 0.8, pose: 'stand' }, { t: 1.3, pose: 'l25' }, { t: 1.8, pose: 'l50' }, { t: 2.3, pose: 'l75' }, { t: 2.8, pose: 'bottom' },
    { t: 3.0, pose: 'bottomSettle' }, { t: 3.2, pose: 'bottom' }, { t: 3.8, pose: 'rise50' }, { t: 4.4, pose: 'stand' }, { t: 6, pose: 'stand' }],
}, meta);

// props: the barbell on the back; the rack stands just behind the lifter (J-hooks facing forward, toward the lifter, 6 cm
// below the bar's standing height), clear of the hips at the bottom and out of the way of the 3/4 and side views
const Wt = L.fk(poses.stand, contacts), Wb = L.fk(poses.bottom, contacts), bt = EQ.barAt(Wt, BB.GRIP), bb = EQ.barAt(Wb, BB.GRIP);
const RACK_X = r1(Math.min(bt.c[0], bb.c[0]) - 45), HOOK_Y = Math.round(bt.c[1] - 6);
const rack = EQ.rack({ x: RACK_X, hookY: HOOK_Y, height: 200, width: 120 }).prop;
ex.props = [BB.barbellProp({ plates: 0 }), rack, ...B8.hbtProps()];
const hb = B8.hbtScan(ex);
ex.checks.measure = { name: 'kneeFlexion', min: Math.floor(r.knee[1] - 6), max: Math.ceil(r.knee[1] + 6) };

// whole-loop checks: grip width, plates off the floor, bar clear of the body (the traps / upper back where it rests and the
// neck behind which it sits are skipped), feet planted
const SKIP = /^(hand|thumb|forearm)_|^traps_|^chest$|^neck$/;
const sw = BB.sweep(ex, { skip: SKIP, fixed: ['ankle_r', 'ankle_l', 'toe_r', 'toe_l'] });
const rest = BB.sweep(ex, {}).barBody; // with nothing skipped: how the bar meets the traps (about 0 = resting on them)
const set = H.setKin(ex), d = (v) => `≈${Math.round(v)}°`;
set('Stance width', 'setup', `${2 * STANCE} cm between the ankle centres (≈${(2 * STANCE / F.SHOULDER_W).toFixed(1)}x the rig's ${Math.round(F.SHOULDER_W)} cm shoulder width), toes out ${TOE}°`); set('Stance width', 'peak', 'Unchanged (feet planted)');
set('Knee flexion', 'setup', d(F.kneeOf(Wt, 'r'))); set('Knee flexion', 'peak', `${d(r.knee[1])}; hip joints ${r1(Wb.knee_r.p[1] - Wb.hip_r.p[1])} cm below the knee joints`);
set('Hip flexion', 'setup', d(r.hipTop)); set('Hip flexion', 'peak', `${d(r.hipBottom)} (joint channel, as in the HUD)`);
set('Trunk inclination', 'setup', d(r.trunkTop)); set('Trunk inclination', 'peak', `${d(r.trunkBottom)} forward of vertical`);
set('Bar position', 'setup', `High bar: on the upper traps just below C7, ${GW} cm grip (handle centres)`); set('Bar position', 'peak', `Bar ${r1(bt.c[0] - (-12 + 6))} cm over / behind mid-foot at the top, ${r1(bb.c[0] - (-12 + 6))} cm at the bottom (bar + body centre of mass ${r1(BB.comWithBar(Wt)[0] + 6)} → ${r1(BB.comWithBar(Wb)[0] + 6)} cm from mid-foot)`);
set('Load', 'setup', `Empty bar; a kettlebell hangs ${B8.HBT.drop} cm below each sleeve`); set('Load', 'peak', `Bells at least ${hb.low} cm above the floor and ${hb.clear} cm from the body`);
set('Tempo', 'setup', 'Stand 0.8 s'); set('Tempo', 'peak', '2.0 s down, 0.4 s pause, 1.2 s up, 1.6 s reset');
delete r.Wb; delete r.Wt;
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  hbt ${JSON.stringify(hb)}\n  ${JSON.stringify(r)}\n  sweep ${JSON.stringify(sw)} trapsRest ${rest} gripErr ${gripWorst.toFixed(2)} rack x ${RACK_X} hookY ${HOOK_Y}`);
if (sw.widthRange > 1.0 || gripWorst > 0.5) { console.error('FAIL: hands do not stay on the bar at a constant grip width'); process.exitCode = 1; }
if (sw.barFloor < 0 || sw.barBody < 0 || rest < -1.5 || hb.low < 2 || hb.clear < 1) { console.error('FAIL: bar or plates through the floor or the body'); process.exitCode = 1; }
if (sw.slide > 0.05 || sw.drift > 0.05) { console.error('FAIL: planted feet move'); process.exitCode = 1; }
if (r.hipBottom > 139.5) { console.error('FAIL: hip flexion at the rig limit'); process.exitCode = 1; }
