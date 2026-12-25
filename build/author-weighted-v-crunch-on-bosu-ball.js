// Weighted V Crunch (on bosu ball):
// seated on top of a bosu dome, balanced on the buttocks with the feet
// off the floor, a medicine ball held in both hands in front of the chest. Open: trunk reclined about 45 degrees, legs
// nearly straight and long. Close: draw the knees in toward the chest while the trunk curls up, the ball travelling
// over the knees, then open out again without touching the floor. Bilateral.
// Gear: bosu prop (src/gear/attach.js), medicine ball (src/gear/g3attach-balls.js). Solver: b8-50.js seatedOn.
const F = require('./families/b8-50');
const { L, G, B7, GA, H } = F;
const { V } = L;
const ID = 'weighted-v-crunch-on-bosu-ball';
const meta = F.meta({
  id: ID, name: 'Weighted V Crunch (on bosu ball)', url: '', refTitle: 'Weighted V Crunch (on bosu ball)',
  aliases: ['Bosu V crunch with medicine ball', 'Weighted seated tuck on a bosu', 'Bosu V-sit crunch'], bodyPart: 'Waist (rectus abdominis)', secondary: ['Hip flexors', 'Obliques'], equipment: ['Bosu ball', 'Medicine ball'],
  mechanics: 'Compound (trunk and hip flexion)', plane: 'Sagittal', side: 'bilateral', cam: 'side', difficulty: 'Advanced',
  muscles: { target: ['core'], synergist: [...G.both('hip_flexors'), ...G.both('obliques')], stabilizer: [...G.both('quads'), ...G.both('ant_deltoid')], lengthened: [] },
  notes: { core: 'Curls the trunk and holds the balance on the dome (Behm 2010).', hip_flexors_r: 'Draw the knees in (Escamilla 2006).', hip_flexors_l: 'Draw the knees in (Escamilla 2006).', obliques_r: 'Steady side to side on the dome (Behm 2010).', obliques_l: 'Steady side to side on the dome (Behm 2010).' },
  breathing: { pattern: 'Exhale as the knees come in, inhale as you open.', cadence: 'About 1.2 s in, 1.6 s out' },
  rx: { reps: '8-15', tempo: '1-0.5-1.5-0' },
  phases: [
    { id: 'setup', label: 'Open V', end: 0.6, cue: 'Sit tall on the dome, lean back, legs long and off the floor, ball at the chest.', w: 0.45 },
    { id: 'in', label: 'Knees in', end: 1.8, breath: 'exhale', cue: 'Breathe out, draw the knees to the chest and curl the trunk up toward them.', w: 1 },
    { id: 'hold', label: 'Tuck', end: 2.2, cue: 'Squeeze; ball over the knees, balance on the dome.', w: 1 },
    { id: 'out', label: 'Open', end: 3.8, breath: 'inhale', cue: 'Breathe in and open: lean back, legs long, feet stay off the floor.', w: 0.45 },
    { id: 'reset', label: 'Hover', end: 4.3, cue: 'Hover in the open V; repeat.', w: 0.45 },
  ],
  mistakes: [['Feet touching down between reps', 'Keep the legs hovering.'], ['Rounding hard and collapsing', 'Chest up as you lean back.'], ['Ball dropping into the lap', 'Hold it in front of the chest.'], ['Rushing', 'Control the open phase.']],
  kin: [['Trunk', 'From about 45 degrees reclined to about 20 degrees (standard coaching)', []], ['Hips', 'Hips and knees flex together to the tuck (standard coaching); hip flexor activity in V-type sit-ups (Escamilla 2006)', ['escamilla2006']], ['Base', 'Balanced on the dome, unstable base (Behm 2010)', ['behm2010']], ['Load', 'Medicine ball held at arm\'s length in front of the chest', []]],
  safety: { cautions: ['Advanced balance exercise; master the floor version first.'], modify: ['Without the ball, hands on the dome behind you.'], regressions: ['V crunch on the floor.'], progressions: ['Heavier ball.'] },
  act: { core: [0.45, 0.85], hip_flexors_r: [0.35, 0.7], hip_flexors_l: [0.35, 0.7], obliques_r: [0.25, 0.45], obliques_l: [0.25, 0.45], quads_r: [0.2, 0.3], quads_l: [0.2, 0.3], ant_deltoid_r: [0.2, 0.3], ant_deltoid_l: [0.2, 0.3] },
  props: [],
  checks: {},
});
const bs = F.bosuS({ x: 0 }), BALL = 22, ball = G.medBall({ d: BALL });
const OPEN = { pitch: 45, hip: 64, knee: 8, l5: 4, t12: 4, t6: 2, neck: 6, a: 95, reach: 46 }, CLOSED = { pitch: 22, hip: 118, knee: 112, l5: 10, t12: 14, t6: 12, neck: 18, a: 80, reach: 48 };
let g = { plane: 80, elev: 80, axial: 0, elbow: 30, pron: 0, flex: 0, dev: 0 }, worst = 0;
function poseAt(f) {
  const o = B7.mix(OPEN, CLOSED, f);
  let p = F.seatedOn(bs, -2, o); const W = L.fk(p);
  p = B7.armsBall(p, F.chestPoint(W, o.a, o.reach), BALL + 3, { side: V.norm(V.sub(W.shoulder_r.p, W.shoulder_l.p)), gR: g });
  g = B7.gOf(p, 'r'); worst = Math.max(worst, p.__err || 0); return p;
}
const { poses, keyframes } = G.rep(poseAt, { rest: 0.6, top: 1.8, hold: 2.2, back: 3.8, end: 4.3 });
const ex = F.H.module_(meta, [], poses, keyframes);
ex.props = [bs.prop, ball];
const P = F.probes();
F.finish(ex, { measure: 'hipFlexion', probe: (W) => { P.add('seat', Math.min(F.gapTo(W, bs, 'buttock_r'), F.gapTo(W, bs, 'pelvis'))); P.add('dome', GA.ballClear(W, bs, { skip: /^(buttock|pelvis)/ }).d); P.add('ballBody', G.medBallClear(W, ball).d); P.add('width', G.medBallAt(W, ball).width); P.add('feet', Math.min(H.bottomOf(W, 'foot_r'), H.bottomOf(W, 'foot_l'))); },
  log: () => P.str() + ` armErr ${worst.toFixed(2)}`, gates: () => [[P.o.seat[1] > 1, 'seat off the dome'], [P.o.dome[0] < -1, 'body into the dome'], [P.o.ballBody[0] < -1, 'ball into the body'], [P.o.width[1] - P.o.width[0] > 1.5, 'hands leave the ball'], [P.o.feet[0] < 2, 'feet touch the floor'], [worst > 1.2, 'arm solve misses']] });
