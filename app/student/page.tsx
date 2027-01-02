import { average, formatScore, semesterGroups, type Recap } from "@/lib/grades/model";
import { summary, type HistoryData } from "@/lib/attendance/model";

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
  const db = createAdminClient();
  const [{data}, attendance, grades] = await Promise.all([
    db.rpc("learning_tasks", {p_actor: student.id, p_teacher: false}),
    db.rpc("student_attendance", {p_student: student.id}),
    db.rpc("grade_recap", {p_actor: student.id, p_teacher: false}),
  ]);
  const recap = grades.data as Recap | null;
  const marks = recap ? semesterGroups(recap.groups,recap.current).flatMap(g=>g.items) : [];
  const history = attendance.data as HistoryData | null;
  const monthly = history?.items.filter(item=>item.date.startsWith(history.month));
  const tasks = (data as Task[] | null)?.filter(pending) ?? null;

  const dayName = new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    timeZone: "Asia/Jakarta",
  }).format(new Date());

  return (
    <StudentDashboard
      student={student}
      tasks={tasks}
      grade={formatScore(average(marks))}
      attendance={monthly ? {...summary(monthly),total:monthly.length} : null}
      dayName={dayName}
    />
  );
}
