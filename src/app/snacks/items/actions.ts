"use server";

import { prisma } from "@/lib/db";
import { ItemType } from "@/generated/prisma/client";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

function parseItemType(value: string): ItemType {
  return value === "MIX" || value === "ACTIVITY" ? value : "REGULAR";
}

function parseFloatOrNull(value: FormDataEntryValue | null): number | null {
  if (!value || value === "") return null;
  const n = parseFloat(value as string);
  return Number.isNaN(n) ? null : n;
}

function parseItemFields(formData: FormData) {
  return {
    name: (formData.get("name") as string).trim(),
    type: parseItemType(formData.get("type") as string),
    vendor: (formData.get("vendor") as string)?.trim() || null,
    quantityLabel: (formData.get("quantityLabel") as string)?.trim() || null,
    unitPrice: parseFloatOrNull(formData.get("unitPrice")),
    servingsPerUnit: parseFloatOrNull(formData.get("servingsPerUnit")),
    calories: parseFloatOrNull(formData.get("calories")),
    protein: parseFloatOrNull(formData.get("protein")),
    carbs: parseFloatOrNull(formData.get("carbs")),
    sugar: parseFloatOrNull(formData.get("sugar")),
    fat: parseFloatOrNull(formData.get("fat")),
    fiber: parseFloatOrNull(formData.get("fiber")),
    isFruitOrVeg: formData.get("isFruitOrVeg") === "on",
    isGrain: formData.get("isGrain") === "on",
    shelfStable: formData.get("shelfStable") === "on",
    perishable: formData.get("perishable") === "on",
    notes: (formData.get("notes") as string)?.trim() || null,
  };
}

function parseMixComponents(formData: FormData) {
  const ids = formData.getAll("componentItemId") as string[];
  const quantities = formData.getAll("componentQuantity") as string[];
  return ids
    .map((componentItemId, i) => ({
      componentItemId,
      quantity: parseFloat(quantities[i]) || 0,
    }))
    .filter((c) => c.componentItemId);
}

export async function createItem(formData: FormData) {
  const fields = parseItemFields(formData);
  const mixComponents = fields.type === "MIX" ? parseMixComponents(formData) : [];

  await prisma.item.create({
    data: {
      ...fields,
      mixComponents: { create: mixComponents },
    },
  });

  revalidatePath("/snacks/items");
  redirect("/snacks/items");
}

export async function updateItem(id: string, formData: FormData) {
  const fields = parseItemFields(formData);
  const mixComponents = fields.type === "MIX" ? parseMixComponents(formData) : [];

  await prisma.$transaction([
    prisma.mixComponent.deleteMany({ where: { mixItemId: id } }),
    prisma.item.update({
      where: { id },
      data: {
        ...fields,
        mixComponents: { create: mixComponents },
      },
    }),
  ]);

  revalidatePath("/snacks/items");
  redirect("/snacks/items");
}

export async function deleteItem(id: string) {
  await prisma.item.delete({ where: { id } });
  revalidatePath("/snacks/items");
}
