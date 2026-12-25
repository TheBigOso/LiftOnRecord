// Band Cross Chest Biceps Curl: standing tall, feet hip
// width (planted leg contacts), the band looped under the ball of the right foot, left hand on the hip. The right hand
// starts beside the thigh with a neutral (hammer) grip; the elbow stays near the side as the hand curls up and across the
// body toward the left shoulder, then lowers the same way. Wrist path about a near-fixed elbow (b6-10 curlPath) with the
// forearm sweeping up and inward; palm turning from facing the thigh to facing the chest. authoredSide 'right'.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const F = require('./families/b3-shoulders');
const S2 = require('./families/b4-shoulders2');
const B5 = require('./families/b5-bandpush');
const G10 = require('./families/b6-10');
const K = require('./families/b7-08');

const m = K.meta({
  id: 'band-cross-chest-biceps-curl', name: 'Band Cross Chest Biceps Curl', url: '',
  aliases: ['Band cross-body curl', 'Band cross-body hammer curl', 'Band pinwheel curl'], bodyPart: 'Upper Arms (biceps, brachialis)', secondary: ['Forearms (brachioradialis)'],
  equipment: ['Resistance band (under the right foot)'], mechanics: 'Isolation (elbow)', plane: 'Multiplanar', side: 'right', cam: 'front',
  muscles: { target: ['biceps_r'], synergist: ['forearm_flexors_r'], stabilizer: ['forearm_extensors_r', 'ant_deltoid_r', 'pec_r', 'core', 'obliques_l'] },
  notes: { biceps_r: 'Flexes the elbow; the neutral grip shares the work with brachialis and brachioradialis (Marcolin 2018).', forearm_flexors_r: 'Brachioradialis is strongly active with the thumb up (Marcolin 2018).', pec_r: 'Holds the upper arm in toward the chest as the hand crosses (clinical opinion).', ant_deltoid_r: 'Steadies the upper arm (clinical opinion).', core: 'Keeps the trunk square (clinical opinion).', obliques_l: 'Resist twisting toward the working arm (clinical opinion).' },
  breathing: { pattern: 'Breathe out as the hand curls across, breathe in as it lowers.', cadence: 'About 1.1 s up, 0.4 s squeeze, 1.8 s down' },
  rx: { reps: '10-15 per side', tempo: '1-0-2-0', progression: 'Stronger band' },
  ph: [['Arm long', 0.6, 'Band under the right foot, hand beside the thigh, thumb forward; left hand on the hip.'], ['Curl across', 1.1, 'Breathe out and curl the hand up and across toward the left shoulder; elbow near the side.'], ['Squeeze', 0.4, 'Squeeze with the hand in front of the left chest.'], ['Lower', 1.8, 'Breathe in and lower the hand back to the right thigh slowly.'], ['Reset', 0.4, 'Arm long; repeat, then switch sides.']],
  mistakes: [['Twisting the trunk', 'Keep the hips and shoulders square; only the arm moves.'], ['Elbow flying out', 'Keep the elbow close to the ribs.'], ['Swinging up', 'Curl under control, slower on the way down.']],
  kin: [['Elbow flexion', 'About 20 to 125 degrees (clinical opinion)', []], ['Hand path', 'Up and across to the opposite shoulder; a neutral grip brings in brachioradialis (Marcolin 2018)', ['marcolin2018']], ['Band', 'Under the right foot; elastic resistance (Andersen 2010)', ['andersen2010']], ['Tempo', 'Controlled (clinical opinion)', []]],
  safety: { modify: ['Wrist discomfort: keep the hand in line with the forearm.'], regressions: ['Band standing hammer curl.'], progressions: ['Stronger band.'] },
  act: { biceps_r: [0.2, 0.8], forearm_flexors_r: [0.3, 0.75], forearm_extensors_r: [0.2, 0.4], ant_deltoid_r: [0.12, 0.3], pec_r: [0.1, 0.3], core: [0.15, 0.25], obliques_l: [0.12, 0.25] },
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.6, to: 1.7, label: 'Hand curls across the chest' }],
  checks: { plantedContacts: ['leg_r', 'leg_l'] },
});

const ENV = (k, d) => +(process.env[k] ?? d);
const st = F.standing({ stance: 12, knee: 6 });
let base = clone(st.pose); base.ch.sc_r = { protract: 2, elevate: 0 };
base = S2.leftOnHip(base);
const S0 = L.fk(base, st.contacts).shoulder_r.p;
const E0 = V.add(S0, V.scale(V.norm([0.08, -1, 0.1]), L.UA)), E1 = V.add(S0, V.scale(V.norm([ENV('EX', 0.7), -1, ENV('EZ', -0.2)]), L.UA));
const curl = G10.curlPath({ elbow0: E0, elbow1: E1, a0: 16, a1: ENV('A1', 122), fwd: V.norm([1, 0, -ENV('IN', 1.3)]), palm: 'hammer' });
const probe = K.minProbe((W) => K.handClear(W, 'r', { r: 2 }));
const R = K.armMod(m, {
  base: { pose: base, contacts: st.contacts }, mirror: false, guess: { plane: 40, elev: 8, axial: 0, flex: 16, pron: 70 },
  spec: (f) => ({ at: (S) => { const k = curl(S, f), d = V.norm(V.sub(k.wrist, k.elbow)), med = V.lerp([0, 0, -1], [-1, 0, -0.2], f); return Object.assign(k, { palm: V.norm(V.sub(med, V.scale(d, V.dot(med, d)))) }); } }),
  props: () => B5.bandProps({ anchorJoint: 'toe_r', sides: ['r'], color: B5.COLOR.medium }), skip: /^(hand|thumb|forearm)_r$|^foot_r$/, probe: probe.probe,
});
if (probe.d < 0) { console.error(`FAIL: hand into the body ${JSON.stringify(probe)}`); process.exitCode = 1; }
const { ex, rep, Wb, Wt } = R, set = H.setKin(ex);
set('Elbow flexion', 'setup', `${K.d0(K.elbowAng(Wb))} (arm long)`); set('Elbow flexion', 'peak', `${K.d0(K.elbowAng(Wt))} at the top`);
set('Hand path', 'setup', 'Beside the right thigh, thumb forward'); set('Hand path', 'peak', `In front of the chest, hand ${r1(-require("./families/equip").gripPoint(Wt, "r").p[2])} cm past the midline toward the left shoulder; at least ${r1(probe.d + 2)} cm off the body`);
set('Band', 'setup', `Under the ball of the right foot; strand ${rep.strand[0]} cm`); set('Band', 'peak', `Strand ${rep.strand[1]} cm at the top; at least ${r1(rep.line.d)} cm from the body`);
set('Tempo', 'setup', 'Pause 0.6 s with the arm long'); set('Tempo', 'peak', '1.1 s up, 0.4 s squeeze, 1.8 s down, 0.4 s pause');
console.log(`Band Cross Chest Biceps Curl: wrote ${K.finish(ex, rep)}\n  err ${JSON.stringify(R.err)} probe ${JSON.stringify(probe)} top wrist ${Wt.wrist_r.p.map(r1)}\n  ${JSON.stringify(rep)}`);
