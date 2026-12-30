#!/bin/sh
# Plays with the real page: every lesson, the usual mistakes, steering, Pause
# and Stop. Needs Node with Playwright.
set -e
cd "$(dirname "$0")"
./page.sh
node check.js
