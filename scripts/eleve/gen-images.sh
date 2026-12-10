#!/bin/bash
# ÉLÉVÉ — batch image generation via z-ai CLI (art-directed series)
OUT=/home/z/my-project/download/eleve/assets/img
LIST=/home/z/my-project/scripts/eleve/image-prompts.txt
mkdir -p "$OUT"

gen_line() {
  IFS='|' read -r name size prompt <<< "$1"
  if [ -s "$OUT/$name" ]; then echo "SKIP $name"; return; fi
  if z-ai image -p "$prompt" -o "$OUT/$name" -s "$size" >/dev/null 2>&1 && [ -s "$OUT/$name" ]; then
    echo "OK   $name"
  else
    echo "FAIL $name"
  fi
}
export -f gen_line
export OUT

cat "$LIST" | xargs -P 4 -I '{}' bash -c 'gen_line "{}"'
echo "--- retry pass (sequential) ---"
while IFS= read -r line; do gen_line "$line"; done < "$LIST"
echo "--- verify ---"
fail=0
while IFS='|' read -r name _size _p; do
  if [ -s "$OUT/$name" ]; then echo "PRESENT $name $(stat -c%s "$OUT/$name") bytes"; else echo "MISSING $name"; fail=1; fi
done < "$LIST"
echo "verify_fail=$fail"
ls -la "$OUT"
