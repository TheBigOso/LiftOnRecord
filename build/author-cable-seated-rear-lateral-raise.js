// Cable Seated Rear Lateral Raise: seated on the end of a
// flat bench between two cable towers, feet flat and close together (planted leg contacts), the trunk bent forward
// about 50 degrees from the hips with a flat back. The cables cross under the legs from two low pulleys: the right hand
// holds the D-handle from the left pulley and the left hand the one from the right. From the arms hanging beside the
// calves with soft elbows, both arms raise out to the sides to about shoulder level (horizontal abduction), then lower
// slowly. Bilateral (right arm on an arc of grip targets, left mirrored). Seat from build/families/b4-shoulders3.js
// seatedFlat; family build/families/b8-34.js.
const X = require('./families/b8-34');
const { L, V, r1, clone, K } = X;
const K3 = require('./families/b4-shoulders3');

const ID = 'cable-seated-rear-lateral-raise';
const meta = K.writeMeta({
  id: ID, name: 'Cable Seated Rear Lateral Raise', url: '',
  aliases: ['Seated bent-over cable rear lateral raise', 'Seated crossed-cable rear delt raise', 'Cable seated bent-over reverse fly'],
  bodyPart: 'Shoulders (posterior deltoid)', secondary: ['Upper back (rhomboids, middle trapezius)', 'Lower back (isometric)'], equipment: ['Cable machine (two low pulleys)', 'D-handles', 'Flat bench'],
  difficulty: 'Intermediate', mechanics: 'Isolation (shoulder)', plane: 'Transverse',
  muscles: { target: ['post_deltoid*'], synergist: ['rhomboids_midtrap*', 'infraspinatus*', 'lat_deltoid*'], stabilizer: ['spinal_extensors*', 'upper_traps*', 'forearm_flexors*'] },
  notes: { post_deltoid: 'Prime mover: horizontal abduction against the crossed low cables (Schoenfeld 2013 on posterior shoulder exercises).', rhomboids_midtrap: 'Draw the shoulder blades together at the top.', infraspinatus: 'Helps the posterior deltoid.', lat_deltoid: 'Assists near shoulder level.', spinal_extensors: 'Hold the flat back in the seated bend.', upper_traps: 'Keep them quiet: no shrug.', forearm_flexors: 'Grip the handles.' },
  breathing: ['Breathe out as the arms rise, breathe in as they lower.', 'About 1.5 s up, short squeeze, 2 s down'],
  rx: ['2-4', '12-20', '1.5-0.4-2-0.5 (raise-hold-lower-pause, seconds)', '2-3 times a week', 'Add reps, then load'],
  phases: [
    ['setup', 'Bent forward, arms hanging', 0.5, 'Sit on the end of a bench between two low pulleys, feet together, and bend forward with a flat back. Right hand on the left handle, left hand on the right, arms hanging beside the calves.'],
    ['raise', 'Raise out to the sides', 1.5, 'Breathe out and raise both arms out to the sides, elbows soft and fixed, until the hands reach about shoulder level.'],
    ['hold', 'Arms out wide', 0.4, 'Squeeze the shoulder blades together briefly.'],
    ['lower', 'Lower', 2.0, 'Lower slowly along the same arc.'],
    ['reset', 'Pause, cables taut', 0.5, 'Short pause, then repeat.'],
  ],
  mistakes: [['Sitting up as the arms rise', 'Keep the chest down over the thighs.'], ['Bending the elbows to row', 'Keep the same soft elbow throughout.'], ['Shrugging', 'Keep the neck long and the shoulders down.'], ['Rounding the back', 'Hinge from the hips with the chest open.']],
  kin: [['Horizontal abduction', 'From the arms hanging to about shoulder level out to the sides (clinical opinion; Schoenfeld 2013)', ['schoenfeld2013']], ['Elbow flexion', 'Soft, about 10-20 degrees, fixed (clinical opinion)'], ['Trunk', 'Seated, bent forward about 50 degrees (clinical opinion)'], ['Cable', 'Crossed from two low pulleys (clinical opinion)'], ['Tempo', 'Controlled, slower down (clinical opinion)']],
  sources: ['schoenfeld2013'],
  safety: { cautions: ['Low back discomfort in the bend: use the chest-supported incline version.'], modify: ['Smaller arc.'], regressions: ['Lighter stack.', 'Seated cable reverse fly (upright).'], progressions: ['Pause at the top.', 'Slower lower (3 s).'] },
  measure: ['trunkFlexion', 0, 0], camera: 'front', cameraOver: { front: { yaw: 80, pitch: 16, label: 'Front' }, threeQuarter: { yaw: 45, pitch: 20, label: '3/4' } },
});

const sf = K3.seatedFlat({ hipFlex: 136, lean: -50, stance: 9, toe: 4 }), contacts = sf.contacts;
const base = clone(sf.pose);
base.ch.neck_c7 = { rot: 0, flex: -10 }; base.ch.head_c1 = { rot: 0, flex: -10 };
const baseAt = (k) => { const p = clone(base); p.ch.sc_r = { protract: r1(8 - 18 * k), elevate: 0 }; p.ch.sc_l = clone(p.ch.sc_r); return p; };
const W0 = L.fk(base, contacts);
const T = V.norm(V.sub(W0.neck_c7.p, W0.pelvis.p)), Dn = V.norm(V.sub([0, -1, 0], V.scale(T, -T[1])));
const REACH = L.reach(14) + 7, DEG = Math.PI / 180, ang = (k) => (16 + 70 * k) * DEG;
const { keys, worst } = X.keys({
  N: 8, base: (f, k) => baseAt(k), contacts, gR: { plane: 90, elev: 60, axial: 0, pron: 90, flex: 14 }, l: 'mirror',
  r: (f, k, W) => ({ flex: 14, grip: V.add(W.shoulder_r.p, V.scale(V.add(V.scale(Dn, Math.cos(ang(k))), [0, 0, Math.sin(ang(k))]), REACH)), palm: V.norm(X.lerpV(V.scale(T, -1), [0, -1, 0], k)), wPalm: 2 }),
});
const Wk0 = L.fk(keys[0], contacts), g0 = X.grip(Wk0);
const AR = [r1(g0[0] - 6), 8, -70], AL = [AR[0], 8, 70];
const props = [sf.bench.prop, K.tower(AR, [0, -14], 'tower_l'), K.tower(AL, [0, 14], 'tower_r'), K.handle(AR, 'r'), K.handle(AL, 'l')];
const { ex, rep } = X.run(meta, contacts, keys, props, { minLine: 1, items: [K.handleClear('r'), K.handleClear('l')] });
const Wb = L.fk(keys[keys.length - 1], contacts);
const armD = (W) => V.angle(V.sub(W.elbow_r.p, W.shoulder_r.p), Dn);
K.fill(ex, {
  'Horizontal abduction': [`Arm ${X.deg(armD(Wk0))} from hanging`, `${X.deg(armD(Wb))} out, hand ${Math.round(Wb.wrist_r.p[1] - Wb.shoulder_r.p[1])} cm vs shoulder height`], 'Elbow flexion': [X.deg(X.elbowAng(Wk0)), X.deg(X.elbowAng(Wb))],
  Trunk: [`Seated, ${X.deg(X.trunkFwd(Wk0))} forward of vertical`, 'Unchanged'], Cable: [`Low pulleys ${Math.abs(AR[2])} cm out each side, cables crossed under the legs`, `Clear of the body by at least ${Math.min(rep.lines.handle_r.d, rep.lines.handle_l.d)} cm`], Tempo: K.tempoText(meta),
});
console.log(K.summary(ID, ex, rep), '\n  worst', worst);
