"use server";

import { prisma } from "@/lib/db";
import { Location, Slot } from "@/generated/prisma/client";
import { revalidatePath } from "next/cache";

export async function ensureScheduleDays(weekId: string) {
  const week = await prisma.campWeek.findUnique({ where: { id: weekId } });
  if (!week) return;

  const dates = Array.from({ length: 5 }, (_, i) => {
    const d = new Date(week.startDate);
    d.setUTCDate(d.getUTCDate() + i);
    return d;
  });

  await prisma.scheduleDay.createMany({
    data: dates.map((date) => ({ weekId, date })),
    skipDuplicates: true,
  });
}

export async function addScheduleEntry(
  weekId: string,
  dayId: string,
  location: Location,
  slot: Slot,
  formData: FormData
) {
  const itemId = formData.get("itemId") as string;
  const quantityPerStudent = parseFloat(formData.get("quantityPerStudent") as string) || 1;
  if (!itemId) return;

  await prisma.scheduleEntry.upsert({
    where: { dayId_location_slot_itemId: { dayId, location, slot, itemId } },
    create: { dayId, location, slot, itemId, quantityPerStudent },
    update: { quantityPerStudent: { increment: quantityPerStudent } },
  });

  revalidatePath(`/snacks/${weekId}`);
}

export async function removeScheduleEntry(weekId: string, id: string) {
  await prisma.scheduleEntry.delete({ where: { id } });
  revalidatePath(`/snacks/${weekId}`);
}

export async function updateShoppingNotes(weekId: string, formData: FormData) {
  const shoppingNotes = (formData.get("shoppingNotes") as string)?.trim() || null;
  await prisma.campWeek.update({ where: { id: weekId }, data: { shoppingNotes } });
  revalidatePath(`/snacks/${weekId}`);
}
