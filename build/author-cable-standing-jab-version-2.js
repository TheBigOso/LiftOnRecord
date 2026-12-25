// Cable Standing Jab (VERSION 2): standing with the back to
// a cable tower, feet about hip width, knees soft (planted leg contacts), both fists up in a guard by the chin. The right
// hand holds a D-handle on the cable from a high pulley behind, above head height and a little out to the right (so the cable runs over the shoulder). The right fist
// punches straight forward to the arm nearly straight at shoulder height, the fist turning palm-down and the trunk turning
// a little to the left behind the punch, then comes back to the guard under control; the left fist stays in its guard.
// Authored on the right arm (the player mirrors it). Family build/families/b7-06.js (meta writer, loop checks) and
// b5-cablepull.js pullKeys.
const L = require('./lib');
const { V, r1, clone } = L;
const F = require('./families/b3-shoulders');
const B = require('./families/b5-cablepull');
const K = require('./families/b7-06');

const ID = 'cable-standing-jab-version-2';
const meta = K.writeMeta({
  id: ID, name: 'Cable Standing Jab (VERSION 2)', url: '',
  aliases: ['Cable punch', 'Standing cable jab', 'Resisted cable straight punch'],
  bodyPart: 'Waist (obliques) and shoulders', secondary: ['Chest', 'Triceps'], equipment: ['Cable machine (high pulley)', 'D-handle'],
  difficulty: 'Beginner', mechanics: 'Compound (push with trunk rotation)', plane: 'Transverse', uni: true,
  muscles: { target: ['obliques*', 'ant_deltoid_r'], synergist: ['pec_r', 'triceps_r', 'serratus_r'], stabilizer: ['core', 'glute_med*', 'forearm_flexors_r', 'ant_deltoid_l'] },
  notes: { obliques: 'Turn the trunk behind the punch and stop it at the end (clinical opinion).', ant_deltoid_r: 'Drives the arm forward against the cable.', pec_r: 'Helps push the arm forward.', triceps_r: 'Straightens the elbow.', serratus_r: 'Reaches the shoulder blade forward at the end of the punch.', core: 'Braces the trunk.', glute_med: 'Keeps the stance steady.', forearm_flexors_r: 'Grip the handle.', ant_deltoid_l: 'Holds the left fist up in the guard.' },
  breathing: ['Breathe out sharply with each punch, breathe in as the fist returns.', 'About 0.5 s out, 1 s back'],
  rx: ['3 per side', '10-15', 'fast out, 1 s back', '1-3 times a week', 'Add reps or speed before load'],
  phases: [
    ['setup', 'Guard', 0.6, 'Stand with the back to the tower, feet about hip width, knees soft. Hold the handle in the right hand, both fists up by the chin.'],
    ['press', 'Jab', 0.5, 'Breathe out sharply and punch the right fist straight forward, turning the fist palm-down and the trunk a little behind it.'],
    ['top', 'Arm long', 0.2, 'Stop with the elbow soft, not snapped straight.'],
    ['lower', 'Back to the guard', 1.0, 'Bring the fist back to the chin under control against the cable.'],
    ['reset', 'Guard', 0.5, 'Reset the guard and go again; switch sides after the set.'],
  ],
  breaths: ['natural', 'exhale', 'hold', 'inhale', 'natural'],
  mistakes: [['Snapping the elbow straight', 'Stop with a soft elbow at the end of the punch.'], ['Dropping the other hand from the guard', 'Keep the left fist up by the chin.'], ['Letting the cable pull the arm back fast', 'Return the fist under control.'], ['Leaning forward into the punch', 'Stay tall; turn the trunk, do not tip it.']],
  kin: [['Shoulder elevation', 'From the elbow down in the guard to the arm at about shoulder height (clinical opinion)'], ['Elbow flexion', 'From well bent in the guard to nearly straight (clinical opinion)'], ['Trunk', 'A small turn of the trunk behind the punch (clinical opinion)'], ['Cable', 'Pulley behind and above head height, so the cable runs over the shoulder and resists the punch (clinical opinion)'], ['Tempo', 'Fast punch, controlled return (clinical opinion)']],
  sources: [],
  safety: { cautions: ['Keep the elbow soft at the end of each punch.'], modify: ['Lighter stack, slower punches.'], regressions: ['Band punch.'], progressions: ['Alternate both hands from a split stance.'] },
  measure: ['kneeFlexion', 2, 14], cameraOver: { threeQuarter: { yaw: 50, pitch: 12, label: '3/4' } },
});

const st = F.standing({ stance: 12, knee: 6 });
const base = clone(st.pose); base.ch.neck_c7 = { rot: 0, flex: 0 }; base.ch.head_c1 = { rot: 0, flex: 2 };
const TURN = -10;
const trunkAt = (f, k) => { const p = clone(base); p.ch.spine_t12 = { rot: r1(TURN * 0.5 * k), flex: 0, latFlex: 0 }; p.ch.spine_t6 = { rot: r1(TURN * 0.5 * k), flex: 0, latFlex: 0 }; p.ch.head_c1 = { rot: r1(-TURN * k), flex: 2 }; p.ch.sc_r = { protract: r1(10 * k), elevate: 0 }; return p; };
const REACH = L.reach(12) + 7, off0 = [18, 8, -8], dir1 = V.norm([1, -0.02, -0.18]);
const gripAt = (f, k, W) => { const S = W.shoulder_r.p, a = V.add(S, off0), b = V.add(S, V.scale(dir1, REACH)); return V.add(V.scale(a, 1 - k), V.scale(b, k)); };
const W0 = L.fk(trunkAt(0, 0), st.contacts), S0 = W0.shoulder_r.p;
const E0 = V.add(S0, V.scale(B.armDir(70, 25), L.UA));
let guardL = null;
const r = B.pullKeys({
  N: 8, contacts: st.contacts, trunkAt, gripAt, mirror: false, guess: { plane: 80, elev: 30, axial: -60, pron: 90, flex: 140 },
  palmAt: (f, k) => V.norm(V.add(V.scale([0, 0, -1], 1 - k), V.scale([0, -1, 0], k))), wPalm: 1.5,
  elbowAt: (f, k, W) => (k < 0.3 ? V.add(W.shoulder_r.p, V.scale(B.armDir(70, 25), L.UA)) : null), wElbowAt: () => 0.6,
  post: (q, f) => { if (f === 0) guardL = { s: clone(q.ch.shoulder_r), e: clone(q.ch.elbow_r), w: clone(q.ch.wrist_r) }; q.ch.shoulder_l = clone(guardL.s); q.ch.elbow_l = clone(guardL.e); q.ch.wrist_l = clone(guardL.w); return q; },
});
void E0;
const keys = r.names.map((n) => K.strip(r.poses[n]));
const ANCHOR = [r1(S0[0] - 110), r1(S0[1] + 40), r1(S0[2] + 18)];
const ex = K.assemble(meta, st.contacts, keys, [K.tower(ANCHOR, [-8, 12]), K.handle(ANCHOR)], { linear: true });
const rep = K.check(ID, ex, { minLine: 1, items: [K.handleClear('r')] });
const Wb = L.fk(keys[0], st.contacts), Wt = L.fk(keys[keys.length - 1], st.contacts);
K.fill(ex, {
  'Shoulder elevation': [K.deg(K.humElev(Wb)), K.deg(K.humElev(Wt))], 'Elbow flexion': [K.deg(K.elbowAng(Wb)), K.deg(K.elbowAng(Wt))],
  Trunk: ['Square, fists in the guard', `Turned about ${Math.abs(TURN)}° to the left behind the punch`], Cable: [`Pulley ${r1(S0[0] - ANCHOR[0])} cm behind, ${ANCHOR[1]} cm high`, `Clear of the body by at least ${rep.lines.handle_r.d} cm`], Tempo: K.tempoText(meta),
});
console.log(K.summary('Cable Standing Jab (VERSION 2)', ex, rep), '\n  err', JSON.stringify(r.err));
