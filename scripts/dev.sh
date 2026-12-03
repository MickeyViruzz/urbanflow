#!/usr/bin/env bash
# Run the API and the web app together for a local demo.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

if [ ! -x "$ROOT/backend/.venv/bin/uvicorn" ]; then
  echo "Backend environment not found. Run ./scripts/setup.sh first." >&2
  exit 1
fi

port_in_use() {
  lsof -nP -iTCP:"$1" -sTCP:LISTEN >/dev/null 2>&1
}

API_PORT="${API_PORT:-8000}"
if port_in_use "$API_PORT"; then
  for candidate in 8010 8011 8012 8013 8014; do
    if ! port_in_use "$candidate"; then
      API_PORT="$candidate"
      break
    fi
  done
fi
if port_in_use "$API_PORT"; then
  echo "No free API port found. Set API_PORT to an available port." >&2
  exit 1
fi

cd "$ROOT/backend"
.venv/bin/python -m etl.run_pipeline --init-db --seed-demo >/dev/null

cd "$ROOT/frontend"
if [ ! -d node_modules ]; then
  npm install --include=dev
fi

(
  cd "$ROOT/backend"
  exec .venv/bin/uvicorn app.main:app --reload --port "$API_PORT"
) &
API_PID=$!

cleanup() {
  kill "$API_PID" 2>/dev/null || true
  pkill -P "$API_PID" 2>/dev/null || true
}
trap cleanup EXIT INT TERM

export VITE_API_PROXY_TARGET="http://127.0.0.1:$API_PORT"

echo
echo "API:     http://localhost:$API_PORT/docs"
echo "Web app: Vite prints its URL below (usually http://localhost:5173)"
echo "Press Ctrl+C to stop both."
echo

npm run dev
