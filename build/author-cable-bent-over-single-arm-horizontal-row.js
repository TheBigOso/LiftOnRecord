// Cable Bent Over Single Arm Horizontal Row: standing facing
// a low pulley, feet about hip width (planted leg contacts), knees bent about 25 degrees, hip hinge with a flat back until
// the trunk is about 35 degrees above level; the left hand is braced on the front of the left thigh above the knee. The
// right hand holds a D-handle (cable attachment 'handle', overhand) on the cable from a pulley low in front. From the arm
// long toward the pulley with the shoulder blade forward, the elbow is rowed out to the side and up (upper arm about square
// to the trunk, a horizontal row for the upper back and rear shoulder rather than the lats), the handle finishing beside
// the chest and the shoulder blade drawn back; the trunk, legs and bracing arm stay still. authoredSide 'right' (the
// player mirrors it). Built like author-cable-bent-over-single-arm-row.js; family b7-04.js.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const EQ = require('./families/equip');
const C = require('./families/eq-cable');
const F = require('./families/b3-shoulders');
const B3 = require('./families/b3-back');
const B = require('./families/b5-cablepull');
const X = require('./families/b6-08');
const M = require('./families/b7-04');

const SPEC = {
  id: 'cable-bent-over-single-arm-horizontal-row', name: 'Cable Bent Over Single Arm Horizontal Row', aliases: ['Bent-over one-arm cable wide row', 'Single-arm cable rear-delt row', 'Elbow-out one-arm cable row'],
  ref: M.gv(23272, 'cable-bent-over-single-arm-horizontal-row-male', 'Cable Bent Over Single Arm Horizontal Row'),
  bodyPart: 'Back (upper back, rear shoulder)', secondary: ['Shoulders (rear deltoid)', 'Upper arms (biceps)'], difficulty: 'Intermediate',
  mechanics: 'Compound (horizontal abduction of the shoulder, scapular retraction, elbow flexion)', plane: 'Transverse', laterality: 'Unilateral', side: 'right',
  equipment: ['Cable machine (low pulley)', 'D-handle'],
  muscles: { target: ['rhomboids_midtrap_r', 'post_deltoid_r'], synergist: ['lats_r', 'infraspinatus_r', 'biceps_r', 'forearm_flexors_r'], stabilizer: ['spinal_extensors*', 'core', 'glute_max*', 'hamstrings*', 'triceps_l'], lengthened: ['rhomboids_midtrap_r'] },
  notes: { rhomboids_midtrap_r: 'Prime movers: draw the shoulder blade back toward the spine.', post_deltoid_r: 'Pulls the flared upper arm back (horizontal abduction).', lats_r: 'Helps at the start of the pull.', infraspinatus_r: 'Steadies the shoulder as the elbow flares.', biceps_r: 'Bends the elbow.', forearm_flexors_r: 'Grip the handle.', spinal_extensors: 'Hold the flat back in the hinge.', core: 'Stops the trunk twisting toward the pull.', glute_max: 'Hold the hips back.', hamstrings: 'Hold the hips back.', triceps_l: 'The bracing arm pushes on the thigh.' },
  breathing: ['Breathe out as you row, breathe in as the arm reaches back.', 'About 1.2 s pull, short squeeze, about 2 s return'],
  rx: ['3-4', '10-15 per side', '1.2-0.4-2-0.5 (pull-squeeze-return-stretch, seconds)', '1-3 times a week', 'Add reps, then load'],
  sources: ['fenwick2009', 'schoenfeld2013'],
  phases: M.PULL([
    'Face the low pulley, hinge at the hips to about 35 degrees above level with a flat back, knees bent, left hand on the left thigh; hold the handle overhand, arm long toward the pulley.',
    'Breathe out; draw the shoulder blade back and row the elbow out to the side and up, handle toward the chest.',
    'Elbow out at about shoulder level relative to the trunk, shoulder blade squeezed back; trunk still.',
    'Breathe in and let the arm reach back toward the pulley under control.',
    'Let the shoulder blade slide forward for a full stretch, then row again.',
  ], { t: [0.5, 1.2, 0.4, 2.0, 0.5], labels: ['Arm long', 'Row', 'Squeeze', 'Return', 'Stretch'] }),
  mistakes: [['Twisting the trunk open to row', 'Keep the chest square to the floor; only the arm moves.'], ['Tucking the elbow (turning it into a lat row)', 'Keep the elbow out, upper arm about square to the trunk.'], ['Rounding the back', 'Hinge from the hips with a flat back.'], ['Shrugging toward the ear', 'Pull the shoulder blade back and down.']],
  kin: [['Trunk lean', 'Hinged to about 30-45 degrees above level with a neutral spine (clinical opinion; rowing postures and spine load, Fenwick 2009)', ['fenwick2009']], ['Elbow flexion', 'From nearly straight to about 90 degrees (clinical opinion)'],
    ['Shoulder extension', 'Elbow out, upper arm about 70-90 degrees from the trunk; a wide, pronated pull favours the rear deltoid (Schoenfeld 2013)', ['schoenfeld2013']], ['Shoulder blade', 'From protracted to retracted (clinical opinion)'], ['Bracing arm', 'Free hand on the thigh above the knee (clinical opinion)'], ['Tempo', 'Controlled, about 1 s pull and 2 s return (clinical opinion)']],
  safety: { cautions: ['Stop if sharp pain, numbness or tingling occurs.', 'Back pain: keep the hinge shallower and brace on the thigh.'], modify: ['Less hinge (about 45 degrees above level) if the hamstrings or back are tight.'], regressions: ['Lighter load.', 'Chest-supported row.'], progressions: ['Pause 1 s in the squeeze.', 'Slower 3 s return.'] },
  camera: 'threeQuarter', planted: ['leg_r', 'leg_l'], measure: 'trunkFlexion',
  guides: [{ id: 'elbowPath', kind: 'path', joint: 'elbow_r', from: 0.5, to: 1.7, label: 'Elbow out and up' }],
};

const ID = 'cable-bent-over-single-arm-horizontal-row';
const meta = M.meta(SPEC);
const ENV = (k, v) => +(process.env[k] ?? v);
const TRUNK = ENV('TRUNK', 35), REACH = L.reach(12) + 7;
const hb = F.hinge({ stance: 13, knee: 25, trunk: TRUNK }), contacts = hb.contacts;
// left hand braced on the front of the left thigh just above the knee (solved as the mirrored right arm, then copied)
function braceLeft(p) {
  const W = L.fk(p, contacts), Hp = W.hip_l.p, K = W.knee_l.p, dir = V.norm(V.sub(K, Hp));
  const up = V.norm(V.sub([0, 1, 0], V.scale(dir, dir[1])));
  const spot = V.add(V.lerp(Hp, K, ENV('HK', 0.7)), V.scale(up, ENV('HU', 8.5)));
  const tgt = [spot[0], spot[1], -spot[2]], palm = V.scale([up[0], up[1], -up[2]], -1), thumb = V.norm(V.cross(palm, [dir[0], dir[1], -dir[2]]));
  const SCL = { protract: 8, elevate: 2 }, pm = clone(p); pm.ch.sc_r = clone(SCL);
  const q = B3.holdArm(pm, tgt, { palm, axis: V.scale(thumb, -1), dirW: 0.6, minElev: 2, guesses: [[60, 50, 0, 15, 0], [80, 60, 20, 20, 30], [40, 40, -20, 10, -30], [0, 20, 0, 15, 90], [20, 25, 0, 20, 0]] });
  const out = clone(p);
  for (const j of ['shoulder', 'elbow', 'wrist']) out.ch[`${j}_l`] = clone(q.ch[`${j}_r`]);
  out.ch.sc_l = clone(SCL);
  return { pose: out, err: +V.len(V.sub(L.fk(out, contacts).wrist_l.p, spot)).toFixed(2) };
}
const braced = braceLeft(hb.pose), base = braced.pose;
const trunkAt = (f, k) => { const p = clone(base); p.ch.sc_r = { protract: r1(14 - 28 * k), elevate: r1(2 - 4 * k) }; return p; };
const W0 = L.fk(trunkAt(0, 0), contacts), W1 = L.fk(trunkAt(1, 1), contacts), S0 = W0.shoulder_r.p;
const ANCHOR = [r1(S0[0] + ENV('AX', 95)), ENV('AY', 22), r1(S0[2] - 2)];
const G0 = V.add(S0, V.scale(V.norm(V.sub(ANCHOR, S0)), REACH));
// finish: elbow flared out to the side and up (upper arm about square to the trunk), the handle under it beside the chest
const D1 = V.norm([ENV('EX', -0.15), ENV('EY', 0.45), ENV('EZ', 0.88)]), E1 = V.add(W1.shoulder_r.p, V.scale(D1, L.UA));
const G1 = V.add(E1, [ENV('GX', 12), ENV('GY', -22), ENV('GZ', -3)]).map(r1);
const D0 = V.norm(V.sub(G0, S0));
const { poses, err, names } = X.pullKeys2({
  contacts, trunkAt, mirror: false, guess: { plane: 60, elev: 95, axial: 0, pron: 160, flex: 10 }, wAxial: 0.02, reverse: false,
  gripAt: (f, k) => B.lerpV(G0, G1, k),
  elbowAt: (f, k, W) => V.add(W.shoulder_r.p, V.scale(V.norm(B.lerpV(D0, D1, k)), L.UA)), wElbowAt: (k) => ENV('W0', 0.1) + ENV('W1', 0.3) * k,
  palmAt: (f, k, W) => V.norm(B.lerpV([-0.3, -0.95, 0], [-0.75, -0.6, -0.2], k)), wPalm: ENV('WP', 1), wFlex: ENV('WF', 0.5),
});
const keyframes = B.pullFrames(meta, names, { go: 'pull', hold: 'squeeze', back: 'return', rest: 'reset' });

const ex = H.module_(meta, contacts, poses, keyframes);
ex.props = [EQ.cableTower(ANCHOR, { offset: [8, 0] }), { id: 'handle', kind: 'cable', attachment: 'handle', anchor: ANCHOR, attach: { joint: 'wrist_r' } }];

// loop checks: feet, floor, jumps, the cable clear of the body (only the right hand / forearm skipped), the handle clear
// of the body, the left hand on the thigh, the trunk still
const SKIP_R = /^(hand|thumb|forearm)_r$/;
const rep = C.scan(ex, { line: (W) => [ANCHOR, EQ.attachPoint(W, { side: 'r' })], lineSkip: SKIP_R });
let handClr = { d: 1e9 }, trunkDrift = 0;
H.loopReport(ex, { probe: (W, pz, t) => {
  const gp = EQ.gripPoint(W, 'r').p;
  for (const id of ['abdomen', 'pelvis', 'ribcage', 'thigh_r', 'quad_r', 'buttock_r', 'chest', 'pecs_r']) { const d = EQ.pointShape(W, gp, id) - 3; if (d < handClr.d) handClr = { d: +d.toFixed(2), id, t: +t.toFixed(2) }; }
  trunkDrift = Math.max(trunkDrift, V.len(V.sub(W.neck_c7.p, W0.neck_c7.p)), V.len(V.sub(W.wrist_l.p, W0.wrist_l.p)));
} });
C.gate(ID, rep, { minLine: 1, checkWidth: false });
C.limits(poses);
const fail = (m) => { console.error(`FAIL ${ID}: ${m}`); process.exitCode = 1; };
if (handClr.d < 0) fail(`handle into the body ${JSON.stringify(handClr)}`);
if (braced.err > 1) fail(`left hand ${braced.err} cm off the thigh`);
if (trunkDrift > 0.05) fail(`trunk / bracing hand moves ${trunkDrift.toFixed(3)} cm`);
if (rep.dorsiR[1] > 35) fail(`ankle ${rep.dorsiR}`);
ex.checks.measure = { name: 'trunkFlexion', min: 0, max: 1e6 }; const peak = X.measurePeak(ex); ex.checks.measure = { name: 'trunkFlexion', min: Math.floor(peak - 3), max: Math.ceil(peak + 3) };

const Wr = L.fk(poses.start, contacts), Wf = L.fk(poses.end, contacts), set = H.setKin(ex), d = X.d;
set('Trunk lean', 'setup', `${d(90 - B.trunkDeg(Wr))} above level (hip hinge, flat back), knees ${d(H.kneeOf(Wr, 'r'))}`); set('Trunk lean', 'peak', 'Unchanged (trunk still)');
set('Elbow flexion', 'setup', `${d(C.elbowAng(Wr))} (arm long)`); set('Elbow flexion', 'peak', `${d(C.elbowAng(Wf))}`);
set('Shoulder extension', 'setup', `Upper arm ${d(X.shExt(Wr))} from the trunk line, reaching toward the pulley`); set('Shoulder extension', 'peak', `Elbow flared out and up, upper arm ${d(B.armTrunk(Wf))} from the trunk; handle beside the chest`);
set('Shoulder blade', 'setup', 'Protracted (reaching forward)'); set('Shoulder blade', 'peak', 'Retracted');
set('Bracing arm', 'setup', `Left hand on the left thigh above the knee (${braced.err} cm from the target)`); set('Bracing arm', 'peak', 'Unchanged');
set('Tempo', 'setup', 'Stretch 0.5 s at full reach'); set('Tempo', 'peak', '1.2 s pull, 0.4 s squeeze, 2 s return');
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  keys ${JSON.stringify(err)}\n  anchor ${ANCHOR} G0 ${G0.map(r1)} G1 ${G1} brace ${braced.err}\n  ${JSON.stringify(rep)}\n  handle ${JSON.stringify(handClr)} trunkDrift ${trunkDrift.toFixed(3)} peak ${peak}`);
