// Power Sled Biceps Curl: standing tall facing a
// loaded power sled about 1.5 m away, feet about hip width (planted leg contacts), knees soft, leaning back very slightly
// against the load. A strap handle in each hand (underhand), each strap running from the sled's front ring. The upper
// arms stay pinned at the sides while the elbows curl the handles from the thighs to the shoulders against the straps,
// short squeeze, slow lower. The sled is drawn standing still (gear-pack power sled with its travel locked; the curl's
// short pull is not simulated as sled travel). Bilateral (right arm solved, left mirrored). Family build/families/b8-30.js
// curlKeys and staticSled (straps: gear-pack 'rings' props, style 'handle').
const L = require('./lib');
const { V, r1, clone } = L;
const K = require('./families/b7-06');
const P = require('./families/b8-30');
const F = require('./families/b3-shoulders');
const EQ = require('./families/equip');

const ID = 'power-sled-biceps-curl';
const meta = K.writeMeta({
  id: ID, name: 'Power Sled Biceps Curl', url: '', noCable: true,
  aliases: ['Sled strap curl', 'Standing sled curl with straps', 'Power sled curl'],
  bodyPart: 'Upper arms (biceps)', secondary: ['Forearms', 'Core'], equipment: ['Power sled', 'Strap handles'],
  difficulty: 'Beginner', mechanics: 'Isolation (elbow)', plane: 'Sagittal', camera: 'side',
  muscles: { target: ['biceps*'], synergist: ['forearm_flexors*'], stabilizer: ['ant_deltoid*', 'core', 'spinal_extensors*', 'quads*'], lengthened: ['biceps*'] },
  notes: { biceps: 'Prime mover: bends the elbows against the straps (Oliveira et al. 2009).', forearm_flexors: 'Grip the handles and help bend the elbows.', ant_deltoid: 'Keeps the upper arms from being pulled forward by the straps.', core: 'Braces the trunk against the forward pull.', spinal_extensors: 'Hold the slight lean back.', quads: 'Hold the soft knee bend.' },
  breathing: ['Breathe out as you curl, breathe in as you lower.', 'About 1.2 s up, short squeeze, 2 s down'],
  rx: ['3', '10-15', '1.2-0.3-2-0.5 (up-hold-down-pause, seconds)', '1-2 times a week', 'Add reps or plates on the sled'],
  phases: [
    ['setup', 'Arms long', 0.5, 'Stand facing the sled with the straps taut, a handle in each hand palms up, elbows at your sides.'],
    ['curl', 'Curl up', 1.2, 'Breathe out and curl the handles to the shoulders, elbows pinned.'],
    ['top', 'Squeeze', 0.3, 'Squeeze the biceps at the top.'],
    ['lower', 'Lower slowly', 2.0, 'Lower slowly until the arms are long; keep the straps taut.'],
    ['reset', 'Arms long', 0.5, 'Brace, then repeat; step back to re-tension the straps as the sled moves.'],
  ],
  mistakes: [['Leaning back to drag the sled', 'Stand tall with a slight lean; let the arms do the work.'], ['Elbows drifting forward', 'Keep the elbows pinned at your sides.'], ['Letting the straps go slack', 'Step back between reps to keep tension.'], ['Rushing the lowering', 'Take about two seconds down.']],
  kin: [['Elbow flexion', 'From nearly straight to about 130 degrees (clinical opinion)', ['oliveira2009']], ['Upper arm', 'Vertical at the sides, held still (clinical opinion)'], ['Grip', 'Underhand on strap handles (clinical opinion)'], ['Sled', 'Loaded power sled in front; straps from its front ring to the hands'], ['Tempo', 'Controlled, slower down (clinical opinion)']],
  sources: ['oliveira2009', 'marcolin2018'],
  safety: { cautions: ['Check the straps and clips before the set.', 'Clear space behind you before stepping back.'], modify: ['Lighter sled load.'], regressions: ['Band curl.', 'Dumbbell curl.'], progressions: ['Heavier sled.', 'Pause at the top.'] },
  measure: ['kneeFlexion', 2, 14],
});
const st = F.standing({ stance: 12, knee: 6, lean: -3 });
const base = clone(st.pose); base.ch.neck_c7 = { rot: 0, flex: 3 }; base.ch.head_c1 = { rot: 0, flex: 4 };
const N = 8, top = 130, bottom = 14, flexes = Array.from({ length: N + 1 }, (_, i) => bottom + (top - bottom) * i / N);
const { keys, err } = P.curlKeys(base, st.contacts, { uaFwd: 2, gz: 18, flexes });
const Wb = L.fk(keys[0], st.contacts), Wt = L.fk(keys[N], st.contacts);
const toes = Math.max(...['foot_r', 'foot_l'].map((id) => require('./families/b5-cablepull').extreme(Wb, id, [1, 0, 0])[0]));
const SL = P.staticSled(r1(toes + 140), { strapZ: 7 });
const ex = K.assemble(meta, st.contacts, keys, SL.props);
// straps clear of the body (each skips its own hand / forearm), hands clear of the thighs
let strapClr = { d: 1e9 };
const rep = K.check(ID, ex, { items: [K.handleClear('r'), K.handleClear('l')], probe: (W, pz, t) => { for (const s of ['r', 'l']) { const c = EQ.lineClear(W, SL.anchors[s], EQ.gripPoint(W, s, 'handle').p, 0.8, { skip: new RegExp(`^(hand|thumb|forearm)_${s}$`) }); if (c.d < strapClr.d) strapClr = { d: +c.d.toFixed(2), id: c.id, t: +t.toFixed(2) }; } } });
if (strapClr.d < 0.5) { console.error(`FAIL ${ID}: strap through the body ${JSON.stringify(strapClr)}`); process.exitCode = 1; }
K.fill(ex, {
  'Elbow flexion': [`${K.deg(K.elbowAng(Wb))} (arms long)`, `${K.deg(K.elbowAng(Wt))} at the top`],
  'Upper arm': [`${K.deg(V.angle(V.sub(Wb.elbow_r.p, Wb.shoulder_r.p), [0, -1, 0]))} from vertical`, `Unchanged (elbows move ${r1(V.len(V.sub(Wt.elbow_r.p, Wb.elbow_r.p)))} cm)`],
  Grip: ['Underhand, strap handles about shoulder width', 'Unchanged'],
  Sled: [`Front edge ${r1(SL.anchors.r[0] - toes)} cm past the toes; strap ring ${SL.anchors.r[1]} cm high`, `Straps clear of the body by ${strapClr.d} cm or more`], Tempo: K.tempoText(meta),
});
console.log(K.summary('Power Sled Biceps Curl', ex, rep), '\n  err', JSON.stringify(err.map((e) => e.cost)), 'strap', JSON.stringify(strapClr));
