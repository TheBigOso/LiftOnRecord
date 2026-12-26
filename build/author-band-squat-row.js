// Band Squat Row:
// facing a rack upright with a band looped round it at about waist height, one band end in
// each hand, feet about shoulder width (planted). Arms long toward the anchor, squat to about parallel, stand up, then row
// both hands to the lower ribs (elbows close to the sides, shoulder blades squeezed), pause, and let the arms go long
// again before the next squat. Body: the bodyweight squat (author-bodyweight-squat.js, captured) for the legs and trunk;
// both arms solved on the band in every key (reach: the grip on the line from the shoulder to the anchor; row: hand by the
// lower ribs with the elbow drawn back), build/families/b8-38.js. Bilateral.
const L = require('./lib');
const { V, clone, r1 } = L;
const X = require('./families/b8-38');
const EQ = require('./families/equip');
const H = require('./families/hips');

const sq = require('./meta/bodyweight-squat.json').exercise;
const muscles = { target: ['lats_r', 'lats_l', 'rhomboids_midtrap_r', 'rhomboids_midtrap_l', 'quads_r', 'quads_l', 'glute_max_r', 'glute_max_l'], synergist: ['post_deltoid_r', 'post_deltoid_l', 'biceps_r', 'biceps_l', 'hamstrings_r', 'hamstrings_l', 'adductors_r', 'adductors_l'], stabilizer: ['core', 'spinal_extensors_r', 'spinal_extensors_l', 'calves_r', 'calves_l'] };
const P = X.phased([
  ['setup', 'Arms long toward the anchor', 0.6, 'natural', 0.2, 'Face the anchor, one band end in each hand, feet about shoulder width. Step back until the band is just taut with the arms long.'],
  ['lower', 'Squat down', 1.5, 'inhale', 0.55, 'Sit the hips back and down to about thighs parallel, arms long, chest up.'],
  ['bottom', 'Thighs parallel', 0.3, 'hold', 0.6, 'Short pause at the bottom, back flat.'],
  ['rise', 'Stand up', 1.2, 'exhale', 0.7, 'Drive through the whole foot and stand up tall.'],
  ['row', 'Row to the ribs', 0.8, 'exhale', 0.85, 'Pull both hands to the lower ribs, elbows close to the sides, shoulder blades back and down.'],
  ['hold', 'Squeeze', 0.4, 'hold', 0.9, 'Squeeze the shoulder blades together for a moment.'],
  ['release', 'Arms long again', 0.9, 'inhale', 0.4, 'Let the arms go long toward the anchor under control.'],
  ['reset', 'Reset', 0.3, 'natural', 0.2, 'Reset and go straight into the next squat.'],
], muscles, { lats: 0.7, rhomboids_midtrap: 0.7 });
const meta = X.mkMeta('bodyweight-squat', {
  id: 'band-squat-row', name: 'Band Squat Row', url: X.GV(21079, 'band-squat-row'),
  aliases: ['Band squat to row', 'Squat and row with band', 'Resistance band squat row', 'Band squat-row combo'],
  exercise: { muscles, bodyPart: 'Back', secondaryBodyParts: ['Thighs', 'Hips'], equipment: ['Resistance band', 'Squat rack upright (band anchor)'], mechanics: 'Compound: squat then a horizontal row', plane: 'Sagittal', laterality: 'Bilateral, symmetric', authoredSide: 'bilateral' },
  cues: P.cues, timeline: P.timeline, activation: P.activation,
  // side view by default: from the 3/4 front the rack uprights in front of the athlete hide the body
  camera: { default: 'side', presets: { threeQuarter: { yaw: 50, pitch: 14, label: '3/4' }, front: { yaw: 90, pitch: 8, label: 'Front' }, side: { yaw: 0, pitch: 10, label: 'Side' }, back: { yaw: -120, pitch: 18, label: 'Back' }, top: { yaw: 70, pitch: 70, label: 'Top' } } },
  muscleNotes: {
    lats_r: 'Draw the upper arm back in the row (clinical opinion).', lats_l: 'Draw the upper arm back in the row (clinical opinion).',
    rhomboids_midtrap_r: 'Squeeze the shoulder blades together at the end of the row (clinical opinion).', rhomboids_midtrap_l: 'Squeeze the shoulder blades together at the end of the row (clinical opinion).',
    post_deltoid_r: 'Extend the shoulder in the row (clinical opinion).', post_deltoid_l: 'Extend the shoulder in the row (clinical opinion).',
    biceps_r: 'Bend the elbow in the row (clinical opinion).', biceps_l: 'Bend the elbow in the row (clinical opinion).',
    quads_r: sq.muscleNotes.quads_r || 'Extend the knee to stand up from the squat.', quads_l: sq.muscleNotes.quads_l || 'Extend the knee to stand up from the squat.',
    glute_max_r: sq.muscleNotes.glute_max_r || 'Extend the hip to stand up.', glute_max_l: sq.muscleNotes.glute_max_l || 'Extend the hip to stand up.',
    hamstrings_r: 'Help extend the hip on the way up (clinical opinion).', hamstrings_l: 'Help extend the hip on the way up (clinical opinion).',
    adductors_r: 'Help extend the hip from the bottom of the squat (clinical opinion).', adductors_l: 'Help extend the hip from the bottom of the squat (clinical opinion).',
    core: 'Brace the trunk against the band pulling forward (clinical opinion).', spinal_extensors_r: 'Keep the back flat in the squat (clinical opinion).', spinal_extensors_l: 'Keep the back flat in the squat (clinical opinion).',
    calves_r: 'Steady the ankle (clinical opinion).', calves_l: 'Steady the ankle (clinical opinion).',
  },
  mistakes: [
    ['Rowing with the shoulders shrugged', 'Shoulders down and back; pull with the elbows.'],
    ['Leaning back to finish the row', 'Stand tall and still; only the arms move in the row.'],
    ['Letting the band pull the chest forward in the squat', 'Brace, chest up, arms long but not slack.'],
    ['Elbows flaring wide', 'Keep the elbows close to the sides.'],
    ['Rushing the release', 'Let the arms go long over about 1 s.'],
  ],
  kinematics: [
    { measure: 'Knee flexion', setup: '', peak: '', norm: 'Squat to about thighs parallel (clinical opinion)', sources: [] },
    { measure: 'Elbow flexion', setup: '', peak: '', norm: 'Arms long in the squat, elbows about 90 degrees or more at the end of the row (clinical opinion)', sources: [] },
    { measure: 'Hand path', setup: '', peak: '', norm: 'Hands travel toward the anchor line in the squat, to the lower ribs in the row (clinical opinion)', sources: [] },
    { measure: 'Tempo', setup: '', peak: '', norm: 'Controlled squat, row at the top with a short squeeze (clinical opinion)', sources: [] },
  ],
  guides: [{ id: 'rowPath', kind: 'path', joint: 'wrist_r', from: 4.8, to: 5.6, label: 'Hands row to the lower ribs' }],
  safety: { cautions: ['Stop if you feel sharp, radiating or nerve-type pain.', 'Check the band and the anchor before each set: a band that slips or snaps can hit you.', 'Band tension is user-chosen.'], regressions: ['Band row standing, no squat.', 'Shallower squat.', 'Lighter band.'], progressions: ['Stronger band.', 'Row at the bottom of the squat as well.', 'Single-arm row on each rep.'] },
});

const ex = X.rebase(X.runAuthor('bodyweight-squat'), meta);
const S0 = L.fk(ex.poses.stand, ex.contacts).shoulder_r.p;
const A = [r1(S0[0] + 135), 100, 0];
// reach: grip on the shoulder -> anchor line, 54 cm out (arm long, grip point in the palm); row: hand by the lower ribs
const REACH = 54;
const spec = (fRow) => (W, mirrored) => {
  const S = W.shoulder_r.p, a = mirrored ? [A[0], A[1], -A[2]] : A;
  const dir = V.norm(V.sub(a, V.add(S, [0, 0, -4])));
  const gReach = V.add(S, V.add(V.scale(dir, REACH), [0, 0, -4]));
  const eRow = V.add(S, [-19, -15, 3]), gRow = V.add(S, [9, -16, -1]);
  const g = V.lerp(gReach, gRow, fRow), eReach = V.add(S, V.scale(dir, 24.4));
  const e = V.add(S, V.scale(V.norm(V.sub(V.lerp(eReach, eRow, fRow), S)), 24.4));
  return { grip: g, axis: [0, 1, 0], palm: [0, 0, -1], wPalm: 1.5, elbow: e, wElbow: 0.4 + 1.2 * fRow, guess: { plane: 60 - 50 * fRow, elev: 70 - 30 * fRow, axial: 10, pron: 20, flex: 10 + 100 * fRow } };
};
let worst = 0;
for (const n of Object.keys(ex.poses)) { const r = X.bothArms(ex.poses[n], ex.contacts, spec(0)); ex.poses[n] = r.pose; worst = Math.max(worst, r.err); }
for (const f of [0.25, 0.5, 0.75, 1]) {
  const p = clone(ex.poses.stand);
  p.ch.sc_r = { protract: r1(4 - 12 * f), elevate: 0 }; p.ch.sc_l = { protract: r1(4 - 12 * f), elevate: 0 };
  const r = X.bothArms(p, ex.contacts, spec(f)); ex.poses[`w${f * 100}`] = r.pose; worst = Math.max(worst, r.err);
}
const ph = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, p]));
const seg = (a, b, names) => names.map((n, i) => ({ t: +(a + ((b - a) * i) / (names.length - 1)).toFixed(3), pose: n }));
const row = ['stand', 'w25', 'w50', 'w75', 'w100'];
ex.keyframes = [{ t: 0, pose: 'stand' }, ...seg(ph.lower.start, ph.lower.end, ['stand', 'l25', 'l50', 'l75', 'bottom']), { t: ph.bottom.end, pose: 'bottom' },
  ...seg(ph.rise.start, ph.rise.end, ['bottom', 'rise50', 'stand']).slice(1), ...seg(ph.row.start, ph.row.end, row).slice(1), { t: ph.hold.end, pose: 'w100' },
  ...seg(ph.release.start, ph.release.end, row.slice().reverse()).slice(1), { t: meta.timeline.duration, pose: 'stand' }];
ex.poses = Object.fromEntries(Object.entries(ex.poses).filter(([n]) => ex.keyframes.some((k) => k.pose === n)));
const rk = X.B5.uprightZ(A[0], 0, { toward: 1, hookY: 150 });
ex.props = [rk.prop, X.B5.band('band', { joint: 'wrist_r', with: 'wrist_l' }, A)];
const Ws = L.fk(ex.poses.stand, ex.contacts), Wb = L.fk(ex.poses.bottom, ex.contacts), Wr = L.fk(ex.poses.w100, ex.contacts), C = require('./families/eq-cable');
const set = (p, f, v) => X.setKin(ex, p, f, v);
set('Knee flexion', 'setup', X.B5.deg(H.kneeOf(Ws, 'r'))); set('Knee flexion', 'peak', X.B5.deg(H.kneeOf(Wb, 'r')));
set('Elbow flexion', 'setup', `${X.B5.deg(C.elbowAng(Ws))} (arms long)`); set('Elbow flexion', 'peak', `${X.B5.deg(C.elbowAng(Wr))} at the end of the row`);
set('Hand path', 'setup', `Band round the upright ${Math.round(A[0] - S0[0])} cm in front of the shoulders, ${A[1]} cm high`); set('Hand path', 'peak', `Hands ${Math.round(EQ.gripPoint(Wr, 'r').p[0] - Wr.spine_t12.p[0])} cm in front of the spine at T12 at the end of the row`);
set('Tempo', 'setup', 'Arms long 0.6 s'); set('Tempo', 'peak', '1.5 s down, 0.3 s pause, 1.2 s up, 0.8 s row, 0.4 s squeeze, 0.9 s release');
const rep = X.check(ex, { planted: ['leg_r', 'leg_l'], bands: true, bandSkip: /^(hand|thumb|forearm)_/ });
rep.armErr = +worst.toFixed(2);
if (worst > 1.5) rep.bad.push(`arm solve off the band handle by ${worst} cm`);
X.finish(ex, rep, 'Band Squat Row');
