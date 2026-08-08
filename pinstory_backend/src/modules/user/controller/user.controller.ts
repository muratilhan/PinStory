import type { Request, Response } from 'express'
import { AppError } from '../../../utils/appError.js'
import * as userService from '../service/user.service.js'
import type { UpdateProfileInput } from '../validation/user.validation.js'

export async function getMe(req: Request, res: Response) {
  if (!req.user) {
    throw new AppError('Authentication required', 401)
  }

  const user = await userService.getMe(req.user.userId)

  return res.status(200).json({
    success: true,
    data: user,
  })
}

export async function updateMe(req: Request, res: Response) {
  if (!req.user) {
    throw new AppError('Authentication required', 401)
  }

  const user = await userService.updateMe(
    req.user.userId,
    req.body as UpdateProfileInput,
  )

  return res.status(200).json({
    success: true,
    data: user,
  })
}
