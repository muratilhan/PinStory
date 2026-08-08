import type { NextFunction, Request, Response } from 'express'
import jwt from 'jsonwebtoken'
import { env } from '../config/env.js'
import { AppError } from '../utils/appError.js'

export type AuthPayload = {
  userId: string
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthPayload
    }
  }
}

export function requireAuth(req: Request, _res: Response, next: NextFunction) {
  const header = req.headers.authorization
  if (!header?.startsWith('Bearer ')) {
    return next(new AppError('Authentication required', 401))
  }

  const token = header.slice('Bearer '.length)

  try {
    const payload = jwt.verify(token, env.JWT_SECRET) as AuthPayload
    req.user = { userId: payload.userId }
    next()
  } catch {
    next(new AppError('Invalid or expired token', 401))
  }
}

/** Token varsa user set eder; yoksa devam eder */
export function optionalAuth(req: Request, _res: Response, next: NextFunction) {
  const header = req.headers.authorization
  if (!header?.startsWith('Bearer ')) {
    return next()
  }

  const token = header.slice('Bearer '.length)

  try {
    const payload = jwt.verify(token, env.JWT_SECRET) as AuthPayload
    req.user = { userId: payload.userId }
  } catch {
    // Geçersiz token — anonim devam
  }

  next()
}
