// Dumbbell Single Spider Curl with Chest Support:
// back pad set low (30 degrees), chest-down high on the pad with the shoulders at the top edge, balls of
// the feet planted behind the bench. One dumbbell in the right hand: the arm hangs straight down in front of the pad, palm
// forward, and curls about the elbow hinge to the top; short squeeze, slow lower. The left arm hangs relaxed, still, beside
// the pad. Authored on the right (the player mirrors). Built with the chest-on-pad curl builder
// (author-dumbbell-prone-incline-curl.js, as author-dumbbell-spider-curl.js); the left arm is then held at its hanging
// start pose and its dumbbell removed.
const L = require('./lib');
const { clone } = L;
const build = require('./author-dumbbell-prone-incline-curl');
const H = require('./families/b7-15');
const m = require('./meta/dumbbell-single-spider-curl-with-chest-support.json');
const ex = build(m, { label: 'Dumbbell Single Spider Curl (bilateral pass)', ang: 30, along: 34, foot: [-28, 24], hangOut: 2, tgt: [7, 0, 2], neck: -18, head: -18 });
const c0 = ex.poses.c0;
const relaxL = clone({ sc: c0.ch.sc_l, sh: c0.ch.shoulder_l, el: c0.ch.elbow_l, wr: c0.ch.wrist_l });
relaxL.el = { flex: 14 }; relaxL.wr = { pron: 60, flex: 0, dev: 0 };
for (const p of Object.values(ex.poses)) { p.ch.sc_l = clone(relaxL.sc); p.ch.shoulder_l = clone(relaxL.sh); p.ch.elbow_l = clone(relaxL.el); p.ch.wrist_l = clone(relaxL.wr); }
ex.props = ex.props.filter((p) => !(p.attach && p.attach.joint === 'wrist_l'));
const s = H.scan(ex);
console.log(`Dumbbell Single Spider Curl with Chest Support: wrote ${L.write(ex)}\n  ${JSON.stringify(s)}`);
if (s.viol.length || s.floor < -0.5 || s.slide > 0.05) { console.error('FAIL'); process.exitCode = 1; }
