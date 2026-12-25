// Dumbbell Change Plyo Side Lunge: wide stance (ankles 80 cm apart, toes a
// little out), one dumbbell held upright at the chest (goblet hold). Sink into a side lunge over the right foot (right knee
// about 85 degrees, left leg straight, hips back), then jump: both feet leave the floor, the hips travel across, and land
// softly straight into a side lunge over the left foot; jump back to the right, then stand up. "Change" = the switch in
// the air. Bilateral loop. Side lunge depth from author-side-lunge.js (lunge family), airborne keys with both foot
// contacts released as in author-dumbbell-plyo-squat.js; the left lunge is the mirror of the right (b4-squats2 mirrorPose).
const L = require('./lib');
const { r1, clone } = L;
const { makeFamily } = require('./families/lunge');
const B = require('./families/b3-legs');
const K = require('./families/b4-squats2');
const H = require('./families/b7-15');

const m = H.meta({
  id: 'dumbbell-change-plyo-side-lunge', name: 'Dumbbell Change Plyo Side Lunge', url: '',
  aliases: ['Jumping lateral lunge switch', 'Plyometric side lunge with dumbbell', 'Goblet lateral lunge jump'],
  bodyPart: 'Thighs (quadriceps, adductors)', secondary: ['Hips (glutes)', 'Calves', 'Core'], equipment: ['Dumbbell (one)'], difficulty: 'Advanced',
  mechanics: 'Compound (plyometric frontal-plane lunge)', plane: 'Frontal', laterality: 'Alternating', side: 'bilateral',
  muscles: { target: ['quads*', 'glute_max*', 'adductors*'], synergist: ['glute_med*', 'hamstrings*', 'calves*'], stabilizer: ['core', 'obliques*', 'spinal_extensors*', 'ant_deltoid*', 'biceps*'], lengthened: ['adductors*'] },
  notes: { quads: 'Bent-leg knee extensor; absorbs each landing and drives the jump (clinical opinion; Escamilla 2008 on side lunges).', adductors: 'Lengthen on the straight leg and help push off (clinical opinion).',
    glute_max: 'Hip extensor of the lunging leg (clinical opinion).', calves: 'Push off into each jump (clinical opinion).' },
  breathing: ['Breathe in as you sink, out as you jump; keep the brace through the landing.', 'About 1 s down, a quick jump, a soft 0.4 s landing'],
  rx: ['3', '6-10 switches', 'Explosive', '1-2 times a week', 'Master the side lunge first; light dumbbell; stop when the landings get noisy.'],
  phases: [['setup', 'Wide stance, dumbbell at the chest', 0, 0.5, 'natural', 0.2, 'Feet wide, toes slightly out, one dumbbell upright at the chest.'],
    ['lungeR', 'Side lunge right', 0.5, 1.5, 'inhale', 0.7, 'Sit the hips back and over the right foot; left leg straight, heels down.'],
    ['jump1', 'Jump and switch', 1.5, 2.3, 'exhale', 1, 'Drive up through the right foot, jump, switch in the air and land softly into a left side lunge.'],
    ['holdL', 'Absorb on the left', 2.3, 2.7, 'hold', 0.75, 'Land with the left knee over the toes and the right leg straight.'],
    ['jump2', 'Jump and switch back', 2.7, 3.5, 'exhale', 1, 'Jump again and land into a right side lunge.'],
    ['holdR', 'Absorb on the right', 3.5, 3.9, 'hold', 0.75, 'Soft knee, hips back.'],
    ['stand', 'Stand', 3.9, 4.8, 'exhale', 0.5, 'Push back to the middle and stand tall.'],
    ['reset', 'Reset', 4.8, 5.3, 'natural', 0.2, 'Reset the stance and breathe.']],
  mistakes: [['Landing stiff-legged', 'Land on the whole foot and bend the hip and knee to absorb.'], ['Knee caving in on landing', 'Keep the bent knee over the toes.'],
    ['Feet changing width', 'Land with the feet where they took off.'], ['Chest collapsing', 'Hold the dumbbell high and the chest up.']],
  kin: [['Stance width', 'About one leg length between the feet (common coaching)', []], ['Knee flexion', 'About 80-90 degrees on the lunging leg (Escamilla 2008 side lunge)', ['escamilla2008']],
    ['Flight', 'A short hop with the feet just clearing the floor (clinical opinion)', []], ['Tempo', 'Controlled lunge, quick jump, soft landing (clinical opinion)', []]],
  sources: ['escamilla2008'],
  safety: { cautions: ['Plyometric: skip with knee, hip or ankle pain; use a non-slip floor.'], regressions: ['Alternating side lunge (no jump).', 'Side lunge with a goblet hold.'], progressions: ['Heavier dumbbell.', 'More switches per set.'] },
  camera: 'front', cameraOver: { front: { yaw: 90, pitch: 10, label: 'Front' }, threeQuarter: { yaw: 50, pitch: 14, label: '3/4' } },
  guides: [{ id: 'pelvisPath', kind: 'path', joint: 'pelvis', from: 1.5, to: 2.3, label: 'Hips travel across in the air' }],
  planted: ['leg_r', 'leg_l'], still: [], measure: 'kneeFlexion',
});

const F = makeFamily({ toe: 12, half: 9 });
const W2 = 40; // ankles at z = +-40
const flat = (z, extra = {}) => Object.assign({ c: 'flat', x: 0, z }, extra);
const wide = { r: flat(W2), l: flat(-W2) };
let REF = null; // goblet arms solved once on the standing pose, kept in the trunk frame
const OFF = B.GOBLET_OFFSET;
const arms = (p) => { if (!REF) { REF = B.gobletArms(p, { at: [25, 4, 5.4], elbow: [14, -16, 17], tilt: 0.45 }); delete REF.__armCost; } return H.withArms(p, { r: REF, l: REF }); };
const P = (s) => F.pose(Object.assign(clone(s), { arms }));
const wideTop = F.rootY({ root: [-2, 85, 0], pitch: -4, spine: { l5: 0, t12: 0, t6: 0 }, feet: wide }, 10, 'r');
const BOTTOM_X = -26;
const depth = (f, feet = wide, kneeL = 8) => {
  const x = r1(wideTop.root[0] + (BOTTOM_X - wideTop.root[0]) * f), pitch = r1(-4 - 28 * f), spine = { l5: r1(-2 * f), t12: 0, t6: r1(2 * f) };
  const at = (z) => F.rootY({ root: [x, 84, z], pitch, spine, feet }, kneeL, 'l');
  let lo = 0, hi = W2, best = null;
  for (let i = 0; i < 40; i++) { const z = (lo + hi) / 2, sp = at(z); best = sp; if (F.kneeOf(F.fk(F.build(sp)), 'r') < 10 + 75 * f) lo = z; else hi = z; }
  best.root[2] = r1(best.root[2]); return best;
};
const air = (lift, pitch) => ({ r: flat(W2, { lift, w: 0, pitch }), l: flat(-W2, { lift, w: 0, pitch }) });
// airborne: a planted key (same legs) raised by the foot lift, both foot contacts released
const airKey = (from, z, lift, pitch) => Object.assign(clone(from), { root: [from.root[0], r1(from.root[1] + lift), z], feet: air(lift, pitch) });
const S = {
  wide: wideTop, d33: depth(0.33), d66: depth(0.66), bottom: depth(1), settle: (() => { const s = depth(1); s.root[1] = r1(s.root[1] - 0.4); return s; })(),
  push: depth(0.45), takeoff: airKey(depth(0.2), depth(0.2).root[2], 1.2, 8), airR: airKey(depth(0.1), 8, 8, 10), apex: airKey(wideTop, 0, 10, 8),
};
const poses = {};
for (const [k, s] of Object.entries(S)) poses[k] = P(s);
for (const k of ['d33', 'd66', 'bottom', 'settle', 'push', 'takeoff', 'airR']) poses[`${k}L`] = K.mirrorPose(poses[k]);
poses.apex.root.pos[2] = 0;
const keyframes = [{ t: 0, pose: 'wide' }, { t: 0.5, pose: 'wide' }, { t: 0.85, pose: 'd33' }, { t: 1.2, pose: 'd66' }, { t: 1.5, pose: 'bottom' },
  { t: 1.75, pose: 'push' }, { t: 1.9, pose: 'takeoff' }, { t: 1.98, pose: 'airR' }, { t: 2.06, pose: 'apex' }, { t: 2.14, pose: 'airRL' }, { t: 2.22, pose: 'takeoffL' }, { t: 2.32, pose: 'pushL' }, { t: 2.5, pose: 'bottomL' }, { t: 2.6, pose: 'settleL' }, { t: 2.7, pose: 'bottomL' },
  { t: 2.95, pose: 'pushL' }, { t: 3.1, pose: 'takeoffL' }, { t: 3.18, pose: 'airRL' }, { t: 3.26, pose: 'apex' }, { t: 3.34, pose: 'airR' }, { t: 3.42, pose: 'takeoff' }, { t: 3.52, pose: 'push' }, { t: 3.7, pose: 'bottom' }, { t: 3.8, pose: 'settle' }, { t: 3.9, pose: 'bottom' },
  { t: 4.25, pose: 'd66' }, { t: 4.55, pose: 'd33' }, { t: 4.8, pose: 'wide' }, { t: 5.3, pose: 'wide' }];
const ex = H.assemble(m, { contacts: F.contacts, poses, keyframes, props: [B.heldProp('r', 'goblet', OFF)] });
const rep = K.scan(ex, { holds: [{ side: 'r', grip: 'goblet', offset: OFF }], planted: ['leg_r', 'leg_l'], skip: (sd, id) => /^(hand|thumb|forearm)_l$/.test(id) });
const fr = F.report(ex), Wb = F.fk(poses.bottom), Wa = F.fk(poses.apex);
const footUp = (W) => Math.min(W.ankle_r.p[1], W.ankle_l.p[1]) - L.ANKLE_H;
H.kin(ex, {
  'Stance width': [`${2 * W2} cm between ankle centres, toes out 12°`, 'Feet land where they took off'],
  'Knee flexion': [`≈${Math.round(F.kneeOf(F.fk(poses.wide), 'r'))}° standing wide`, `≈${Math.round(F.kneeOf(Wb, 'r'))}° on the lunging leg, ≈${Math.round(F.kneeOf(Wb, 'l'))}° on the straight leg`],
  Flight: ['–', `Ankles ${r1(footUp(Wa))} cm up at the top of the hop, about 0.3 s off the floor`],
  Tempo: ['Wide stance 0.5 s', '1 s into the first lunge, 0.8 s jump and switch, 0.4 s absorb, the same back, 0.9 s to stand'],
});
H.finish(ex, m, { pad: 6, extra: { clear: rep.clear, dbFloor: rep.dbFloor, jump: rep.jump, kneeR: fr.kneeR, kneeL: fr.kneeL }, fails: rep.clear.d < -0.5 ? ['dumbbell clearance'] : [] });
