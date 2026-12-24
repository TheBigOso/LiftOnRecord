#!/usr/bin/env bash
# Creates GitHub issues from frontend-tickets.md:
#   - one parent issue per ticket (GYM-xx), labelled frontend + layer-N, in the "Layer N" milestone
#   - one issue per sub-task (GYM-xx.n), labelled skill:<lane> + layer-N, same milestone, linked to its parent
# Run from the gym repo folder (Git Bash on Windows works), with the GitHub CLI signed in:
#   bash create-issues.sh
set -euo pipefail
REPO="${REPO:-TheBigOso/gym}"
FILE="${1:-frontend-tickets.md}"
NAMES=("Foundation" "Browse and play" "Train and track" "Quality loop" "Social and AI" "Future")
COLORS=("6e7781" "1f6feb" "2da44e" "bf8700" "8250df" "57606a")
LANES=(design postgres expo-app auth devops 3d-player gym-domain offline-sync device charts ai qa research)

gh label create frontend --repo "$REPO" --color 0969da 2>/dev/null || true
gh label create idea --repo "$REPO" --color fbca04 2>/dev/null || true
gh label create needs-approval --repo "$REPO" --color d93f0b 2>/dev/null || true
gh label create validated --repo "$REPO" --color 1a7f37 --description "Passed independent validation" 2>/dev/null || true
gh label create steve-approved --repo "$REPO" --color 5319e7 --description "Steve checked it against Ryan's plan" 2>/dev/null || true
gh label create ask-ryan --repo "$REPO" --color fbca04 --description "Waiting on Ryan's answer" 2>/dev/null || true
gh label create bug --repo "$REPO" --color d73a4a 2>/dev/null || true
gh label create found-by-walkthrough --repo "$REPO" --color b60205 --description "Caught by the daily walkthrough" 2>/dev/null || true
for i in 0 1 2 3 4 5; do
  gh label create "layer-$i" --repo "$REPO" --color "${COLORS[$i]}" --description "${NAMES[$i]}" 2>/dev/null || true
  gh api "repos/$REPO/milestones" -f title="Layer $i: ${NAMES[$i]}" >/dev/null 2>&1 || true
done
for l in "${LANES[@]}"; do
  gh label create "skill:$l" --repo "$REPO" --color 0e8a16 --description "Load only the $l skills" 2>/dev/null || true
done

tmp=$(mktemp -d)
awk -v d="$tmp" '/^## GYM-/{n++; f=sprintf("%s/t%02d.md",d,n)} /^# Layer/{f=""} f{print > f}' "$FILE"

for f in "$tmp"/t*.md; do
  title=$(head -1 "$f" | sed 's/^## //')
  tid=$(echo "$title" | awk '{print $1}')
  layer=$(grep -m1 '^\*\*Layer:\*\*' "$f" | sed -E 's/^\*\*Layer:\*\* ([0-9]).*/\1/')
  milestone="Layer $layer: ${NAMES[$layer]}"
  tail -n +2 "$f" | sed '/^---$/d' > "$tmp/body.md"
  parent_url=$(gh issue create --repo "$REPO" --title "$title" --body-file "$tmp/body.md" \
    --label frontend --label "layer-$layer" --milestone "$milestone")
  echo "created: $title  $parent_url"

  grep -E '^- \[ \] GYM-[0-9]+\.[0-9]+ `skill:[a-z0-9-]+`' "$f" | while IFS= read -r line; do
    sid=$(echo "$line" | sed -E 's/^- \[ \] (GYM-[0-9]+\.[0-9]+) .*/\1/')
    lane=$(echo "$line" | sed -E 's/.*`skill:([a-z0-9-]+)`.*/\1/')
    desc=$(echo "$line" | sed -E 's/^- \[ \] GYM-[0-9]+\.[0-9]+ `skill:[a-z0-9-]+` //')
    short=$(echo "$desc" | cut -c1-90)
    cat > "$tmp/sub.md" <<SUB
Part of $tid: $parent_url

**Skill lane:** \`skill:$lane\` (load only this lane's skills; see the routing table in docs/guide/team.md)

**Task:** $desc

**Done when:** this task is complete, its tests pass, the related acceptance items in $tid are checked, and its proof is attached: screenshots (phone, tablet, desktop) and/or a short recording, plus \`docs/changes/$sid.md\` describing the change, a separate validation run has passed it (\`validated\` label, \`docs/validation/$sid.md\`), and Steve has checked it against Ryan's plan (\`steve-approved\`).
SUB
    gh issue create --repo "$REPO" --title "$sid [$lane] $short" --body-file "$tmp/sub.md" \
      --label "skill:$lane" --label "layer-$layer" --milestone "$milestone" >/dev/null
    echo "   sub-task: $sid [$lane]"
  done
done
rm -rf "$tmp"
