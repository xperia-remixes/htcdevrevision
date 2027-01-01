#!/bin/bash
# Downloads the 13 kernel source tarballs linked from htcdev.com/devcenter/downloads that are
# still served (about 33 GB total). Safe to re-run: finished files are skipped and partial
# files continue where they stopped.
#
# The 14th linked file, ocluhljapan-4.4.192-perf+.tar.gz, is no longer served: dl4.htc.com
# redirects it to www.htc.com (also with a Range header and with %2B), so it cannot be saved.
#
# Usage: bash tools/download-htc-kernel-sources.sh [OUTPUT_DIR]
# OUTPUT_DIR defaults to <repo>/kernels, which is in .gitignore so downloads do not dirty
# the Git working tree. Pass another folder to store the files elsewhere.
#
# Note: dl4.htc.com sends a plain GET to www.htc.com. It returns the real file only when the
# request has a Range header, so every request below sends one (-r 0- for a new file,
# -C - for a partial file). Each finished file must pass gzip -t before it gets its final name.
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)" || exit 1
OUT_DIR="${1:-$SCRIPT_DIR/../kernels}"
mkdir -p "$OUT_DIR" || exit 1
DEST="$OUT_DIR/RomCode/Source_and_Binaries"
mkdir -p "$DEST" || exit 1
cd "$DEST" || exit 1
BASE="https://dl4.htc.com/RomCode/Source_and_Binaries"

FILES=(
  "enodugls-5.15.153-g0d11c87136f1.tar.gz"
  "soodugls-5.10.136-g1c206754fa4d.tar.gz"
  "soodugls-5.10.136-g4062753f346d.tar.gz"
  "soodugls-5.10.136-g82e7b0b7aac6.tar.gz"
  "soodugls-5.10.136-g94fa8e1200d1.tar.gz"
  "soodugls-5.10.136-ga4ad89992c7e.tar.gz"
  "soodugls-5.10.136-gc08f0660fc97.tar.gz"
  "soodugls-5.10.198-g4062753f346d.tar.gz"
  "soodugls-5.10.198-g5caa114f9ddd.tar.gz"
  "soodugls-5.10.198-g8d7a8c7238e0.tar.gz"
  "soodugls-5.10.198-g94fa8e1200d1.tar.gz"
  "twrdugls-5.10.198-g4062753f346d.tar.gz"
  "twrdugls-5.10.198-gf446fd07f0aa.tar.gz"
)

run_one() {
  local f="$1"
  local part="$f.part"
  if [ -f "$f" ] && [ ! -f "$part" ]; then
    echo "SKIP (already complete) $f"
    return 0
  fi
  local attempt size
  for attempt in 1 2 3 4 5 6 7 8 9 10; do
    if [ -s "$part" ]; then
      # continue from the current size; curl -C - sends "Range: bytes=<size>-"
      curl -sS -L -C - --connect-timeout 30 --speed-time 60 --speed-limit 1024 -o "$part" "$BASE/$f"
    else
      # fresh start; -r 0- makes dl4.htc.com return the file instead of a redirect
      curl -sS -L -r 0- --connect-timeout 30 --speed-time 60 --speed-limit 1024 -o "$part" "$BASE/$f"
    fi
    # a real tarball is always larger than 100 MB; smaller means we got a redirect/error page
    size=$(stat -c %s "$part" 2>/dev/null || echo 0)
    if [ "$size" -gt 100000000 ] && gzip -t "$part" 2>/dev/null; then
      mv "$part" "$f"
      echo "DONE $f $size bytes"
      return 0
    fi
    echo "RETRY $f attempt $attempt (size $size)"
    if [ "$size" -le 100000000 ]; then rm -f "$part"; fi
    sleep 10
  done
  echo "FAILED $f"
  return 1
}
export -f run_one
export BASE

printf '%s\n' "${FILES[@]}" | xargs -P 4 -I{} bash -c 'run_one "$@"' _ "{}"
status=$?

complete=0
for f in "${FILES[@]}"; do
  if [ -f "$f" ] && [ ! -f "$f.part" ]; then complete=$((complete + 1)); else echo "MISSING $f"; fi
done
if [ "$status" -eq 0 ] && [ "$complete" -eq "${#FILES[@]}" ]; then
  echo "ALL_DONE: $complete/${#FILES[@]} files complete"
  exit 0
else
  echo "INCOMPLETE: $complete/${#FILES[@]} files complete (xargs status $status)"
  exit 1
fi
