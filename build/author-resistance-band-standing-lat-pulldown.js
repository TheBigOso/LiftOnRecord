// Resistance Band Standing Lat Pulldown:
// a band looped over a pull-up bar in front of the athlete, one end in
// each hand (two strands from the bar). Standing tall, feet hip width, arms long reaching up and forward toward the bar
// with the shoulder blades lifted; the elbows drive down and back to the sides until the hands are beside the shoulders,
// the shoulder blades drawn down and together, then the arms rise again under control. Bilateral (right arm solved, left
// mirrored; b6-08 pullKeys2 as author-cable-kneeling-pulldown.js on a standing base).
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const EQ = require('./families/equip');
const C = require('./families/eq-cable');
const B = require('./families/b5-cablepull');
const B5 = require('./families/b5-bandpush');
const X = require('./families/b6-08');
const G = require('./families/b6-10');
const B7 = require('./families/b7-03');
const ID = 'resistance-band-standing-lat-pulldown';
const ENV = (k, v) => +(process.env[k] ?? v);
const meta = B7.meta({
  id: ID, name: 'Resistance Band Standing Lat Pulldown', url: B7.gv(ID, 24712), aliases: ['Standing band pulldown', 'Band lat pulldown (standing)', 'Resistance band pull-down'],
  bodyPart: 'Back (lats)', secondary: ['Upper Arms (biceps)', 'Shoulders (rear)'], equipment: ['Resistance band', 'Pull-up bar (anchor)'], difficulty: 'Beginner',
  mechanics: 'Compound (shoulder adduction and extension, elbow flexion)', plane: 'Multiplanar', laterality: 'Bilateral, symmetric',
  muscles: { target: ['lats*'], synergist: ['biceps*', 'rhomboids_midtrap*', 'post_deltoid*', 'forearm_flexors*'], stabilizer: ['core', 'glute_max*', 'spinal_extensors*'], lengthened: ['lats*'] },
  notes: { lats: 'Pull the elbows down to the sides against the band.', biceps: 'Bend the elbows.', rhomboids_midtrap: 'Draw the shoulder blades together and down.', post_deltoid: 'Helps take the arms back.', forearm_flexors: 'Hold the band ends.', core: 'Keeps the ribs down as the arms come down.', glute_max: 'Keeps the hips steady.', spinal_extensors: 'Hold the trunk tall.' },
  breathing: ['Breathe out as you pull down, in as the arms rise.', 'About 1.2 s down, 2 s up'],
  rx: ['3', '12-15', '1.2 s down, brief squeeze, 2 s up', '2-3 times a week', 'Heavier band; then a pause at the bottom'],
  phases: [['setup', 'Arms reaching up', 0, 0.5, 'natural', 0.3, 'Stand facing the bar, feet hip width; a band end in each hand, arms long reaching up and forward.'],
    ['pull', 'Pull down', 0.5, 1.7, 'exhale', 1, 'Drive the elbows down and back to the sides until the hands are beside the shoulders.'],
    ['squeeze', 'Squeeze', 1.7, 2.1, 'hold', 1, 'Shoulder blades down and together, chest up.'],
    ['return', 'Rise under control', 2.1, 4.1, 'inhale', 0.6, 'Let the arms rise back up slowly against the band.'],
    ['reset', 'Stretch', 4.1, 4.6, 'natural', 0.3, 'Reach long at the top, shoulder blades lifting.']],
  mistakes: [['Leaning far back', 'Stay tall; step closer or use a lighter band.'], ['Shrugging as you pull', 'Start each rep by drawing the shoulder blades down.'], ['Pulling with the hands only', 'Lead with the elbows.'], ['Letting the band snap back', 'Rise over about 2 s.']],
  kin: [['Elbow path', 'Elbows travel down and back to the sides (Lehman 2004)', ['lehman2004']], ['Elbow flexion', 'From nearly straight to about 90-110 degrees (common coaching)'], ['Shoulder elevation', 'From overhead to about 30-50 degrees from the trunk (common coaching)'], ['Band', 'Two strands from the bar; tension rises as the band stretches'], ['Tempo', 'About 1-1.5 s down and 2 s up (clinical opinion)']],
  sources: ['lehman2004'],
  safety: { cautions: ['Check the band for nicks and that it is looped securely over the bar.'], modify: ['Lighter band.', 'Stand closer to the bar.'], regressions: ['Band kneeling one-arm pulldown.'], progressions: ['Heavier band.', 'Lat pulldown.'] },
  camera: 'threeQuarter', planted: ['leg_r', 'leg_l'], measure: 'trunkFlexion',
});
const st = L.POSES.standing({ stance: 14 }); st.pose.root.pos[1] = r1(st.pose.root.pos[1] - 0.4); const contacts = st.contacts;
const HALF = ENV('HALF', 30), TOPFLEX = 10;
const trunkAt = (f, k) => {
  const p = clone(st.pose);
  p.ch.spine_t6 = { rot: 0, latFlex: 0, flex: r1(-3 * k) };
  p.ch.sc_r = { protract: r1(4 - 12 * k), elevate: r1(18 - 24 * k) }; p.ch.sc_l = clone(p.ch.sc_r);
  p.ch.neck_c7 = { rot: 0, flex: 0 }; p.ch.head_c1 = { rot: 0, flex: -6 };
  return p;
};
const W0 = L.fk(trunkAt(0, 0), contacts), W1 = L.fk(trunkAt(1, 1), contacts), S0 = W0.shoulder_r.p, S1 = W1.shoulder_r.p;
const R0 = L.reach(TOPFLEX) + 7.5, UP = ENV('UPA', 62) * Math.PI / 180; // reach up and forward, UP from horizontal
const dz = HALF - S0[2], rh = Math.sqrt(R0 * R0 - dz * dz);
const G0 = [r1(S0[0] + rh * Math.cos(UP)), r1(S0[1] + rh * Math.sin(UP)), HALF];
const G1 = [r1(S1[0] + ENV('GX', 12)), r1(S1[1] + ENV('GY', 2)), HALF];
const D0 = V.norm(V.sub(G0, S0)), D1 = B.armDir(ENV('PL', -10), ENV('EL', 38));
const gripAt = (f, k) => { const g = B.lerpV(G0, G1, k); g[2] = HALF; return g; };
const elbowAt = (f, k, W) => V.add(W.shoulder_r.p, V.scale(V.norm(B.lerpV(D0, D1, k)), L.UA));
const palmAt = (f, k, W) => { const u = V.norm(V.sub(gripAt(f, k), elbowAt(f, k, W))); return V.norm(V.sub([1, 0, 0], V.scale(u, u[0]))); };
const { poses, err, names } = X.pullKeys2({ reverse: false, wAxial: 0.004, contacts, trunkAt, guess: { plane: 50, elev: 150, axial: 0, pron: 90, flex: TOPFLEX },
  gripAt, elbowAt, wElbowAt: () => 0.25, palmAt, wPalm: 2, N: 14 });
const keyframes = B.pullFrames(meta, names, { go: 'pull', hold: 'squeeze', back: 'return', rest: 'reset' });
const ex = H.module_(meta, contacts, poses, keyframes);
const ANCHOR = [r1(S0[0] + ENV('AX', 75)), 225, 0];
ex.props = [EQ.pullupBar({ x: ANCHOR[0], height: 226.6, width: 120 }).prop, B5.bandTwoHand({ anchor: ANCHOR, color: B5.COLOR.medium })];
const rep = G.bandCheck(ID, ex, { minLine: 1, maxJump: 5 });
const pk = X.measurePeak(ex); ex.checks.measure = { name: 'trunkFlexion', min: Math.max(0, Math.floor(pk - 6)), max: Math.ceil(pk + 6) };
const Wt = L.fk(poses.start, contacts), Wb = L.fk(poses.end, contacts), set = H.setKin(ex), d = (v) => `≈${Math.round(v)}°`;
set('Elbow path', 'setup', `Arms reaching up and forward toward the bar`); set('Elbow path', 'peak', `Elbows ${Math.round(Wb.shoulder_r.p[1] - Wb.elbow_r.p[1])} cm below and ${Math.round(Wb.shoulder_r.p[0] - Wb.elbow_r.p[0])} cm behind the shoulders`);
set('Elbow flexion', 'setup', `${d(C.elbowAng(Wt))} (arms long)`); set('Elbow flexion', 'peak', d(C.elbowAng(Wb)));
set('Shoulder elevation', 'setup', `${d(B.armTrunk(Wt))} from the trunk`); set('Shoulder elevation', 'peak', d(B.armTrunk(Wb)));
set('Band', 'setup', `Looped over a bar ${ANCHOR[1]} cm up, ${r1(ANCHOR[0] - S0[0])} cm in front of the shoulders`); set('Band', 'peak', `Strands clear of the head and body (${JSON.stringify(rep.band || rep.line || {})})`);
set('Tempo', 'setup', 'Stretch 0.5 s at the top'); set('Tempo', 'peak', '1.2 s down, 0.4 s squeeze, 2 s up');
console.log(`Resistance Band Standing Lat Pulldown: wrote ${L.write(ex)}\n  keys ${JSON.stringify(err)}\n  G0 ${G0} G1 ${G1}\n  ${JSON.stringify(rep)} peak ${pk}`);
