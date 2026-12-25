// Dumbbell Scott Press: seated
// on the adjustable bench with the back pad upright (85 degrees), back and buttocks on the pad, feet flat (planted leg
// contacts). The dumbbells start beside the shoulders with the elbows out in the frontal plane (a little behind the
// usual scapular-plane press), forearms vertical, palms forward; press up and in along an arc until the inner ends of
// the dumbbells nearly meet over the head, then lower back out and down. Press path: b4-shoulders2.js pressKeys with the
// plane of elevation at 0 degrees and the top inside the shoulders. Bilateral, a dumbbell in each hand (handle grip).
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const F = require('./families/b3-shoulders');
const S = require('./families/b4-shoulders2');
const B = require('./families/b8-22');
const ID = 'dumbbell-scott-press';
const meta = require('./families/b8-22-meta').write(ID);
const ENV = (k, d) => +(process.env[k] ?? d);

const base = F.seated({ angle: 85 });
const { poses, err } = S.pressKeys(base.pose, { bottom: 0, p25: 0.25, p50: 0.5, p75: 0.75, top: 1 }, { plane: ENV('PL', 2), elev0: 84, dz: ENV('DZ', 0), dx: 2, bow: 7, guess: { plane: 5, elev: 85, axial: -85, flex: 92, pron: 88 } });
poses.topHold = clone(poses.top); poses.topHold.ch.elbow_r.flex = poses.topHold.ch.elbow_l.flex = r1(poses.top.ch.elbow_r.flex + 2);
const P = B.ph(meta);
const keyframes = [{ t: 0, pose: 'bottom' }, { t: P.press.start, pose: 'bottom' }, { t: 1.2, pose: 'p25' }, { t: 1.55, pose: 'p50' }, { t: 1.9, pose: 'p75' }, { t: P.top.start, pose: 'top' },
  { t: P.top.end, pose: 'topHold' }, { t: 3.25, pose: 'p75' }, { t: 3.75, pose: 'p50' }, { t: 4.2, pose: 'p25' }, { t: P.reset.start, pose: 'bottom' }, { t: P.reset.end, pose: 'bottom' }];
const ex = H.module_(meta, base.contacts, poses, keyframes);
ex.props = [base.bench.prop, ...F.DUMBBELLS];
const rep = F.scan(ex, { pad: base.bench, box: { center: base.bench.prop.center, size: base.bench.prop.size } });
F.gate(ID, rep);
B.fit(ex, 'kneeFlexion', 5);
const Wb = L.fk(poses.bottom, base.contacts), Wt = L.fk(poses.top, base.contacts), set = H.setKin(ex);
set('Shoulder elevation', 'setup', `≈${Math.round(S.humElev(Wb))}°`); set('Shoulder elevation', 'peak', `≈${Math.round(S.humElev(Wt))}°`);
set('Elbow flexion', 'setup', `≈${Math.round(S.elbowAng(Wb))}°, forearm vertical`); set('Elbow flexion', 'peak', `≈${Math.round(S.elbowAng(Wt))}°`);
set('Plane of elevation', 'setup', `elbows ≈${Math.round(S.planeDeg(Wb))}° from the frontal plane`); set('Plane of elevation', 'peak', `wrists ${r1(2 * Wt.wrist_r.p[2])} cm apart overhead`);
set('Tempo', 'setup', 'Pause 0.8 s'); set('Tempo', 'peak', '1.5 s up, 0.4 s top, 2.0 s down');
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify({ err, ...rep })}`);
