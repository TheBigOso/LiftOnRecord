// Resistance Band Adduction Split Squat:
// long split stance, right foot forward and flat, left heel up on the ball of the foot (both feet planted), hands on the
// hips. A band looped round a rack upright to the right of the front leg, at knee height, is looped round the right thigh
// just above the knee, so it pulls the front knee outward; the inner thigh works to keep the knee tracking straight over
// the foot while the pelvis drops until the front knee is about 90 degrees and the back knee is just above the floor, then
// rises. Body solve as in author-band-single-leg-split-squat.js (lunge family); the band end is a body-mounted band prop
// on the right thigh (attach hip_r, offset down the thigh). Authored right leg forward.
const L = require('./lib');
const { V, Q, r1, clone } = L;
const { makeFamily } = require('./families/lunge');
const H = require('./families/hips');
const EQ = require('./families/equip');
const BC = require('./families/b5-bandcore');
const K = require('./families/b7-08');

const m = K.meta({
  id: 'resistance-band-adduction-split-squat', name: 'Resistance Band Adduction Split Squat', url: '',
  aliases: ['Banded split squat with lateral knee pull', 'Split squat with band pulling the knee out', 'Band-resisted adductor split squat'], bodyPart: 'Thighs (quadriceps, adductors)', secondary: ['Hips (glutes)'],
  equipment: ['Resistance band', 'Rack (band anchor at knee height)'], mechanics: 'Compound (knee and hip)', plane: 'Sagittal', side: 'right', cam: 'front', difficulty: 'Intermediate',
  muscles: { target: ['quads_r', 'adductors_r', 'glute_max_r'], synergist: ['hamstrings_r', 'glute_med_r', 'quads_l'], stabilizer: ['calves_r', 'calves_l', 'core', 'obliques_r'] },
  notes: { quads_r: 'Lower and raise the body on the front leg (Mausehund 2019).', adductors_r: 'Pull the front knee in against the band so it tracks over the foot (clinical opinion).', glute_max_r: 'Extends the front hip out of the bottom (Mausehund 2019).', hamstrings_r: 'Assist hip extension (clinical opinion).', glute_med_r: 'Balances the knee and pelvis in the split stance (clinical opinion).', quads_l: 'The back leg assists a little (clinical opinion).', core: 'Keeps the trunk upright (clinical opinion).' },
  breathing: { pattern: 'Breathe in on the way down, breathe out as you stand up.', cadence: 'About 1.8 s down, 0.3 s pause, 1.2 s up' },
  rx: { reps: '8-12 per side', tempo: '2-0-1-0', progression: 'Stronger band, or hold dumbbells' },
  ph: [['Split stance, band on', 0.8, 'Right foot forward, band from the upright on your right round the thigh above the knee; hands on the hips.'], ['Lower', 1.8, 'Breathe in and drop straight down; keep the front knee over the middle toes against the band.', 'inhale'], ['Bottom', 0.3, 'Front knee about 90 degrees, back knee just above the floor.'], ['Stand', 1.2, 'Breathe out and drive up through the front foot, knee still tracking straight.', 'exhale'], ['Reset', 0.8, 'Stay in the split stance; repeat, then switch legs.']],
  mistakes: [['Front knee drifting out with the band', 'Squeeze the inner thigh to keep the knee over the middle toes.'], ['Leaning forward', 'Drop straight down with the chest up.'], ['Short stance', 'Use a long enough stance so the front shin stays fairly upright.'], ['Banging the back knee', 'Stop just above the floor.']],
  kin: [['Step length', 'Long split stance (Song 2023 on step length)', ['song2023']], ['Front knee', 'About 20 to 90 degrees (Mausehund 2019)', ['mausehund2019']], ['Back knee', 'Just above the floor at the bottom (clinical opinion)', []], ['Knee tracking', 'Front knee held over the foot against the outward pull (clinical opinion)', []], ['Band', 'Rack upright on the outside of the front leg, round the thigh above the knee; elastic resistance (Andersen 2010)', ['andersen2010']], ['Tempo', 'Controlled (clinical opinion)', []]],
  safety: { cautions: ['Anchor the band firmly; a band slipping off the thigh can snap back.'], modify: ['Knee discomfort: a shorter range or a lighter band.'], regressions: ['Split squat without a band.'], progressions: ['Stronger band.', 'Dumbbells in the hands.'] },
  act: { quads_r: [0.15, 0.8], adductors_r: [0.25, 0.6], glute_max_r: [0.12, 0.65], hamstrings_r: [0.1, 0.35], glute_med_r: [0.2, 0.4], quads_l: [0.1, 0.35], calves_r: [0.15, 0.25], calves_l: [0.2, 0.3], core: [0.15, 0.25], obliques_r: [0.12, 0.22] },
  guides: [{ id: 'kneePath', kind: 'path', joint: 'knee_r', from: 0.8, to: 2.6, label: 'Front knee tracks over the foot' }],
  checks: { plantedContacts: ['leg_r', 'ball_l'] },
});

const ENV = (k, d) => +(process.env[k] ?? d);
const F = makeFamily({ toe: 6, half: 9 });
const FRONT = 38, BACK = -42;
const base = (pitch) => ({ root: [5, 80, 0], pitch, spine: { l5: -2, t12: 0, t6: 0 }, feet: { r: { c: 'flat', x: FRONT }, l: { c: 'ball', x: BACK } } });
const top = F.solveRoot(base(-6), { knee: 22, side: 'r', paths: ['root.0', 'root.1'], extra: [(W) => [(F.kneeOf(W, 'l') - 33) * 0.5]] });
const bot = F.solveRoot(base(-6), { knee: 92, side: 'r', paths: ['root.0', 'root.1'], extra: [(W) => [(W.knee_l.p[1] - 13) * 0.5]] });
const at = (f) => { const s = clone(top); s.root = top.root.map((v, i) => r1(v + (bot.root[i] - v) * f)); s.pitch = r1(top.pitch + (bot.pitch - top.pitch) * f); const p = F.pose(s); const h = H.handsOnHips(p); for (const j of ['sc', 'shoulder', 'elbow', 'wrist']) for (const sd of ['r', 'l']) if (h.ch[`${j}_${sd}`]) p.ch[`${j}_${sd}`] = clone(h.ch[`${j}_${sd}`]); return p; };
const poses = { top: at(0), d25: at(0.25), d50: at(0.5), d75: at(0.75), bottom: at(1), r50: at(0.5), settle: at(0.99) };
const ph = m.timeline.phases.map((p) => p.end);
const seg = (t0, t1, k) => +(t0 + (t1 - t0) * k).toFixed(3);
const keyframes = [{ t: 0, pose: 'top' }, { t: ph[0], pose: 'top' }, { t: seg(ph[0], ph[1], 0.3), pose: 'd25' }, { t: seg(ph[0], ph[1], 0.55), pose: 'd50' }, { t: seg(ph[0], ph[1], 0.78), pose: 'd75' }, { t: ph[1], pose: 'bottom' },
  { t: ph[2], pose: 'settle' }, { t: seg(ph[2], ph[3], 0.5), pose: 'r50' }, { t: ph[3], pose: 'top' }, { t: ph[4], pose: 'top' }];
const ex = H.module_(m, F.contacts, poses, keyframes);
// band end on the right thigh, 33 cm down from the hip joint (just above the knee), in the hip frame
const OFF = [0, -33, 0];
const Wm = F.fk(poses.d50), endM = V.add(Wm.hip_r.p, Q.rot(Wm.hip_r.q, OFF));
const AX = r1(endM[0]), AZ = ENV('AZ', 80), AY = r1(endM[1]);
const rk = BC.uprightZ(AX, AZ, { toward: 1, hookY: 140 }), ANCHOR = rk.anchor(AY);
ex.props = [rk.prop, { id: 'band', kind: 'band', color: '#d9534f', anchor: ANCHOR, attach: { joint: 'hip_r', offset: OFF } }];
let line = { d: 1e9 }, len = [1e9, -1e9];
const rep = H.loopReport(ex, { planted: ['leg_r', 'ball_l'], probe: (W, pz, t) => {
  const e = V.add(W.hip_r.p, Q.rot(W.hip_r.q, OFF)), c = EQ.lineClear(W, ANCHOR, e, 0.6, { skip: /^(thigh|quad)_r$/ });
  if (c.d < line.d) line = { d: +c.d.toFixed(2), id: c.id, t: +t.toFixed(2) };
  const l = V.len(V.sub(e, ANCHOR)); len = [Math.min(len[0], l), Math.max(len[1], l)];
} });
if (line.d < 0.3) { console.error(`FAIL: band through the body ${JSON.stringify(line)}`); process.exitCode = 1; }
const Wt = F.fk(poses.top), Wb = F.fk(poses.bottom), set = H.setKin(ex), deg = (v) => `≈${Math.round(v)}°`;
const track = (W) => r1(W.knee_r.p[2] - W.ankle_r.p[2]);
set('Step length', 'setup', `${FRONT - BACK} cm between ankle centres, feet ${2 * F.half} cm apart sideways`); set('Step length', 'peak', 'Unchanged');
set('Front knee', 'setup', deg(F.kneeOf(Wt, 'r'))); set('Front knee', 'peak', deg(F.kneeOf(Wb, 'r')));
set('Back knee', 'setup', deg(F.kneeOf(Wt, 'l'))); set('Back knee', 'peak', `${deg(F.kneeOf(Wb, 'l'))}, ${r1(Wb.knee_l.p[1])} cm above the floor (knee joint centre)`);
set('Knee tracking', 'setup', `Knee ${track(Wt)} cm from over the ankle (sideways)`); set('Knee tracking', 'peak', `${track(Wb)} cm at the bottom (held in line)`);
set('Band', 'setup', `Round the rack upright ${AZ} cm right of the midline at ${AY} cm, to the thigh above the knee; strand ${Math.round(len[0])} cm`); set('Band', 'peak', `Strand ${Math.round(len[1])} cm; at least ${r1(line.d)} cm from the body`);
set('Tempo', 'setup', 'Hold 0.8 s'); set('Tempo', 'peak', '1.8 s down, 0.3 s pause, 1.2 s up, 0.8 s reset');
console.log(`Band Adduction Split Squat: wrote ${K.finish(ex, rep, { measure: 'kneeFlexion' })}\n  ${JSON.stringify(rep)} line ${JSON.stringify(line)} len ${len.map(Math.round)}`);
