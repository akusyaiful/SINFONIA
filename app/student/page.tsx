
import { createAdminClient } from "@/lib/supabase/admin";
import { pending, type Task } from "@/lib/teacher/tasks";
import type { Metadata } from "next";

import StudentDashboard from "@/components/student/StudentDashboard";

import { getStudentDashboard } from "@/lib/student/dashboard";

export const metadata: Metadata = {
  title: "Beranda Santri • SINfonia LMS",
};

export default async function StudentPage() {
  const student = await getStudentDashboard();

  // getStudentDashboard has already verified the student role.
  const { data } = await createAdminClient().rpc("learning_tasks", {
    p_actor: student.id, p_teacher: false,
  });
  const tasks = (data as Task[] | null)?.filter(pending) ?? null;

  const dayName = new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    timeZone: "Asia/Jakarta",
  }).format(new Date());

  return (
    <StudentDashboard
      student={student}
      tasks={tasks}
      dayName={dayName}
    />
  );
}
