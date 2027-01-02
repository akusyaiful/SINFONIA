import { dateWIB, type Task } from "@/lib/teacher/tasks";
import Link from "next/link";

import type { ReactNode } from "react";

import StudentIcon, {
  type StudentIconName,
} from "./StudentIcon";

import type {
  StudentDashboardProfile,
} from "@/lib/student/types";

const stats: {
  label: string;
  icon: StudentIconName;
  iconClass: string;
  valueClass: string;
}[] = [
  {
    label: "Tugas Perlu Dikerjakan",
    icon: "stat-task",
    iconClass: "bg-[#dae2ff]",
    valueClass: "text-ink",
  },
  {
    label: "Materi Baru Pekan Ini",
    icon: "stat-material",
    iconClass: "bg-[#e7eeff]",
    valueClass: "text-ink",
  },
  {
    label: "Kehadiran Bulan Ini",
    icon: "stat-attendance",
    iconClass: "bg-[#82f7d7]/50",
    valueClass: "text-[#006b57]",
  },
  {
    label: "Rata-rata Nilai Semester Ini",
    icon: "stat-grade",
    iconClass: "bg-[#dee9ff]",
    valueClass: "text-[#17418f]",
  },
];

function DashboardSection({
  title,
  description,
  icon,
  action,
  children,
}: {
  title: string;
  description?: string;
  icon: StudentIconName;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="space-y-5 rounded-2xl border border-[#c4c6d3]/80 bg-white p-5 shadow-sm sm:p-6">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e7eeff] pb-4">
        <div className="flex items-start gap-3">
          <span className="mt-1 shrink-0">
            <StudentIcon name={icon} />
          </span>

          <div>
            <h2 className="font-heading text-lg font-bold leading-7 text-ink">
              {title}
            </h2>

            {description && (
              <p className="mt-0.5 font-heading text-xs leading-[18px] text-ink-muted">
                {description}
              </p>
            )}
          </div>
        </div>

        {action}
      </header>

      {children}
    </section>
  );
}

function EmptyState({
  icon,
  title,
  description,
}: {
  icon: StudentIconName;
  title: string;
  description: string;
}) {
  return (
    <div className="flex min-h-[160px] flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-[#c4c6d3] bg-[#f9f9ff] px-5 py-8 text-center">
      <span className="flex size-11 items-center justify-center rounded-xl bg-[#e7eeff]">
        <StudentIcon name={icon} />
      </span>

      <div className="space-y-1">
        <p className="font-heading text-sm font-bold text-ink">
          {title}
        </p>

        <p className="max-w-sm font-heading text-xs leading-relaxed text-ink-muted">
          {description}
        </p>
      </div>
    </div>
  );
}

export default function StudentDashboard({
  student,
  dayName,
  tasks,
  attendance,
  grade,
}: {
  student: StudentDashboardProfile;
  dayName: string;
  tasks: Task[] | null;
  grade: string;
  attendance: {rate:string;total:number} | null;
}) {
  const displayName = student.fullName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .join(" ");

  return (
    <div className="space-y-6">
      {/* Welcome banner */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#3559a8] via-[#17418f] to-[#25427f] p-6 shadow-sm sm:p-8">
        {/* Figma watermark */}
        <div className="pointer-events-none absolute -bottom-10 -right-8 opacity-70">
          <StudentIcon name="watermark" />
        </div>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-[45%] right-1/4 top-0 h-72 rounded-full bg-[#006b57]/20 blur-[64px]"
        />

        <div className="relative flex flex-col items-start justify-between gap-6 xl:flex-row xl:items-center">
          {/* Greeting */}
          <div className="min-w-0 max-w-xl flex-1">
            <h1 className="font-heading text-[26px] font-bold leading-tight tracking-[-0.8px] text-white sm:text-[32px] sm:leading-10">
              Ahlan wa Sahlan, {displayName}! 🌟
            </h1>

            <p className="mt-3 font-heading text-sm leading-relaxed text-white/80">
              Semangat belajar hari ini. Jadilah santri
              yang cerdas, berilmu, dan berakhlak mulia.
            </p>

            <div className="mt-4 inline-flex flex-wrap items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 font-ui text-xs text-white">
              {student.className ?? "Santri"}

              {student.academicYear && (
                <>
                  <span>•</span>
                  <span>TA {student.academicYear}</span>
                </>
              )}
            </div>
          </div>

          {/* Quick actions */}
          <div className="flex w-full flex-col gap-3 xl:max-w-[475px] xl:flex-1">
            <Link href="/student/tugas"
              className="flex h-10 items-center justify-center gap-2 rounded-lg bg-[#006b57] px-5 font-ui text-sm font-bold text-white disabled:cursor-not-allowed"
            >
              <StudentIcon name="submit-task" />
              Kumpulkan Tugas
            </Link>

            <Link href="/student/materi"
              className="flex min-h-11 items-center justify-center rounded-lg border border-white/30 bg-white/20 px-5 py-2 font-ui text-sm font-semibold text-white"
            >
              Buka Materi
            </Link>
          </div>
        </div>
      </section>

      {/* Statistics */}
      <section className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {stats.map((stat) => (
          <article
            key={stat.label}
            className="flex min-h-[166px] flex-col justify-between gap-3 rounded-xl border border-[#c4c6d3]/80 bg-white p-4 shadow-sm sm:p-5"
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-ui text-xs font-semibold leading-4 text-ink-muted">
                {stat.label}
              </h2>

              <span
                className={`flex size-10 shrink-0 items-center justify-center rounded-lg ${stat.iconClass}`}
              >
                <StudentIcon name={stat.icon} />
              </span>
            </div>

            <div className="space-y-2">
              <p
                className={`font-heading text-[32px] font-bold leading-10 ${stat.valueClass}`}
              >
                {stat.icon==="stat-grade" ? grade :
                  stat.icon==="stat-attendance" ? attendance?.rate ?? "—" :
                  stat.icon==="stat-task" ? tasks?.length ?? "—" : "—"}
              </p>

              <span className="inline-flex rounded-full bg-[#f0f3ff] px-2.5 py-1 font-ui text-[10px] font-medium text-ink-muted">
                {stat.icon==="stat-grade" ? <Link href="/student/nilai" className="font-bold text-primary">Lihat nilai</Link> :
                  stat.icon==="stat-attendance" ? <Link href="/student/presensi" className="font-bold text-primary">
                  {attendance ? attendance.total+" sesi · " : ""}Lihat riwayat
                </Link> : stat.icon==="stat-task" && tasks ? "Belum melewati tenggat" : "Data belum tersedia"}
              </span>
            </div>
          </article>
        ))}
      </section>

      {/* Main dashboard grid */}
      <div className="grid items-start gap-6 xl:grid-cols-3">
        {/* Left column */}
        <div className="min-w-0 space-y-6 xl:col-span-2">
          {/* Assignment section */}
          <DashboardSection
            title="Tugas & Aktivitas yang Harus Diselesaikan"
            description="Buka tugas untuk membaca petunjuk dan mengirim jawaban."
            icon="assignment"
            action={<Link href="/student/tugas" className="flex items-center gap-1.5 text-xs font-semibold text-sin-blue">
              Lihat Semua <StudentIcon name="chevron-right" />
            </Link>}
          >
            {!tasks ? <p>Tugas gagal dimuat.</p> : !tasks.length ? <p>Belum ada tugas yang perlu dikerjakan.</p> :
              tasks.slice(0,3).map(t=><Link key={t.id} href={"/student/tugas?task="+t.id} className="block border-t border-line/50 py-3 text-sm wrap-anywhere">
                <strong className="block text-primary">{t.title}</strong>{t.subject} · {dateWIB(t.due)}
              </Link>)}
          </DashboardSection>

          {/* Daily schedule */}
          <DashboardSection
            title={`Jadwal Pelajaran Hari Ini (${dayName})`}
            description="Ikuti ruang kelas dan persiapkan perlengkapan belajar tepat waktu."
            icon="schedule"
            action={
              <span className="rounded-full bg-[#e7eeff] px-3 py-1.5 font-ui text-xs font-semibold text-[#17418f]">
                {student.className ?? "Belum ada kelas"}
              </span>
            }
          >
            <EmptyState
              icon="weekly"
              title="Jadwal belum tersedia"
              description="Jadwal pelajaran akan tampil setelah ditetapkan melalui modul akademik."
            />
          </DashboardSection>
        </div>

        {/* Right column */}
        <div className="min-w-0">
          <DashboardSection
            title="Papan Pengumuman"
            icon="announcement"
          >
            <EmptyState
              icon="news"
              title="Pengumuman belum tersedia"
              description="Informasi kegiatan madrasah akan ditampilkan pada bagian ini."
            />
          </DashboardSection>
        </div>
      </div>
    </div>
  );
}
