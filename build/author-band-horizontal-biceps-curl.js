// Band Horizontal Biceps Curl:
// standing tall, feet hip width (planted leg contacts), facing a rack with one band looped round each upright at
// shoulder height. The arms reach straight forward at shoulder height, palms up; keeping the upper arms level and still,
// the hands curl back toward the forehead against the bands (a "double biceps" front curl), then the arms straighten
// slowly. Wrist path about the fixed elbow (b6-10 curlPath). Bilateral (right solved, left mirrored).
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const F = require('./families/b3-shoulders');
const BP = require('./families/b5-bandpull');
const G10 = require('./families/b6-10');
const K = require('./families/b7-08');
const { both } = require('./families/gear-g3attach');

const m = K.meta({
  id: 'band-horizontal-biceps-curl', name: 'Band Horizontal Biceps Curl', url: '',
  aliases: ['Band high curl', 'Standing band curl, arms at shoulder height', 'Band front double biceps curl'], bodyPart: 'Upper Arms (biceps)', secondary: ['Forearms', 'Front of the shoulders'],
  equipment: ['Resistance band (two)', 'Rack (band anchors)'], mechanics: 'Isolation (elbow)', plane: 'Sagittal', side: 'bilateral', cam: 'side',
  muscles: { target: both('biceps'), synergist: both('forearm_flexors'), stabilizer: [...both('ant_deltoid', 'forearm_extensors', 'upper_traps', 'serratus'), 'core'] },
  notes: { biceps_r: 'Flexes the elbow against the band with the upper arm level in front; shoulder flexion favours the short head (Oliveira 2009).', forearm_flexors_r: 'Grip and assist elbow flexion (Marcolin 2018).', ant_deltoid_r: 'Holds the arms up at shoulder height against the band (clinical opinion).', core: 'Resists the forward pull of the bands (clinical opinion).' },
  breathing: { pattern: 'Breathe out as you curl, breathe in as you straighten the arms.', cadence: 'About 1.1 s up, 0.4 s squeeze, 1.8 s down' },
  rx: { reps: '10-15', tempo: '1-0-2-0', progression: 'Stronger band, or step back from the rack' },
  ph: [['Arms forward', 0.6, 'Face the rack, bands at shoulder height; arms straight forward, palms up.'], ['Curl', 1.1, 'Breathe out and curl the hands back toward the forehead; the elbows stay level.'], ['Squeeze', 0.4, 'Squeeze the biceps at the top.'], ['Lower', 1.8, 'Breathe in and straighten the arms slowly against the bands.'], ['Reset', 0.4, 'Arms nearly straight at shoulder height; repeat.']],
  mistakes: [['Elbows dropping', 'Keep the upper arms level with the shoulders the whole set.'], ['Leaning back', 'Stay tall; step closer to the rack for less tension.'], ['Bending the wrists', 'Keep the wrists straight.'], ['Locking the elbows hard at the bottom', 'Stop just short of fully straight.']],
  kin: [['Elbow flexion', 'About 15 to 110 degrees (clinical opinion; Coratella 2023)', ['coratella2023']], ['Upper arm', 'Held level at shoulder height (about 90 degrees of flexion); shoulder flexion shifts emphasis toward the short head (Oliveira 2009)', ['oliveira2009']], ['Band', 'Looped round the rack uprights at shoulder height; elastic resistance (Andersen 2010)', ['andersen2010']], ['Tempo', 'Controlled (clinical opinion)', []]],
  safety: { modify: ['Shoulder tires first: lower the elbows a little below shoulder height.'], regressions: ['Band standard biceps curl.'], progressions: ['Stronger band.', 'Hold 2 s at the top.'] },
  act: { biceps_r: [0.25, 0.85], biceps_l: [0.25, 0.85], forearm_flexors_r: [0.3, 0.6], forearm_flexors_l: [0.3, 0.6], ant_deltoid_r: [0.4, 0.5], ant_deltoid_l: [0.4, 0.5], forearm_extensors_r: [0.2, 0.35], forearm_extensors_l: [0.2, 0.35], upper_traps_r: [0.15, 0.22], upper_traps_l: [0.15, 0.22], serratus_r: [0.15, 0.22], serratus_l: [0.15, 0.22], core: [0.18, 0.28] },
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.6, to: 1.7, label: 'Hands curl toward the forehead' }],
  checks: { plantedContacts: ['leg_r', 'leg_l'] },
});

const ENV = (k, d) => +(process.env[k] ?? d);
const st = F.standing({ stance: 12, knee: 6 });
const base = clone(st.pose); base.ch.sc_r = { protract: 4, elevate: 2 }; base.ch.sc_l = clone(base.ch.sc_r);
const S0 = L.fk(base, st.contacts).shoulder_r.p, A = ENV('UA_DEG', 88) * Math.PI / 180;
const E = V.add(S0, V.scale(V.norm([Math.sin(A), -Math.cos(A), -0.06]), L.UA));
const path = G10.curlPath({ elbow0: E, a0: 14, a1: 110, fwd: [0, 1, 0], palm: 'sup' });
const RP = BP.rackPair({ x: r1(S0[0] + ENV('AX', 110)), y: r1(S0[1] + ENV('AY', -4)), width: r1(2 * S0[2] - 4), hookY: 140 });
const probe = K.minProbe((W) => K.handClear(W, 'r', { r: 2 }));
const R = K.armMod(m, {
  base: { pose: base, contacts: st.contacts }, spec: () => ({ at: path }), guess: { plane: 88, elev: 88, axial: -30, flex: 14, pron: 0 },
  props: () => [RP.rack, ...RP.bands], probe: probe.probe, minLine: 0.5,
});
if (probe.d < 0) { console.error(`FAIL: hand into the body ${JSON.stringify(probe)}`); process.exitCode = 1; }
const { ex, rep, Wb, Wt } = R, set = H.setKin(ex);
set('Elbow flexion', 'setup', `${K.d0(K.elbowAng(Wb))} (arms nearly straight)`); set('Elbow flexion', 'peak', `${K.d0(K.elbowAng(Wt))} at the top`);
set('Upper arm', 'setup', `${K.d0(K.humElev(Wb))} in front of the trunk line`); set('Upper arm', 'peak', 'Unchanged (elbows level and fixed)');
set('Band', 'setup', `Looped round the rack uprights ${r1(RP.anchors.r[0] - S0[0])} cm in front, ${RP.anchors.r[1]} cm up; strands ${rep.strand[0]} cm`); set('Band', 'peak', `Strands ${rep.strand[1]} cm at the top; at least ${r1(rep.line.d)} cm from the body`);
set('Tempo', 'setup', 'Pause 0.6 s with the arms long'); set('Tempo', 'peak', '1.1 s up, 0.4 s squeeze, 1.8 s down, 0.4 s pause');
console.log(`Band Horizontal Biceps Curl: wrote ${K.finish(ex, rep)}\n  err ${JSON.stringify(R.err)} probe ${JSON.stringify(probe)}\n  ${JSON.stringify(rep)}`);
