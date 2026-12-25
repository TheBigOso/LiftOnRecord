// Cable Standing Push Pull (VERSION 3): standing
// between two cable towers, feet about hip width (planted leg contacts), knees soft, a slight forward lean with the trunk
// braced. The right hand holds a D-handle on a cable from a pulley behind and out to the right at about shoulder height
// (a one-arm standing chest press); the left hand holds a D-handle on a cable from a pulley in front at about chest height
// (a one-arm standing row, neutral grip). At the same time the right arm presses forward from beside the chest to arm's
// length while the left arm rows from arm's length back to beside the ribs; short hold; then both return together (the
// right hand comes back to the chest as the left arm reaches forward). Authored with the press on the right (the player
// mirrors it). Family build/families/b8-31.js; press path b5-cablepush.js pressPath (as author-cable-standing-chest-
// press.js), row keys on eq-cable armR solved for the right arm and mirrored onto the left (the trunk is symmetric).
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const F = require('./families/b3-shoulders');
const EQ = require('./families/equip');
const C = require('./families/eq-cable');
const P = require('./families/b5-cablepush');
const X6 = require('./families/b7-06');
const K = require('./families/b8-31');
const M = K.M;
const ID = 'cable-standing-push-pull-version-3';
const meta = M.meta({
  id: ID, name: 'Cable Standing Push Pull (VERSION 3)', aliases: ['Cable push-pull', 'Standing cable press and row', 'Two-tower cable push pull'],
  ref: K.ref('', 'Cable Standing Push Pull (VERSION 3)'),
  bodyPart: 'Back and chest', secondary: ['Shoulders', 'Upper arms', 'Core (anti-rotation)'], difficulty: 'Intermediate',
  mechanics: 'Compound (one-arm press with one-arm row)', plane: 'Multiplanar', laterality: 'Unilateral (opposite arms)', side: 'right',
  equipment: ['Cable machine (two towers)', 'Two D-handles'],
  muscles: { target: ['pec_r', 'lats_l', 'rhomboids_midtrap_l'], synergist: ['ant_deltoid_r', 'triceps_r', 'post_deltoid_l', 'biceps_l'], stabilizer: ['obliques*', 'core', 'serratus_r', 'forearm_flexors*', 'glute_med*'] },
  notes: { pec_r: 'Presses the right handle forward.', lats_l: 'Pull the left arm back beside the trunk.', rhomboids_midtrap_l: 'Draw the left shoulder blade back.', ant_deltoid_r: 'Helps press forward.', triceps_r: 'Straighten the right elbow.', post_deltoid_l: 'Helps pull the left arm back.', biceps_l: 'Bend the left elbow.', obliques: 'Resist the two cables twisting the trunk in opposite directions.', core: 'Braces the trunk.', serratus_r: 'Reaches the right shoulder blade forward at the end of the press.', forearm_flexors: 'Grip the handles.', glute_med: 'Keep the pelvis level and square.' },
  breathing: ['Breathe out as you push and pull, breathe in as both arms return.', 'About 1.3 s out, short hold, about 2 s back'],
  rx: ['2-3', '8-12 per side', '1.3-0.4-2-0.5 (push and pull-hold-return-pause, seconds)', '1-2 times a week', 'Add reps, then a plate on each stack'],
  sources: ['saeterbakken2013', 'fenwick2009'],
  phases: M.PULL([
    'Stand between the towers, feet hip width, knees soft; right handle beside the chest (cable from behind), left arm reaching forward to the front cable, neutral grip.',
    'Breathe out and press the right handle forward while rowing the left handle back to the ribs; keep the hips and shoulders square.',
    'Hold briefly: right arm long, left elbow back, trunk braced.',
    'Breathe in and let both handles return together under control.',
    'Pause, re-brace, then push and pull again; switch arms after the set.',
  ], { t: [0.5, 1.3, 0.4, 2.0, 0.5], labels: ['Start', 'Push and pull', 'Hold', 'Return', 'Pause'], effort: [0.3, 0.9, 1, 0.6, 0.3] }),
  mistakes: [['Twisting the trunk to move the handles', 'Keep the shoulders and hips square; the arms move, the trunk resists.'], ['Shrugging on the row', 'Pull the elbow back with the shoulder blade down.'], ['Arching the low back on the press', 'Brace with the ribs down and the knees soft.'], ['Letting the handles yank the arms back', 'Return slowly with both arms.']],
  kin: [['Press arm', 'From the hand beside the chest to arm\'s length in front (clinical opinion); standing cable presses load the trunk stabilisers more than bench pressing (Santana 2007 found standing press strength limited by trunk stability)'], ['Row arm', 'From arm\'s length to the elbow beside the ribs (clinical opinion); Fenwick 2009 measured trunk and back muscles across row variations', ['fenwick2009']], ['Trunk', 'Square and braced against the two opposite pulls (clinical opinion); Saeterbakken 2013 compared stable and unstable pressing', ['saeterbakken2013']], ['Cables', 'Press cable from behind at shoulder height, row cable from in front at chest height (clinical opinion)'], ['Tempo', 'About 1.3 s out and 2 s back (clinical opinion)']],
  safety: { cautions: ['Stop if sharp pain, numbness or tingling occurs.', 'Set both pulleys and pins before taking the handles; step in and out of the stance carefully.'], modify: ['Split stance for more balance.'], regressions: ['Lighter stacks.', 'One-arm standing press and one-arm row done separately.'], progressions: ['Slower return.', 'Staggered or narrow stance.'] },
  camera: 'threeQuarter', cameraOver: { threeQuarter: { yaw: 50, pitch: 16, label: '3/4' } }, planted: ['leg_r', 'leg_l'], measure: 'trunkFlexion',
});
const st = F.standing({ stance: 14, knee: 10, lean: 8 }), contacts = st.contacts;
const base = clone(st.pose);
base.ch.sc_r = { protract: 0, elevate: -2 }; base.ch.sc_l = clone(base.ch.sc_r);
base.ch.neck_c7 = { rot: 0, flex: 0 }; base.ch.head_c1 = { rot: 0, flex: -4 };
const W0 = L.fk(base, contacts), S = W0.shoulder_r.p, N = 6;
// right arm: press (G0 beside the chest -> G1 arm's length)
const G0 = [r1(S[0] + 23), r1(S[1] - 8), r1(S[2] + 10)], G1 = [r1(S[0] + 55.5), r1(S[1] - 4), 10];
const press = P.pressPath(base, contacts, { G0, G1, n: N });
// row (solved for the right arm, then mirrored onto the left): R0 arm's length in front -> R1 beside the ribs, palm in
const R0 = [r1(S[0] + 50), r1(S[1] - 14), 13], R1 = [r1(S[0] + 9), r1(S[1] - 26), r1(S[2] + 3)];
// solved from both ends toward the middle (arm's length: forward branch; elbow back: rowing branch)
const rowErr = [], row = [];
const solveRow = (i, g) => { const f = X6.ease(i / N), G = V.add(R0, V.scale(V.sub(R1, R0), f)); const q = C.armR(base, contacts, { grip: G, palm: [0, 0, -1], axis: [0, 1, 0], wPalm: 1.5, guess: g, wGrip: 4 }); rowErr[i] = +q.__err.grip.toFixed(2); row[i] = C.strip(q); return C.guessOf(q); };
{ let g = { plane: 90, elev: 75, axial: 0, pron: 90, flex: 15 }; for (let i = 0; i <= N / 2; i++) g = solveRow(i, g); }
{ let g = { plane: -30, elev: 42, axial: 40, pron: 90, flex: 120 }; for (let i = N; i > N / 2; i--) g = solveRow(i, g); }
const keys = press.map((k, i) => { const q = C.strip(clone(k.pose)); for (const j of ['shoulder', 'elbow', 'wrist', 'sc']) q.ch[`${j}_l`] = clone(row[i].ch[`${j}_r`]); return q; });
const Ws = L.fk(keys[0], contacts), We = L.fk(keys[N], contacts);
const AR = [-32, 138, 84], gl0 = EQ.gripPoint(Ws, 'l').p, AL = [r1(gl0[0] + 90), r1(gl0[1] + 2), r1(gl0[2] - 4)];
const props = [EQ.cableTower(AR, { offset: [-8, 10], id: 'tower_r' }), M.handle(AR, 'r', 'handle_r'), EQ.cableTower(AL, { offset: [10, 0], id: 'tower_l' }), M.handle(AL, 'l', 'handle_l')];
const ex = X6.assemble(meta, contacts, keys, props);
let hc = { d: 1e9 };
const { rep, fail } = M.check(ID, ex, { lines: [{ anchor: AR, side: 'r' }, { anchor: AL, side: 'l' }], minLine: 0.5, measure: 'trunkFlexion', probe: (W) => { for (const s of ['r', 'l']) { const c = X6.handleClear(s)(W); if (c.d < hc.d) hc = { d: +c.d.toFixed(2), id: c.id }; } } });
if (hc.d < 0) fail(`handle into the body ${JSON.stringify(hc)}`);
if (Math.max(press.worstGrip, ...rowErr) > 0.8) fail(`hands off target ${press.worstGrip} ${rowErr}`);
const set = H.setKin(ex), d = K.d;
set('Press arm', 'setup', `Right hand beside the chest, elbow ${d(C.elbowAng(Ws))}`); set('Press arm', 'peak', `Arm's length, elbow ${d(C.elbowAng(We))}`);
set('Row arm', 'setup', `Left arm forward, elbow ${d(C.elbowAng(Ws, 'l'))}`); set('Row arm', 'peak', `Left elbow back beside the ribs, ${d(C.elbowAng(We, 'l'))}`);
set('Trunk', 'setup', `${P.leanText(Ws)}, square and braced`); set('Trunk', 'peak', 'Unchanged');
set('Cables', 'setup', `Press pulley ${AR[1]} cm high behind on the right; row pulley ${AL[1]} cm high in front on the left`); set('Cables', 'peak', `Clear of the body by at least ${rep.line.d} cm`);
set('Tempo', 'setup', 'Pause 0.5 s'); set('Tempo', 'peak', '1.3 s out, 0.4 s hold, 2 s back');
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  press ${press.worstGrip} row ${rowErr} AL ${AL}\n  ${JSON.stringify(rep)}\n  handle ${JSON.stringify(hc)}`);
