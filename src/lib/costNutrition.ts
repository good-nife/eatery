import { Item, Location, MixComponent, Slot } from "@/generated/prisma/client";
import { getSlotHeadcount, HeadcountRow } from "@/lib/headcounts";

export type ItemWithMix = Item & {
  mixComponents: (MixComponent & { componentItem: Item })[];
};

export interface ServingValues {
  cost: number;
  calories: number;
  protein: number;
  carbs: number;
  sugar: number;
  fat: number;
  fiber: number;
}

function zeroServing(): ServingValues {
  return { cost: 0, calories: 0, protein: 0, carbs: 0, sugar: 0, fat: 0, fiber: 0 };
}

export function resolveServing(
  item: ItemWithMix,
  itemsById: Map<string, ItemWithMix>,
  visited: Set<string> = new Set()
): ServingValues {
  if (visited.has(item.id)) return zeroServing();

  if (item.type !== "MIX") {
    const cost =
      item.unitPrice && item.servingsPerUnit ? item.unitPrice / item.servingsPerUnit : 0;
    return {
      cost,
      calories: item.calories ?? 0,
      protein: item.protein ?? 0,
      carbs: item.carbs ?? 0,
      sugar: item.sugar ?? 0,
      fat: item.fat ?? 0,
      fiber: item.fiber ?? 0,
    };
  }

  const nextVisited = new Set(visited).add(item.id);
  const total = zeroServing();
  for (const component of item.mixComponents) {
    const componentItem = itemsById.get(component.componentItemId);
    if (!componentItem) continue;
    const serving = resolveServing(componentItem, itemsById, nextVisited);
    total.cost += serving.cost * component.quantity;
    total.calories += serving.calories * component.quantity;
    total.protein += serving.protein * component.quantity;
    total.carbs += serving.carbs * component.quantity;
    total.sugar += serving.sugar * component.quantity;
    total.fat += serving.fat * component.quantity;
    total.fiber += serving.fiber * component.quantity;
  }
  return total;
}

export interface ScheduleEntryForRollup {
  location: Location;
  slot: Slot;
  quantityPerStudent: number;
  item: ItemWithMix;
}

export interface Rollup extends ServingValues {
  costPerStudent: number;
}

export function computeRollup(
  entries: ScheduleEntryForRollup[],
  headcountRows: HeadcountRow[],
  itemsById: Map<string, ItemWithMix>
): Rollup {
  const total = zeroServing();

  for (const entry of entries) {
    const headcount = getSlotHeadcount(headcountRows, entry.location, entry.slot);
    const servings = entry.quantityPerStudent * headcount;
    const serving = resolveServing(entry.item, itemsById);

    total.cost += serving.cost * servings;
    total.calories += serving.calories * servings;
    total.protein += serving.protein * servings;
    total.carbs += serving.carbs * servings;
    total.sugar += serving.sugar * servings;
    total.fat += serving.fat * servings;
    total.fiber += serving.fiber * servings;
  }

  // "Cost per student" divides by the largest single-slot headcount among these entries —
  // for the common case (one day/location/slot), all entries share the same headcount anyway.
  const maxHeadcount = Math.max(
    0,
    ...entries.map((e) => getSlotHeadcount(headcountRows, e.location, e.slot))
  );

  return {
    ...total,
    costPerStudent: maxHeadcount > 0 ? total.cost / maxHeadcount : 0,
  };
}
