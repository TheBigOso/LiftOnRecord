// Landmine Neutral Grip Chest Press with Viking Press Attachment:
// standing in a staggered stance (left foot forward, both feet planted), leaning into the
// bar from the ankles and hips (trunk about 25-30 degrees forward), facing a landmine pivot on the floor. A Viking press
// yoke sits on the end of the bar (two neutral handles 50 cm apart; gear plug-in src/gear/b8-12-handles.js). Both hands
// hold the handles in front of the lower chest, palms facing in, elbows tucked; press the yoke away along the bar's arc
// (up and forward, square to the leaning chest, like an incline press) until the arms are long, then lower it back to the
// chest. The yoke centre rides the sphere of the bar's length about the pivot (222 cm), the crossbar stays level
// (b8-12.js yokePress: right arm solved onto the right handle and mirrored). Bilateral.
const L = require('./lib');
const { V, r1 } = L;
const F = require('./families/b8-12');
const meta = require('./meta/landmine-neutral-grip-chest-press-with-viking-press-attachment.json');
const d = (v) => `≈${Math.round(v)}°`;
F.yokePress(meta, {
  handles: 'viking_b812', stance: { front: 'l', step: 44, width: 26, drop: 4, toeOut: 8, pitch: +(process.env.PITCH ?? -12) }, lean: +(process.env.LEAN ?? 5), c0: [20, -16], top: { elbow: +(process.env.TE ?? 12) }, scUp: 2,
  rows(set, o) {
    const barAng = (s) => Math.round(Math.asin(-s.s[1]) * 180 / Math.PI), tr = (W) => V.angle(V.sub(W.neck_c7.p, W.pelvis.p), [0, 1, 0]);
    set('Stance', 'setup', `Staggered, left foot 44 cm ahead; trunk ${d(tr(o.Wb))} forward into the bar; pivot ${r1(o.anchor[0] - o.W0.ankle_l.p[0])} cm in front of the front foot`); set('Stance', 'peak', 'Unchanged (feet planted, lean held)');
    set('Shoulder elevation', 'setup', `${d(o.K.humElev(o.Wb))}, handles at the lower chest`); set('Shoulder elevation', 'peak', d(o.K.humElev(o.Wt)));
    set('Elbow flexion', 'setup', d(o.K.elbowAng(o.Wb))); set('Elbow flexion', 'peak', d(o.K.elbowAng(o.Wt)));
    set('Bar angle', 'setup', `≈${barAng(o.sb)}° above the floor, handles ${o.Wd} cm apart (neutral)`); set('Bar angle', 'peak', `≈${barAng(o.st)}° at lockout; the yoke travels ${r1(V.len(V.sub(o.st.c, o.sb.c)))} cm along the arc`);
    set('Tempo', 'setup', `Brace ${o.a} s at the chest`); set('Tempo', 'peak', `${r1(o.b - o.a)} s press, ${r1(o.c - o.b)} s lockout, ${r1(o.d - o.c)} s back to the chest`);
  },
});
