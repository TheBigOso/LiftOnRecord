// Crunch (legs on stability ball):
// lying on the back on a mat with the hips and knees bent about 90 degrees and
// the calves resting on top of a 45 cm stability ball, fingertips behind the head with the elbows wide. Curl the head,
// shoulders and shoulder blades off the mat while the low back stays down, squeeze, and lower under control. The legs
// stay still on the ball. Bilateral.
// Gear: stability ball prop (src/gear/attach.js); lying base from build/families/hips.js lieBase.
const F = require('./families/b8-50');
const { L, G, B7, H, GA } = F;
const { r1, clone } = L;
const ID = 'crunch-legs-on-stability-ball';
const meta = F.meta({
  id: ID, name: 'Crunch (legs on stability ball)', url: '',
  aliases: ['Ball-supported crunch', 'Crunch with calves on a Swiss ball', 'Legs-up ball crunch'], bodyPart: 'Waist (rectus abdominis)', secondary: ['Obliques'], equipment: ['Stability ball', 'Mat'],
  mechanics: 'Isolation (trunk flexion)', plane: 'Sagittal', side: 'bilateral', cam: 'side', difficulty: 'Beginner',
  muscles: { target: ['core'], synergist: G.both('obliques'), stabilizer: G.both('hip_flexors'), lengthened: [] },
  notes: { core: 'Rectus abdominis curls the trunk (Escamilla 2006).', obliques_r: 'Assist the curl (Escamilla 2006).', obliques_l: 'Assist the curl (Escamilla 2006).', hip_flexors_r: 'Little hip flexor pull with the legs supported (clinical opinion).', hip_flexors_l: 'Little hip flexor pull with the legs supported (clinical opinion).' },
  breathing: { pattern: 'Exhale as you curl up, inhale as you lower.', cadence: 'About 1 s up, 0.5 s squeeze, 1.5 s down' },
  rx: { reps: '15-20', tempo: '1-0.5-1.5-0.5' },
  phases: [
    { id: 'setup', label: 'Calves on the ball', end: 0.8, cue: 'Lie on your back, calves on the ball, hips and knees about 90 degrees, fingertips behind the head.', w: 0.08 },
    { id: 'up', label: 'Curl up', end: 1.9, breath: 'exhale', cue: 'Breathe out and curl the head, shoulders and shoulder blades off the mat.', w: 1 },
    { id: 'hold', label: 'Squeeze', end: 2.4, cue: 'Squeeze the abs; elbows stay wide, low back down.', w: 1 },
    { id: 'down', label: 'Lower', end: 4.0, breath: 'inhale', cue: 'Breathe in and lower the shoulder blades, then the head.', w: 0.1 },
    { id: 'reset', label: 'Rest', end: 4.6, cue: 'Head down lightly; repeat.', w: 0.08 },
  ],
  mistakes: [['Pulling on the neck', 'Fingertips only; lift with the abs.'], ['Pressing the ball away', 'Let the calves rest; the legs stay still.'], ['Elbows closing in', 'Keep the elbows wide.'], ['Low back lifting', 'Curl only the upper trunk.']],
  kin: [['Trunk curl', 'Upper back lifts until the shoulder blades clear the mat (standard coaching); crunch EMG (Escamilla 2006)', ['escamilla2006']], ['Legs', 'Hips and knees about 90 degrees, calves on the ball (standard setup)', []], ['Neck', 'Follows the curl, chin off the chest (clinical opinion)', []], ['Tempo', 'Controlled (clinical opinion)', []]],
  safety: { cautions: ['Use a ball rated for exercise.'], modify: ['Hands across the chest if the neck tires.'], regressions: ['Crunch with the feet on the floor.'], progressions: ['Weighted crunch.'] },
  act: { core: [0.06, 0.62], obliques_r: [0.05, 0.38], obliques_l: [0.05, 0.38], hip_flexors_r: [0.06, 0.12], hip_flexors_l: [0.06, 0.12] },
  props: [{ id: 'mat', kind: 'mat', center: [-10, 0, 0], size: [180, 0.6, 62] }],
  checks: { stillJoints: ['ankle_r', 'ankle_l', 'pelvis'] },
});
const SQ = 0.04, BALL = 45, RY = (BALL / 2) * (1 - SQ);
let lie = H.lieBase(); lie.root.pos[1] = r1(lie.root.pos[1] + 0.5);
const legs = (hip, knee) => { for (const s of ['r', 'l']) { lie.ch[`hip_${s}`] = { flex: hip, abd: 6, rot: 0 }; lie.ch[`knee_${s}`] = { flex: knee }; lie.ch[`ankle_${s}`] = { dorsi: -20 }; } };
// knees opened until the calves rest on top of a 45 cm ball placed under the lower shank
const ballFor = (W) => ({ c: [r1(L.V.lerp(W.knee_r.p, W.ankle_r.p, 0.62)[0]), RY, 0], r: BALL / 2, rx: (BALL / 2) * (1 + SQ / 2), ry: RY });
const HIP = 80; let KNEE = 90;
{ let a = 20, b = 100; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; legs(HIP, m); const W = L.fk(lie), bs = ballFor(W); const g = Math.min(GA.shapeBallGap(W, bs, 'calf_r'), GA.shapeBallGap(W, bs, 'shank_r')); if (g < -0.3) b = m; else a = m; } KNEE = r1(a); legs(HIP, KNEE); }
const ballS = ballFor(L.fk(lie));
const ballProp = GA.stabilityBall({ x: ballS.c[0], z: 0, d: BALL, squash: SQ }).prop;
const NECK0 = lie.ch.neck_c7.flex + lie.ch.head_c1.flex;
const CURL = { t12: 20, t6: 16, l5: 2, neck: 30 };
// lift (0..1 scale of a small head/upper-back raise): at rest the head lies in the hands just clear of the mat
function raw(f, lift) {
  const p = clone(lie);
  p.ch.spine_l5.flex = r1(lie.ch.spine_l5.flex + CURL.l5 * f); p.ch.spine_t12.flex = r1(lie.ch.spine_t12.flex + CURL.t12 * f + lift * 0.3); p.ch.spine_t6.flex = r1(lie.ch.spine_t6.flex + CURL.t6 * f + lift * 0.3);
  const nk = Math.max(NECK0 + lift, NECK0 + (CURL.neck - NECK0) * Math.min(1, f * 1.6)); p.ch.neck_c7 = { rot: 0, flex: r1(nk * 0.45) }; p.ch.head_c1 = { rot: 0, flex: r1(nk * 0.55) };
  return B7.handsBehindHead(p);
}
const armLow = (W) => Math.min(...['hand_r', 'forearm_r', 'upperarm_r', 'thumb_r', 'head', 'hair'].map((id) => H.bottomOf(W, id)));
let LIFT = 0; { let a = 0, b = 30; for (let i = 0; i < 25; i++) { const m = (a + b) / 2; if (armLow(L.fk(raw(0, m))) < 0.4) a = m; else b = m; } LIFT = r1(b); }
const poseAt = (f) => raw(f, LIFT * (1 - f));
const { poses, keyframes } = G.rep(poseAt, { rest: 0.8, top: 1.9, hold: 2.4, back: 4.0, end: 4.6 });
const ex = H.module_(meta, [], poses, keyframes);
ex.props = ex.props.concat([ballProp]);
const P = F.probes();
F.finish(ex, { planted: [], probe: (W) => { P.add('calfGap', Math.min(GA.shapeBallGap(W, ballS, 'calf_r'), GA.shapeBallGap(W, ballS, 'shank_r'))); const bc = GA.ballClear(W, ballS, { skip: /^(calf|shank|foot)_/ }); P.add('bodyIn', bc.d); if (bc.d < -1) P.bad = bc.id; P.add('chestUp', H.bottomOf(W, 'chest')); },
  log: () => P.str() + ` knee ${KNEE} lift ${LIFT} ${P.bad || ''}`, gates: () => [[P.o.calfGap[0] < -1.2 || P.o.calfGap[1] > 1, 'calves off the ball'], [P.o.bodyIn[0] < -1, 'body into the ball'], [P.o.chestUp[1] < 3, 'shoulder blades do not lift']] });
