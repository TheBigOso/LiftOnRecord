// Glute Ham Sit-up: the GHD
// sit-up. Sitting on the round pad of a glute-ham developer facing the foot plate, ankles hooked under the rollers (soles
// on the plate, planted), knees soft, arms crossed on the chest. Lean back with a long trunk to a little below
// horizontal, then sit up past upright. Built by build/families/b8-61.js ghd (mode 'situp'). Bilateral.
const meta = require('./meta/glute-ham-sit-up.json');
module.exports = { ex: require('./families/b8-61').ghd(meta, { mode: 'situp' }) };
