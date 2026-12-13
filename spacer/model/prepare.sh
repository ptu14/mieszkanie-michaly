#!/bin/sh
set -eu
cd "$(dirname "$0")/../.."
work=tmp/model
mkdir -p "$work" docs/model
if [ -z "${BLENDER:-}" ] && [ -x /Applications/Blender.app/Contents/MacOS/Blender ]; then
    BLENDER=/Applications/Blender.app/Contents/MacOS/Blender
fi
if [ -z "${GLTFPACK:-}" ] && ! command -v gltfpack >/dev/null && [ -x tmp/designer/gltfpack ]; then
    GLTFPACK=tmp/designer/gltfpack
fi
command -v "${GLTFPACK:-gltfpack}" >/dev/null || {
    echo 'Ustaw GLTFPACK na ścieżkę do programu gltfpack z obsługą WebP.' >&2
    exit 1
}
"${BLENDER:-blender}" -b "${1:-output/Spacer po mieszkaniu.blend}" -S "Spacer po mieszkaniu" \
    --python-exit-code 1 -P spacer/model/export.py
for size in 1280 576; do
    "${GLTFPACK:-gltfpack}" -i "$work/source.glb" -o "$work/$size.glb" \
        -kn -km -ke -cc -tw -tl "$size" -vpf -vtf -si 0.125 -se 0.0007 -sp -v
done
node spacer/model/textures.js "$work/1280.glb" "$work/576.glb" "$work/mieszkanie.glb" "$work/source.glb"
node spacer/model/bake.js "$work/mieszkanie.glb" "$work/light.bin"
"${BLENDER:-blender}" -b --factory-startup --python-exit-code 1 \
    -P spacer/model/salon-bake.py -- "$work/salon-light.png"
cp "$work/light.bin" "$work/salon-light.png" "$work/mieszkanie.glb" "$work/navigation.json" docs/model/
