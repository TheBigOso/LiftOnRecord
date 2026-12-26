// Cable Bent over Contralateral Rear Delt Row: hip hinge
// with a flat back (trunk about 25 degrees above horizontal), knees bent about 20 degrees, feet hip width (planted leg
// contacts), left hand on the hip. The right hand holds a D-handle from a low pulley on the LEFT (contralateral), so the
// hand starts across the body under the chest, palm facing back. The elbow travels up and out wide until the upper arm
// is about perpendicular to the trunk at shoulder level, the hand under the elbow (a rear-delt row, not a lat row), then
// lowers back across under control. Authored right (the player mirrors it). Family build/families/b7-06.js.
const L = require('./lib');
const { V, r1 } = L;
const S2 = require('./families/b4-shoulders2');
const F = require('./families/b3-shoulders');
const K = require('./families/b7-06');

const ID = 'cable-bent-over-contralateral-rear-delt-row';
const meta = K.writeMeta({
  id: ID, name: 'Cable Bent over Contralateral Rear Delt Row', url: '',
  aliases: ['Bent-over cross-body cable rear delt row', 'Single-arm cable rear delt row from the opposite pulley', 'Contralateral cable wide row'],
  bodyPart: 'Shoulders (posterior deltoid)', secondary: ['Upper back (rhomboids, middle trapezius)', 'Lower back (isometric)'], equipment: ['Cable machine', 'D-handle'],
  difficulty: 'Intermediate', mechanics: 'Compound (pull)', plane: 'Transverse', uni: true,
  muscles: { target: ['post_deltoid*'], synergist: ['rhomboids_midtrap*', 'infraspinatus*', 'lat_deltoid*', 'biceps*'], stabilizer: ['spinal_extensors*', 'hamstrings*', 'glute_max*', 'obliques*', 'forearm_flexors*'] },
  notes: { post_deltoid: 'Prime mover: pulls the elbow out and back with the upper arm wide of the trunk.', rhomboids_midtrap: 'Draw the shoulder blade toward the spine at the top.', infraspinatus: 'Helps the posterior deltoid and keeps the shoulder centred.', lat_deltoid: 'Assists with the elbow wide.', biceps: 'Bend the elbow in the row.', spinal_extensors: 'Hold the flat back in the hinge.', hamstrings: 'Hold the hip hinge.', glute_max: 'Holds the hip hinge.', obliques: 'Resist the cable turning the trunk toward the stack.', forearm_flexors: 'Grip the handle.' },
  breathing: ['Breathe out as you row, breathe in as you lower.', 'About 1.5 s up, short squeeze, 2 s down'],
  rx: ['2-4 per arm', '10-15', '1.5-0.5-2-0.5 (row-hold-lower-pause, seconds)', '2-3 times a week', 'Add reps, then load'],
  phases: [
    ['setup', 'Hand across under the chest', 0.5, 'Hinge at the hips with a flat back, knees soft, side-on with a low pulley on your left. Hold the handle in the right hand across under the chest, palm back; left hand on the hip.'],
    ['row', 'Row up and out', 1.5, 'Breathe out and drive the elbow up and out wide until the upper arm is about level with the shoulder.'],
    ['hold', 'Elbow wide at the top', 0.5, 'Squeeze the back of the shoulder with the hand under the elbow.'],
    ['lower', 'Lower across the body', 2.0, 'Lower slowly back across under the chest.'],
    ['reset', 'Pause, cable taut', 0.5, 'Short pause, then repeat; switch arms after the set.'],
  ],
  mistakes: [['Rounding the back in the hinge', 'Keep the chest open and the spine long; bend the knees a little more.'], ['Rowing the elbow to the hip (a lat row)', 'Keep the elbow wide, the upper arm away from the trunk.'], ['Twisting the trunk open to lift', 'Keep the shoulders square to the floor; lighten the stack.'], ['Shrugging', 'Keep the shoulder blade down and the neck long.']],
  kin: [['Horizontal abduction', 'Upper arm from across the body to about perpendicular to the trunk at shoulder level (clinical opinion); posterior deltoid activity varies with hand position (Schoenfeld 2013)', ['schoenfeld2013']], ['Elbow flexion', 'From nearly straight to about 80-100 degrees with the hand under the elbow (clinical opinion)'], ['Trunk', 'Hinged, about 25 degrees above horizontal, flat back (clinical opinion)'], ['Cable', 'Low pulley on the opposite side (clinical opinion)'], ['Tempo', 'Controlled, slower down (clinical opinion)']],
  sources: ['schoenfeld2013', 'fenwick2009'],
  safety: { cautions: ['Low back discomfort in the hinge: raise the trunk higher or support the free hand on the thigh.'], modify: ['Support the free hand on a bench to unload the back.'], regressions: ['Lighter stack.', 'Chest-supported dumbbell rear delt row.'], progressions: ['Pause at the top.', 'Slower lowering (3 s).'] },
  measure: ['trunkFlexion', 55, 75], cameraOver: { threeQuarter: { yaw: 40, pitch: 20, label: '3/4' } },
});

const hg = F.hinge({ trunk: 25, knee: 20 });
const base = S2.leftOnHip(hg.pose);
const W0 = L.fk(base, hg.contacts), S = W0.shoulder_r.p;
const T = V.norm(V.sub(W0.neck_c7.p, W0.pelvis.p)), Dn = V.norm(V.sub([0, -1, 0], V.scale(T, -T[1])));
const ANCHOR = [r1(S[0] + 8), 10, -75];
const G0 = V.add(V.add(S, V.scale(Dn, L.reach(12) + 4)), [0, 0, -18]);
const E1 = V.add(S, V.add(V.scale(Dn, 4), [0, 0, L.UA - 1]));
const G1 = V.add(E1, V.add(V.scale(Dn, 26), [0, 0, -4]));
const { keys, err } = K.solveKeys({
  base, contacts: hg.contacts, N: 8, mirror: false, guess: { plane: 90, elev: 70, axial: 0, pron: 90, flex: 12 },
  gripAt: (f, k) => { const g = K.lerp(G0, G1, k); return V.add(g, V.scale(Dn, -6 * Math.sin(Math.PI * k))); },
  elbowAt: (f, k) => (k > 0.4 ? E1 : null), wElbowAt: (k) => Math.min(0.8, (k - 0.4) * 2),
  palmAt: (f, k) => V.norm(K.lerp(V.scale(T, -1), V.add(V.scale(T, -0.7), V.scale(Dn, 0.7)), k)), wPalm: 1.5,
});
const ex = K.assemble(meta, hg.contacts, keys, [K.tower(ANCHOR, [6, -12]), K.handle(ANCHOR)], { linear: true });
const rep = K.check(ID, ex, { minLine: 1, items: [K.handleClear('r')] });
const Wb = L.fk(keys[0], hg.contacts), Wt = L.fk(keys[keys.length - 1], hg.contacts);
const armT = (W) => V.angle(V.sub(W.elbow_r.p, W.shoulder_r.p), V.scale(T, -1));
K.fill(ex, {
  'Horizontal abduction': [`Upper arm ${K.deg(armT(Wb))} from the trunk line, hand ${Math.round(-Wb.wrist_r.p[2])} cm left of the midline`, `${K.deg(armT(Wt))} from the trunk line, elbow ${Math.round(Wt.elbow_r.p[2] - Wt.shoulder_r.p[2])} cm out from the shoulder`],
  'Elbow flexion': [K.deg(K.elbowAng(Wb)), K.deg(K.elbowAng(Wt))], Trunk: [`Hinged ${K.deg(90 - Math.abs(K.trunkLean(Wb)))} above horizontal`, 'Unchanged'],
  Cable: [`Low pulley ${-ANCHOR[2]} cm to the left, ${ANCHOR[1]} cm high`, `Clear of the body by at least ${rep.lines.handle_r.d} cm`], Tempo: K.tempoText(meta),
});
console.log(K.summary('Cable Bent over Contralateral Rear Delt Row', ex, rep), '\n  err', JSON.stringify(err));
