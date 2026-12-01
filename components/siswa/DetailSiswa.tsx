
"use client";

import {
  useEffect,
  useState,
  type ReactNode,
} from "react";

import Image from "next/image";
import Link from "next/link";

import {
  House,
  Pencil,
  Printer,
  KeyRound,
  ShieldCheck,
  User,
  Users,
  Trophy,
  School,
  BookOpen,
  Contact,
  ClipboardCheck,
  FolderOpen,
  LoaderCircle,
  ArrowLeft,
  RefreshCw,
  AlertCircle,
  CalendarDays,
  UserCheck,
  UserX,
} from "lucide-react";

import type {
  Student,
  StudentDetailResponse,
  StudentMetadata,
  StudentMetadataResponse,
} from "@/lib/siswa/types";

import ResetStudentPasswordModal from "./ResetStudentPasswordModal";
import StudentAccountStatusModal from "./StudentAccountStatusModal";

const LIST_PATH = "/admin/pengguna/siswa";

const tabs = [
  {
    title: "Ringkasan & Biodata",
    icon: Contact,
  },
  {
    title: "Riwayat Akademik & Nilai",
    icon: BookOpen,
  },
  {
    title: "Rekapitulasi Presensi & Mutaba'ah",
    icon: ClipboardCheck,
  },
  {
    title: "Portofolio & Tugas",
    icon: FolderOpen,
  },
];

const btn =
  "inline-flex items-center justify-center gap-2 rounded-lg border border-primary/15 bg-white px-4 py-2 text-sm font-semibold hover:bg-primary/5 disabled:cursor-not-allowed disabled:opacity-40";

const chip =
  "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-bold";

function formatDate(
  value: string | null | undefined
) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  }).format(date);
}

function getInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) =>
      word.charAt(0).toUpperCase()
    )
    .join("");
}

function Card({
  icon,
  title,
  badge,
  children,
}: {
  icon: ReactNode;
  title: string;
  badge?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="overflow-hidden rounded-2xl border border-primary/10 bg-white shadow-sm">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-primary/10 px-5 py-4">
        <h2 className="flex items-center gap-3 font-heading font-bold">
          <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-tertiary/15 text-primary">
            {icon}
          </span>

          {title}
        </h2>

        {badge}
      </header>

      <div className="p-5">
        {children}
      </div>
    </section>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="min-w-0">
      <p className="text-xs font-bold uppercase tracking-wide text-neutral/60">
        {label}
      </p>

      <div className="mt-1 break-words text-sm font-semibold">
        {children}
      </div>
    </div>
  );
}

function AccountStatus({
  active,
}: {
  active: boolean;
}) {
  return (
    <span
      className={`${chip} ${
        active
          ? "bg-secondary/15 text-emerald-800"
          : "bg-red-100 text-red-700"
      }`}
    >
      <span
        className={`mr-1.5 size-1.5 rounded-full ${
          active
            ? "bg-emerald-600"
            : "bg-red-500"
        }`}
      />

      {active ? "Akun Aktif" : "Akun Nonaktif"}
    </span>
  );
}

function EmptyState({
  message,
}: {
  message: string;
}) {
  return (
    <div className="rounded-xl border border-dashed border-primary/20 bg-surface p-8 text-center text-sm text-neutral/70">
      {message}
    </div>
  );
}

export default function DetailSiswa({
  id,
}: {
  id: string;
}) {
  const [student, setStudent] =
    useState<Student | null>(null);

  const [metadata, setMetadata] =
    useState<StudentMetadata | null>(null);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState<string | null>(null);

  const [metadataError, setMetadataError] =
    useState(false);

  const [avatarError, setAvatarError] =
    useState(false);

  const [tab, setTab] = useState(0);

  const [refreshKey, setRefreshKey] =
    useState(0);

  const [showResetPassword, setShowResetPassword] = useState(false);
  const [showStatusModal, setShowStatusModal] = useState(false);

  // 1. Ambil detail siswa dan metadata
  useEffect(() => {
    const controller = new AbortController();

    async function loadStudent() {
      setLoading(true);
      setError(null);
      setMetadataError(false);
      setAvatarError(false);

      try {
        const response = await fetch(
          `/api/siswa/${encodeURIComponent(id)}`,
          {
            credentials: "same-origin",
            cache: "no-store",
            signal: controller.signal,
          }
        );

        const result: StudentDetailResponse =
          await response.json();

        if (
          !response.ok ||
          !result.success ||
          !result.data
        ) {
          throw new Error(
            result.message ||
              "Gagal mengambil detail siswa."
          );
        }

        if (controller.signal.aborted) return;

        setStudent(result.data);

        // Metadata tahun ajaran bersifat tambahan.
        // Kegagalan metadata tidak menggagalkan
        // seluruh detail siswa.
        try {
          const metadataResponse = await fetch(
            "/api/siswa/metadata",
            {
              credentials: "same-origin",
              cache: "no-store",
              signal: controller.signal,
            }
          );

          const metadataResult: StudentMetadataResponse =
            await metadataResponse.json();

          if (
            !metadataResponse.ok ||
            !metadataResult.success
          ) {
            throw new Error(
              "Metadata tidak tersedia."
            );
          }

          if (!controller.signal.aborted) {
            setMetadata(metadataResult.data);
          }
        } catch {
          if (!controller.signal.aborted) {
            setMetadata(null);
            setMetadataError(true);
          }
        }
      } catch (error) {
        if (controller.signal.aborted) return;

        setStudent(null);

        setError(
          error instanceof Error
            ? error.message
            : "Terjadi kesalahan."
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void loadStudent();

    return () => controller.abort();
  }, [id, refreshKey]);

  // 2. Loading state
  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-center gap-3 rounded-2xl border border-primary/10 bg-white p-12 text-sm text-neutral/70">
          <LoaderCircle
            size={22}
            className="animate-spin text-primary"
          />

          Memuat detail siswa...
        </div>
      </div>
    );
  }

  // 3. Error state
  if (error || !student) {
    return (
      <div className="space-y-4 rounded-2xl border border-red-200 bg-white p-8 text-center">
        <AlertCircle
          size={36}
          className="mx-auto text-red-500"
        />

        <h1 className="font-heading text-xl font-bold">
          Detail Siswa Tidak Tersedia
        </h1>

        <p className="text-sm text-neutral/70">
          {error ?? "Siswa tidak ditemukan."}
        </p>

        <div className="flex flex-wrap justify-center gap-3">
          <Link href={LIST_PATH} className={btn}>
            <ArrowLeft size={16} />
            Kembali
          </Link>

          <button
            type="button"
            className={btn}
            onClick={() =>
              setRefreshKey((value) => value + 1)
            }
          >
            <RefreshCw size={16} />
            Coba Lagi
          </button>
        </div>
      </div>
    );
  }

  // 4. Penempatan kelas tahun ajaran aktif
  const activeYear =
    metadata?.active_academic_year;

  const currentEnrollment = activeYear
    ? student.enrollments.find(
        (item) =>
          item.status === "active" &&
          item.class?.academic_year_id ===
            activeYear.id
      )
    : undefined;

  const enrollmentHistory = [
    ...student.enrollments,
  ].sort((a, b) =>
    b.enrolled_at.localeCompare(a.enrolled_at)
  );

  function academicYearName(
    academicYearId?: string
  ) {
    return (
      metadata?.academic_years.find(
        (year) => year.id === academicYearId
      )?.name ?? "—"
    );
  }

  const enrollmentStatus: Record<
    string,
    string
  > = {
    active: "Aktif",
    transferred: "Pindah",
    graduated: "Lulus",
    inactive: "Nonaktif",
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-2 text-sm text-neutral/70"
      >
        <Link
          href="/admin"
          className="inline-flex items-center gap-1.5 hover:text-primary"
        >
          <House size={14} />
          Beranda
        </Link>

        <span>/</span>

        <Link
          href={LIST_PATH}
          className="hover:text-primary"
        >
          Data Siswa
        </Link>

        <span>/</span>

        <span className="font-semibold text-primary">
          {student.full_name}
        </span>
      </nav>

      {/* Profile header */}
      <section className="rounded-2xl border border-primary/10 bg-white shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-5 p-6">
          <div className="flex flex-wrap items-start gap-5">
            {/* Avatar */}
            <div className="relative shrink-0">
              <div className="relative grid size-24 place-items-center overflow-hidden rounded-xl bg-primary font-heading text-3xl font-extrabold text-white">
                {student.avatar_url &&
                !avatarError ? (
                  <Image
                    src={student.avatar_url}
                    alt=""
                    fill
                    sizes="96px"
                    unoptimized
                    onError={() =>
                      setAvatarError(true)
                    }
                    className="object-cover"
                  />
                ) : (
                  getInitials(student.full_name)
                )}
              </div>

              {student.is_active && (
                <span className="absolute -bottom-1 -right-1 grid size-6 place-items-center rounded-full border-2 border-white bg-secondary text-white">
                  <ShieldCheck size={12} />
                </span>
              )}
            </div>

            {/* Identity */}
            <div className="max-w-md space-y-2">
              <h1 className="font-heading text-3xl font-extrabold leading-tight">
                {student.full_name}
              </h1>

              <div className="flex flex-wrap gap-2">
                <AccountStatus
                  active={student.is_active}
                />

                <span className={`${chip} bg-tertiary/15 text-primary`}>
                  {currentEnrollment?.class?.name ??
                    (metadataError || !activeYear
                      ? "Kelas belum terverifikasi"
                      : "Belum ditempatkan")}
                </span>
              </div>

              <p className="text-sm">
                <b>Nomor Induk:</b>{" "}
                <span className="font-mono">
                  {currentEnrollment?.student_number ??
                    "—"}
                </span>
              </p>

              <p className="break-all text-sm text-neutral/70">
                {student.email ?? "—"}
              </p>

              <p className="text-xs text-neutral/70">
                Terdaftar sejak:{" "}
                {formatDate(student.created_at)}
              </p>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap gap-3">
            <Link
              href={`${LIST_PATH}/${student.id}/edit`}
              className={btn}
            >
              <Pencil size={15} />
              Edit Profil
            </Link>

            <button
              type="button"
              disabled
              title="Cetak kartu belum tersedia"
              className={btn}
            >
              <Printer size={15} />
              Cetak Kartu
            </button>

            <button
              type="button"
              onClick={() => setShowResetPassword(true)}
              className={btn}
            >
              <KeyRound size={15} />
              Reset Kata Sandi
            </button>

            <button
              type="button"
              onClick={() => setShowStatusModal(true)}
              className={`${btn} ${
                student.is_active
                  ? "border-red-200 text-red-600 hover:bg-red-50"
                  : "border-secondary/30 text-emerald-700 hover:bg-secondary/10"
              }`}
            >
              {student.is_active ? (
                <>
                  <UserX size={15} />
                  Nonaktifkan Akun
                </>
              ) : (
                <>
                  <UserCheck size={15} />
                  Aktifkan Akun
                </>
              )}
            </button>

            <button
              type="button"
              aria-label="Muat ulang detail siswa"
              onClick={() =>
                setRefreshKey((value) => value + 1)
              }
              className={btn}
            >
              <RefreshCw size={15} />
            </button>
          </div>

          {showResetPassword && (
            <ResetStudentPasswordModal
              key={student.id}
              student={student}
              onClose={() => setShowResetPassword(false)}
              onSuccess={() => {
                setRefreshKey((value) => value + 1);
              }}
            />
          )}
          {showStatusModal && (
            <StudentAccountStatusModal
              key={student.id}
              student={student}
              onClose={() => setShowStatusModal(false)}
              onSuccess={() => {
                setRefreshKey((value) => value + 1);
              }}
            />
          )}
        </div>

        {/* Tabs */}
        <div
          role="tablist"
          aria-label="Informasi siswa"
          className="flex flex-wrap gap-2 border-t border-primary/10 px-4"
        >
          {tabs.map((item, index) => {
            const Icon = item.icon;

            return (
              <button
                key={item.title}
                id={`student-tab-${index}`}
                aria-controls="student-tab-content"
                type="button"
                role="tab"
                aria-selected={tab === index}
                onClick={() => setTab(index)}
                className={`flex items-center gap-2 border-b-2 px-4 py-4 text-sm font-semibold ${
                  tab === index
                    ? "border-primary text-primary"
                    : "border-transparent text-neutral/70 hover:text-primary"
                }`}
              >
                <Icon size={16} />
                {item.title}
              </button>
            );
          })}
        </div>
      </section>

      {metadataError && (
        <div
          role="alert"
          className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800"
        >
          Informasi tahun ajaran belum berhasil
          dimuat. Data profil siswa tetap tersedia.
        </div>
      )}

      <div
        id="student-tab-content"
        role="tabpanel"
        aria-labelledby={`student-tab-${tab}`}
      >
        {/* Tab ringkasan */}
        {tab === 0 && (
          <div className="grid gap-6 lg:grid-cols-3">
            {/* Left column */}
            <div className="min-w-0 space-y-6 lg:col-span-2">
              {/* Identitas */}
              <Card
                icon={<User size={18} />}
                title="Informasi Identitas Siswa"
              >
                <div className="grid gap-6 sm:grid-cols-2">
                  <Field label="Nama Lengkap">
                    {student.full_name}
                  </Field>

                  <Field label="Email Login">
                    {student.email ?? "—"}
                  </Field>

                  <Field label="Nomor Telepon">
                    {student.phone ?? "Belum diisi"}
                  </Field>

                  <Field label="Nomor Induk">
                    {currentEnrollment?.student_number ??
                      "—"}
                  </Field>

                  <Field label="Tanggal Pendaftaran">
                    {formatDate(student.created_at)}
                  </Field>

                  <Field label="Terakhir Diperbarui">
                    {formatDate(student.updated_at)}
                  </Field>
                </div>
              </Card>

              {/* Class information */}
              <Card
                icon={<School size={18} />}
                title="Rombongan Belajar & Akademik"
                badge={
                  <span className={`${chip} bg-tertiary/15 text-primary`}>
                    Tingkat Ibtidaiyah
                  </span>
                }
              >
                {currentEnrollment ? (
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="rounded-xl border border-primary/10 p-4">
                      <Field label="Kelas Aktif">
                        <span className="font-heading text-lg font-bold text-primary">
                          {currentEnrollment.class?.name ??
                            "—"}
                        </span>
                      </Field>
                    </div>

                    <div className="rounded-xl border border-primary/10 p-4">
                      <Field label="Tahun Ajaran">
                        {activeYear?.name ?? "—"}
                      </Field>
                    </div>

                    <Field label="Tingkat Kelas">
                      {currentEnrollment.class?.grade_level ??
                        "—"}
                    </Field>

                    <Field label="Tanggal Masuk Kelas">
                      {formatDate(
                        currentEnrollment.enrolled_at
                      )}
                    </Field>
                  </div>
                ) : (
                  <EmptyState
                    message={
                      metadataError || !activeYear
                        ? "Penempatan kelas aktif belum dapat diverifikasi."
                        : "Siswa belum ditempatkan pada kelas tahun ajaran aktif."
                    }
                  />
                )}
              </Card>

              {/* Account information */}
              <Card
                icon={<ShieldCheck size={18} />}
                title="Keamanan & Akses Akun"
              >
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field label="Role">
                    Siswa / Santri
                  </Field>

                  <Field label="Status Akun">
                    <AccountStatus
                      active={student.is_active}
                    />
                  </Field>

                  <Field label="Status Kata Sandi">
                    {student.must_change_password ? (
                      <span className={`${chip} bg-amber-100 text-amber-800`}>
                        Wajib Ganti Password
                      </span>
                    ) : (
                      <span className={`${chip} bg-secondary/15 text-emerald-800`}>
                        Password Sudah Diperbarui
                      </span>
                    )}
                  </Field>

                  <Field label="Email Akun">
                    {student.email ?? "—"}
                  </Field>
                </div>
              </Card>
            </div>

            {/* Right column */}
            <div className="min-w-0 space-y-6">
              {/* Parent information */}
              <Card
                icon={<Users size={18} />}
                title="Orang Tua / Wali Murid"
              >
                {student.parents?.length ? (
                  <ul className="space-y-4">
                    {student.parents.map((link) => (
                      <li
                        key={link.id}
                        className="rounded-xl border border-primary/10 p-4"
                      >
                        <div className="flex items-start gap-3">
                          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-tertiary/15 text-sm font-bold text-primary">
                            {getInitials(
                              link.parent?.full_name ??
                                "Wali"
                            )}
                          </span>

                          <div className="min-w-0 flex-1">
                            <p className="break-words text-sm font-bold">
                              {link.parent?.full_name ??
                                "—"}
                            </p>

                            <span className={`${chip} mt-1 bg-tertiary/15 text-primary`}>
                              {link.relationship ??
                                "Wali"}
                            </span>
                          </div>
                        </div>

                        <div className="mt-4 space-y-3 border-t border-primary/10 pt-3">
                          <Field label="Email Wali">
                            {link.parent?.email ?? "—"}
                          </Field>

                          <Field label="Telepon Wali">
                            {link.parent?.phone ??
                              "Belum diisi"}
                          </Field>
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <EmptyState message="Belum ada akun orang tua yang dihubungkan dengan siswa ini." />
                )}
              </Card>

              {/* Achievement */}
              <Card
                icon={<Trophy size={18} />}
                title="Ringkasan Capaian Akademik"
              >
                <EmptyState message="Data nilai dan capaian akademik belum tersedia." />
              </Card>
            </div>
          </div>
        )}

        {/* Tab academic history */}
        {tab === 1 && (
          <div className="space-y-6">
            <Card
              icon={<CalendarDays size={18} />}
              title="Riwayat Penempatan Kelas"
            >
              {enrollmentHistory.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[600px] text-left text-sm">
                    <thead className="bg-surface text-xs text-neutral/70">
                      <tr>
                        <th className="p-3">Kelas</th>
                        <th className="p-3">
                          Tahun Ajaran
                        </th>
                        <th className="p-3">
                          Nomor Induk
                        </th>
                        <th className="p-3">
                          Tanggal Masuk
                        </th>
                        <th className="p-3">
                          Status
                        </th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-primary/10">
                      {enrollmentHistory.map(
                        (item) => (
                          <tr key={item.id}>
                            <td className="p-3 font-semibold">
                              {item.class?.name ?? "—"}
                            </td>

                            <td className="p-3">
                              {academicYearName(
                                item.class
                                  ?.academic_year_id
                              )}
                            </td>

                            <td className="p-3 font-mono">
                              {item.student_number ??
                                "—"}
                            </td>

                            <td className="p-3">
                              {formatDate(
                                item.enrolled_at
                              )}
                            </td>

                            <td className="p-3">
                              <span className={`${chip} ${
                                item.status === "active"
                                  ? "bg-secondary/15 text-emerald-800"
                                  : "bg-surface text-neutral/70"
                              }`}>
                                {enrollmentStatus[
                                  item.status
                                ] ?? item.status}
                              </span>
                            </td>
                          </tr>
                        )
                      )}
                    </tbody>
                  </table>
                </div>
              ) : (
                <EmptyState message="Belum ada riwayat penempatan kelas." />
              )}
            </Card>

            <Card
              icon={<BookOpen size={18} />}
              title="Riwayat Nilai"
            >
              <EmptyState message="Modul penilaian belum terintegrasi." />
            </Card>
          </div>
        )}

        {/* Tab attendance */}
        {tab === 2 && (
          <Card
            icon={<ClipboardCheck size={18} />}
            title="Rekapitulasi Presensi & Mutaba'ah"
          >
            <EmptyState message="Modul presensi dan Mutaba'ah sedang dikembangkan." />
          </Card>
        )}

        {/* Tab portfolio */}
        {tab === 3 && (
          <Card
            icon={<FolderOpen size={18} />}
            title="Portofolio & Tugas"
          >
            <EmptyState message="Modul tugas dan portofolio sedang dikembangkan." />
          </Card>
        )}
      </div>

      {/* Footer */}
      <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-primary/10 pt-4 text-xs text-neutral/60">
        <p>
          © 2026 MI Nashrul Fajar • SINfonia LMS
        </p>

        <p>
          Terakhir diperbarui:{" "}
          {formatDate(student.updated_at)}
        </p>
      </footer>
    </div>
  );
}
