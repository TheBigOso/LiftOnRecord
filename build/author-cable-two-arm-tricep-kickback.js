// Cable Two Arm Tricep Kickback: standing facing
// two low pulleys, feet about hip width (planted leg contacts), knees bent about 20 degrees, hinged forward from the hips
// with a flat back (trunk about 50 degrees from vertical, still). A D-handle in each hand from its own low pulley in
// front (neutral grip, palms facing in). Both upper arms are held along the trunk (constant shoulder channels, so the
// elbows do not move) while only the elbows move: from about 95 degrees (forearms hanging) to straight back, squeeze,
// and slowly back. Bilateral (right arm set, left mirrored). Built like
// author-cable-bent-over-single-arm-neutral-grip-kickback-with-rope-attachment.js (b3-triceps.js upperArm / wristTo).
const L = require('./lib');
const { V, r1, clone } = L;
const T = require('./families/b3-triceps');
const F = require('./families/b3-shoulders');
const EQ = require('./families/equip');
const K = require('./families/b7-06');
const B = require('./families/b5-cablepull');
const H = require('./families/hips');

const ID = 'cable-two-arm-tricep-kickback';
const meta = K.writeMeta({
  id: ID, name: 'Cable Two Arm Tricep Kickback', url: '',
  aliases: ['Bent-over two-arm cable kickback', 'Double cable triceps kickback', 'Cable kickback, both arms'],
  bodyPart: 'Upper arms (triceps)', secondary: ['Back', 'Core'], equipment: ['Cable machine (two low pulleys)', 'D-handles'],
  difficulty: 'Intermediate', mechanics: 'Isolation (elbow)', plane: 'Sagittal',
  muscles: { target: ['triceps*'], synergist: ['post_deltoid*'], stabilizer: ['spinal_extensors*', 'hamstrings*', 'glute_max*', 'lats*', 'rhomboids_midtrap*', 'forearm_flexors*'], lengthened: [] },
  notes: { triceps: 'Prime mover: straightens the elbows to full extension with the upper arms back; kickbacks rank among the highest triceps EMG exercises (Boehler 2011).', post_deltoid: 'Holds the upper arms back along the trunk.', spinal_extensors: 'Hold the flat-back hinge.', hamstrings: 'Hold the hinge at the hips.', glute_max: 'Holds the hinge.', lats: 'Keep the upper arms pinned to the sides.', rhomboids_midtrap: 'Keep the shoulder blades set.', forearm_flexors: 'Grip the handles.' },
  breathing: ['Breathe out as you straighten the arms, breathe in as they bend.', 'About 1 s out, short squeeze, 1.8 s back'],
  rx: ['3', '12-15', '1-0.6-1.8-0.7 (extend-hold-return-pause, seconds)', '1-2 times a week', 'Add reps, then load'],
  phases: [
    ['setup', 'Elbows bent', 0.5, 'Face two low pulleys, a handle in each hand, hinge forward with a flat back, upper arms along your sides, elbows bent.'],
    ['extend', 'Straighten back', 1.0, 'Breathe out and straighten both elbows until the arms point straight back.'],
    ['hold', 'Squeeze', 0.6, 'Squeeze the triceps with the arms straight; upper arms still.'],
    ['return', 'Bend slowly', 1.8, 'Bend the elbows slowly until the forearms hang again.'],
    ['reset', 'Pause', 0.7, 'Short pause, then repeat.'],
  ],
  mistakes: [['Swinging the upper arms', 'Keep the elbows pinned at your sides; only the forearms move.'], ['Rounding the back', 'Hinge from the hips with a flat back.'], ['Stopping short of straight', 'Straighten the elbows fully and squeeze.'], ['Letting the cables yank the arms forward', 'Control the return; lighten the stacks.']],
  kin: [['Elbow flexion', 'From about 90 degrees to straight (clinical opinion)', ['boehler2011']], ['Upper arm to trunk', 'Along the trunk, held still (clinical opinion)'], ['Trunk inclination', 'Hinged about 45-60 degrees forward with a flat back (clinical opinion)'], ['Cable', 'Two low pulleys in front (clinical opinion)'], ['Tempo', 'Controlled, slower back (clinical opinion)']],
  sources: ['boehler2011', 'kholinne2018', 'mcgill1998'],
  safety: { cautions: ['Low-back discomfort in the hinge: stand more upright or support one hand.'], modify: ['Less hinge.'], regressions: ['Lighter stacks.', 'Single-arm cable kickback.'], progressions: ['Longer squeeze.', 'Slower return (3 s).'] },
  measure: ['kneeFlexion', 14, 30], cameraOver: { threeQuarter: { yaw: -40, pitch: 14, label: '3/4' }, side: { yaw: 0, pitch: 4, label: 'Side' } }, camera: 'side',
});

const st = F.standing({ stance: 13, knee: 20, lean: 50 });
const base = clone(st.pose);
base.ch.spine_l5 = { rot: 0, flex: 2, latFlex: 0 }; base.ch.spine_t12 = { rot: 0, flex: 2, latFlex: 0 }; base.ch.spine_t6 = { rot: 0, flex: 2, latFlex: 0 };
base.ch.neck_c7 = { rot: 0, flex: -16 }; base.ch.head_c1 = { rot: 0, flex: -8 };
base.ch.sc_r = { protract: -4, elevate: 0 };
const W0 = L.fk(base, st.contacts);
const down = V.norm(V.sub(W0.pelvis.p, W0.neck_c7.p)), UA = V.norm(V.add(down, [0, 0, 0.2]));
const FA = V.norm(V.sub([0, -1, 0], V.scale(UA, -UA[1])));
const ua = T.upperArm(base, 'r', UA, FA, [[0, 10, 0], [90, 10, 0], [-60, 20, 0], [0, 20, 90], [0, 20, -90]]);
base.ch.shoulder_r = ua.ch; base.ch.elbow_r = { flex: 90 };
{ const W = L.fk(base, st.contacts), fa = V.norm(V.sub(W.wrist_r.p, W.elbow_r.p)); const w = T.wristTo(base, 'r', fa, [0, 0, -1]); base.ch.wrist_r = { pron: w.pron, flex: 0, dev: 0 }; }
const flexes = [95, 80, 64, 48, 33, 20, 10, 4];
const keys = flexes.map((fl) => { const q = clone(base); q.ch.elbow_r = { flex: fl }; return K.mirrorArm(q); });
const Wb = L.fk(keys[0], st.contacts), gb = EQ.gripPoint(Wb, 'r').p;
const AR = [r1(gb[0] + 75), 15, r1(gb[2] + 10)], AL = [AR[0], 15, -AR[2]];
const ex = K.assemble(meta, st.contacts, keys, [K.tower(AR, [12, 10], 'tower_r'), K.tower(AL, [12, -10], 'tower_l'), K.handle(AR, 'r'), K.handle(AL, 'l')]);
const rep = K.check(ID, ex, { minLine: 1, items: [K.handleClear('r'), K.handleClear('l')] });
let drift = 0; H.loopReport(ex, { probe: (W) => { drift = Math.max(drift, V.len(V.sub(W.elbow_r.p, Wb.elbow_r.p)), V.len(V.sub(W.elbow_l.p, Wb.elbow_l.p))); } });
if (drift > 0.05 || ua.cost > 0.5) { console.error(`FAIL ${ID}: elbows move ${drift} / upper arm cost ${ua.cost}`); process.exitCode = 1; }
const Ws = L.fk(keys[keys.length - 1], st.contacts);
K.fill(ex, {
  'Elbow flexion': [`${K.deg(K.elbowAng(Wb))} (forearms hanging)`, `${K.deg(K.elbowAng(Ws))} (arms straight back)`],
  'Upper arm to trunk': [`${K.deg(V.angle(V.sub(Wb.elbow_r.p, Wb.shoulder_r.p), down))} from the trunk line`, `Unchanged (elbows move ${drift.toFixed(2)} cm)`],
  'Trunk inclination': [`${K.deg(B.trunkDeg(Wb))} forward of vertical, knees ${K.deg(H.kneeOf(Wb, 'r'))}`, 'Unchanged'],
  Cable: [`Low pulleys ${Math.round(AR[0] - gb[0])} cm in front of the hands, ${AR[1]} cm high, ${AR[2]} cm to each side`, `Clear of the body by at least ${Math.min(rep.lines.handle_r.d, rep.lines.handle_l.d)} cm`], Tempo: K.tempoText(meta),
});
console.log(K.summary('Cable Two Arm Tricep Kickback', ex, rep));
