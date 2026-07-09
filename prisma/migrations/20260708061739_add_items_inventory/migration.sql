-- CreateEnum
CREATE TYPE "ItemType" AS ENUM ('REGULAR', 'MIX', 'ACTIVITY');

-- CreateEnum
CREATE TYPE "InventoryAction" AS ENUM ('ORDERED', 'USED', 'ADJUSTED');

-- CreateTable
CREATE TABLE "Item" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "type" "ItemType" NOT NULL DEFAULT 'REGULAR',
    "vendor" TEXT,
    "quantityLabel" TEXT,
    "unitPrice" DOUBLE PRECISION,
    "servingsPerUnit" DOUBLE PRECISION,
    "calories" DOUBLE PRECISION,
    "protein" DOUBLE PRECISION,
    "carbs" DOUBLE PRECISION,
    "sugar" DOUBLE PRECISION,
    "fat" DOUBLE PRECISION,
    "fiber" DOUBLE PRECISION,
    "isFruitOrVeg" BOOLEAN NOT NULL DEFAULT false,
    "shelfStable" BOOLEAN NOT NULL DEFAULT false,
    "perishable" BOOLEAN NOT NULL DEFAULT false,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Item_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MixComponent" (
    "id" TEXT NOT NULL,
    "mixItemId" TEXT NOT NULL,
    "componentItemId" TEXT NOT NULL,
    "quantity" DOUBLE PRECISION NOT NULL,

    CONSTRAINT "MixComponent_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "InventoryEntry" (
    "id" TEXT NOT NULL,
    "itemId" TEXT NOT NULL,
    "weekId" TEXT,
    "action" "InventoryAction" NOT NULL,
    "quantity" DOUBLE PRECISION NOT NULL,
    "date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "InventoryEntry_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "MixComponent_mixItemId_componentItemId_key" ON "MixComponent"("mixItemId", "componentItemId");

-- AddForeignKey
ALTER TABLE "MixComponent" ADD CONSTRAINT "MixComponent_mixItemId_fkey" FOREIGN KEY ("mixItemId") REFERENCES "Item"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MixComponent" ADD CONSTRAINT "MixComponent_componentItemId_fkey" FOREIGN KEY ("componentItemId") REFERENCES "Item"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "InventoryEntry" ADD CONSTRAINT "InventoryEntry_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES "Item"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "InventoryEntry" ADD CONSTRAINT "InventoryEntry_weekId_fkey" FOREIGN KEY ("weekId") REFERENCES "CampWeek"("id") ON DELETE SET NULL ON UPDATE CASCADE;

