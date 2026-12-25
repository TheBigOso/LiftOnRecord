// Dumbbell Standing Alternate Hammer Curl and Press:
// standing with a dumbbell in each hand at the sides, palms
// in (neutral). The right arm hammer-curls the dumbbell to the shoulder (palm stays facing in), then presses it overhead
// with the palm still facing in, lowers it back to the shoulder and down to the side; then the left arm. The idle arm hangs
// still. Bilateral (both sides authored). Built on the b3-shoulders standing base and arm solver: the curl keys are re-solved
// from curl channels (armKeys, neutral palm) and the press keys follow the b4-shoulders2 press path with a neutral palm,
// one continuous solve chain from the curl into the press.
const L = require('./lib');
const { r1, clone } = L;
const G = require('./families/b8-42');
const F = require('./families/b3-shoulders');
const S = require('./families/b4-shoulders2');
const H = require('./families/hips');

// timeline: per arm 1.0 s curl, 0.15 s turn into the press, 1.0 s press, 0.25 s hold, 1.1 s down to the shoulder, 1.2 s down
const A = { curl: 1.0, turn: 0.15, press: 1.0, hold: 0.25, lower: 1.1, down: 1.2 };
const per = A.curl + A.turn + A.press + A.hold + A.lower + A.down, T0 = 0.6;
const rows = [['setup', 'Arms at the sides, palms in', T0]];
let t = T0;
for (const [s, side] of [['r', 'Right'], ['l', 'Left']]) {
  rows.push([`${s}Curl`, `${side} hammer curl to the shoulder`, r1((t += A.curl + A.turn)), 'exhale'], [`${s}Press`, `${side} press overhead, palm in`, r1((t += A.press)), 'exhale'], [`${s}Hold`, 'Arm straight overhead', r1((t += A.hold)), 'hold'], [`${s}Lower`, `${side} lowers to the shoulder, then the side`, r1((t += A.lower + A.down)), 'inhale']);
}
rows.push(['reset', 'Both arms at the sides', r1(t + 0.6)]);
const tl = G.timeline(rows, { cueOf: (i) => `c${i === 0 ? 1 : i <= 4 ? i + 1 : i === 9 ? 7 : 6}` });
const TT = [0, T0]; { let u = T0; for (let k = 0; k < 2; k++) for (const d of [A.curl + A.turn, A.press, A.hold, A.lower, A.down]) TT.push(r1((u += d))); } TT.push(tl.duration);
// activation levels at TT: setup, (curl, press, hold, lower-to-shoulder, down) x2, end
const lv = (c, p, h, lo, dn) => [c, p, h, lo, dn];
const side = (on, off) => [...on, ...off];
const rOn = (c, p, h, lo, dn) => lv(c, p, h, lo, dn), idle = (v) => [v, v, v, v, v];
const act = (base, r, l) => [base, base, ...r, ...l, base];
const meta = G.mkMeta('dumbbell-alternate-biceps-curl', {
  id: 'dumbbell-standing-alternate-hammer-curl-and-press', name: 'Dumbbell Standing Alternate Hammer Curl and Press', url: '',
  aliases: ['Alternating hammer curl to press', 'Hammer curl and overhead press (alternating)', 'Dumbbell hammer curl press'],
  exercise: { bodyPart: 'Shoulders', secondaryBodyParts: ['Upper arms', 'Forearms'], mechanics: 'Compound (curl + press)', difficulty: 'Beginner',
    muscles: { target: ['ant_deltoid_r', 'ant_deltoid_l', 'biceps_r', 'biceps_l'], synergist: ['triceps_r', 'triceps_l', 'lat_deltoid_r', 'lat_deltoid_l', 'forearm_extensors_r', 'forearm_extensors_l', 'upper_traps_r', 'upper_traps_l', 'serratus_r', 'serratus_l'], stabilizer: ['core', 'obliques_r', 'obliques_l', 'forearm_flexors_r', 'forearm_flexors_l'] } },
  timeline: tl,
  cues: [
    { phase: 'setup', text: 'Stand tall with a dumbbell in each hand at your sides, palms facing in; brace the trunk.' },
    { phase: 'rCurl', text: 'Curl the right dumbbell to the shoulder with the palm facing in (hammer grip); elbow by your side.' },
    { phase: 'rPress', text: 'Breathe out and press it straight overhead, palm still facing in, without leaning back.' },
    { phase: 'rHold', text: 'Arm straight overhead, biceps by the ear, ribs down.' },
    { phase: 'rLower', text: 'Lower to the shoulder under control, then uncurl to the side.' },
    { phase: 'lCurl', text: 'Now the left arm: hammer curl, press, lower; the right arm hangs still.' },
    { phase: 'reset', text: 'Both arms at the sides; repeat, alternating sides.' },
  ],
  mistakes: [
    ['Leaning back to press', 'Brace the trunk and squeeze the glutes; press straight up.'],
    ['Swinging the curl', 'Curl with the elbow by the side; no hip drive.'],
    ['Turning the palm forward', 'Keep the palm facing in from the curl through the press.'],
    ['Shrugging the shoulder to the ear', 'Let the shoulder blade rotate up but keep the neck long.'],
    ['Dropping the dumbbell from overhead', 'Lower to the shoulder under control before uncurling.'],
  ],
  safety: { cautions: ['Shoulder pain overhead: press to a lower height or press a little in front (clinical opinion).', 'Use a load you can press with the trunk upright; the curl is usually the limit.', 'Pick the dumbbells up and set them down with a straight back and bent knees.', 'Stop if sharp pain, numbness or tingling occurs.'], modify: ['Balance or back concerns: do it seated on a bench with back support.'], regressions: ['Hammer curl only.', 'Seated alternate hammer curl and press.'], progressions: ['Both arms together.', 'Slower lowering.', 'Squat to curl and press.'] },
  activation: G.actCurves(TT, {
    biceps_r: act(0.08, rOn(0.75, 0.25, 0.15, 0.45, 0.4), idle(0.08)), biceps_l: act(0.08, idle(0.08), rOn(0.75, 0.25, 0.15, 0.45, 0.4)),
    forearm_extensors_r: act(0.1, rOn(0.6, 0.25, 0.2, 0.35, 0.35), idle(0.1)), forearm_extensors_l: act(0.1, idle(0.1), rOn(0.6, 0.25, 0.2, 0.35, 0.35)),
    ant_deltoid_r: act(0.08, rOn(0.35, 0.9, 0.6, 0.55, 0.2), idle(0.08)), ant_deltoid_l: act(0.08, idle(0.08), rOn(0.35, 0.9, 0.6, 0.55, 0.2)),
    lat_deltoid_r: act(0.06, rOn(0.15, 0.6, 0.45, 0.35, 0.1), idle(0.06)), lat_deltoid_l: act(0.06, idle(0.06), rOn(0.15, 0.6, 0.45, 0.35, 0.1)),
    triceps_r: act(0.05, rOn(0.05, 0.8, 0.5, 0.35, 0.05), idle(0.05)), triceps_l: act(0.05, idle(0.05), rOn(0.05, 0.8, 0.5, 0.35, 0.05)),
    upper_traps_r: act(0.1, rOn(0.15, 0.55, 0.5, 0.3, 0.1), idle(0.1)), upper_traps_l: act(0.1, idle(0.1), rOn(0.15, 0.55, 0.5, 0.3, 0.1)),
    serratus_r: act(0.05, rOn(0.1, 0.55, 0.5, 0.3, 0.05), idle(0.05)), serratus_l: act(0.05, idle(0.05), rOn(0.1, 0.55, 0.5, 0.3, 0.05)),
    forearm_flexors_r: act(0.25, rOn(0.45, 0.4, 0.35, 0.4, 0.35), idle(0.25)), forearm_flexors_l: act(0.25, idle(0.25), rOn(0.45, 0.4, 0.35, 0.4, 0.35)),
    core: act(0.3, rOn(0.35, 0.5, 0.45, 0.4, 0.3), rOn(0.35, 0.5, 0.45, 0.4, 0.3)), obliques_r: act(0.15, rOn(0.2, 0.3, 0.3, 0.25, 0.2), rOn(0.25, 0.45, 0.4, 0.35, 0.2)), obliques_l: act(0.15, rOn(0.25, 0.45, 0.4, 0.35, 0.2), rOn(0.2, 0.3, 0.3, 0.25, 0.2)),
  }),
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: TT[2], to: TT[3], label: 'Right dumbbell presses straight up, palm in' }, { id: 'elbowAngle', kind: 'jointAngle', joint: 'elbow_r', normBand: [5, 140], label: 'Elbow from straight to fully bent and back' }],
  kinematics: [
    { measure: 'Elbow flexion', setup: '', peak: '', norm: 'Full curl range, then nearly straight overhead (common coaching)', sources: [] },
    { measure: 'Forearm rotation', setup: '', peak: '', norm: 'Neutral (palm in) throughout: hammer grip', sources: [] },
    { measure: 'Shoulder elevation', setup: '', peak: '', norm: 'Arm close to vertical at the top of the press (common coaching)', sources: [] },
    { measure: 'Tempo', setup: '', peak: '', norm: 'Controlled, about 1 s up and 1-2 s down per part (clinical opinion)', sources: [] },
  ],
});
const base = F.standing({ stance: 12, knee: 5 });
base.pose.ch.spine_l5 = { rot: 0, flex: 1, latFlex: 0 };
// curl keys (neutral palm: for the right hand palm toward -Z at the side, toward -Z at the shoulder)
const curl = (name, plane, elev, flex) => ({ name, plane, elev, axial: -plane, flex, pron: 88, palm: [0, 0, -1] });
const CK = F.armKeys(base.pose, [curl('bot', 25, 9, 8), curl('c25', 40, 11, 45), curl('c50', 60, 13, 85), curl('c75', 75, 15, 115), curl('ctop', 80, 16, 138)], base.contacts);
// press keys (neutral palm, elbows forward of the frontal plane), continuing the solve chain from the curl top
const PK = S.pressKeys(base.pose, { p0: 0, p25: 0.25, p50: 0.5, p75: 0.75, ptop: 1 }, { plane: 62, elev0: 72, palm: [0, 0, -1], wristFlex: -5, guess: F.armGuess(CK.poses.ctop) });
const R = Object.assign({}, CK.poses, PK.poses);
const one = (rName, lName) => S.combine(base.pose, R[rName], R[lName]);
const poses = {}, keyframes = [];
const add = (t0, name, p) => { poses[name] = poses[name] || p; keyframes.push({ t: +t0.toFixed(3), pose: name }); };
add(0, 'bottom', one('bot', 'bot')); add(T0, 'bottom', one('bot', 'bot'));
let u = T0;
for (const s of ['r', 'l']) {
  const k = (n) => (s === 'r' ? one(n, 'bot') : one('bot', n)), nm = (n) => `${s}_${n}`;
  const seq = (names, dur) => names.forEach((n, i) => add(u + (dur * (i + 1)) / names.length, nm(n), k(n)));
  seq(['c25', 'c50', 'c75', 'ctop'], A.curl); u += A.curl;
  seq(['p0'], A.turn); u += A.turn;
  seq(['p25', 'p50', 'p75', 'ptop'], A.press); u += A.press;
  add(u + A.hold, nm('ptop'), k('ptop')); u += A.hold;
  seq(['p75', 'p50', 'p25', 'p0', 'ctop'], A.lower); u += A.lower;
  seq(['c75', 'c50', 'c25'], A.down * 0.8); add(u + A.down, 'bottom', one('bot', 'bot')); u += A.down;
}
add(tl.duration, 'bottom', one('bot', 'bot'));
const ex = H.module_(meta, base.contacts, poses, keyframes);
ex.props = clone(F.DUMBBELLS);
const sc = S.scan(ex);
const Wb = L.fk(poses.bottom, base.contacts), Wc = L.fk(poses.r_ctop, base.contacts), Wt = L.fk(poses.r_ptop, base.contacts), set = H.setKin(ex);
set('Elbow flexion', 'setup', `${G.deg(S.elbowAng(Wb))} (arm straight at the side)`); set('Elbow flexion', 'peak', `${G.deg(S.elbowAng(Wc))} at the top of the curl, ${G.deg(S.elbowAng(Wt))} at the top of the press`);
set('Forearm rotation', 'setup', 'Neutral: palm facing in'); set('Forearm rotation', 'peak', 'Neutral through the curl and the press');
set('Shoulder elevation', 'setup', `${G.deg(S.humElev(Wb))} (upper arm vs trunk)`); set('Shoulder elevation', 'peak', `${G.deg(S.humElev(Wc))} after the curl, ${G.deg(S.humElev(Wt))} at the top of the press`);
set('Tempo', 'setup', `Arms down ${T0} s`); set('Tempo', 'peak', `Per arm: ${A.curl} s curl, ${A.press} s press, ${A.hold} s hold, ${A.lower} s to the shoulder, ${A.down} s down`);
G.measureRange(ex, meta, { name: 'trunkFlexion', min: 0, max: 10 });
const rep = G.check(ex, { planted: ['leg_r', 'leg_l'] });
rep.scan = { clr: sc.clear, dbFloor: sc.dbFloor, jump: sc.jump }; rep.err = { curl: CK.err.ctop, press: PK.err.ptop };
if (sc.clear.d < 0) rep.bad.push(`dumbbell into the body ${JSON.stringify(sc.clear)}`);
const worst = Math.max(...Object.values(CK.err).concat(Object.values(PK.err)).map((e) => e.wrist)); if (worst > 1.5) rep.bad.push(`arm solve off target ${worst}`);
G.finish(ex, rep, 'Dumbbell Standing Alternate Hammer Curl and Press');
