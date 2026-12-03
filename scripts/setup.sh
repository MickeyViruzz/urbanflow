#!/usr/bin/env bash
# One-command local setup for UrbanFlow.
# Uses a project-local Python environment and SQLite: no database server needed.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

echo "== 1/3 · Preparing the Python environment =="
cd backend
if [ ! -d .venv ]; then
  if command -v uv >/dev/null 2>&1; then
    UV="$(command -v uv)"
  elif [ -x "$HOME/.local/bin/uv" ]; then
    UV="$HOME/.local/bin/uv"
  else
    UV=""
  fi

  if [ -n "$UV" ]; then
    echo "Using uv to create a Python 3.12 virtual environment."
    "$UV" venv --python 3.12 .venv
  elif command -v python3.12 >/dev/null 2>&1; then
    python3.12 -m venv .venv
  elif command -v python3 >/dev/null 2>&1 && python3 -c 'import sys; raise SystemExit(0 if sys.version_info >= (3, 10) else 1)'; then
    python3 -m venv .venv
  else
    echo "Python 3.10+ is required. Install uv (https://docs.astral.sh/uv/) or Python 3.12 and retry." >&2
    exit 1
  fi
fi

if ! .venv/bin/python -c 'import sys; raise SystemExit(0 if sys.version_info >= (3, 10) else 1)'; then
  echo "backend/.venv uses Python older than 3.10. Remove it and rerun ./scripts/setup.sh." >&2
  exit 1
fi

if command -v uv >/dev/null 2>&1; then
  uv pip install --python .venv/bin/python -r requirements.txt
elif [ -x "$HOME/.local/bin/uv" ]; then
  "$HOME/.local/bin/uv" pip install --python .venv/bin/python -r requirements.txt
else
  .venv/bin/pip install -q --upgrade pip
  .venv/bin/pip install -q -r requirements.txt
fi

if [ ! -f .env ]; then
  cp .env.example .env
fi

echo "== 2/3 · Creating the SQLite schema and demonstration dataset =="
.venv/bin/python -m etl.run_pipeline --init-db --seed-demo

echo "== 3/3 · Installing frontend packages =="
cd ../frontend
npm install --include=dev

cd "$ROOT"
cat <<'EOF'

UrbanFlow is ready.

Start the API and web app together:
  ./scripts/dev.sh
  # or: make dev

Then open http://localhost:5173

The local database is a SQLite file at backend/data/urbanflow.db.
No PostgreSQL, Docker or cloud services are required for the demo.

Optional: collect live OpenStreetMap roadworks and Open-Meteo weather:
  cd backend && .venv/bin/python -m etl.run_pipeline --all
EOF
