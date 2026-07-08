-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "CampGroup" AS ENUM ('CLUBHOUSE', 'JR_BACKPACKERS', 'BACKPACKERS', 'TRAILBLAZERS');

-- CreateEnum
CREATE TYPE "Location" AS ENUM ('ST_FELIX', 'PS_261');

-- CreateEnum
CREATE TYPE "GuardianRole" AS ENUM ('GUARDIAN_1', 'GUARDIAN_2', 'OTHER');

-- CreateTable
CREATE TABLE "Student" (
    "id" TEXT NOT NULL,
    "campNumber" INTEGER NOT NULL,
    "name" TEXT NOT NULL,
    "birthday" TIMESTAMP(3),
    "grade" TEXT,
    "campGroup" "CampGroup" NOT NULL,
    "location" "Location" NOT NULL,
    "allergies" TEXT,
    "medicalForm" BOOLEAN NOT NULL DEFAULT false,
    "photoPermission" BOOLEAN NOT NULL DEFAULT false,
    "fieldTrip" BOOLEAN NOT NULL DEFAULT false,
    "aftercare" BOOLEAN NOT NULL DEFAULT false,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Student_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Guardian" (
    "id" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT,
    "phone" TEXT,
    "role" "GuardianRole" NOT NULL,

    CONSTRAINT "Guardian_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CampWeek" (
    "id" TEXT NOT NULL,
    "weekNumber" INTEGER NOT NULL,
    "startDate" TIMESTAMP(3) NOT NULL,
    "label" TEXT NOT NULL,

    CONSTRAINT "CampWeek_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WeekEnrollment" (
    "id" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "weekId" TEXT NOT NULL,

    CONSTRAINT "WeekEnrollment_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Student_campNumber_key" ON "Student"("campNumber");

-- CreateIndex
CREATE UNIQUE INDEX "CampWeek_weekNumber_key" ON "CampWeek"("weekNumber");

-- CreateIndex
CREATE UNIQUE INDEX "CampWeek_startDate_key" ON "CampWeek"("startDate");

-- CreateIndex
CREATE UNIQUE INDEX "WeekEnrollment_studentId_weekId_key" ON "WeekEnrollment"("studentId", "weekId");

-- AddForeignKey
ALTER TABLE "Guardian" ADD CONSTRAINT "Guardian_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "Student"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WeekEnrollment" ADD CONSTRAINT "WeekEnrollment_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "Student"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WeekEnrollment" ADD CONSTRAINT "WeekEnrollment_weekId_fkey" FOREIGN KEY ("weekId") REFERENCES "CampWeek"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

