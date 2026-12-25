// Dumbbell Standing Preacher Curl: one dumbbell, standing behind the pad, palm-up grip. The back of the
// right upper arm lies on the 45-degree preacher pad, the left hand rests on the pad; the forearm swings about the elbow
// pinned on the pad. Authored on the right (the player mirrors).
// Built by build/families/b8-20.js preacherCurl (standing base: b8-20-preacher.js, a copy of g3-benches.preacher).
const B = require('./families/b8-20');
B.preacherCurl(B.preacherSpec({ id: 'dumbbell-standing-preacher-curl', name: 'Dumbbell Standing Preacher Curl', url: '', aliases: ['Standing one-arm preacher curl', 'Standing Scott curl with a dumbbell'], stand: true, zottman: false }), { stand: true, zottman: false });
