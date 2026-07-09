import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { updateItem } from "../actions";
import { ItemForm } from "../ItemForm";

export default async function EditItemPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const [item, allItems] = await Promise.all([
    prisma.item.findUnique({
      where: { id },
      include: { mixComponents: { include: { componentItem: true } } },
    }),
    prisma.item.findMany({ orderBy: { name: "asc" } }),
  ]);

  if (!item) notFound();

  const action = updateItem.bind(null, id);

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <div className="mb-6">
        <Link href="/snacks/items" className="text-sm text-gray-500 hover:underline">
          ← Back to items
        </Link>
        <h1 className="text-2xl font-bold text-gray-900 mt-2">Edit — {item.name}</h1>
      </div>
      <ItemForm action={action} allItems={allItems} item={item} />
    </div>
  );
}
