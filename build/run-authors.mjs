// Run every author script listed in build/authors.txt, one after another, in order, stopping at the first failure.
// The list lives in its own file because a single npm script holding every author passed the shell's 128 KB limit.
// Usage: node build/run-authors.mjs [first-line-to-run]
import fs from 'fs';
import path from 'path';
import { spawnSync } from 'child_process';
import { fileURLToPath } from 'url';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const list = fs.readFileSync(path.join(root, 'build/authors.txt'), 'utf8').split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('#'));
const from = Math.max(0, (parseInt(process.argv[2], 10) || 1) - 1);
// Animation authors rewrite entire modules. Preserve the separate audit even
// when a script fails partway through a batch.
const dir = path.join(root, 'src/exercises');
const saved = new Map();
for (const name of fs.readdirSync(dir).filter(name => name.endsWith('.json'))) {
  const file = path.join(dir, name);
  const { id, evidence } = JSON.parse(fs.readFileSync(file, 'utf8')).exercise;
  if (evidence) saved.set(file, { id, evidence });
}
try {
  for (let i = from; i < list.length; i++) {
    const r = spawnSync(process.execPath, [list[i]], { cwd: root, stdio: 'inherit' });
    if (r.status !== 0) throw new Error(`author ${i + 1}/${list.length} failed: ${list[i]} (exit ${r.status ?? r.signal})`);
  }
} finally {
  for (const [file, { id, evidence }] of saved) {
    const module = JSON.parse(fs.readFileSync(file, 'utf8'));
    if (module.exercise.id !== id) throw new Error(`Exercise ID changed in ${file}`);
    if (module.exercise.evidence) continue;
    module.exercise = { evidence, ...module.exercise };
    fs.writeFileSync(file, JSON.stringify(module, null, 2) + '\n');
  }
}
console.log(`ran ${list.length - from} authors`);
