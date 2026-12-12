/* eslint-disable @typescript-eslint/no-require-imports */

/**
 * The shared Studio clay body files the app carries (issue 928 part A, GYM-266), by the name an exercise's model
 * file uses for them. scripts/make-library-models.mjs makes the file and stops if its name is not listed here.
 *
 * The name holds the first 12 characters of the file's sha256, so a body never changes under its name. A new body
 * (a new rig, or the female character later) is a new file and a new line; keep the old line while Storage still
 * holds exercise files made with the old body.
 */
export const bodyFiles: Record<string, number> = {
  'studio-clay-body-fa92191f649e.bin': require('@/assets/models/body/studio-clay-body-fa92191f649e.bin'),
};
