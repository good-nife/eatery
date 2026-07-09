"use client";

import { deleteInventoryEntry } from "./actions";

export function DeleteButton({ id }: { id: string }) {
  return (
    <button
      type="button"
      onClick={async () => {
        if (!confirm("Delete this inventory entry? This cannot be undone.")) return;
        await deleteInventoryEntry(id);
      }}
      className="text-red-500 hover:underline text-xs"
    >
      Delete
    </button>
  );
}
