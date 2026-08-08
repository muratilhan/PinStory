-- CreateTable
CREATE TABLE "TranslationCache" (
    "id" TEXT NOT NULL,
    "needleId" TEXT NOT NULL,
    "targetLang" TEXT NOT NULL,
    "sourceTextHash" TEXT NOT NULL,
    "translatedText" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TranslationCache_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "TranslationCache_needleId_idx" ON "TranslationCache"("needleId");

-- CreateIndex
CREATE UNIQUE INDEX "TranslationCache_needleId_targetLang_key" ON "TranslationCache"("needleId", "targetLang");

-- AddForeignKey
ALTER TABLE "TranslationCache" ADD CONSTRAINT "TranslationCache_needleId_fkey" FOREIGN KEY ("needleId") REFERENCES "Needle"("id") ON DELETE CASCADE ON UPDATE CASCADE;
