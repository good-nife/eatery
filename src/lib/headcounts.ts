import { prisma } from "@/lib/db";
import { CampGroup, Location, Slot } from "@/generated/prisma/client";

export interface HeadcountRow {
  weekId: string;
  location: Location;
  campGroup: CampGroup;
  total: number;
  aftercareCount: number;
}

export async function getHeadcounts(filter?: {
  weekId?: string;
  location?: Location;
}): Promise<HeadcountRow[]> {
  const enrollments = await prisma.weekEnrollment.findMany({
    where: {
      weekId: filter?.weekId,
      student: filter?.location ? { location: filter.location } : undefined,
    },
    include: { student: true },
  });

  const rows = new Map<string, HeadcountRow>();
  for (const e of enrollments) {
    const key = `${e.weekId}:${e.student.location}:${e.student.campGroup}`;
    const row = rows.get(key) ?? {
      weekId: e.weekId,
      location: e.student.location,
      campGroup: e.student.campGroup,
      total: 0,
      aftercareCount: 0,
    };
    row.total += 1;
    if (e.student.aftercare) row.aftercareCount += 1;
    rows.set(key, row);
  }

  return Array.from(rows.values());
}

export function getSlotHeadcount(
  rows: HeadcountRow[],
  location: Location,
  slot: Slot
): number {
  const matching = rows.filter((r) => r.location === location);
  if (slot === "AFTERCARE_SNACK") {
    return matching.reduce((sum, r) => sum + r.aftercareCount, 0);
  }
  return matching.reduce((sum, r) => sum + r.total, 0);
}
