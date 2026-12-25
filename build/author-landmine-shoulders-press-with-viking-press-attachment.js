// Landmine Shoulders Press with Viking Press Attachment:
// standing tall, feet about hip width and planted, facing a landmine pivot on the floor. A Viking
// press yoke sits on the end of the bar (two neutral handles 50 cm apart, square to the bar; gear plug-in
// src/gear/b8-12-handles.js). Both hands hold the handles in front of the shoulders, palms facing in, elbows down. Press
// the yoke up and forward along the bar's arc until the arms are long, then lower it back to the shoulders. The yoke centre
// rides the sphere of the bar's length about the pivot (222 cm to the yoke centre), the handles stay square to the bar
// (b8-12.js yokePress: right arm solved onto the right handle and mirrored). Bilateral.
const L = require('./lib');
const { V, r1 } = L;
const F = require('./families/b8-12');
const meta = require('./meta/landmine-shoulders-press-with-viking-press-attachment.json');
const d = (v) => `≈${Math.round(v)}°`;
F.yokePress(meta, {
  handles: 'viking_b812', stance: { front: 'l', step: 0, width: 30, drop: 2, toeOut: 8 }, lean: 2, c0: [17, -3], top: { elbow: +(process.env.TE ?? 14) },
  rows(set, o) {
    const barAng = (s) => Math.round(Math.asin(-s.s[1]) * 180 / Math.PI);
    set('Stance', 'setup', `Feet 30 cm apart, facing the pivot ${r1(o.anchor[0] - o.W0.ankle_r.p[0])} cm in front of the feet`); set('Stance', 'peak', 'Unchanged; ribs down, no lean back');
    set('Shoulder elevation', 'setup', d(o.K.humElev(o.Wb))); set('Shoulder elevation', 'peak', d(o.K.humElev(o.Wt)));
    set('Elbow flexion', 'setup', d(o.K.elbowAng(o.Wb))); set('Elbow flexion', 'peak', d(o.K.elbowAng(o.Wt)));
    set('Bar angle', 'setup', `≈${barAng(o.sb)}° above the floor, handles at the shoulders (${o.Wd} cm apart, neutral)`); set('Bar angle', 'peak', `≈${barAng(o.st)}° at the top; the yoke travels ${r1(V.len(V.sub(o.st.c, o.sb.c)))} cm along the arc`);
    set('Tempo', 'setup', `Brace ${o.a} s at the shoulders`); set('Tempo', 'peak', `${r1(o.b - o.a)} s up, ${r1(o.c - o.b)} s at the top, ${r1(o.d - o.c)} s down`);
  },
});
