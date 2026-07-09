import Link from "next/link";
import { prisma } from "@/lib/db";
import { ItemType } from "@/generated/prisma/client";
import { DeleteButton } from "./DeleteButton";

const ITEM_TYPE_LABELS: Record<ItemType, string> = {
  REGULAR: "Regular",
  MIX: "Mix",
  ACTIVITY: "Activity",
};

function costPerServing(unitPrice: number | null, servingsPerUnit: number | null): string {
  if (!unitPrice || !servingsPerUnit) return "—";
  return `$${(unitPrice / servingsPerUnit).toFixed(2)}`;
}

export default async function ItemsPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string; q?: string }>;
}) {
  const { type, q } = await searchParams;

  const items = await prisma.item.findMany({
    where: {
      ...(type ? { type: type as ItemType } : {}),
      ...(q ? { name: { contains: q, mode: "insensitive" } } : {}),
    },
    orderBy: { name: "asc" },
  });

  return (
    <div className="p-6 max-w-screen-xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Snack Items</h1>
          <p className="text-sm text-gray-500 mt-1">{items.length} items in catalog</p>
        </div>
        <Link
          href="/snacks/items/new"
          className="bg-indigo-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-indigo-700"
        >
          + Add Item
        </Link>
      </div>

      <form className="flex gap-3 mb-6 flex-wrap">
        <input
          name="q"
          defaultValue={q}
          placeholder="Search by name…"
          className="border border-gray-300 rounded-md px-3 py-1.5 text-sm w-52"
        />
        <select
          name="type"
          defaultValue={type ?? ""}
          className="border border-gray-300 rounded-md px-3 py-1.5 text-sm"
        >
          <option value="">All types</option>
          {Object.entries(ITEM_TYPE_LABELS).map(([k, v]) => (
            <option key={k} value={k}>{v}</option>
          ))}
        </select>
        <button
          type="submit"
          className="bg-gray-100 text-gray-700 px-3 py-1.5 rounded-md text-sm hover:bg-gray-200"
        >
          Filter
        </button>
        {(type || q) && (
          <Link href="/snacks/items" className="text-sm text-gray-500 underline self-center">
            Clear
          </Link>
        )}
      </form>

      <div className="overflow-x-auto rounded-lg border border-gray-200 shadow-sm">
        <table className="min-w-full divide-y divide-gray-200 text-sm">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left font-semibold text-gray-600">Name</th>
              <th className="px-4 py-3 text-left font-semibold text-gray-600">Type</th>
              <th className="px-4 py-3 text-left font-semibold text-gray-600">Vendor</th>
              <th className="px-4 py-3 text-left font-semibold text-gray-600">Cost/serving</th>
              <th className="px-4 py-3 text-left font-semibold text-gray-600">Flags</th>
              <th className="px-4 py-3 w-24"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 bg-white">
            {items.length === 0 && (
              <tr>
                <td colSpan={6} className="text-center py-10 text-gray-400">
                  No items found.
                </td>
              </tr>
            )}
            {items.map((item) => (
              <tr key={item.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 font-medium text-gray-900">{item.name}</td>
                <td className="px-4 py-3 text-gray-600">{ITEM_TYPE_LABELS[item.type]}</td>
                <td className="px-4 py-3 text-gray-600">{item.vendor ?? "—"}</td>
                <td className="px-4 py-3 text-gray-600">
                  {costPerServing(item.unitPrice, item.servingsPerUnit)}
                </td>
                <td className="px-4 py-3 text-xs text-gray-500">
                  {[
                    item.isFruitOrVeg && "Fruit/veg",
                    item.isGrain && "Grain",
                    item.shelfStable && "Shelf-stable",
                    item.perishable && "Perishable",
                  ].filter(Boolean).join(", ") || "—"}
                </td>
                <td className="px-4 py-3 text-right whitespace-nowrap">
                  <Link
                    href={`/snacks/items/${item.id}`}
                    className="text-indigo-600 hover:underline text-xs mr-3"
                  >
                    Edit
                  </Link>
                  <DeleteButton id={item.id} name={item.name} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
