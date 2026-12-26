// Weighted Tricep Dips:
// parallel bar triceps dip loaded with a dip belt. Supported on a dip station (bars 52 cm apart) with straight arms, a
// dip belt round the hips with its chain holding a plate between the slightly parted thighs, knees bent with the feet
// behind. Stay fairly upright, lower until the upper arms are about parallel to the floor, press back to straight arms.
// Built by b8-60 barDip (dip path as g3-benches.dips: shoulders forward of the hands at the bottom, gentle lean) plus the
// dip belt held item (kind 'sled', item 'dip_belt', src/gear/g3lower-sled.js) mounted between the hip joints. Bilateral.
const { derive, barDip, dg } = require('./families/b8-60');
const L = require('./lib');
const { V, r1 } = L;
const EQ = require('./families/equip');
const T3 = require('./families/b3-triceps');
const PLATE_D = 30, DROP = 36;
const meta = derive('deep-dip', {
  id: 'weighted-tricep-dips', name: 'Weighted Tricep Dips', url: '',
  aliases: ['Weighted dip', 'Dip belt triceps dip', 'Weighted parallel bar dip', 'Loaded triceps dip'],
  bodyPart: 'Upper arms (triceps)', secondaryBodyParts: ['Chest (lower pecs)', 'Front shoulders', 'Core'],
  equipment: ['Dip station (parallel bars)', 'Dip belt', 'Weight plate'], difficulty: 'Advanced', mechanics: 'Compound (elbow extension, shoulder flexion)',
  muscles: { target: ['triceps_r', 'triceps_l'], synergist: ['pec_r', 'pec_l', 'ant_deltoid_r', 'ant_deltoid_l'], stabilizer: ['lats_r', 'lats_l', 'rhomboids_midtrap_r', 'rhomboids_midtrap_l', 'forearm_flexors_r', 'forearm_flexors_l', 'serratus_r', 'serratus_l', 'core'], lengthened: [] },
  rx: { sets: '3-5', reps: '5-8', tempo: '2-1-1-0', rest: '2-3 min', load: 'Bodyweight plus a plate or dumbbell on a dip belt', progression: 'Add 1.25-2.5 kg when every set reaches the top of the rep range' },
  cues: [['setup', 'Belt on, plate hanging between the thighs; support on straight arms, shoulders down, knees bent.'], ['lower', 'Stay fairly upright and lower under control, elbows tracking back.'], ['bottom', 'Upper arms about parallel to the floor; no bounce.'], ['press', 'Press back up to straight arms, keeping the plate still.'], ['reset', 'Arms straight, shoulders down, ready for the next rep.']],
  mistakes: [['Plate swinging', 'Move smoothly and keep the legs still so the plate hangs quietly.'], ['Going deeper under load than your shoulders allow', 'Stop with the upper arms about parallel.'], ['Shoulders shrugging up', 'Keep the shoulders pulled down throughout.'], ['Adding load before owning bodyweight dips', 'Master 12-15 clean bodyweight reps first.']],
  kin: [['Elbow flexion', 'Straight to about 90 degrees at the bottom (McKenzie 2022)', ['mckenzie2022']], ['Trunk lean', 'Fairly upright, about 5-15 degrees forward for a triceps emphasis (clinical opinion)'], ['Upper arm angle to the floor', 'Upper arms about parallel to the floor at the bottom (clinical opinion)'], ['Body travel', 'Body lowers 20-35 cm (clinical opinion)'], ['Dip belt', 'Plate hangs between the thighs, clear of the legs and the floor (clinical opinion)']],
  safety: { cautions: ['Added load magnifies shoulder stress at depth: only with pain-free bodyweight dips (clinical opinion).', 'Get on and off the station with the plate under control.'], modify: ['Lighter plate or shorter range.'], regressions: ['Bodyweight triceps dip.', 'Bench dip.'], progressions: ['Heavier plate.', 'Weighted ring dip.'] },
}, (m) => {
  const a = m.activation; for (const k of Object.keys(a)) a[k] = a[k].map(([t, v]) => [t, +Math.min(1, v * 1.12).toFixed(2)]);
});
let plate = { d: 1e9 }, plateFloor = 1e9;
const BODY = require('./families/gear-g3lower').BODY.filter((id) => !/^(hand|thumb)_/.test(id));
const { ex, info } = barDip(meta, {
  barH: 132, hip: 14, knee: 80, abd: 8,
  path: (u, c) => ({ dx: 2 + 18 * u, dy: u === 0 ? 'reach' : c.topDy - 24 * u, lean: 5 + 9 * u, sc: { protract: -6, elevate: -6 } }),
  extraProps: (exm) => { exm.props.push({ id: 'dipbelt', kind: 'sled', params: { item: 'dip_belt', plateD: PLATE_D, drop: DROP }, attach: { joint: 'hip_r', with: 'hip_l', offset: [0, 0, 0] } }); },
  probe: (W, pz, t) => {
    const c = V.add(V.scale(V.add(W.hip_r.p, W.hip_l.p), 0.5), [0, -DROP, 0]); plateFloor = Math.min(plateFloor, c[1] - PLATE_D / 2);
    if (Math.round(t * 100) % 10) return;
    for (let i = 0; i < 16; i++) for (const rr of [1, 0.6]) { const ang = (i / 16) * 2 * Math.PI, p = V.add(c, [Math.cos(ang) * rr * PLATE_D / 2, Math.sin(ang) * rr * PLATE_D / 2, 0]); for (const id of BODY) { const d = EQ.pointShape(W, p, id) - 2; if (d < plate.d) plate = { d: +d.toFixed(2), id, t: +t.toFixed(2) }; } }
  },
  checks: () => [[plate.d >= -0.5, `plate into the legs ${JSON.stringify(plate)}`], [plateFloor >= 2, 'plate near the floor']],
  kin: (set, { Wt, Wb, travel, trunkLean, info: inf }) => {
    const uaTilt = (W) => Math.asin(V.norm(V.sub(W.elbow_r.p, W.shoulder_r.p))[1]) / L.R.DEG;
    set('Elbow flexion', 'setup', `${dg(inf.elbow[0])} (straight, not locked)`); set('Elbow flexion', 'peak', `${dg(inf.elbow[1])} at the bottom`);
    set('Trunk lean', 'setup', `${dg(trunkLean(Wt))} forward of vertical`); set('Trunk lean', 'peak', `${dg(trunkLean(Wb))} at the bottom`);
    set('Upper arm angle to the floor', 'setup', 'Arms straight down to the bars'); set('Upper arm angle to the floor', 'peak', `${dg(Math.abs(uaTilt(Wb)))} at the bottom`);
    set('Body travel', 'setup', `Shoulders ${Math.round(Wt.shoulder_r.p[1] - Wt.wrist_r.p[1])} cm above the wrists`); set('Body travel', 'peak', `${Math.round(travel)} cm down`);
    set('Dip belt', 'setup', `${PLATE_D} cm plate ${DROP} cm below the hip joints`); set('Dip belt', 'peak', `Clear of the legs by ${r1(plate.d + 2)} cm (2 cm disc half-thickness counted), ${r1(plateFloor)} cm above the floor`);
  },
});
module.exports = { ex };
