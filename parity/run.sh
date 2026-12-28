#!/usr/bin/env bash
# Linux reference workflow. Use a clean pinned Rust checkout and an empty scratch root.
set -euo pipefail
root=$(cd "$(dirname "$0")/.." && pwd)
out=${1:?absolute empty output directory}
rust=${2:?rust-htmx-ui checkout}
[[ $out == /* && ! -e $out && $rust == /* ]]
[[ $(git -C "$rust" rev-parse HEAD) == 1f789036a0efbf5f653122ce3f3391c40bce769a ]]
[[ -z $(git -C "$rust" status --porcelain) ]]
mkdir -p "$out/rust" "$out/pkg"
export TMPDIR="$out" CARGO_TARGET_DIR="$out/target"
cp "$root"/*.blood "$root/package.lock" "$out/pkg/"
(
    cd "$out/pkg"
    blood pkg fetch
    cmp package.lock "$root/package.lock"
    blood check
    blood lint
    blood test --engine vm
    blood test
    cp "$root/parity/fixture.blood.txt" fixture.blood
    blood build htmx_ui.main -o "$out/render"
    "$out/render" > "$out/blood.html"
)
bash "$root/scripts/assets.sh" "$out/assets/ui"
(cd "$root/parity/go" && GOWORK=off go run -mod=readonly . > "$out/go.html" 2> "$out/go.sha256")
cargo build --locked --lib --manifest-path "$rust/Cargo.toml"
# Cargo supports both flat deps and per-crate build directories.
shopt -s nullglob
deps=()
for dir in "$out/target/debug/deps" "$out"/target/debug/build/*/*/out; do
    if [[ -d $dir ]]; then deps+=("-Ldependency=$dir"); fi
done
maud=("$out"/target/debug/deps/libmaud-*.rlib "$out"/target/debug/build/*/*/out/libmaud-*.rlib)
[[ ${#maud[@]} == 1 ]]
rustc --edition 2024 "$root/parity/rust.rs" --extern "rust_htmx_ui=$out/target/debug/librust_htmx_ui.rlib" \
    --extern "maud=${maud[0]}" "${deps[@]}" -o "$out/render-rust"
"$out/render-rust" "$out/rust" > "$out/rust.html"
node "$root/parity/check.cjs" "$out"
