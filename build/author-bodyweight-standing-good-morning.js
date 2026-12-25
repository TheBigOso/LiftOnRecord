// Bodyweight Standing Good Morning: feet
// hip width, knees soft, fingertips lightly behind the head with the elbows wide. Push the hips back and tip the trunk
// forward with a flat back until it is close to level (hamstrings on stretch), then drive the hips forward to stand tall.
// Unloaded; both feet planted. Bilateral. Hinge from b3-back.hinge (lunge-family stance, balance over the mid-foot) as the
// bodyweight good morning row; the hands-behind-head arms (b7-16 handsBehindHead) are solved per key.
const L = require('./lib');
const { V, r1 } = L;
const { makeFamily } = require('./families/lunge');
const BK = require('./families/b3-back');
const HG = require('./families/b4-hinges');
const H = require('./families/hips');
const B = require('./families/b7-30');
const B16 = require('./families/b7-16');
const P = require('./families/b8-56');
const ID = 'bodyweight-standing-good-morning';

const meta = P.meta({
  id: ID, name: 'Bodyweight Standing Good Morning', url: '',
  aliases: ['Prisoner good morning', 'Bodyweight good morning', 'Hands-behind-head hip hinge'],
  bodyPart: 'Hips (glutes, hamstrings)', secondary: ['Lower back'], equipment: ['Body weight'],
  difficulty: 'Beginner', mechanics: 'Compound (hip hinge, unloaded)', laterality: 'Bilateral, symmetric',
  muscles: { target: ['hamstrings*', 'glute_max*', 'spinal_extensors*'], synergist: ['adductors*'], stabilizer: ['core', 'rhomboids_midtrap*', 'calves*'], lengthened: ['hamstrings*'] },
  notes: { hamstrings: 'Lower and raise the trunk about the hips; lengthened at the bottom (Vigotsky 2015 measured good morning kinematics and muscle activity).', glute_max: 'Drives the hips forward to stand (Vigotsky 2015).', spinal_extensors: 'Hold the spine flat while the trunk is tipped forward (Vigotsky 2015).', adductors: 'The adductor magnus helps extend the hip.', core: 'Braces the trunk.', rhomboids_midtrap: 'Hold the elbows back and the chest open.', calves: 'Steady the ankles as the hips move back.' },
  breathing: ['Breathe in as you hinge, breathe out as you stand.', 'About 1.8 s down, 1.4 s up'],
  rx: ['2-3', '10-15', '1.8-0.3-1.4-0', '2-3 times a week', 'Slower lowering, then hold a plate on the chest or a band'],
  phases: [
    ['setup', 'Stand tall', 0, 0.6, 'natural', 0.1, 'Feet hip width, knees soft, fingertips lightly behind the head, elbows wide, chest tall.'],
    ['lower', 'Hinge forward', 0.6, 2.4, 'inhale', 0.7, 'Push the hips back and tip the trunk forward with a flat back until it is close to level.'],
    ['bottom', 'Bottom', 2.4, 2.7, 'hold', 0.8, 'Feel the stretch in the hamstrings; back flat, elbows wide.'],
    ['rise', 'Stand', 2.7, 4.1, 'exhale', 0.8, 'Drive the hips forward and squeeze the glutes to stand tall.'],
    ['reset', 'Reset', 4.1, 4.7, 'natural', 0.1, 'Stand tall; repeat.'],
  ],
  mistakes: [['Rounding the back', 'Hinge only as far as the back stays flat.'], ['Bending the knees into a squat', 'Keep the knees softly bent and push the hips back.'], ['Pulling on the head', 'Fingertips only rest behind the head; keep the neck long.'], ['Leaning back at the top', 'Stand tall with the ribs down; do not overextend.']],
  kin: [['Hip flexion', 'Trunk close to level with knees about 20 degrees (Vigotsky 2015)', ['vigotsky2015']], ['Knee flexion', 'Soft, about 20 degrees (Vigotsky 2015)', ['vigotsky2015']], ['Lumbar motion', 'Neutral spine (clinical opinion)'], ['Tempo', 'Controlled (clinical opinion)']],
  sources: ['vigotsky2015'],
  safety: { cautions: ['Low-back pain: reduce the depth of the hinge.', 'Tight hamstrings: bend the knees a little more.'], modify: ['Arms crossed on the chest instead of behind the head.'], regressions: ['Hinge to a wall (hips touch the wall).', 'Hands on the thighs, sliding to the knees.'], progressions: ['Single-leg good morning.', 'Barbell or band good morning.'] },
  camera: 'side', cameraOver: { side: { yaw: 0, pitch: 6, label: 'Side' }, threeQuarter: { yaw: 40, pitch: 16, label: '3/4' } }, planted: ['leg_r', 'leg_l'], measure: 'hipFlexion',
});
const F = makeFamily({ toe: 6, half: 10 });
const feet = { r: { c: 'flat', x: 0 }, l: { c: 'flat', x: 0 } };
const PITCH = -72, KNEE_TOP = 5, KNEE = 20;
const arms = (p) => { const q = B16.handsBehindHead(p); return q; };
function at(f) {
  const g = f * f * (3 - 2 * f) * 0.35 + f * 0.65;
  return BK.hinge(F, { pitch: r1(PITCH * g), knee: r1(KNEE_TOP + (KNEE - KNEE_TOP) * Math.min(1, f / 0.5)), feet, spine: { l5: r1(-4 * g), t12: r1(-1 * g), t6: r1(1 * g) }, kg: 0.01, midfoot: 5, arms }).pose;
}
const FS = [0, 0.25, 0.5, 0.75, 1];
const poses = {}; FS.forEach((f, i) => { poses[`h${i}`] = at(f); });
for (const p of Object.values(poses)) delete p.__armCost;
const T = HG.phaseT(meta);
const keyframes = [{ t: 0, pose: 'h0' }, ...HG.easedKeys('h', FS, T.lower[0], T.lower[1]), { t: T.bottom[1], pose: 'h4' }, ...HG.easedKeys('h', FS, T.rise[0], T.rise[1], true).slice(1), { t: 4.7, pose: 'h0' }];
const ex = HG.makeEx(meta, { poses, keyframes, props: [], contacts: F.contacts });

const rep = H.loopReport(ex, { planted: ['leg_r', 'leg_l'] });
// hands stay at the head; elbows clear of the head
const Wt = L.fk(poses.h0, F.contacts), Wb = L.fk(poses.h4, F.contacts);
const handHead = r1(V.len(V.sub(Wb.wrist_r.p, Wb.head_c1.p)));
const set = H.setKin(ex);
set('Hip flexion', 'setup', B.deg(poses.h0.ch.hip_r.flex)); set('Hip flexion', 'peak', `${B.deg(poses.h4.ch.hip_r.flex)} (trunk ${B.deg(90 - BK.trunkLean(Wb))} above horizontal)`);
set('Knee flexion', 'setup', B.deg(BK.kneeOf(Wt, 'r'))); set('Knee flexion', 'peak', B.deg(BK.kneeOf(Wb, 'r')));
set('Lumbar motion', 'setup', 'Neutral'); set('Lumbar motion', 'peak', `Spine channels ${poses.h4.ch.spine_l5.flex}°/${poses.h4.ch.spine_t12.flex}°/${poses.h4.ch.spine_t6.flex}° (L5/T12/T6): neutral`);
set('Tempo', 'setup', '0.6 s'); set('Tempo', 'peak', '1.8 s hinge, 0.3 s pause, 1.4 s stand');
B.setMeasure(ex, 'hipFlexion');
const lim = B.limits(poses);
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify({ slide: rep.slide, floor: rep.floor, hip: [poses.h0.ch.hip_r.flex, poses.h4.ch.hip_r.flex], handHead, jump: B.jumps(ex), lim, measure: ex.checks.measure })}`);
P.gate(ID, [rep.slide > 0.05 && 'slide', rep.floor < -0.5 && 'floor', lim.length && 'limits', handHead > 16 && `hands off the head ${handHead}`]);
