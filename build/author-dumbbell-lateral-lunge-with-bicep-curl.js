// Dumbbell Lateral Lunge with Bicep Curl:
// a dumbbell in each hand hanging at the sides. Take a wide step out to the right and sit the hips back over the
// right foot (right knee about 85 degrees, left leg straight, both heels down, trunk hinged forward with a flat back, arms
// hanging straight down on either side of the right knee); push back to the middle and step the feet together, then curl
// both dumbbells (palms turning forward, elbows by the sides), squeeze and lower. Lunge bodies as
// author-dumbbell-lateral-lunge-with-cross-body-row.js (lunge family side step); hanging arms from b3-legs armsHang; curl
// states as author-dumbbell-biceps-curl.js (b3-curls setArm). Authored stepping right (the player mirrors).
const L = require('./lib');
const { V, r1, clone } = L;
const { makeFamily } = require('./families/lunge');
const B3 = require('./families/b3-legs');
const C = require('./families/b3-curls');
const H = require('./families/hips');
const Y = require('./families/b7-19');
const B = require('./families/b8-45');
const E = (k, d) => +(process.env[k] ?? d);
const ID = 'dumbbell-lateral-lunge-with-bicep-curl';
const meta = Y.meta({
  id: ID, name: 'Dumbbell Lateral Lunge with Bicep Curl', aliases: ['Side lunge to curl', 'Dumbbell lateral lunge and curl', 'Lateral lunge biceps curl combo'],
  ref: ['', '', 'Dumbbell Lateral Lunge with Bicep Curl', false],
  bodyPart: 'Thighs', secondary: ['Hips (glutes, adductors)', 'Upper arms (biceps)'], equipment: ['Dumbbell'], difficulty: 'Intermediate', mechanics: 'Compound (hip and knee) plus isolation (elbow)', plane: 'Multiplanar',
  muscles: { target: ['quads_r', 'glute_max_r', 'adductors*', 'biceps*'], synergist: ['hamstrings_r', 'glute_med_r', 'forearm_extensors*'], stabilizer: ['core', 'spinal_extensors*', 'calves*', 'forearm_flexors*', 'ant_deltoid*'], lengthened: ['adductors_l'] },
  notes: { quads_r: 'Lower and lift the body over the stepping leg.', glute_max_r: 'Sit the hips back and drive out of the lunge.', adductors: 'The straight leg\'s inner thigh is stretched; both help bring the leg back in.', biceps: 'Curl the dumbbells once standing.', core: 'Keep the back flat in the hinge.' },
  breathing: ['Breathe in as you step out and sit down, out as you push back; out on the curl, in on the lowering.', 'About 1.8 s out and down, 1.4 s back, 1 s curl up, 1.4 s down'],
  rx: ['2-3', '8-10 per side', 'Controlled', '2-3 times a week', 'Deeper lunge, heavier dumbbells'],
  phases: [
    ['setup', 'Stand tall', 0, 0.8, 'natural', 0.1, 'Stand tall, feet together, a dumbbell in each hand at your sides.'],
    ['lunge', 'Step out and sit back', 0.8, 2.6, 'inhale', 0.85, 'Step wide to the right and sit the hips back over the right foot; left leg straight, heels down, back flat.'],
    ['return', 'Push back', 2.6, 4.4, 'exhale', 0.5, 'Push through the right foot back to the middle and step the feet together.'],
    ['curl', 'Curl', 4.4, 5.9, 'exhale', 0.8, 'Turn the palms forward and curl both dumbbells up, elbows by your sides; squeeze.'],
    ['lower', 'Lower', 5.9, 7.3, 'inhale', 0.3, 'Lower the dumbbells slowly to straight arms.'],
    ['reset', 'Reset', 7.3, 7.8, 'natural', 0.1, 'Stand tall; repeat on the same side, then switch.'],
  ],
  mistakes: [['Knee caving in over the stepping foot', 'Keep the knee over the toes.'], ['Rounding the back in the hinge', 'Chest up, hinge from the hips.'], ['Heel of the stepping foot lifting', 'Sit back so the whole foot stays down.'], ['Swinging the curl', 'Stand still and keep the elbows by the sides.']],
  kin: [['Step width', 'About one leg length between the feet (clinical opinion)', []], ['Stepping knee', 'About 80-90 degrees at the bottom (clinical opinion)', []], ['Trunk inclination', 'About 30-45 degrees forward, flat back (clinical opinion)', []], ['Elbow flexion', 'Full curl, about 120-135 degrees (clinical opinion)', []], ['Tempo', 'Controlled (clinical opinion)', []]],
  sources: [],
  safety: { cautions: ['Knee or groin pain: shorter step and shallower lunge (clinical opinion).', 'Stop if sharp pain, numbness or tingling occurs.', 'Muscle glow colours and activation curves are illustrative, not measured EMG.'], modify: ['Bodyweight lateral lunge'], regressions: ['Lateral lunge without the curl'], progressions: ['Heavier dumbbells', 'Pause at the bottom'] },
  camera: 'front', planted: ['leg_r', 'leg_l'], measure: 'kneeFlexion',
});
const F = makeFamily({ toe: 12, half: 9 });
const OUT = 70;
const flat = (x, z, extra = {}) => Object.assign({ c: 'flat', x, z }, extra);
const together = { r: flat(0, 9), l: flat(0, -9) }, wide = { r: flat(0, OUT), l: flat(0, -9) };
const stand = F.stand(together, { knee: 4 });
const onLeft = (rf, z, knee, pitch = -3) => F.rootY({ root: [0, 85, z], pitch, spine: { l5: 0, t12: 0, t6: 0 }, feet: { l: flat(0, -9), r: rf } }, knee, 'l');
const wideTop = F.rootY({ root: [-2, 85, r1((OUT - 9) / 2)], pitch: -4, spine: { l5: 0, t12: 0, t6: 0 }, feet: wide }, 11, 'r');
const BOTTOM_X = -30, PITCH_B = E('PB', -38);
const depth = (f) => {
  const x = r1(wideTop.root[0] + (BOTTOM_X - wideTop.root[0]) * f), pitch = r1(-4 + (PITCH_B + 4) * f), spine = { l5: r1(-2 * f), t12: 0, t6: r1(2 * f) };
  const at = (z) => F.rootY({ root: [x, 84, z], pitch, spine, feet: wide }, 10, 'l');
  let lo = wideTop.root[2], hi = OUT, best = null;
  for (let i = 0; i < 40; i++) { const z = (lo + hi) / 2, sp = at(z); best = sp; if (F.kneeOf(F.fk(F.build(sp)), 'r') < 8 + 77 * f) lo = z; else hi = z; }
  best.root[2] = r1(best.root[2]); return best;
};
const BODIES = [
  ['stand', stand], ['lift', onLeft(flat(0, 22, { lift: 6, w: 0 }), -1.5, 8)], ['swingOut', onLeft(flat(0, 50, { lift: 6, w: 0 }), 4, 10)],
  ['preLand', Object.assign(clone(wideTop), { root: [wideTop.root[0], wideTop.root[1], r1(wideTop.root[2] * 0.6)], feet: { l: flat(0, -9), r: flat(0, OUT, { lift: 0.8, w: 0 }) } })],
  ['wide', wideTop], ['d15', depth(0.15)], ['d33', depth(0.33)], ['d66', depth(0.66)], ['bottom', depth(1)], ['r50', depth(0.5)], ['r20', depth(0.2)],
  ['unload', Object.assign(clone(wideTop), { root: [wideTop.root[0], wideTop.root[1], r1(wideTop.root[2] * 0.5)], feet: { l: flat(0, -9), r: flat(0, OUT - 3, { lift: 2, w: 0 }) } })],
  ['swingIn', onLeft(flat(0, 34, { lift: 6, w: 0 }), 1, 10)], ['preLand2', onLeft(flat(0, 9, { lift: 0.8, w: 0 }), -1, 6)],
];
const hang = (p) => { const q = B3.armsHang(p, { out: E('OUT', 14), fwd: E('FWD', 20) }); delete q.__armCost; return q; };
const poses = {};
for (const [name, spec] of BODIES) poses[name] = hang(F.pose(spec));
// curl at the stand: palms turn forward, curl, lower (b3-curls setArm states on the standing body)
const BOT = { plane: E('BP', 15), elev: E('BE', 18), flex: 8, pron: 6 }, TOP = { plane: 85, elev: 16, flex: 132, pron: 0 };
const curl = (f) => { const p = clone(poses.stand), m = C.mixArm(BOT, TOP, f); m.flex = BOT.flex + (TOP.flex - BOT.flex) * f; for (const s of ['r', 'l']) C.setArm(p, s, { plane: m.plane, elev: m.elev, axial: -m.plane, flex: m.flex, pron: m.pron }); return p; };
Object.assign(poses, { c0: curl(0), c50: curl(0.5), ctop: curl(1), c66: curl(0.66), c33: curl(0.33) });
poses.csq = clone(poses.ctop); for (const s of ['r', 'l']) poses.csq.ch[`elbow_${s}`].flex = r1(poses.csq.ch[`elbow_${s}`].flex + 2);
const keyframes = [{ t: 0, pose: 'stand' }, { t: 0.8, pose: 'stand' }, { t: 0.95, pose: 'lift' }, { t: 1.12, pose: 'swingOut' }, { t: 1.28, pose: 'preLand' }, { t: 1.4, pose: 'wide' },
  { t: 1.62, pose: 'd15' }, { t: 1.85, pose: 'd33' }, { t: 2.2, pose: 'd66' }, { t: 2.6, pose: 'bottom' }, { t: 2.8, pose: 'bottom' }, { t: 3.2, pose: 'r50' }, { t: 3.45, pose: 'r20' }, { t: 3.65, pose: 'wide' },
  { t: 3.8, pose: 'unload' }, { t: 3.98, pose: 'swingIn' }, { t: 4.15, pose: 'preLand2' }, { t: 4.3, pose: 'stand' }, { t: 4.4, pose: 'stand' }, { t: 4.7, pose: 'c0' }, { t: 5.2, pose: 'c50' }, { t: 5.6, pose: 'ctop' }, { t: 5.9, pose: 'csq' },
  { t: 6.35, pose: 'c66' }, { t: 6.8, pose: 'c33' }, { t: 7.3, pose: 'c0' }, { t: 7.6, pose: 'stand' }, { t: 7.8, pose: 'stand' }];
const ex = H.module_(meta, F.contacts, poses, keyframes);
ex.props = [B3.heldProp('r'), B3.heldProp('l')];
const fr = F.report(ex), cl = C.loopCheck(ex, {});
const Wb = F.fk(poses.bottom), Ws = F.fk(poses.stand), Wt = F.fk(poses.csq), set = H.setKin(ex);
set('Step width', 'setup', '18 cm (hip width)'); set('Step width', 'peak', `${OUT + 9} cm between ankle centres`);
set('Stepping knee', 'setup', `≈${Math.round(F.kneeOf(Ws, 'r'))}°`); set('Stepping knee', 'peak', `≈${Math.round(F.kneeOf(Wb, 'r'))}°; left knee ≈${Math.round(F.kneeOf(Wb, 'l'))}° (straight)`);
set('Trunk inclination', 'setup', `≈${Math.round(F.trunkLean(Ws))}°`); set('Trunk inclination', 'peak', `≈${Math.round(F.trunkLean(Wb))}° forward at the bottom, flat back`);
set('Elbow flexion', 'setup', `≈${Math.round(C.elbowFlex(Ws, 'r'))}° (arms hanging)`); set('Elbow flexion', 'peak', `≈${Math.round(C.elbowFlex(Wt, 'r'))}° at the top of the curl`);
set('Tempo', 'setup', 'Stand 0.8 s'); set('Tempo', 'peak', 'Step out 0.6 s, 1.2 s down, 0.2 s pause, 1.5 s back, curl 1.2 s up, 0.3 s squeeze, 1.4 s down');
B.finish(ex, { pad: 5, extra: { fr: { slide: fr.slide, kneeR: fr.kneeR, kneeL: fr.kneeL }, cl: { body: cl.body, dbFloor: cl.dbFloor } }, fails: [fr.slide > 0.05 ? 'slide' : null, cl.body.d < -0.3 ? 'dumbbell into the body' : null, cl.dbFloor < 0 ? 'dumbbell floor' : null].filter(Boolean) });
