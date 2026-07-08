import Link from "next/link";
import { prisma } from "@/lib/db";
import { createStudent } from "../actions";
import { StudentForm } from "../StudentForm";

export const dynamic = "force-dynamic";

export default async function NewStudentPage() {
  const weeks = await prisma.campWeek.findMany({ orderBy: { weekNumber: "asc" } });

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <div className="mb-6">
        <Link href="/students" className="text-sm text-gray-500 hover:underline">
          ← Back to enrollment
        </Link>
        <h1 className="text-2xl font-bold text-gray-900 mt-2">Add Student</h1>
      </div>
      <StudentForm action={createStudent} weeks={weeks} />
    </div>
  );
}
