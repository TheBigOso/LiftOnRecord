// Cable Lying Reverse Fly: lying face up on a flat bench
// set between two cable towers, buttocks on the seat end and the upper back and head on the pad, feet planted on the
// floor (leg contacts). The pulleys sit about 1.5 m high beside the chest and the cables cross: the right hand holds the
// D-handle from the left pulley and the left hand the one from the right. From the arms pointing straight up (palms
// facing, hands just apart over the chest) the arms open out to the sides in a wide arc with a soft fixed elbow
// (horizontal abduction against the cables pulling up and across) until the hands are about level with the bench, then
// return slowly. Bilateral (right arm solved on an arc of grip targets, left mirrored). Family build/families/b7-06.js.
const L = require('./lib');
const { V, r1 } = L;
const CH = require('./families/b3-chest');
const K = require('./families/b7-06');

const ID = 'cable-lying-reverse-fly';
const meta = K.writeMeta({
  id: ID, name: 'Cable Lying Reverse Fly', url: '',
  aliases: ['Supine cable reverse fly', 'Lying crossover cable rear delt fly', 'Bench cable reverse fly (crossed cables)'],
  bodyPart: 'Shoulders (posterior deltoid)', secondary: ['Upper back (rhomboids, middle trapezius)'], equipment: ['Cable machine (two towers)', 'D-handles', 'Flat bench'],
  difficulty: 'Intermediate', mechanics: 'Isolation (shoulder)', plane: 'Transverse',
  muscles: { target: ['post_deltoid*'], synergist: ['rhomboids_midtrap*', 'infraspinatus*', 'lat_deltoid*'], stabilizer: ['core', 'forearm_flexors*'] },
  notes: { post_deltoid: 'Prime mover: horizontal abduction against the crossed cables.', rhomboids_midtrap: 'Draw the shoulder blades together on the bench as the arms open.', infraspinatus: 'Helps the posterior deltoid and keeps the shoulder centred.', lat_deltoid: 'Assists near the end of the arc.', core: 'Keeps the back still on the bench.', forearm_flexors: 'Grip the handles.' },
  breathing: ['Breathe out as the arms open, breathe in as they return.', 'About 1.5 s out, short pause, 2 s back'],
  rx: ['2-4', '12-20', '1.5-0.4-2-0.5 (open-hold-return-pause, seconds)', '2-3 times a week', 'Add reps, then load'],
  phases: [
    ['setup', 'Arms up, hands together', 0.5, 'Lie on a flat bench between two towers with the pulleys about 1.5 m high. Cross the cables: right hand holds the left handle, left hand the right one; arms straight up over the chest, palms facing.'],
    ['open', 'Open the arms', 1.5, 'Breathe out and open both arms out to the sides in a wide arc, elbows soft and fixed.'],
    ['hold', 'Arms out wide', 0.4, 'Pause with the hands about level with the bench; squeeze the shoulder blades together.'],
    ['return', 'Return over the chest', 2.0, 'Let the cables bring the arms back up slowly along the same arc.'],
    ['reset', 'Pause, cables taut', 0.5, 'Short pause with the hands just apart over the chest, then repeat.'],
  ],
  mistakes: [['Bending the elbows to pull the handles down', 'Keep the same soft elbow throughout.'], ['Arching the back off the bench', 'Keep the ribs down and the back flat; lighten the stack.'], ['Letting the arms snap back up', 'Return in about 2 s.'], ['Dropping the hands far below the bench', 'Stop about level with the bench.']],
  kin: [['Horizontal abduction', 'From the arms vertical to about 90 degrees out to the sides (clinical opinion); posterior deltoid activity varies with hand position (Schoenfeld 2013)', ['schoenfeld2013']], ['Elbow flexion', 'Soft, about 10-20 degrees, fixed (clinical opinion)'], ['Grip', 'Neutral at the top, the palm turning up as the arm opens'], ['Cable', 'Crossed cables from pulleys about 1.5 m high beside the chest (clinical opinion)'], ['Tempo', 'Controlled, slower back (clinical opinion)']],
  sources: ['schoenfeld2013', 'campos2020'],
  safety: { cautions: ['Hand the handles back to the pulleys one at a time at the end of the set; do not let go with the arms out wide.'], modify: ['Smaller arc, stopping above the bench.'], regressions: ['Lighter stack.', 'Band pull-apart lying on the floor.'], progressions: ['Pause in the open position.', 'Slower return (3 s).'] },
  measure: ['kneeFlexion', 75, 95], cameraOver: { threeQuarter: { yaw: 70, pitch: 30, label: '3/4' } },
});

const { B, base, contacts } = CH.benchBase(0);
const W0 = L.fk(base, contacts), S = W0.shoulder_r.p, REACH = L.reach(14) + 7, DEG = Math.PI / 180;
const ang = (k) => (4 + 88 * k) * DEG;
const ANCHOR_R = [r1(S[0] + 4), 150, -85]; // the right hand's pulley (on the left); the left hand's is mirrored
const ANCHOR_L = [ANCHOR_R[0], 150, 85];
const { keys, err } = K.solveKeys({
  base, contacts, N: 8, guess: { plane: 90, elev: 90, axial: 0, pron: 0, flex: 14 }, flexAt: () => 14,
  gripAt: (f, k) => V.add(S, V.scale([0.04, Math.cos(ang(k)), Math.sin(ang(k))], REACH)),
  palmAt: (f, k) => V.norm([0, Math.sin(ang(k)), -Math.cos(ang(k))]), wPalm: 2,
});
const props = [B.prop, K.tower(ANCHOR_R, [0, -12], 'tower_l'), K.tower(ANCHOR_L, [0, 12], 'tower_r'), K.handle(ANCHOR_R, 'r'), K.handle(ANCHOR_L, 'l')];
const ex = K.assemble(meta, contacts, keys, props, { linear: true });
const rep = K.check(ID, ex, { minLine: 1, items: [K.handleClear('r'), K.handleClear('l')] });
const Wb = L.fk(keys[0], contacts), Wt = L.fk(keys[keys.length - 1], contacts);
const hab = (W) => { const u = V.sub(W.elbow_r.p, W.shoulder_r.p); return Math.atan2(u[2], u[1]) / L.R.DEG; };
K.fill(ex, {
  'Horizontal abduction': [`Arm ${K.deg(hab(Wb))} from vertical`, `${K.deg(hab(Wt))} out to the side, hand ${Math.round(Wt.wrist_r.p[1] - B.top)} cm above the bench top`],
  'Elbow flexion': [K.deg(K.elbowAng(Wb)), K.deg(K.elbowAng(Wt))], Grip: ['Neutral, palms facing', 'Palms turned up'],
  Cable: [`Pulleys ${ANCHOR_R[1]} cm high, ${Math.abs(ANCHOR_R[2])} cm out each side, cables crossed`, `Clear of the body by at least ${Math.min(rep.lines.handle_r.d, rep.lines.handle_l.d)} cm`], Tempo: K.tempoText(meta),
});
console.log(K.summary('Cable Lying Reverse Fly', ex, rep), '\n  err', JSON.stringify(err));
