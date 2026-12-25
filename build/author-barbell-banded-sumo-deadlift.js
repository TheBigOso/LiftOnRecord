// Barbell Banded Sumo Deadlift:
// a sumo deadlift from the floor with a resistance band looped over each
// end of the bar (on the sleeve, just inside the plates) and run down under the feet, so the band tension rises toward
// lockout. Wide stance (ankle centres 80 cm apart), toes out 40 degrees, shins close to the bar; overhand grip with the
// hands inside the knees (34 cm between the handle centres), arms straight. Push the knees out and the floor away, stand to
// a tall lockout against the bands, then lower the plates back to the floor. Body and bar: the sumo deadlift family
// (build/families/b7-11.js deadlift(), as author-barbell-sumo-deadlift-from-blocks.js) with the plates on the floor (no
// blocks); band ends as in author-barbell-banded-bench-press.js (one-hand band props whose end sits out along the bar on
// the sleeve), anchored on the floor under the feet. Bilateral.
const L = require('./lib');
const { V, r1 } = L;
const X = require('./families/b8-38');
const EQ = require('./families/equip');
const BB = require('./families/barbell');
const { deadlift } = require('./families/b7-11');

const meta = X.mkMeta('barbell-sumo-deadlift-from-blocks', {
  id: 'barbell-banded-sumo-deadlift', name: 'Barbell Banded Sumo Deadlift', url: X.GV(10235, 'barbell-banded-sumo-deadlift', true),
  aliases: ['Banded sumo deadlift', 'Sumo deadlift with bands', 'Band-resisted sumo deadlift', 'Accommodating-resistance sumo deadlift'],
  exercise: { equipment: ['Barbell', 'Resistance bands (two, under the feet)'], mechanics: 'Compound hip and knee extension with accommodating band resistance' },
  // 3/4 front view by default: from the side the near plate hides the body
  camera: { default: 'threeQuarter', presets: { threeQuarter: { yaw: 62, pitch: 16, label: '3/4' }, side: { yaw: 0, pitch: 4, label: 'Side' }, front: { yaw: 90, pitch: 14, label: 'Front' }, back: { yaw: -60, pitch: 30, label: 'Back' }, top: { yaw: 20, pitch: 72, label: 'Top' } } },
  labels: ['Set up, plates on the floor', 'Pull', 'Lockout against the bands', 'Lower', 'Plates down, reset'],
  cues: [
    'Stand on the bands with a band looped over each sleeve. Wide stance (feet about twice shoulder width), toes turned out, shins close to the bar; grip overhand with the hands inside the knees, chest up, hips down, back flat.',
    'Push the knees out and the floor away; the trunk stays fairly upright, bar close. The bands get tighter as you rise.',
    'Stand tall, hips through, against the full band tension.',
    'Push the hips back, knees out, and lower the plates to the floor under control.',
    'Set the plates down and re-brace.',
  ],
  mistakes: [
    ['Knees caving in', 'Push the knees out over the toes all the way up.'],
    ['Hips rising first', 'Chest and hips rise together; push the floor away.'],
    ['Letting the bands snap the bar down', 'Lower under control; the bands speed the bar on the way down.'],
    ['Bar drifting forward', 'Keep the bar close to the shins and thighs.'],
    ['Bands set up uneven', 'Same band and the same loop length on both sides; check before each set.'],
  ],
  kinematics: [
    { measure: 'Knee flexion', setup: '', peak: '', norm: 'Deep knee bend at the start in a wide stance, straight at lockout (clinical opinion)', sources: [] },
    { measure: 'Hip flexion', setup: '', peak: '', norm: 'Hips down, trunk fairly upright at the start (clinical opinion)', sources: [] },
    { measure: 'Trunk inclination', setup: '', peak: '', norm: 'More upright than a conventional deadlift (clinical opinion)', sources: [] },
    { measure: 'Bar path', setup: '', peak: '', norm: 'Bar close to the legs, near vertical (clinical opinion)', sources: [] },
    { measure: 'Stance', setup: '', peak: '', norm: 'About twice shoulder width, toes out, hands inside the knees (clinical opinion)', sources: [] },
    { measure: 'Band', setup: '', peak: '', norm: 'Bands slack-ish at the floor, tightest at lockout (accommodating resistance; clinical opinion)', sources: [] },
    { measure: 'Tempo', setup: '', peak: '', norm: 'Controlled pull and a controlled lower (clinical opinion)', sources: [] },
  ],
  safety: { cautions: ['Learn the hip hinge with a light bar first; keep the back flat on every rep.', 'Check both bands before each set: a band that slips off the sleeve or snaps can hit you.', 'Lower the bar under control; do not drop it from lockout.', 'Stop if sharp pain, numbness, tingling or giving-way occurs.'], modify: ['Tight hamstrings or hips: pull from low blocks.'], regressions: ['Sumo deadlift without bands.', 'Lighter bands.', 'Sumo deadlift from blocks.'], progressions: ['Stronger bands.', 'Heavier bar.', 'A pause just off the floor.'] },
});
let info = null;
const ex = X.rebase(X.capture(() => { info = deadlift(meta, { half: 40, toe: 40, gw: 34, clear: 1.5, kneeB: 92, blockH: 0, grip: 'over', zr: 62, armsInside: true, kneeOut: true, spine: { l5: -3, t12: 0, t6: 2 }, sc: { protract: 4, elevate: -6 }, rows: (set, i) => {
  set('Stance', 'setup', `Ankle centres 80 cm apart, toes out 40°; hands ${i.GW} cm apart inside the knees (arms ${i.armLeg.d} cm or more off the legs)`); set('Stance', 'peak', 'Unchanged (feet planted)');
} }).info; }), meta);
// bands: from the floor under each foot up to the sleeve, OUT cm outside the hand along the bar
const GW = 34, SLEEVE_Z = 67, OUT = r1(SLEEVE_Z - GW / 2), BAR_OFF = [4.2, 2.6, 0];
const W0 = L.fk(ex.poses.p0, ex.contacts), fx = r1((W0.ankle_r.p[0] + W0.toe_r.p[0]) / 2 + 1), fz = r1((W0.ankle_r.p[2] + W0.toe_r.p[2]) / 2 + 4);
const band = (s) => ({ id: `band_${s}`, kind: 'band', color: '#d9534f', attach: { joint: `wrist_${s}`, grip: 'bar', offset: [BAR_OFF[0], BAR_OFF[1], OUT] }, anchor: [fx, 0.5, s === 'r' ? fz : -fz] });
ex.props.push(band('r'), band('l'));
let line = { d: 1e9 }, stretch = [1e9, -1e9];
const sw = BB.sweep(ex, { fixed: ['ankle_r', 'ankle_l', 'toe_r', 'toe_l'], probe: (W, pz, t) => {
  const b = EQ.barAt(W, BB.GRIP);
  for (const s of ['r', 'l']) {
    const g = s === 'r' ? b.r : b.l, end = V.add(g, V.scale(b.ax, (s === 'r' ? 1 : -1) * OUT)), anc = ex.props.find((p) => p.id === `band_${s}`).anchor;
    const c = EQ.lineClear(W, anc, end, 0.6, { skip: /^(foot|toe)_/ }); if (c.d < line.d) line = { d: +c.d.toFixed(2), id: c.id, t: +t.toFixed(2) };
    const len = V.len(V.sub(end, anc)); stretch = [Math.min(stretch[0], len), Math.max(stretch[1], len)];
  }
} });
X.setKin(ex, 'Band', 'setup', `Looped over each sleeve (${OUT} cm outside the hands), under the feet; ${r1(stretch[0])} cm long with the plates on the floor`);
X.setKin(ex, 'Band', 'peak', `${r1(stretch[1])} cm at lockout (+${Math.round((stretch[1] / stretch[0] - 1) * 100)}%)`);
X.measureRange(ex, meta, { pad: 6 });
const rep = X.check(ex, { planted: ['leg_r', 'leg_l'] });
rep.bandLine = line; rep.sweep = { barFloor: sw.barFloor, barBody: sw.barBody, widthRange: sw.widthRange };
if (line.d < 0.3) rep.bad.push(`band through the body ${JSON.stringify(line)}`);
if (sw.barFloor < -0.15 || sw.barBody < 0) rep.bad.push('bar through the floor or body');
X.finish(ex, rep, 'Barbell Banded Sumo Deadlift');
