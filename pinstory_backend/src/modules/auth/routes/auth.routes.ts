import { Router } from 'express'
import { validate } from '../../../middlewares/validate.js'
import { asyncHandler } from '../../../utils/asyncHandler.js'
import * as authController from '../controller/auth.controller.js'
import { googleAuthSchema } from '../validation/auth.validation.js'

const authRoutes = Router()

authRoutes.post(
  '/google',
  validate(googleAuthSchema),
  asyncHandler(authController.googleLogin),
)

export default authRoutes
