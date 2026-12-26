// Side Plank Plus: a forearm side
// plank with the "plus" of the push-up plus. Right side down (the player mirrors), right elbow under the shoulder, legs
// straight and stacked. From the hips resting on the mat the hips lift into one straight line; holding the line, the
// supporting shoulder blade lets the trunk sink a little toward the forearm (retraction), then pushes the forearm into the
// mat so the trunk rises away from it (protraction, the plus), twice, then the hips lower. Contacts: right forearm (wrist
// IK target, elbow kept on its mat point by the root solve) and both feet. Built on the b7-38 side plank engine: each key
// asks the support shoulder for a height above the elbow; the solve finds the shoulder blade channels and body roll.
const F = require('./families/b7-38');
const { L, V, Q, r1 } = F;
const meta = require('./families/b8-28-meta').derive('side-bend-plank', {
  id: 'side-plank-plus', name: 'Side Plank Plus', url: '',
  aliases: ['Side plank with scapular protraction', 'Side plank serratus push', 'Forearm side plank plus'],
  ex: { bodyPart: 'Waist (obliques) and serratus anterior', mechanics: 'Isometric side plank with scapular protraction and retraction of the supporting shoulder', difficulty: 'Intermediate', secondaryBodyParts: ['Shoulder (serratus anterior, supporting side)', 'Hips (gluteus medius)'],
    breathing: { pattern: 'Exhale as you push the floor away, inhale as the trunk sinks.', cadence: 'One breath per push' },
    prescription: { sets: '2-3 per side', reps: '6-10 pushes per side', tempo: '1 s sink, 1 s push', frequency: '2-3 times a week', progression: 'Pause 2 s in the plus, then the straight-arm side plank' } },
  phases: [['Hips on the mat', 0.8, 'natural', 'Lie on your right side on the forearm, elbow under the shoulder, legs straight and stacked.'],
    ['Hips up', 1.2, 'exhale', 'Lift the hips until the body is one straight line.'],
    ['Sink', 1.0, 'inhale', 'Keep the body straight and let the trunk sink a little toward the forearm as the shoulder blade draws back.'],
    ['Push (plus)', 1.0, 'exhale', 'Push the forearm into the mat and spread the shoulder blade around the ribs so the trunk rises away from the floor.'],
    ['Sink', 1.0, 'inhale', 'Keep the body straight and let the trunk sink a little toward the forearm as the shoulder blade draws back.'],
    ['Push (plus)', 1.0, 'exhale', 'Push the forearm into the mat and spread the shoulder blade around the ribs so the trunk rises away from the floor.'],
    ['Hips down', 1.0, 'inhale', 'Lower the hips to the mat; rest, then switch sides.'],
    ['Rest', 0.6, 'natural', 'Lower the hips to the mat; rest, then switch sides.']],
  mistakes: [['Bending the elbow or moving the trunk instead of the shoulder blade', 'Only the shoulder blade moves; the body stays one straight line.'], ['Shoulder shrugging toward the ear', 'Push the floor away and keep the shoulder down.'], ['Hips dropping during the push', 'Keep the bottom hip lifted the whole time.']],
  kin: [['Body line (frontal plane)', 'Straight line from head through hips to feet (clinical opinion)'], ['Support', 'Elbow directly under the shoulder (clinical opinion)'], ['Shoulder blade travel', 'Retraction to protraction of the supporting scapula; the trunk moves a few cm (push-up plus pattern, Ludewig 2004)', ['ludewig2004']], ['Tempo', 'About 1 s each way (clinical opinion)']],
  sources: ['escamilla2016', 'ludewig2004', 'mcgill1998'],
  mod: (m) => { const mu = m.exercise.muscles; mu.target = ['obliques_r', 'serratus_r']; mu.stabilizer = mu.stabilizer.filter((x) => x !== 'serratus_r').concat(['glute_med_r']); mu.synergist = mu.synergist; m.activation.serratus_r = m.activation.serratus_r.map(([t, v]) => [t, +Math.min(0.7, v * 1.7).toFixed(2)]);
    m.exercise.muscleNotes = { serratus_r: 'Protracts the supporting shoulder blade around the rib cage (the plus); the push-up plus is a classic serratus exercise (Ludewig 2004).', obliques_r: 'The bottom-side obliques carry the trunk in the side plank (Escamilla 2016).' };
    m.guides = [{ id: 'chestPath', kind: 'path', joint: 'spine_t6', from: m.timeline.phases[1].end, to: m.timeline.phases[3].end, label: 'Trunk sinks and rises on the shoulder blade' }]; },
});

const S = F.sidePlank({ feet: 'stack' });
const ph = F.phaseEnds(meta);
const SINK = +(process.env.SINK || -16), PUSH = +(process.env.PUSH || 22);   // supporting scapula protraction (deg)
const Wh0 = L.fk(S.hold, S.contacts), SH0 = Wh0.shoulder_r.p[1];
// shoulder joint in the T6 frame: the protraction channel moves it forward round the ribs; each key asks for the offset
// that channel value gives on the hold, and the root solve keeps the elbow planted (the trunk shifts back and lifts)
const rel = (W) => Q.rot(Q.conj(W.spine_t6.q), V.sub(W.shoulder_r.p, W.spine_t6.p));
const relFor = (pr) => { const q = F.clone(S.hold); q.ch.sc_r = { protract: pr, elevate: S.hold.ch.sc_r.elevate - 0.12 * (pr - S.hold.ch.sc_r.protract) }; return rel(L.fk(q, S.contacts)); };
const fam = {};
const at = (pr) => { const k = `p${Math.round(pr * 10)}`; if (!fam[k]) { if (Math.abs(pr - S.hold.ch.sc_r.protract) < 0.5) fam[k] = S.hold; else { const tg = relFor(pr); fam[k] = S.key(Object.assign({}, S.holdK, { extra: (W) => V.sub(rel(W), tg).map((v) => v * 4) }), S.hold); } } return k; };
const P0 = S.hold.ch.sc_r.protract;
const list = [[0, 'setup'], [ph.setup, 'setup']];
const N = 12, lift = {};
for (let i = 1; i < N; i++) { lift[`lift${i}`] = S.between(F.ease(i / N)); list.push([ph.setup + (ph.lift - ph.setup) * i / N, `lift${i}`]); }
list.push([ph.lift, at(P0)]);
const seg = (t0, t1, a, b, n) => { for (let i = 1; i <= n; i++) list.push([t0 + (t1 - t0) * i / n, at(a + (b - a) * F.ease(i / n))]); };
seg(ph.lift, ph.dip, P0, SINK, 6); seg(ph.dip, ph.rise, SINK, PUSH, 10); seg(ph.rise, ph.dip2, PUSH, SINK, 10); seg(ph.dip2, ph.rise2, SINK, PUSH, 10);
seg(ph.rise2, ph.rise2 + 0.25, PUSH, P0, 4);
for (let i = N - 1; i >= 1; i--) list.push([ph.rise2 + 0.25 + (ph.lower - ph.rise2 - 0.25) * (N - i) / N, `lift${i}`]);
list.push([ph.lower, 'setup'], [ph.rest, 'setup']);
const reg = Object.assign({ setup: S.setup }, lift, fam);
const { poses, keyframes } = F.timeline(list.map(([t, n]) => [t, n, reg[n]]));
const ex = F.H.module_(meta, S.contacts, poses, keyframes);
const sw = F.P.sweep(ex, [{ joint: 'elbow_r', p: S.E }]);
const W = (n) => L.fk(poses[n], S.contacts);
const line = (Wx) => { const mid = (a, b) => V.scale(V.add(Wx[a].p, Wx[b].p), 0.5); return V.angle(V.sub(mid('shoulder_r', 'shoulder_l'), Wx.pelvis.p), V.sub(Wx.pelvis.p, V.scale(V.add(Wx.ankle_r.p, Wx.ankle_l.p), 0.5))); };
const kS = at(SINK), kP = at(PUSH), Ws = W(kS), Wp = W(kP);
const set = F.H.setKin(ex);
set('Body line (frontal plane)', 'setup', `${F.deg(line(Wh0))} off straight in the hold`); set('Body line (frontal plane)', 'peak', `${F.deg(line(Ws))} sunk, ${F.deg(line(Wp))} in the plus`);
set('Support', 'setup', 'Elbow on the mat under the shoulder, forearm pointing forward'); set('Support', 'peak', `Unchanged (elbow drift ${sw.drift} cm)`);
set('Shoulder blade travel', 'setup', `Sunk: protraction ${F.deg(poses[kS].ch.sc_r.protract)}, elevation ${F.deg(poses[kS].ch.sc_r.elevate)}`); set('Shoulder blade travel', 'peak', `Plus: protraction ${F.deg(poses[kP].ch.sc_r.protract)}; chest (T6) ${r1(V.len(V.sub(Wp.spine_t6.p, Ws.spine_t6.p)))} cm travel`);
set('Tempo', 'setup', `${ph.setup} s resting`); set('Tempo', 'peak', '1.2 s lift; two pushes of 1 s sink and 1 s push; 1 s lower, 0.6 s rest');
ex.checks.measure = { name: 'trunkFlexion', min: 0, max: 0 };
F.finish(ex, 'side-plank-plus', { measure: 'rootTravel', bad: [sw.drift > 0.3 && `elbow drifts ${sw.drift}`, poses[kP].ch.sc_r.protract - poses[kS].ch.sc_r.protract < 30 && 'push too small'].filter(Boolean) });
console.log(`  drift ${sw.drift} t6 sunk ${Ws.spine_t6.p.map(r1)} plus ${Wp.spine_t6.p.map(r1)} sc sunk ${JSON.stringify(poses[kS].ch.sc_r)} plus ${JSON.stringify(poses[kP].ch.sc_r)}`);
