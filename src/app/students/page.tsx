import Link from "next/link";
import { prisma } from "@/lib/db";
import { CampGroup, Location } from "@/generated/prisma/client";
import { DeleteButton } from "./DeleteButton";

const CAMP_GROUP_LABELS: Record<CampGroup, string> = {
  CLUBHOUSE: "Clubhouse",
  JR_BACKPACKERS: "Jr. Backpackers",
  BACKPACKERS: "Backpackers",
  TRAILBLAZERS: "Trailblazers",
};

const LOCATION_LABELS: Record<Location, string> = {
  ST_FELIX: "St. Felix",
  PS_261: "PS 261",
};

const LOCATION_COLORS: Record<Location, string> = {
  ST_FELIX: "bg-blue-100 text-blue-800",
  PS_261: "bg-purple-100 text-purple-800",
};

export default async function StudentsPage({
  searchParams,
}: {
  searchParams: Promise<{ location?: string; group?: string; q?: string }>;
}) {
  const { location, group, q } = await searchParams;

  const [students, weeks] = await Promise.all([
    prisma.student.findMany({
      where: {
        ...(location ? { location: location as Location } : {}),
        ...(group ? { campGroup: group as CampGroup } : {}),
        ...(q ? { name: { contains: q, mode: "insensitive" } } : {}),
      },
      include: {
        guardians: true,
        enrollments: { include: { week: true } },
      },
      orderBy: [{ campGroup: "asc" }, { campNumber: "asc" }],
    }),
    prisma.campWeek.findMany({ orderBy: { weekNumber: "asc" } }),
  ]);

  const counts = {
    total: students.length,
    stFelix: students.filter((s) => s.location === Location.ST_FELIX).length,
    ps261: students.filter((s) => s.location === Location.PS_261).length,
    aftercare: students.filter((s) => s.aftercare).length,
  };

  return (
    <div className="p-6 max-w-screen-xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Enrollment</h1>
          <p className="text-sm text-gray-500 mt-1">
            {counts.total} students &middot; {counts.stFelix} St. Felix &middot;{" "}
            {counts.ps261} PS 261 &middot; {counts.aftercare} aftercare
          </p>
        </div>
        <Link
          href="/students/new"
          className="bg-indigo-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-indigo-700"
        >
          + Add Student
        </Link>
      </div>

      {/* Filters */}
      <form className="flex gap-3 mb-6 flex-wrap">
        <input
          name="q"
          defaultValue={q}
          placeholder="Search by name…"
          className="border border-gray-300 rounded-md px-3 py-1.5 text-sm w-52"
        />
        <select
          name="location"
          defaultValue={location ?? ""}
          className="border border-gray-300 rounded-md px-3 py-1.5 text-sm"
        >
          <option value="">All locations</option>
          <option value="ST_FELIX">St. Felix</option>
          <option value="PS_261">PS 261</option>
        </select>
        <select
          name="group"
          defaultValue={group ?? ""}
          className="border border-gray-300 rounded-md px-3 py-1.5 text-sm"
        >
          <option value="">All groups</option>
          {Object.entries(CAMP_GROUP_LABELS).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </select>
        <button
          type="submit"
          className="bg-gray-100 text-gray-700 px-3 py-1.5 rounded-md text-sm hover:bg-gray-200"
        >
          Filter
        </button>
        {(location || group || q) && (
          <Link
            href="/students"
            className="text-sm text-gray-500 underline self-center"
          >
            Clear
          </Link>
        )}
      </form>

      {/* Table */}
      <div className="overflow-x-auto rounded-lg border border-gray-200 shadow-sm">
        <table className="min-w-full divide-y divide-gray-200 text-sm">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left font-semibold text-gray-600 w-12">#</th>
              <th className="px-4 py-3 text-left font-semibold text-gray-600">Name</th>
              <th className="px-4 py-3 text-left font-semibold text-gray-600">Group</th>
              <th className="px-4 py-3 text-left font-semibold text-gray-600">Location</th>
              <th className="px-4 py-3 text-left font-semibold text-gray-600">Allergies</th>
              <th className="px-4 py-3 text-left font-semibold text-gray-600">Weeks enrolled</th>
              <th className="px-4 py-3 text-left font-semibold text-gray-600">AC</th>
              <th className="px-4 py-3 text-left font-semibold text-gray-600">Med</th>
              <th className="px-4 py-3 text-left font-semibold text-gray-600">Guardian</th>
              <th className="px-4 py-3 w-24"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 bg-white">
            {students.length === 0 && (
              <tr>
                <td colSpan={10} className="text-center py-10 text-gray-400">
                  No students found.
                </td>
              </tr>
            )}
            {students.map((student) => {
              const enrolledWeeks = student.enrollments
                .map((e) => e.week.label)
                .sort();
              const g1 = student.guardians.find((g) => g.role === "GUARDIAN_1");
              return (
                <tr key={student.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-gray-500">{student.campNumber}</td>
                  <td className="px-4 py-3 font-medium text-gray-900">
                    {student.name}
                    {student.grade && (
                      <span className="ml-2 text-xs text-gray-400">{student.grade}</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-gray-600">
                    {CAMP_GROUP_LABELS[student.campGroup]}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex px-2 py-0.5 rounded text-xs font-medium ${LOCATION_COLORS[student.location]}`}
                    >
                      {LOCATION_LABELS[student.location]}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    {student.allergies ? (
                      <span className="text-red-600 font-medium">{student.allergies}</span>
                    ) : (
                      <span className="text-gray-300">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1">
                      {weeks.map((w) => {
                        const enrolled = enrolledWeeks.includes(w.label);
                        return (
                          <span
                            key={w.id}
                            className={`inline-flex items-center justify-center w-8 h-6 rounded text-xs font-medium ${
                              enrolled
                                ? "bg-green-100 text-green-800"
                                : "bg-gray-100 text-gray-300"
                            }`}
                          >
                            {w.label}
                          </span>
                        );
                      })}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-center">
                    {student.aftercare ? (
                      <span className="text-green-600">✓</span>
                    ) : (
                      <span className="text-gray-300">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-center">
                    {student.medicalForm ? (
                      <span className="text-green-600">✓</span>
                    ) : (
                      <span className="text-red-400">✗</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-gray-500 text-xs">
                    {g1 ? (
                      <div>
                        <div className="font-medium text-gray-700">{g1.name}</div>
                        {g1.phone && <div>{g1.phone}</div>}
                      </div>
                    ) : (
                      <span className="text-gray-300">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    <Link
                      href={`/students/${student.id}`}
                      className="text-indigo-600 hover:underline text-xs mr-3"
                    >
                      Edit
                    </Link>
                    <DeleteButton id={student.id} name={student.name} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
