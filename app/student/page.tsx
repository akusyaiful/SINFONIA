
import type { Metadata } from "next";

import StudentDashboard from "@/components/student/StudentDashboard";

import { getStudentDashboard } from "@/lib/student/dashboard";

export const metadata: Metadata = {
  title: "Beranda Santri • SINfonia LMS",
};

export default async function StudentPage() {
  const student = await getStudentDashboard();

  const dayName = new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    timeZone: "Asia/Jakarta",
  }).format(new Date());

  return (
    <StudentDashboard
      student={student}
      dayName={dayName}
    />
  );
}
