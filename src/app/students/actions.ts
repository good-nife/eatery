"use server";

import { prisma } from "@/lib/db";
import { CampGroup, GuardianRole, Location } from "@/generated/prisma/client";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

function parseCampGroup(value: string): CampGroup {
  const map: Record<string, CampGroup> = {
    CLUBHOUSE: CampGroup.CLUBHOUSE,
    JR_BACKPACKERS: CampGroup.JR_BACKPACKERS,
    BACKPACKERS: CampGroup.BACKPACKERS,
    TRAILBLAZERS: CampGroup.TRAILBLAZERS,
  };
  return map[value] ?? CampGroup.CLUBHOUSE;
}

function parseLocation(value: string): Location {
  return value === "PS_261" ? Location.PS_261 : Location.ST_FELIX;
}

export async function createStudent(formData: FormData) {
  const campNumber = parseInt(formData.get("campNumber") as string);
  const name = (formData.get("name") as string).trim();
  const birthday = formData.get("birthday") as string;
  const grade = (formData.get("grade") as string)?.trim() || null;
  const campGroup = parseCampGroup(formData.get("campGroup") as string);
  const location = parseLocation(formData.get("location") as string);
  const allergies = (formData.get("allergies") as string)?.trim() || null;
  const medicalForm = formData.get("medicalForm") === "on";
  const photoPermission = formData.get("photoPermission") === "on";
  const fieldTrip = formData.get("fieldTrip") === "on";
  const aftercare = formData.get("aftercare") === "on";
  const notes = (formData.get("notes") as string)?.trim() || null;
  const weekIds = formData.getAll("weekId") as string[];

  const g1Name = (formData.get("g1Name") as string)?.trim();
  const g1Email = (formData.get("g1Email") as string)?.trim() || null;
  const g1Phone = (formData.get("g1Phone") as string)?.trim() || null;
  const g2Name = (formData.get("g2Name") as string)?.trim();
  const g2Email = (formData.get("g2Email") as string)?.trim() || null;
  const g2Phone = (formData.get("g2Phone") as string)?.trim() || null;

  const guardians: {
    name: string;
    email: string | null;
    phone: string | null;
    role: GuardianRole;
  }[] = [];
  if (g1Name) {
    guardians.push({ name: g1Name, email: g1Email, phone: g1Phone, role: GuardianRole.GUARDIAN_1 });
  }
  if (g2Name) {
    guardians.push({ name: g2Name, email: g2Email, phone: g2Phone, role: GuardianRole.GUARDIAN_2 });
  }

  await prisma.student.create({
    data: {
      campNumber,
      name,
      birthday: birthday ? new Date(birthday) : null,
      grade,
      campGroup,
      location,
      allergies,
      medicalForm,
      photoPermission,
      fieldTrip,
      aftercare,
      notes,
      guardians: { create: guardians },
      enrollments: { create: weekIds.map((weekId) => ({ weekId })) },
    },
  });

  revalidatePath("/students");
  redirect("/students");
}

export async function updateStudent(id: string, formData: FormData) {
  const campNumber = parseInt(formData.get("campNumber") as string);
  const name = (formData.get("name") as string).trim();
  const birthday = formData.get("birthday") as string;
  const grade = (formData.get("grade") as string)?.trim() || null;
  const campGroup = parseCampGroup(formData.get("campGroup") as string);
  const location = parseLocation(formData.get("location") as string);
  const allergies = (formData.get("allergies") as string)?.trim() || null;
  const medicalForm = formData.get("medicalForm") === "on";
  const photoPermission = formData.get("photoPermission") === "on";
  const fieldTrip = formData.get("fieldTrip") === "on";
  const aftercare = formData.get("aftercare") === "on";
  const notes = (formData.get("notes") as string)?.trim() || null;
  const weekIds = formData.getAll("weekId") as string[];

  const g1Name = (formData.get("g1Name") as string)?.trim();
  const g1Email = (formData.get("g1Email") as string)?.trim() || null;
  const g1Phone = (formData.get("g1Phone") as string)?.trim() || null;
  const g2Name = (formData.get("g2Name") as string)?.trim();
  const g2Email = (formData.get("g2Email") as string)?.trim() || null;
  const g2Phone = (formData.get("g2Phone") as string)?.trim() || null;

  const guardians: {
    name: string;
    email: string | null;
    phone: string | null;
    role: GuardianRole;
  }[] = [];
  if (g1Name) {
    guardians.push({ name: g1Name, email: g1Email, phone: g1Phone, role: GuardianRole.GUARDIAN_1 });
  }
  if (g2Name) {
    guardians.push({ name: g2Name, email: g2Email, phone: g2Phone, role: GuardianRole.GUARDIAN_2 });
  }

  await prisma.$transaction([
    prisma.guardian.deleteMany({ where: { studentId: id } }),
    prisma.weekEnrollment.deleteMany({ where: { studentId: id } }),
    prisma.student.update({
      where: { id },
      data: {
        campNumber,
        name,
        birthday: birthday ? new Date(birthday) : null,
        grade,
        campGroup,
        location,
        allergies,
        medicalForm,
        photoPermission,
        fieldTrip,
        aftercare,
        notes,
        guardians: { create: guardians },
        enrollments: { create: weekIds.map((weekId) => ({ weekId })) },
      },
    }),
  ]);

  revalidatePath("/students");
  redirect("/students");
}

export async function deleteStudent(id: string) {
  await prisma.student.delete({ where: { id } });
  revalidatePath("/students");
}
