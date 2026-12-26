// Cable Reverse Lunge: standing tall between two low
// pulleys set in front and to the sides, a D-handle in each hand, arms long at the sides, palms facing in. The left foot
// steps straight back and lands on its ball, the body lowers until the front (right) knee is about 90 degrees and the
// back knee is just above the floor, then drives up through the front heel and steps back in. The right foot stays
// planted the whole loop; the cables pull the hands forward and down, so the trunk stays tall against them. Authored
// with the right leg working (left steps back). Built from author-bodyweight-rear-lunge.js (lunge family) with the arms
// and cables of family build/families/b7-06.js.
const L = require('./lib');
const { r1, clone } = L;
const { makeFamily } = require('./families/lunge');
const H = require('./families/hips');
const K = require('./families/b7-06');

const ID = 'cable-reverse-lunge';
const meta = K.writeMeta({
  id: ID, name: 'Cable Reverse Lunge', url: '',
  aliases: ['Cable rear lunge', 'Reverse lunge holding two cable handles', 'Low-pulley reverse lunge'],
  bodyPart: 'Thighs (quadriceps, glutes)', secondary: ['Hips (adductors)', 'Hamstrings', 'Core'], equipment: ['Cable machine (two towers)', 'D-handles'],
  difficulty: 'Intermediate', mechanics: 'Compound (lower body)', plane: 'Sagittal', laterality: 'Unilateral (alternating legs)', uni: true,
  muscles: { target: ['quads*', 'glute_max*'], synergist: ['adductors*', 'hamstrings*', 'calves*'], stabilizer: ['glute_med*', 'core', 'spinal_extensors*', 'forearm_flexors*'] },
  notes: { quads: 'Prime mover: straighten the front knee out of the bottom (Hoogenboom 2024 described the reverse lunge EMG).', glute_max: 'Extends the front hip on the way up.', adductors: 'Help extend the hip and steady the knee.', hamstrings: 'Help extend the front hip.', calves: 'Steady the ankles; the back calf holds the heel up.', glute_med: 'Keeps the pelvis level and the front knee over the foot.', core: 'Keeps the trunk tall against the cables pulling forward.', spinal_extensors: 'Keep the trunk upright.', forearm_flexors: 'Grip the handles.' },
  breathing: ['Breathe in as you step back and lower, breathe out as you drive up.', 'Step back about 0.8 s, lower 1 s, drive up and step in about 2 s'],
  rx: ['3 per leg', '8-12 per leg', 'Step 0.8 s, lower 1 s, up 2 s', '1-2 times a week', 'Add load on the stack, then reps; a pause at the bottom'],
  phases: [
    ['setup', 'Stand tall', 0.8, 'Stand tall between two low pulleys set in front of you, a handle in each hand, arms long at the sides, feet hip width.'],
    ['step', 'Step back', 0.8, 'Step the left foot straight back and land on the ball of the foot.'],
    ['lower', 'Lower', 1.0, 'Lower straight down until the front knee is about 90 degrees and the back knee is just above the floor.'],
    ['rise', 'Drive up and step in', 2.0, 'Breathe out and drive up through the front heel, then step the back foot in.'],
    ['reset', 'Stand, reset', 1.4, 'Stand tall, reset, then repeat; switch legs after the set.'],
  ],
  breaths: ['natural', 'inhale', 'inhale', 'exhale', 'natural'], efforts: [0.1, 0.4, 0.8, 1, 0.1],
  mistakes: [['Leaning forward with the cables', 'Keep the chest up and the shoulders over the hips.'], ['Front knee caving in', 'Push the knee out over the middle toes.'], ['Stepping back too short', 'Step far enough back that the front shin stays nearly vertical at the bottom.'], ['Dropping the back knee onto the floor', 'Stop just above the floor.']],
  kin: [['Step length (ankle centres)', 'About 75-85 cm for an adult of this height (clinical opinion); Park 2016 compared forward, reverse and walking lunges', ['park2016']], ['Front knee flexion', 'About 90 degrees at the bottom (Hoogenboom 2024; lunge study 2015)', ['hoogenboom2024', 'lunge2015']], ['Back knee', 'Just above the floor at the bottom (clinical opinion)'], ['Trunk inclination', 'Near upright; trunk lean changes hip muscle demand (trunk lunge study 2021)', ['trunklunge2021']], ['Tempo', 'Controlled step, lower and drive (clinical opinion)']],
  sources: ['hoogenboom2024', 'park2016', 'lunge2015', 'trunklunge2021'],
  safety: { cautions: ['Knee pain at the bottom: shorten the depth.', 'Set the handles down by the pulleys at the end of the set; do not let them fly back.'], modify: ['Hold one handle only, or lunge without the cables.'], regressions: ['Bodyweight reverse lunge.', 'Split squat (feet stay put).'], progressions: ['Pause at the bottom.', 'Deficit reverse lunge (front foot on a low step).'] },
  planted: ['leg_r', 'ball_l', 'leg_l'], still: ['ankle_r', 'toe_r'], measure: ['kneeFlexion', 85, 105], cameraOver: { threeQuarter: { yaw: 20, pitch: 12, label: '3/4' } },
});

const F = makeFamily({ toe: 6, half: 9 });
const BACK = -80;
const S = F.split('r', 0, BACK);
const arms = (p) => { const q = K.setArm(clone(p), 'r', { plane: 25, elev: 9, axial: 0, flex: 12, pron: 0, sc: [2, -2] }); return K.mirrorArm(q); };
const armsP = (s) => Object.assign(s, { arms });
const stand = F.stand({ r: { c: 'flat', x: 0 }, l: { c: 'flat', x: 0 } }, { knee: 4 });
const swing = (lf, x, knee, z = 1.5, pitch = -4) => F.rootY({ root: [x, 85, z], pitch, spine: { l5: -1, t12: 0, t6: 0 }, feet: { r: { c: 'flat', x: 0 }, l: lf } }, knee, 'r');
const P = (s) => F.pose(armsP(clone(s)));
const poses = {
  stand: P(stand), lift: P(swing({ c: 'flat', x: -8, lift: 5, w: 0 }, -1, 8)),
  reach: P(swing({ c: 'ball', x: -55, lift: 6, w: 0 }, r1(S.top.root[0] * 0.6), 14, 1, -10)),
  touch: P(Object.assign(clone(S.top), { feet: { r: { c: 'flat', x: 0 }, l: { c: 'ball', x: BACK, w: 0 } } })),
  top: P(S.top), d33: P(S.at(0.33)), d66: P(S.at(0.66)), bottom: P(S.bottom), settle: P(S.at(0.99)), r50: P(S.at(0.5)),
  unload: P(Object.assign(clone(S.top), { root: [r1(S.top.root[0] + 4), S.top.root[1], 0], feet: { r: { c: 'flat', x: 0 }, l: { c: 'ball', x: BACK + 2, lift: 2, w: 0 } } })),
  swingIn: P(swing({ c: 'flat', x: -35, lift: 8, w: 0 }, -6, 12, 1.5, -8)),
  preLand: P(swing({ c: 'flat', x: 0, lift: 0.8, w: 0 }, -1, 6)), land: P(stand),
};
const keyframes = [{ t: 0, pose: 'stand' }, { t: 0.8, pose: 'stand' }, { t: 1.0, pose: 'lift' }, { t: 1.25, pose: 'reach' }, { t: 1.45, pose: 'touch' }, { t: 1.6, pose: 'top' },
  { t: 1.95, pose: 'd33' }, { t: 2.3, pose: 'd66' }, { t: 2.6, pose: 'bottom' }, { t: 2.75, pose: 'settle' }, { t: 2.9, pose: 'bottom' }, { t: 3.3, pose: 'r50' }, { t: 3.65, pose: 'top' },
  { t: 3.85, pose: 'unload' }, { t: 4.1, pose: 'swingIn' }, { t: 4.35, pose: 'preLand' }, { t: 4.5, pose: 'land' }, { t: 6.0, pose: 'stand' }];
const AR = [55, 8, 42], AL = [55, 8, -42];
const ex = H.module_(meta, F.contacts, poses, keyframes);
ex.props = [K.tower(AR, [8, 14], 'tower_r'), K.tower(AL, [8, -14], 'tower_l'), K.handle(AR, 'r'), K.handle(AL, 'l')];
const rep = K.check(ID, ex, { minLine: 1, items: [K.handleClear('r'), K.handleClear('l')], jumpJoints: [] });
const fr = F.report(ex);
if (fr.slide > 0.05) { console.error(`FAIL ${ID}: planted foot slides ${fr.slide}`); process.exitCode = 1; }
const Wt = F.fk(poses.stand), Wb = F.fk(poses.bottom);
K.fill(ex, {
  'Step length': ['Feet together (hip width)', `${-BACK} cm back between ankle centres`], 'Front knee': [`≈${Math.round(F.kneeOf(Wt, 'r'))}° standing`, `≈${Math.round(F.kneeOf(Wb, 'r'))}°`],
  'Back knee': ['–', `≈${Math.round(F.kneeOf(Wb, 'l'))}°, ${r1(Wb.knee_l.p[1])} cm above the floor (knee joint centre)`], 'Trunk inclination': [`≈${Math.round(F.trunkLean(Wt))}°`, `≈${Math.round(F.trunkLean(Wb))}°`],
  Tempo: ['Stand 0.8 s', 'Step back 0.8 s, 1.0 s down, 0.3 s pause, 0.75 s up, step in 0.85 s'],
});
console.log(K.summary('Cable Reverse Lunge', ex, rep), '\n  lunge', JSON.stringify(fr));
