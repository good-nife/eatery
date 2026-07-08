import { CampGroup, CampWeek, Guardian, GuardianRole, Location, Student, WeekEnrollment } from "@/generated/prisma/client";

type StudentWithRelations = Student & {
  guardians: Guardian[];
  enrollments: (WeekEnrollment & { week: CampWeek })[];
};

interface StudentFormProps {
  action: (formData: FormData) => Promise<void>;
  weeks: CampWeek[];
  student?: StudentWithRelations;
}

const CAMP_GROUP_OPTIONS = [
  { value: "CLUBHOUSE", label: "Clubhouse" },
  { value: "JR_BACKPACKERS", label: "Jr. Backpackers" },
  { value: "BACKPACKERS", label: "Backpackers" },
  { value: "TRAILBLAZERS", label: "Trailblazers" },
];

const GRADE_OPTIONS = [
  "N/A",
  "Rising K",
  "Rising 1st",
  "Rising 2nd",
  "Rising 3rd",
  "Rising 4th",
  "Rising 5th",
];

function formatDateForInput(date: Date | null): string {
  if (!date) return "";
  return date.toISOString().split("T")[0];
}

export function StudentForm({ action, weeks, student }: StudentFormProps) {
  const g1 = student?.guardians.find((g) => g.role === GuardianRole.GUARDIAN_1);
  const g2 = student?.guardians.find((g) => g.role === GuardianRole.GUARDIAN_2);
  const enrolledWeekIds = new Set(student?.enrollments.map((e) => e.weekId) ?? []);

  return (
    <form action={action} className="space-y-8">
      {/* Basic info */}
      <section>
        <h2 className="text-base font-semibold text-gray-900 mb-4 pb-2 border-b">Student Info</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Camp #</label>
            <input
              name="campNumber"
              type="number"
              required
              defaultValue={student?.campNumber}
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
            <input
              name="name"
              required
              defaultValue={student?.name}
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Birthday</label>
            <input
              name="birthday"
              type="date"
              defaultValue={formatDateForInput(student?.birthday ?? null)}
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Grade</label>
            <input
              name="grade"
              list="grade-options"
              defaultValue={student?.grade ?? ""}
              placeholder="e.g. Rising K"
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
            />
            <datalist id="grade-options">
              {GRADE_OPTIONS.map((g) => <option key={g} value={g} />)}
            </datalist>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Camp Group</label>
            <select
              name="campGroup"
              defaultValue={student?.campGroup ?? "CLUBHOUSE"}
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
            >
              {CAMP_GROUP_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* Location */}
      <section>
        <h2 className="text-base font-semibold text-gray-900 mb-4 pb-2 border-b">Location</h2>
        <div className="flex gap-6">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="radio"
              name="location"
              value="ST_FELIX"
              defaultChecked={!student || student.location === Location.ST_FELIX}
              className="accent-blue-600"
            />
            <span className="text-sm">St. Felix</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="radio"
              name="location"
              value="PS_261"
              defaultChecked={student?.location === Location.PS_261}
              className="accent-purple-600"
            />
            <span className="text-sm">PS 261</span>
          </label>
        </div>
      </section>

      {/* Week enrollment */}
      <section>
        <h2 className="text-base font-semibold text-gray-900 mb-4 pb-2 border-b">
          Week Enrollment
        </h2>
        <div className="flex flex-wrap gap-3">
          {weeks.map((week) => (
            <label
              key={week.id}
              className="flex items-center gap-2 border border-gray-200 rounded-lg px-3 py-2 cursor-pointer hover:bg-gray-50"
            >
              <input
                type="checkbox"
                name="weekId"
                value={week.id}
                defaultChecked={enrolledWeekIds.has(week.id)}
                className="accent-indigo-600"
              />
              <span className="text-sm font-medium">{week.label}</span>
            </label>
          ))}
        </div>
      </section>

      {/* Flags */}
      <section>
        <h2 className="text-base font-semibold text-gray-900 mb-4 pb-2 border-b">Flags & Permissions</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { name: "aftercare", label: "Aftercare" },
            { name: "medicalForm", label: "Medical form on file" },
            { name: "photoPermission", label: "Photo permission" },
            { name: "fieldTrip", label: "Field trip permission" },
          ].map((flag) => (
            <label key={flag.name} className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                name={flag.name}
                defaultChecked={student?.[flag.name as keyof Student] as boolean ?? false}
                className="accent-indigo-600"
              />
              <span className="text-sm">{flag.label}</span>
            </label>
          ))}
        </div>
      </section>

      {/* Allergies & notes */}
      <section>
        <h2 className="text-base font-semibold text-gray-900 mb-4 pb-2 border-b">
          Allergies & Notes
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Allergies / Dietary restrictions
            </label>
            <input
              name="allergies"
              defaultValue={student?.allergies ?? ""}
              placeholder="e.g. Sesame, cashew — EPIPEN"
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
            <input
              name="notes"
              defaultValue={student?.notes ?? ""}
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
            />
          </div>
        </div>
      </section>

      {/* Guardians */}
      <section>
        <h2 className="text-base font-semibold text-gray-900 mb-4 pb-2 border-b">Guardians</h2>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <div className="space-y-3">
            <p className="text-sm font-medium text-gray-600">Guardian 1</p>
            <input name="g1Name" defaultValue={g1?.name ?? ""} placeholder="Name" className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm" />
            <input name="g1Email" type="email" defaultValue={g1?.email ?? ""} placeholder="Email" className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm" />
            <input name="g1Phone" type="tel" defaultValue={g1?.phone ?? ""} placeholder="Phone" className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm" />
          </div>
          <div className="space-y-3">
            <p className="text-sm font-medium text-gray-600">Guardian 2 (optional)</p>
            <input name="g2Name" defaultValue={g2?.name ?? ""} placeholder="Name" className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm" />
            <input name="g2Email" type="email" defaultValue={g2?.email ?? ""} placeholder="Email" className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm" />
            <input name="g2Phone" type="tel" defaultValue={g2?.phone ?? ""} placeholder="Phone" className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm" />
          </div>
        </div>
      </section>

      <div className="flex gap-3 pt-2">
        <button
          type="submit"
          className="bg-indigo-600 text-white px-5 py-2 rounded-md text-sm font-medium hover:bg-indigo-700"
        >
          {student ? "Save changes" : "Add student"}
        </button>
        <a href="/students" className="text-sm text-gray-500 self-center hover:underline">
          Cancel
        </a>
      </div>
    </form>
  );
}
