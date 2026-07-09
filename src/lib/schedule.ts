import { prisma } from "@/lib/db";
import { Location, ScheduleDay, ScheduleEntry } from "@/generated/prisma/client";
import { getHeadcounts } from "@/lib/headcounts";
import { ItemWithMix } from "@/lib/costNutrition";

export type ScheduleEntryWithItem = ScheduleEntry & { item: ItemWithMix };
export type ScheduleDayWithEntries = ScheduleDay & { entries: ScheduleEntryWithItem[] };

export async function getWeekScheduleData(weekId: string) {
  const [week, days, allItems, headcountRows] = await Promise.all([
    prisma.campWeek.findUnique({ where: { id: weekId } }),
    prisma.scheduleDay.findMany({
      where: { weekId },
      include: {
        entries: {
          include: { item: { include: { mixComponents: { include: { componentItem: true } } } } },
        },
      },
      orderBy: { date: "asc" },
    }) as Promise<ScheduleDayWithEntries[]>,
    prisma.item.findMany({
      include: { mixComponents: { include: { componentItem: true } } },
    }) as Promise<ItemWithMix[]>,
    getHeadcounts({ weekId }),
  ]);

  const itemsById = new Map(allItems.map((i) => [i.id, i]));

  return { week, days, allItems, headcountRows, itemsById };
}

const GRAIN_WARNING = "No grain item at breakfast";
const FRUIT_VEG_WARNING = "No fruit/veg by afternoon snack";
const SHELF_STABLE_WARNING = "PS 261 item on this day isn't marked shelf-stable (field trip day)";

export function getScheduleWarnings(day: ScheduleDayWithEntries): string[] {
  const warnings: string[] = [];
  const dayOfWeek = day.date.getUTCDay(); // 0=Sun ... 3=Wed, 5=Fri

  for (const location of ["ST_FELIX", "PS_261"] as Location[]) {
    const locEntries = day.entries.filter((e) => e.location === location);
    const breakfast = locEntries.filter((e) => e.slot === "BREAKFAST");
    const throughAfternoon = locEntries.filter(
      (e) => e.slot === "BREAKFAST" || e.slot === "AFTERNOON_SNACK"
    );

    if (breakfast.length > 0 && !breakfast.some((e) => e.item.isGrain)) {
      warnings.push(`${location}: ${GRAIN_WARNING}`);
    }
    if (throughAfternoon.length > 0 && !throughAfternoon.some((e) => e.item.isFruitOrVeg)) {
      warnings.push(`${location}: ${FRUIT_VEG_WARNING}`);
    }
    if (location === "PS_261" && (dayOfWeek === 3 || dayOfWeek === 5)) {
      const notShelfStable = locEntries.filter((e) => !e.item.shelfStable && e.item.type !== "ACTIVITY");
      if (notShelfStable.length > 0) {
        warnings.push(`${location}: ${SHELF_STABLE_WARNING}`);
      }
    }
  }

  return warnings;
}
