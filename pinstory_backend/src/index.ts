import { createApp } from './app.js'
import { env } from './config/env.js'
import { prisma } from './config/prisma.js'

const app = createApp()

async function main() {
  await prisma.$connect()

  app.listen(env.PORT, () => {
    console.log(`Pinstory API listening on http://localhost:${env.PORT}`)
  })
}

main().catch(async (error) => {
  console.error('Failed to start server:', error)
  await prisma.$disconnect()
  process.exit(1)
})
