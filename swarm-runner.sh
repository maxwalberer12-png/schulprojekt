#!/usr/bin/env bash
# Robust shell wrapper for external swarm runner
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

exec python -u scripts/swarm_runner.py "$@"
