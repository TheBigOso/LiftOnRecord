// Band Squat Twist:
// standing side-on to a rack upright with a band tied round it at about chest height on the
// athlete's right, feet about shoulder width, toes out. Both hands on the handle, arms long in front of the breastbone.
// Squat to about parallel with the hands centred, then stand up and, as the legs straighten, turn the upper trunk and the
// long arms away from the anchor (to the left, against the band) about 40 degrees; turn back to the centre under control.
// The pelvis stays square over the planted feet; the turn comes from the trunk. Body: the bodyweight squat
// (author-bodyweight-squat.js, captured) for the legs; the rise keys add trunk rotation and both arms are solved on the
// turned line in front of the chest (build/families/b8-38.js twist, pallofSpec). Authored with the anchor on the right.
const L = require('./lib');
const { clone } = L;
const X = require('./families/b8-38');
const EQ = require('./families/equip');

const sq = require('./meta/bodyweight-squat.json').exercise;
const muscles = { target: ['quads_r', 'quads_l', 'glute_max_r', 'glute_max_l', 'obliques_r', 'obliques_l'], synergist: ['adductors_r', 'adductors_l', 'hamstrings_r', 'hamstrings_l', 'core'], stabilizer: ['spinal_extensors_r', 'spinal_extensors_l', 'glute_med_r', 'glute_med_l', 'ant_deltoid_r', 'ant_deltoid_l', 'serratus_r', 'serratus_l'] };
const P = X.phased([
  ['setup', 'Stand, arms long, band at the side', 0.6, 'natural', 0.25, 'Stand side-on to the anchor, feet about shoulder width, toes out a little. Hold the handle in both hands, arms long in front of the breastbone.'],
  ['lower', 'Squat down, hands centred', 1.6, 'inhale', 0.6, 'Sit the hips back and down to about thighs parallel; the hands stay in front of the breastbone.'],
  ['bottom', 'Thighs parallel', 0.3, 'hold', 0.7, 'Stay square at the bottom; the band tries to turn you toward the anchor.'],
  ['rise', 'Stand and turn away', 1.4, 'exhale', 0.95, 'Drive up and, as you stand, turn the chest and long arms away from the anchor; hips stay square.'],
  ['hold', 'Turned away', 0.3, 'hold', 0.85, 'Short pause, turned away, ribs down.'],
  ['back', 'Back to the centre', 1.0, 'inhale', 0.55, 'Turn back to the centre slowly, hands in line with the breastbone.'],
  ['reset', 'Stand tall', 0.4, 'natural', 0.25, 'Reset and repeat. Turn around to train the other side.'],
], muscles, { obliques: 0.75 });
const meta = X.mkMeta('bodyweight-squat', {
  id: 'band-squat-twist', name: 'Band Squat Twist', url: X.GV(12870, 'band-squat-twist'),
  aliases: ['Band squat to rotation', 'Squat and twist with band', 'Band squat rotation', 'Squat to band twist'],
  exercise: { muscles, bodyPart: 'Waist (obliques)', secondaryBodyParts: ['Thighs', 'Hips'], equipment: ['Resistance band', 'Squat rack upright (band anchor)'], mechanics: 'Compound squat with a trunk rotation against the band', plane: 'Multiplanar', laterality: 'Unilateral (band pulls from one side; switch sides)', authoredSide: 'right' },
  cues: P.cues, timeline: P.timeline, activation: P.activation,
  muscleNotes: Object.assign({}, sq.muscleNotes, {
    obliques_r: 'Turn the trunk away from the band on the way up and control the turn back (clinical opinion).', obliques_l: 'Turn the trunk away from the band on the way up and control the turn back (clinical opinion).',
    ant_deltoid_r: 'Hold the arms out in front (clinical opinion).', ant_deltoid_l: 'Hold the arms out in front (clinical opinion).',
    serratus_r: 'Keep the shoulder blades on the rib cage with the arms long (clinical opinion).', serratus_l: 'Keep the shoulder blades on the rib cage with the arms long (clinical opinion).',
  }),
  mistakes: [
    ['Turning the hips and knees with the trunk', 'Keep the knees over the toes and the pelvis square; turn from the upper trunk.'],
    ['Turning before the legs have done their work', 'Start the turn as you pass half way up.'],
    ['Bending the elbows in the turn', 'Keep the arms long; the hands lead the turn.'],
    ['Letting the band snap you back to the centre', 'Return slowly, about 1 s.'],
    ['Knees caving in at the bottom', 'Push the knees out over the toes.'],
  ],
  kinematics: [
    { measure: 'Knee flexion', setup: '', peak: '', norm: 'Squat to about thighs parallel (clinical opinion)', sources: [] },
    { measure: 'Trunk rotation', setup: '', peak: '', norm: 'Upper trunk turns away from the band at the top, pelvis square (clinical opinion)', sources: [] },
    { measure: 'Arms', setup: '', peak: '', norm: 'Arms long in front of the breastbone throughout (clinical opinion)', sources: [] },
    { measure: 'Tempo', setup: '', peak: '', norm: 'Controlled squat, turn on the way up, slow return (clinical opinion)', sources: [] },
  ],
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 2.5, to: 4.2, label: 'Hands arc away from the anchor as you stand' }],
  safety: { cautions: ['Stop if you feel sharp, radiating or nerve-type pain.', 'Check the band and the anchor before each set: a band that slips or snaps can hit you.', 'Band tension is user-chosen.'], regressions: ['Squat with a Pallof hold, no turn.', 'Standing band twist without the squat.', 'Lighter band.'], progressions: ['Stronger band.', 'A pause at the bottom.', 'Bigger turn with the pelvis still square.'] },
});

const ex = X.rebase(X.runAuthor('bodyweight-squat'), meta);
const TW = 40;
const turned = (name, f) => { const p = X.twist(clone(ex.poses[name]), -TW * f); return X.bothArms(p, ex.contacts, X.pallofSpec({ f: 1, far: 49, drop: 10, yaw: TW * f * 0.95 })).pose; };
X.armsAll(ex, () => X.pallofSpec({ f: 1, far: 49, drop: 10 }));
const add = { r75: ['l75', 0.08], r50: ['l50', 0.35], r25: ['l25', 0.7], top: ['stand', 1], b50: ['stand', 0.5] };
for (const [n, [b, f]] of Object.entries(add)) ex.poses[n] = turned(b, f);
const ph = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, p]));
const seg = (a, b, names) => names.map((n, i) => ({ t: +(a + ((b - a) * i) / (names.length - 1)).toFixed(3), pose: n }));
ex.keyframes = [{ t: 0, pose: 'stand' }, ...seg(ph.lower.start, ph.lower.end, ['stand', 'l25', 'l50', 'l75', 'bottom']), { t: ph.bottom.end, pose: 'bottom' },
  ...seg(ph.rise.start, ph.rise.end, ['bottom', 'r75', 'r50', 'r25', 'top']).slice(1), { t: ph.hold.end, pose: 'top' }, ...seg(ph.back.start, ph.back.end, ['top', 'b50', 'stand']).slice(1), { t: meta.timeline.duration, pose: 'stand' }];
ex.poses = Object.fromEntries(Object.entries(ex.poses).filter(([n]) => ex.keyframes.some((k) => k.pose === n)));
const Ws = L.fk(ex.poses.stand, ex.contacts), Wb = L.fk(ex.poses.bottom, ex.contacts), Wt = L.fk(ex.poses.top, ex.contacts);
const gS = EQ.barAt(Ws).c, gB = EQ.barAt(Wb).c, AZ = 95;
const rk = X.B5.uprightX(L.r1((gS[0] + gB[0]) / 2), AZ, { toward: -1, hookY: 175 });
ex.props = [rk.prop, X.B5.band('band', { joint: 'wrist_r', with: 'wrist_l' }, rk.anchor(L.r1((gS[1] + gB[1]) / 2 + 6)))];
const H = require('./families/hips'), rot = (c) => c.spine_l5.rot + c.spine_t12.rot + c.spine_t6.rot, set = (p, f, v) => X.setKin(ex, p, f, v);
set('Knee flexion', 'setup', X.B5.deg(H.kneeOf(Ws, 'r'))); set('Knee flexion', 'peak', X.B5.deg(H.kneeOf(Wb, 'r')));
set('Trunk rotation', 'setup', 'Square through the squat'); set('Trunk rotation', 'peak', `Upper trunk ${X.B5.deg(-rot(ex.poses.top.ch))} away from the anchor at the top; pelvis square over the feet`);
set('Arms', 'setup', `Both hands on the handle ${Math.round(gS[0] - Ws.spine_t6.p[0])} cm in front of the spine at T6`); set('Arms', 'peak', `Hands ${Math.round(-EQ.barAt(Wt).c[2])} cm left of the midline in the turn`);
set('Tempo', 'setup', 'Stand 0.6 s'); set('Tempo', 'peak', '1.6 s down, 0.3 s pause, 1.4 s up and turn, 0.3 s hold, 1.0 s back');
X.measureRange(ex, meta, { pad: 6 });
const rep = X.check(ex, { planted: ['leg_r', 'leg_l'], bands: true, bandSkip: /^(hand|thumb|forearm)_/ });
X.finish(ex, rep, 'Band Squat Twist');
