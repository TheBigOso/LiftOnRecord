// Safety Bar Front Squat: the
// safety squat bar turned around so its padded yoke rests across the front delts in front of the throat, the cambered
// sleeves and the handles pointing back over the shoulders; the hands steady the yoke in a front-rack grip with the elbows
// high. Feet about hip width, toes out a little, heels flat: squat down with the trunk upright until the hips are below the
// knees, then drive back up. Bilateral. Read here as the turned-around safety bar front squat (the page could not be
// checked). Legs and trunk: lunge family squat keys with flat feet (b7-32 squatKey); front-rack arms from b5-extra frontRack, solved once and
// carried by the trunk; the bar is body-mounted on T6 (gear plug-in src/gear/b8-55-ssbflip.js, b8-55 ssbFront).
const F7 = require('./families/b7-29');
const L = require('./lib');
const { V, r1 } = L;
const F = require('./families/b6-01');
const H = require('./families/hips');
const S = require('./families/b8-55');
const S5 = require('./families/b5-bbsquat');

const meta = F7.meta({
  id: 'safety-bar-front-squat', name: 'Safety Bar Front Squat', url: '',
  aliases: ['SSB front squat', 'Reversed safety squat bar front squat', 'Safety squat bar front-rack squat'],
  bodyPart: 'Thighs (quadriceps)', secondary: ['Hips (glutes)', 'Core', 'Upper back'], equipment: ['Safety squat bar (turned around)', 'Squat rack'],
  difficulty: 'Intermediate', mechanics: 'Compound (knee and hip extension)', plane: 'Sagittal', laterality: 'Bilateral', side: 'bilateral',
  muscles: { target: ['quads*', 'glute_max*'], synergist: ['adductors*', 'spinal_extensors*'], stabilizer: ['core', 'obliques*', 'upper_traps*', 'rhomboids_midtrap*', 'ant_deltoid*', 'calves*', 'glute_med*'] },
  notes: { 'quads*': 'Straighten the knees; a load in front keeps the trunk upright and the knees forward, which loads the quads (Gullett 2009 front vs back squat).', 'glute_max*': 'Extend the hips out of the hole.', 'adductors*': 'Help extend the hips at depth.', 'spinal_extensors*': 'Hold the trunk upright under the front load (Gullett 2009).', core: 'Bracing keeps the ribs down and the spine neutral.', 'obliques*': 'Brace the trunk.', 'upper_traps*': 'Make a shelf for the yoke with the shoulders up and forward.', 'rhomboids_midtrap*': 'Keep the upper back from rounding.', 'ant_deltoid*': 'Hold the elbows high.', 'calves*': 'Steady the ankles.', 'glute_med*': 'Keep the knees tracking over the toes.' },
  breathing: ['Breathe in and brace at the top, hold it on the way down, breathe out past the hardest part of the drive.', 'About 2 s down, short pause, 1.2 s up'],
  rx: ['3-5', '4-8', '2-0.4-1.2', '1-2 times a week', 'Add load in small steps once every rep reaches depth with the elbows high'],
  phases: [['setup', 'Stand tall, yoke on the front delts', 0, 0.8, 'inhale', 0.3, 'Yoke across the front delts, handles pointing back over the shoulders, fingers steadying the yoke, elbows high; feet hip width.'],
    ['lower', 'Squat down', 0.8, 2.8, 'hold', 0.75, 'Sit down between the heels, trunk as upright as you can, elbows up.'],
    ['bottom', 'Bottom', 2.8, 3.2, 'hold', 1, 'Thighs at or below parallel, heels down, back flat.'],
    ['rise', 'Drive up', 3.2, 4.4, 'exhale', 1, 'Drive up through the whole foot, elbows leading.'],
    ['reset', 'Stand, reset', 4.4, 6.0, 'natural', 0.25, 'Stand tall and re-brace.']],
  mistakes: [['Elbows dropping', 'Drive the elbows up so the yoke stays on the shelf of the shoulders.'], ['Heels lifting', 'Sit between the heels and keep the whole foot down.'], ['Knees caving in', 'Push the knees out over the toes.'], ['Rounding the upper back', 'Chest up, brace before each rep.']],
  kin: [['Knee flexion', 'Deep, about 110-125 degrees (clinical opinion)'], ['Hip flexion', 'About 100-115 degrees at the bottom (clinical opinion)'], ['Trunk inclination', 'Upright, more so than a back squat (Gullett 2009)', ['frontsquat2009']], ['Bar position', 'Yoke on the front delts in front of the throat, riding with the trunk (clinical opinion)'], ['Tempo', 'About 2 s down and 1-1.5 s up (clinical opinion)']],
  sources: ['frontsquat2009'],
  safety: { cautions: ['Squat inside a rack with the safety arms set just below your bottom position.', 'Keep the yoke on the muscle of the shoulders, never pressing on the throat.', 'Wrist or shoulder discomfort in the rack: widen the hands or hold the handles instead.'], modify: ['Box squat to a set depth.'], regressions: ['Goblet squat.', 'Safety bar squat (yoke on the back).'], progressions: ['Pause at the bottom.', 'Heavier bar.'] },
  camera: 'threeQuarter', planted: ['leg_r', 'leg_l'], still: ['ankle_r', 'ankle_l', 'toe_r', 'toe_l'], props: [],
});

const STANCE = 14, TOE = 14, KB = +(process.env.KB ?? 114);
const st = L.POSES.standing({ stance: STANCE, toeOut: TOE }).pose; delete st.ik;
st.ch.sc_r = { protract: 2, elevate: 2 }; st.ch.sc_l = { protract: 2, elevate: 2 };
for (const j of ['spine_l5', 'spine_t12', 'spine_t6']) st.ch[j] = { rot: 0, flex: 0, latFlex: 0 };
const SF = S.ssbFront(st, { gw: +(process.env.GW || 66), dy: +(process.env.DY || 0) });
const SC = SF.RACK.arms.sc_r;
const armsFn = (p) => SF.arms(p); // the rack sets the shoulder blades (up and forward) together with the arms
// flat-footed squat keys (lunge family, b7-32 squatKey: root height for the knee angle, centre of mass over mid-foot)
const { makeFamily } = require('./families/lunge');
const F32 = require('./families/b7-32');
const FA = makeFamily({ toe: TOE, half: STANCE });
const PB = +(process.env.PB ?? -24);
const lead = (f) => 1 - Math.pow(1 - f, 1.5);
function key(f) {
  const g = lead(f);
  let p = F32.squatKey(FA, { knee: r1(3 + (KB - 3) * f), pitch: r1(PB * g), half: STANCE, comX: +(process.env.CX ?? -3), spine: { l5: r1(6 * g), t12: r1(2 * g), t6: 0 }, lo: 20, hi: 105 });
  return SF.arms(p);
}
const poses = { stand: key(0), l25: key(0.25), l50: key(0.5), l75: key(0.75), bottom: key(1), rise50: key(0.5) };
poses.bottomSettle = key(0.985);
const keyframes = [{ t: 0, pose: 'stand' }, { t: 0.8, pose: 'stand' }, { t: 1.3, pose: 'l25' }, { t: 1.8, pose: 'l50' }, { t: 2.3, pose: 'l75' }, { t: 2.8, pose: 'bottom' },
  { t: 3.0, pose: 'bottomSettle' }, { t: 3.2, pose: 'bottom' }, { t: 3.8, pose: 'rise50' }, { t: 4.4, pose: 'stand' }, { t: 6, pose: 'stand' }];
const contacts = FA.contacts.filter((c) => /^leg_/.test(c.id));
const ex = H.module_(meta, contacts, poses, keyframes);
const Wt = L.fk(poses.stand, contacts), Wb = L.fk(poses.bottom, contacts);
const rep0 = F7.CA.scan(ex, { knee: (W) => F.kneeOf(W, 'r') });
const r = { knee: rep0.knee.map(Math.round), hipTop: poses.stand.ch.hip_r.flex, hipBottom: poses.bottom.ch.hip_r.flex, trunkTop: r1(F.trunkLean(Wt)), trunkBottom: r1(F.trunkLean(Wb)), floor: rep0.floor, slide: rep0.slide };
ex.props = [S.ssbFlipProp(SF.OFF)];
const lp = { bar: { d: 1e9 }, pad: { d: 1e9 }, minY: 1e9 };
{
  const X5 = require('./families/b5-bbhinge'), tl = L.R.buildTimeline(ex);
  for (let i = 0; i <= 300; i++) {
    const t = (i / 300) * ex.timeline.duration, W = L.R.evalPose(L.rig, tl.pose(t), ex.contacts);
    const c = S.ssbFlipClear(W, SF.OFF); if (c.d < lp.bar.d) lp.bar = { d: r1(c.d), id: c.id, t: r1(t) };
    const g = S.ssbFlipGeometry(W, SF.OFF), pc = X5.barGeomClear(W, { caps: g.caps.filter((x) => x[3] === 'pad'), discs: [] }, /^(hand|thumb|forearm)_/); if (pc.d < lp.pad.d) lp.pad = { d: r1(pc.d), id: pc.id, t: r1(t) };
    lp.minY = Math.min(lp.minY, S.ssbFlipMinY(W, SF.OFF));
  }
}
const set = H.setKin(ex), d = (v) => `≈${Math.round(v)}°`;
set('Knee flexion', 'setup', d(F.kneeOf(Wt, 'r'))); set('Knee flexion', 'peak', `${d(r.knee[1])}; hip joints ${r1(Wb.knee_r.p[1] - Wb.hip_r.p[1])} cm below the knees`);
set('Hip flexion', 'setup', d(r.hipTop)); set('Hip flexion', 'peak', `${d(r.hipBottom)} (joint channel)`);
set('Trunk inclination', 'setup', d(r.trunkTop)); set('Trunk inclination', 'peak', `${d(r.trunkBottom)} forward of vertical`);
set('Bar position', 'setup', `Yoke centre ${r1(SF.OFF[0])} cm in front of and ${r1(SF.OFF[1])} cm above T6, pad on the front delts; hands ${Math.round(SF.RACK.width)} cm apart in the rack`); set('Bar position', 'peak', `Rides with the trunk (pad ${lp.pad.d} cm from the body at the closest)`);
set('Tempo', 'setup', 'Stand 0.8 s'); set('Tempo', 'peak', '2.0 s down, 0.4 s pause, 1.2 s up, 1.6 s reset');
ex.checks.measure = { name: 'kneeFlexion', min: Math.floor(r.knee[1] - 6), max: Math.ceil(r.knee[1] + 6) };
const lim = S5.limits(ex);
console.log(`Safety Bar Front Squat: wrote ${L.write(ex)}\n  ${JSON.stringify(r)}\n  bar ${JSON.stringify(SF.OFF)} rack ${JSON.stringify({ cost: SF.RACK.cost, gripErr: SF.RACK.gripErr, barT6: SF.RACK.barT6, width: SF.RACK.width })} loop ${JSON.stringify(lp)} limits ${JSON.stringify(lim)}`);
const bad = [];
if (lp.bar.d < (/^traps/.test(lp.bar.id) ? -2 : -0.5)) bad.push(`bar into the body ${JSON.stringify(lp.bar)}`); if (lp.pad.d < -0.8) bad.push(`pad into the body ${JSON.stringify(lp.pad)}`);
if (lp.minY < 0) bad.push('bar below the floor'); if (Object.keys(lim).length) bad.push('joint limits'); if (r.hipBottom > 139.5) bad.push('hip flexion at the rig limit');
if (rep0.slide > 0.05) bad.push('feet slide'); if (rep0.floor < -0.5) bad.push('below the floor');
if (bad.length) { console.error(`FAIL safety-bar-front-squat: ${bad.join('; ')}`); process.exitCode = 1; }
