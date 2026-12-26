// Band Lying Reverse Grip Pressdown (Skull Crusher):
// lying face up on a flat bench (the barbell bench press
// base: glutes on the seat, upper back and head on the pad, feet planted), head toward a rack. A band is looped round each
// rack upright behind the head; a band handle in each hand with a reverse (underhand) grip, palms facing the head, hands a
// little inside shoulder width. The upper arms are held still, tilted about 8 degrees back toward the head from vertical,
// and only the elbows bend: the band draws the hands down and back toward the forehead, pause, then the elbows straighten
// (press the hands up) against the band. Arm keys as author-band-skull-crusher.js with the palms turned to face the head
// (b5-bbpress armKey, thumbs pointing out). Bilateral.
const B8 = require('./families/b8-36');
const ID = 'band-lying-reverse-grip-pressdown-skull-crusher';
const meta = B8.meta({
  id: ID, name: 'Band Lying Reverse Grip Pressdown (Skull Crusher)', url: '',
  aliases: ['Band reverse-grip skull crusher', 'Band lying supinated triceps extension', 'Underhand band lying triceps extension'],
  bodyPart: 'Upper Arms', secondary: ['Forearms'], equipment: ['Resistance band (two)', 'Flat bench', 'Rack (band anchor)'], difficulty: 'Intermediate',
  mechanics: 'Isolation (elbow extension)', plane: 'Sagittal', laterality: 'Bilateral, symmetric',
  muscles: { target: ['triceps*'], synergist: ['forearm_flexors*'], stabilizer: ['lats*', 'post_deltoid*', 'pec*', 'core'], lengthened: ['triceps*'] },
  notes: { triceps: 'Main mover: straightens the elbows against the band; with the arms near vertical the long head is lengthened at the bottom (Kholinne 2018).', forearm_flexors: 'Hold the underhand grip with the wrists straight.', lats: 'Hold the upper arms still.', post_deltoid: 'Holds the upper arms tilted back.', pec: 'Steadies the shoulders.', core: 'Keeps the back still on the bench.' },
  breathing: ['Breathe in as the hands come down, out as you straighten the arms.', 'About 2.2 s down, short pause, about 1.4 s up'],
  rx: ['3', '10-15', '2 s down, pause, 1-1.5 s up', '2 times a week', 'Heavier band, then a slower lowering'],
  phases: [['setup', 'Arms straight', 0, 0.6, 'natural', 0.3, 'Lie on the bench, head toward the rack; a band handle in each hand, palms facing the head, arms straight above the eyes.'],
    ['lower', 'Bend the elbows', 0.6, 2.8, 'inhale', 0.7, 'Keep the upper arms still and let the band draw the hands down toward the forehead.'],
    ['bottom', 'Pause', 2.8, 3.1, 'hold', 1, 'Short pause with the hands just above the forehead, wrists straight.'],
    ['press', 'Straighten', 3.1, 4.5, 'exhale', 1, 'Straighten the elbows against the band until the arms are straight.'],
    ['reset', 'Top', 4.5, 5.0, 'natural', 0.3, 'Arms straight, not locked hard.']],
  mistakes: [['Upper arms drifting back and forth', 'Fix the elbows in place; only the forearms move.'], ['Wrists bending back under the band', 'Keep the wrists straight in the underhand grip.'], ['Elbows flaring wide', 'Keep the elbows about shoulder width.'], ['Letting the band yank the hands down', 'Lower over about 2 s.']],
  kin: [['Grip width', 'About shoulder width, underhand (common coaching)'], ['Elbow flexion', 'From nearly straight to about 110-130 degrees (common coaching)'], ['Upper arm angle', 'Near vertical, tilted slightly back; at high shoulder elevation the long head works lengthened (Kholinne 2018)', ['kholinne2018']], ['Band', 'Anchored behind the head; elastic resistance can match free weights (Andersen 2010)', ['andersen2010']], ['Knee flexion', 'Feet planted (common coaching)'], ['Tempo', 'About 2 s down, 1-1.5 s up (clinical opinion)']],
  sources: ['kholinne2018', 'andersen2010'],
  safety: { cautions: ['Elbow pain: shorten the range or use a lighter band (clinical opinion).'], modify: ['Lighter band.', 'Overhand grip if the wrists are uncomfortable.'], regressions: ['Band skull crusher (overhand).'], progressions: ['Heavier band.', 'EZ-bar reverse-grip skull crusher.'] },
  camera: 'threeQuarter', planted: ['leg_r', 'leg_l'], measure: 'trunkFlexion',
});
const L = require('./lib');
const { V, r1 } = L;
const C = require('./families/b3-chest');
const BB = require('./families/barbell');
const EQ = require('./families/equip');
const H = require('./families/hips');
const B5 = require('./families/b5-bandpush');
const X = require('./families/b6-12');
const F = require('./families/b5-bbpress');

const GW = 34, TILT = -8, FLEX_TOP = 5, HEAD_CLEAR = 3;
const T = { h: 0.6, b: 2.8, p: 3.1, r: 4.5, D: 5.0 };
const { B, base, contacts, foot } = C.benchBase(0);
const W0 = L.fk(base, contacts), S = W0.shoulder_r.p, dG = F.elbowToGrip(base);
const SEEDS = [[90, 90, -90, 10, -170], [90, 90, 0, 10, 90], [60, 80, -60, 30, 170], [100, 70, -80, 60, 170], [90, 80, 90, 40, 0]];
const RSEEDS = [[90, 90, -90, 10, -10], [90, 90, 0, 10, -90], [60, 80, -60, 30, 10], [100, 70, -80, 60, 0], [90, 80, 90, 40, 170], [80, 90, -40, 20, -60]];
const key = (flex, prev) => {
  const dirs = F.extDirs([0, 1, 0], [-1, 0, 0], TILT, flex), { E, g } = F.extTarget(S, dirs.ua, dirs.fa, dG, GW);
  const ex0 = [(W, q) => [(q.ch.elbow_r.flex - flex) * 0.15]];
  const q = F.armKey(base, contacts, g, { palm: V.scale(dirs.palm, -1), thumb: [0, 0, 1], E, elbowW: 3, wrist: -4, wristW: 0.3, dirW: 0.6, seeds: prev ? [F.seedOf(prev)] : RSEEDS, extra: ex0 });
  q.__E = E; return q;
};
// bottom elbow bend: bar HEAD_CLEAR cm above the head shapes (bisection; the bar nears the forehead as the elbows bend)
let fa = 60, fb = 140, ref = key(60, null);
for (let i = 0; i < 18; i++) { const m = (fa + fb) / 2, q = key(m, ref); if (F.clearHead(L.fk(q, contacts)).d > HEAD_CLEAR) { fa = m; ref = q; } else fb = m; }
const FLEX_BOT = r1(fa);
const solve = (f, prev) => F.strip(key(FLEX_TOP + (FLEX_BOT - FLEX_TOP) * (1 - f), prev));
const path = F.refine(solve, 12, GW, contacts, { from: -1 });
const settle = F.strip(key(FLEX_BOT - 1.2, path[0].pose));
const { poses, keyframes } = F.repKeysF(path, T, settle);
const ex = H.module_(meta, contacts, poses, keyframes);
const Wh = L.fk(base, contacts), RACK_X = r1(Wh.head_c1.p[0] - +(process.env.BACK ?? 38)), AY = +(process.env.AY ?? 78), RW = +(process.env.RW ?? 90);
const rk = EQ.rack({ x: RACK_X, width: RW, hookY: 150, id: 'rack' }), anchor = [RACK_X, AY, RW / 2];
ex.props = [B.prop, rk.prop, ...B5.bandProps({ anchor, color: B5.COLOR.light })];
const band = B5.scanBands(ex, { planted: ['leg_r', 'leg_l'] });
let head = { d: 1e9 }, uaDev = 0, gripErr = 0;
for (const k of path) gripErr = Math.max(gripErr, F.widthErr(k.pose, contacts, GW));
const Wt = L.fk(poses.top, contacts), Wb = L.fk(poses.bottom, contacts), uaT = V.norm(V.sub(Wt.elbow_r.p, Wt.shoulder_r.p));
const sw = X.scan(ex, { planted: ['leg_r', 'leg_l'], probe: (W, pz, t) => { const h = F.clearHead(W); if (h.d < head.d) head = { d: +h.d.toFixed(2), id: h.id, t: +t.toFixed(2) }; uaDev = Math.max(uaDev, V.angle(V.sub(W.elbow_r.p, W.shoulder_r.p), uaT)); } });
const bt = EQ.barAt(Wt, 'handle'), bb = EQ.barAt(Wb, 'handle');
const set = H.setKin(ex), d = (v) => `≈${Math.round(v)}°`;
set('Grip width', 'setup', `Hands ${GW} cm apart (shoulder joints ${r1(2 * S[2])} cm apart), underhand on the band handles`); set('Grip width', 'peak', 'Unchanged');
set('Elbow flexion', 'setup', `${d(BB.elbowOf(Wt, 'r'))} (straight, not locked)`); set('Elbow flexion', 'peak', `${d(BB.elbowOf(Wb, 'r'))} at the bottom`);
set('Upper arm angle', 'setup', `${d(V.angle(uaT, [0, 1, 0]))} from vertical, tilted back toward the head`); set('Upper arm angle', 'peak', `Held: at most ${r1(uaDev)}° of drift over the loop`);
set('Band', 'setup', `One band round each rack upright ${anchor[1]} cm up, ${r1(Wh.head_c1.p[0] - RACK_X)} cm beyond the head, ${RW} cm apart; strands ${band.bandLen[0]} cm at the bottom`); set('Band', 'peak', `Strands ${band.bandLen[1]} cm with the arms straight; at least ${r1(band.band.d)} cm from the head and body; hands ${head.d} cm above the head at the bottom (rig shapes)`);
set('Knee flexion', 'setup', `${d(H.kneeOf(W0, 'r'))}, feet ${2 * foot[2]} cm apart`); set('Knee flexion', 'peak', 'Unchanged (feet planted)');
set('Tempo', 'setup', `Top ${T.h} s`); set('Tempo', 'peak', `${r1(T.b - T.h)} s down, ${r1(T.p - T.b)} s pause, ${r1(T.r - T.p)} s up, ${r1(T.D - T.r)} s at the top`);
const tf = V.angle(V.sub(W0.neck_c7.p, W0.pelvis.p), [0, 1, 0]);
ex.checks.measure = { name: 'trunkFlexion', min: Math.floor(tf - 3), max: Math.ceil(tf + 3) };
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  keys ${path.length} flex bottom ${FLEX_BOT} hands top ${bt.c.map(r1)} bottom ${bb.c.map(r1)} elbow ${r1(BB.elbowOf(Wt, 'r'))}/${r1(BB.elbowOf(Wb, 'r'))} uaDev ${r1(uaDev)}\n  scan ${JSON.stringify(sw)} head ${JSON.stringify(head)} band ${JSON.stringify(band.band)} len ${band.bandLen}`);
X.gate(ID, sw, poses, { extra: [head.d < 2 && `hands ${head.d} cm from the head`, uaDev > 4 && 'upper arms swing', band.band.d < 0.5 && `band ${JSON.stringify(band.band)}`] });
