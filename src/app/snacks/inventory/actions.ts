"use server";

import { prisma } from "@/lib/db";
import { InventoryAction } from "@/generated/prisma/client";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

function parseAction(value: string): InventoryAction {
  return value === "USED" || value === "ADJUSTED" ? value : "ORDERED";
}

export async function createInventoryEntry(formData: FormData) {
  const itemId = formData.get("itemId") as string;
  const action = parseAction(formData.get("action") as string);
  const quantity = parseFloat(formData.get("quantity") as string);
  const weekId = (formData.get("weekId") as string) || null;
  const date = formData.get("date") as string;
  const notes = (formData.get("notes") as string)?.trim() || null;

  await prisma.inventoryEntry.create({
    data: {
      itemId,
      action,
      quantity,
      weekId,
      date: date ? new Date(date) : new Date(),
      notes,
    },
  });

  revalidatePath("/snacks/inventory");
  redirect("/snacks/inventory");
}

export async function deleteInventoryEntry(id: string) {
  await prisma.inventoryEntry.delete({ where: { id } });
  revalidatePath("/snacks/inventory");
}
