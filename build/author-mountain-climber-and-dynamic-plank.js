// Mountain Climber and Dynamic Plank:
// a plank up-down combined with mountain climbers. From a forearm plank, plant the right hand
// and press up, then the left, to a high plank; drive the right knee in toward the chest and back, then the left (one
// climber each side); lower to the right forearm, then the left. The second round leads with the left arm. Feet planted
// except for the driving leg (contact weight 0, FK channels). Built from author-elbow-up-and-down-dynamic-plank.js (the
// up-down poses, contacts and solves are the same; b6-18 forearm plank, prone fits) plus climber keys on the high plank.
const L = require('./lib');
const { V, clone } = L;
const P = require('./families/prone');
const H = require('./families/hips');
const CB = require('./families/core-b');
const CA = require('./families/core-a');
const B = require('./families/b6-18');
const K = require('./families/b8-24');
const bothM = K.both;
const ID = 'mountain-climber-and-dynamic-plank';
const meta = K.meta({
  id: ID, name: 'Mountain Climber and Dynamic Plank', url: '',
  aliases: ['Plank up-down with mountain climbers', 'Commando plank to mountain climber', 'Up-down plank climber combo'], bodyPart: 'Waist (abdominals)', secondary: ['Shoulders', 'Upper arms (triceps)', 'Hips (hip flexors)'], equipment: ['Body weight', 'Exercise mat'],
  mechanics: 'Compound (plank up-down plus alternating knee drives)', side: 'bilateral', laterality: 'Bilateral, alternating lead', difficulty: 'Intermediate', cam: 'threeQuarter', camPresets: { threeQuarter: { yaw: 40, pitch: 20, label: '3/4' } },
  muscles: { target: ['core', ...bothM('obliques')], synergist: bothM('triceps', 'ant_deltoid', 'hip_flexors'), stabilizer: bothM('serratus', 'pec', 'glute_max', 'quads') },
  act: { core: [0.3, 0.7], obliques: [0.2, 0.55], triceps: [0.15, 0.55], ant_deltoid: [0.15, 0.5], hip_flexors: [0.1, 0.5], serratus: [0.2, 0.45], pec: [0.1, 0.35], glute_max: [0.1, 0.25], quads: [0.1, 0.25] },
  notes: { core: 'Holds the plank line through the up-down and the knee drives (Escamilla 2016; Oliva-Lozano 2020).', obliques: 'Stop the trunk rolling as one arm or one leg leaves the floor.', triceps: 'Press the body up from the forearms to the hands.', ant_deltoid: 'Holds and presses the body up.', hip_flexors: 'Drive each knee toward the chest (Andersson 1997).', serratus: 'Holds the shoulder blades on the ribs.', pec: 'Steadies the shoulders.', glute_max: 'Keeps the hips in line.', quads: 'Keep the knees straight in the plank.' },
  breathing: { pattern: 'Breathe steadily; breathe out on each press and each knee drive.', cadence: 'About 2 s up, 1.8 s of climbers, 2 s down per round' },
  rx: { reps: '4-8 rounds', tempo: 'Controlled', progression: 'More climbers per round, then faster climbers' },
  phases: [
    { id: 'setup', label: 'Forearm plank', end: 0.8, cue: 'Forearm plank: elbows under the shoulders, feet hip width, body in one line.', w: 0.3 },
    { id: 'upR', label: 'Up to the hands', end: 2.6, breath: 'exhale', cue: 'Plant the right hand and press up, then the left, to a high plank.', w: 0.9 },
    { id: 'climb1', label: 'Mountain climbers', end: 4.4, breath: 'exhale', cue: 'Drive the right knee in and back, then the left; hips level.', w: 0.85 },
    { id: 'downR', label: 'Down to the forearms', end: 6.2, breath: 'inhale', cue: 'Lower to the right forearm, then the left.', w: 0.6 },
    { id: 'plank2', label: 'Forearm plank', end: 6.6, cue: 'Brief forearm plank.', w: 0.35 },
    { id: 'upL', label: 'Up, left first', end: 8.4, breath: 'exhale', cue: 'Press up again, leading with the left hand.', w: 0.9 },
    { id: 'climb2', label: 'Mountain climbers', end: 10.2, breath: 'exhale', cue: 'Left knee in and back, then the right.', w: 0.85 },
    { id: 'downL', label: 'Down to the forearms', end: 12.0, breath: 'inhale', cue: 'Lower to the left forearm, then the right.', w: 0.6 },
    { id: 'reset', label: 'Forearm plank', end: 12.8, cue: 'Forearm plank; repeat.', w: 0.3 },
  ],
  mistakes: [['Hips swaying side to side in the up-down', 'Widen the feet and brace.'], ['Hips piking up during the climbers', 'Keep the hips level with the shoulders.'], ['Shoulders behind the hands', 'Keep the shoulders over the wrists or elbows.'], ['Holding the breath', 'Breathe with each press and drive.']],
  kin: [['Elbow flexion', 'Forearms to hands: elbows about 90 degrees to nearly straight (clinical opinion)'], ['Shoulder height', 'Shoulders rise by about a forearm length (geometry)'], ['Knee drive', 'Driving knee toward the chest, about 80-90 degrees of hip flexion (clinical opinion)'], ['Body line', 'Straight in both planks (clinical opinion)', ['schoenfeld2014']], ['Tempo', 'About 2 s up, 1.8 s climbers, 2 s down (clinical opinion)']],
  sources: ['escamilla2016', 'oliva2020', 'andersson1997', 'schoenfeld2014'],
  safety: { cautions: ['Wrist pain: make fists or use push-up handles on the hands part.', 'Shoulder pain: do the climbers only, from a high plank on a bench.'], modify: ['Knees down for the up-down.', 'Slower climbers.'], regressions: ['Elbow-up and down dynamic plank.', 'Elevated mountain climber.'], progressions: ['More climbers per round.', 'Faster pace.'] },
  props: [{ id: 'mat', kind: 'mat', center: [3, 0, 0], size: [190, 0.6, 66] }],
  checks: { plantedContacts: ['arm_r', 'arm_l', 'leg_r', 'leg_l'] },
});

// Forearm plank with the feet a little wider than hip width (stance for the rolls)
const F = B.forearmPlank();
const { plank0, raw, contacts, E, WT, AT } = F;
const W0 = L.fk(plank0, contacts);
// Hand spots: under the shoulders, a few cm ahead of the elbow points
const HT = { r: [B.r3(E.r[0] + 4), P.PALM, B.r3(E.r[2] + 1)], l: [B.r3(E.l[0] + 4), P.PALM, B.r3(E.l[2] - 1)] };
const ARM_HP = L.reach(5);
const ik = (r, l) => ({ arm_r: { target: r.slice(), weight: 1 }, arm_l: { target: l.slice(), weight: 1 }, leg_r: { target: AT.r.slice(), weight: 1 }, leg_l: { target: AT.l.slice(), weight: 1 } });
const sphereOf = (s) => (W) => [(V.len(V.sub(W[`shoulder_${s}`].p, E[s])) - P.UA) * 6];
const straightOf = (s, d = ARM_HP) => (W) => [(V.len(V.sub(W[`shoulder_${s}`].p, HT[s])) - d) * 6];
// Body solves on the root (x, y, pitch, roll): high plank, and right hand + left forearm.
function body(objs, ikT, seed, twist = false) {
  const p = clone(seed || raw); p.ik = ikT;
  for (const j of ['spine_l5', 'spine_t12', 'spine_t6']) p.ch[j] = Object.assign({ rot: 0, flex: 0, latFlex: 0 }, p.ch[j]);
  const paths = ['root.pos.0', 'root.pos.1', 'root.rot.pitch'].concat(twist ? ['ch.spine_t12.rot', 'ch.spine_t6.rot', 'ch.spine_l5.rot', 'ch.spine_t12.latFlex', 'ch.spine_l5.latFlex', 'ch.spine_t6.latFlex'] : []);
  const reg = (W, q) => twist ? [(q.ch.spine_t12.rot - q.ch.spine_t6.rot) * 0.2, q.ch.spine_l5.rot * 0.1, q.ch.spine_t12.latFlex * 0.03, q.ch.spine_l5.latFlex * 0.03, q.ch.spine_t6.latFlex * 0.03, Math.max(0, Math.abs(q.ch.spine_t12.latFlex) - 14) * 3, Math.max(0, Math.abs(q.ch.spine_l5.latFlex) - 19) * 3, Math.max(0, Math.abs(q.ch.spine_t6.latFlex) - 11) * 3, Math.max(0, Math.abs(q.ch.spine_t12.rot) - 24) * 3, Math.max(0, Math.abs(q.ch.spine_t6.rot) - 24) * 3, Math.max(0, Math.abs(q.ch.spine_l5.rot) - 5.5) * 3] : [];
  const s = B.solve(p, paths, [...objs, reg], contacts, 800);
  return { pose: s.pose, cost: s.cost };
}


const MID_ELB = 25;
const LEGLEN = V.len(L.rig.byId.knee_r.offset) + V.len(L.rig.byId.ankle_r.offset);
const reachFeet = (W) => ['r', 'l'].map((s) => Math.max(0, V.len(V.sub(W[`hip_${s}`].p, AT[s])) - LEGLEN + 1) * 6);
const HP = body([straightOf('r'), straightOf('l'), reachFeet, (W) => [(W.shoulder_r.p[0] - HT.r[0]) * 0.5]], ik(HT.r, HT.l));
const avg = clone(HP.pose); { const a = plank0.root, b = HP.pose.root; avg.root.pos = a.pos.map((v, i) => B.r3((v + b.pos[i]) / 2)); avg.root.rot = { pitch: B.r3((a.rot.pitch + b.rot.pitch) / 2) }; }
const MID = body([straightOf('r', L.reach(MID_ELB)), sphereOf('l'), (W) => V.sub(W.elbow_l.p, E.l).map((v) => v * 3), reachFeet, (W) => [(W.shoulder_l.p[0] - E.l[0]) * 0.3, (W.shoulder_r.p[0] - HT.r[0]) * 0.3], (W, q) => [(q.root.rot.pitch - avg.root.rot.pitch) * 0.1, (q.root.pos[0] - avg.root.pos[0]) * 0.1]], ik(HT.r, WT.l), avg, true);
const fp = clone(plank0); fp.ik = ik(WT.r, WT.l);
// half way through the press: right elbow about 75 degrees, left elbow pinned
const avg2 = clone(MID.pose); { const a = plank0.root, b = MID.pose.root; avg2.root.pos = a.pos.map((v, i) => B.r3((v + b.pos[i]) / 2)); avg2.root.rot = { pitch: B.r3((a.rot.pitch + b.rot.pitch) / 2) }; for (const j of ['spine_l5', 'spine_t12', 'spine_t6']) for (const c of ['rot', 'latFlex']) avg2.ch[j][c] = B.r3(MID.pose.ch[j][c] / 2); }
const PRESS = body([straightOf('r', L.reach(75)), sphereOf('l'), (W) => V.sub(W.elbow_l.p, E.l).map((v) => v * 3), reachFeet, (W, q) => [(q.root.rot.pitch - avg2.root.rot.pitch) * 0.1, (q.root.pos[0] - avg2.root.pos[0]) * 0.1]], ik(HT.r, WT.l), avg2, true);
// Arm states on a body: planted at a target (weight 1, channels fitted), or hovering (weight 0, channels fitted to a
// target lifted `up` cm).
function arm(p, s, target, w, up = 0) {
  const q = clone(p); q.ik[`arm_${s}`] = { target: V.add(target, [0, up, 0]).map(B.r3), weight: 1 };
  const f = P.fitArm(q, s, contacts, `arm_${s}`);
  if (!w) { f.ik[`arm_${s}`] = { target: target.slice(), weight: 0 }; } else f.ik[`arm_${s}`] = { target: target.slice(), weight: 1 };
  return f;
}
const fitLegs = (p) => P.fitLeg(P.fitLeg(p, 'r', contacts), 'l', contacts);
const both = (p, r, l) => fitLegs(arm(arm(p, 'r', r[0], r[1], r[2]), 'l', l[0], l[1], l[2]));
// Right-lead rep (the left-lead rep is its mirror image)
const mid = MID.pose, hp = HP.pose;
const R = {
  fp: both(fp, [WT.r, 1], [WT.l, 1]),
  rUp: both(fp, [WT.r, 0, 7], [WT.l, 1]),             // right forearm lifts
  rHH: both(fp, [HT.r, 0, 5], [WT.l, 1]),              // right hand over its spot
  rHand: both(fp, [HT.r, 1], [WT.l, 1]),              // right hand planted by the shoulder, elbow bent
  press: both(PRESS.pose, [HT.r, 1], [WT.l, 1]),
  mid: both(mid, [HT.r, 1], [WT.l, 1]),               // pressed up on the right hand, left forearm down
  lUp: both(mid, [HT.r, 1], [WT.l, 0, 7]),            // left forearm lifts
  lHH: both(mid, [HT.r, 1], [HT.l, 0, 5]),
  lHand: both(mid, [HT.r, 1], [HT.l, 1]),             // left hand planted
  hp: both(hp, [HT.r, 1], [HT.l, 1]),                 // high plank
  rLift: both(hp, [HT.r, 0, 9], [HT.l, 1]),           // right hand lifts
  rHover: both(mid, [WT.r, 0, 5], [HT.l, 1]),         // body lowers onto the left hand side... (mirror of mid)
};
// Down phase mirrors the up phase sides: right forearm + left hand. Build its body as the mirror of `mid`.
const midM = CB.mirror(mid);
Object.assign(R, {
  rHover: both(midM, [WT.r, 0, 8], [HT.l, 1]),
  rFore: both(midM, [WT.r, 1], [HT.l, 1]),            // right forearm down, left hand still planted
  lLift: both(midM, [WT.r, 1], [HT.l, 0, 9]),         // left hand lifts
  lMid: both(CB.mirror(PRESS.pose), [WT.r, 1], [HT.l, 0, 10]),
  lHover: both(fp, [WT.r, 1], [WT.l, 0, 8]),          // body back level, left forearm hovering
});
// Climber keys on the high plank: the right leg released and driven in (FK), from b7-21 leg()
const F7 = require('./families/b7-21');
// climbers on the floor need the hips a little higher (slight pike) so the driving knee clears the mat
const Whp = L.fk(hp, contacts);
const PIKE = body([straightOf('r', L.reach(14)), straightOf('l', L.reach(14)), (W) => [Math.max(0, V.len(V.sub(W.hip_l.p, AT.l)) - LEGLEN + 1) * 6], (W) => [(W.pelvis.p[1] - (Whp.pelvis.p[1] + +(process.env.PIKE || 10))) * 2]], ik(HT.r, HT.l), hp);
const pk = both(PIKE.pose, [HT.r, 1], [HT.l, 1]);
const hpk = pk, L0 = F7.legOf(R.hp, 'r');
const HIP1 = +(process.env.HIP || 70), KNEE1 = +(process.env.KNEE || 115);
const drive = (f) => { const p = clone(hpk); p.ik.leg_r.weight = 0; F7.leg(p, 'r', L0.hip.flex + (HIP1 - L0.hip.flex) * f ** 0.8, L0.knee + (KNEE1 - L0.knee) * Math.min(1, 0.15 + f * 2.5), { dorsi: L0.ankle.dorsi + (-30 - L0.ankle.dorsi) * Math.min(1, f * 2) }); return p; };
Object.assign(R, { cRel: drive(0), cMid: drive(0.5), cUp: drive(1) });
const RL = { cRelL: CB.mirror(R.cRel), cMidL: CB.mirror(R.cMid), cUpL: CB.mirror(R.cUp) };
const poses = {}; for (const [n, p] of Object.entries(R)) { poses[`a_${n}`] = p; poses[`b_${n}`] = CB.mirror(p); }
for (const [n, p] of Object.entries(RL)) { poses[`a_${n}`] = p; poses[`b_${n}`] = CB.mirror(p); }
delete poses.b_fp; poses.fp = poses.a_fp; delete poses.a_fp;
const seq = ['rUp', 'rHH', 'rHand', 'press', 'mid', 'lUp', 'lHH', 'lHand', 'hp'], down = ['rLift', 'rHover', 'rFore', 'lLift', 'lMid', 'lHover'];
const UPT = [0.25, 0.42, 0.55, 0.75, 0.95, 1.2, 1.37, 1.5, 1.8], DNT = [0.25, 0.6, 0.85, 1.1, 1.3, 1.5];
const CLT = [['hp', 0.05], ['cRel', 0.14], ['cMid', 0.25], ['cUp', 0.45], ['cMid', 0.65], ['cRel', 0.82], ['hp', 0.9], ['cRelL', 0.98], ['cMidL', 1.15], ['cUpL', 1.35], ['cMidL', 1.55], ['cRelL', 1.72], ['hp', 1.8]];
const keyframes = [{ t: 0, pose: 'fp' }, { t: 0.8, pose: 'fp' }];
const ph = K.phaseT(meta);
const round = (pre, up, cl, dn) => {
  seq.forEach((n, i) => keyframes.push({ t: +(ph[up][0] + UPT[i]).toFixed(2), pose: `${pre}_${n}` }));
  CLT.forEach(([n, dt]) => keyframes.push({ t: +(ph[cl][0] + dt).toFixed(2), pose: `${pre}_${n}` }));
  keyframes.push({ t: +(ph[dn][0] + 0.08).toFixed(2), pose: `${pre}_hp` });
  down.forEach((n, i) => keyframes.push({ t: +(ph[dn][0] + DNT[i]).toFixed(2), pose: `${pre}_${n}` }));
  keyframes.push({ t: +ph[dn][1].toFixed(2), pose: 'fp' });
};
round('a', 'upR', 'climb1', 'downR'); keyframes.push({ t: ph.plank2[1], pose: 'fp' }); round('b', 'upL', 'climb2', 'downL'); keyframes.push({ t: ph.reset[1], pose: 'fp' });
const ex = H.module_(meta, contacts, poses, keyframes);
const Wh = L.fk(hp, contacts), Wc = L.fk(R.cUp, contacts);
const onFore = (s) => (pz) => pz.ik[`arm_${s}`].weight >= 0.999 && V.len(V.sub(pz.ik[`arm_${s}`].target, WT[s])) < 0.01;
const sw = P.sweep(ex, ['r', 'l'].map((s) => ({ joint: `elbow_${s}`, p: E[s], when: onFore(s) })));
const set = K.F39.setKin(ex);
set('Elbow flexion', `${B.deg(P.elbowAngle(W0, 'r'))} on the forearms`, `${B.deg(P.elbowAngle(Wh, 'r'))} on the hands`);
set('Shoulder height', `${Math.round(W0.shoulder_r.p[1])} cm (forearm plank)`, `${Math.round(Wh.shoulder_r.p[1])} cm (high plank)`);
set('Knee drive', 'Legs straight in the high plank', `Hip ${B.deg(R.cUp.ch.hip_r.flex)}, knee ${Math.round(Wc.knee_r.p[1])} cm above the mat`);
set('Body line', `${B.deg(B.bodyLine(W0))} off straight`, `${B.deg(B.bodyLine(Wh))} off straight in the high plank`);
set('Tempo', '0.8 s forearm plank', 'About 1.8 s up, 1.8 s of climbers, 1.8 s down per round, lead arm alternating');
let footMin = 1e9;
K.done(ex, ID, { measure: 'hipFlexion', fns: { foot: (W, pz) => Math.min(...['r', 'l'].map((s) => ((pz.ik[`leg_${s}`].weight ?? 1) < 0.5 ? H.bottomOf(W, `foot_${s}`) : 99))) }, bad: (rep) => [sw.drift > 1.0 && `elbow drift ${sw.drift}`, rep.foot[0] < 0 && 'driving foot scuffs the mat'] });
console.log('  sweep', JSON.stringify(sw));
