
"use client";

import { useState } from "react";
import Image from "next/image";
import {
  Search,
  Bell,
  Zap,
  CalendarDays,
} from "lucide-react";

type Props = {
  user: {
    name: string;
    role: string;
    avatarUrl?: string | null;
  };
  academicPeriod?: string;
};

function ProfileAvatar({
  name,
  avatarUrl,
}: {
  name: string;
  avatarUrl?: string | null;
}) {
  const [failed, setFailed] = useState(false);

  const initials = name
    .replace(/^(Ustadzah|Ustadz)\s+/i, "")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join("");

  return (
    <div className="relative grid size-10 shrink-0 place-items-center overflow-hidden rounded-full bg-primary text-sm font-bold text-white">
      {avatarUrl && !failed ? (
        <Image
          src={avatarUrl}
          alt={`Foto profil ${name}`}
          fill
          sizes="40px"
          className="object-cover"
          unoptimized
          onError={() => setFailed(true)}
        />
      ) : (
        <span>{initials || "U"}</span>
      )}
    </div>
  );
}

export default function Topbar({
  user,
  academicPeriod = "Tahun ajaran belum tersedia",
}: Props) {
  return (
    <header className="sticky top-0 z-10 flex items-center gap-3 border-b border-primary/10 bg-white/90 px-6 py-3 backdrop-blur">
      {/* Search */}
      <label className="relative min-w-0 flex-1">
        <Search
          size={18}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral/50"
        />

        <input
          type="search"
          placeholder="Cari siswa (NIS/Nama), guru, kelas, atau berkas kurikulum..."
          className="w-full rounded-lg border border-primary/15 bg-surface py-2.5 pl-10 pr-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
        />
      </label>

      {/* Academic period */}
      <span className="hidden items-center gap-2 rounded-full bg-tertiary/10 px-4 py-2 text-sm font-semibold text-primary xl:flex">
        <CalendarDays
          size={16}
          className="shrink-0"
        />

        {academicPeriod}
      </span>

      {/* Quick action */}
      <button
        type="button"
        className="hidden items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white hover:bg-primary-dark md:flex"
      >
        <Zap size={16} />
        Entri Data Cepat
      </button>

      {/* Notification */}
      <button
        type="button"
        aria-label="Notifikasi"
        className="relative rounded-lg p-2 hover:bg-primary/5"
      >
        <Bell size={20} />
      </button>

      {/* User profile */}
      <div className="flex items-center gap-3 border-l border-primary/10 pl-3">
        <div className="hidden text-right leading-tight sm:block">
          <p className="text-sm font-bold">
            {user.name}
          </p>

          <p className="text-xs text-neutral/70">
            {user.role}
          </p>
        </div>

        <ProfileAvatar
          key={user.avatarUrl ?? "default"}
          name={user.name}
          avatarUrl={user.avatarUrl}
        />
      </div>
    </header>
  );
}
