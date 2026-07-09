"use client";

import { useState } from "react";
import { Item, MixComponent } from "@/generated/prisma/client";

interface MixComponentsFieldProps {
  choices: Item[];
  existing: (MixComponent & { componentItem: Item })[];
}

export function MixComponentsField({ choices, existing }: MixComponentsFieldProps) {
  const [rows, setRows] = useState(
    existing.length > 0
      ? existing.map((c) => ({ componentItemId: c.componentItemId, quantity: c.quantity }))
      : [{ componentItemId: choices[0]?.id ?? "", quantity: 1 }]
  );

  return (
    <section>
      <h2 className="text-base font-semibold text-gray-900 mb-1 pb-2 border-b">
        Mix Components
      </h2>
      <p className="text-xs text-gray-400 mb-4">Only used when Type is set to Mix.</p>
      <div className="space-y-2">
        {rows.map((row, i) => (
          <div key={i} className="flex gap-2 items-center">
            <select
              name="componentItemId"
              value={row.componentItemId}
              onChange={(e) => {
                const next = [...rows];
                next[i] = { ...next[i], componentItemId: e.target.value };
                setRows(next);
              }}
              className="flex-1 border border-gray-300 rounded-md px-3 py-2 text-sm"
            >
              {choices.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
            <input
              name="componentQuantity"
              type="number"
              step="0.01"
              value={row.quantity}
              onChange={(e) => {
                const next = [...rows];
                next[i] = { ...next[i], quantity: parseFloat(e.target.value) || 0 };
                setRows(next);
              }}
              className="w-28 border border-gray-300 rounded-md px-3 py-2 text-sm"
            />
            <button
              type="button"
              onClick={() => setRows(rows.filter((_, j) => j !== i))}
              className="text-red-500 hover:underline text-xs"
            >
              Remove
            </button>
          </div>
        ))}
      </div>
      <button
        type="button"
        onClick={() => setRows([...rows, { componentItemId: choices[0]?.id ?? "", quantity: 1 }])}
        className="mt-3 text-sm text-indigo-600 hover:underline"
      >
        + Add component
      </button>
    </section>
  );
}
