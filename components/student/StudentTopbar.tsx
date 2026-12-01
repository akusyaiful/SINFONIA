
"use client";

import { useState } from "react";
import Image from "next/image";
import { LogOut, LoaderCircle } from "lucide-react";

import StudentIcon from "./StudentIcon";

import type {
  StudentDashboardProfile,
} from "@/lib/student/types";

export default function StudentTopbar({
  student,
  date,
}: {
  student: StudentDashboardProfile;
  date: string;
}) {
  const [avatarError, setAvatarError] =
    useState(false);

  const [loggingOut, setLoggingOut] =
    useState(false);

  const [error, setError] =
    useState<string | null>(null);

  const initials = student.fullName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase())
    .join("");

  async function handleLogout() {
    if (loggingOut) return;

    setLoggingOut(true);
    setError(null);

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
          result.message || "Gagal logout."
        );
      }

      window.location.replace("/login");
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Gagal keluar dari akun."
      );

      setLoggingOut(false);
    }
  }

  return (
    <header className="sticky top-0 z-20 border-b border-[#c4c6d3] bg-white px-4 py-2.5 shadow-sm sm:px-6">
      <div className="flex items-center justify-between gap-3">
        {/* Mobile branding */}
        <div className="flex items-center gap-2 lg:hidden">
          <span className="flex size-9 items-center justify-center rounded-lg bg-[#17418f]">
            <StudentIcon name="logo" />
          </span>

          <span className="font-heading text-sm font-bold text-[#17418f]">
            SINfonia
          </span>
        </div>

        {/* Search */}
        <div className="relative hidden min-w-0 max-w-xl flex-1 lg:block">
          <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center">
            <StudentIcon name="search" />
          </span>

          <input
            type="search"
            disabled
            aria-label="Cari materi pelajaran"
            placeholder="Cari materi pelajaran atau tugas..."
            className="h-10 w-full rounded-lg border border-[#c4c6d3] bg-canvas pl-10 pr-4 font-heading text-xs outline-none disabled:cursor-not-allowed"
          />
        </div>

        {/* Date */}
        <div className="hidden shrink-0 items-center gap-2 rounded-full border border-[#c4c6d3]/60 bg-[#f0f3ff] px-3 py-2 xl:flex">
          <StudentIcon name="calendar" />

          <span className="font-ui text-xs font-medium text-ink">
            {date}
          </span>
        </div>

        {/* Ask teacher */}
        <button
          type="button"
          disabled
          className="hidden shrink-0 items-center gap-1.5 rounded-lg bg-[#006b57] px-3.5 py-2 font-ui text-xs font-semibold text-white opacity-60 2xl:flex"
        >
          <StudentIcon name="chat" />
          Tanya Ustadz
        </button>

        {/* Action icons */}
        <div className="hidden shrink-0 items-center gap-3 xl:flex">
          <button
            type="button"
            disabled
            aria-label="Notifikasi"
            className="p-1 opacity-60"
          >
            <StudentIcon name="bell" />
          </button>

          <button
            type="button"
            disabled
            aria-label="Bantuan"
            className="p-1 opacity-60"
          >
            <StudentIcon name="help" />
          </button>

          <button
            type="button"
            disabled
            aria-label="Mode gelap"
            className="p-1 opacity-60"
          >
            <StudentIcon name="moon" />
          </button>
        </div>

        {/* Profile */}
        <div className="flex min-w-0 shrink-0 items-center gap-2 lg:border-l lg:border-[#c4c6d3] lg:pl-3">
          <div className="relative flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/15 font-heading text-xs font-bold text-primary">
            {student.avatarUrl && !avatarError ? (
              <Image
                src={student.avatarUrl}
                alt=""
                fill
                unoptimized
                sizes="36px"
                onError={() => setAvatarError(true)}
                className="rounded-full object-cover"
              />
            ) : (
              initials
            )}
          </div>

          <div className="hidden max-w-[160px] sm:block">
            <p className="truncate font-ui text-xs font-bold text-ink">
              {student.fullName}
            </p>

            <p className="truncate font-heading text-[11px] text-ink-muted">
              {student.className ?? "Santri"}
            </p>
          </div>
        </div>

        {/* Mobile logout */}
        <button
          type="button"
          disabled={loggingOut}
          onClick={handleLogout}
          aria-label="Keluar akun"
          className="rounded-lg p-2 text-red-600 hover:bg-red-50 lg:hidden"
        >
          {loggingOut ? (
            <LoaderCircle
              size={18}
              className="animate-spin"
            />
          ) : (
            <LogOut size={18} />
          )}
        </button>
      </div>

      {error && (
        <p
          role="alert"
          className="mt-2 text-xs text-red-600"
        >
          {error}
        </p>
      )}
    </header>
  );
}
