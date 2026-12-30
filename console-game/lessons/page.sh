#!/bin/sh
# For us, not for students. Gathers the whole web page in out/page.
# To try it:   ./page.sh && python3 -m http.server -d out/page 8000
set -e
cd "$(dirname "$0")"
[ -f web/compiler/compiler.wasm ] || ./get-compiler.sh
rm -rf out/page
mkdir -p out/page
cp Cube.java Stone.java Wall.java Cat.java Walk.java out/page/
cp -r web/index.html web/app.js web/world.js web/world.css web/compile.js web/run.js web/World.java web/editor web/compiler out/page/
cp ../web/three.min.js out/page/
echo "The page is in out/page"
