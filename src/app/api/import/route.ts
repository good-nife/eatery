import { NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { CampGroup, GuardianRole, Location } from "@/generated/prisma/client";

const CAMP_GROUP_MAP: Record<string, CampGroup> = {
  CLUBHOUSE: CampGroup.CLUBHOUSE,
  "JR. BACKPACKERS": CampGroup.JR_BACKPACKERS,
  BACKPACKERS: CampGroup.BACKPACKERS,
  TRAILBLAZERS: CampGroup.TRAILBLAZERS,
};

function parseBool(v: string): boolean {
  return v.trim().toUpperCase() === "TRUE";
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const rows: string[][] = body.rows;

  const weeks = await prisma.campWeek.findMany({ orderBy: { weekNumber: "asc" } });
  if (weeks.length !== 9) {
    return Response.json({ error: "Run db:seed first to create camp weeks." }, { status: 400 });
  }

  let created = 0;
  let skipped = 0;

  for (const row of rows) {
    // CSV column layout (0-indexed):
    // 0-8: week checkboxes (TRUE/FALSE), 9: AC, 10: #, 11: Camp Group,
    // 12: Birthday, 13: Grade, 14: Age, 15: Child Name, 16: Allergies, 17: Medical Form,
    // 18: Guardian 1 Name, 19: Guardian 1 Email, 20: Guardian 1 Contact,
    // 21: Guardian 2 Name, 22: Guardian 2 Email, 23: Guardian 2 Contact,
    // 24: Other adults, 25: Auth Adults Contact, 26: Family Profile, 27: Picture,
    // 28: Field trip

    if (!row[10] || !row[15] || row[10] === "#") continue;

    const campNumber = parseInt(row[10]);
    if (isNaN(campNumber)) continue;

    const existing = await prisma.student.findUnique({ where: { campNumber } });
    if (existing) { skipped++; continue; }

    const name = row[15]?.trim();
    const campGroupRaw = row[11]?.trim().toUpperCase();
    const campGroup = CAMP_GROUP_MAP[campGroupRaw] ?? CampGroup.CLUBHOUSE;
    const location = Location.ST_FELIX; // default; color info isn't in CSV
    const birthday = row[12] ? new Date(row[12]) : null;
    const grade = row[13]?.trim() || null;
    const allergies = (row[16]?.trim() && row[16].trim() !== "N/A") ? row[16].trim() : null;
    const medicalForm = parseBool(row[17] ?? "");
    const aftercare = parseBool(row[9] ?? "");
    const fieldTrip = parseBool(row[28] ?? "");
    const photoPermission = parseBool(row[27] ?? "");

    const enrolledWeekIds: string[] = [];
    for (let i = 0; i < 9; i++) {
      if (parseBool(row[i] ?? "")) enrolledWeekIds.push(weeks[i].id);
    }

    const guardians: { name: string; email: string | null; phone: string | null; role: GuardianRole }[] = [];
    const g1Name = row[18]?.trim();
    if (g1Name) {
      guardians.push({
        name: g1Name,
        email: row[19]?.trim() || null,
        phone: row[20]?.trim() || null,
        role: GuardianRole.GUARDIAN_1,
      });
    }
    const g2Name = row[21]?.trim();
    if (g2Name) {
      guardians.push({
        name: g2Name,
        email: row[22]?.trim() || null,
        phone: row[23]?.trim() || null,
        role: GuardianRole.GUARDIAN_2,
      });
    }

    await prisma.student.create({
      data: {
        campNumber,
        name,
        birthday: birthday && !isNaN(birthday.getTime()) ? birthday : null,
        grade,
        campGroup,
        location,
        allergies,
        medicalForm,
        aftercare,
        fieldTrip,
        photoPermission,
        guardians: { create: guardians },
        enrollments: { create: enrolledWeekIds.map((weekId) => ({ weekId })) },
      },
    });
    created++;
  }

  return Response.json({ created, skipped });
}
