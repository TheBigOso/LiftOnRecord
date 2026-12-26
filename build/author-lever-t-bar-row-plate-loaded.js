// Machine T-bar Row (plate loaded): the standing
// plate-loaded T-bar row: standing on the machine's low platform astride the beam, feet hip width and planted, knees
// bent about 25 degrees, hip hinge with a flat back until the trunk is about 40 degrees above level. Hands on the neutral
// (palms facing) handles of the T at the front end of the beam. The machine (prop kind 'lever_machine', style
// 'tbar_platform', drawn by src/gear/tbar-platform.js): pivot on a bracket at the back of the platform behind the heels,
// ONE beam running forward between the feet and legs to an upright and a yoke carrying the two handles, the plate
// sleeve continuing the beam past the handles with the plates at its front end. From the arms hanging straight the
// handles are rowed up along the lever arc to the lower chest, elbows driving back close to the body, and lowered under
// control; the hinge is held. Bilateral, right arm solved on the arc and mirrored (gear-g3m arcPress, the body set-up
// of build/families/b8-03.js standTbar); meta from the lying T-bar row (b7-01 metaFrom). GYM-239: the machine was
// rebuilt (it had two lever arms outside the hips and the plates on the pivot behind the lifter).
const B7 = require('./families/b7-01');
const meta = B7.metaFrom({
  id: 'lever-t-bar-row-plate-loaded', name: 'Machine T-bar Row (plate loaded)', base: 'lever-lying-t-bar-row',
  url: '',
  aliases: ['Standing T-bar row machine', 'Plate-loaded T-bar row', 'T-bar row, neutral handles'],
  cues: ['Stand on the platform over the lever, feet hip width; bend the knees, hinge at the hips with a flat back until the trunk is about 40 degrees above level and take the neutral handles, arms hanging straight.',
    'Breathe out and row the handles up toward the lower chest, elbows driving back close to the body.',
    'Squeeze the shoulder blades together at the top; hips and back stay where they are.',
    'Breathe in and lower the lever along its arc until the arms are straight.',
    'Let the shoulder blades spread at the bottom while the back stays flat.'],
  mistakes: [['Rounding the lower back', 'Keep a flat back from the hips; lighten the plates.'], ['Standing up as you row', 'Hold the hinge angle; only the arms and shoulder blades move.'], ['Jerking the plates up', 'Row smoothly and lower in about 2 s.'], ['Short range', 'Lower to straight arms each rep.']],
  set: {
    'exercise.equipment': ['Plate-loaded T-bar row machine (standing platform, lever with handles)', 'Weight plates'],
    'exercise.muscles.stabilizer': ['forearm_flexors_r', 'forearm_flexors_l', 'spinal_extensors_r', 'spinal_extensors_l', 'glute_max_r', 'glute_max_l', 'hamstrings_r', 'hamstrings_l', 'core'],
    'exercise.muscleNotes.spinal_extensors_r': 'Hold the flat back in the hinge; unsupported bent-over rows load the low back most (Fenwick 2009).', 'exercise.muscleNotes.spinal_extensors_l': 'Hold the flat back in the hinge; unsupported bent-over rows load the low back most (Fenwick 2009).',
    'exercise.muscleNotes.glute_max_r': 'Holds the hips in the hinge.', 'exercise.muscleNotes.glute_max_l': 'Holds the hips in the hinge.', 'exercise.muscleNotes.hamstrings_r': 'Hold the hips in the hinge.', 'exercise.muscleNotes.hamstrings_l': 'Hold the hips in the hinge.', 'exercise.muscleNotes.core': 'Braces the trunk in the hinge.',
    'checks.measure': { name: 'trunkFlexion', min: 40, max: 60 },
    'exercise.safety.cautions': ['Keep the back flat; stop the set if the lower back rounds or aches.', 'Plate load is user-chosen: start light.', 'Lower the lever onto its rest before standing up.', 'Stop if sharp pain, numbness or tingling occurs.', 'Muscle glow colours and activation curves are illustrative, not measured EMG.'],
    'exercise.prescription.load': 'Plate load is user-chosen: row to the lower chest without standing up.',
    'exercise.safety.modify': ['Low back discomfort: lighter plates, or the chest-supported T-bar row.'],
    'exercise.safety.regressions': ['Lighter plates.', 'Chest-supported T-bar row.'],
  },
  kin: [
    ['Elbow flexion', 'From straight arms to well bent at the lower chest (clinical opinion)'],
    ['Shoulder extension', 'Elbows travel from below the shoulders to beside the trunk (clinical opinion)'],
    ['Grip', 'Neutral: palms facing each other on the handles (clinical opinion)'],
    ['Lever', 'The handles ride an arc about a pivot low behind the heels; one beam runs forward between the legs (machine design)'],
    ['Trunk', 'Hinged to about 40 degrees above level, back flat and held; unsupported bent-over rows load the low back most (Fenwick 2009)', ['fenwick2009']],
    ['Tempo', 'About 1.2 s up and 2 s down (clinical opinion)'],
  ],
});
const L = require('./lib'), { V, r1, clone } = L, EQ = require('./families/equip'), GL = require('./families/gear-lever'), G3 = require('./families/gear-g3m');
const F = require('./families/b3-shoulders'), H = require('./families/hips'), B34 = require('./families/b7-34');
const E = (k, d) => +(process.env[k] ?? d);
// body set-up as build/families/b8-03.js standTbar (unchanged); the machine is the T-bar below
const TRUNK = 40, GZ = 3, g0 = [E('GU', -17), E('GV', 0), GZ], e0 = [-0.55, -0.75, 0.35];
const PLAT = E('PLAT', 5); // platform height: the whole module is lifted onto it
const TB = { rise: E('RISE', 34), yoke: E('YOKE', 14), sleeve: 40, plateR: 22, plates: 2 };
const hb = F.hinge({ stance: E('ST', 10), knee: 25, trunk: TRUNK });
const body = clone(hb.pose);
body.ch.neck_c7 = { rot: 0, flex: -14 }; body.ch.head_c1 = { rot: 0, flex: -12 };
body.ch.sc_r = { protract: 4, elevate: 0 }; body.ch.sc_l = clone(body.ch.sc_r);
const along = (S, Fr, u, v, w) => V.add(V.add(V.add(S, V.scale(Fr.u, u)), V.scale(Fr.v, v)), V.scale(Fr.w, w)).map(r1);
const params = { arms: 'split', endRot: [-90, 70, 0], endSize: [14, 1.6], pads: [], seat: null, back: null, load: 'plates', style: 'tbar_platform' };
// the pivot on the bisector of the two grip points, at the bracket height above the platform (radius solved for it)
const PIVY = E('PIVY', 10);
const RR = G3.arcPress(meta, {
  type: 'seated_row', seq: true, NK: 24, ease: (f) => f, keepHead: true, params,
  base: () => ({ pose: body, contacts: hb.contacts, planted: ['leg_r', 'leg_l'], props: [] }),
  arc: (W0, S, Fr) => {
    const A = along(S, Fr, g0[0], g0[1], g0[2]), B = [r1(S[0] + 3), r1(S[1] - E('DROP', 50)), r1(S[2] + GZ)];
    const m = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2], d = [B[0] - A[0], B[1] - A[1]], n = [d[1], -d[0]].map((v) => v / Math.hypot(...d));
    const t = (PIVY - m[1]) / n[1], pv = [r1(m[0] + n[0] * t), PIVY, 0];
    return { G0: A, G1: B, pivot: pv };
  },
  palm: () => [0, 0, -1], wPalm: 1,
  g0: { plane: 40, elev: 30, axial: 30, pron: 90, flex: 100 }, g1: { plane: 80, elev: 60, axial: 0, pron: 90, flex: 8 },
  elbow0: (W0, S, Fr) => V.add(S, V.scale(V.norm(V.add(V.scale(Fr.u, e0[0]), V.add(V.scale(Fr.v, e0[1]), V.scale(Fr.w, e0[2])))), L.UA)),
  elbow1: (W0, S) => V.add(S, V.scale([0.05, -1, 0.06], L.UA)),
  maxOffArc: 0.8, partSkip: {},
});
RR.ANG = TRUNK;
// lift the module onto the platform and rebuild the machine at the same lift
{ // keys share pose objects (down k is up 24-k): lift each object once (b7-34 raise on the unique poses)
  const uniq = [...new Set(Object.values(RR.ex.poses))]; B34.raise({ poses: uniq }, PLAT); }
const P0 = RR.M.P, up = (p) => [p[0], r1(p[1] + PLAT), p[2]];
const pivot = up(P0.pivot), end = up(P0.end);
const M = GL.machine('seated_row', { ...params, pivot, end, range: P0.range, tbar: { ...TB, platform: { x0: r1(pivot[0] - 14), x1: 36, w: 84, h: PLAT } } });
M.prop.size = [r1(2 * Math.max(Math.abs(pivot[0] - 16), Math.abs(end[0] + 50)) + 10), r1(end[1] + 10), 90];
RR.ex.props = RR.ex.props.map((p) => (p.id === 'machine' ? M.prop : p));
RR.M = M; RR.Wt = L.fk(RR.ex.poses.top, RR.ex.contacts); RR.Wb = L.fk(RR.ex.poses.bottom, RR.ex.contacts);
RR.rep = GL.track(RR.ex, M, { planted: ['leg_r', 'leg_l'], partSkip: {} });
G3.gateArms(meta.exercise.id, RR.rep, { maxOffArc: 0.8 });
// the T-bar's parts at a lever angle, as segments [a, b, r] in world cm (the geometry of src/gear/tbar-platform.js)
function tbarParts(deg) {
  const rot = (p) => M.toWorld(GL.G.leverRotate(M.P, M.arms[0], p, deg)), pv = [pivot[0], pivot[1], 0];
  const hz = Math.abs(end[2]), hx = [Math.sin(70 * Math.PI / 180), Math.cos(70 * Math.PI / 180) * 1, 0]; // handle axis at rest (endRot [-90, 70, 0])
  const hf = (z) => [end[0] + hx[0] * 7, end[1] + hx[1] * 7, z]; // front end of each handle
  const xf = hf(0)[0], Cb = [xf, end[1] - TB.yoke, 0], Eb = [xf, end[1] - TB.rise, 0];
  const u = V.norm(V.sub(Eb, pv)), at = (s) => V.add(Eb, V.scale(u, s)), back = TB.sleeve - 3 - TB.plates * 4.4;
  const segs = { beam: [pv, Eb, 3], upright: [Eb, Cb, 2.4], yoke: [[xf, Cb[1], -hz], [xf, Cb[1], hz], 1.8], post_r: [[xf, Cb[1], hz], hf(hz), 1.6], post_l: [[xf, Cb[1], -hz], hf(-hz), 1.6], sleeve: [Eb, at(TB.sleeve), 2.5] };
  const pc = at(back + TB.plates * 2.2), w1 = V.norm(V.cross(u, [0, 0, 1])), w2 = [0, 0, 1];
  for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI, dir = V.add(V.scale(w1, Math.cos(a)), V.scale(w2, Math.sin(a))); segs[`plate${k}`] = [V.sub(pc, V.scale(dir, TB.plateR)), V.add(pc, V.scale(dir, TB.plateR)), TB.plates * 2.2]; }
  const out = {}; for (const [k, [a, b, r]] of Object.entries(segs)) out[k] = [rot(a), rot(b), r];
  return { segs: out, Eb: rot(Eb), plateLow: rot(pc)[1] - TB.plateR };
}
{ // clearance of every T-bar part from the body across the whole clip (hands and forearms skipped only for the handle posts)
  const worst = {}; let i = 0, low = 1e9;
  H.loopReport(RR.ex, { planted: ['leg_r', 'leg_l'], probe: (W, pz, t) => {
    if (i++ % 8) return;
    const deg = GL.angleOf(M, W, M.arms[0]), T = tbarParts(deg); low = Math.min(low, T.plateLow);
    for (const [k, [a, b, r]] of Object.entries(T.segs)) { const c = EQ.segmentClear(W, a, b, r, { skip: /^post_|yoke/.test(k) ? /^(hand|thumb)_/ : /^$^/, n: 24 }); if (!worst[k] || c.d < worst[k].d) worst[k] = { d: +c.d.toFixed(2), id: c.id, t: +t.toFixed(2) }; }
  } });
  console.log('T-bar clearance', JSON.stringify(worst), 'plate low', r1(low));
  const bad = Object.entries(worst).filter(([, c]) => c.d < 0.5).map(([k, c]) => `${k} into the ${c.id} (${c.d} cm at ${c.t}s)`);
  if (low < PLAT + 2) bad.push(`plates ${r1(low)} cm high`);
  if (bad.length) { console.error(`FAIL ${meta.exercise.id}: ${bad.join('; ')}`); process.exitCode = 1; }
}
B7.rowKin(RR, { grip: `Neutral handles ${Math.round(2 * Math.abs(end[2]))} cm apart`, trunk: 'Hinged, trunk about 40° above level, feet planted on the platform' });
RR.set('Lever', 'setup', `Pivot ${pivot[1]} cm high, ${r1(RR.S[0] - pivot[0])} cm behind the shoulders; one beam between the legs`);
console.log(G3.summary('Machine T-bar Row (plate loaded)', RR));
