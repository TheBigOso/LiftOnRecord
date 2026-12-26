// StrongMan Dumbbell One Arm Clean and Jerk. Strongman style: one heavy dumbbell from the floor beside the right foot, cleaned to the right shoulder, then driven overhead with a split jerk (the common strongman dumbbell finish), recovered and lowered. Differs from the single power clean and jerk by the split finish.
// Clean keys from build/families/b4-power.js, jerk keys as author-dumbbell-split-jerk.js / a push jerk; built by
// build/families/b8-43-cj.js. Authored on the right.
require('./families/b8-43-cj').build({ id: 'strongman-dumbbell-one-arm-clean-and-jerk', name: 'StrongMan Dumbbell One Arm Clean and Jerk', url: '', aliases: ['Strongman one-arm dumbbell clean and jerk', 'Axle-style dumbbell clean and split jerk'], start: 'floor', jerk: 'split', single: true, strongman: true });
