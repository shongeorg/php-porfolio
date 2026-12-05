#!/bin/sh
set -eu

ROOT=$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)
cd "$ROOT"

PORT=${PORT:-3000}

mkdir -p storage/sessions storage/cache storage/logs

exec php -S "localhost:${PORT}" -t public
