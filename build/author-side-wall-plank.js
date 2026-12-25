// Side Wall Plank: a standing side
// plank against a wall, right side to the wall (the player mirrors). Feet together and out from the wall, the body in one
// straight line leaning about 24 degrees toward the wall, the right forearm on the wall with the upper arm square to the
// trunk and the forearm pointing forward along the wall, top hand on the hip. Held with breathing settles (a small brace:
// the supporting shoulder blade presses the wall away a little), then a short relax. The leaning body rolls the feet onto
// their wall-side edges (planted leg contacts, world-locked); arms are FK solved onto their wall points (b8-28 sideWall).
const F = require('./families/b7-38');
const { L, V, r1, clone } = F;
const W8 = require('./families/b8-28');
const CAM = { default: 'threeQuarter', presets: { threeQuarter: { yaw: 60, pitch: 12, label: '3/4' }, front: { yaw: 90, pitch: 8, label: 'Front' }, side: { yaw: 180, pitch: 6, label: 'Side' }, back: { yaw: -90, pitch: 14, label: 'Back' }, top: { yaw: 70, pitch: 70, label: 'Top' } } };
const meta = require('./families/b8-28-meta').derive('wall-plank', {
  id: 'side-wall-plank', name: 'Side Wall Plank', url: '',
  aliases: ['Standing side plank on the wall', 'Wall side plank', 'Side plank against the wall (standing)'],
  ex: { bodyPart: 'Waist (obliques)', mechanics: 'Isometric (anti-lateral flexion), inclined against a wall', plane: 'Frontal', laterality: 'Unilateral (one side at a time)', authoredSide: 'right', equipment: ['Wall'], secondaryBodyParts: ['Hips (gluteus medius)', 'Shoulder (supporting side)'],
    prescription: { sets: '2-3 per side', reps: '1 hold per set', tempo: 'Hold 20-45 s per side', frequency: '3-5 times a week', progression: 'Feet further from the wall, then the knee side plank on the floor' },
    breathing: { pattern: 'Breathe steadily through the hold; brace on each exhale.', cadence: 'About one breath every 1.5 s' } },
  phases: [['Forearm on the wall', 1.0, 'natural', 'Stand side-on to a wall, feet together and out from it, right forearm on the wall with the elbow just below shoulder height, body in one straight line leaning into the wall.'],
    ['Hold', 6.0, 'exhale', 'Press the forearm into the wall, lift the bottom hip so the body stays straight, squeeze the glutes and breathe steadily.'],
    ['Relax', 0.8, 'natural', 'Relax for a moment, then repeat; switch sides.']],
  mistakes: [['Hips sagging toward the wall', 'Lift the hip nearest the wall so the body stays one straight line.'], ['Elbow far above or below the shoulder', 'Keep the upper arm square to the body, elbow just below shoulder height.'], ['Shoulder shrugged up to the ear', 'Push the wall away and draw the shoulder down.']],
  kin: [['Body lean', 'About 20-30 degrees from vertical toward the wall, body straight (clinical opinion)'], ['Forearm', 'Forearm on the wall, upper arm square to the trunk (clinical opinion)'], ['Feet', 'Together, rolled onto their edges by the lean (clinical opinion)'], ['Tempo', 'Hold 20-45 s (clinical opinion)']],
  mod: (m) => { const mu = m.exercise.muscles; mu.target = ['obliques_r', 'glute_med_r']; mu.synergist = ['obliques_l', 'core', 'serratus_r']; mu.stabilizer = ['ant_deltoid_r', 'lat_deltoid_r', 'glute_med_l', 'quads_r', 'quads_l', 'calves_r', 'calves_l'];
    const a = m.activation, src = a.core, sc = (k, f) => src.map(([t, v]) => [t, +Math.min(0.9, v * f).toFixed(2)]);
    m.activation = { obliques_r: sc('', 1.0), glute_med_r: sc('', 0.8), obliques_l: sc('', 0.5), core: sc('', 0.7), serratus_r: sc('', 0.6), ant_deltoid_r: sc('', 0.4), lat_deltoid_r: sc('', 0.4), glute_med_l: sc('', 0.4), quads_r: sc('', 0.3), quads_l: sc('', 0.3), calves_r: sc('', 0.3), calves_l: sc('', 0.3) };
    m.exercise.muscleNotes = { obliques_r: 'The wall-side obliques hold the trunk straight against the lean (side bridge pattern, Escamilla 2016; McGill 1998).', glute_med_r: 'Keeps the wall-side hip from sagging toward the wall.' };
    m.camera = CAM; },
});

const SW = W8.sideWall({ lean: +(process.env.LEAN || 24) });
const ph = F.phaseEnds(meta);
function make(brace) {
  let p = clone(SW.base);
  p.ch.sc_r = { protract: r1(4 + 3 * brace), elevate: r1(-2 - 2 * brace) };
  p.ch.spine_l5 = { rot: 0, flex: 0, latFlex: r1(-1.2 * brace) }; p.ch.spine_t12 = { rot: 0, flex: 0, latFlex: r1(-0.8 * brace) };
  p = SW.fitLegs(p); p = SW.supportArm(p); const err = p.__err; delete p.__err; p = SW.handOnHip(p); p.__err = err; return p;
}
const plank = make(0), brace = make(1), relax = make(-0.6);
const list = [[0, 'plank', plank], [ph.set, 'plank']];
for (let i = 0; i < 4; i++) { const a = ph.set + (ph.hold - ph.set) * i / 4, b = ph.set + (ph.hold - ph.set) * (i + 1) / 4; list.push([(a + b) / 2, 'brace', brace], [b, 'plank']); }
list.push([(ph.hold + ph.reset) / 2, 'relax', relax], [ph.reset, 'plank']);
const { poses, keyframes } = F.timeline(list);
const err = Math.max(...Object.values(poses).map((p) => p.__err)); for (const p of Object.values(poses)) delete p.__err;
const ex = F.H.module_(meta, SW.contacts, poses, keyframes);
const Wp = L.fk(plank, SW.contacts);
ex.props = [{ id: 'mat', kind: 'mat', center: [0, 0, r1(SW.WALLZ - 40)], size: [100, 0.6, 90] }, SW.wallProp(0)];
const gaps = Object.values(poses).map((p) => SW.wallGap(L.fk(p, SW.contacts))), gap = Math.min(...gaps.map((g) => g.d)); if (process.env.DBG) console.log(gaps);
const set = F.H.setKin(ex);
set('Body lean', 'setup', `${F.deg(SW.leanOf(Wp))} from vertical toward the wall (feet to C7), body straight`); set('Body lean', 'peak', 'Unchanged through the hold (small brace on each breath)');
set('Forearm', 'setup', `Elbow ${r1(Wp.shoulder_r.p[1] - SW.E[1])} cm below the shoulder on the wall, forearm pointing forward`); set('Forearm', 'peak', `Unchanged (elbow and wrist within ${r1(err)} cm of their wall points)`);
set('Feet', 'setup', `Together, ${r1(SW.WALLZ - SW.AT.r[2])} cm out from the wall, rolled ${F.deg(SW.lean)} onto their edges`); set('Feet', 'peak', 'Unchanged (planted)');
set('Tempo', 'setup', `${ph.set} s set`); set('Tempo', 'peak', `${r1(ph.hold - ph.set)} s hold with four breaths, ${r1(ph.reset - ph.hold)} s relax`);
ex.checks.plantedContacts = ['leg_r', 'leg_l'];
F.finish(ex, 'side-wall-plank', { measure: 'trunkFlexion', bad: [err > 2 && `forearm off its wall points (${err.toFixed(1)} cm)`, gap < 0 && `body into the wall (${gap})`].filter(Boolean) });
console.log('  wallZ', SW.WALLZ, 'err', err.toFixed(2), 'gap', gap, 'lean', SW.leanOf(Wp).toFixed(1), 'feet', JSON.stringify(SW.AT));
