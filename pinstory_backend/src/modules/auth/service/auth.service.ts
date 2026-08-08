import { OAuth2Client } from 'google-auth-library'
import jwt from 'jsonwebtoken'
import { env } from '../../../config/env.js'
import { prisma } from '../../../config/prisma.js'
import { AppError } from '../../../utils/appError.js'
import type { GoogleAuthInput } from '../validation/auth.validation.js'

const googleClient = new OAuth2Client(env.GOOGLE_CLIENT_ID)

export async function loginWithGoogle({ idToken }: GoogleAuthInput) {
  const ticket = await googleClient.verifyIdToken({
    idToken,
    audience: env.GOOGLE_CLIENT_ID,
  })

  const payload = ticket.getPayload()
  if (!payload?.sub || !payload.email) {
    throw new AppError('Invalid Google token payload', 401)
  }

  const googleId = payload.sub
  const email = payload.email
  const name = payload.name?.trim() || email.split('@')[0]

  const user = await prisma.user.upsert({
    where: { googleId },
    create: { googleId, email, name },
    update: { email, name },
    include: { needle: true },
  })

  const accessToken = jwt.sign({ userId: user.id }, env.JWT_SECRET)

  return {
    accessToken,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      needle: user.needle,
    },
  }
}
