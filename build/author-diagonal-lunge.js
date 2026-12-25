// Diagonal Lunge: stand tall,
// hands on hips; step forward and out at about 40 degrees with the right foot (toes turned with the step), land heel first
// as the left heel rolls up onto the ball of the foot; lower until the front knee is about 90 degrees and the back knee
// hovers; push off to step back. Built from author-forward-lunge.js (lunge family) with the right foot's path, its yaw
// and a little pelvis turn added for the diagonal. Authored right leg stepping (the player mirrors).
const L = require('./lib');
const { r1, clone } = L;
const { makeFamily, BALL_SHIFT } = require('./families/lunge');
const { derive } = require('./families/b8-60');
const meta = derive('forward-lunge', {
  id: 'diagonal-lunge', name: 'Diagonal Lunge', url: '',
  aliases: ['45-degree lunge', 'Forward diagonal lunge', 'Angled lunge', 'Oblique-angle lunge'],
  bodyPart: 'Thighs (quadriceps, glutes)', plane: 'Multiplanar', laterality: 'Unilateral', authoredSide: 'right',
  cues: [['setup', 'Stand tall, feet hip-width, hands on the hips.'], ['step', 'Step forward and out at about 45 degrees with the right foot, toes turned with the step.'], ['lower', 'Lower until the front knee is about 90 degrees, knee over the toes, back knee just above the floor.'], ['rise', 'Push off the front foot and step back to the start.'], ['reset', 'Stand tall and repeat; then switch sides.']],
  mistakes: [['Front knee caving inward', 'Track the knee over the second toe in the step direction.'], ['Stepping too narrow, like a forward lunge', 'Aim the foot clearly out to the diagonal.'], ['Trunk leaning or twisting hard', 'Keep the chest tall and the hips turning only a little with the step.'], ['Back knee slamming down', 'Lower with control; hover just above the floor.']],
  kin: [['Step length (ankle centres)', 'A long step forward and out at about 45 degrees (clinical opinion)'], ['Front knee flexion', 'About 90 degrees at the bottom (clinical opinion)'], ['Back knee', 'Hovers just above the floor (clinical opinion)'], ['Trunk inclination', 'Nearly upright, a slight forward lean (clinical opinion)'], ['Tempo', 'Controlled step, 1 s down, pause, drive back (clinical opinion)']],
}, (m) => { m.exercise.muscles.synergist = [...new Set([...(m.exercise.muscles.synergist || []), 'adductors_r', 'glute_med_r'])]; Object.assign(m.exercise.muscleNotes, { adductors_r: 'Work with the glutes as the front leg loads out to the side (clinical opinion).', glute_med_r: 'Keeps the front knee tracking over the toes on the angled step (clinical opinion).' }); });

const F = makeFamily({ toe: 6, half: 9 });
// diagonal step: the right foot travels forward and out; its toes turn with the step and the pelvis turns a little
const DZ = 0.7, YAW = -10, TURN = -16; // z per cm of x, pelvis yaw at the front, right foot yaw at the front (deg)
{ const c = F.contacts.filter((cc) => /_r$/.test(cc.id)); const { Q } = L; const fq = (pitch) => Q.mul(L.footRot(TURN - 6), Q.axis([0, 0, 1], -pitch)); c[0].handRot = Array.from(fq(0)).map((v) => +v.toFixed(6)); c[1].handRot = Array.from(fq(require('./families/lunge').BALL_PITCH)).map((v) => +v.toFixed(6)); }
const STEP = 64, BACK = r1(BALL_SHIFT); // right ankle lands 80 cm ahead; the left rolls onto its ball (ankle moves 7.8 cm forward)
const S = F.split('r', STEP, BACK, { backKneeY: 14, z: r1(STEP * DZ * 0.45) }); // back knee 14 cm up: the rig v2 legs (thigh 40.6, shank 42.9) would bend it past 105 at 13
const diag = (s) => { const s2 = clone(s); const fr = s2.feet && s2.feet.r; if (fr && fr.x != null && fr.c !== 'roll') { const u = Math.max(0, Math.min(1, fr.x / STEP)); fr.z = r1(F.half + DZ * fr.x * (fr.x > 0 ? 1 : 0)); s2.rot = Object.assign({}, s2.rot, { yaw: r1(YAW * u) }); s2.root = [s2.root[0], s2.root[1], r1(Math.max(s2.root[2], DZ * fr.x * 0.45 * (fr.w === 0 ? 0.5 : 1)))]; } return s2; };
const P = (s) => F.pose(Object.assign(diag(s), { arms: F.handsOnHips }));
const stand = F.stand({ r: { c: 'flat', x: 0 }, l: { c: 'flat', x: 0 } }, { knee: 4 });
// single-leg stance on the left (flat) while the right swings
const onLeft = (rf, x, knee, pitch = -4, z = -1.5) => F.rootY({ root: [x, 85, z], pitch, spine: { l5: -1, t12: 0, t6: 0 }, feet: { l: { c: 'flat', x: 0 }, r: rf } }, knee, 'l');
// Root and pitch part-way between two specs (for the heel-roll keys)
const mixRoot = (a, b, f, feet) => ({ root: a.root.map((v, i) => r1(v + (b.root[i] - v) * f)), pitch: r1(a.pitch + (b.pitch - a.pitch) * f), spine: a.spine, feet });
const withFeet = (s, feet, dx = 0) => Object.assign(clone(s), { root: [r1(s.root[0] + dx), s.root[1], s.root[2]], feet });
const SP = {
  reach: onLeft({ c: 'flat', x: 40, lift: 5, w: 0 }, 12, 14, -6),
  heel: withFeet(S.top, { r: { c: 'flat', x: STEP, lift: 0.6, w: 0 }, l: { c: 'ball', x: BACK } }, -3),
  unload: withFeet(S.top, { r: { c: 'flat', x: STEP - 2, lift: 2, w: 0 }, l: { c: 'ball', x: BACK } }, -6),
  rollDown: onLeft({ c: 'flat', x: 48, lift: 5, w: 0 }, 22, 22, -8),
};
const roll = (a, b, f, pitch, rx, rlift) => P(mixRoot(a, b, f, { l: { c: 'roll', pitch, ballX: F.BALL_X }, r: { c: 'flat', x: rx, lift: rlift, w: 0 } }));
const poses = {
  stand: P(stand),
  lift: P(onLeft({ c: 'flat', x: 10, lift: 6, w: 0 }, 2, 8)),
  reach: P(SP.reach),
  up16: roll(SP.reach, SP.heel, 0.25, 16, 46, 3.8), up32: roll(SP.reach, SP.heel, 0.5, 32, 51, 2.7), up48: roll(SP.reach, SP.heel, 0.75, 48, 57, 1.6),
  heel: P(SP.heel),
  top: P(S.top), d33: P(S.at(0.33)), d66: P(S.at(0.66)), bottom: P(S.bottom), settle: P(S.at(0.99)), r50: P(S.at(0.5)),
  unload: P(SP.unload),
  dn48: roll(SP.unload, SP.rollDown, 0.25, 48, 58, 2.8), dn32: roll(SP.unload, SP.rollDown, 0.5, 32, 55, 3.5), dn16: roll(SP.unload, SP.rollDown, 0.75, 16, 51, 4.3),
  rollDown: P(SP.rollDown), // back heel down before the weight passes back over it
  swingBack: P(onLeft({ c: 'flat', x: 28, lift: 7, w: 0 }, 5, 12, -6)),
  preLand: P(onLeft({ c: 'flat', x: 0, lift: 0.8, w: 0 }, 1, 6)),
  land: P(stand),
};
const keyframes = [{ t: 0, pose: 'stand' }, { t: 0.8, pose: 'stand' }, { t: 1.0, pose: 'lift' }, { t: 1.2, pose: 'reach' }, { t: 1.265, pose: 'up16' }, { t: 1.33, pose: 'up32' }, { t: 1.395, pose: 'up48' }, { t: 1.46, pose: 'heel' }, { t: 1.6, pose: 'top' },
  { t: 1.95, pose: 'd33' }, { t: 2.3, pose: 'd66' }, { t: 2.6, pose: 'bottom' }, { t: 2.75, pose: 'settle' }, { t: 2.9, pose: 'bottom' }, { t: 3.3, pose: 'r50' }, { t: 3.65, pose: 'top' },
  { t: 3.8, pose: 'unload' }, { t: 3.85, pose: 'dn48' }, { t: 3.9, pose: 'dn32' }, { t: 3.95, pose: 'dn16' }, { t: 4.0, pose: 'rollDown' }, { t: 4.15, pose: 'swingBack' }, { t: 4.35, pose: 'preLand' }, { t: 4.5, pose: 'land' }, { t: 6.0, pose: 'stand' }];
const ex = { schemaVersion: '1.0.0', rig: { ref: L.rigDef.rigId }, exercise: clone(meta.exercise), camera: meta.camera, props: meta.props, contacts: F.contacts,
  timeline: meta.timeline, poses, keyframes, activation: meta.activation, guides: meta.guides, checks: meta.checks };
const rep = F.report(ex);
ex.checks = Object.assign({}, ex.checks, { measure: { name: 'kneeFlexion', min: Math.max(rep.kneeR[1], rep.kneeL[1]) - 8, max: Math.max(rep.kneeR[1], rep.kneeL[1]) + 6 } });
const Wb = F.fk(poses.bottom), Ws = F.fk(poses.stand);
const kin = ex.exercise.kinematics, set = (p, f, v) => { const k = kin.find((x) => x.measure.startsWith(p)); if (k) k[f] = v; };
set('Step length', 'setup', 'Feet together (hip width)'); set('Step length', 'peak', `${STEP} cm forward and ${r1(STEP * DZ)} cm out (about ${Math.round(Math.atan2(STEP * DZ, STEP) / L.R.DEG)}° from straight ahead); ${r1(Math.hypot(STEP - BACK, STEP * DZ + 2 * F.half))} cm between ankle centres`);
set('Front knee', 'setup', `≈${Math.round(F.kneeOf(Ws, 'r'))}° standing`); set('Front knee', 'peak', `≈${Math.round(F.kneeOf(Wb, 'r'))}°`);
set('Back knee', 'setup', '–'); set('Back knee', 'peak', `≈${Math.round(F.kneeOf(Wb, 'l'))}°, ${r1(Wb.knee_l.p[1])} cm above the floor (knee joint centre)`);
set('Trunk inclination', 'setup', `≈${Math.round(F.trunkLean(Ws))}°`); set('Trunk inclination', 'peak', `≈${Math.round(F.trunkLean(Wb))}°`);
set('Tempo', 'setup', 'Stand 0.8 s'); set('Tempo', 'peak', 'Step 0.8 s, 1.0 s down, 0.3 s pause, 0.75 s up, step back 0.85 s');

console.log(`Diagonal Lunge: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)}`);
if (rep.slide > 0.05) { console.error('FAIL: planted foot slides'); process.exitCode = 1; }
