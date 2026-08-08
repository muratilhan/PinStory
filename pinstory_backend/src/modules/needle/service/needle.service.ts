import { prisma } from '../../../config/prisma.js'
import { AppError } from '../../../utils/appError.js'
import type {
  CreateNeedleInput,
  TranslateNeedleInput,
  UpdateNeedleInput,
} from '../validation/needle.validation.js'
import { hashSourceText, translateWithMyMemory } from './mymemory.service.js'

type NeedleWithLikeCount = {
  id: string
  latitude: number
  longitude: number
  color: string
  message: string
  name: string
  city: string | null
  country: string | null
  createdAt: Date
  updatedAt: Date
  userId: string
  _count: { likes: number }
}

const needleWithLikeCount = {
  include: {
    _count: {
      select: { likes: true },
    },
  },
} as const

function mapNeedle(needle: NeedleWithLikeCount, liked = false) {
  const { _count, ...rest } = needle
  return {
    ...rest,
    likes: _count.likes,
    liked,
  }
}

async function getNeedleWithLikes(needleId: string) {
  return prisma.needle.findUniqueOrThrow({
    where: { id: needleId },
    ...needleWithLikeCount,
  })
}

export async function getAllNeedles(viewerId?: string) {
  const needles = await prisma.needle.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      _count: {
        select: { likes: true },
      },
      ...(viewerId
        ? {
            likes: {
              where: { userId: viewerId },
              select: { id: true },
              take: 1,
            },
          }
        : {}),
    },
  })

  return needles.map((needle) => {
    const liked =
      'likes' in needle && Array.isArray(needle.likes)
        ? needle.likes.length > 0
        : false

    const { _count, ...rest } = needle
    const { likes: _viewerLikes, ...needleFields } = rest as typeof rest & {
      likes?: { id: string }[]
    }

    return {
      ...needleFields,
      likes: _count.likes,
      liked,
    }
  })
}

export async function createNeedle(userId: string, data: CreateNeedleInput) {
  const existing = await prisma.needle.findUnique({ where: { userId } })

  const { needle, replaced, replacedId } = await prisma.$transaction(
    async (tx) => {
      let replaced = false
      let replacedId: string | null = null

      if (existing) {
        await tx.needle.delete({ where: { id: existing.id } })
        replaced = true
        replacedId = existing.id
      }

      const needle = await tx.needle.create({
        data: {
          ...data,
          userId,
        },
        ...needleWithLikeCount,
      })

      return { needle, replaced, replacedId }
    },
  )

  return {
    ...mapNeedle(needle, false),
    replaced,
    replacedId,
  }
}

/** NestJS NoteReactionService.createOrUpdateReaction ile aynı mantık */
export async function toggleLikeNeedle(userId: string, needleId: string) {
  const needle = await prisma.needle.findUnique({ where: { id: needleId } })
  if (!needle) {
    throw new AppError('Needle not found', 404)
  }

  const existingLike = await prisma.like.findUnique({
    where: {
      userId_needleId: { userId, needleId },
    },
  })

  if (!existingLike) {
    return createNewLike(userId, needleId)
  }

  return removeLike(existingLike.id, needleId)
}

async function createNewLike(userId: string, needleId: string) {
  await prisma.like.create({
    data: { userId, needleId },
  })

  const updated = await getNeedleWithLikes(needleId)
  return {
    ...mapNeedle(updated, true),
    liked: true,
  }
}

async function removeLike(likeId: string, needleId: string) {
  await prisma.like.delete({
    where: { id: likeId },
  })

  const updated = await getNeedleWithLikes(needleId)
  return {
    ...mapNeedle(updated, false),
    liked: false,
  }
}

export async function updateNeedle(
  userId: string,
  needleId: string,
  data: UpdateNeedleInput,
) {
  const needle = await prisma.needle.findUnique({ where: { id: needleId } })

  if (!needle) {
    throw new AppError('Needle not found', 404)
  }

  if (needle.userId !== userId) {
    throw new AppError('You can only update your own needle', 403)
  }

  const updated = await prisma.needle.update({
    where: { id: needleId },
    data,
    ...needleWithLikeCount,
  })

  if (data.message !== undefined && data.message !== needle.message) {
    await prisma.translationCache.deleteMany({ where: { needleId } })
  }

  return mapNeedle(updated)
}

export async function translateNeedle(
  needleId: string,
  data: TranslateNeedleInput,
) {
  const needle = await prisma.needle.findUnique({ where: { id: needleId } })
  if (!needle) {
    throw new AppError('Needle not found', 404)
  }

  const sourceTextHash = hashSourceText(needle.message)
  const cached = await prisma.translationCache.findUnique({
    where: {
      needleId_targetLang: {
        needleId,
        targetLang: data.targetLang,
      },
    },
  })

  if (cached && cached.sourceTextHash === sourceTextHash) {
    return {
      needleId,
      targetLang: data.targetLang,
      translatedText: cached.translatedText,
      cached: true,
      sameLanguage: cached.translatedText === needle.message,
    }
  }

  const { translatedText, sameLanguage } = await translateWithMyMemory(
    needle.message,
    data.targetLang,
  )

  await prisma.translationCache.upsert({
    where: {
      needleId_targetLang: {
        needleId,
        targetLang: data.targetLang,
      },
    },
    create: {
      needleId,
      targetLang: data.targetLang,
      sourceTextHash,
      translatedText,
    },
    update: {
      sourceTextHash,
      translatedText,
    },
  })

  return {
    needleId,
    targetLang: data.targetLang,
    translatedText,
    cached: false,
    sameLanguage,
  }
}
