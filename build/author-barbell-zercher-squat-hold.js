// Barbell Zercher Squat Hold:
// an isometric Zercher squat. A loaded barbell cradled in the crooks of the elbows, hands clasped
// in front of the chest, trunk tall, feet about shoulder width, toes out. Squat down to about parallel (thighs level,
// elbows just inside the knees), hold the bottom still for 5 s while breathing behind the brace, then stand up. Both feet planted. The bar is
// a body-mounted barbell between the two elbow joints (attach elbow_r with elbow_l, lifted into the crook by the attach
// offset), so it rides in the elbows exactly. Body and arms from author-cable-zercher-squat.js (squat family, b6-07
// zercherArms) with a parallel bottom and a long hold; barbell prop as in author-barbell-zercher-bulgarian-split-squat.js. Bilateral.
const L = require('./lib');
const { V, r1 } = L;
const F = require('./families/squat');
const H = require('./families/hips');
const EQ = require('./families/equip');
const G = require('./families/b6-07');
const M8 = require('./families/b8-15');
const ID = 'barbell-zercher-squat-hold';
const meta = M8.derive({
  id: ID, base: 'cable-zercher-squat', name: 'Barbell Zercher Squat Hold', url: M8.gv(20803, ID), retime: [0.8, 2.6, 7.6, 8.9, 10.0],
  aliases: ['Isometric Zercher squat', 'Zercher squat hold at parallel', 'Zercher wall-less squat hold'],
  phaseLabels: [null, null, 'Hold at parallel', null, null],
  breathing: { pattern: 'Breathe in and brace before you lower; during the hold take short breaths behind the brace; breathe out as you stand.', cadence: 'About 1.8 s down, 5 s hold, 1.3 s up' },
  equipment: ['Barbell', 'Squat rack (to set the bar at hip height)'], difficulty: 'Intermediate', bodyPart: 'Thighs (quadriceps)',
  cues: ['Cradle the barbell in the crooks of the elbows, hands clasped in front of the chest; feet about shoulder width, toes out.', 'Sit down between the heels to about parallel, chest tall, elbows forward; knees track over the toes.', 'Hold at about parallel for 5 s: thighs level, elbows just inside the knees, chest up, back flat; keep breathing behind the brace.', 'Drive up through the whole foot, chest up, bar tight to the body.', 'Stand tall, re-brace.'],
  kin: { 'Knee flexion': { norm: 'About 95-110 degrees with the thighs about parallel, held still (clinical opinion; Zawadka 2020 for squat knee range)' }, Tempo: { norm: 'Isometric hold of about 5-30 s at the bottom (clinical opinion)' } },
  safety: { cautions: ['Muscle glow colours and activation curves are illustrative, not measured EMG.', 'Stop if you feel sharp, radiating or nerve-type pain.', 'The bar presses into the elbow crooks: use a pad or a towel, and stop if the elbows hurt.', 'Set the bar in a rack at about hip height (or on the safety pins) rather than lifting it from the floor.', 'Knee pain: hold a little higher.', 'Low-back pain: keep the chest up; if the bar drags you forward the weight is too heavy.'], modify: ['Hold higher (quarter squat).', 'Shorter holds.'], regressions: ['Goblet squat hold.', 'Wall sit.'], progressions: ['Longer holds (up to 30 s).', 'More weight.', 'Zercher squat for reps.'] },
  prescription: { reps: '3-5 holds of 5-30 s', tempo: 'About 2 s down, hold, about 1.5 s up', load: 'User-chosen barbell load; the elbows and upper back limit the load before the legs do', progression: 'More reps, then more weight; a pad on the bar if the elbow crooks get sore' },
  replace: [[/cable bar/g, 'barbell'], [/cable weight/g, 'barbell load'], [/ and return the bar under control/g, ''], [/Step back from the pulley carefully/g, 'Rack the bar between sets'], [/, cable[^;.]*/g, '']],
  checks: { measure: { name: 'kneeFlexion', min: 90, max: 115 } },
});
const STANCE = 20, TOE = 18, OFF = [2, 4.5, 0], BAR_L = 220;
const armsFn = (p, f) => { const Sz = L.fk(p).shoulder_r.p[2]; return G.zercherArms(p, { at: [27, 2, 2.6 - Sz], elbow: [16, -20, -1 + f], palm: [-0.7, 0.3, -0.65], wPalm: 0.5, wWrist: 0.5 }); };
const KB = +(process.env.KB ?? 102);
const { ex, report: r, contacts, poses } = F.author({
  stance: STANCE, toe: TOE, kneeTop: 3, kneeBottom: KB, pitchBottom: +(process.env.PB ?? -26), backBottom: -16, kneeOut: 1.5,
  spine: { l5: -4, t12: -3, t6: 0 }, arms: 'none', armsFn, lead: 1.5, settle: 0.3,
  depths: { stand: 0, l25: 0.25, l50: 0.5, l75: 0.75, bottom: 1, rise50: 0.5 },
  keyframes: [{ t: 0, pose: 'stand' }, { t: 0.8, pose: 'stand' }, { t: 1.25, pose: 'l25' }, { t: 1.7, pose: 'l50' }, { t: 2.15, pose: 'l75' }, { t: 2.6, pose: 'bottom' },
    { t: 3.0, pose: 'bottomSettle' }, { t: 3.4, pose: 'bottom' }, { t: 7.6, pose: 'bottom' }, { t: 8.25, pose: 'rise50' }, { t: 8.9, pose: 'stand' }, { t: 10, pose: 'stand' }],
}, meta);
for (const k in poses) delete poses[k].__armCost;
const Wt = L.fk(poses.stand, contacts), Wb = L.fk(poses.bottom, contacts);
const barC = (W) => V.add(V.scale(V.add(W.elbow_r.p, W.elbow_l.p), 0.5), OFF);
ex.props = [{ id: 'barbell', kind: 'barbell', size: [BAR_L, 45, 45], plates: 1, attach: { joint: 'elbow_r', with: 'elbow_l', offset: OFF } }];
let barClr = { d: 1e9 }, gap = [1e9, -1e9], plateFloor = 1e9, plateLeg = 1e9;
H.loopReport(ex, { probe: (W, pz, t) => {
  const c = barC(W), ax = V.norm(V.sub(W.elbow_r.p, W.elbow_l.p)), a = V.add(c, V.scale(ax, 30)), b = V.sub(c, V.scale(ax, 30));
  const bc = EQ.segmentClear(W, a, b, 1.5, { skip: /^(hand|thumb|forearm|upperarm|biceps|triceps|elbow|deltoid)_/ }); if (bc.d < barClr.d) barClr = { d: +bc.d.toFixed(2), id: bc.id, t: +t.toFixed(2) };
  const w = EQ.barAt(W).width; gap = [Math.min(gap[0], w), Math.max(gap[1], w)];
  plateFloor = Math.min(plateFloor, c[1] - 22.5);
  // inner plate faces (about 80 cm out) vs the knees
  for (const s of ['r', 'l']) plateLeg = Math.min(plateLeg, 80 - Math.abs(W[`knee_${s}`].p[2] - c[2]) - 8);
} });
require('./families/eq-cable').limits(poses);
M8.fit(ex, 'kneeFlexion', 4);
const bad = [];
if (barClr.d < -0.5) bad.push(`bar into the body ${JSON.stringify(barClr)}`);
if (gap[1] - gap[0] > 1.5) bad.push(`clasped hands drift ${gap.map(r1)}`);
if (r.slide > 0.05) bad.push('planted feet slide');
if (plateFloor < 0) bad.push(`plates through the floor ${r1(plateFloor)}`);
const kin = ex.exercise.kinematics, set = (prefix, field, v) => { const k = kin.find((x) => x.measure.startsWith(prefix)); if (k) k[field] = v; };
set('Stance width', 'setup', `${2 * STANCE} cm, toes out ${TOE}°`); set('Stance width', 'peak', 'Unchanged');
set('Knee flexion', 'setup', `≈${Math.round(F.kneeOf(Wt, 'r'))}°`); set('Knee flexion', 'peak', `≈${r.knee[1]}°`);
set('Hip flexion', 'setup', `≈${Math.round(r.hipTop)}°`); set('Hip flexion', 'peak', `≈${Math.round(r.hipBottom)}° (joint channel, as in the HUD)`);
set('Trunk inclination', 'setup', `≈${Math.round(r.trunkTop)}°`); set('Trunk inclination', 'peak', `≈${Math.round(r.trunkBottom)}° forward`);
set('Zercher hold', 'setup', `Bar in the elbow crooks, elbows bent ≈${Math.round(G.elbowAng(Wt))}°, hands clasped in front of the chest`); set('Zercher hold', 'peak', `Unchanged; bar ≥${barClr.d} cm off the trunk and thighs`);
set('Tempo', 'setup', 'Stand 0.8 s'); set('Tempo', 'peak', '1.8 s down, 5.0 s hold, 1.3 s up, 1.1 s reset');
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  knee ${JSON.stringify(r.knee)} slide ${r.slide} bar ${JSON.stringify(barClr)} hands ${gap.map(r1)} plateFloor ${r1(plateFloor)} plateLeg ${r1(plateLeg)} measure ${JSON.stringify(ex.checks.measure)}`);
M8.fail(ID, bad);
