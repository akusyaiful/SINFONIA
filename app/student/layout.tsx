
import { Suspense, type ReactNode } from "react";

import StudentSidebar from "@/components/student/StudentSidebar";
import StudentTopbar from "@/components/student/StudentTopbar";

import { getStudentDashboard } from "@/lib/student/dashboard";

async function ProtectedStudentLayout({
  children,
}: {
  children: ReactNode;
}) {
  const student = await getStudentDashboard();

  const date = new Intl.DateTimeFormat("id-ID", {
    timeZone: "Asia/Jakarta",
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date());

  return (
    <div className="flex min-h-dvh bg-[#f9f9ff] text-ink">
      {/* Sidebar */}
      <StudentSidebar student={student} />

      {/* Main wrapper */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Topbar */}
        <StudentTopbar
          student={student}
          date={date}
        />

        {/* Content */}
        <main className="mx-auto w-full max-w-[1440px] flex-1 p-4 sm:p-6">
          {children}
        </main>

        {/* Footer */}
        <footer className="border-t border-[#c4c6d3] bg-white px-6 py-4 text-center">
          <p className="font-ui text-xs text-ink-muted">
            SINfonia LMS • MI Nashrul Fajar •{" "}
            <span className="font-medium text-[#17418f]">
              Belajar Nyaman, Berakhlak Mulia
            </span>
          </p>
        </footer>
      </div>
    </div>
  );
}

function StudentLayoutFallback() {
  return (
    <div className="flex min-h-dvh bg-[#f9f9ff]">
      <aside className="hidden w-64 shrink-0 border-r border-[#c4c6d3] bg-white p-4 lg:block">
        <div className="h-12 animate-pulse rounded-xl bg-primary/10" />

        <div className="mt-5 h-20 animate-pulse rounded-xl bg-primary/10" />
      </aside>

      <div className="flex-1 space-y-6 p-6">
        <div className="h-10 animate-pulse rounded-xl bg-primary/10" />

        <div className="h-48 animate-pulse rounded-2xl bg-primary/10" />

        <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="h-40 animate-pulse rounded-xl bg-primary/10"
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export default function StudentLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <Suspense fallback={<StudentLayoutFallback />}>
      <ProtectedStudentLayout>
        {children}
      </ProtectedStudentLayout>
    </Suspense>
  );
}
