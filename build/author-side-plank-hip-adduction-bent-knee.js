// Side Plank Hip Adduction (bent knee): the Copenhagen
// adductor plank (short lever). Forearm side plank, right side down (the player mirrors), the top (left) leg up on a flat
// bench: the inner knee and shin rest on the pad with the knee bent about 90 degrees. The top leg's adductors
// hold the body up; the bottom (right) leg hangs toward the floor, then lifts up under the bench until it touches the
// underside of the pad, and lowers again (twice per loop). Contacts: right forearm (elbow kept on its point by the root
// solve) and the left leg on the bench; the bottom leg is free and channel-driven. Built on families/b8-52 copenhagen().
const F = require('./families/b7-38');
const { L, r1 } = F;
const MB = require('./families/b7-38-meta');
const K = require('./families/b8-52');
const BENT = true;
const ID = 'side-plank-hip-adduction-bent-knee';
const SAFETY = { cautions: ['Groin (adductor) strain or pubic pain: stop; use the bent-knee version or skip.', 'Shoulder pain on the supporting side: skip.'], modify: BENT ? ['Shorter holds; smaller lifts of the bottom leg.'] : ['Bend the top knee and rest the knee on the bench (bent-knee version).'], regressions: BENT ? ['Side-lying hip adduction on the floor.', 'Bent-knee Copenhagen hold without the bottom leg lift.'] : ['Bent-knee side plank hip adduction.'], progressions: BENT ? ['Straight-leg (long lever) side plank hip adduction.'] : ['Longer holds; slower lifts.', 'Ankle weight on the bottom leg.'] };
const meta = MB.build({
  id: ID, name: 'Side Plank Hip Adduction (bent knee)', url: K.GV(12541, 'side-plank-hip-adduction-bent-knee'),
  aliases: BENT ? ['Bent-knee Copenhagen plank', 'Short-lever Copenhagen adduction', 'Copenhagen side plank (knee on bench)'] : ['Copenhagen plank', 'Copenhagen adduction', 'Long-lever Copenhagen side plank'],
  bodyPart: 'Hips (adductors)', secondary: ['Waist (obliques)', 'Shoulder (supporting side)'], difficulty: BENT ? 'Intermediate' : 'Advanced', equipment: ['Flat bench', 'Exercise mat (optional)'],
  mechanics: 'Isometric side plank on the top leg with dynamic hip adduction of the bottom leg', plane: 'Frontal', laterality: 'Unilateral (one side at a time)', side: 'right',
  muscles: { target: ['adductors_l', 'adductors_r', 'obliques_r'], synergist: ['core', 'glute_med_r', 'obliques_l'], stabilizer: ['serratus_r', 'ant_deltoid_r', 'post_deltoid_r', 'lats_r', 'quads_l', 'hamstrings_l'] },
  notes: { adductors_l: 'The top leg on the bench carries the body: its adductors hold the pelvis up (Copenhagen adduction, clinical opinion).', adductors_r: 'Lift the bottom leg up to the bench against gravity (clinical opinion).', obliques_r: 'Bottom-side obliques hold the trunk in the side plank (side bridge: Escamilla 2016).' },
  breathing: { pattern: 'Exhale as the bottom leg lifts, inhale as it lowers; keep breathing through the hold.', cadence: 'One breath per lift' },
  rx: { sets: '2-3 per side', reps: BENT ? '6-10 lifts per side' : '4-8 lifts per side', tempo: '1 s up, 0.5 s hold, 1 s down', frequency: '2 times a week', progression: BENT ? 'Straight-leg version' : 'Longer holds, then an ankle weight' },
  phases: [
    ['setup', 'Side plank on the bench', 0.8, 'natural', BENT ? 'Forearm under the shoulder, top knee and shin on the bench, hips up in one line, bottom leg hanging down.' : 'Forearm under the shoulder, top foot on the bench, hips up in one line, bottom leg hanging down.'],
    ['lift', 'Bottom leg up', 1.0, 'exhale', 'Squeeze the top leg down into the bench and lift the bottom leg up to touch the underside.'],
    ['hold', 'Hold', 0.4, 'natural', 'Hold, hips high, body in one line.'],
    ['lower', 'Bottom leg down', 1.0, 'inhale', 'Lower the bottom leg with control toward the floor, hips staying up.'],
    ['lift2', 'Bottom leg up', 1.0, 'exhale', 'Squeeze the top leg down into the bench and lift the bottom leg up to touch the underside.'],
    ['hold2', 'Hold', 0.4, 'natural', 'Hold, hips high, body in one line.'],
    ['lower2', 'Bottom leg down', 1.0, 'inhale', 'Lower the bottom leg with control; finish the set, then switch sides.'],
    ['rest', 'Hold', 0.4, 'natural', 'Lower the bottom leg with control; finish the set, then switch sides.'],
  ],
  tracks: { w: [0.6, 0.6, 0.9, 0.95, 0.65, 0.9, 0.95, 0.65, 0.6], leg: [0.1, 0.1, 0.9, 1, 0.2, 0.9, 1, 0.2, 0.1] },
  act: { adductors_l: [0.3, 0.75], adductors_r: [0.05, 0.6, 'leg'], obliques_r: [0.2, 0.55], obliques_l: [0.1, 0.3], core: [0.15, 0.4], glute_med_r: [0.1, 0.3], serratus_r: [0.1, 0.35], ant_deltoid_r: [0.08, 0.25], post_deltoid_r: [0.08, 0.25], lats_r: [0.06, 0.2], quads_l: [0.08, 0.2], hamstrings_l: [0.06, 0.18] },
  mistakes: [['Hips sagging toward the floor', 'Press the top leg down into the bench and keep the hips high.'], ['Rolling the chest toward the floor', 'Keep the hips and shoulders stacked.'], ['Swinging the bottom leg up', 'Lift and lower it slowly; touch the bench lightly.']],
  kin: [['Body line', 'Straight line from head through hips to the top leg (clinical opinion)'], ['Top leg', BENT ? 'Knee bent about 90 degrees, inner knee and shin on the bench (clinical opinion)' : 'Straight, inner foot and ankle on the bench (clinical opinion)'], ['Bottom leg', 'Lifts from hanging toward the floor up to the underside of the bench (hip adduction, clinical opinion)'], ['Support', 'Elbow directly under the shoulder (clinical opinion)'], ['Tempo', 'About 1 s up, a short hold, 1 s down (clinical opinion)']],
  sources: ['escamilla2016'], safety: SAFETY,
  guides: [{ id: 'legPath', kind: 'path', joint: 'ankle_r', from: 0.8, to: 1.8, label: 'Bottom leg lifts to the bench' }],
  checks: { plantedContacts: ['arm_r', 'leg_l'] },
  props: [],
  camera: { default: 'front', presets: { front: { yaw: 72, pitch: 38, label: 'Front' }, threeQuarter: { yaw: 42, pitch: 30, label: '3/4' }, side: { yaw: 0, pitch: 4, label: 'Side' }, back: { yaw: -60, pitch: 30, label: 'Back' }, top: { yaw: 20, pitch: 72, label: 'Top' } } },
});
const R = K.copenhagen(meta, { bent: BENT });
const { ex, S, Wd, Wu, ph } = R;
const sw = F.P.sweep(ex, [{ joint: 'elbow_r', p: S.E }]);
const V = L.V;
const line = (W) => { const m2 = (a, b) => V.scale(V.add(W[a].p, W[b].p), 0.5); return V.angle(V.sub(m2('shoulder_r', 'shoulder_l'), W.pelvis.p), V.sub(W.pelvis.p, W.knee_l.p)); };
const set = F.H.setKin(ex);
set('Body line', 'setup', `${F.deg(line(Wd))} off straight (shoulders to pelvis to top knee); pelvis ${r1(S.lowHip(Wd))} cm off the floor`); set('Body line', 'peak', 'Unchanged through the leg lifts');
set('Top leg', 'setup', BENT ? `Knee ${F.deg(F.P.kneeAngle(Wd, 'l'))}, shin on the ${42} cm bench` : `Straight (knee ${F.deg(F.P.kneeAngle(Wd, 'l'))}), foot on the 42 cm bench`); set('Top leg', 'peak', 'Unchanged (planted on the bench)');
set('Bottom leg', 'setup', `Hanging: hip abduction ${F.deg(R.dn)}, foot ${r1(R.footDown)} cm off the floor`); set('Bottom leg', 'peak', `Lifted to hip abduction ${F.deg(R.up)}, ${r1(R.gapUp)} cm under the pad`);
set('Support', 'setup', 'Elbow on the mat under the shoulder'); set('Support', 'peak', `Unchanged (elbow drift ${sw.drift} cm)`);
set('Tempo', 'setup', `${ph.setup} s hold`); set('Tempo', 'peak', 'Two lifts: 1 s up, 0.4 s hold, 1 s down');
F.finish(ex, ID, { measure: 'rootTravel', bad: [sw.drift > 0.4 && `elbow drifts ${sw.drift}`, R.box.d < -0.8 && `body into the bench ${JSON.stringify(R.box)}`] });
console.log('  dn', R.dn, 'up', R.up, 'gapUp', r1(R.gapUp), 'footDown', r1(R.footDown), 'box', JSON.stringify(R.box), 'drift', sw.drift, 'root', JSON.stringify(S.hold.root));
