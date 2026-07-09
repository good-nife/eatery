import Link from "next/link";
import { prisma } from "@/lib/db";
import { createInventoryEntry } from "../actions";

export const dynamic = "force-dynamic";

export default async function NewInventoryEntryPage() {
  const [items, weeks] = await Promise.all([
    prisma.item.findMany({ orderBy: { name: "asc" } }),
    prisma.campWeek.findMany({ orderBy: { weekNumber: "asc" } }),
  ]);

  return (
    <div className="p-6 max-w-xl mx-auto">
      <div className="mb-6">
        <Link href="/snacks/inventory" className="text-sm text-gray-500 hover:underline">
          ← Back to inventory
        </Link>
        <h1 className="text-2xl font-bold text-gray-900 mt-2">Log Inventory Entry</h1>
      </div>
      <form action={createInventoryEntry} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Item</label>
          <select
            name="itemId"
            required
            className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
          >
            {items.map((i) => (
              <option key={i.id} value={i.id}>{i.name}</option>
            ))}
          </select>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Action</label>
            <select
              name="action"
              defaultValue="ORDERED"
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
            >
              <option value="ORDERED">Ordered</option>
              <option value="USED">Used</option>
              <option value="ADJUSTED">Adjusted (correction)</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Quantity</label>
            <input
              name="quantity"
              type="number"
              step="0.01"
              required
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
            />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Week (optional)</label>
            <select
              name="weekId"
              defaultValue=""
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
            >
              <option value="">—</option>
              {weeks.map((w) => (
                <option key={w.id} value={w.id}>{w.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
            <input
              name="date"
              type="date"
              defaultValue={new Date().toISOString().split("T")[0]}
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
            />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
          <input
            name="notes"
            className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
          />
        </div>
        <div className="flex gap-3 pt-2">
          <button
            type="submit"
            className="bg-indigo-600 text-white px-5 py-2 rounded-md text-sm font-medium hover:bg-indigo-700"
          >
            Log entry
          </button>
          <Link href="/snacks/inventory" className="text-sm text-gray-500 self-center hover:underline">
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}
