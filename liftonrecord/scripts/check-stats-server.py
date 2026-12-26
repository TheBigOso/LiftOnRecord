"""Runs the node unit tests of the Stats, Saved workouts and Workout settings server adapters (server wave 2, s8).

Compiles the three test files (and what they import) to plain JavaScript in a temporary folder, the same way
scripts/check-sync.py does (TypeScript, no type check: `npx tsc --noEmit` does that), and runs each with
`node --test` against fake Supabase clients. Nothing talks to a real server.

- src/sync/domain-saved.test.ts: saved workouts through the sync engine and the real transport (save, resend once,
  deleted_at on an exercise taken out, Remove offline, Recently removed, Restore, other people's rows).
- src/stats/adapter.test.ts: stats_total, stats_total_exercises, stats_exercise, stats_exercise_periods,
  weight_moved_by_range and the newest body weight, mapped to what the screen shows.
- src/workout-settings/adapter.test.ts: goal and style keys, save_workout_settings, the offline outbox path, load.
- src/workout/records-text.test.ts: the Workout screen's record message words and order (GYM-226).
- src/workout/log-bar-rules.test.ts: the pinned set logger's set line, Log set, and when it shows (GYM-250).
- src/workout/sheet-rules.test.ts: the Coach and Stats sheet over a workout: when it opens, its names, Show for, width (GYM-251).
- src/workout/comment-threads.test.ts: App team replies under the comment they answer, admin only (GYM-15.4).
- src/workout/suggestion-limit.test.ts: the suggestion box's one per kind per exercise per day rule (GYM-16.2).
- src/workout/stop.test.ts: Stop workout keeps only the checked sets for Stats, and its message (GYM-92.2).
- src/workout/your-stats.test.ts: the Exercise page's Your stats for one exercise and one slider stop: bars per
  part, today's bar, the three numbers, the comparison line, not enough history (GYM-61, GYM-84.2).
- src/stats/finish.test.ts: the finish path's records, the sets left unchecked, an empty workout, the Undo bar words (GYM-253).
- src/stats/bar-tone.test.ts: the newest bar orange, the older bars grey, and the spoken "newest" (GYM-33.2).

Run from liftonrecord/:
    python3 scripts/check-stats-server.py [times]
Prints JSON with the number of checks and every failure.
"""
import json, os, re, shutil, subprocess, sys, tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'src')
TESTS = ['sync/domain-saved.test.ts', 'stats/adapter.test.ts', 'workout-settings/adapter.test.ts', 'workout/records-text.test.ts', 'workout/your-stats.test.ts', 'stats/bar-tone.test.ts', 'workout/stop.test.ts', 'workout/suggestion-limit.test.ts', 'workout/comment-threads.test.ts', 'workout/log-bar-rules.test.ts', 'workout/sheet-rules.test.ts', 'workout/suggested.test.ts', 'stats/finish.test.ts', 'stats/lines.test.ts']
checks = 0
fails = []


def ok(cond, msg):
    global checks
    checks += 1
    if not cond:
        fails.append(msg)


def compile_to(out):
    config = {
        'compilerOptions': {
            'target': 'es2022', 'module': 'nodenext', 'moduleResolution': 'nodenext', 'rootDir': SRC, 'outDir': out,
            'noCheck': True, 'isolatedModules': True, 'skipLibCheck': True, 'esModuleInterop': True,
        },
        'files': [os.path.join(SRC, t) for t in TESTS],
    }
    path = os.path.join(out, 'tsconfig.json')
    with open(path, 'w') as f:
        json.dump(config, f)
    tsc = os.path.join(ROOT, 'node_modules', 'typescript', 'bin', 'tsc')
    r = subprocess.run(['node', tsc, '-p', path], capture_output=True, text=True, cwd=ROOT)
    ok(r.returncode == 0, 'compile failed: ' + r.stdout[-2000:] + r.stderr[-2000:])
    return r.returncode == 0


def run(out, times):
    global checks
    passed_total = 0
    for i in range(times):
        for t in TESTS:
            js = os.path.join(out, t[:-3] + '.js')
            r = subprocess.run(['node', '--test', '--test-reporter=tap', js], capture_output=True, text=True, cwd=out)
            passed = int((re.search(r'^# pass (\d+)', r.stdout, re.M) or [0, 0])[1])
            failed = int((re.search(r'^# fail (\d+)', r.stdout, re.M) or [0, 0])[1])
            passed_total += passed
            checks += passed
            ok(r.returncode == 0 and failed == 0 and passed > 0, f'{t} run {i + 1}: {failed} failed\n' + r.stdout[-4000:] + r.stderr[-2000:])
            for note in re.findall(r'^# (?:\\)?# note: (.*)$', r.stdout, re.M):
                print('NOTE:', note)
    return passed_total


def main():
    times = int(sys.argv[1]) if len(sys.argv) > 1 else 1
    out = tempfile.mkdtemp(prefix='gym-s8-test-')
    passed = 0
    try:
        if compile_to(out):
            passed = run(out, times)
    finally:
        shutil.rmtree(out, ignore_errors=True)
    print(json.dumps({'checks': checks, 'unit_tests_passed': passed, 'runs': times, 'failed': len(fails)}))
    for f in fails:
        print('FAIL:', f)
    sys.exit(1 if fails else 0)


main()
