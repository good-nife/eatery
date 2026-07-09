import Link from "next/link";
import { prisma } from "@/lib/db";
import { getInventoryStatus } from "@/lib/inventory";
import { DeleteButton } from "./DeleteButton";

export const dynamic = "force-dynamic";

export default async function InventoryPage() {
  const [items, entries, status] = await Promise.all([
    prisma.item.findMany({ orderBy: { name: "asc" } }),
    prisma.inventoryEntry.findMany({
      include: { item: true, week: true },
      orderBy: { date: "desc" },
    }),
    getInventoryStatus(),
  ]);

  const statusByItem = new Map(status.map((s) => [s.itemId, s]));

  return (
    <div className="p-6 max-w-screen-xl mx-auto">
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">Inventory</h1>
          <Link
            href="/snacks/inventory/new"
            className="bg-indigo-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-indigo-700"
          >
            + Log Entry
          </Link>
        </div>
      </div>

      <h2 className="text-sm font-semibold text-gray-700 mb-2">Stock on hand</h2>
      <div className="overflow-x-auto rounded-lg border border-gray-200 shadow-sm mb-8">
        <table className="min-w-full divide-y divide-gray-200 text-sm">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left font-semibold text-gray-600">Item</th>
              <th className="px-4 py-3 text-right font-semibold text-gray-600">Ordered</th>
              <th className="px-4 py-3 text-right font-semibold text-gray-600">Used</th>
              <th className="px-4 py-3 text-right font-semibold text-gray-600">Adjusted</th>
              <th className="px-4 py-3 text-right font-semibold text-gray-600">Remaining</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 bg-white">
            {items.map((item) => {
              const s = statusByItem.get(item.id);
              return (
                <tr key={item.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-gray-900">{item.name}</td>
                  <td className="px-4 py-3 text-right text-gray-600">{s?.ordered ?? 0}</td>
                  <td className="px-4 py-3 text-right text-gray-600">{s?.used ?? 0}</td>
                  <td className="px-4 py-3 text-right text-gray-600">{s?.adjusted ?? 0}</td>
                  <td className="px-4 py-3 text-right font-medium text-gray-900">
                    {s?.remaining ?? 0}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <h2 className="text-sm font-semibold text-gray-700 mb-2">Log</h2>
      <div className="overflow-x-auto rounded-lg border border-gray-200 shadow-sm">
        <table className="min-w-full divide-y divide-gray-200 text-sm">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left font-semibold text-gray-600">Date</th>
              <th className="px-4 py-3 text-left font-semibold text-gray-600">Item</th>
              <th className="px-4 py-3 text-left font-semibold text-gray-600">Action</th>
              <th className="px-4 py-3 text-right font-semibold text-gray-600">Qty</th>
              <th className="px-4 py-3 text-left font-semibold text-gray-600">Week</th>
              <th className="px-4 py-3 text-left font-semibold text-gray-600">Notes</th>
              <th className="px-4 py-3 w-16"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 bg-white">
            {entries.length === 0 && (
              <tr>
                <td colSpan={7} className="text-center py-10 text-gray-400">
                  No entries logged yet.
                </td>
              </tr>
            )}
            {entries.map((e) => (
              <tr key={e.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 text-gray-600">{e.date.toISOString().split("T")[0]}</td>
                <td className="px-4 py-3 font-medium text-gray-900">{e.item.name}</td>
                <td className="px-4 py-3 text-gray-600">{e.action}</td>
                <td className="px-4 py-3 text-right text-gray-600">{e.quantity}</td>
                <td className="px-4 py-3 text-gray-600">{e.week?.label ?? "—"}</td>
                <td className="px-4 py-3 text-gray-500 text-xs">{e.notes ?? "—"}</td>
                <td className="px-4 py-3 text-right">
                  <DeleteButton id={e.id} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
