// Resistance Band Standing Underhand Lat Pulldown: standing
// facing a pull-up bar, feet about hip width (planted leg contacts), knees soft. A band is looped over the bar in front of
// and above the head and held in both hands (two-hand band with one anchor: a strand to each hand), underhand (palms
// toward the face) with the hands about shoulder width. From the arms long, reaching up and forward toward the bar with the
// shoulder blades lifted, the elbows drive down and back to the sides of the ribs, the hands finishing in front of the
// shoulders, the shoulder blades drawing down; then the arms reach back up under control. Bilateral (right arm solved,
// left mirrored). Family b7-04.js.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const F = require('./families/b3-shoulders');
const EQ = require('./families/equip');
const C = require('./families/eq-cable');
const B = require('./families/b5-cablepull');
const B5 = require('./families/b5-bandpush');
const X = require('./families/b6-08');
const M = require('./families/b7-04');

const ID = 'resistance-band-standing-underhand-lat-pulldown';
const meta = M.meta(M.LAT_BASE({
  id: ID, name: 'Resistance Band Standing Underhand Lat Pulldown', aliases: ['Band underhand pulldown', 'Standing supinated band pulldown', 'Band reverse-grip lat pulldown'],
  ref: M.gv(25122, 'resistance-band-standing-underhand-lat-pulldown-male', 'Resistance Band Standing Underhand Lat Pulldown'),
  equipment: ['Resistance band', 'Pull-up bar or high anchor'],
  muscles: { target: ['lats*'], synergist: ['biceps*', 'rhomboids_midtrap*', 'post_deltoid*', 'forearm_flexors*'], stabilizer: ['core', 'glute_max*', 'spinal_extensors*'], lengthened: ['lats*'] },
  notes: { lats: 'Prime mover: pulls the upper arms down to the sides.', biceps: 'Bends the elbows; the underhand grip loads them more.', rhomboids_midtrap: 'Draw the shoulder blades down and together.', post_deltoid: 'Helps pull the arms back.', forearm_flexors: 'Grip the band.', core: 'Braces the trunk so it does not arch.', glute_max: 'Steady the hips while standing.', spinal_extensors: 'Hold the chest up.' },
  sources: ['lehman2004', 'lusk2010', 'andersen2010'],
  safety: { cautions: ['Stop if sharp pain, numbness or tingling occurs.', 'Check the band for nicks and loop it securely over the bar; a snapping band can hit the face.'], modify: ['Shoulder discomfort overhead: step back so the start is lower.'], regressions: ['Lighter band.', 'Kneeling version.'], progressions: ['Heavier band.', 'Pause 1 s at the bottom.', 'Cable lat pulldown.'] },
  phases: M.PULL([
    'Stand facing the bar the band is looped over, feet hip width, knees soft; hold the band underhand, hands about shoulder width, arms long reaching up and forward.',
    'Breathe out; set the shoulder blades down, then drive the elbows down and back to the sides of the ribs.',
    'Hands in front of the shoulders, elbows tucked, chest up.',
    'Breathe in and let the arms reach back up under control.',
    'Let the shoulder blades lift for a full stretch, then pull again.',
  ], { labels: ['Arms long toward the bar', 'Pull down', 'Hands at the shoulders', 'Reach back up', 'Stretch'] }),
  mistakes: [['Arching the low back to pull', 'Brace the trunk and keep the ribs down.'], ['Shrugging at the bottom', 'Keep the shoulders down away from the ears.'], ['Letting the band snap the arms up', 'Control the return.'], ['Bending the wrists back', 'Keep the wrists straight.']],
  kin: [['Grip', 'Underhand, about shoulder width; the supinated grip loads the biceps more (Lusk 2010)', ['lusk2010']], ['Elbow flexion', 'From nearly straight to about 110-130 degrees (clinical opinion)'],
    ['Shoulder elevation', 'From up and forward to the upper arms beside the trunk (clinical opinion)'], ['Band', 'Elastic resistance rises as the band stretches (Andersen 2010)', ['andersen2010']], ['Tempo', 'Controlled, about 1 s down and 2 s up (clinical opinion)']],
  measure: 'rootTravel',
}));

const ENV = (k, v) => +(process.env[k] ?? v);
const HALF = 18, TOPFLEX = 14, BAR_H = 215;
const st = F.standing({ stance: 14, knee: 8, lean: 0 }), contacts = st.contacts;
const base = clone(st.pose); base.ch.neck_c7 = { rot: 0, flex: -4 }; base.ch.head_c1 = { rot: 0, flex: -6 };
const trunkAt = (f, k) => { const p = clone(base); p.ch.sc_r = { protract: r1(6 - 14 * k), elevate: r1(16 - 22 * k) }; p.ch.sc_l = clone(p.ch.sc_r); return p; };
const W0 = L.fk(trunkAt(0, 0), contacts), W1 = L.fk(trunkAt(1, 1), contacts), S0 = W0.shoulder_r.p, S1 = W1.shoulder_r.p;
const BAR_X = r1(S0[0] + ENV('BX', 60)), ANCHOR = [BAR_X, BAR_H - 1.6, 0];
const R0 = L.reach(TOPFLEX) + 7;
const toA = V.norm([ANCHOR[0] - S0[0], ANCHOR[1] - S0[1], 0]);
const G0 = V.add([S0[0], S0[1], HALF], V.scale(toA, Math.sqrt(R0 * R0 - (S0[2] - HALF) ** 2)));
const G1 = [r1(B.extreme(W1, 'chest', [1, 0, 0])[0] + ENV('GX', 7)), r1(S1[1] - ENV('GY', 2)), HALF];
const D0 = V.norm(V.sub(G0, S0)), D1 = B.armDir(ENV('PL', 55), ENV('EL', 25));
const gripAt = (f, k) => { const g = B.lerpV(G0, G1, k); g[0] += 4 * Math.sin(Math.PI * k); g[2] = HALF; return g; };
const elbowAt = (f, k, W) => V.add(W.shoulder_r.p, V.scale(V.norm(B.lerpV(D0, D1, k)), L.UA));
const palmAt = (f, k, W) => { const u = V.norm(V.sub(gripAt(f, k), elbowAt(f, k, W))); return V.norm(V.sub([-1, 0, 0], V.scale(u, -u[0]))); };
const { poses, err, names } = X.pullKeys2({ reverse: true, wAxial: 0.01, N: 12,
  contacts, trunkAt, guess: { plane: 60, elev: 40, axial: 0, pron: -5, flex: 120 },
  gripAt, elbowAt, wElbowAt: () => 0.3, palmAt, axis: [0, 0, 1], wPalm: 3,
});
const keyframes = B.pullFrames(meta, names, { go: 'pull', hold: 'squeeze', back: 'return', rest: 'reset' });

const ex = H.module_(meta, contacts, poses, keyframes);
ex.props = [EQ.pullupBar({ x: BAR_X, height: BAR_H }).prop, B5.bandTwoHand({ anchor: ANCHOR, color: B5.COLOR.medium })];
let hb = { d: 1e9 };
const { rep, fail } = M.check(ID, ex, { lines: [{ anchor: ANCHOR, side: 'r' }, { anchor: ANCHOR, side: 'l' }], measure: 'rootTravel', probe: (W) => {
  for (const s of ['r', 'l']) { const c = M.gripClear(W, s, ['head', 'jaw', 'chest', 'ribcage']); if (c.d < hb.d) hb = c; }
} });
if (hb.d < 0) fail(`hands into the body ${JSON.stringify(hb)}`);

const Wt = L.fk(poses.start, contacts), Wb = L.fk(poses.end, contacts), set = H.setKin(ex), d = M.d;
const wd = (W) => Math.round(V.len(V.sub(EQ.gripPoint(W, 'r').p, EQ.gripPoint(W, 'l').p)));
set('Grip', 'setup', `Underhand, ${wd(Wt)} cm between the hands`); set('Grip', 'peak', 'Unchanged');
set('Elbow flexion', 'setup', `${d(C.elbowAng(Wt))} (arms long)`); set('Elbow flexion', 'peak', `${d(C.elbowAng(Wb))}`);
set('Shoulder elevation', 'setup', `${d(B.armTrunk(Wt))} from the trunk, reaching toward the bar`); set('Shoulder elevation', 'peak', `${d(B.armTrunk(Wb))}`);
set('Band', 'setup', `Looped over a bar ${BAR_H} cm high, ${Math.round(BAR_X - Wt.pelvis.p[0])} cm in front of the hips`); set('Band', 'peak', 'Stretched longest with the hands at the shoulders');
set('Tempo', 'setup', 'Stretch 0.5 s at the top'); set('Tempo', 'peak', '1.3 s down, 0.4 s hold, 2 s up');
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  keys ${JSON.stringify(err)}\n  ${JSON.stringify(rep)}\n  hb ${JSON.stringify(hb)}`);
