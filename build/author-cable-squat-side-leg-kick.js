// Cable Squat Side Leg Kick: an ankle strap on the
// right ankle clipped to a low pulley in front of the athlete and off to the left. Feet about hip width, hands clasped in
// front of the chest. Squat down to about thigh-parallel, stand up, shift onto the left leg and kick the long right leg out
// to the side against the cable (hip abduction, toes forward, trunk leaning a little away), pause, and bring the foot back
// down beside the left foot. Authored on the right (one side per set). The planted feet use lunge family leg contacts at
// full weight; the kicking leg is set by its joint channels (contact at weight 0). Built on the squat / side-kick logic
// of author-alternate-heel-touch-side-kick-squat.js (lunge.js makeFamily, b6-12 helpers), gear GA.ankleStrap.
const L = require('./lib');
const { V, r1, clone } = L;
const { makeFamily } = require('./families/lunge');
const H = require('./families/hips');
const X = require('./families/b6-12');
const EQ = require('./families/equip');
const GA = require('./families/gear-attach');
const G = require('./families/gear-g3attach');
const M = require('./families/b7-05');

const ID = 'cable-squat-side-leg-kick';
const meta = M.meta({
  id: ID, name: 'Cable Squat Side Leg Kick', url: '',
  aliases: ['Cable squat to side kick', 'Ankle-strap squat and abduction kick', 'Cable squat with lateral leg raise'], bodyPart: 'Hips (gluteus medius and maximus)', secondary: ['Thighs', 'Core'], equipment: ['Cable machine (low pulley)', 'Ankle strap'],
  difficulty: 'Intermediate', mechanics: 'Compound (squat plus hip abduction)', plane: 'Multiplanar', side: 'right', cam: 'front',
  muscles: { target: ['glute_med_r', 'glute_max_r', 'glute_max_l', 'quads_r', 'quads_l'], synergist: ['adductors_l', 'hamstrings_r', 'hamstrings_l'], stabilizer: ['glute_med_l', 'core', 'obliques_l', 'obliques_r', 'calves_l'], lengthened: ['adductors_r'] },
  notes: { glute_med_r: 'Kicks the leg out against the cable (Boren 2011; Selkowitz 2013).', glute_max_r: 'Drives the squat up; upper fibres help the kick (Contreras 2015; Selkowitz 2013).', glute_max_l: 'Drives the squat up (Contreras 2015).', quads_r: 'Extend the knees out of the squat (clinical opinion).', quads_l: 'Extend the knees out of the squat (clinical opinion).', adductors_l: 'Assist hip extension in the squat (clinical opinion).', hamstrings_r: 'Assist hip extension (clinical opinion).', hamstrings_l: 'Assist hip extension (clinical opinion).', glute_med_l: 'Holds the pelvis level while standing on the left leg (Boren 2011).', core: 'Keeps the trunk steady through the squat and the kick (clinical opinion).', obliques_l: 'Control the lean away from the kick (clinical opinion).', obliques_r: 'Control the lean (clinical opinion).', calves_l: 'Balance on one leg (clinical opinion).', adductors_r: 'Lengthen as the leg goes out (clinical opinion).' },
  breathing: { pattern: 'Inhale on the way down, exhale standing up and through the kick.', cadence: 'About 1.3 s down, 1.1 s up, 0.9 s kick, 0.4 s pause, 0.9 s back' },
  rx: { reps: '8-12 per side', tempo: 'Controlled', progression: 'Add a plate on the stack once 12 smooth reps are easy' },
  phases: [
    { id: 'setup', label: 'Stand, strap on', end: 0.6, cue: 'Strap the right ankle to the low pulley in front and to your left; feet hip width, hands together at the chest.', w: 0.1 },
    { id: 'squat', label: 'Squat down', end: 1.9, breath: 'inhale', cue: 'Breathe in and sit back and down until the thighs are about level.', w: 0.6 },
    { id: 'up', label: 'Stand up', end: 3.0, breath: 'exhale', cue: 'Drive up through the whole foot to standing.', w: 0.5 },
    { id: 'kick', label: 'Side kick', end: 3.9, breath: 'exhale', cue: 'Shift onto the left leg and kick the long right leg out to the side, toes forward.', w: 1 },
    { id: 'hold', label: 'Pause', end: 4.3, cue: 'Pause with the trunk tall; do not lean far over.', w: 1 },
    { id: 'down', label: 'Foot back down', end: 5.2, breath: 'inhale', cue: 'Bring the foot back down beside the left foot under control.', w: 0.2 },
    { id: 'reset', label: 'Reset', end: 5.6, cue: 'Settle on both feet; repeat, then switch legs.', w: 0.1 },
  ],
  mistakes: [['Leaning far over to kick higher', 'Kick only as high as you can with the trunk tall.'], ['Turning the toes up', 'Keep the toes pointing forward so the side of the hip works.'], ['Knees caving in the squat', 'Push the knees out over the toes.'], ['Rushing the foot back down', 'Lower the leg against the cable.']],
  kin: [['Stance', 'Feet about hip width (clinical opinion)', []], ['Knee flexion', 'Squat to about thigh-parallel, 90-110 degrees (clinical opinion; Contreras 2015)', ['contreras2015']], ['Side kick', 'Hip abduction about 30-45 degrees on the long leg (clinical opinion); abduction targets the gluteus medius (Boren 2011)', ['boren2011', 'selkowitz2013']], ['Cable line', 'Low pulley in front and to the left of the strapped ankle (standard setup)', []], ['Tempo', 'Squat, stand, kick, pause, return (clinical opinion)', []]],
  safety: { cautions: ['Check the strap is snug and the clip is closed before each set.'], modify: ['Poor balance: hold the tower with the left hand.', 'Knee discomfort: shallower squat.'], regressions: ['Bodyweight squat and side leg raise.'], progressions: ['Heavier stack.', 'Longer pause in the kick.'] },
  act: { glute_med_r: [0.12, 0.7], glute_max_r: [0.1, 0.5], glute_max_l: [0.1, 0.5], quads_r: [0.1, 0.55], quads_l: [0.1, 0.6], adductors_l: [0.05, 0.25], hamstrings_r: [0.05, 0.25], hamstrings_l: [0.05, 0.25], glute_med_l: [0.15, 0.48], core: [0.12, 0.3], obliques_l: [0.08, 0.3], obliques_r: [0.08, 0.2], calves_l: [0.15, 0.3] },
  props: [{ id: 'mat', kind: 'mat', center: [0, 0, 0], size: [120, 0.6, 90] }],
  guides: [{ id: 'footPath', kind: 'path', joint: 'ankle_r', from: 3.0, to: 3.9, label: 'Leg kicks out to the side' }],
  checks: { plantedContacts: ['leg_r', 'leg_l'] },
});

const HALF = 12, TOE = 8;
const F = makeFamily({ toe: TOE, half: HALF });
const KNEE_S = 95, PITCH_S = -34, ABD = 38, ROLL = 7;
const flat = (s, o = {}) => Object.assign({ c: 'flat', x: 0, z: s === 'r' ? HALF : -HALF }, o);
const clasp = (p) => X.claspArms(p);
function squatKey(u) {
  const spec = F.rootY({ root: [r1(-12 * u), 80, 0], pitch: r1(PITCH_S * u), spine: { l5: r1(-3 * u), t12: r1(2 * u), t6: r1(3 * u) }, feet: { r: flat('r'), l: flat('l') } }, 5 + (KNEE_S - 5) * u, 'r');
  const arms = (p0) => { const p = clasp(p0); const lean = -PITCH_S * u; p.ch.neck_c7 = { rot: 0, flex: r1(-lean * 0.2) }; p.ch.head_c1 = { rot: 0, flex: r1(-lean * 0.22) }; return p; };
  return F.pose(Object.assign(spec, { arms }));
}
function onLeft(kick, rollDeg, shiftZ) {
  const spec = F.rootY({ root: [0, 88, r1(-shiftZ)], pitch: 0, rot: { roll: r1(rollDeg) }, spine: { l5: 0, t12: 0, t6: 0 }, feet: { l: flat('l'), r: flat('r', { lift: 4, w: 0 }) } }, 9, 'l');
  const p = F.pose(Object.assign(spec, { arms: clasp }));
  if (kick > 0) { p.ch.hip_r = { flex: r1(5 * kick), abd: r1(ABD * kick), rot: r1(-4 * kick) }; p.ch.knee_r = { flex: r1(12 - 8 * kick) }; p.ch.ankle_r = { dorsi: r1(4 + 4 * kick) }; }
  return p;
}
const rollSign = (() => { const a = F.fk(onLeft(0, ROLL, 0)).head_c1.p[2], b = F.fk(onLeft(0, -ROLL, 0)).head_c1.p[2]; return a < b ? 1 : -1; })();
const stand = F.pose(Object.assign(F.stand({ r: flat('r'), l: flat('l') }, { knee: 6 }), { arms: clasp }));
const poses = {
  stand, d1: squatKey(0.35), d2: squatKey(0.7), bottom: squatKey(1), bottomS: squatKey(1.015),
  shift: onLeft(0, rollSign * ROLL * 0.3, 4), k50: onLeft(0.5, rollSign * ROLL * 0.6, 5), kick: onLeft(1, rollSign * ROLL, 6), kickS: onLeft(1.04, rollSign * ROLL * 1.05, 6),
};
for (const p of Object.values(poses)) p.root.rot = { pitch: p.root.rot.pitch ?? 0, roll: p.root.rot.roll ?? 0 };
const ph = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, p])), D = meta.timeline.duration;
const [a1, a2] = X.easeTimes([0.35, 0.7], ph.squat.start, ph.squat.end - 0.15), [b1, b2] = X.easeTimes([0.3, 0.65], ph.up.start, ph.up.end - 0.1);
const kick = ph.kick, ho = ph.hold, dn = ph.down;
const keyframes = [{ t: 0, pose: 'stand' }, { t: ph.setup.end, pose: 'stand' }, { t: a1, pose: 'd1' }, { t: a2, pose: 'd2' }, { t: +(ph.squat.end - 0.15).toFixed(3), pose: 'bottom' }, { t: +(ph.squat.end - 0.05).toFixed(3), pose: 'bottomS' }, { t: ph.squat.end, pose: 'bottom' },
  { t: b1, pose: 'd2' }, { t: b2, pose: 'd1' }, { t: +(ph.up.end - 0.04).toFixed(3), pose: 'stand' }, { t: +(kick.start + 0.04).toFixed(3), pose: 'stand' }, { t: +(kick.start + 0.2).toFixed(3), pose: 'shift' }, { t: +(kick.start + 0.48).toFixed(3), pose: 'k50' },
  { t: kick.end, pose: 'kick' }, { t: +((ho.start + ho.end) / 2).toFixed(3), pose: 'kickS' }, { t: ho.end, pose: 'kick' }, { t: +(dn.start + 0.35).toFixed(3), pose: 'k50' }, { t: +(dn.start + 0.62).toFixed(3), pose: 'shift' }, { t: +(dn.end - 0.04).toFixed(3), pose: 'stand' }, { t: D, pose: 'stand' }];
const ex = H.module_(meta, F.contacts, poses, keyframes);
const Ws = F.fk(stand), Wb = F.fk(poses.bottom), Wk = F.fk(poses.kick);
const PULLEY = [r1(Ws.ankle_r.p[0] + 55), 16, r1(Ws.ankle_r.p[2] - 85)];
const strap = GA.ankleStrap(PULLEY, { side: 'r', ring: [0.5, 0, -1], id: 'strap', schemaAttachment: 'ankle_strap' });
ex.props = ex.props.concat([EQ.cableTower(PULLEY, { offset: [0, -12], id: 'tower' }), strap]);
const CP = G.strapProbe(strap); let kickFoot = 1e9;
const rep = X.scan(ex, { planted: ['leg_r', 'leg_l'], probe: (W, pz) => { CP.probe(W); if ((pz.ik.leg_r.weight ?? 1) < 0.5 && (pz.ik.ball_r?.weight ?? 0) < 0.5) kickFoot = Math.min(kickFoot, H.bottomOf(W, 'foot_r')); } });
const set = H.setKin(ex), d = M.deg;
const abdOf = (W) => V.angle(V.sub(W.ankle_r.p, W.hip_r.p), [0, -1, 0]);
set('Stance', 'setup', `Ankles ${2 * HALF} cm apart, toes out ${TOE}°`); set('Stance', 'peak', 'Back to the same spot after the kick');
set('Knee flexion', 'setup', d(F.kneeOf(Ws, 'r'))); set('Knee flexion', 'peak', `${d(F.kneeOf(Wb, 'r'))} R / ${d(F.kneeOf(Wb, 'l'))} L at the bottom; trunk ${d(F.trunkLean(Wb))} forward`);
set('Side kick', 'setup', 'Both feet down'); set('Side kick', 'peak', `Right leg ${d(abdOf(Wk))} out from vertical (hip abduction ${d(poses.kick.ch.hip_r.abd)}), foot ${r1(Wk.ankle_r.p[1])} cm up`);
set('Cable line', 'setup', `Pulley ${PULLEY[1]} cm high, in front and to the left; cable ${Math.round(CP.cable[0])} cm`); set('Cable line', 'peak', `Cable ${Math.round(CP.cable[1])} cm; clears the body by ${CP.line.d.toFixed(1)} cm or more`);
set('Tempo', 'setup', `Stand ${ph.setup.end} s`); set('Tempo', 'peak', '1.3 s down, 1.1 s up, 0.9 s kick, 0.4 s pause, 0.9 s back');
const pk = Math.max(F.kneeOf(Wb, 'r'), F.kneeOf(Wb, 'l'));
ex.checks.measure = { name: 'kneeFlexion', min: Math.floor(pk - 8), max: Math.ceil(pk + 6) };
console.log(`${ID}: wrote ${L.write(ex)}\n  knee ${r1(pk)} kick abd ${r1(abdOf(Wk))} kickFoot ${r1(kickFoot)} line ${JSON.stringify(CP.line)} cable ${G.fmt(CP.cable)}\n  ${JSON.stringify(rep)}`);
X.gate(ID, rep, poses, { extra: [kickFoot < 0.5 && `kicking foot scuffs ${r1(kickFoot)}`, CP.line.d < 0.5 && 'cable through the body'] });
