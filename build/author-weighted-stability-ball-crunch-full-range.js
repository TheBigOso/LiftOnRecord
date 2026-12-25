// Weighted Stability Ball Crunch (Full range):
// lying back on a 65 cm stability ball with the low back on top of
// it, feet flat on the floor about hip width (planted), knees about 90 degrees, a weight plate hugged to the chest with
// both hands at its rim. Full range: the trunk first extends back over the ball (stretching the abdominals), then curls up
// until the shoulder blades are well off the ball, and lowers back over it. The pelvis stays on the ball. Bilateral.
// Gear: stability ball prop (src/gear/attach.js), two-hand plate (src/gear/bars.js). Solver: build/families/b8-50.js supineBall.
const F = require('./families/b8-50');
const { L, G, B7 } = F;
const ID = 'weighted-stability-ball-crunch-full-range';
const meta = F.meta({
  id: ID, name: 'Weighted Stability Ball Crunch (Full range)', url: '',
  aliases: ['Weighted Swiss ball crunch', 'Plate crunch on a stability ball', 'Loaded full range ball crunch'], bodyPart: 'Waist (rectus abdominis)', secondary: ['Obliques', 'Hip stabilizers'], equipment: ['Stability ball', 'Weight plate'],
  mechanics: 'Isolation (trunk flexion)', plane: 'Sagittal', side: 'bilateral', cam: 'threeQuarter',
  muscles: { target: ['core'], synergist: G.both('obliques'), stabilizer: [...G.both('glute_max'), ...G.both('quads'), ...G.both('hamstrings')], lengthened: G.both('spinal_extensors') },
  notes: { core: 'Rectus abdominis flexes the trunk through a longer range than on the floor (Sternlicht 2007).', obliques_r: 'Help curl and steady the ball (Vera-Garcia 2000).', obliques_l: 'Help curl and steady the ball (Vera-Garcia 2000).' },
  breathing: { pattern: 'Inhale as you extend back over the ball, exhale as you curl up.', cadence: 'About 2 s back, 1.5 s up, short squeeze' },
  rx: { reps: '12-20', tempo: '2-0-1.5-1' },
  phases: [
    { id: 'setup', label: 'Low back on the ball', end: 0.6, cue: 'Low back on top of the ball, feet flat and wide, plate hugged to the chest.', w: 0.15 },
    { id: 'curl', label: 'Curl up', end: 2.0, breath: 'exhale', cue: 'Breathe out and curl the ribs toward the pelvis until the shoulder blades leave the ball.', w: 1 },
    { id: 'squeeze', label: 'Squeeze', end: 2.5, cue: 'Squeeze the abs; keep the plate on the chest.', w: 1 },
    { id: 'extend', label: 'Extend over the ball', end: 4.5, breath: 'inhale', cue: 'Breathe in and roll the upper back down and over the ball to stretch the abs.', w: 0.15 },
    { id: 'reset', label: 'Stretch', end: 5.0, cue: 'Pause in the stretch; hips stay on the ball.', w: 0.15 },
  ],
  mistakes: [['Plate drifting up off the chest', 'Hug the plate to the sternum; the abs lift it.'], ['Hips dropping off the ball', 'Keep the pelvis on the ball and the thighs level.'], ['Short range', 'Let the back extend over the ball, then curl fully.'], ['Feet too close together', 'Feet hip width or wider for balance.']],
  kin: [['Trunk', 'Extension over the ball to full curl (standard coaching); the ball allows a longer range than the floor (Sternlicht 2007)', ['sternlicht2007']], ['Base', 'Feet planted, knees about 90 degrees (standard setup)', []], ['Instability', 'Curl-ups on a labile surface raise abdominal activity (Vera-Garcia 2000)', ['vera2000']], ['Tempo', 'Controlled, no bouncing (clinical opinion)', []]],
  safety: { cautions: ['Use a ball rated for exercise, inflated firm, on a non-slip floor.'], modify: ['Wider feet for balance.'], regressions: ['Stability ball crunch without the plate.'], progressions: ['Heavier plate, or hold it at arm\'s length.'] },
  act: { core: [0.15, 0.8], obliques_r: [0.12, 0.5], obliques_l: [0.12, 0.5], glute_max_r: [0.12, 0.2], glute_max_l: [0.12, 0.2], quads_r: [0.12, 0.2], quads_l: [0.12, 0.2], hamstrings_r: [0.1, 0.15], hamstrings_l: [0.1, 0.15] },
  props: [],
  checks: { plantedContacts: ['leg_r', 'leg_l'] },
});
const S = F.supineBall();
const EXT = { l5: -20, t12: -16, t6: -12, neck: -12, prot: 0, elev: 4 }, CURL = { l5: 4, t12: 10, t6: 10, neck: 24, prot: 6, elev: 4 };
EXT.prot = 3; CURL.prot = 3; CURL.neck = 10;
const HUG = F.plateHug(S.pose(EXT), { D: 26, out: 4.5, up: 2 });
const poseAt = (f) => S.pose(B7.mix(EXT, CURL, f), { arms: (p) => F.setArms(p, HUG.arms) });
const { poses, keyframes } = G.rep(poseAt, { rest: 0.6, top: 2.0, hold: 2.5, back: 4.5, end: 5.0 });
const ex = F.H.module_(meta, S.contacts, poses, keyframes);
ex.props = [S.ball.prop, HUG.prop];
const GBR = require('./families/gear-bars');
const P = F.probes();
F.finish(ex, { planted: S.planted, probe: (W) => { F.ballProbe(P, S.ball, S.rest, F.FREE)(W); const pa = GBR.plateAt(W, { D: HUG.D }); P.add('grip', pa.width); P.add('plateBody', GBR.plateClear(W, { D: HUG.D }, /^(hand|thumb|forearm)_/).d); }, log: () => P.str() + ` pitch ${poses.rest.root.rot.pitch}..${poses.top.root.rot.pitch}`, gates: () => [[HUG.err > 1.2, `plate grip solve ${HUG.err}`], [P.o.grip[1] - P.o.grip[0] > 1, 'grip width drifts'], [P.o.plateBody[0] < -1.5, 'plate into the body'], [P.o.backGap[1] > 1.5, 'back leaves the ball'], [P.o.bodyIn[0] < -1.5, 'body into the ball']] });
