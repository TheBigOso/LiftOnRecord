# Batch 8 QA pass: look at every still, fix what's clearly wrong

Paths: the repo clone is /home/claude/gym, helper worktrees are /home/claude/wt-<package>, package lists and notes live in /home/claude/batch, and stills and clips go to /home/claude/batch/media (RR_MEDIA). Tools are run from your worktree root as tools/batch/<tool>.

Your packages are listed in your task. Each one already has a worktree (/home/claude/wt-NN, branch b8-NN) with one commit, made by a helper who authored, exported and rendered it.

The rules are the same as tools/batch/briefs/HELPER.md: shared files are off limits, browser commands go through tools/batch/heavy, no the section-sign symbol (U+00A7), and no GymVisual name, link or media goes in an exercise. Read that brief first.

## Steps for each package
1. List the package's exercises: `git -C /home/claude/wt-NN show --stat --name-only HEAD | grep src/exercises/`.
2. Look at EVERY still for those ids, /home/claude/batch/media/frames/<id>.jpg (Read tool), next to the name in its .txt. Compare it with how the exercise is really done (standard coaching knowledge). Flag only clear problems:
   - wrong movement or position for the name (standing when it should be lying, wrong limb working, wrong direction);
   - equipment floating, held wrongly, or not touching the body where it must (bar not in the hands, body not on the bench, band anchored in mid-air, cable through the body);
   - body passing through the floor, bench or itself;
   - an obviously unnatural pose (twisted spine, a limb at an impossible angle).
3. For each clear problem: fix the author or meta in that worktree, re-run `node build/author-<id>.js`, then `node build/assemble.js`. Then:
   - `tools/batch/heavy node build/export-gltf.mjs <ids>`
   - `node tools/batch/vids.mjs <ids>`, and it must pass.
4. If you changed anything in a package, re-render its media once:
   - `tools/batch/heavy node tools/batch/clip.mjs b8-NN /home/claude/wt-NN <all ids of that package, comma-separated>`
   - Restore player.html and amend the commit: `git checkout -- player.html && git add -A --sparse && git commit --amend --no-edit`.
5. If a problem can't be fixed faithfully, delete that exercise's four files (author, meta, src/exercises json, exports glb), re-render and amend the commit, and list it in your report.

Don't redo work that looks fine. Don't restyle. Be quick: about 60 to 90 stills in total.

## Report: at most 15 lines
- First line: `QA <packages>: checked N, fixed F, removed R`.
- One line per fix or removal: `id: what was wrong -> what you did`.

## Batch 8 notes
- Helpers already flagged their own uncertain items in /home/claude/batch/notes.md; skim the lines for your packages first.
- Some packages use family generators (build/families/b8-NN-meta.js or -specs.js). If an author depends on a generated meta, run the generator before the author.
