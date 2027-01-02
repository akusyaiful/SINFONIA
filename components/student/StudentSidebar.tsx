
"use client";

import { useState } from "react";
import Image from "next/image";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { LoaderCircle } from "lucide-react";

import StudentIcon, {
  type StudentIconName,
} from "./StudentIcon";

import type {
  StudentDashboardProfile,
} from "@/lib/student/types";

const menus: {
  label: string;
  icon: StudentIconName;
}[] = [
  {
    label: "Kelas & Pelajaran",
    icon: "classes",
  },
  {
    label: "Materi & Buku",
    icon: "material",
  },
  {
    label: "Tugas Saya",
    icon: "tasks",
  },
  {
    label: "Kuis & Ujian",
    icon: "quiz",
  },
  {
    label: "Jadwal Mingguan",
    icon: "weekly",
  },
  {
    label: "Presensi & Kehadiran",
    icon: "attendance",
  },
  {
    label: "Nilai & Bintang Prestasi",
    icon: "grade",
  },
  {
    label: "Papan Pengumuman",
    icon: "news",
  },
  {
    label: "Profil Santri",
    icon: "profile",
  },
];

export default function StudentSidebar({
  student,
}: {
  student: StudentDashboardProfile;
}) {
  const pathname = usePathname();
  const [loggingOut, setLoggingOut] =
    useState(false);

  const [logoutError, setLogoutError] =
    useState<string | null>(null);

  const [avatarError, setAvatarError] =
    useState(false);

  const initials = student.fullName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase())
    .join("");

  async function handleLogout() {
    if (loggingOut) return;

    setLoggingOut(true);
    setLogoutError(null);

    try {
      const response = await fetch(
        "/api/auth/logout",
        {
          method: "POST",
          credentials: "same-origin",
          cache: "no-store",
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Gagal keluar dari akun."
        );
      }

      window.location.replace("/login");
    } catch (error) {
      setLogoutError(
        error instanceof Error
          ? error.message
          : "Terjadi kesalahan."
      );

      setLoggingOut(false);
    }
  }

  return (
    <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r border-[#c4c6d3] bg-white lg:flex">
      {/* Logo */}
      <div className="flex items-center gap-3 px-5 py-5">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#17418f]">
          <StudentIcon name="logo" />
        </div>

        <div>
          <p className="font-heading text-base font-bold text-[#17418f]">
            SINfonia LMS
          </p>

          <p className="font-ui text-[11px] text-[#434651]">
            MI Nashrul Fajar
          </p>
        </div>
      </div>

      {/* Profile card */}
      <div className="mx-4 mb-4 flex items-center gap-3 rounded-xl border border-[#c4c6d3]/60 bg-[#f0f3ff] p-3">
        <div className="relative flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/15 font-heading text-sm font-bold text-primary">
          {student.avatarUrl && !avatarError ? (
            <Image
              src={student.avatarUrl}
              alt=""
              fill
              sizes="40px"
              unoptimized
              onError={() => setAvatarError(true)}
              className="rounded-full object-cover"
            />
          ) : (
            initials
          )}
        </div>

        <div className="min-w-0">
          <p className="truncate font-heading text-sm font-bold text-ink">
            {student.fullName}
          </p>

          <p className="truncate font-ui text-xs font-semibold text-[#17418f]">
            {student.className ?? "Belum memiliki kelas"}
          </p>

          <p className="font-ui text-[11px] text-ink-subtle">
            No. Induk: {student.studentNumber ?? "—"}
          </p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-4">
        <ul className="space-y-1">
          <li>
            <Link
              href="/student"
              aria-current={pathname === "/student" ? "page" : undefined}
              className="flex items-center gap-3 rounded-lg px-4 py-2.5 font-ui text-xs font-medium aria-[current=page]:bg-primary aria-[current=page]:text-white"
            >
              <StudentIcon name="home" />

              <span className="flex-1">
                Beranda Belajar
              </span>

              <span className="size-2 rounded-full bg-[#82f7d7]" />
            </Link>
          </li>

          {menus.map((menu) => (
            menu.icon === "material" || menu.icon === "tasks" ? <li key={menu.label}>
              <Link href={menu.icon==="tasks"?"/student/tugas":"/student/materi"} aria-current={pathname===(menu.icon==="tasks"?"/student/tugas":"/student/materi") ? "page" : undefined}
                className="flex items-center gap-3 rounded-lg px-4 py-2.5 font-ui text-xs font-medium aria-[current=page]:bg-primary aria-[current=page]:text-white">
                <StudentIcon name={menu.icon} />{menu.label}
              </Link>
            </li> : <li key={menu.label}>
              <button
                type="button"
                disabled
                title="Fitur sedang dikembangkan"
                className="flex w-full cursor-not-allowed items-center gap-3 rounded-lg px-4 py-2.5 text-left font-ui text-xs font-medium text-ink-muted opacity-60"
              >
                <StudentIcon name={menu.icon} />

                <span>{menu.label}</span>
              </button>
            </li>
          ))}
        </ul>
      </nav>

      {/* Footer menu */}
      <div className="mx-4 space-y-1 border-t border-[#e7eeff] py-3">
        <button
          type="button"
          disabled
          className="flex w-full items-center gap-3 rounded-lg px-4 py-2.5 text-left font-ui text-xs font-medium text-[#006b57] opacity-60"
        >
          <StudentIcon name="prayer" />
          Doa &amp; Dzikir Harian
        </button>

        <button
          type="button"
          disabled
          className="flex w-full items-center gap-3 rounded-lg px-4 py-2.5 text-left font-ui text-xs font-medium text-[#17418f] opacity-60"
        >
          <StudentIcon name="support" />

          <span className="flex-1">
            Bantuan Guru &amp; Wali
          </span>

          <StudentIcon name="external" />
        </button>

        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          className="flex w-full items-center gap-3 rounded-lg px-4 py-2.5 text-left font-ui text-xs font-medium text-red-600 hover:bg-red-50 disabled:opacity-60"
        >
          {loggingOut ? (
            <LoaderCircle
              size={15}
              className="animate-spin"
            />
          ) : (
            <StudentIcon name="logout" />
          )}

          {loggingOut
            ? "Sedang keluar..."
            : "Keluar Akun"}
        </button>

        {logoutError && (
          <p
            role="alert"
            className="px-4 text-xs text-red-600"
          >
            {logoutError}
          </p>
        )}
      </div>
    </aside>
  );
}
