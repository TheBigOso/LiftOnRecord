// Supine leg curls with the heels in suspension foot cradles, one leg at a time (b8-48 heelCurl, from b7-18 heelBridge):
// lying on the back, heels in cradles hanging from a pull-up bar above the feet, palms on the floor beside the hips, hips
// lifted. Each key solves root x / y / pitch and the neck so the upper back rests on the floor and the head on the mat,
// with the strapped heels on their strap spheres. Three variants:
// 
//  - suspender-hamstring-runner: hips held high, the legs "run": one heel pulls in while the other
//    pushes out, alternating at a steady rhythm.
//  - ring-alternate-reverse-curl: hips lifted, one heel curls in and back out with a short squeeze
//    while the other leg stays long in its strap, then the other side; slow and controlled.
//  - ring-single-leg-curl-with-towel: only the right heel is in a cradle; the left leg is held up in a
//    tabletop; a folded towel lies under the upper back; the right heel curls in and out (authored on the right).
const L = require('./lib');
const { V, R, r1 } = L;
const H = require('./families/hips');
const K = require('./families/b7-18');
const F = require('./families/b7-17');
const P = require('./families/b8-48');
const ID = process.env.B848_ID || 'suspender-hamstring-runner';
const RUN = ID === 'suspender-hamstring-runner', SINGLE = ID === 'ring-single-leg-curl-with-towel';
const ENV = (k, d) => +(process.env[k] ?? d);

const common = {
  id: ID, equipment: [SINGLE ? 'Gymnastic rings (foot cradle)' : RUN ? 'Suspension trainer (foot cradles)' : 'Gymnastic rings (foot cradles)', 'Pull-up bar (anchor)', ...(SINGLE ? ['Towel'] : [])],
  mechanics: 'Compound (knee flexion with hip extension)', plane: 'Sagittal', cam: 'side', difficulty: SINGLE ? 'Advanced' : 'Intermediate',
  muscles: { target: ['hamstrings*'], synergist: ['glute_max*', 'calves*'], stabilizer: ['spinal_extensors*', 'core', 'obliques*', 'triceps*'] },
  notes: { hamstrings: 'Bend the knee and hold the hips up (McAllister 2014).', glute_max: 'Keep the hips lifted.', calves: 'Help bend the knee.', spinal_extensors: 'Hold the bridge.', core: 'Keeps the pelvis level as the legs move.', obliques: 'Stop the pelvis rotating as one leg works.', triceps: 'Press the arms into the floor for balance.' },
  sources: ['mcallister2014', 'bourne2017'],
  checks: { plantedContacts: ['arm_r', 'arm_l'], stillJoints: [] },
  safety: { cautions: ['Check the anchor and the straps before each set.', 'Hamstring cramp: lower the hips and rest (clinical opinion).'], modify: ['Hips on the floor.'], regressions: ['Both heels together (suspension leg curl).'], progressions: ['Slower lowering.', 'Single-leg curls.'] },
};
const spec = RUN ? {
  name: 'Suspender Hamstring Runner', url: '', side: 'bilateral', laterality: 'Alternating',
  aliases: ['Suspension hamstring runner', 'TRX hamstring runner', 'Suspended alternating leg curl'], bodyPart: 'Thighs (hamstrings)', secondary: ['Glutes', 'Core'],
  breathing: ['Breathe steadily with the rhythm.', 'About 0.7 s per stride'],
  rx: { sets: '3', reps: '10-20 strides per leg', tempo: 'steady', progression: 'More strides, hips higher' },
  phases: [
    { id: 'setup', label: 'Bridge', end: 0.6, cue: 'Heels in the cradles, hips lifted, palms down beside the hips.', w: 0.4 },
    { id: 'stride1', label: 'Right in', end: 1.3, breath: 'exhale', cue: 'Pull the right heel in as the left pushes out.', w: 0.9 },
    { id: 'stride2', label: 'Left in', end: 2.0, breath: 'inhale', cue: 'Switch: left heel in, right heel out; hips stay high.', w: 0.9 },
    { id: 'stride3', label: 'Right in', end: 2.7, breath: 'exhale', cue: 'Keep the rhythm; the pelvis stays level.', w: 0.9 },
    { id: 'stride4', label: 'Left in', end: 3.4, breath: 'inhale', cue: 'Keep the hips high and the straps still.', w: 0.9 },
    { id: 'reset', label: 'Bridge', end: 4.0, cue: 'Both legs long; repeat.', w: 0.4 },
  ],
  mistakes: [['Hips dropping', 'Keep pushing the hips up throughout.'], ['Pelvis rocking side to side', 'Brace and keep the hips level.'], ['Feet swinging wide', 'Pull straight in and push straight out.'], ['Rushing', 'Keep each stride controlled.']],
  kin: [['Knee flexion', 'Each knee bends to about 100 degrees as the other straightens (standard technique)', []], ['Hip', 'Hips stay lifted off the floor throughout (McAllister 2014)', ['mcallister2014']], ['Straps', 'Each heel moves on its strap arc (geometry)', []]],
} : SINGLE ? {
  name: 'Ring Single Leg Curl with towel', url: '', side: 'right', laterality: 'Unilateral',
  aliases: ['Single-leg ring hamstring curl', 'One-leg suspension leg curl', 'Ring single leg curl'], bodyPart: 'Thighs (hamstrings)', secondary: ['Glutes', 'Core'],
  breathing: ['Breathe out as the heel pulls in, breathe in as the leg straightens.', 'About 1.2 s in, short squeeze, 2 s out'],
  rx: { sets: '3', reps: '6-10 per leg', tempo: '1-1-2-0', progression: 'Slower lowering' },
  phases: [
    { id: 'setup', label: 'Bridge', end: 0.6, cue: 'Right heel in the cradle, left leg up in a tabletop, towel under the upper back, hips lifted.', w: 0.4 },
    { id: 'curl', label: 'Curl in', end: 1.8, breath: 'exhale', cue: 'Pull the right heel in toward the hips, hips staying up.', w: 1 },
    { id: 'squeeze', label: 'Squeeze', end: 2.2, breath: 'hold', cue: 'Squeeze the hamstring; pelvis level.', w: 0.95 },
    { id: 'extend', label: 'Extend', end: 4.2, breath: 'inhale', cue: 'Push the heel back out slowly to a long leg.', w: 0.5 },
    { id: 'reset', label: 'Bridge', end: 4.7, cue: 'Hips up; repeat, then switch legs.', w: 0.4 },
  ],
  mistakes: [['Hips dropping as the leg extends', 'Keep the hips up until the leg is long.'], ['Pelvis twisting toward the free leg', 'Keep both hip bones level.'], ['Free leg swinging', 'Hold it still in the tabletop.'], ['Rushing the lowering', 'Take about 2 s out.']],
  kin: [['Knee flexion', 'Right knee bends to about 100-110 degrees (standard technique)', []], ['Hip', 'Hips lifted throughout (McAllister 2014)', ['mcallister2014']], ['Straps', 'One strap; the heel moves on its strap arc (geometry)', []], ['Free leg', 'Left hip and knee at about 90 degrees (standard technique)', []]],
} : {
  name: 'Ring Alternate Reverse Curl', url: '', side: 'bilateral', laterality: 'Alternating',
  aliases: ['Ring alternating leg curl', 'Alternating straight-hip ring curl', 'Ring alternate hamstring curl'], bodyPart: 'Hips (glutes and hamstrings)', secondary: ['Hamstrings', 'Core'],
  muscles: { target: ['hamstrings*', 'glute_max*'], synergist: ['calves*'], stabilizer: ['spinal_extensors*', 'core', 'obliques*', 'triceps*'] },
  breathing: ['Breathe out as each heel pulls in, breathe in as it goes back out.', 'About 1 s in, short squeeze, 1.3 s out per leg'],
  rx: { sets: '3', reps: '6-10 per leg', tempo: '1-1-2-0', progression: 'Slower lowering, then single-leg curls' },
  phases: [
    { id: 'setup', label: 'Bridge', end: 0.6, cue: 'Heels in the cradles, hips lifted, palms down beside the hips.', w: 0.4 },
    { id: 'curlR', label: 'Right in', end: 1.6, breath: 'exhale', cue: 'Curl the right heel in toward the hips; keep the hips up and level.', w: 1 },
    { id: 'outR', label: 'Right out', end: 2.9, breath: 'inhale', cue: 'Push the right heel back out under control.', w: 0.5 },
    { id: 'curlL', label: 'Left in', end: 3.9, breath: 'exhale', cue: 'Curl the left heel in, hips up.', w: 1 },
    { id: 'outL', label: 'Left out', end: 5.2, breath: 'inhale', cue: 'Push the left heel back out.', w: 0.5 },
    { id: 'reset', label: 'Bridge', end: 5.6, cue: 'Body straight; repeat.', w: 0.4 },
  ],
  mistakes: [['Hips dropping as the heel comes in', 'Keep driving the hips up.'], ['Pelvis rocking', 'Brace and keep the hips level.'], ['Straight leg drifting', 'Keep it long in its strap.'], ['Dropping fast', 'Push the heel out over about 1-2 s.']],
  kin: [['Knee flexion', 'Working knee bends to about 90-100 degrees (standard technique)', []], ['Hip', 'Hips stay lifted off the floor; the straight leg stays long (McAllister 2014)', ['mcallister2014']], ['Straps', 'Each heel moves on its strap arc (geometry)', []]],
};
const meta = F.meta(Object.assign({}, common, spec));
const HC = P.heelCurl({ hc: ENV('HC', 38), dx: ENV('DX', -14) });
const poses = {}, costs = {};
const put = (name, q) => { costs[name] = +q.__cost.toFixed(3); delete q.__cost; poses[name] = q; return q; };
const straight = { hip: 0, knee: 0 };
let keyframes, sides = ['r', 'l'];
const at = (id, f) => { const p = meta.timeline.phases.find((x) => x.id === id); return +(p.start + (p.end - p.start) * f).toFixed(3); };
if (SINGLE) {
  sides = ['r'];
  const KN = ENV('KNEE', 108), HP = ENV('HIP', 34), free = { hip: 88, knee: 88, ankle: 0, abd: 2 };
  const FS = [0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.88, 1]; let prev = null;
  FS.forEach((f, i) => { prev = put(`p${i}`, HC.legKey({ r: { hip: HP * f, knee: KN * f }, l: free }, prev, { sides: ['r'] })); });
  keyframes = K.downUp(meta, FS, ['curl', 'squeeze', 'extend']).keyframes;
} else if (RUN) {
  const KN = ENV('KNEE', 100), HP = ENV('HIP', 45), AS = [1, 0.75, 0.5, 0.25, 0];
  put('p0', HC.legKey({ r: straight, l: straight }, null));
  put('rh', HC.legKey({ r: { hip: HP / 2, knee: KN / 2 }, l: straight }, poses.p0, { free: 'l' }));
  let prev = put('A0', HC.legKey({ r: { hip: HP, knee: KN }, l: straight }, poses.rh, { free: 'l' }));
  AS.forEach((a, i) => { if (!i) return; prev = put(`A${i}`, HC.legKey({ r: { hip: HP * a, knee: KN * a }, l: { hip: HP * (1 - a), knee: KN * (1 - a) } }, prev, { free: a >= 0.5 ? 'l' : 'r' })); });
  put('lh', HC.legKey({ r: straight, l: { hip: HP / 2, knee: KN / 2 } }, poses.A4, { free: 'r' }));
  keyframes = [{ t: 0, pose: 'p0' }, { t: at('setup', 1), pose: 'p0' }, { t: at('stride1', 0.5), pose: 'rh' }, { t: at('stride1', 1), pose: 'A0' }];
  const seq = (id, names) => names.forEach((n, i) => keyframes.push({ t: at(id, (i + 1) / names.length), pose: n }));
  seq('stride2', ['A1', 'A2', 'A3', 'A4']); seq('stride3', ['A3', 'A2', 'A1', 'A0']); seq('stride4', ['A1', 'A2', 'A3', 'A4']); seq('reset', ['lh', 'p0']);
} else {
  const KN = ENV('KNEE', 95), HPA = ENV('HIP', 30), FS = [0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 0.875, 1];
  put('p0', HC.legKey({ r: straight, l: straight }, null));
  let prev = poses.p0;
  FS.forEach((f, i) => { prev = put(`r${i + 1}`, HC.legKey({ r: { hip: HPA * f, knee: KN * f }, l: straight }, prev, { free: 'l' })); });
  prev = poses.p0;
  FS.forEach((f, i) => { prev = put(`l${i + 1}`, HC.legKey({ r: straight, l: { hip: HPA * f, knee: KN * f } }, prev, { free: 'r' })); });
  keyframes = [{ t: 0, pose: 'p0' }, { t: at('setup', 1), pose: 'p0' }];
  for (const [s, cin, cout] of [['r', 'curlR', 'outR'], ['l', 'curlL', 'outL']]) {
    keyframes.push({ t: at(cin, 0.06), pose: 'p0' });
    FS.forEach((f, i) => keyframes.push({ t: at(cin, 0.12 + K.inv(f) * 0.73), pose: `${s}${i + 1}` }));
    keyframes.push({ t: at(cin, 1), pose: `${s}${FS.length}` });
    for (let i = FS.length - 2; i >= 0; i--) keyframes.push({ t: at(cout, K.inv(1 - FS[i])), pose: `${s}${i + 1}` });
    keyframes.push({ t: at(cout, 1), pose: 'p0' });
  }
  keyframes.push({ t: meta.timeline.duration, pose: 'p0' });
}
K.wrapAll(poses);
const ex = H.module_(meta, HC.contacts, poses, keyframes);
const bar = require('./families/equip').pullupBar({ x: HC.anchors.r[0], height: HC.anchors.r[1] + 1.6, width: 120 });
const cr = HC.cradles();
ex.props = [bar.prop, ...(SINGLE ? [cr[0]] : cr)];
if (SINGLE) { const W0 = L.fk(poses.p0, HC.contacts); ex.props.push({ id: 'towel', kind: 'mat', center: [r1(W0.shoulder_r.p[0] + 4), 0, 0], size: [40, 1, 55] }); }
const tl = R.buildTimeline(ex), Ws = [];
for (let i = 0; i <= 200; i++) Ws.push(R.evalPose(L.rig, tl.pose((i / 200) * ex.timeline.duration), HC.contacts));
const cl = HC.loop2(Ws, sides), rep = H.loopReport(ex, { planted: ['arm_r', 'arm_l'] });
const kmax = Math.max(...Ws.map((W) => H.kneeOf(W, 'r'))), hips = Ws.map((W) => W.pelvis.p[1]);
const W0 = L.fk(poses.p0, HC.contacts);
const set = H.setKin(ex);
set('Knee flexion', 'setup', `≈${Math.round(H.kneeOf(W0, 'r'))}° (legs long)`); set('Knee flexion', 'peak', `≈${Math.round(kmax)}° on the working leg`);
set('Hip', 'setup', `Pelvis ${r1(W0.pelvis.p[1])} cm up`); set('Hip', 'peak', `Pelvis ${r1(Math.min(...hips))}-${r1(Math.max(...hips))} cm up through the set`);
set('Straps', 'setup', `${SINGLE ? 'One strap' : 'One strap per foot'}, ${r1(HC.Ls)} cm from anchors ${HC.anchors.r[1]} cm up`); set('Straps', 'peak', `Strap length ${cl.len[0]}-${cl.len[1]} cm; at least ${cl.clear.d} cm off the body`);
if (SINGLE) { set('Free leg', 'setup', 'Left hip and knee about 88 degrees'); set('Free leg', 'peak', 'Held still'); }
K.measureFit(ex, 'kneeFlexion', 6);
const fails = [];
if (cl.len[1] - cl.len[0] > 1.5) fails.push(`straps change length ${cl.len}`);
if (cl.clear.d < 0) fails.push(`strap through the body ${JSON.stringify(cl.clear)}`);
if (rep.slide > 0.05) fails.push(`hands slide ${rep.slide}`);
if (rep.floor < -0.5) fails.push(`below the floor ${JSON.stringify(rep.floorAt)}`);
if (Math.max(...Object.values(costs)) > 0.5) fails.push(`keys not solved ${JSON.stringify(costs)}`);
console.log(`${ID}: wrote ${L.write(ex)}\n  ${JSON.stringify({ costs, cl, kmax: r1(kmax), hips: [r1(Math.min(...hips)), r1(Math.max(...hips))], rep: { floor: rep.floor, at: rep.floorAt, slide: rep.slide } })}`);
K.report(ID, fails);
