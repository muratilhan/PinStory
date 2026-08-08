import { Router } from 'express'
import { optionalAuth, requireAuth } from '../../../middlewares/auth.js'
import { validate } from '../../../middlewares/validate.js'
import { asyncHandler } from '../../../utils/asyncHandler.js'
import * as needleController from '../controller/needle.controller.js'
import {
  createNeedleSchema,
  needleIdParamsSchema,
  translateNeedleSchema,
  updateNeedleSchema,
} from '../validation/needle.validation.js'

const needleRoutes = Router()

needleRoutes.get(
  '/',
  optionalAuth,
  asyncHandler(needleController.getAllNeedles),
)

needleRoutes.post(
  '/',
  requireAuth,
  validate(createNeedleSchema),
  asyncHandler(needleController.createNeedle),
)

needleRoutes.post(
  '/:id/like',
  requireAuth,
  validate(needleIdParamsSchema, 'params'),
  asyncHandler(needleController.likeNeedle),
)

needleRoutes.post(
  '/:id/translate',
  validate(needleIdParamsSchema, 'params'),
  validate(translateNeedleSchema),
  asyncHandler(needleController.translateNeedle),
)

needleRoutes.patch(
  '/:id',
  requireAuth,
  validate(needleIdParamsSchema, 'params'),
  validate(updateNeedleSchema),
  asyncHandler(needleController.updateNeedle),
)

export default needleRoutes
