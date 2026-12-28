#!/usr/bin/env bash
# Stage a new directory only after every upstream byte has been verified.
set -euo pipefail
dest=${1:?Pass a fresh static directory ending in /assets/ui}
[[ "$dest" == */assets/ui && ! -e "$dest" && ! -L "$dest" ]] || exit 2
root=$(cd "$(dirname "$0")/.." && pwd)
revision=2258e847c6ff8657bedaf9c19fc1ee71cf57eaaf
mkdir -p "$(dirname "$dest")"
stage=$(mktemp -d "$(dirname "$dest")/.ui.XXXXXXXX")
trap 'rm -rf -- "$stage"' EXIT
while read -r digest path; do
    file="$stage/${path##*/}"
    if [[ -n "${HTMX_UI_ASSETS:-}" ]]; then
        cp "$HTMX_UI_ASSETS/dist/$path" "$file"
    else
        curl --proto '=https' --fail --silent --show-error --max-time 60 \
            "https://raw.githubusercontent.com/marcuoli/htmx-ui-assets/$revision/dist/$path" -o "$file"
    fi
    printf '%s  %s\n' "$digest" "$file" | sha256sum -c -
done <<'PINS'
c1eae6b9f094166f6321fd87e3924de94a6079986f75dc73b1bbcd792caa2cfb frameworks/ui-core.js
ea547adb95b87cf7f0ced8cdd10e2330593bc49bc06f256e97e55902c99ed8f9 ui-runtime.js
1bf3b25e4581bde98e728c57f8480884413c37da65cf62b58e444a41cdf7d8ae ui-feedback.js
cc2ca6885bdda7739b85000bf2845af99756efb38599f1f92e8b485de8a36062 frameworks/frontend-LICENSES.txt
b40ec5baec7bb34fa5b1c09521fa3cd52d5fad7adafed74932a2010d3612a681 esbuild.LICENSE.txt
PINS
cp "$root/styles/blood-ui.css" "$stage/"
chmod 755 "$stage"
chmod 644 "$stage"/*
mv -T "$stage" "$dest"
