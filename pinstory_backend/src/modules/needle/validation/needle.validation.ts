import { z } from 'zod'

export const createNeedleSchema = z.object({
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  color: z.string().trim().min(1).max(32),
  message: z.string().trim().min(1).max(280),
  name: z.string().trim().min(1).max(15),
  city: z.string().trim().min(1).max(100).optional(),
  country: z.string().trim().min(1).max(100).optional(),
})

export const updateNeedleSchema = z
  .object({
    latitude: z.number().min(-90).max(90).optional(),
    longitude: z.number().min(-180).max(180).optional(),
    color: z.string().trim().min(1).max(32).optional(),
    message: z.string().trim().min(1).max(280).optional(),
    name: z.string().trim().min(1).max(15).optional(),
    city: z.string().trim().min(1).max(100).nullable().optional(),
    country: z.string().trim().min(1).max(100).nullable().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field is required',
  })

export const needleIdParamsSchema = z.object({
  id: z.string().min(1),
})

export const translateNeedleSchema = z.object({
  targetLang: z.enum(['tr', 'en']),
})

export type CreateNeedleInput = z.infer<typeof createNeedleSchema>
export type UpdateNeedleInput = z.infer<typeof updateNeedleSchema>
export type TranslateNeedleInput = z.infer<typeof translateNeedleSchema>
