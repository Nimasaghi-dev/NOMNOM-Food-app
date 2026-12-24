-- AlterTable
ALTER TABLE "Item" ADD COLUMN     "tags" TEXT[] DEFAULT ARRAY[]::TEXT[];

-- AlterTable
ALTER TABLE "Restaurant" ADD COLUMN     "description" TEXT,
ADD COLUMN     "slug" TEXT,
ADD COLUMN     "tagline" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "Restaurant_slug_key" ON "Restaurant"("slug");

