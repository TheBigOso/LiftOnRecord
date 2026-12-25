// Cable Face Pull with External Rotation: standing tall
// facing a cable pulley set at about eye level, feet hip width (planted leg contacts), knees soft. A rope (cable
// attachment 'rope', two hands, the hands about 45 cm apart, the rope ends flexing a little) is pulled from the arms reaching toward the
// pulley to beside the face, elbows out at shoulder height; the shoulders then turn out so the forearms rotate up until
// the hands are above the elbows (a "W" / goalpost finish, palms forward). Slow return along the same path. Bilateral
// (right arm solved on grip / elbow targets, left mirrored). Family build/families/b7-06.js.
const L = require('./lib');
const { V, r1 } = L;
const F = require('./families/b3-shoulders');
const B = require('./families/b5-cablepull');
const K = require('./families/b7-06');

const ID = 'cable-face-pull-with-external-rotation';
const meta = K.writeMeta({
  id: ID, name: 'Cable Face Pull with External Rotation', url: '',
  aliases: ['Rope face pull to external rotation', 'Face pull with a W finish', 'Cable face pull and rotate'],
  bodyPart: 'Shoulders (posterior deltoid, rotator cuff)', secondary: ['Upper back (rhomboids, middle and lower trapezius)'], equipment: ['Cable machine', 'Rope attachment'],
  difficulty: 'Intermediate', mechanics: 'Compound (pull)', plane: 'Transverse',
  muscles: { target: ['post_deltoid*', 'infraspinatus*'], synergist: ['rhomboids_midtrap*', 'upper_traps*', 'lat_deltoid*', 'biceps*'], stabilizer: ['core', 'forearm_flexors*'] },
  notes: { post_deltoid: 'Pulls the elbows out and back at shoulder height.', infraspinatus: 'Turns the shoulders out to lift the forearms into the W finish (Reinold 2004 found high infraspinatus activity in external rotation exercises).', rhomboids_midtrap: 'Draw the shoulder blades together at the finish.', upper_traps: 'Hold the shoulder blades up and rotated with the arms at shoulder height.', lat_deltoid: 'Keeps the elbows up at shoulder height.', biceps: 'Bend the elbows during the pull.', core: 'Keeps the trunk still; no leaning back.', forearm_flexors: 'Grip the rope.' },
  breathing: ['Breathe out as you pull and rotate, breathe in on the way back.', 'About 1.5 s pull and rotate, short hold, 2 s back'],
  rx: ['2-4', '12-15', '1.5-0.5-2-0.5 (pull-hold-back-pause, seconds)', '2-3 times a week', 'Add reps, then load; longer hold in the W'],
  phases: [
    ['setup', 'Arms reaching to the pulley', 0.5, 'Stand facing a pulley at about eye level, rope in both hands, palms facing each other, arms long toward the pulley.'],
    ['pull', 'Pull to the face and rotate', 1.6, 'Breathe out, pull the rope toward the face with the elbows high and wide, then turn the shoulders out so the hands rise above the elbows.'],
    ['hold', 'W position', 0.5, 'Hold with the forearms up, palms forward, shoulder blades together and down.'],
    ['return', 'Return to the reach', 2.0, 'Rotate back and reach the arms toward the pulley slowly.'],
    ['reset', 'Pause, cable taut', 0.5, 'Short pause with the arms long, then repeat.'],
  ],
  mistakes: [['Leaning back to pull the weight', 'Stand tall over the feet and lighten the stack.'], ['Elbows dropping below the shoulders', 'Keep the elbows at shoulder height through the pull.'], ['Skipping the rotation', 'Finish every rep with the hands above the elbows.'], ['Shrugging toward the ears', 'Keep the neck long and the shoulder blades down.']],
  kin: [['Elbow height', 'At about shoulder height (90 degrees of elevation) from the pull to the finish (clinical opinion)'], ['Horizontal abduction', 'From reaching forward to about the frontal plane (clinical opinion)'], ['External rotation', 'Forearms from horizontal to about vertical at the finish; Reinold 2004 reported high infraspinatus activity in external rotation work', ['reinold2004']], ['Elbow flexion', 'From nearly straight to about 90-110 degrees (clinical opinion)'], ['Rope', 'Pulley at about eye level; hands about 45 cm apart (the rope ends flex a little)'], ['Tempo', 'Controlled, slower on the way back (clinical opinion)']],
  sources: ['reinold2004', 'schoenfeld2013'],
  safety: { cautions: ['Pain at the front of the shoulder in the W position: rotate less.'], modify: ['Stop at the face pull (no rotation) until the rotation is pain-free.'], regressions: ['Lighter stack.', 'Band face pull.'], progressions: ['Longer hold in the W.', 'Slower return (3 s).'] },
  measure: ['kneeFlexion', 2, 14], cameraOver: { threeQuarter: { yaw: 40, pitch: 14, label: '3/4' } },
});

const st = F.standing({ stance: 12, knee: 6 });
const base = L.clone(st.pose); base.ch.neck_c7 = { rot: 0, flex: 0 }; base.ch.head_c1 = { rot: 0, flex: 0 };
const trunkAt = (f, k) => { const p = L.clone(base); const s = K.through([[0, [10, 2]], [0.55, [-14, 4]], [1, [-16, 6]]], k); p.ch.sc_r = { protract: r1(s[0]), elevate: r1(s[1]) }; p.ch.sc_l = L.clone(p.ch.sc_r); return p; };
const W0 = L.fk(base, st.contacts), S = W0.shoulder_r.p, HALF = 24;
const eyeY = W0.head_c1.p[1] + 5, face = B.extreme(W0, 'head', [1, 0, 0])[0];
const ANCHOR = [r1(S[0] + 120), r1(eyeY + 4), 0];
const toA = V.norm([ANCHOR[0] - S[0], ANCHOR[1] - S[1], 0]), REACH = L.reach(12) + 7;
const G0 = V.add([S[0], S[1], HALF], V.scale(toA, Math.sqrt(REACH * REACH - (S[2] - HALF) ** 2)));
const Gm = [r1(face + 8), r1(S[1] + 8), HALF], G2 = [r1(S[0] + 6), r1(S[1] + 34), HALF];
const D0 = V.norm(V.sub(G0, S)), D1 = B.armDir(35, 92), Dm = B.armDir(40, 90);
const { keys, err } = K.solveKeys({
  base, trunkAt, contacts: st.contacts, N: 12, guess: { plane: 80, elev: 90, axial: -40, pron: 0, flex: 12 },
  gripAt: (f, k) => K.through([[0, G0], [0.55, Gm], [1, G2]], k),
  elbowAt: (f, k) => V.add(S, V.scale(V.norm(K.through([[0, D0], [0.55, Dm], [1, D1]], k)), L.UA)), wElbowAt: () => 0.4,
  palmAt: (f, k) => V.norm(K.through([[0, [0, 0, -1]], [0.55, [0.3, 0, -1]], [1, [1, 0.2, -0.4]]], k)), wPalm: 1.5,
});
const ex = K.assemble(meta, st.contacts, keys, [K.tower(ANCHOR, [10, -45]), K.rope(ANCHOR)], { linear: true });
const rep = K.check(ID, ex, { minLine: 1, width: true, maxWidth: 8, items: [(W) => { const rc = B.ropeClear(W, ANCHOR); return { d: rc.d, id: rc.id }; }] });
const Wb = L.fk(keys[0], st.contacts), Wt = L.fk(keys[keys.length - 1], st.contacts);
const hAbd = (W) => { const u = V.sub(W.elbow_r.p, W.shoulder_r.p); return Math.atan2(u[0], u[2]) / L.R.DEG; };
const foreUp = (W) => V.angle(V.sub(W.wrist_r.p, W.elbow_r.p), [0, 1, 0]);
K.fill(ex, {
  'Elbow height': [`${K.deg(K.humElev(Wb))} of elevation (reaching)`, `${K.deg(K.humElev(Wt))}, elbow ${Math.round(Wt.elbow_r.p[1] - Wt.shoulder_r.p[1])} cm vs the shoulder joint`],
  'Horizontal abduction': [`Upper arm ${K.deg(hAbd(Wb))} in front of the frontal plane`, `${K.deg(Math.abs(hAbd(Wt)))} ${hAbd(Wt) < 0 ? 'behind' : 'in front of'} the frontal plane`],
  'External rotation': [`Forearm ${K.deg(foreUp(Wb))} from vertical (in line with the cable)`, `Forearm ${K.deg(foreUp(Wt))} from vertical, hands above the elbows`],
  'Elbow flexion': [K.deg(K.elbowAng(Wb)), K.deg(K.elbowAng(Wt))],
  Rope: [`Pulley ${ANCHOR[1]} cm high, ${Math.round(ANCHOR[0] - S[0])} cm in front`, `Hands ${rep.width.join('-')} cm apart; cable clear by ${rep.lines.rope.d} cm or more`], Tempo: K.tempoText(meta),
});
console.log(K.summary('Cable Face Pull with External Rotation', ex, rep), '\n  err', JSON.stringify(err));
if (process.env.DBG) for (const k of keys) { const W = L.fk(k, st.contacts); console.log(require('./families/equip').barAt(W).width.toFixed(1), JSON.stringify(k.ch.shoulder_r), JSON.stringify(k.ch.elbow_r), JSON.stringify(k.ch.wrist_r)); }
