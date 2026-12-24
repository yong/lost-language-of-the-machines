#!/bin/sh
set -e
cd "$(dirname "$0")"
javac --release 21 -Xlint:all -d out src/catventure/*.java test/catventure/*.java
exec java -cp out catventure.GameTest
