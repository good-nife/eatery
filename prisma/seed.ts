import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

const CAMP_WEEKS = [
  { weekNumber: 1, startDate: new Date("2026-06-29"), label: "6/29" },
  { weekNumber: 2, startDate: new Date("2026-07-06"), label: "7/6" },
  { weekNumber: 3, startDate: new Date("2026-07-13"), label: "7/13" },
  { weekNumber: 4, startDate: new Date("2026-07-20"), label: "7/20" },
  { weekNumber: 5, startDate: new Date("2026-07-27"), label: "7/27" },
  { weekNumber: 6, startDate: new Date("2026-08-03"), label: "8/3" },
  { weekNumber: 7, startDate: new Date("2026-08-10"), label: "8/10" },
  { weekNumber: 8, startDate: new Date("2026-08-17"), label: "8/17" },
  { weekNumber: 9, startDate: new Date("2026-08-24"), label: "8/24" },
];

async function main() {
  for (const week of CAMP_WEEKS) {
    await prisma.campWeek.upsert({
      where: { weekNumber: week.weekNumber },
      update: {},
      create: week,
    });
  }
  console.log("Seeded 9 camp weeks");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
