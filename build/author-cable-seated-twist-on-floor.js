// Cable Seated Twist on Floor: seated on a mat side-on to a
// cable tower, the pulley at chest height on the athlete's right (authored right; the player mirrors), knees bent and
// feet flat (planted leg contacts), trunk tall and leaning back about 20 degrees. Both hands hold one D-handle with the
// arms long in front of the breastbone. From turned toward the pulley, the ribs and shoulders rotate away from it (the
// pelvis stays put, the arms stay long and the hands stay in front of the chest) until the hands are well past the
// midline, then turn back slowly against the cable. Family build/families/b8-34.js (floor seat from b7-38 seat).
const X = require('./families/b8-34');
const { L, V, r1, clone, K } = X;
const { Q } = L;
const B38 = require('./families/b7-38');

const ID = 'cable-seated-twist-on-floor';
const meta = K.writeMeta({
  id: ID, name: 'Cable Seated Twist on Floor', url: '',
  aliases: ['Floor-seated cable rotation', 'Seated cable trunk twist', 'Cable seated Russian twist (pulley at chest height)'],
  bodyPart: 'Waist (obliques)', secondary: ['Core (rectus abdominis, isometric)', 'Hips (isometric)'], equipment: ['Cable machine (pulley at chest height)', 'D-handle', 'Exercise mat'],
  difficulty: 'Intermediate', mechanics: 'Isolation (trunk rotation)', plane: 'Transverse', uni: true,
  muscles: { target: ['obliques*'], synergist: ['core'], stabilizer: ['hip_flexors*', 'spinal_extensors*', 'ant_deltoid*', 'pec*', 'serratus*'] },
  notes: { obliques: 'Prime movers: trunk rotation away from the pulley; rotational exercises load the external and internal obliques (McGill 2010 core training).', core: 'Holds the lean back.', hip_flexors: 'Hold the trunk leaning back over the hips.', spinal_extensors: 'Keep the spine long.', ant_deltoid: 'Hold the arms out in front.', pec: 'Keeps the hands in front of the chest.', serratus: 'Keeps the shoulder blades steady.' },
  breathing: ['Breathe out as you turn away from the pulley, breathe in as you turn back.', 'About 1.2 s away, short hold, 2 s back'],
  rx: ['2-3 per side', '10-12', '1.2-0.4-2-0.5 (turn-hold-return-pause, seconds)', '2 times a week', 'Add reps, then load'],
  phases: [
    ['setup', 'Turned toward the pulley', 0.5, 'Sit side-on to a pulley at chest height on your right, knees bent, feet flat, trunk tall and leaning back a little. Hold the handle in both hands, arms long, turned toward the pulley.'],
    ['twist', 'Turn away', 1.2, 'Breathe out and turn the ribs and shoulders to the left; the arms stay long and the hips stay still.'],
    ['hold', 'Turned away', 0.4, 'Hold briefly, hands past the midline.'],
    ['return', 'Turn back', 2.0, 'Turn back slowly against the cable.'],
    ['reset', 'Pause', 0.5, 'Short pause, then repeat; switch sides after the set.'],
  ],
  mistakes: [['Moving the arms instead of the trunk', 'Keep the hands in front of the breastbone; turn the ribs.'], ['Rounding the back', 'Sit tall on the sit bones.'], ['Knees swaying', 'Keep the feet and knees still.'], ['Letting the cable yank you back', 'Return slowly.']],
  kin: [['Trunk rotation', 'From about 30 degrees toward the pulley to about 40 degrees away (clinical opinion; McGill 2010)', ['mcgill2010']], ['Trunk lean', 'About 20 degrees back from vertical, held (clinical opinion)'], ['Hands', 'Together in front of the breastbone (clinical opinion)'], ['Knees and hips', 'Knees bent, feet flat (clinical opinion)'], ['Tempo', 'Controlled, slower back (clinical opinion)']],
  sources: ['mcgill2010'],
  safety: { cautions: ['Low back pain with rotation: reduce the range or use a half-kneeling Pallof press instead.'], modify: ['Smaller turn.'], regressions: ['Band seated twist.', 'Lighter stack.'], progressions: ['Feet lifted off the floor.', 'Pause at the end.'] },
  measure: ['hipFlexion', 0, 0], camera: 'front', cameraOver: { front: { yaw: 70, pitch: 18, label: 'Front' } },
});

const s = B38.seat({ lean: 20, knee: 80, hip: 95 }), contacts = s.contacts;
const SPLIT = { spine_l5: 0.1, spine_t12: 0.45, spine_t6: 0.45 };
const ROT0 = 30, ROT1 = -40, REACH = 62, DROP = 2, GZ = 2.2;
const baseAt = (k) => {
  const p = clone(s.base), th = ROT0 + (ROT1 - ROT0) * k;
  for (const j of Object.keys(SPLIT)) p.ch[j] = { ...p.ch[j], rot: r1(th * SPLIT[j]) };
  p.ch.neck_c7 = { rot: r1(th * 0.25), flex: 4 }; p.ch.head_c1 = { rot: r1(th * 0.25), flex: 4 };
  p.ch.sc_r = { protract: 8, elevate: 0 }; p.ch.sc_l = clone(p.ch.sc_r);
  return p;
};
const at = (W, v) => V.add(W.spine_t6.p, Q.rot(W.spine_t6.q, v));
const { keys, worst } = X.keys({
  N: 12, base: (f, k) => baseAt(k), contacts, gR: { plane: 85, elev: 75, axial: -60, pron: 90, flex: 15 }, gL: { plane: 85, elev: 75, axial: -60, pron: 90, flex: 15 },
  r: (f, k, W) => ({ grip: at(W, [REACH, -DROP, GZ]), axis: Q.rot(W.spine_t6.q, [0, 1, 0]), palm: Q.rot(W.spine_t6.q, [0, 0, -1]), wPalm: 2, axialRef: -60, wAxial: 0.08 }),
  l: (f, k, W) => ({ grip: at(W, [REACH, -DROP, -GZ]), axis: Q.rot(W.spine_t6.q, [0, 1, 0]), palm: Q.rot(W.spine_t6.q, [0, 0, 1]), wPalm: 2, axialRef: -60, wAxial: 0.08 }),
});
const W0 = L.fk(keys[0], contacts), h0 = X.EQ.barAt(W0, 'handle').c;
const ANCHOR = [r1(h0[0]), r1(h0[1]), 105];
const props = [X.mat(20, 0, [150, 0.6, 80]), K.tower(ANCHOR, [0, 12]), { id: 'handle', kind: 'cable', attachment: 'handle', anchor: ANCHOR.slice(), attach: { joint: 'wrist_r', with: 'wrist_l' } }];
const { ex, rep } = X.run(meta, contacts, keys, props, { minLine: 1, width: true, still: ['pelvis'] });
const Wb = L.fk(keys[keys.length - 1], contacts), rot = (p) => p.ch.spine_l5.rot + p.ch.spine_t12.rot + p.ch.spine_t6.rot;
K.fill(ex, {
  'Trunk rotation': [`${X.deg(rot(keys[0]))} toward the pulley`, `${X.deg(-rot(keys[keys.length - 1]))} away from it`], 'Trunk lean': [`${X.deg(-X.trunkFwd(W0))} back from vertical`, 'Held'],
  Hands: [`Together in front of the chest at ${Math.round(h0[1])} cm, pulley ${ANCHOR[2]} cm to the side`, `${Math.round(-X.EQ.barAt(Wb, 'handle').c[2])} cm past the midline`], 'Knees and hips': [`Knees ${X.deg(X.H.kneeOf(W0, 'r'))}, feet flat`, 'Feet and pelvis still'], Tempo: K.tempoText(meta),
});
console.log(K.summary(ID, ex, rep), '\n  worst', worst);
