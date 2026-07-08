import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { updateStudent } from "../actions";
import { StudentForm } from "../StudentForm";

export default async function EditStudentPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const [student, weeks] = await Promise.all([
    prisma.student.findUnique({
      where: { id },
      include: {
        guardians: true,
        enrollments: { include: { week: true } },
      },
    }),
    prisma.campWeek.findMany({ orderBy: { weekNumber: "asc" } }),
  ]);

  if (!student) notFound();

  const action = updateStudent.bind(null, id);

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <div className="mb-6">
        <Link href="/students" className="text-sm text-gray-500 hover:underline">
          ← Back to enrollment
        </Link>
        <h1 className="text-2xl font-bold text-gray-900 mt-2">
          Edit — {student.name}
        </h1>
      </div>
      <StudentForm action={action} weeks={weeks} student={student} />
    </div>
  );
}
