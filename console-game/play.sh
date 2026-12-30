#!/bin/sh
# Builds the game, then starts it.
set -e
cd "$(dirname "$0")"
javac -d out *.java
exec java -cp out Main
