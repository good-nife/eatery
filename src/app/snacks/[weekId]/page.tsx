import Link from "next/link";
import { notFound } from "next/navigation";
import { Location, Slot } from "@/generated/prisma/client";
import { ensureScheduleDays, addScheduleEntry, updateShoppingNotes } from "./actions";
import { getWeekScheduleData, getScheduleWarnings } from "@/lib/schedule";
import { getSlotHeadcount } from "@/lib/headcounts";
import { computeRollup } from "@/lib/costNutrition";
import { DeleteEntryButton } from "./DeleteEntryButton";

export const dynamic = "force-dynamic";

const LOCATIONS: Location[] = ["ST_FELIX", "PS_261"];
const SLOTS: Slot[] = ["BREAKFAST", "AFTERNOON_SNACK", "AFTERCARE_SNACK"];
const SLOT_LABELS: Record<Slot, string> = {
  BREAKFAST: "Breakfast",
  AFTERNOON_SNACK: "Afternoon",
  AFTERCARE_SNACK: "Aftercare",
};
const LOCATION_LABELS: Record<Location, string> = { ST_FELIX: "St. Felix", PS_261: "PS 261" };
const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-white border border-gray-200 rounded-lg p-4">
      <div className="text-xs text-gray-500">{label}</div>
      <div className="text-lg font-semibold text-gray-900">{value}</div>
    </div>
  );
}

export default async function WeekSchedulePage({
  params,
}: {
  params: Promise<{ weekId: string }>;
}) {
  const { weekId } = await params;
  await ensureScheduleDays(weekId);

  const { week, days, allItems, headcountRows, itemsById } = await getWeekScheduleData(weekId);
  if (!week) notFound();

  const allEntries = days.flatMap((d) => d.entries);
  const weekRollup = computeRollup(allEntries, headcountRows, itemsById);

  return (
    <div className="p-6 max-w-screen-xl mx-auto">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <Link href="/snacks" className="text-sm text-gray-500 hover:underline">
            ← Back to season overview
          </Link>
          <h1 className="text-2xl font-bold text-gray-900 mt-2">Week of {week.label}</h1>
        </div>
        <Link
          href={`/snacks/${weekId}/print`}
          className="bg-gray-100 text-gray-700 px-4 py-2 rounded-md text-sm hover:bg-gray-200"
        >
          Print / W-O view
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-6 sm:grid-cols-4">
        <StatCard label="Total cost" value={`$${weekRollup.cost.toFixed(2)}`} />
        <StatCard label="Cost / serving slot" value={`$${weekRollup.costPerStudent.toFixed(2)}`} />
        <StatCard label="Calories" value={weekRollup.calories.toFixed(0)} />
        <StatCard label="Protein (g)" value={weekRollup.protein.toFixed(0)} />
      </div>

      <div className="space-y-6">
        {days.map((day) => {
          const warnings = getScheduleWarnings(day);
          return (
            <div key={day.id} className="border border-gray-200 rounded-lg overflow-hidden">
              <div className="bg-gray-50 px-4 py-2 flex items-center justify-between flex-wrap gap-2">
                <span className="font-semibold text-sm text-gray-900">
                  {DAY_NAMES[day.date.getUTCDay()]} {day.date.toISOString().split("T")[0]}
                </span>
                {warnings.length > 0 && (
                  <span className="text-xs text-amber-700">{warnings.join(" · ")}</span>
                )}
              </div>
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100">
                    <th className="px-4 py-2 text-left text-xs font-semibold text-gray-500 w-40">
                      Location
                    </th>
                    {SLOTS.map((slot) => (
                      <th
                        key={slot}
                        className="px-4 py-2 text-left text-xs font-semibold text-gray-500"
                      >
                        {SLOT_LABELS[slot]}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {LOCATIONS.map((location) => (
                    <tr key={location} className="border-b border-gray-50 last:border-0">
                      <td className="px-4 py-3 font-medium text-gray-700 align-top">
                        {LOCATION_LABELS[location]}
                        <div className="text-xs text-gray-400 font-normal mt-1">
                          {SLOTS.map(
                            (slot) =>
                              `${SLOT_LABELS[slot]}: ${getSlotHeadcount(headcountRows, location, slot)}`
                          ).join(" · ")}
                        </div>
                      </td>
                      {SLOTS.map((slot) => {
                        const cellEntries = day.entries.filter(
                          (e) => e.location === location && e.slot === slot
                        );
                        return (
                          <td key={slot} className="px-4 py-3 align-top min-w-48">
                            <ul className="space-y-1 mb-2">
                              {cellEntries.map((e) => (
                                <li
                                  key={e.id}
                                  className="flex items-center gap-1.5 text-xs text-gray-700"
                                >
                                  <span>
                                    {e.item.name} ×{e.quantityPerStudent}
                                  </span>
                                  <DeleteEntryButton weekId={weekId} id={e.id} />
                                </li>
                              ))}
                            </ul>
                            <form
                              action={addScheduleEntry.bind(null, weekId, day.id, location, slot)}
                              className="flex gap-1"
                            >
                              <select
                                name="itemId"
                                defaultValue=""
                                required
                                className="border border-gray-300 rounded text-xs px-1 py-1 flex-1"
                              >
                                <option value="" disabled>
                                  + item
                                </option>
                                {allItems.map((item) => (
                                  <option key={item.id} value={item.id}>
                                    {item.name}
                                  </option>
                                ))}
                              </select>
                              <input
                                name="quantityPerStudent"
                                type="number"
                                step="0.1"
                                defaultValue={1}
                                className="w-12 border border-gray-300 rounded text-xs px-1 py-1"
                              />
                              <button type="submit" className="text-indigo-600 text-xs hover:underline">
                                Add
                              </button>
                            </form>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        })}
      </div>

      <div className="mt-8">
        <h2 className="text-base font-semibold text-gray-900 mb-2">Shopping / Logistics Notes</h2>
        <form action={updateShoppingNotes.bind(null, weekId)} className="flex gap-3">
          <textarea
            name="shoppingNotes"
            defaultValue={week.shoppingNotes ?? ""}
            rows={3}
            placeholder="Who's shopping, pickup/delivery details..."
            className="flex-1 border border-gray-300 rounded-md px-3 py-2 text-sm"
          />
          <button
            type="submit"
            className="bg-indigo-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-indigo-700 self-start"
          >
            Save
          </button>
        </form>
      </div>
    </div>
  );
}
