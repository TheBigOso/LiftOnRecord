// Myotatic Crunch on Bosu Ball:
// lying back over a bosu (dome up) with the low back on the dome, feet flat on
// the floor (planted), knees bent, arms straight overhead in line with the trunk. The trunk extends back over the dome so
// the abdominals are stretched (the "myotatic" pre-stretch), then curls up against the stretch with the arms kept
// overhead until the shoulder blades are well off the dome, and lowers back. Pelvis stays on the dome. Bilateral.
// Gear: bosu prop (src/gear/attach.js). Solver: build/families/b8-50.js supineBall on the dome.
const F = require('./families/b8-50');
const { L, G, B7 } = F;
const ID = 'myotatic-crunch-on-bosu-ball';
const meta = F.meta({
  id: ID, name: 'Myotatic Crunch on Bosu Ball', url: '',
  aliases: ['Bosu myotatic crunch', 'Pre-stretch crunch on a bosu', 'Arms-overhead bosu crunch'], bodyPart: 'Waist (rectus abdominis)', secondary: ['Obliques'], equipment: ['Bosu ball'],
  mechanics: 'Isolation (trunk flexion)', plane: 'Sagittal', side: 'bilateral', cam: 'side',
  muscles: { target: ['core'], synergist: G.both('obliques'), stabilizer: [...G.both('glute_max'), ...G.both('lats'), ...G.both('quads')], lengthened: G.both('spinal_extensors') },
  notes: { core: 'Works from a stretched start through a long range (Sternlicht 2007).', obliques_r: 'Help curl and balance on the dome (Vera-Garcia 2000).', obliques_l: 'Help curl and balance on the dome (Vera-Garcia 2000).', lats_r: 'Hold the arms overhead (clinical opinion).', lats_l: 'Hold the arms overhead (clinical opinion).' },
  breathing: { pattern: 'Inhale into the stretch, exhale as you curl up.', cadence: 'About 2 s back, 1.5 s up' },
  rx: { reps: '10-15', tempo: '2-1-1.5-0.5' },
  phases: [
    { id: 'setup', label: 'Stretch over the dome', end: 0.8, cue: 'Low back on the dome, feet flat, arms straight overhead, abs gently stretched.', w: 0.2 },
    { id: 'curl', label: 'Curl up', end: 2.3, breath: 'exhale', cue: 'Breathe out and curl up, ribs toward the pelvis, arms staying beside the ears.', w: 1 },
    { id: 'squeeze', label: 'Squeeze', end: 2.8, cue: 'Hold briefly; pelvis stays on the dome.', w: 1 },
    { id: 'extend', label: 'Back into the stretch', end: 4.8, breath: 'inhale', cue: 'Breathe in and roll back over the dome into the stretch.', w: 0.2 },
    { id: 'reset', label: 'Pause', end: 5.4, cue: 'Short pause in the stretch; repeat.', w: 0.2 },
  ],
  mistakes: [['Swinging the arms to sit up', 'Keep the arms fixed beside the ears; the abs lift.'], ['Hips lifting off the dome', 'Pelvis heavy on the dome.'], ['Bouncing out of the stretch', 'Pause, then curl smoothly.'], ['Neck cranked forward', 'Head stays between the arms.']],
  kin: [['Trunk', 'Extension over the dome to a full curl (standard coaching); longer range than a floor crunch (Sternlicht 2007)', ['sternlicht2007']], ['Arms', 'Overhead, in line with the trunk throughout (standard coaching)', []], ['Surface', 'Unstable surface raises abdominal activity (Vera-Garcia 2000)', ['vera2000']], ['Tempo', 'Pause in the stretch (clinical opinion)', []]],
  safety: { cautions: ['Stop if the extension over the dome bothers the low back.'], modify: ['Hands behind the head.'], regressions: ['Crunch on the floor.'], progressions: ['Hold a light plate overhead.'] },
  act: { core: [0.15, 0.75], obliques_r: [0.1, 0.45], obliques_l: [0.1, 0.45], glute_max_r: [0.1, 0.18], glute_max_l: [0.1, 0.18], lats_r: [0.12, 0.2], lats_l: [0.12, 0.2], quads_r: [0.1, 0.16], quads_l: [0.1, 0.16] },
  props: [],
  checks: { plantedContacts: ['leg_r', 'leg_l'] },
});
const bs = F.bosuS({ x: 0 });
const S = F.supineBall({ surface: bs, pos: [30, 18, 0], feetX: 78, pitch0: 55 });
const EXT = { l5: -18, t12: -14, t6: -10, neck: -8, elev: 8 }, CURL = { l5: 8, t12: 17, t6: 16, neck: 14, elev: 8 };
const poseAt = (f) => S.pose(B7.mix(EXT, CURL, f), { arms: (p) => F.armsOverhead(p, { elev: 168 }) });
const { poses, keyframes } = G.rep(poseAt, { rest: 0.8, top: 2.3, hold: 2.8, back: 4.8, end: 5.4 });
const ex = F.H.module_(meta, S.contacts, poses, keyframes);
ex.props = [bs.prop];
const P = F.probes();
F.finish(ex, { planted: S.planted, probe: F.ballProbe(P, bs, S.rest, /^(thigh|quad)_/), log: () => P.str(), gates: () => [[P.o.backGap[1] > 1.5, 'back leaves the dome'], [P.o.bodyIn[0] < -1.5, 'body into the dome']] });
