// Suspender Shoulder External Rotation:
// two suspension straps hang from close anchors on a pull-up bar; the athlete leans back with the body straight
// from heels to head, heels planted, a handle in each hand (overhand). The upper arms are held out to the sides at shoulder
// height with the elbows bent about 90 degrees and the forearms pointing at the anchors. Keeping the elbows high and bent,
// rotate the upper arms back so the hands swing up beside the head (a "goal post"); the body rises about the heels;
// squeeze, then rotate back. Each key's body angle puts the grip on its strap sphere at the bent-arm reach (b7-17
// armSweep), with an elbow wish out to the side at shoulder height. Bilateral.
const L = require('./lib');
const { V, r1 } = L;
const X = require('./families/gear-g3-bars');
const F = require('./families/b7-17');
const ID = 'suspender-shoulder-external-rotation', ENV = (k, d) => +(process.env[k] ?? d);
const unit = (v) => V.scale(v, 1 / V.len(v));

const meta = F.rowMeta({
  id: ID, name: 'Suspender Shoulder External Rotation', url: '', refTitle: 'Suspender Shoulder External Rotation',
  aliases: ['Suspension external rotation', 'TRX goal post rotation', 'Suspension 90/90 external rotation'], bodyPart: 'Back (rotator cuff)', secondary: ['Rear shoulders', 'Upper back', 'Core'],
  equipment: ['Suspension trainer (straps with handles)', 'Pull-up bar (anchor)'], mechanics: 'Isolation (shoulder external rotation at 90 degrees of abduction)', plane: 'Transverse',
  labels: ['Elbows out, forearms forward', 'Rotate back', 'Goal post', 'Rotate forward', 'Elbows out'], phaseIds: ['setup', 'rotate', 'top', 'return', 'reset'],
  muscles: { target: ['infraspinatus*', 'post_deltoid*'], synergist: ['rhomboids_midtrap*', 'lower_traps*'], stabilizer: ['core', 'spinal_extensors*', 'glute_max*', 'hamstrings*', 'lat_deltoid*', 'forearm_flexors*'] },
  notes: { infraspinatus: 'Turns the upper arm out (Reinold 2004).', post_deltoid: 'Helps turn the arm out and holds it back.', rhomboids_midtrap: 'Hold the shoulder blades back.', lower_traps: 'Set the shoulder blades down and back.', lat_deltoid: 'Holds the elbows up at shoulder height.', forearm_flexors: 'Grip.', core: 'Braces the trunk so the body stays in one line.', spinal_extensors: 'Hold the spine long.', glute_max: 'Keeps the hips extended.', hamstrings: 'Help hold the hips up.' },
  cues: ['Lean back, heels down, body straight; elbows out at shoulder height, bent 90 degrees, forearms toward the anchor.', 'Breathe out and rotate the forearms up and back beside the head, elbows staying high.', 'Hold the goal post; squeeze the shoulder blades.', 'Breathe in and rotate back to forearms forward under control.', 'Brace; repeat.'],
  mistakes: [['Elbows dropping', 'Keep the upper arms at shoulder height.'], ['Opening the elbow angle', 'Keep about 90 degrees throughout.'], ['Arching the lower back', 'Ribs down, glutes tight.'], ['Leaning too far back', 'Start fairly upright; this is a small muscle group.']],
  kinFirst: [['Body angle', 'Stay fairly upright: the load on the rotator cuff rises as the body lowers (clinical opinion)', []]],
  kinExtra: [['Shoulder rotation', 'Upper arm about 90 degrees from the trunk; the forearm turns from forward to up (Reinold 2004)', ['reinold2004']], ['Elbow flexion', 'About 90 degrees throughout (standard technique)', []]],
  sources: ['reinold2004'],
  rx: { sets: '2-3', reps: '10-15', tempo: '2-1-2-0', progression: 'Lean back a little further' },
  safety: { cautions: ['Check the anchor and the straps before each set; anchor only to a sturdy bar.', 'Shoulder pain or clicking: stand more upright and shorten the range (clinical opinion).'], modify: ['A band anchored in front works the same way.'], regressions: ['Stand nearly upright.'], progressions: ['Lean back further.', 'Pause 2 s at the top.'] },
});
const REACH = Math.hypot(L.UA, L.FA + 7.6) - 0.5, D1 = [ENV('DU', L.FA + 7.6), ENV('DN', 4), L.UA], D0 = [ENV('D0U', 2), L.FA + 7.6, L.UA];
const res = F.leanRowX(meta, {
  style: 'handle', swivel: true, alphaT: ENV('AT', 62), barY: ENV('BY', 230), anchorDX: ENV('ADX', -40), anchorZ: () => ENV('AZ', 14), reachFlex: 4, phaseIds: ['rotate', 'top', 'return'],
  topHand: (W, u, n) => V.add(W.shoulder_r.p, V.scale(unit(V.add(V.scale(u, D1[0]), V.add(V.scale(n, D1[1]), [0, 0, D1[2]]))), REACH)),
  solveKey: F.armSweep({ reach: REACH, d1: D1, d0: D0 }), FS: [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1],
  sc: (f) => ({ protract: r1(2 - 10 * f), elevate: 2 }),
  arm: (f, W, ub, nb, S) => ({ thumb: V.scale(nb, -1), wDir: 0.3, elbow: V.add(S, V.add([0, 0, L.UA * 0.97], V.scale(nb, 4))), wElbow: 0.8 }),
  guess: [[0, 90, 0, 90, 0], [10, 90, 40, 90, 0], [0, 90, -40, 90, 0], [0, 90, 80, 90, 0]],
});
const { ex, poses, N, contacts } = res;
const fails = res.fails.slice();
const Wb = L.fk(poses.r0, contacts), Wt = L.fk(poses[`r${N}`], contacts);
const uaAng = (W) => Math.round(V.angle(V.sub(W.elbow_r.p, W.shoulder_r.p), V.sub(W.pelvis.p, W.neck_c7.p)));
const faAng = (W) => { const u = unit(V.sub(W.neck_c7.p, W.pelvis.p)); return Math.round(V.angle(V.sub(W.wrist_r.p, W.elbow_r.p), u)); };
const set = F.rowKin(ex, res);
set('Shoulder rotation', 'setup', `Upper arm ≈${uaAng(Wb)}° from the trunk; forearm ≈${faAng(Wb)}° from the head direction (forward)`); set('Shoulder rotation', 'peak', `Upper arm ≈${uaAng(Wt)}°; forearm ≈${faAng(Wt)}° from the head direction (up)`);
set('Elbow flexion', 'setup', `≈${X.elbowDeg(Wb)}°`); set('Elbow flexion', 'peak', `≈${X.elbowDeg(Wt)}°`);
const pk = F.fit(ex, 'trunkFlexion', 3);
console.log(`${ID}: wrote ${L.write(ex)} ua ${uaAng(Wb)}->${uaAng(Wt)} fa ${faAng(Wb)}->${faAng(Wt)} elbow ${X.elbowDeg(Wb)}->${X.elbowDeg(Wt)} axial ${Object.values(poses).map((p) => p.ch.shoulder_r.axial)} peak ${pk.toFixed(1)}\n  ${F.loopLine(res)}`);
if (Math.abs(X.elbowDeg(Wb) - 90) > 20 || Math.abs(X.elbowDeg(Wt) - 90) > 20) fails.push('elbow not near 90');
F.fail(ID, fails);
