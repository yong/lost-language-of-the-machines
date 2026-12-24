#!/bin/sh
# Compiles and starts the game. Needs Java 21 or newer.
set -e
cd "$(dirname "$0")"
javac --release 21 -d out src/catventure/*.java
exec java -cp out catventure.Main
