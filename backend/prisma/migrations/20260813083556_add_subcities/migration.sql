-- AlterTable
ALTER TABLE "Kebele" ADD COLUMN     "subCityId" UUID;

-- CreateTable
CREATE TABLE "SubCity" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "code" TEXT,
    "description" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SubCity_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "SubCity_name_key" ON "SubCity"("name");

-- CreateIndex
CREATE UNIQUE INDEX "SubCity_code_key" ON "SubCity"("code");

-- CreateIndex
CREATE INDEX "SubCity_isActive_idx" ON "SubCity"("isActive");

-- CreateIndex
CREATE INDEX "Kebele_subCityId_idx" ON "Kebele"("subCityId");

-- AddForeignKey
ALTER TABLE "Kebele" ADD CONSTRAINT "Kebele_subCityId_fkey" FOREIGN KEY ("subCityId") REFERENCES "SubCity"("id") ON DELETE SET NULL ON UPDATE CASCADE;
