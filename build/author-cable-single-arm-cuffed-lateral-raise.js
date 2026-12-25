// Cable Single Arm Cuffed Lateral Raise: standing side-on
// to a low pulley on the left, feet hip width (planted leg contacts), knees soft, left hand on the hip. A cuff (the
// gear-pack ankle-strap cuff, worn on the right forearm just above the wrist) is clipped to the cable, which runs IN FRONT
// of the body from the pulley to the right wrist, so the hand starts just in front of the right thigh and stays open.
// The arm rises out to the side to about shoulder height in the scapular plane, elbow soft, then lowers back in front of
// the thigh under control. The front-crossing version of author-cable-single-arm-cuffed-lateral-raise.js (copied
// from it). Authored right (the player mirrors it). Family build/families/b7-06.js.
const L = require('./lib');
const { V } = L;
const S2 = require('./families/b4-shoulders2');
const F = require('./families/b3-shoulders');
const K = require('./families/b7-06');

const ID = 'cable-single-arm-cuffed-lateral-raise';
const meta = K.writeMeta({
  id: ID, name: 'Cable Single Arm Cuffed Lateral Raise', url: '',
  aliases: ['One-arm cable lateral raise with a wrist cuff', 'Cuffed cable side raise', 'Single-arm strap cable lateral raise'],
  bodyPart: 'Shoulders (lateral deltoid)', secondary: ['Upper back (trapezius)', 'Core'], equipment: ['Cable machine', 'Wrist cuff (ankle strap)'],
  difficulty: 'Intermediate', mechanics: 'Isolation (shoulder)', plane: 'Frontal', uni: true,
  muscles: { target: ['lat_deltoid*'], synergist: ['post_deltoid*', 'ant_deltoid*', 'upper_traps*', 'serratus*'], stabilizer: ['infraspinatus*', 'obliques*', 'core'] },
  notes: { lat_deltoid: 'Prime mover: abducts the arm against the cable; the cuff takes the grip out of the lift and the low pulley across the body keeps tension at the bottom.', post_deltoid: 'Minor help as the arm passes the frontal plane.', ant_deltoid: 'Minor help in abduction.', upper_traps: 'Upward rotation of the shoulder blade; shrugging shifts work here.', serratus: 'Upward rotation of the shoulder blade as the arm rises.', infraspinatus: 'Rotator cuff: keeps the ball of the shoulder centred.', obliques: 'Resist the side pull of the cable.', core: 'Keeps the trunk still and upright.' },
  breathing: ['Breathe out as you raise, breathe in as you lower.', 'About 2 s up, short pause, about 2 s down'],
  rx: ['2-4 per arm', '12-20', '2-0.4-2-0.6 (up-pause-down-pause, seconds)', '2-3 times a week', 'Add reps, then one plate on the stack; slower lowering'],
  phases: [
    ['setup', 'Hand by the thigh', 0.6, 'Stand side-on to a low pulley on your left, cuff on the right wrist, the cable running in front of your thighs; left hand on the hip, knees soft.'],
    ['raise', 'Raise out to the side', 1.8, 'Breathe out and lift the arm out to the side, elbow soft, leading with the elbow; keep the hand relaxed.'],
    ['top', 'Shoulder height', 0.4, 'Stop at about shoulder height with the shoulder down, away from the ear.'],
    ['lower', 'Lower to the thigh', 2.0, 'Lower slowly in about 2 s back to the front of the thigh; do not let the cable pull the arm across.'],
    ['reset', 'Pause, cable taut', 0.6, 'Brief pause with tension on the cable, then repeat; switch arms after the set.'],
  ],
  mistakes: [['Leaning away from the stack to swing the arm up', 'Stand tall and lighten the stack.'], ['Shrugging toward the ear', 'Think of reaching the elbow out long, shoulder blade down.'], ['Raising well above shoulder height', 'Stop at about 90 degrees; raises above 90 degrees were linked to impingement signs (impingement study 2014).'], ['Gripping with the hand', 'Let the cuff carry the load; keep the hand relaxed.']],
  kin: [['Shoulder abduction', 'From the hand by the thigh to about 90 degrees (Coratella 2020 range for lateral raises)', ['coratella2020', 'impinge2014']], ['Plane of elevation', 'Scapular plane, about 20-30 degrees in front of the frontal plane (clinical opinion)'], ['Elbow flexion', 'Soft, about 10-20 degrees, held nearly constant (clinical opinion)'], ['Cable', 'Runs in front of the body from the low pulley to the cuff (clinical opinion)'], ['Trunk', 'Upright (clinical opinion)'], ['Tempo', 'About 2 s up, a short pause, 2 s down (clinical opinion)']],
  sources: ['coratella2020', 'campos2020', 'impinge2014'],
  safety: { cautions: ['A pinching feeling at the top of the shoulder: lower the end point.'], modify: ['Raise only to about 70-80 degrees.', 'Hold the tower with the free hand for balance.'], regressions: ['Lighter stack.', 'Dumbbell lateral raise.'], progressions: ['Slower lowering (3 s).', 'A 2 s hold at the top.'] },
  measure: ['kneeFlexion', 2, 14],
});

const ANCHOR = [+(process.env.AX ?? 30), 22, -46]; // low pulley in front and to the left
const st = F.standing({ stance: 12, knee: 6 });
const base = S2.leftOnHip(st.pose);
const A = { plane: +(process.env.PA ?? 40), elev: 14, axial: -10, flex: 12, pron: 90, sc: [0, 0] }, B = { plane: 25, elev: 86, axial: -10, flex: 16, pron: 90, sc: [0, 6] };
const keys = K.seq((f) => K.setArm(L.clone(base), 'r', K.lerp(A, B, f)), 6);
const cf = K.cuff(ANCHOR, 'r', { ring: K.ringToward(L.fk(keys[2], st.contacts), 'r', ANCHOR) });
const ex = K.assemble(meta, st.contacts, keys, [K.tower(ANCHOR, [8, -12]), cf]);
const rep = K.check(ID, ex, { minLine: 1 });
const Wb = L.fk(keys[0], st.contacts), Wt = L.fk(keys[6], st.contacts);
K.fill(ex, {
  'Shoulder abduction': [`${K.deg(K.humElev(Wb))} (hand by the front of the thigh)`, `${K.deg(K.humElev(Wt))} (elbow ${Math.round(Wt.elbow_r.p[1] - Wt.shoulder_r.p[1])} cm from shoulder height)`],
  'Plane of elevation': [`${K.deg(K.planeDeg(Wb))} from the frontal plane`, `${K.deg(K.planeDeg(Wt))}`],
  'Elbow flexion': [K.deg(K.elbowAng(Wb)), K.deg(K.elbowAng(Wt))],
  Cable: [`Low pulley ${ANCHOR[0]} cm in front, ${-ANCHOR[2]} cm to the left, ${ANCHOR[1]} cm high`, `Clear of the body by at least ${rep.lines.cuff_r.d} cm`],
  Trunk: [K.leanText(Wb), K.leanText(Wt)], Tempo: K.tempoText(meta),
});
console.log(K.summary('Cable Single Arm Cuffed Lateral Raise', ex, rep), '\n  wrist', Wb.wrist_r.p.map(L.r1), Wt.wrist_r.p.map(L.r1));
