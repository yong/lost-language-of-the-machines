#!/bin/sh
# Builds everything, then starts the game in 3D in your web browser.
# ./play3d.sh HelloBlocks   runs a different program instead.
set -e
cd "$(dirname "$0")"
javac -d out *.java
exec java -cp out "${1:-Main}" 3d
