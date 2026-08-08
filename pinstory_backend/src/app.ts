import cors from 'cors'
import express from 'express'
import { env } from './config/env.js'
import { errorHandler } from './middlewares/errorHandler.js'
import authRoutes from './modules/auth/routes/auth.routes.js'
import needleRoutes from './modules/needle/routes/needle.routes.js'
import userRoutes from './modules/user/routes/user.routes.js'

export function createApp() {
  const app = express()

  const corsOrigins = env.CORS_ORIGIN.split(',')
    .map((origin) => origin.trim())
    .filter(Boolean)

  app.use(
    cors({
      origin: corsOrigins.length === 1 ? corsOrigins[0] : corsOrigins,
      credentials: true,
    }),
  )
  app.use(express.json())

  app.get('/health', (_req, res) => {
    res.json({ success: true, message: 'ok' })
  })

  app.use('/api/auth', authRoutes)
  app.use('/api/users', userRoutes)
  app.use('/api/needles', needleRoutes)

  app.use(errorHandler)

  return app
}
