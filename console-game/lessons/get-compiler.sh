#!/bin/sh
# For us, not for students. Fetches TeaVM's Java compiler for the web page and
# checks it is exactly the copy we tested. It is not in git: this repository is
# public, and the compiler has OpenJDK's inside, whose terms we must meet first.
set -e
cd "$(dirname "$0")/web"
mkdir -p compiler
for file in compiler.wasm compiler.wasm-runtime.js compile-classlib-teavm.bin runtime-classlib-teavm.bin; do
    curl -fsSL -o "compiler/$file" "https://teavm.org/playground/4/$file"
done
curl -fsSL -o compiler/deobfuscator.wasm https://teavm.org/playground/4/wasm-gc/ui.wasm-deobfuscator.wasm
cd compiler && sha256sum -c ../compiler.sha256
