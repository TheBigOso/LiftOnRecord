import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

for (const status of [0, 1]) {
  test(`author run (exit ${status}) preserves reviewed evidence and new animation data`, (t) => {
    const root = mkdtempSync(join(tmpdir(), 'exercise-audit-'));
    t.after(() => rmSync(root, { recursive: true, force: true }));
    mkdirSync(join(root, 'build'));
    mkdirSync(join(root, 'src/exercises'), { recursive: true });
    copyFileSync(new URL('../build/run-authors.mjs', import.meta.url), join(root, 'build/run-authors.mjs'));
    writeFileSync(join(root, 'build/authors.txt'), 'build/example.cjs\n');
    const file = join(root, 'src/exercises/example.json');
    const evidence = { studies: [{ fitOutOf5: 4 }], videos: [{ fitOutOf5: null }] };
    writeFileSync(file, JSON.stringify({ exercise: { id: 'example', evidence } }));
    writeFileSync(join(root, 'build/example.cjs'), `
      require('fs').writeFileSync('src/exercises/example.json',
        JSON.stringify({ exercise: { id: 'example' }, keyframes: [1,2] }));
      process.exitCode = ${status};
    `);
    const run = spawnSync(process.execPath, ['build/run-authors.mjs'], { cwd: root });
    assert.equal(run.status, status);
    assert.deepEqual(JSON.parse(readFileSync(file)), {
      exercise: { id: 'example', evidence }, keyframes: [1, 2],
    });
  });
}
