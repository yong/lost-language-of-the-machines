#!/bin/sh
# For us, not for students: runs every lesson and saves its code and pictures in
# web/recorded.js, so the web page can show them without Java.
set -e
cd "$(dirname "$0")"
javac -d out *.java
for name in Cube Stone Wall Cat Walk; do
    rm -f "out/$name.txt"
    java -Drecord="out/$name.txt" -cp out "$name"
done
python3 - <<'PY'
import json
programs = []
for name in ["Cube", "Stone", "Wall", "Cat", "Walk"]:
    pictures = open(f"out/{name}.txt").read().strip().split("\n\n")
    programs.append({"name": name, "code": open(f"{name}.java").read(), "pictures": pictures})
with open("web/recorded.js", "w") as f:
    f.write("// Made by record.sh. Do not edit.\nconst RECORDED = [\n")
    f.writelines(json.dumps(p) + ",\n" for p in programs)
    f.write("];\n")
PY
