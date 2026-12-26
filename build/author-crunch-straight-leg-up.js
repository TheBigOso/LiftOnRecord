// Crunch (straight leg up):
// supine on a mat with both legs held straight up toward the ceiling (hips about 85 degrees, knees soft and
// still), fingertips behind the head with the elbows wide. Curl the head and shoulder blades off the mat, chest toward the
// legs, squeeze, and lower with control. The legs and pelvis stay still; the curl is spine and neck flexion. Differs from
// the vertical sit-up (arms reaching to the toes) by the hands-behind-the-head cradle. Built on b8-59 lieSeq (core-b lie
// and cradle, as author-air-twisting-crunch.js). Bilateral.
const L = require('./lib');
const { V, r1 } = L;
const H = require('./families/b8-59');

const m = H.meta({
  id: 'crunch-straight-leg-up', name: 'Crunch (straight leg up)', url: '',
  aliases: ['Legs-up crunch', 'Vertical-leg crunch, hands behind the head', 'Straight-legs-raised crunch'],
  bodyPart: 'Waist (abdominals)', secondary: ['Hip flexors (holding the legs up)'], equipment: ['Body weight', 'Mat'], difficulty: 'Beginner',
  mechanics: 'Trunk flexion (curl-up) with the legs held vertical', plane: 'Sagittal', laterality: 'Bilateral, symmetric', side: 'bilateral',
  muscles: { target: ['core'], synergist: ['obliques*'], stabilizer: ['hip_flexors*', 'quads*'], lengthened: ['hamstrings*'] },
  notes: { core: 'Rectus abdominis curls the upper trunk off the mat (curl-up; Escamilla 2006).', obliques: 'Assist the curl (Escamilla 2006).', hip_flexors: 'Hold the straight legs up toward the ceiling.', hamstrings: 'Lengthened by the vertical straight legs; bend the knees a little if they pull.' },
  breathing: ['Breathe out as you curl up, breathe in as you lower.', 'About 1 s up, short squeeze, 1.2 s down'],
  rx: ['2-3', '12-20', '1-1-2-0', '2-3 times a week', 'Slower lowering, then hold a light plate on the chest'],
  phases: [['setup', 'Legs up', 0, 0.6, 'natural', 0.2, 'Lie on your back, legs straight up toward the ceiling, fingertips behind the head, elbows wide.'],
    ['up', 'Curl up', 0.6, 1.6, 'exhale', 0.9, 'Breathe out and curl the head and shoulder blades off the mat, chest toward the legs.'],
    ['hold', 'Squeeze', 1.6, 2.0, 'hold', 1, 'Squeeze the abs; keep the legs still and the elbows wide.'],
    ['down', 'Lower', 2.0, 3.2, 'inhale', 0.4, 'Lower the shoulders back to the mat with control.'],
    ['rest', 'Reset', 3.2, 3.8, 'natural', 0.2, 'Keep the legs up; repeat.']],
  mistakes: [['Pulling on the head', 'Fingertips only touch the head; the abs do the work.'], ['Legs swaying', 'Hold the legs still and vertical.'], ['Elbows closing in', 'Keep the elbows wide.']],
  kin: [['Legs', 'Held vertical, knees soft (common coaching)', []], ['Upper trunk curl', 'Shoulder blades off the mat (curl-up range; Escamilla 2006)', ['escamilla2006']], ['Tempo', 'Controlled (clinical opinion)', []]],
  sources: ['escamilla2006'],
  safety: { cautions: ['Neck strain: keep the chin a fist from the chest and do not pull on the head.'], modify: ['Bend the knees if the hamstrings pull.'], regressions: ['Floor crunch with the feet planted.'], progressions: ['Hold a light plate on the chest.', 'Vertical sit-up reaching to the toes.'] },
  camera: 'side', cameraOver: { side: { yaw: 0, pitch: 8, label: 'Side' } },
  guides: [{ id: 'c7Path', kind: 'path', joint: 'neck_c7', from: 0.6, to: 1.6, label: 'Curl up' }],
  measure: 'trunkFlexion',
});
const LEGS = H.legsBoth(84, 4, { abd: -1, ankle: -10 });
const poses = H.lieSeq([
  ['lie', { curl: {}, neck: -6, floor: 0.3, legs: LEGS }],
  ['peel', { curl: { l5: 1, t12: 8, t6: 10 }, neck: 18, legs: LEGS }],
  ['top', { curl: { l5: 2, t12: 20, t6: 19 }, neck: 30, legs: LEGS }],
  ['topHold', { curl: { l5: 2.5, t12: 21, t6: 19.5 }, neck: 30, legs: LEGS }],
  ['down', { curl: { l5: 0.5, t12: 6, t6: 7 }, neck: 14, legs: LEGS }],
]);
const keyframes = H.kfs([['lie', 0], ['lie', 0.6], ['peel', 1.0], ['top', 1.6], ['topHold', 2.0], ['down', 2.8], ['lie', 3.2], ['lie', 3.8]]);
const ex = H.assemble(m, { contacts: [], poses, keyframes, props: [{ id: 'mat', kind: 'mat', center: [-10, 0, 0], size: [190, 0.6, 66] }] });
const Wl = L.fk(poses.lie), Wt = L.fk(poses.topHold);
const upper = (W) => Math.atan2(W.neck_c7.p[1] - W.spine_t12.p[1], Math.abs(W.neck_c7.p[0] - W.spine_t12.p[0])) * 180 / Math.PI;
H.kin(ex, {
  Legs: [`Hips ${poses.lie.ch.hip_r.flex}°, knees ${poses.lie.ch.knee_r.flex}° (vertical)`, 'Unchanged (legs still)'],
  'Upper trunk curl': [`Upper back on the mat`, `Upper trunk ${Math.round(upper(Wt))}° off the floor; C7 up ${r1(Wt.neck_c7.p[1] - Wl.neck_c7.p[1])} cm`],
  Tempo: ['Set 0.6 s', '1 s up, 0.4 s squeeze, 1.2 s down'],
});
H.finish(ex, m, { pad: 4, extra: { feet: r1(Math.min(L.fk(poses.lie).ankle_r.p[1])) } });
