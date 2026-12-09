#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
node --check server.js
npm test
npm run test:newman
test -s reports/newman-report.json
