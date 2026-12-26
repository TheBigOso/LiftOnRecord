// Lying Upper Body Superman Row:
// prone on a mat, legs long and resting. The chest lifts a few cm (thoracic and lumbar extension, pelvis and
// legs stay down) with the straight arms reaching overhead off the mat, palms down. Holding the chest up, the elbows
// pull down and back to the sides of the ribs (hands finish out to the sides in a W, like a lat pulldown), the shoulder blades
// squeeze back and down, then the arms reach overhead again; three rows, then the chest and arms lower. Bilateral, body
// weight. The spine lift follows author-superman.js (root fixed); arm keys in the trunk frame (b7-23.js armKey).
const L = require('./lib');
const { V, r1, clone } = L;
const F = require('./families/b7-23');
const P = require('./families/prone');

const m = F.meta({
  id: 'lying-upper-body-superman-row', name: 'Lying Upper Body Superman Row', aliases: ['Superman row', 'Prone superman pulldown', 'Superman lat pull', 'Prone W pull (chest lifted)'],
  bodyPart: 'Back (latissimus dorsi, trapezius, rhomboids, spinal erectors)', secondary: ['Rear shoulders'], equipment: ['Body weight', 'Exercise mat (optional)'],
  mechanics: 'Compound (shoulder extension-adduction with scapular retraction, held thoracic extension, prone)', plane: 'Frontal', laterality: 'Bilateral',
  muscles: { target: ['lats*', 'rhomboids_midtrap*', 'spinal_extensors*'], synergist: ['post_deltoid*', 'infraspinatus*', 'biceps*'], stabilizer: ['glute_max*', 'hamstrings*', 'upper_traps*'], lengthened: ['pec*', 'core'] },
  notes: { lats: 'Pull the elbows down and back to the sides of the ribs.', rhomboids_midtrap: 'Squeeze the shoulder blades back and down at the end of each row (Oyama 2010 retraction).', spinal_extensors: 'Hold the chest off the mat for the whole set (Ekstrom 2003 prone extension).', post_deltoid: 'Keeps the arms off the mat as they pull back.', infraspinatus: 'External rotation keeps the forearms lifted.', biceps: 'Bend the elbows as the arms pull in.', glute_max: 'Keeps the pelvis and legs heavy on the mat.', hamstrings: 'Help anchor the legs.', upper_traps: 'Should stay quiet: shoulders away from the ears.' },
  breathing: ['Breathe out as the elbows pull in, in as the arms reach overhead.', 'About 1 s pull, 1 s reach'],
  rx: ['2-3', '6-10 rows', 'About 1 s pull, short squeeze, 1 s reach', '2-3 times a week', 'More rows per lift, then light plates in the hands'],
  phases: [['setup', 'Lie face down', 0, 0.8, 'natural', 0.05, 'Lie face down, arms long overhead, palms down, legs long.'],
    ['lift', 'Lift the chest', 0.8, 1.6, 'inhale', 0.6, 'Lift the chest and arms a few cm off the mat; legs stay down.'],
    ['row', 'Rows', 1.6, 6.4, 'exhale', 0.85, 'Pull the elbows down to the ribs and squeeze the shoulder blades, then reach overhead again.'],
    ['lower', 'Lower', 6.4, 7.2, 'natural', 0.2, 'Lower the chest and arms to the mat.'],
    ['reset', 'Relax', 7.2, 8, 'natural', 0.05, 'Relax, then repeat.']],
  mistakes: [['Cranking the neck up', 'Eyes on the mat just ahead; neck long.'], ['Legs lifting', 'Keep the legs and pelvis heavy on the mat.'], ['Elbows dropping to the mat', 'Keep the arms hovering as they pull back.'], ['Shrugging', 'Pull the shoulder blades down, not up.']],
  kin: [['Chest lift', 'Chest a few cm off the mat; prone trunk extension works the spinal erectors (Ekstrom 2003)', ['ekstrom2003']], ['Spine extension', 'Moderate, mostly thoracic (clinical opinion)'], ['Arm path', 'Straight arms overhead, elbows pulled to the sides of the ribs (clinical opinion)'], ['Shoulder blades', 'Back and down at the end of each row (Oyama 2010)', ['oyama2010']], ['Tempo', 'About 1 s pull and 1 s reach (clinical opinion)']],
  sources: ['ekstrom2003', 'oyama2010'],
  safety: { cautions: ['Stop if you feel sharp, radiating or nerve-type pain.', 'Low-back discomfort: lift the chest less, or rest the chest on the mat and row the arms only.', 'Neck discomfort: keep the eyes on the mat.'], modify: ['Chest on the mat, arms only.', 'Fewer rows per lift.'], regressions: ['Floor W raise.', 'Superman.'], progressions: ['Light plates in the hands.', 'Longer sets with the chest held up.'] },
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 1.6, to: 2.4, label: 'Elbows pull down to the ribs' }], still: ['pelvis'], measure: 'hipFlexion',
  props: [{ id: 'mat', kind: 'mat', center: [12, 0, 0], size: [200, 0.6, 160] }],
});
const B = F.prone();
// chest lift: thoracic and lumbar extension, neck stays long (root fixed, legs unchanged)
const lifted = (f) => { const p = clone(B.pose); p.ch.spine_l5 = { rot: 0, flex: r1(-7 * f), latFlex: 0 }; p.ch.spine_t12 = { rot: 0, flex: r1(-7 * f), latFlex: 0 }; p.ch.spine_t6 = { rot: 0, flex: r1(-5 * f), latFlex: 0 }; P.head(p, -10 + 4 * f); return p; };
const Bu = lifted(1), Bh = lifted(0.5);
const reachK = (e, f) => ({ up: [e, 80], fore: [e, 80], palm: [1, 0, 0], wPalm: 2, sc: { protract: r1(4 - 4 * f), elevate: 8 } });
const rowK = (f) => ({ up: [35, -30 - 4 * f], fore: [110, 20], palm: [1, 0, 0], wPalm: 1.5, sc: { protract: r1(-6 - 10 * f), elevate: r1(-4 - 2 * f) }, guess: { plane: -20, elev: 45, axial: 60, flex: 120, pron: 0 } });
const midK = { up: [100, -8], fore: [140, 35], palm: [1, 0, 0], wPalm: 1.5, sc: { protract: -4, elevate: 2 }, guess: { plane: 0, elev: 100, axial: 40, flex: 70, pron: 0 } };
const plRest = F.fitPl(B.pose, (e) => reachK(e, 0), 0.3, { lo: 110, hi: 178 });
const plUp = F.fitPl(Bu, (e) => reachK(e, 1), 12, { part: 'hand', lo: 110, hi: 178 }), plHalf = F.fitPl(Bh, (e) => reachK(e, 0.5), 5, { part: 'hand', lo: 110, hi: 178 });
const keys = {
  rest: Object.assign(reachK(plRest, 0), { body: (b) => Object.assign(b, clone(B.pose)) }),
  half: Object.assign(reachK(plHalf, 0.5), { body: (b) => Object.assign(b, clone(Bh)) }),
  reach: Object.assign(reachK(plUp, 1), { body: (b) => Object.assign(b, clone(Bu)) }),
  mid: Object.assign(clone(midK), { body: (b) => Object.assign(b, clone(Bu)) }),
  row: Object.assign(rowK(1), { body: (b) => Object.assign(b, clone(Bu)) }),
  rowH: Object.assign(rowK(1.1), { body: (b) => Object.assign(b, clone(Bu)) }),
};
for (const n of ['mid', 'row', 'rowH']) keys[n].guess = keys[n].guess || midK.guess;
const seq = [[0, 'rest'], [0.8, 'rest'], [1.2, 'half'], [1.6, 'reach']];
let t = 1.6; for (let i = 0; i < 3; i++) { seq.push([+(t + 0.4).toFixed(2), 'mid'], [+(t + 0.8).toFixed(2), 'row'], [+(t + 1.0).toFixed(2), 'rowH'], [+(t + 1.3).toFixed(2), 'mid'], [+(t + 1.6).toFixed(2), 'reach']); t += 1.6; }
seq.push([6.8, 'half'], [7.2, 'rest'], [8, 'rest']);
const { ex, poses, rep } = F.drill(m, {
  base: B.pose, props: B.props, still: ['pelvis'], keys, seq, measure: { name: 'hipFlexion', min: -3, max: 3 },
  probe: { chest: (W) => Math.min(P.bottomOf(W, 'chest'), P.bottomOf(W, 'ribcage')), armLo: (W) => F.lowArm(W), elbow: (W) => 180 - V.angle(V.sub(W.shoulder_r.p, W.elbow_r.p), V.sub(W.wrist_r.p, W.elbow_r.p)) },
});
const tl = L.R.buildTimeline(ex); let hover = 1e9; for (let tt = 1.6; tt <= 6.4; tt += 0.02) hover = Math.min(hover, F.lowArm(L.R.evalPose(L.rig, tl.pose(tt), [])));
if (hover < 1.5) { console.error(`FAIL lying-upper-body-superman-row: arms touch the mat during the rows (${r1(hover)} cm)`); process.exitCode = 1; }
const hip = poses.rest.ch.hip_r.flex; ex.checks.measure = { name: 'hipFlexion', min: Math.floor(hip - 3), max: Math.ceil(hip + 3) };
const set = F.setKin(ex), Wr = L.fk(poses.reach), Wrow = L.fk(poses.rowH);
const chest = (W) => r1(Math.min(P.bottomOf(W, 'chest'), P.bottomOf(W, 'ribcage')));
set('Chest lift', 'setup', 'Chest on the mat'); set('Chest lift', 'peak', `Chest ${chest(Wr)} cm off the mat during the rows`);
set('Spine extension', 'setup', '0°'); set('Spine extension', 'peak', `≈${Math.round(-(Bu.ch.spine_l5.flex + Bu.ch.spine_t12.flex + Bu.ch.spine_t6.flex))}° (lumbar ${-Bu.ch.spine_l5.flex}°, thoracic ${-(Bu.ch.spine_t12.flex + Bu.ch.spine_t6.flex)}°)`);
set('Arm path', 'setup', `Straight arms overhead, hands ${r1(P.bottomOf(Wr, 'hand_r'))} cm off the mat`); set('Arm path', 'peak', `Elbows ≈${Math.round(rep.elbow[1])}° bent at the ribs, hands out to the sides in a W; arms never lower than ${r1(hover)} cm`);
set('Shoulder blades', 'setup', `Clavicle protraction ${poses.reach.ch.sc_r.protract}°, elevation ${poses.reach.ch.sc_r.elevate}°`); set('Shoulder blades', 'peak', `${poses.rowH.ch.sc_r.protract}° and ${poses.rowH.ch.sc_r.elevate}° (back and down)`);
set('Tempo', 'setup', 'Lift 0.8 s'); set('Tempo', 'peak', 'Three rows of 1.6 s (0.8 s pull, 0.2 s squeeze, 0.6 s reach), lower 0.8 s');
F.write(ex);
console.log('  ', JSON.stringify({ hover: r1(hover), chest: rep.chest, armLo: rep.armLo, elbow: rep.elbow, floor: rep.floor, jump: rep.jump, err: rep.err }));
