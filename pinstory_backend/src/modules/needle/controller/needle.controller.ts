import type { Request, Response } from 'express'
import { AppError } from '../../../utils/appError.js'
import * as needleService from '../service/needle.service.js'
import type {
  CreateNeedleInput,
  TranslateNeedleInput,
  UpdateNeedleInput,
} from '../validation/needle.validation.js'

export async function getAllNeedles(req: Request, res: Response) {
  const needles = await needleService.getAllNeedles(req.user?.userId)

  return res.status(200).json({
    success: true,
    data: needles,
  })
}

export async function createNeedle(req: Request, res: Response) {
  if (!req.user) {
    throw new AppError('Authentication required', 401)
  }

  const needle = await needleService.createNeedle(
    req.user.userId,
    req.body as CreateNeedleInput,
  )

  return res.status(201).json({
    success: true,
    data: needle,
  })
}

export async function likeNeedle(req: Request, res: Response) {
  if (!req.user) {
    throw new AppError('Authentication required', 401)
  }

  const needle = await needleService.toggleLikeNeedle(
    req.user.userId,
    req.params.id as string,
  )

  return res.status(200).json({
    success: true,
    data: needle,
  })
}

export async function updateNeedle(req: Request, res: Response) {
  if (!req.user) {
    throw new AppError('Authentication required', 401)
  }

  const needle = await needleService.updateNeedle(
    req.user.userId,
    req.params.id as string,
    req.body as UpdateNeedleInput,
  )

  return res.status(200).json({
    success: true,
    data: needle,
  })
}

export async function translateNeedle(req: Request, res: Response) {
  const result = await needleService.translateNeedle(
    req.params.id as string,
    req.body as TranslateNeedleInput,
  )

  return res.status(200).json({
    success: true,
    data: result,
  })
}
