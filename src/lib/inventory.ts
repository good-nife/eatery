import { prisma } from "@/lib/db";

export interface InventoryStatus {
  itemId: string;
  ordered: number;
  used: number;
  adjusted: number;
  remaining: number;
}

export async function getInventoryStatus(itemId?: string): Promise<InventoryStatus[]> {
  const entries = await prisma.inventoryEntry.findMany({
    where: itemId ? { itemId } : undefined,
  });

  const rows = new Map<string, InventoryStatus>();
  for (const e of entries) {
    const row = rows.get(e.itemId) ?? {
      itemId: e.itemId,
      ordered: 0,
      used: 0,
      adjusted: 0,
      remaining: 0,
    };
    if (e.action === "ORDERED") row.ordered += e.quantity;
    else if (e.action === "USED") row.used += e.quantity;
    else row.adjusted += e.quantity;
    rows.set(e.itemId, row);
  }

  for (const row of rows.values()) {
    row.remaining = row.ordered - row.used + row.adjusted;
  }

  return Array.from(rows.values());
}
