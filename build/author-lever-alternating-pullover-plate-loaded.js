// Machine Alternating Pullover (plate loaded):
// seated on a plate-loaded iso-lateral pullover machine (prop kind
// 'lever_machine', type chest_press re-fitted: seat and slightly reclined back pad, one lever per side whose pivot sits on
// the shoulder axis, a vertical handle on each lever end), feet flat. Each handle rides an arc about the shoulder: from the
// arm reaching up overhead (elbow a little bent, lats stretched) the handle is pulled forward and down in a wide arc to in
// front of the hip, then returned overhead under control. One arm at a time: the right arm works while the left holds its
// handle overhead, then the left arm. The rep is solved on the right arm (gear-g3m arcPress with the pivot at the shoulder
// joint, sequential keys, left mirrored) and turned into the alternating loop with the resting arm held at its start
// (build/families/b8-29.js alternate); each lever follows its own hand. Bilateral (alternating).
const L = require('./lib');
const { V, r1, clone } = L;
const C = require('./families/eq-cable');
const G3 = require('./families/gear-g3m');
const F = require('./families/b8-29');
const ENV = (k, d) => +(process.env[k] ?? d);
const m0 = F.meta('lever-lying-t-bar-row', {
  id: 'lever-alternating-pullover-plate-loaded', name: 'Machine Alternating Pullover (plate loaded)', url: '',
  aliases: ['Iso-lateral pullover machine, alternating', 'Plate-loaded alternating pullover', 'Machine pullover, one arm at a time'],
  exercise: { equipment: ['Plate-loaded iso-lateral pullover machine (seat, back pad, levers pivoting at shoulder height)', 'Weight plates'], laterality: 'Bilateral (alternating)', mechanics: 'Isolation (shoulder extension)', bodyPart: 'Back (latissimus dorsi)', secondaryBodyParts: ['Chest (lower)', 'Triceps (long head)', 'Core'] },
  cues: [
    'Sit with the back on the pad and the feet flat, shoulders level with the lever pivots; reach up and take both handles overhead, elbows a little bent.',
    'Breathe out and sweep the right handle forward and down in a wide arc to in front of the hip; the left arm stays overhead.',
    'Squeeze the lat with the handle low and the ribs down.',
    'Breathe in and let the handle travel back up overhead under control; then sweep with the left arm.',
    'Let the lat stretch at the top without arching off the back pad.',
  ],
  mistakes: [['Bending the elbow to pull (turning it into a row)', 'Keep the elbow angle the same; the shoulder does the work.'], ['Arching off the back pad at the top', 'Ribs down, back on the pad.'], ['Twisting toward the working arm', 'Keep the trunk square.'], ['Letting the resting arm drift down', 'Hold the resting handle overhead.']],
  safety: { cautions: ['Stop if sharp pain, numbness or tingling occurs.', 'Shoulder pain overhead: shorten the range at the top.', 'Plate load is user-chosen: start light and control the stretch.', 'Let each lever come back to its stop before letting go.'], modify: ['Smaller range overhead.'], regressions: ['Cable straight-arm pulldown.', 'Dumbbell pullover, light.'], progressions: ['Heavier plates.', 'Pause 1 s at the bottom.'] },
});
m0.exercise.muscles = { target: ['lats_r', 'lats_l'], synergist: ['pec_r', 'pec_l', 'triceps_r', 'triceps_l', 'post_deltoid_r', 'post_deltoid_l'], stabilizer: ['core', 'obliques_r', 'obliques_l', 'serratus_r', 'serratus_l', 'forearm_flexors_r', 'forearm_flexors_l'], lengthened: ['lats_r', 'lats_l'] };
const work = m0.activation.lats_r || [[0, 0.3], [m0.timeline.duration, 0.3]];
const sc = (c, f) => c.map(([t, v]) => [t, +Math.min(1, v * f).toFixed(2)]);
m0.activation = { lats_r: work, lats_l: work, pec_r: sc(work, 0.55), pec_l: sc(work, 0.55), triceps_r: sc(work, 0.5), triceps_l: sc(work, 0.5), post_deltoid_r: sc(work, 0.4), post_deltoid_l: sc(work, 0.4), core: [[0, 0.25], [m0.timeline.duration, 0.25]], obliques_r: [[0, 0.2], [m0.timeline.duration, 0.2]], obliques_l: [[0, 0.2], [m0.timeline.duration, 0.2]], serratus_r: sc(work, 0.4), serratus_l: sc(work, 0.4), forearm_flexors_r: [[0, 0.35], [m0.timeline.duration, 0.35]], forearm_flexors_l: [[0, 0.35], [m0.timeline.duration, 0.35]] };
m0.exercise.muscleNotes = { lats_r: 'Sweeps the arm down from overhead (shoulder extension).', lats_l: 'Sweeps the arm down from overhead (shoulder extension).', pec_r: 'The lower chest fibres help pull the arm down.', pec_l: 'The lower chest fibres help pull the arm down.', triceps_r: 'The long head helps extend the shoulder and holds the elbow angle.', triceps_l: 'The long head helps extend the shoulder and holds the elbow angle.', post_deltoid_r: 'Finishes the sweep beside the trunk.', post_deltoid_l: 'Finishes the sweep beside the trunk.', core: 'Keeps the ribs down on the back pad.', obliques_r: 'Keep the trunk square against the one-sided pull.', obliques_l: 'Keep the trunk square against the one-sided pull.', serratus_r: 'Controls the shoulder blade overhead.', serratus_l: 'Controls the shoulder blade overhead.', forearm_flexors_r: 'Hold the handle.', forearm_flexors_l: 'Hold the handle.' };
m0.exercise.kinematics = [
  { measure: 'Shoulder elevation', setup: '', peak: '', norm: 'From the arm overhead to in front of the hip: a large shoulder extension arc (machine design, clinical opinion)', sources: [] },
  { measure: 'Elbow flexion', setup: '', peak: '', norm: 'Held a little bent and constant (common coaching)', sources: [] },
  { measure: 'Lever', setup: '', peak: '', norm: 'The lever pivots on the shoulder axis, so the handle circles the shoulder (machine design)', sources: [] },
  { measure: 'Tempo', setup: '', peak: '', norm: 'About 1.3 s down and 2 s up per arm (clinical opinion)', sources: [] },
];
m0.checks = { plantedContacts: ['leg_r', 'leg_l'], stillJoints: [], measure: { name: 'hipFlexion', min: 0, max: 180 }, floorTolerance: 0.5 };
require('fs').writeFileSync(require('path').join(__dirname, 'meta/lever-alternating-pullover-plate-loaded.json'), JSON.stringify(require('./clean-meta')(m0), null, 1));
delete require.cache[require.resolve('./meta/lever-alternating-pullover-plate-loaded.json')];
const meta = require('./meta/lever-alternating-pullover-plate-loaded.json');
const RAD = ENV('RAD', 52), TH0 = ENV('TH0', 30), TH1 = ENV('TH1', 178), D2R = Math.PI / 180;
const at = (S, th) => [r1(S[0] + RAD * Math.sin(th * D2R)), r1(S[1] - RAD * Math.cos(th * D2R)), r1(S[2] + 3)];
const RR = G3.arcPress(meta, {
  type: 'chest_press', seq: true, NK: 16, maxOffArc: 1.2, params: { endRot: [90, 0, 0], endSize: [12, 1.8], armZ: ENV('AZ', 38), stack: null, load: 'plates', plateAt: 0, back: { x: -26, y: 50, h: 70, w: 34, t: 9, angle: 12 } },
  seat: { lean: -10, knee: 95, footAhead: 4 },
  arc: (W0, S) => ({ pivot: [S[0], S[1], 0], G0: at(S, TH0), G1: at(S, TH1) }),
  range: (A1) => G3.rangeOf(0, A1, 3),
  palm: () => [0, 0, -1], wPalm: 1.5,
  g0: { plane: 70, elev: 35, axial: 0, pron: 90, flex: 25 }, g1: { plane: 95, elev: 170, axial: 0, pron: 90, flex: 25 },
  partSkip: { seat: /^(hand|thumb|forearm)_/, back: /^(hand|thumb|forearm|upperarm|biceps|triceps|elbow)_/ },
});
const ex = RR.ex, { Wt, Wb, M, rep } = RR;
const elev = (W) => Math.round(V.angle(V.sub(W.elbow_r.p, W.shoulder_r.p), V.sub(W.pelvis.p, W.neck_c7.p)));
const set = (k, f, v) => F.K9.setKin(ex, k, f, v);
set('Shoulder elevation', 'setup', `Arm ≈${elev(Wt)}° from the trunk line, overhead`); set('Shoulder elevation', 'peak', `≈${elev(Wb)}° with the handle in front of the hip`);
set('Elbow flexion', 'setup', `≈${Math.round(C.elbowAng(Wt))}° overhead`); set('Elbow flexion', 'peak', `≈${Math.round(C.elbowAng(Wb))}° at the bottom`);
set('Lever', 'setup', `Pivot on the shoulder axis, handle ${RAD} cm from it`); set('Lever', 'peak', `Each lever swings ${Math.abs(RR.A1)}° with its own hand`);
set('Tempo', 'setup', 'Pause 0.5 s with the arm overhead'); set('Tempo', 'peak', '1.3 s down, 0.4 s squeeze, 2 s up, then the other arm');
console.log(`  A1 ${RR.A1} grip ${RR.worstGrip} ${JSON.stringify({ arms: rep.arms, clear: rep.clear })}`);
ex.camera = Object.assign({}, ex.camera, { default: 'threeQuarter', presets: Object.assign({}, ex.camera.presets, { threeQuarter: { yaw: 58, pitch: 12, label: '3/4' } }) });
F.alternate(ex);
const am = F.altMeta(clone(meta));
ex.timeline = Object.assign({}, ex.timeline, { phases: am.timeline.phases }); ex.activation = am.activation;
ex.guides = [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.5, to: 1.8, label: 'Right handle sweeps down' }];
const mm = clone(meta); mm.camera = ex.camera; mm.timeline = ex.timeline; mm.activation = ex.activation; mm.guides = ex.guides;
require('fs').writeFileSync(require('path').join(__dirname, 'meta/lever-alternating-pullover-plate-loaded.json'), JSON.stringify(require('./clean-meta')(mm), null, 1));
F.finishVariant(ex, 'Machine Alternating Pullover (plate loaded)', { measurePad: 5 });
