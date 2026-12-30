#!/bin/sh
# Builds your programs and runs one:   ./run.sh Cube
set -e
cd "$(dirname "$0")"
if [ -z "$1" ]; then
    echo "Which program? Try:   ./run.sh Cube"
    echo "Then Stone, Wall, Cat and Walk."
    exit 1
fi
javac -d out *.java
exec java -cp out "$1"
