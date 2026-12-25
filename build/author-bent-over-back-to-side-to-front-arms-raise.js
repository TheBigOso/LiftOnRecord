// Bent Over Back to Side to Front Arms Raise:
// bodyweight, bent-over stance (feet hip width, knees soft, flat back hinged until the trunk
// is about 20 degrees above horizontal), arms hanging under the shoulders. Three raises in a row, back to the hang between
// each: (1) back - straight arms sweep back along the sides of the body toward the hips, palms up; (2) side - arms out to
// the sides to about level with the back (reverse fly), thumbs toward the head; (3) front - arms forward past the head to a
// Y in line with the trunk, thumbs up. Bent-over base from b3-shoulders hinge (feet planted); the arm keys are FK channel
// targets interpolated on one branch and mirrored (bilateral). Meta from b8-54.meta.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const F = require('./families/b3-shoulders');
const M = require('./families/b8-54');
const ID = 'bent-over-back-to-side-to-front-arms-raise';
const meta = M.meta({
  id: ID, name: 'Bent Over Back to Side to Front Arms Raise', url: '',
  aliases: ['Bent-over three-way arm raise', 'Bent-over kickback, T and Y raise', 'Bodyweight bent-over raise circuit'], bodyPart: 'Shoulders', secondary: ['Upper back', 'Upper Arms'],
  difficulty: 'Beginner', mechanics: 'Isolation (shoulder extension, horizontal abduction and flexion in a hinge)', plane: 'Multiplanar', camera: 'threeQuarter',
  muscles: { target: ['post_deltoid*', 'rhomboids_midtrap*'], synergist: ['upper_traps*', 'lats*', 'triceps*', 'lat_deltoid*', 'infraspinatus*', 'ant_deltoid*'], stabilizer: ['spinal_extensors*', 'hamstrings*', 'glute_max*', 'core'] },
  notes: { post_deltoid: 'Draws the arms back and out (back and side raises).', rhomboids_midtrap: 'Squeeze the shoulder blades together in each raise.', upper_traps: 'Lower fibres rotate the shoulder blades up in the front (Y) raise (Ekstrom 2003).', lats: 'Help sweep the arms back toward the hips.', triceps: 'Long head helps extend the shoulder; keeps the elbows straight.', ant_deltoid: 'Lifts the arms forward into the Y.', spinal_extensors: 'Hold the hinged back flat.', hamstrings: 'Hold the hips in the hinge.' },
  breathing: ['Breathe out on each raise, breathe in as the arms return to the hang.', 'About 1.2 s per raise and 1 s back'],
  rx: ['2-3', '6-10 rounds (back, side, front = 1)', 'About 1.2 s up, 0.3 s hold, 1 s down per raise', '2-3 times a week', 'Hold each end position 2 s, then light dumbbells'],
  phases: [
    ['setup', 'Hinge, arms hanging', 0, 0.8, 'natural', 0.3, 'Feet hip width, knees soft, hinge forward with a flat back; arms hang under the shoulders.'],
    ['back', 'Back raise', 0.8, 3.0, 'exhale', 0.8, 'Sweep the straight arms back along your sides toward the hips, palms up; squeeze, then return to the hang.'],
    ['side', 'Side raise', 3.0, 5.3, 'exhale', 0.9, 'Raise the arms out to the sides to about level with the back, thumbs toward the head; squeeze the shoulder blades; return.'],
    ['front', 'Front raise', 5.3, 7.7, 'exhale', 1, 'Raise the arms forward past the head into a Y in line with the trunk, thumbs up; return.'],
    ['reset', 'Hang', 7.7, 8.3, 'natural', 0.3, 'Arms hang; go again.'],
  ],
  mistakes: [['Back rounding', 'Keep the chest open and the back flat throughout.'], ['Swinging the arms with momentum', 'Lift slowly and pause at each end position.'], ['Shrugging toward the ears', 'Keep the neck long; draw the shoulder blades down and back.'], ['Standing up as the arms rise', 'Hold the hinge angle still.']],
  kin: [['Trunk inclination', 'About 15-30 degrees above horizontal (clinical opinion)', []], ['Back raise', 'Arms sweep back toward the hips, close to the body (clinical opinion)', []], ['Side raise', 'Arms to about level with the back (clinical opinion)', []], ['Front raise', 'Arms in line with the trunk (Y); overhead arm positions call on the lower trapezius (Ekstrom 2003)', ['ekstrom2003']], ['Tempo', 'About 1.2 s up, 0.3 s hold, 1 s down (clinical opinion)', []]],
  sources: ['ekstrom2003'],
  safety: { cautions: ['Low back pain: hinge less or rest the forehead on a bench.', 'Shoulder pain in the front raise: stop below the painful point.'], regressions: ['Fewer positions (side raise only).', 'Chest supported on an incline bench.'], progressions: ['Light dumbbells.', 'Longer holds.'] },
  planted: ['leg_r', 'leg_l'], measure: 'trunkFlexion',
});
const TRUNK = 20;
const base = F.hinge({ stance: 13, knee: 22, trunk: TRUNK });
const contacts = base.contacts;
const hang = F.armKeys(base.pose, [{ name: 'hang', plane: 86, elev: 90 - TRUNK - 2, axial: -86, flex: 12, pron: 0, palm: [0, 0, -1], sc: { protract: 6, elevate: 0 } }], contacts).poses.hang;
const H0 = hang.ch.shoulder_r, W0r = hang.ch.wrist_r;
// end keys: [plane, elev, axial, elbow, pron, protract, elevate]
const K = {
  hang: [H0.plane, H0.elev, H0.axial, hang.ch.elbow_r.flex, W0r.pron, 6, 0],
  back: [40, 16, H0.axial + 20, 6, W0r.pron - 70, -16, -2],
  side: [-4, 78, H0.axial, 14, W0r.pron, -18, 0],
  front: [80, 162, H0.axial + 80, 8, W0r.pron + 20, 6, 16],
};
const mix = (a, b, f) => a.map((v, i) => v + (b[i] - v) * f);
const make = (k) => { const p = clone(hang); p.ch.shoulder_r = { plane: r1(k[0]), elev: r1(k[1]), axial: r1(k[2]) }; p.ch.elbow_r = { flex: r1(k[3]) }; p.ch.wrist_r = { pron: r1(k[4]), flex: 0, dev: 0 }; p.ch.sc_r = { protract: r1(k[5]), elevate: r1(k[6]) }; return F.mirrorArm(p); };
const poses = { hang: make(K.hang) }, keyframes = [{ t: 0, pose: 'hang' }, { t: 0.8, pose: 'hang' }];
const ease = (f) => f * f * (3 - 2 * f);
let t = 0.8;
for (const [name, up, hold, down, rest] of [['back', 1.0, 0.3, 0.8, 0.1], ['side', 1.2, 0.3, 0.8, 0], ['front', 1.2, 0.3, 0.9, 0]]) {
  for (const f of [0.33, 0.66]) { const n = `${name}${Math.round(f * 100)}`; poses[n] = make(mix(K.hang, K[name], ease(f))); }
  poses[name] = make(K[name]);
  keyframes.push({ t: +(t + up * 0.33).toFixed(2), pose: `${name}33` }, { t: +(t + up * 0.66).toFixed(2), pose: `${name}66` }, { t: +(t + up).toFixed(2), pose: name }, { t: +(t + up + hold).toFixed(2), pose: name },
    { t: +(t + up + hold + down * 0.5).toFixed(2), pose: `${name}66` }, { t: +(t + up + hold + down).toFixed(2), pose: 'hang' });
  t = +(t + up + hold + down + rest).toFixed(2);
  if (rest) keyframes.push({ t, pose: 'hang' });
}
keyframes.push({ t: 8.3, pose: 'hang' });
const ex = H.module_(meta, contacts, poses, keyframes);
let clr = 1e9, clrAt = null;
const rep = H.loopReport(ex, { planted: ['leg_r', 'leg_l'], probe: (W, pz, tt) => { const c = require('./families/b7-25').armClear(W, ['r', 'l'], ['forearm_r', 'hand_r']); if (c < clr) { clr = c; clrAt = tt; } } });
const Wb = L.fk(poses.back, contacts), Ws = L.fk(poses.side, contacts), Wf = L.fk(poses.front, contacts), Wh = L.fk(poses.hang, contacts);
const trunkUp = (W) => Math.atan2(W.neck_c7.p[1] - W.pelvis.p[1], W.neck_c7.p[0] - W.pelvis.p[0]) * 180 / Math.PI;
const armFromDown = (W) => V.angle(V.sub(W.elbow_r.p, W.shoulder_r.p), [0, -1, 0]);
const set = H.setKin(ex);
set('Trunk inclination', 'setup', `≈${Math.round(trunkUp(Wh))}° above horizontal`); set('Trunk inclination', 'peak', 'Unchanged');
set('Back raise', 'setup', 'Arms hanging'); set('Back raise', 'peak', `Upper arm ≈${Math.round(armFromDown(Wb))}° from vertical, swept back beside the hips`);
set('Side raise', 'setup', 'Arms hanging'); set('Side raise', 'peak', `Upper arm ≈${Math.round(armFromDown(Ws))}° from vertical (about level with the back)`);
set('Front raise', 'setup', 'Arms hanging'); set('Front raise', 'peak', `Shoulder elevation ${K.front[1]}°, arms in line with the trunk`);
set('Tempo', 'setup', 'Hang 0.8 s'); set('Tempo', 'peak', 'About 1.1 s up, 0.3 s hold, 0.8 s down per raise');
{ const pk = Math.max(...Object.values(poses).map((p) => V.angle(V.sub(L.fk(p, contacts).neck_c7.p, L.fk(p, contacts).pelvis.p), [0, 1, 0]))); ex.checks.measure = { name: 'trunkFlexion', min: Math.floor(pk - 3), max: Math.ceil(pk + 3) }; }
const lim = require('./families/core-a').scan(ex).limits;
console.log(`${ID}: wrote ${L.write(ex)}\n  ${JSON.stringify(rep).slice(0, 250)} clr ${clr.toFixed(1)}@${clrAt && clrAt.toFixed(2)} lim ${lim.slice(0, 4)} hang ${JSON.stringify(H0)} handMinY ${Math.min(H.bottomOf(Wb, 'hand_r'), H.bottomOf(Wf, 'hand_r')).toFixed(1)}`);
if (rep.slide > 0.05 || rep.floor < -0.5 || lim.length || clr < -1) { console.error(`FAIL ${ID}`); process.exitCode = 1; }
