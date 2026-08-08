import 'dotenv/config'
import { z } from 'zod'

const envSchema = z.object({
  DATABASE_URL: z.string().min(1),
  PORT: z.coerce.number().default(3001),
  JWT_SECRET: z.string().min(8),
  GOOGLE_CLIENT_ID: z.string().min(1),
  CORS_ORIGIN: z.string().default('http://localhost:5173'),
  MYMEMORY_EMAIL: z.string().email().optional(),
})

const parsed = envSchema.safeParse(process.env)

if (!parsed.success) {
  console.error('Invalid environment variables:', parsed.error.flatten().fieldErrors)
  console.error('Expected pinstory_backend/.env (local) or compose-injected env (Docker)')
  process.exit(1)
}

export const env = parsed.data
