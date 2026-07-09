"use client";

import { removeScheduleEntry } from "./actions";

export function DeleteEntryButton({ weekId, id }: { weekId: string; id: string }) {
  return (
    <button
      type="button"
      onClick={async () => {
        await removeScheduleEntry(weekId, id);
      }}
      className="text-red-400 hover:text-red-600 text-xs leading-none"
      aria-label="Remove"
    >
      ×
    </button>
  );
}
