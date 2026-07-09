import Link from "next/link";
import { notFound } from "next/navigation";
import { Location, Slot } from "@/generated/prisma/client";
import { getWeekScheduleData } from "@/lib/schedule";
import { getSlotHeadcount } from "@/lib/headcounts";
import { computeRollup } from "@/lib/costNutrition";
import { PrintButton } from "./PrintButton";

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

export default async function WeekPrintPage({
  params,
}: {
  params: Promise<{ weekId: string }>;
}) {
  const { weekId } = await params;
  const { week, days, headcountRows, itemsById } = await getWeekScheduleData(weekId);
  if (!week) notFound();

  const allEntries = days.flatMap((d) => d.entries);
  const weekRollup = computeRollup(allEntries, headcountRows, itemsById);

  return (
    <div className="p-6 max-w-screen-xl mx-auto">
      <div className="mb-6 flex items-center justify-between print:hidden">
        <Link href={`/snacks/${weekId}`} className="text-sm text-gray-500 hover:underline">
          ← Back to schedule builder
        </Link>
        <PrintButton />
      </div>

      <h1 className="text-2xl font-bold text-gray-900 mb-1">Week of {week.label}</h1>
      <p className="text-sm text-gray-500 mb-6">Snack &amp; menu plan — site supervisor view</p>

      {days.map((day) => (
        <div key={day.id} className="mb-6 break-inside-avoid">
          <h2 className="text-base font-semibold text-gray-900 mb-2 border-b pb-1">
            {DAY_NAMES[day.date.getUTCDay()]} {day.date.toISOString().split("T")[0]}
          </h2>
          <table className="min-w-full text-sm mb-1">
            <thead>
              <tr>
                <th className="px-3 py-1.5 text-left text-xs font-semibold text-gray-500 w-32">
                  Location
                </th>
                {SLOTS.map((slot) => (
                  <th key={slot} className="px-3 py-1.5 text-left text-xs font-semibold text-gray-500">
                    {SLOT_LABELS[slot]}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {LOCATIONS.map((location) => (
                <tr key={location} className="border-t border-gray-100">
                  <td className="px-3 py-2 font-medium text-gray-700 align-top">
                    {LOCATION_LABELS[location]}
                    <div className="text-xs text-gray-400 font-normal mt-1">
                      {SLOTS.map(
                        (slot) => `${SLOT_LABELS[slot]}: ${getSlotHeadcount(headcountRows, location, slot)}`
                      ).join(" · ")}
                    </div>
                  </td>
                  {SLOTS.map((slot) => {
                    const cellEntries = day.entries.filter(
                      (e) => e.location === location && e.slot === slot
                    );
                    return (
                      <td key={slot} className="px-3 py-2 align-top text-gray-700">
                        {cellEntries.length === 0
                          ? "—"
                          : cellEntries
                              .map((e) => `${e.item.name}${e.item.isFruitOrVeg ? " 🍎" : ""}`)
                              .join(", ")}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}

      <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4 break-inside-avoid">
        <div className="border border-gray-200 rounded-lg p-4">
          <div className="text-xs text-gray-500">Total cost</div>
          <div className="text-lg font-semibold text-gray-900">${weekRollup.cost.toFixed(2)}</div>
        </div>
        <div className="border border-gray-200 rounded-lg p-4">
          <div className="text-xs text-gray-500">Calories</div>
          <div className="text-lg font-semibold text-gray-900">{weekRollup.calories.toFixed(0)}</div>
        </div>
        <div className="border border-gray-200 rounded-lg p-4">
          <div className="text-xs text-gray-500">Protein (g)</div>
          <div className="text-lg font-semibold text-gray-900">{weekRollup.protein.toFixed(0)}</div>
        </div>
        <div className="border border-gray-200 rounded-lg p-4">
          <div className="text-xs text-gray-500">Fiber (g)</div>
          <div className="text-lg font-semibold text-gray-900">{weekRollup.fiber.toFixed(0)}</div>
        </div>
      </div>

      {week.shoppingNotes && (
        <div className="mt-8 break-inside-avoid">
          <h2 className="text-base font-semibold text-gray-900 mb-2 border-b pb-1">
            Shopping / Logistics
          </h2>
          <p className="text-sm text-gray-700 whitespace-pre-wrap">{week.shoppingNotes}</p>
        </div>
      )}
    </div>
  );
}
