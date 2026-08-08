#!/bin/sh
set -e

echo "Waiting for database..."
node --input-type=commonjs <<'NODE'
const net = require('net')

const url = process.env.DATABASE_URL || ''
const match = url.match(/@([^:/]+):(\d+)/)
const host = match ? match[1] : 'db'
const port = Number(match ? match[2] : 5432)

function tryConnect() {
  return new Promise((resolve, reject) => {
    const socket = net.connect(port, host, () => {
      socket.end()
      resolve()
    })
    socket.on('error', reject)
  })
}

;(async () => {
  for (let i = 0; i < 60; i += 1) {
    try {
      await tryConnect()
      process.exit(0)
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 1000))
    }
  }
  console.error(`Database not reachable at ${host}:${port}`)
  process.exit(1)
})()
NODE

echo "Running Prisma migrations..."
npx prisma migrate deploy

echo "Starting API..."
if [ -n "${NEW_RELIC_LICENSE_KEY:-}" ]; then
  exec node --import newrelic/esm-loader.mjs -r newrelic dist/index.js
else
  exec node dist/index.js
fi
