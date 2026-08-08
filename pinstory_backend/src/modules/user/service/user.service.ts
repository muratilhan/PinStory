import { prisma } from '../../../config/prisma.js'
import { AppError } from '../../../utils/appError.js'
import type { UpdateProfileInput } from '../validation/user.validation.js'

export async function getMe(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { needle: true },
  })

  if (!user) {
    throw new AppError('User not found', 404)
  }

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    needle: user.needle,
    createdAt: user.createdAt,
  }
}

export async function updateMe(userId: string, data: UpdateProfileInput) {
  const user = await prisma.user.update({
    where: { id: userId },
    data,
    include: { needle: true },
  })

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    needle: user.needle,
    createdAt: user.createdAt,
  }
}
