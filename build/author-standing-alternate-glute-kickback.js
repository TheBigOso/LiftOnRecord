// Standing Alternate Glute Kickback:
// stand tall, feet hip width, hands on the hips. Shift onto the left leg and kick the right leg straight back
// (hip extension about 18 degrees, knee soft, the trunk tipping forward only a little), squeeze, return and set the foot
// down; then the same with the left leg. Both legs in one loop (alternating, no support). The right-leg kick is built with
// gear-g3attach standLeg (left leg planted, hands on the hips); the left-leg kick is its mirror (core-b mirror). Between
// kicks both feet are planted (leg contacts); a kicking leg hands over to FK on a key whose channels match its planted IK.
const F = require('./families/b7-29');
const { L, V, r1, clone, H } = F;
const G = require('./families/gear-g3attach');
const CB = require('./families/core-b');

const meta = F.meta({
  id: 'standing-alternate-glute-kickback', name: 'Standing Alternate Glute Kickback', url: '',
  aliases: ['Alternating standing kickbacks', 'Standing alternating hip extension', 'Free-standing glute kickback, alternating'],
  bodyPart: 'Hips (glutes)', secondary: ['Thighs (hamstrings)', 'Core', 'Balance'], equipment: ['Body weight'],
  difficulty: 'Beginner', mechanics: 'Isolation (hip extension)', plane: 'Sagittal', laterality: 'Bilateral, alternating', side: 'bilateral',
  muscles: { target: ['glute_max*'], synergist: ['hamstrings*'], stabilizer: ['glute_med*', 'core', 'spinal_extensors*', 'calves*'] },
  notes: { 'glute_max*': 'Extends the kicking hip; body-weight hip extension recruits gluteus maximus (Macadam 2019).', 'hamstrings*': 'Assist hip extension.', 'glute_med*': 'The standing hip holds the pelvis level on each kick (clinical opinion).', core: 'Stops the low back arching as the leg goes back.', 'spinal_extensors*': 'Hold the trunk tall.', 'calves*': 'Balance on the standing foot.' },
  breathing: ['Breathe out on each kick, breathe in as the foot comes back down.', 'About 1 s back, short squeeze, 1 s down'],
  rx: ['2-3', '10-15 per side (alternating)', '1-0.5-1 (back, squeeze, down)', '2-3 times a week', 'Slower kicks and longer squeezes, then a light ankle weight'],
  phases: [['setup', 'Stand tall', 0, 0.5, 'natural', 0.2, 'Stand tall, feet hip width, hands on the hips.'],
    ['kickR', 'Right kick', 0.5, 2.6, 'exhale', 1, 'Shift onto the left leg and kick the right leg straight back; squeeze the glute without arching the back.'],
    ['switch', 'Both feet down', 2.6, 3.1, 'inhale', 0.25, 'Set the foot down and stand tall.'],
    ['kickL', 'Left kick', 3.1, 5.2, 'exhale', 1, 'Shift onto the right leg and kick the left leg back; squeeze.'],
    ['reset', 'Reset', 5.2, 5.7, 'inhale', 0.2, 'Set it down and keep alternating.']],
  mistakes: [['Arching the low back to kick higher', 'Kick only as far as the hip extends; ribs down.'], ['Leaning far forward', 'Stay tall; a slight forward tip is enough.'], ['Swinging the leg', 'Squeeze at the top and lower with control.']],
  kin: [['Hip extension', 'About 15-20 degrees without arching the back (clinical opinion; body-weight hip extension, Macadam 2019)', ['macadam2019']], ['Knee', 'Straight or slightly soft (clinical opinion)'], ['Trunk', 'Tall; a slight forward tip (clinical opinion)'], ['Tempo', 'About 1 s back, a short squeeze, 1 s down (clinical opinion)']],
  sources: ['macadam2019'],
  safety: { cautions: ['Hold a wall or chair if balance is shaky.'], modify: ['One hand on a wall.'], regressions: ['Hand on a wall (Bodyweight Standing Hip Extension).', 'Smaller kicks.'], progressions: ['Light ankle weights.', 'Pause 2 s at the top of each kick.'] },
  camera: 'side', planted: ['leg_r', 'leg_l'], props: [],
});

const TOE = 5, HALF = 9;
const LEGS = { lift: { hip: { flex: 4 }, knee: 10, ankle: 10 }, b40: { hip: { flex: -7, abd: 1 }, knee: 14, ankle: 0 }, back: { hip: { flex: -18, abd: 1 }, knee: 8, ankle: -18 }, backH: { hip: { flex: -19, abd: 1 }, knee: 7, ankle: -19 } };
const HINGE = { b40: 3, back: 7, backH: 7.5 };
const S = G.standLeg({ leg: (k) => LEGS[k], hinge: (k) => HINGE[k] || 0, lean: 4, lift: 2, toe: TOE, half: HALF });
const legR = H.legC('r', { rot: H.footQ(0, -TOE) });
const contacts = [legR, S.contacts[0]];
const FOOT = { r: [0, L.ANKLE_H, HALF], l: S.FOOT_L.slice() };
// both feet planted, hands on the hips, pelvis centred; legs fitted to the contacts
function stand() {
  let p = clone(S.poseAt('lift')); p.root.pos[2] = 0; p.root.rot = { pitch: 0, roll: 0 };
  p.ik = { leg_r: { target: FOOT.r.slice(), weight: 1 }, leg_l: { target: FOOT.l.slice(), weight: 1 } };
  let a = 80, b = 100; for (let i = 0; i < 40; i++) { const y = (a + b) / 2; p.root.pos[1] = y; if (H.kneeOf(L.fk(p, contacts), 'l') > 5) a = y; else b = y; } p.root.pos[1] = r1((a + b) / 2);
  p = H.fitLeg(p, 'r', legR, FOOT.r, { rot: TOE }); p = H.fitLeg(p, 'l', contacts[1], FOOT.l, { rot: -TOE });
  const ph = H.handsOnHips(p); Object.assign(p.ch, { shoulder_r: ph.ch.shoulder_r, elbow_r: ph.ch.elbow_r, wrist_r: ph.ch.wrist_r, shoulder_l: ph.ch.shoulder_l, elbow_l: ph.ch.elbow_l, wrist_l: ph.ch.wrist_l, sc_r: ph.ch.sc_r, sc_l: ph.ch.sc_l });
  return p;
}
const mid = stand();
const kickR = (k) => { const p = S.poseAt(k); p.ik.leg_r = { target: FOOT.r.slice(), weight: 0 }; return p; };
const relR = clone(mid); relR.ik.leg_r.weight = 0;           // hand-over key (channels fitted to the planted IK)
const relL = clone(mid); relL.ik.leg_l.weight = 0;
const P = { mid, relR, relL };
for (const k of Object.keys(LEGS)) { P[`r_${k}`] = kickR(k); P[`l_${k}`] = CB.mirror(kickR(k)); }
const keyframes = F.keys([['mid', 0], ['mid', 0.5], ['relR', 0.62], ['r_lift', 0.95], ['r_b40', 1.35], ['r_back', 1.75], ['r_backH', 2.05], ['r_b40', 2.3], ['r_lift', 2.45], ['relR', 2.6], ['mid', 2.72],
  ['mid', 3.1], ['relL', 3.22], ['l_lift', 3.55], ['l_b40', 3.95], ['l_back', 4.35], ['l_backH', 4.65], ['l_b40', 4.9], ['l_lift', 5.05], ['relL', 5.2], ['mid', 5.32], ['mid', 5.7]]);
const ex = H.module_(meta, contacts, P, keyframes);
const rep = F.CA.scan(ex, { footR: (W, q) => (q.ik.leg_r.weight < 0.5 ? H.bottomOf(W, 'foot_r') : 9), footL: (W, q) => (q.ik.leg_l.weight < 0.5 ? H.bottomOf(W, 'foot_l') : 9) });
const Wb = L.fk(P.r_back, contacts);
const set = H.setKin(ex);
set('Hip extension', 'setup', 'Legs under the hips'); set('Hip extension', 'peak', `${-P.r_backH.ch.hip_r.flex}° each side (leg ${Math.round(-G.legFwd(Wb))}° behind vertical)`);
set('Knee', 'setup', 'Soft'); set('Knee', 'peak', `${P.r_back.ch.knee_r.flex}° at the top of the kick`);
set('Trunk', 'setup', 'Tall'); set('Trunk', 'peak', `Tips ${Math.round(G.trunkLean(Wb))}° forward at the top of the kick`);
set('Tempo', 'setup', 'Stand 0.5 s'); set('Tempo', 'peak', 'Per side: 0.45 s shift, 0.8 s back, 0.3 s squeeze, 0.55 s down');
F.finish(ex, rep, { extra: [Math.min(rep.footR[0], rep.footL[0]) < -0.3 && `free foot scrapes ${rep.footR[0]} ${rep.footL[0]}`] });
