// Band Standard Biceps Curl: standing tall on the band, feet
// hip width, knees soft (planted leg contacts); one band per hand, each looped under the ball of its own foot. Hands start
// in front of the thighs at about shoulder width, palms forward, elbows by the sides. Both arms curl up with the elbows
// pinned (drifting only a little forward at the top), short squeeze, slow lower. Wrist path about the elbow
// (b6-10 curlPath). Bilateral (right arm solved, left mirrored).
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const F = require('./families/b3-shoulders');
const EQ = require('./families/equip');
const B5 = require('./families/b5-bandpush');
const G10 = require('./families/b6-10');
const K = require('./families/b7-08');
const { both } = require('./families/gear-g3attach');

const m = K.meta({
  id: 'band-standard-biceps-curl', name: 'Band Standard Biceps Curl', url: '',
  aliases: ['Resistance band biceps curl', 'Standing band curl', 'Band curl (shoulder-width grip)'], bodyPart: 'Upper Arms (biceps)', secondary: ['Forearms'],
  equipment: ['Resistance band (two, or one long band under both feet)'], mechanics: 'Isolation (elbow)', plane: 'Sagittal', side: 'bilateral', cam: 'threeQuarter',
  muscles: { target: both('biceps'), synergist: both('forearm_flexors'), stabilizer: [...both('forearm_extensors', 'ant_deltoid', 'upper_traps'), 'core'] },
  notes: { biceps_r: 'Prime mover of elbow flexion with the palm up (Coratella 2023).', forearm_flexors_r: 'Brachioradialis and the wrist flexors assist and hold the grip (Marcolin 2018).', ant_deltoid_r: 'Holds the upper arm still at the side (clinical opinion).', core: 'Keeps the trunk from leaning back (clinical opinion).' },
  breathing: { pattern: 'Breathe out as you curl up, breathe in as you lower.', cadence: 'About 1.1 s up, 0.4 s squeeze, 1.8 s down' },
  rx: { reps: '12-15', tempo: '1-0-2-0', progression: 'Stronger band, or shorten the band under the feet' },
  ph: [['Arms long', 0.6, 'Stand on the bands, feet hip width; hands in front of the thighs, palms forward.'], ['Curl', 1.1, 'Breathe out and curl both hands toward the shoulders, elbows pinned to the sides.'], ['Squeeze', 0.4, 'Squeeze the biceps at the top without letting the elbows swing forward.'], ['Lower', 1.8, 'Breathe in and lower slowly against the band to straight arms.'], ['Reset', 0.4, 'Arms long, shoulders down; repeat.']],
  mistakes: [['Swinging the trunk', 'Stand tall with the ribs down; use a lighter band if you need to lean back.'], ['Elbows drifting forward', 'Keep the elbows by the sides; the forearms do the moving.'], ['Letting the band snap the arms down', 'Lower for about two seconds.'], ['Bending the wrists', 'Keep the wrists straight and in line with the forearms.']],
  kin: [['Elbow flexion', 'About 20 to 130 degrees; elbow flexion with a supinated grip loads the biceps most (Coratella 2023; Marcolin 2018)', ['coratella2023', 'marcolin2018']], ['Upper arm', 'Stays near the trunk line (clinical opinion)', []], ['Hand spacing', 'About shoulder width (clinical opinion)', []], ['Band', 'Elastic resistance gives activity comparable to free weights at matched effort (Andersen 2010)', ['andersen2010']], ['Tempo', 'Controlled, slower down than up (clinical opinion)', []]],
  safety: { modify: ['Elbow discomfort: stop short of the very top and bottom.'], regressions: ['Lighter band.', 'Seated band curl.'], progressions: ['Stronger band.', 'Slower lowering (3 s).'] },
  act: { biceps_r: [0.2, 0.85], biceps_l: [0.2, 0.85], forearm_flexors_r: [0.3, 0.65], forearm_flexors_l: [0.3, 0.65], forearm_extensors_r: [0.2, 0.4], forearm_extensors_l: [0.2, 0.4], ant_deltoid_r: [0.12, 0.3], ant_deltoid_l: [0.12, 0.3], upper_traps_r: [0.1, 0.2], upper_traps_l: [0.1, 0.2], core: [0.15, 0.25] },
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.6, to: 1.7, label: 'Hands curl to the shoulders' }],
  checks: { plantedContacts: ['leg_r', 'leg_l'] },
});

const st = F.standing({ stance: 12, knee: 6 });
const base = clone(st.pose); base.ch.sc_r = { protract: -2, elevate: 0 }; base.ch.sc_l = clone(base.ch.sc_r);
const S0 = L.fk(base, st.contacts).shoulder_r.p;
const E0 = V.add(S0, V.scale(V.norm([0.08, -1, -0.02]), L.UA)), E1 = V.add(S0, V.scale(V.norm([0.22, -1, -0.02]), L.UA));
const path = G10.curlPath({ elbow0: E0, elbow1: E1, a0: 18, a1: 128, fwd: [1, 0, 0], palm: 'sup' });
let body = { d: 1e9 };
const near = ['thigh_r', 'pelvis', 'abdomen', 'buttock_r', 'ribcage'];
const R = K.armMod(m, {
  base: { pose: base, contacts: st.contacts }, spec: () => ({ at: path }), guess: { plane: 60, elev: 8, axial: -30, flex: 16, pron: 0 },
  props: () => B5.bandProps({ anchorJoint: 'toe_r', color: B5.COLOR.medium }), skip: /^(hand|thumb|forearm|foot)_/,
  probe: (W, pz, t) => { for (const p of [EQ.gripPoint(W, 'r').p, W.wrist_r.p]) for (const id of near) { const dd = EQ.pointShape(W, p, id) - 3; if (dd < body.d) body = { d: +dd.toFixed(2), id, t: +t.toFixed(2) }; } },
});
if (body.d < 0) { console.error(`FAIL: hand into the body ${JSON.stringify(body)}`); process.exitCode = 1; }
const { ex, rep, Wb, Wt } = R, set = H.setKin(ex);
const gap = (W) => r1(EQ.gripPoint(W, 'r').p[2] - EQ.gripPoint(W, 'l').p[2]);
set('Elbow flexion', 'setup', `${K.d0(K.elbowAng(Wb))} (arms nearly straight)`); set('Elbow flexion', 'peak', `${K.d0(K.elbowAng(Wt))} at the top`);
set('Upper arm', 'setup', `${K.d0(K.humElev(Wb))} from the trunk line`); set('Upper arm', 'peak', `${K.d0(K.humElev(Wt))} (elbows drift a little forward)`);
set('Hand spacing', 'setup', `Grip points ${gap(Wb)} cm apart`); set('Hand spacing', 'peak', `${gap(Wt)} cm apart at the top`);
set('Band', 'setup', `One band per hand under the ball of each foot; strands ${rep.strand[0]} cm`); set('Band', 'peak', `Strands ${rep.strand[1]} cm at the top; at least ${r1(rep.line.d)} cm from the body`);
set('Tempo', 'setup', 'Pause 0.6 s with the arms long'); set('Tempo', 'peak', '1.1 s up, 0.4 s squeeze, 1.8 s down, 0.4 s pause');
console.log(`Band Standard Biceps Curl: wrote ${K.finish(ex, rep)}\n  err ${JSON.stringify(R.err)} body ${JSON.stringify(body)}\n  ${JSON.stringify(rep)}`);
