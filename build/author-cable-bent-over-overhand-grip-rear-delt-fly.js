// Cable Bent Over Overhand Grip Rear Delt Fly: standing
// between two cable towers in a hip hinge with a flat back (trunk about 25 degrees above horizontal), knees bent about
// 20 degrees, feet hip width (planted leg contacts). The cables cross under the chest from two low pulleys: the right
// hand holds the D-handle from the left pulley and the left hand the one from the right, overhand (palms facing back).
// With soft fixed elbows the arms sweep out to the sides to about shoulder level (palms turning down), then return
// slowly until the hands are just apart under the chest. Bilateral (right arm on an arc of grip targets, left
// mirrored). Family build/families/b7-06.js.
const L = require('./lib');
const { V, r1 } = L;
const F = require('./families/b3-shoulders');
const K = require('./families/b7-06');

const ID = 'cable-bent-over-overhand-grip-rear-delt-fly';
const meta = K.writeMeta({
  id: ID, name: 'Cable Bent Over Overhand Grip Rear Delt Fly', url: '',
  aliases: ['Bent-over cable crossover reverse fly', 'Cable rear delt fly, overhand grip', 'Bent-over crossed-cable rear lateral raise'],
  bodyPart: 'Shoulders (posterior deltoid)', secondary: ['Upper back (rhomboids, middle trapezius)', 'Lower back (isometric)'], equipment: ['Cable machine (two towers)', 'D-handles'],
  difficulty: 'Intermediate', mechanics: 'Isolation (shoulder)', plane: 'Transverse',
  muscles: { target: ['post_deltoid*'], synergist: ['rhomboids_midtrap*', 'infraspinatus*', 'lat_deltoid*'], stabilizer: ['spinal_extensors*', 'hamstrings*', 'glute_max*', 'forearm_flexors*'] },
  notes: { post_deltoid: 'Prime mover: horizontal abduction of the arms against the crossed cables; Schoenfeld 2013 compared hand positions for the posterior shoulder.', rhomboids_midtrap: 'Draw the shoulder blades together at the top.', infraspinatus: 'Helps the posterior deltoid.', lat_deltoid: 'Assists near shoulder level.', spinal_extensors: 'Hold the flat back in the hinge.', hamstrings: 'Hold the hip hinge.', glute_max: 'Holds the hip hinge.', forearm_flexors: 'Grip the handles.' },
  breathing: ['Breathe out as the arms open, breathe in as they return.', 'About 1.5 s out, short squeeze, 2 s back'],
  rx: ['2-4', '12-20', '1.5-0.4-2-0.5 (open-hold-return-pause, seconds)', '2-3 times a week', 'Add reps, then load'],
  phases: [
    ['setup', 'Hands crossed under the chest', 0.5, 'Stand between two low pulleys and hinge with a flat back, knees soft. Cross the cables: right hand holds the left handle, left hand the right, palms facing back, hands just apart under the chest.'],
    ['open', 'Sweep the arms out', 1.5, 'Breathe out and sweep both arms out to the sides, elbows soft and fixed, until the hands reach about shoulder level.'],
    ['hold', 'Arms out wide', 0.4, 'Squeeze the shoulder blades together briefly, palms facing the floor.'],
    ['return', 'Return under the chest', 2.0, 'Return slowly along the same arc.'],
    ['reset', 'Pause, cables taut', 0.5, 'Short pause with the hands just apart, then repeat.'],
  ],
  mistakes: [['Lifting the trunk as the arms open', 'Hold the hinge angle still; lighten the stack.'], ['Bending the elbows to row', 'Keep the same soft elbow throughout.'], ['Shrugging', 'Keep the neck long and the shoulder blades down.'], ['Rounding the back', 'Keep the chest open; bend the knees a little more.']],
  kin: [['Horizontal abduction', 'From the arms hanging to about shoulder level out to the sides (clinical opinion; Schoenfeld 2013)', ['schoenfeld2013']], ['Elbow flexion', 'Soft, about 10-20 degrees, fixed (clinical opinion)'], ['Trunk', 'Hinged, about 25 degrees above horizontal (clinical opinion)'], ['Cable', 'Crossed from two low pulleys (clinical opinion)'], ['Tempo', 'Controlled, slower back (clinical opinion)']],
  sources: ['schoenfeld2013', 'campos2020'],
  safety: { cautions: ['Low back discomfort: raise the trunk or use a chest-supported variation.'], modify: ['Smaller arc.'], regressions: ['Lighter stack.', 'Seated cable reverse fly.'], progressions: ['Pause at the top.', 'Slower return (3 s).'] },
  measure: ['trunkFlexion', 55, 75], cameraOver: { threeQuarter: { yaw: 40, pitch: 22, label: '3/4' } },
});

const hg = F.hinge({ trunk: 25, knee: 20 });
const base = L.clone(hg.pose);
const W0 = L.fk(base, hg.contacts), S = W0.shoulder_r.p;
const T = V.norm(V.sub(W0.neck_c7.p, W0.pelvis.p)), Dn = V.norm(V.sub([0, -1, 0], V.scale(T, -T[1])));
const REACH = L.reach(14) + 7, DEG = Math.PI / 180, ang = (k) => (2 + 82 * k) * DEG;
const ANCHOR_R = [r1(S[0] + 6), 10, -62], ANCHOR_L = [ANCHOR_R[0], 10, 62];
const { keys, err } = K.solveKeys({
  base, contacts: hg.contacts, N: 8, guess: { plane: 90, elev: 70, axial: 0, pron: 90, flex: 14 }, flexAt: () => 14,
  gripAt: (f, k) => V.add(S, V.scale(V.add(V.scale(Dn, Math.cos(ang(k))), [0, 0, Math.sin(ang(k))]), REACH)),
  palmAt: (f, k) => V.norm(K.lerp(V.scale(T, -1), [0, -1, 0], k)), wPalm: 2,
});
const props = [K.tower(ANCHOR_R, [6, -12], 'tower_l'), K.tower(ANCHOR_L, [6, 12], 'tower_r'), K.handle(ANCHOR_R, 'r'), K.handle(ANCHOR_L, 'l')];
const ex = K.assemble(meta, hg.contacts, keys, props, { linear: true });
const rep = K.check(ID, ex, { minLine: 1, items: [K.handleClear('r'), K.handleClear('l')] });
const Wb = L.fk(keys[0], hg.contacts), Wt = L.fk(keys[keys.length - 1], hg.contacts);
const armD = (W) => V.angle(V.sub(W.elbow_r.p, W.shoulder_r.p), Dn);
K.fill(ex, {
  'Horizontal abduction': [`Arm ${K.deg(armD(Wb))} from hanging`, `${K.deg(armD(Wt))} out, hand ${Math.round(Wt.wrist_r.p[1] - Wt.shoulder_r.p[1])} cm vs shoulder height`],
  'Elbow flexion': [K.deg(K.elbowAng(Wb)), K.deg(K.elbowAng(Wt))], Trunk: [`Hinged ${K.deg(90 - Math.abs(K.trunkLean(Wb)))} above horizontal`, 'Unchanged'],
  Cable: [`Low pulleys ${Math.abs(ANCHOR_R[2])} cm out each side, cables crossed`, `Clear of the body by at least ${Math.min(rep.lines.handle_r.d, rep.lines.handle_l.d)} cm`], Tempo: K.tempoText(meta),
});
console.log(K.summary('Cable Bent Over Overhand Grip Rear Delt Fly', ex, rep), '\n  err', JSON.stringify(err));
