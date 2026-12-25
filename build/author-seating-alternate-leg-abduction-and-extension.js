// Seating Alternate Leg Abduction and Extension:
// sitting tall on the end of a flat bench (a chair works the same), feet flat hip width, hands on the
// bench beside the hips (planted). Straighten the right knee until the leg is level, take the straight leg out to the side
// (hip abduction about 30 degrees), bring it back to the middle, bend the knee and set the foot down; then the left leg.
// Both sides in one loop (alternating). Seated base: gear-g3attach seatedBase; a moving leg hands over to FK on a key
// matched to its planted IK.
const F = require('./families/b7-29');
const { L, V, r1, clone, H } = F;
const G = require('./families/gear-g3attach');

const meta = F.meta({
  id: 'seating-alternate-leg-abduction-and-extension', name: 'Seating Alternate Leg Abduction and Extension', url: '',
  aliases: ['Seated alternating knee extension and leg out', 'Seated leg extension to abduction', 'Chair leg extension and side reach'],
  bodyPart: 'Hips (abductors)', secondary: ['Thighs (quadriceps)', 'Hip flexors', 'Core'], equipment: ['Body weight', 'Flat bench or chair'],
  difficulty: 'Beginner', mechanics: 'Compound (knee extension and hip abduction)', plane: 'Multiplanar', laterality: 'Bilateral, alternating', side: 'bilateral',
  muscles: { target: ['quads*', 'glute_med*'], synergist: ['hip_flexors*', 'adductors*'], stabilizer: ['core', 'obliques*'] },
  notes: { 'quads*': 'Straighten each knee and hold it straight (clinical opinion; open-chain knee extension, Escamilla 1998).', 'glute_med*': 'Take the straight leg out to the side; seated, with the hip flexed, tensor fasciae latae and the anterior gluteus medius do most of it (clinical opinion).', 'hip_flexors*': 'Hold the straight leg up level.', 'adductors*': 'Bring the leg back to the middle.', core: 'Keeps the trunk tall and still.', 'obliques*': 'Stop the trunk leaning away from the moving leg.', },
  breathing: ['Breathe out as the leg straightens and goes out, breathe in as it comes back and down.', 'About 1 s per movement'],
  rx: ['2-3', '8-12 per side (alternating)', 'about 1 s per movement', '2-3 times a week', 'Pause 2 s out to the side, then light ankle weights'],
  phases: [['setup', 'Sit tall', 0, 0.6, 'natural', 0.2, 'Sit tall on the end of a bench, feet flat hip width, hands on the hips.'],
    ['right', 'Right leg', 0.6, 4.2, 'exhale', 1, 'Straighten the right knee, take the straight leg out to the side, back to the middle, bend and set the foot down.'],
    ['left', 'Left leg', 4.2, 7.8, 'exhale', 1, 'Now the left leg: straighten, out, back, down.'],
    ['reset', 'Reset', 7.8, 8.4, 'inhale', 0.2, 'Sit tall and keep alternating.']],
  mistakes: [['Leaning back or away from the leg', 'Sit tall and keep the shoulders level.'], ['Letting the leg drop as it goes out', 'Keep it level and straight the whole time.'], ['Rushing', 'Pause briefly at each position.']],
  kin: [['Knee extension', 'Leg straight and level (clinical opinion; open-chain knee extension, Escamilla 1998)', ['escamilla1998']], ['Hip abduction', 'Straight leg out to about 25-35 degrees (clinical opinion)'], ['Trunk', 'Tall and still (clinical opinion)'], ['Tempo', 'About 1 s per movement (clinical opinion)']],
  sources: ['escamilla1998'],
  safety: { cautions: ['Use a stable bench or chair that will not tip.'], modify: ['Smaller range out to the side.'], regressions: ['Seated knee extension only.'], progressions: ['Light ankle weights.', 'Pause 2 s out to the side.'] },
  camera: 'threeQuarter', planted: ['leg_r', 'leg_l'], still: ['pelvis'],
});

const SB = G.seatedBase({ seatH: 45, half: 12 });
const contacts = SB.contacts.legs;
let base = clone(SB.pose); base.ik = { leg_r: { target: SB.FOOT.r.slice(), weight: 1 }, leg_l: { target: SB.FOOT.l.slice(), weight: 1 } };
for (const s of ['r', 'l']) { const c = SB.contacts.legs.find((x) => x.id === `leg_${s}`); base = H.fitLeg(base, s, c, SB.FOOT[s], { handRot: c.handRot, abd: base.ch[`hip_${s}`].abd, rot: base.ch[`hip_${s}`].rot }); }
{ const ph = H.handsOnHips(base); for (const j of ['shoulder_r', 'elbow_r', 'wrist_r', 'shoulder_l', 'elbow_l', 'wrist_l', 'sc_r', 'sc_l']) base.ch[j] = ph.ch[j]; }
// moving leg: ext 0..1 straightens the knee (thigh lifting slightly off the seat), abd degrees of abduction
function move(s, ext, abd) {
  const q = clone(base); q.ik[`leg_${s}`].weight = 0;
  const h = base.ch[`hip_${s}`];
  q.ch[`hip_${s}`] = { flex: r1(h.flex + 4 * ext), abd: r1(h.abd + abd), rot: r1(h.rot * (1 - ext)) };
  q.ch[`knee_${s}`] = { flex: r1(base.ch[`knee_${s}`].flex + (4 - base.ch[`knee_${s}`].flex) * ext) };
  q.ch[`ankle_${s}`] = { dorsi: r1(base.ch[`ankle_${s}`].dorsi + (-2 - base.ch[`ankle_${s}`].dorsi) * ext) };
  return q;
}
const OUT = 30;
const poses = { sit: base };
for (const s of ['r', 'l']) Object.assign(poses, { [`rel_${s}`]: move(s, 0, 0), [`${s}_e3`]: move(s, 0.35, 0), [`${s}_e7`]: move(s, 0.7, 0), [`${s}_ext`]: move(s, 1, 0), [`${s}_o5`]: move(s, 1, OUT * 0.5), [`${s}_out`]: move(s, 1, OUT), [`${s}_outH`]: move(s, 1, OUT + 1.5) });
const kf = [['sit', 0], ['sit', 0.6]];
const one = (s, t0) => kf.push([`rel_${s}`, t0 + 0.1], [`${s}_e3`, t0 + 0.4], [`${s}_e7`, t0 + 0.7], [`${s}_ext`, t0 + 1.0], [`${s}_o5`, t0 + 1.4], [`${s}_out`, t0 + 1.8], [`${s}_outH`, t0 + 2.1], [`${s}_o5`, t0 + 2.5], [`${s}_ext`, t0 + 2.9], [`${s}_e7`, t0 + 3.1], [`${s}_e3`, t0 + 3.3], [`rel_${s}`, t0 + 3.5], ['sit', t0 + 3.6]);
one('r', 0.6); one('l', 4.2); kf.push(['sit', 8.4]);
const ex = H.module_(meta, contacts, poses, F.keys(kf));
ex.props = [SB.bench.prop];
const rep = F.CA.scan(ex, { foot: (W, q) => Math.min(q.ik.leg_r.weight < 0.5 ? H.bottomOf(W, 'foot_r') : 99, q.ik.leg_l.weight < 0.5 ? H.bottomOf(W, 'foot_l') : 99), gap: (W) => F.legGap(W).d, seat: (W) => G.seatYOf(W) - 45 });
const Wb = L.fk(base, contacts), We = L.fk(poses.r_ext, contacts);
const set = H.setKin(ex);
set('Knee extension', 'setup', `Knees ≈${Math.round(H.kneeOf(Wb, 'r'))}°, feet flat`); set('Knee extension', 'peak', `Knee ≈${Math.round(H.kneeOf(We, 'r'))}° (leg ${Math.round(Math.atan2(We.ankle_r.p[1] - We.knee_r.p[1], We.ankle_r.p[0] - We.knee_r.p[0]) / F.R.DEG)}° from level)`);
set('Hip abduction', 'setup', `${base.ch.hip_r.abd}°`); set('Hip abduction', 'peak', `${poses.r_outH.ch.hip_r.abd}° (straight leg out to the side)`);
set('Trunk', 'setup', 'Tall'); set('Trunk', 'peak', 'Unchanged');
set('Tempo', 'setup', 'Sit 0.6 s'); set('Tempo', 'peak', 'Per leg: 0.9 s extend, 1.1 s out and pause, 0.8 s back, 0.6 s down');
F.finish(ex, rep, { extra: [rep.foot[0] < -0.3 && `foot drags ${rep.foot[0]}`, rep.gap[0] < -0.5 && `legs interpenetrate ${rep.gap[0]}`] });
