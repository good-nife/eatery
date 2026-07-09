import Link from "next/link";
import { prisma } from "@/lib/db";
import { createItem } from "../actions";
import { ItemForm } from "../ItemForm";

export const dynamic = "force-dynamic";

export default async function NewItemPage() {
  const allItems = await prisma.item.findMany({ orderBy: { name: "asc" } });

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <div className="mb-6">
        <Link href="/snacks/items" className="text-sm text-gray-500 hover:underline">
          ← Back to items
        </Link>
        <h1 className="text-2xl font-bold text-gray-900 mt-2">Add Item</h1>
      </div>
      <ItemForm action={createItem} allItems={allItems} />
    </div>
  );
}
