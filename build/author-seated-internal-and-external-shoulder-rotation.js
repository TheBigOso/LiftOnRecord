// Seated Internal and External Shoulder Rotation:
// sitting tall on the end of a flat bench, feet flat, elbows bent 90 degrees and tucked at the
// sides, forearms forward, thumbs up. Keeping the elbows at the sides, the forearms swing out (external rotation, the
// shoulder blades squeezing back) and then in across the front of the belly (internal rotation), like a gate opening
// and closing; two slow cycles. Bilateral, body weight (an active-range rotator-cuff drill). Feet planted; arm keys in
// the trunk frame (b7-23.js armKey).
const L = require('./lib');
const { V, r1 } = L;
const F = require('./families/b7-23');

const m = F.meta({
  id: 'seated-internal-and-external-shoulder-rotation', name: 'Seated Internal and External Shoulder Rotation', aliases: ['Seated arm gates', 'Seated elbow-at-side rotations', 'Seated rotator cuff swings', 'Seated in-and-out rotation'],
  bodyPart: 'Shoulders (rotator cuff) and upper back', secondary: ['Middle trapezius'], equipment: ['Body weight', 'Bench or chair'],
  mechanics: 'Isolation (shoulder external and internal rotation with the elbows at the sides, seated)', plane: 'Transverse', laterality: 'Bilateral',
  muscles: { target: ['infraspinatus*'], synergist: ['post_deltoid*', 'rhomboids_midtrap*', 'pec*'], stabilizer: ['spinal_extensors*', 'upper_traps*'] },
  notes: { infraspinatus: 'Turns the forearms out (external rotation; Reinold 2004 on elbow-at-side external rotation for the infraspinatus and teres minor).', post_deltoid: 'Helps external rotation.', rhomboids_midtrap: 'Squeezes the shoulder blades back as the forearms open.', pec: 'With the subscapularis, turns the forearms in across the belly.', spinal_extensors: 'Keep the trunk tall.', upper_traps: 'Should stay quiet: shoulders down.' },
  breathing: ['Breathe in as the forearms open, out as they close.', 'About 1 s each way'],
  rx: ['2-3', '12-15 each way', 'About 1 s out, 1 s in', 'Daily to 5 times a week', 'A light band or cable for external rotation'],
  phases: [['setup', 'Elbows at sides', 0, 0.8, 'natural', 0.1, 'Sit tall, elbows bent 90 degrees at your sides, forearms forward, thumbs up.'],
    ['rotate', 'Out and in', 0.8, 5.6, 'natural', 0.5, 'Swing the forearms out as far as is comfortable, then in across the belly; elbows stay at the sides.'],
    ['reset', 'Reset', 5.6, 6.4, 'natural', 0.1, 'Forearms forward, then repeat.']],
  mistakes: [['Elbows drifting away from the sides', 'Keep the elbows lightly touching your sides.'], ['Leaning or twisting the trunk', 'Only the forearms move.'], ['Shrugging', 'Shoulders down.'], ['Bending the wrists', 'Wrists straight, thumbs up.']],
  kin: [['Elbow position', 'Elbows bent about 90 degrees at the sides (Reinold 2004)', ['reinold2004']], ['External rotation', 'Forearms out to about 45-60 degrees from straight ahead (clinical opinion)'], ['Internal rotation', 'Forearms in across the front of the belly (clinical opinion)'], ['Trunk', 'Upright, still (clinical opinion)'], ['Tempo', 'About 1 s each way (clinical opinion)']],
  sources: ['reinold2004'],
  safety: { cautions: ['Stop if you feel sharp, radiating or nerve-type pain.', 'After shoulder surgery follow your therapist\'s range limits.'], modify: ['Smaller range.', 'One arm at a time.'], regressions: ['Standing isometric shoulder external rotation with towel.'], progressions: ['Resistance band standing external rotation.', 'Dumbbell seated external rotation.'] },
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.8, to: 2, label: 'Forearm swings out and in' }], camera: 'top', measure: 'hipFlexion',
  cameraOver: { top: { yaw: 70, pitch: 62, label: 'Top' } },
});
const B = F.seated();
const k = (fpl, f) => ({ up: [12, 20], fore: [92, fpl], thumb: [0, 1, 0], wThumb: 2, sc: { protract: r1(2 - 12 * f), elevate: 0 }, guess: { plane: 20, elev: 12, axial: 0, flex: 90, pron: 90 } });
const keys = { mid: k(90, 0), out1: k(55, 0.6), out: k(32, 1), in1: k(112, -0.2), in: k(134, -0.4) };
const seq = [[0, 'mid'], [0.8, 'mid']]; let t = 0.8;
for (let i = 0; i < 2; i++) { seq.push([+(t + 0.4).toFixed(2), 'out1'], [+(t + 0.8).toFixed(2), 'out'], [+(t + 1.2).toFixed(2), 'out1'], [+(t + 1.5).toFixed(2), 'mid'], [+(t + 1.8).toFixed(2), 'in1'], [+(t + 2.1).toFixed(2), 'in'], [+(t + 2.4).toFixed(2), 'mid']); t += 2.4; }
seq.push([6.4, 'mid']);
const BODY = ['abdomen', 'pelvis', 'ribcage', 'chest'];
const { ex, poses, rep } = F.drill(m, {
  base: B.pose, contacts: B.contacts, planted: B.planted, props: B.props, keys, seq,
  probe: { out: (W) => Math.atan2(W.wrist_r.p[2] - W.elbow_r.p[2], W.wrist_r.p[0] - W.elbow_r.p[0]) / L.R.DEG, elbowSide: (W) => W.elbow_r.p[2] - W.shoulder_r.p[2] }, measure: { name: 'hipFlexion', min: 0, max: 0 },
});
// the hands must stay in front of the belly when turned in (body shapes vs a point at the hand centre)
const EQ = require('./families/equip');
let handBody = 1e9; for (const n of ['in', 'in1']) { const W = L.fk(poses[n], B.contacts); for (const s of ['r', 'l']) { const hc = EQ.gripPoint(W, s, 'handle').p; for (const id of BODY) handBody = Math.min(handBody, EQ.pointShape(W, hc, id)); } }
if (handBody < 2) { console.error(`FAIL seated-internal-and-external-shoulder-rotation: hands into the belly (${r1(handBody)} cm)`); process.exitCode = 1; }
const hip = poses.mid.ch.hip_r.flex; ex.checks.measure = { name: 'hipFlexion', min: Math.floor(hip - 4), max: Math.ceil(hip + 4) };
const set = F.setKin(ex), W0 = L.fk(poses.mid, B.contacts);
set('Elbow position', 'setup', `Elbows ≈${Math.round(180 - V.angle(V.sub(W0.shoulder_r.p, W0.elbow_r.p), V.sub(W0.wrist_r.p, W0.elbow_r.p)))}° bent, ${r1(rep.elbowSide[0])} cm out from the shoulder joints`); set('Elbow position', 'peak', 'Unchanged through the rotations');
set('External rotation', 'setup', 'Forearms straight ahead'); set('External rotation', 'peak', `Forearms ${Math.round(rep.out[1])}° out from straight ahead`);
set('Internal rotation', 'setup', 'Forearms straight ahead'); set('Internal rotation', 'peak', `Forearms ${Math.round(-rep.out[0])}° in, hands ${r1(handBody)} cm in front of the belly`);
set('Trunk', 'setup', `Upright on the bench (hip ${Math.round(hip)}°)`); set('Trunk', 'peak', 'Unchanged');
set('Tempo', 'setup', 'Forearms forward 0.8 s'); set('Tempo', 'peak', 'Two cycles of 2.4 s (out and back 1.5 s, in and back 0.9 s)');
F.write(ex);
console.log('  ', JSON.stringify({ out: rep.out, elbowSide: rep.elbowSide, handBody: r1(handBody), floor: rep.floor, slide: rep.slide, jump: rep.jump, err: rep.err }));
