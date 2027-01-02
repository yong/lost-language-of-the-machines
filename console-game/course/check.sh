#!/bin/sh
# Every check. Needs Node with Playwright, and Java for the robot.
cd "$(dirname "$0")"
./page.sh && ./robot.sh 2>/dev/null || exit 1
bad=0
# Three at a time: each one is a whole browser drawing 3D.
together() { pids=; while [ $# -gt 0 ]; do node $1 & pids="$pids $!"; shift; done; for p in $pids; do wait $p || bad=1; done; }
together "goals.js 1 4" "goals.js 5 7" "goals.js 8 12"
together "mistakes.js typing" "mistakes.js keeping" "mistakes.js loop"
exit $bad
