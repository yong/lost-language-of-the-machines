#!/bin/sh
# For us, not for students. Do the lessons draw exactly the same pictures in the
# web page as in desktop Java? Needs Node with Playwright.
set -e
cd "$(dirname "$0")"
./page.sh
javac -d out *.java
for name in Cube Stone Wall Cat Walk; do
    rm -f "out/$name.txt"
    java -Drecord="out/$name.txt" -cp out "$name"
done
node check.js
