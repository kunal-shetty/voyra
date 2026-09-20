#!/usr/bin/env bash
#
# fill-sep.sh - Backdate commits from 2026-09-01 to 2026-09-18
#
# Usage: ./fill-sep.sh <repo-path>

set -euo pipefail

REPO="${1:?usage: ./fill-sep.sh <repo-path>}"
START="2026-09-01"
END="2026-09-18"

cd "$REPO"

if ! git rev-parse --git-dir >/dev/null 2>&1; then
  echo "[x] $REPO is not a git repo" >&2
  exit 1
fi

START_EPOCH=$(date -d "$START" +%s)
END_EPOCH=$(date -d "$END" +%s)
DAYS=$(( (END_EPOCH - START_EPOCH) / 86400 + 1 ))

echo "[+] Filling $DAYS days: $START -> $END"

TOTAL=0

for (( d=0; d<DAYS; d++ )); do
  DAY_EPOCH=$(( START_EPOCH + d * 86400 ))
  DOW=$(date -d "@$DAY_EPOCH" +%u)      # 1=Mon .. 7=Sun
  DAY_STR=$(date -d "@$DAY_EPOCH" +%Y-%m-%d)

  # --- pick commit count for the day ---
  ROLL=$(( RANDOM % 100 ))
  if (( DOW >= 6 )); then
    # Weekend: usually quiet
    if   (( ROLL < 75 )); then COUNT=0
    else                       COUNT=1
    fi
  else
    # Weekday: lumpy
    if   (( ROLL < 15 )); then COUNT=0    # off day
    elif (( ROLL < 45 )); then COUNT=1    # light
    elif (( ROLL < 75 )); then COUNT=2    # normal
    elif (( ROLL < 93 )); then COUNT=3    # busy
    else                       COUNT=5    # crunch
    fi
  fi

  if (( COUNT == 0 )); then
    printf "  %s  (skip)\n" "$DAY_STR"
    continue
  fi

  # --- create commits for the day ---
  for (( c=0; c<COUNT; c++ )); do
    H=$(( 9 + RANDOM % 12 ))    # 9am - 9pm
    M=$(( RANDOM % 60 ))
    S=$(( RANDOM % 60 ))
    MID=$(date -d "@$DAY_EPOCH" +"%Y-%m-%d 00:00:00")
    TS=$(date -d "$MID + $H hours + $M minutes + $S seconds" +%s)
    DATE_STR=$(date -d "@$TS" +"%Y-%m-%dT%H:%M:%S%z")

    echo "$DATE_STR" >> activity.log
    git add activity.log
    GIT_AUTHOR_DATE="$DATE_STR" \
    GIT_COMMITTER_DATE="$DATE_STR" \
    git commit -q -m "update"
    TOTAL=$((TOTAL + 1))
  done

  printf "  %s  (%d commits)\n" "$DAY_STR" "$COUNT"
done

echo
echo "[+] Done. $TOTAL commits created across $DAYS days."
echo
git log --format='%h  %ad  %s' --date=short | head -n $((TOTAL + 5))
echo
echo "[!] To push:  git push origin main"