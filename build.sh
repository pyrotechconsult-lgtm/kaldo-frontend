#!/usr/bin/env bash
# Builds dist/ from an explicit allow-list. Nothing else in the repository is published.
set -euo pipefail
cd "$(dirname "$0")"
rm -rf dist && mkdir -p dist/js dist/vendor/three dist/vendor/fonts dist/examples
FILES=(index.html style.css app.js config.js
  js/api.js js/charts.js js/geom.js js/scenario.js js/schematic.js js/util.js js/vessel.js js/views.js
  vendor/three/three.module.min.js vendor/three/three.core.min.js vendor/three/OrbitControls.js vendor/three/LICENSE
  vendor/fonts/OFL-LICENSE.txt examples/replay.json)
for w in 400 500 600; do FILES+=("vendor/fonts/ibm-plex-sans-latin-$w-normal.woff2" "vendor/fonts/ibm-plex-sans-condensed-latin-$w-normal.woff2"); done
for f in "${FILES[@]}"; do [ -s "$f" ] || { echo "missing or empty: $f" >&2; exit 1; }; cp "$f" "dist/$f"; done
if [ -n "${KALDO_API_URL:-}" ]; then
  case "$KALDO_API_URL" in https://*) ;; *) echo "KALDO_API_URL must start with https://" >&2; exit 1;; esac
  case "$KALDO_API_URL" in *[\"\'\\\ \<\>]*) echo "KALDO_API_URL contains invalid characters" >&2; exit 1;; esac
  u="${KALDO_API_URL%/}"; u="${u%/docs}"
  sed -i.bak "s|hostedAPI: \"[^\"]*\"|hostedAPI: \"$u\"|" dist/config.js && rm -f dist/config.js.bak
  grep -q "$u" dist/config.js || { echo "hostedAPI was not written" >&2; exit 1; }
fi
echo "dist ready: $(find dist -type f | wc -l | tr -d ' ') files"
