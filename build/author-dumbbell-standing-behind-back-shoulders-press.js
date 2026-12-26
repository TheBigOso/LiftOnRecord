// Dumbbell Standing Behind Back Shoulders Press:
// standing tall, feet about hip width (planted leg contacts),
// knees soft. Dumbbells start just behind the head at about ear height, palms forward, upper arms out to the sides and a
// little behind the frontal plane, forearms vertical; press straight up to nearly straight arms over the back of the head,
// short pause, lower in about 2 s. Head tipped slightly forward so the dumbbells pass behind it. Bilateral. Press path
// from family b4-shoulders2.js (pressKeys) with the elbows in the frontal plane.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const F = require('./families/b3-shoulders');
const S = require('./families/b4-shoulders2');
const { derive, GV } = require('./families/b8-18');
const meta = derive('standing-dumbbell-overhead-press', {
  id: 'dumbbell-standing-behind-back-shoulders-press', name: 'Dumbbell Standing Behind Back Shoulders Press', url: GV(13747, 'dumbbell-standing-behind-back-shoulders-press'),
  aliases: ['Standing behind-the-neck dumbbell press', 'Dumbbell behind-the-head press', 'Standing behind-neck dumbbell shoulder press'],
  ex: { plane: 'Frontal', difficulty: 'Advanced' },
  cues: {
    setup: 'Stand tall, feet about hip width, knees soft, ribs down and glutes braced. Dumbbells just behind the head at ear height, palms forward, elbows out to the sides under the wrists; chin slightly down.',
    press: 'Breathe out and press straight up; keep the ribs down and the head slightly forward.',
    top: 'Arms nearly straight overhead, dumbbells over the back of the head, shoulders down.',
    lower: 'Lower in about 2 s only as far as is comfortable, to about ear height behind the head.',
    reset: 'Brace again and repeat.',
  },
  mistakes: [['Lowering too deep behind the neck', 'Stop at about ear height; behind-the-neck pressing needs good shoulder mobility.'], ['Pushing the head forward hard', 'Tip the chin slightly; keep the neck long.'], ['Leaning back and arching the low back', 'Squeeze the glutes and keep the ribs down.'], ['Elbows drifting forward', 'Keep the elbows out to the sides, under the wrists.']],
  kin: { 'Plane of elevation': ['Plane of elevation', 'Elbows in or a little behind the frontal plane (behind-the-neck position) (clinical opinion)', []] },
  mod: (m) => { m.exercise.safety.cautions.unshift('Behind-the-neck pressing puts the shoulder in abduction and external rotation; skip it with shoulder pain, instability or limited mobility, and use the front press instead (clinical opinion).'); },
});
const base = F.standing({ stance: 12, knee: 6 });
base.pose.ch.spine_l5 = { rot: 0, flex: 1, latFlex: 0 };
base.pose.ch.neck_c7 = { rot: 0, flex: +(process.env.NECK ?? 12) }; base.pose.ch.head_c1 = { rot: 0, flex: +(process.env.HEAD ?? 6) };
const PLANE = +(process.env.PLANE ?? -22), ELEV0 = +(process.env.ELEV0 ?? 88);
const { poses, err } = S.pressKeys(base.pose, { bottom: 0, p25: 0.25, p50: 0.5, p75: 0.75, top: 1 }, { plane: PLANE, elev0: ELEV0, dx: -3, dz: 3, bow: 2, guess: { plane: -10, elev: 88, axial: -90, flex: 92, pron: 88 } });
poses.topHold = clone(poses.top); poses.topHold.ch.elbow_r.flex = poses.topHold.ch.elbow_l.flex = r1(poses.top.ch.elbow_r.flex + 2);
const ph = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, p]));
const keyframes = [{ t: 0, pose: 'bottom' }, { t: ph.press.start, pose: 'bottom' }, { t: 1.2, pose: 'p25' }, { t: 1.55, pose: 'p50' }, { t: 1.9, pose: 'p75' }, { t: ph.top.start, pose: 'top' },
  { t: ph.top.end, pose: 'topHold' }, { t: 3.25, pose: 'p75' }, { t: 3.75, pose: 'p50' }, { t: 4.2, pose: 'p25' }, { t: ph.reset.start, pose: 'bottom' }, { t: meta.timeline.duration, pose: 'bottom' }];
const ex = H.module_(meta, base.contacts, poses, keyframes);
ex.props = clone(F.DUMBBELLS);
const rep = S.scan(ex);
F.gate('dumbbell-standing-behind-back-shoulders-press', rep);
const Wb = L.fk(poses.bottom, base.contacts), Wt = L.fk(poses.top, base.contacts), set = H.setKin(ex);
const headX = Wb.head_c1.p[0], dbX = (W) => require('./families/dumbbell').dumbbellAt(W, 'r').c[0];
set('Shoulder elevation', 'setup', `≈${Math.round(S.humElev(Wb))}° (upper arm vs trunk)`); set('Shoulder elevation', 'peak', `≈${Math.round(S.humElev(Wt))}°`);
set('Elbow flexion', 'setup', `≈${Math.round(S.elbowAng(Wb))}°, forearm vertical`); set('Elbow flexion', 'peak', `≈${Math.round(S.elbowAng(Wt))}° (nearly straight)`);
set('Plane of elevation', 'setup', `elbows ≈${Math.round(-S.planeDeg(Wb))}° behind the frontal plane; dumbbell centre ${r1(headX - dbX(Wb))} cm behind the head joint`); set('Plane of elevation', 'peak', `≈${Math.round(S.planeDeg(Wt))}°`);
set('Trunk', 'setup', `upright, knees ≈${Math.round(H.kneeOf(Wb, 'r'))}°, head tipped slightly forward`); set('Trunk', 'peak', 'unchanged (no lean back, no leg drive)');
set('Tempo', 'setup', 'Pause 0.8 s at ear height'); set('Tempo', 'peak', '1.5 s up, 0.4 s at the top, 2.0 s down');
console.log(`Dumbbell Standing Behind Back Shoulders Press: wrote ${L.write(ex)}\n  ${JSON.stringify({ err, sh: poses.bottom.ch.shoulder_r, dbBehind: r1(headX - dbX(Wb)), ...rep })}`);
