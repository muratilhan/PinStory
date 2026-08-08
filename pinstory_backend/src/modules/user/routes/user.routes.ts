import { Router } from 'express'
import { requireAuth } from '../../../middlewares/auth.js'
import { validate } from '../../../middlewares/validate.js'
import { asyncHandler } from '../../../utils/asyncHandler.js'
import * as userController from '../controller/user.controller.js'
import { updateProfileSchema } from '../validation/user.validation.js'

const userRoutes = Router()

userRoutes.get('/me', requireAuth, asyncHandler(userController.getMe))

userRoutes.patch(
  '/me',
  requireAuth,
  validate(updateProfileSchema),
  asyncHandler(userController.updateMe),
)

export default userRoutes
