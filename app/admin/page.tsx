
import { Suspense } from "react";
import Link from "next/link";

import {
  UserPlus,
  Contact,
  Send,
  Download,
} from "lucide-react";

import StatCard from "@/components/dashboard/StatCard";
import {
  getAdminDashboardStats,
  type AdminDashboardStats,
} from "@/lib/dashboard/admin";

const outline =
  "inline-flex items-center gap-2 rounded-lg border border-primary/15 bg-white px-4 py-2.5 text-sm font-semibold text-primary hover:bg-primary/5";

const disabledButton =
  "inline-flex cursor-not-allowed items-center gap-2 rounded-lg border border-primary/10 bg-white px-4 py-2.5 text-sm font-semibold text-neutral/40";

// Loading statistik
function DashboardSkeleton() {
  return (
    <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
      {Array.from({ length: 4 }).map((_, index) => (
        <div
          key={index}
          className="h-40 animate-pulse rounded-2xl border border-primary/10 bg-white"
        />
      ))}
    </section>
  );
}

// Statistik aktual
async function DashboardStatistics() {
  let stats: AdminDashboardStats | null = null;

  // 1. Ambil data statistik
  try {
    stats = await getAdminDashboardStats();
  } catch (error) {
    console.error(
      "Dashboard statistics error:",
      error
    );
  }

  // 2. Tampilkan error jika data gagal dimuat
  if (!stats) {
    return (
      <div
        role="alert"
        className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700"
      >
        Gagal memuat statistik dashboard.
        Silakan muat ulang halaman.
      </div>
    );
  }

  // 3. Hitung rasio siswa terhadap kelas
  const averageStudents =
    stats.totalClasses > 0
      ? (
          stats.totalStudents /
          stats.totalClasses
        ).toFixed(1)
      : null;

  // 4. Siapkan data statistik
  const adminStats = [
    {
      label: "Total Siswa Aktif",
      value: String(stats.totalStudents),
      unit: "Siswa",
      icon: "siswa",
      badge: "Akun Aktif",
      tone: "blue",
      note: "Seluruh siswa aktif",
    },
    {
      label: "Tenaga Pendidik",
      value: String(stats.totalTeachers),
      unit: "Guru",
      icon: "guru",
      badge: "Guru Aktif",
      tone: "blue",
      note: "Seluruh guru aktif",
    },
    {
      label: "Rombongan Belajar",
      value: String(stats.totalClasses),
      unit: "Kelas",
      icon: "kelas",
      badge: "Tahun Ajaran",
      tone: "blue",
      note:
        stats.activeAcademicYear ??
        "Belum tersedia",
    },
    {
      label: "Total Pengguna",
      value: String(stats.totalUsers),
      unit: "Akun",
      icon: "pengguna",
      badge: "Terdaftar",
      tone: "dot",
      note: "Seluruh pengguna",
    },
  ] as const;

  // 5. Render JSX di luar try/catch
  return (
    <div className="space-y-4">
      <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {adminStats.map((stat) => (
          <StatCard
            key={stat.label}
            {...stat}
          />
        ))}
      </section>

      {averageStudents !== null && (
        <p className="text-xs text-neutral/60">
          Rasio total siswa aktif terhadap jumlah kelas
          tahun ajaran aktif: {averageStudents}.
        </p>
      )}
    </div>
  );
}

export default function AdminDashboardPage() {
  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-primary/10 pb-6">
        <div className="max-w-xl">
          <h1 className="font-heading text-3xl font-extrabold">
            Dasbor Administrator
          </h1>

          <p className="mt-2 text-neutral/80">
            Ringkasan operasional akademik,
            data madrasah, dan monitoring
            pembelajaran MI Nashrul Fajar.
          </p>
        </div>

        {/* Quick actions */}
        <div className="flex flex-wrap gap-3">
          <Link
            href="/admin/pengguna/siswa/tambah"
            className={outline}
          >
            <UserPlus size={16} />
            Tambah Siswa
          </Link>

          <button
            type="button"
            disabled
            className={disabledButton}
            title="Fitur sedang dikembangkan"
          >
            <Contact size={16} />
            Tambah Guru
          </button>

          <button
            type="button"
            disabled
            className={disabledButton}
            title="Fitur sedang dikembangkan"
          >
            <Send size={16} />
            Kirim Pengumuman
          </button>

          <button
            type="button"
            disabled
            className={disabledButton}
            title="Fitur sedang dikembangkan"
          >
            <Download size={16} />
            Unduh Laporan Mingguan
          </button>
        </div>
      </div>

      {/* Dashboard statistics */}
      <Suspense fallback={<DashboardSkeleton />}>
        <DashboardStatistics />
      </Suspense>
    </div>
  );
}
