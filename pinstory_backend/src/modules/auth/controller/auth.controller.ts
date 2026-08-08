import type { Request, Response } from 'express'
import * as authService from '../service/auth.service.js'
import type { GoogleAuthInput } from '../validation/auth.validation.js'

export async function googleLogin(req: Request, res: Response) {
  const result = await authService.loginWithGoogle(req.body as GoogleAuthInput)

  return res.status(200).json({
    success: true,
    data: result,
  })
}
