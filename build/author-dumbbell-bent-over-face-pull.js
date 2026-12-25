// Dumbbell Bent Over Face Pull:
// feet hip width, soft knees, hip hinge with a flat back (trunk about 30 degrees above the floor), a light dumbbell in each
// hand hanging under the shoulders, palms facing back. Pull the elbows up and out wide until the upper arms are level with
// the shoulders and the elbows are bent about 90 degrees (high row), then rotate the forearms up toward the head
// (external rotation) so the dumbbells finish beside the ears, shoulder blades squeezed; pause; reverse slowly. The hinge
// and feet stay still. Bilateral. Hinge from b3-back (via b8-19 bentRowPoses), arm keys from b7-14 armKey/chain.
const L = require('./lib');
const { V, r1, clone } = L;
const X = require('./families/b8-19');
const BK = require('./families/b7-14');
const m = X.meta(Object.assign(X.ROW_SPEC({
  bodyPart: 'Shoulders (rear deltoid, rotator cuff)', secondary: ['Back (mid traps, rhomboids)', 'Lower back'], difficulty: 'Intermediate', mechanics: 'Compound (pull with external rotation)',
  muscles: { target: ['post_deltoid*', 'infraspinatus*', 'rhomboids_midtrap*'], synergist: ['upper_traps*', 'lat_deltoid*', 'biceps*'], stabilizer: ['spinal_extensors*', 'hamstrings*', 'glute_max*', 'forearm_flexors*', 'core'] },
  notes: { post_deltoid: 'Pulls the upper arm out and back (horizontal abduction) (Reinold 2007 describes the rear cuff and deltoid work).', infraspinatus: 'External rotator that turns the forearms up toward the head (Reinold 2007).', rhomboids_midtrap: 'Squeeze the shoulder blades together at the top.', upper_traps: 'Help hold the shoulder blades up and back.', lat_deltoid: 'Helps hold the elbows out at shoulder height.', biceps: 'Hold the elbows bent.' },
  breathing: ['Breathe out as you pull and rotate, in as you lower.', 'About 1.6 s up, 0.4 s hold, 2 s down'],
  rx: ['2-3', '12-15', '2-0.5-2-0', '2-3 times a week', 'Very light dumbbells; add reps or a longer hold before load.'],
  phases: [['setup', 'Hinge, arms hanging, palms back', 0, 0.8, 'inhale', 0.3, 'Feet hip width, knees soft, hinge forward with a flat back. Light dumbbells hang under the shoulders, palms facing back.'],
    ['pull', 'Elbows up and out, then rotate', 0.8, 2.4, 'exhale', 0.9, 'Pull the elbows up and out wide to shoulder height, then rotate the forearms up so the dumbbells finish beside your ears.'],
    ['top', 'Squeeze', 2.4, 2.8, 'hold', 0.95, 'Squeeze the shoulder blades together; elbows stay level with the shoulders.'],
    ['lower', 'Reverse slowly', 2.8, 4.8, 'inhale', 0.5, 'Rotate the forearms back down, then lower the arms slowly.'],
    ['reset', 'Reset', 4.8, 5.6, 'natural', 0.3, 'Hold the hinge, arms long, then repeat.']],
  mistakes: [['Using heavy dumbbells and jerking the back', 'Go light; the rear shoulder and cuff do the work.'], ['Elbows dropping below the shoulders', 'Lead with the elbows out wide, level with the shoulders.'], ['Skipping the rotation', 'Finish by turning the forearms up toward the head.'], ['Standing up out of the hinge', 'Hold the trunk still.']],
  kin: [['Trunk angle above horizontal', 'About 25-35 degrees above the floor with a neutral spine (clinical opinion)', []], ['Shoulder position at the top', 'Upper arms about 90 degrees from the trunk, out to the sides, elbows about 90 degrees (clinical opinion)', []], ['External rotation', 'Forearms turn from pointing at the floor to pointing toward the head, about 80-90 degrees (clinical opinion; Reinold 2007 on external rotation exercises)', ['reinold2007']], ['Tempo', 'About 2 s up, a short hold, 2 s down (clinical opinion)', []]],
  sources: ['reinold2007'],
  safety: { cautions: ['Shoulder pain in the rotation: stop at the high row without rotating.'], modify: ['Chest supported on an incline bench to take the load off the back.'], regressions: ['Band face pull.', 'Lighter dumbbells.'], progressions: ['2 s hold at the top.', 'Slightly heavier dumbbells.'] },
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.8, to: 2.4, label: 'Elbows up and out, then the forearms rotate up' }],
}), { id: 'dumbbell-bent-over-face-pull', name: 'Dumbbell Bent Over Face Pull', url: '',
  aliases: ['Bent-over dumbbell face pull', 'Dumbbell high row to external rotation', 'Bent-over dumbbell W pull'] }));
const ROW = { top: { du: -10, dz: 8, wx: 8, wz: 2, tilt: 0 }, sc: [{ protract: 6, elevate: -2 }, { protract: -14, elevate: -2 }], hang: [2, 6], palm: [-1, 0, 0], thumb: () => [0, 0, -1] };
const PITCH = +(process.env.P ?? -64);
const { F, B, base } = X.bentRowPoses({ pitch: PITCH, knee: 20, ROW, FS: [0] });
const W0 = L.fk(base, F.contacts);
const u = V.norm(V.sub(W0.neck_c7.p, W0.pelvis.p)), nb = V.norm([-u[1], u[0], 0]), side = [0, 0, 1], down = [0, -1, 0];
const UA_TOP = V.norm(V.add(V.scale(side, 1), V.scale(u, +(process.env.UF ?? 0.15)))), UA_HANG = V.norm([0.05, -1, 0.12]);
const FA_TOP = V.norm(V.add(u, V.scale(nb, +(process.env.FN ?? -0.25))));
const keys = [];
const N1 = 4, N2 = 3;
for (let i = 0; i <= N1; i++) { const f = i / N1; keys.push({ name: `k${i}`, ua: BK.slerp(UA_HANG, UA_TOP, f), fa: BK.slerp(UA_HANG, down, f), palm: BK.slerp([-1, 0, 0], V.scale(u, -1), f), wHand: 4, sc: { protract: r1(6 - 14 * f), elevate: r1(-2 + 4 * f) } }); }
for (let i = 1; i <= N2; i++) { const f = i / N2; keys.push({ name: `k${N1 + i}`, ua: UA_TOP, fa: BK.slerp(down, FA_TOP, f), palm: BK.slerp(V.scale(u, -1), V.scale(nb, -1), f), wHand: 4, sc: { protract: r1(-8 - 6 * f), elevate: r1(2 + 2 * f) } }); }
const { poses, err } = BK.chain(base, F.contacts, keys, { guess: { plane: 60, elev: 40, axial: 0, flex: 10, pron: 180 } });
for (const n in poses) B.wrapPose(poses[n]);
const N = N1 + N2;
poses.hold = clone(poses[`k${N}`]); poses.hold.ch.sc_r.protract = poses.hold.ch.sc_l.protract = r1(poses.hold.ch.sc_r.protract - 2);
const up = Array.from({ length: N }, (_, i) => ({ t: X.easeT(0.8, 2.4, (i + 1) / N), pose: `k${i + 1}` }));
const dn = Array.from({ length: N }, (_, i) => ({ t: X.easeT(2.8, 4.8, (i + 1) / N), pose: `k${N - 1 - i}` }));
const keyframes = [{ t: 0, pose: 'k0' }, { t: 0.8, pose: 'k0' }, ...up, { t: 2.6, pose: 'hold' }, { t: 2.8, pose: `k${N}` }, ...dn, { t: 5.6, pose: 'k0' }];
const ex = X.H.assemble(m, { contacts: F.contacts, poses, keyframes, props: [B.heldProp('r', 'handle', [32, 10, 10]), B.heldProp('l', 'handle', [32, 10, 10])] });
const Wh = L.fk(poses[`k${N1}`], F.contacts), Wt = L.fk(poses[`k${N}`], F.contacts);
const uaTrunk = (W) => V.angle(V.sub(W.elbow_r.p, W.shoulder_r.p), u), faAng = (W) => V.angle(V.sub(W.wrist_r.p, W.elbow_r.p), down);
X.rowFinish(m, ex, F, B, { kinRows: {
  'Trunk angle': [`≈${Math.round(90 - B.trunkLean(W0))}° above horizontal, spine neutral`, 'Unchanged (held)'],
  'Shoulder position': ['Arms hanging under the shoulders', `Upper arm ≈${Math.round(uaTrunk(Wt))}° from the trunk line, out to the side; elbow ≈${Math.round(B.elbowOf(Wt, 'r'))}°`],
  'External rotation': [`Forearm pointing at the floor at the high row (≈${Math.round(faAng(Wh))}° from vertical)`, `Forearm turned ≈${Math.round(V.angle(V.sub(Wh.wrist_r.p, Wh.elbow_r.p), V.sub(Wt.wrist_r.p, Wt.elbow_r.p)))}° up toward the head`],
  Tempo: ['Hold 0.8 s', '1.6 s pull and rotate, 0.4 s hold, 2 s down, 0.8 s reset'] }, extraFails: Object.values(err).filter((e) => e && e.wrist > 1.5).map((e) => `arm err ${JSON.stringify(e)}`) });
console.log('  err', JSON.stringify(err));
