-- CreateEnum
CREATE TYPE "Slot" AS ENUM ('BREAKFAST', 'AFTERNOON_SNACK', 'AFTERCARE_SNACK');

-- AlterTable
ALTER TABLE "CampWeek" ADD COLUMN     "shoppingNotes" TEXT;

-- AlterTable
ALTER TABLE "Item" ADD COLUMN     "isGrain" BOOLEAN NOT NULL DEFAULT false;

-- CreateTable
CREATE TABLE "ScheduleDay" (
    "id" TEXT NOT NULL,
    "weekId" TEXT NOT NULL,
    "date" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ScheduleDay_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ScheduleEntry" (
    "id" TEXT NOT NULL,
    "dayId" TEXT NOT NULL,
    "location" "Location" NOT NULL,
    "slot" "Slot" NOT NULL,
    "itemId" TEXT NOT NULL,
    "quantityPerStudent" DOUBLE PRECISION NOT NULL DEFAULT 1,
    "notes" TEXT,

    CONSTRAINT "ScheduleEntry_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "ScheduleDay_weekId_date_key" ON "ScheduleDay"("weekId", "date");

-- CreateIndex
CREATE UNIQUE INDEX "ScheduleEntry_dayId_location_slot_itemId_key" ON "ScheduleEntry"("dayId", "location", "slot", "itemId");

-- AddForeignKey
ALTER TABLE "ScheduleDay" ADD CONSTRAINT "ScheduleDay_weekId_fkey" FOREIGN KEY ("weekId") REFERENCES "CampWeek"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ScheduleEntry" ADD CONSTRAINT "ScheduleEntry_dayId_fkey" FOREIGN KEY ("dayId") REFERENCES "ScheduleDay"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ScheduleEntry" ADD CONSTRAINT "ScheduleEntry_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES "Item"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

