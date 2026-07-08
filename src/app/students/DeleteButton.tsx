"use client";

import { deleteStudent } from "./actions";

export function DeleteButton({ id, name }: { id: string; name: string }) {
  return (
    <button
      type="button"
      onClick={async () => {
        if (!confirm(`Delete ${name}? This cannot be undone.`)) return;
        await deleteStudent(id);
      }}
      className="text-red-500 hover:underline text-xs"
    >
      Delete
    </button>
  );
}
