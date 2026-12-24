#!/bin/sh
# Download the media packs (film, generated clips, audio, cast) from LimeWire. See assets.json.
set -e
cd "$(dirname "$0")/.."
exec python3 scripts/fetch_assets.py "$@"
