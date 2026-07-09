import Link from "next/link";
import { Item, ItemType, MixComponent } from "@/generated/prisma/client";
import { MixComponentsField } from "./MixComponentsField";

type ItemWithMix = Item & {
  mixComponents: (MixComponent & { componentItem: Item })[];
};

interface ItemFormProps {
  action: (formData: FormData) => Promise<void>;
  allItems: Item[];
  item?: ItemWithMix;
}

const ITEM_TYPE_OPTIONS: { value: ItemType; label: string }[] = [
  { value: "REGULAR", label: "Regular" },
  { value: "MIX", label: "Mix (combination of other items)" },
  { value: "ACTIVITY", label: "Activity (snack included in an activity)" },
];

export function ItemForm({ action, allItems, item }: ItemFormProps) {
  const componentChoices = allItems.filter((i) => i.id !== item?.id && i.type !== "MIX");

  return (
    <form action={action} className="space-y-8">
      <section>
        <h2 className="text-base font-semibold text-gray-900 mb-4 pb-2 border-b">Item Info</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
            <input
              name="name"
              required
              defaultValue={item?.name}
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
            <select
              name="type"
              defaultValue={item?.type ?? "REGULAR"}
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
            >
              {ITEM_TYPE_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Vendor</label>
            <input
              name="vendor"
              defaultValue={item?.vendor ?? ""}
              placeholder="e.g. ALDI"
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Purchase unit</label>
            <input
              name="quantityLabel"
              defaultValue={item?.quantityLabel ?? ""}
              placeholder="e.g. case of 24"
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Unit price ($)</label>
            <input
              name="unitPrice"
              type="number"
              step="0.01"
              defaultValue={item?.unitPrice ?? ""}
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Servings per unit</label>
            <input
              name="servingsPerUnit"
              type="number"
              step="0.01"
              defaultValue={item?.servingsPerUnit ?? ""}
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
            />
          </div>
        </div>
      </section>

      <section>
        <h2 className="text-base font-semibold text-gray-900 mb-4 pb-2 border-b">
          Nutrition (per serving)
        </h2>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {[
            { name: "calories", label: "Calories" },
            { name: "protein", label: "Protein (g)" },
            { name: "carbs", label: "Carbs (g)" },
            { name: "sugar", label: "Sugar (g)" },
            { name: "fat", label: "Fat (g)" },
            { name: "fiber", label: "Fiber (g)" },
          ].map((f) => (
            <div key={f.name}>
              <label className="block text-sm font-medium text-gray-700 mb-1">{f.label}</label>
              <input
                name={f.name}
                type="number"
                step="0.1"
                defaultValue={item?.[f.name as keyof Item] as number | undefined ?? ""}
                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
              />
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-base font-semibold text-gray-900 mb-4 pb-2 border-b">Flags</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {[
            { name: "isFruitOrVeg", label: "Fruit or vegetable" },
            { name: "isGrain", label: "Grain" },
            { name: "shelfStable", label: "Shelf-stable (no refrigeration)" },
            { name: "perishable", label: "Perishable (buy weekly)" },
          ].map((flag) => (
            <label key={flag.name} className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                name={flag.name}
                defaultChecked={item?.[flag.name as keyof Item] as boolean ?? false}
                className="accent-indigo-600"
              />
              <span className="text-sm">{flag.label}</span>
            </label>
          ))}
        </div>
      </section>

      <MixComponentsField
        choices={componentChoices}
        existing={item?.mixComponents ?? []}
      />

      <section>
        <h2 className="text-base font-semibold text-gray-900 mb-4 pb-2 border-b">Notes</h2>
        <input
          name="notes"
          defaultValue={item?.notes ?? ""}
          className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
        />
      </section>

      <div className="flex gap-3 pt-2">
        <button
          type="submit"
          className="bg-indigo-600 text-white px-5 py-2 rounded-md text-sm font-medium hover:bg-indigo-700"
        >
          {item ? "Save changes" : "Add item"}
        </button>
        <Link href="/snacks/items" className="text-sm text-gray-500 self-center hover:underline">
          Cancel
        </Link>
      </div>
    </form>
  );
}
