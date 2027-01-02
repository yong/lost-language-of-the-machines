#!/bin/sh
# Gathers the whole web page in out/page.
# To try it:   ./page.sh && python3 -m http.server -d out/page 8000
set -e
cd "$(dirname "$0")"
L=../lessons/web
[ -f $L/compiler/compiler.wasm ] || ../lessons/get-compiler.sh
rm -rf out/page
mkdir -p out/page
cp -r web/* path.js World.java start out/page/
cp -r $L/world.js $L/world.css $L/stick.js $L/compile.js $L/run.js $L/editor $L/compiler out/page/
cp ../web/three.min.js out/page/
echo "The page is in out/page"
