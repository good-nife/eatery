import Link from "next/link";
import { prisma } from "@/lib/db";
import { Location } from "@/generated/prisma/client";
import { getHeadcounts, getSlotHeadcount } from "@/lib/headcounts";
import { computeRollup, ItemWithMix, ScheduleEntryForRollup } from "@/lib/costNutrition";

export const dynamic = "force-dynamic";

const LOCATIONS: Location[] = ["ST_FELIX", "PS_261"];
const LOCATION_LABELS: Record<Location, string> = { ST_FELIX: "St. Felix", PS_261: "PS 261" };

export default async function SnacksOverviewPage() {
  const [weeks, headcountRows, scheduleDays, allItems] = await Promise.all([
    prisma.campWeek.findMany({ orderBy: { weekNumber: "asc" } }),
    getHeadcounts(),
    prisma.scheduleDay.findMany({
      include: {
        entries: {
          include: { item: { include: { mixComponents: { include: { componentItem: true } } } } },
        },
      },
    }),
    prisma.item.findMany({
      include: { mixComponents: { include: { componentItem: true } } },
    }) as Promise<ItemWithMix[]>,
  ]);

  const itemsById = new Map(allItems.map((i) => [i.id, i]));
  const entriesByWeek = new Map<string, ScheduleEntryForRollup[]>();
  for (const day of scheduleDays) {
    const arr = entriesByWeek.get(day.weekId) ?? [];
    arr.push(...day.entries);
    entriesByWeek.set(day.weekId, arr);
  }

  return (
    <div className="p-6 max-w-screen-xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Snacks</h1>
          <p className="text-sm text-gray-500 mt-1">Weekly menu planning, cost, and inventory</p>
        </div>
        <div className="flex gap-3">
          <Link
            href="/snacks/items"
            className="bg-gray-100 text-gray-700 px-4 py-2 rounded-md text-sm hover:bg-gray-200"
          >
            Items
          </Link>
          <Link
            href="/snacks/inventory"
            className="bg-gray-100 text-gray-700 px-4 py-2 rounded-md text-sm hover:bg-gray-200"
          >
            Inventory
          </Link>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border border-gray-200 shadow-sm">
        <table className="min-w-full divide-y divide-gray-200 text-sm">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left font-semibold text-gray-600">Week</th>
              {LOCATIONS.map((loc) => (
                <th key={loc} className="px-4 py-3 text-left font-semibold text-gray-600">
                  {LOCATION_LABELS[loc]}
                </th>
              ))}
              <th className="px-4 py-3 text-right font-semibold text-gray-600">Est. cost</th>
              <th className="px-4 py-3 w-20"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 bg-white">
            {weeks.map((week) => {
              const rows = headcountRows.filter((r) => r.weekId === week.id);
              const entries = entriesByWeek.get(week.id) ?? [];
              const rollup = computeRollup(entries, rows, itemsById);
              return (
                <tr key={week.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-gray-900">
                    <Link href={`/snacks/${week.id}`} className="hover:underline">
                      {week.label}
                    </Link>
                  </td>
                  {LOCATIONS.map((loc) => (
                    <td key={loc} className="px-4 py-3 text-gray-600 text-xs">
                      Breakfast/Afternoon: {getSlotHeadcount(rows, loc, "BREAKFAST")} · Aftercare:{" "}
                      {getSlotHeadcount(rows, loc, "AFTERCARE_SNACK")}
                    </td>
                  ))}
                  <td className="px-4 py-3 text-right text-gray-600">${rollup.cost.toFixed(2)}</td>
                  <td className="px-4 py-3 text-right">
                    <Link href={`/snacks/${week.id}`} className="text-indigo-600 hover:underline text-xs">
                      Plan →
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
