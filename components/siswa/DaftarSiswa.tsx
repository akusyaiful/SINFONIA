
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  House,
  Search,
  FileSpreadsheet,
  Download,
  UserPlus,
  Users,
  UserX,
  ShieldCheck,
  FilterX,
  KeyRound,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Eye,
  Pencil,
  LoaderCircle,
  RefreshCw,
  UserCheck,
} from "lucide-react";
import ResetStudentPasswordModal from "./ResetStudentPasswordModal";
import StudentAccountStatusModal from "./StudentAccountStatusModal";

import type {
  Student,
  StudentMetadata,
  StudentMetadataResponse,
  StudentListResponse,
  StudentPagination,
} from "@/lib/siswa/types";

const outline =
  "inline-flex items-center gap-2 rounded-lg border border-primary/15 bg-white px-4 py-2.5 text-sm font-semibold hover:bg-primary/5 disabled:cursor-not-allowed disabled:opacity-40";

const selectStyle =
  "w-full appearance-none rounded-lg border border-primary/15 bg-white py-2.5 pl-3.5 pr-9 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20";

const iconBtn =
  "rounded-md p-1.5 text-neutral/70 hover:bg-primary/5 hover:text-primary disabled:cursor-not-allowed disabled:opacity-40";

const initialPagination: StudentPagination = {
  page: 1,
  per_page: 6,
  total: 0,
  total_pages: 1,
};

type SelectOption = {
  label: string;
  value: string;
};

function Select({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: SelectOption[];
  onChange: (value: string) => void;
}) {
  return (
    <label className="relative block">
      <span className="sr-only">{label}</span>

      <select
        className={selectStyle}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        {options.map((option) => (
          <option
            key={option.value}
            value={option.value}
          >
            {option.label}
          </option>
        ))}
      </select>

      <ChevronDown
        size={16}
        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-neutral/60"
      />
    </label>
  );
}

function StudentStatus({
  student,
}: {
  student: Student;
}) {
  if (!student.is_active) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-red-100 px-3 py-1.5 text-xs font-bold text-red-700">
        <span className="size-1.5 rounded-full bg-red-500" />
        Nonaktif
      </span>
    );
  }

  if (student.must_change_password) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1.5 text-xs font-bold text-amber-700">
        <span className="size-1.5 rounded-full bg-amber-500" />
        Password Sementara
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary/15 px-3 py-1.5 text-xs font-bold text-emerald-800">
      <span className="size-1.5 rounded-full bg-emerald-600" />
      Aktif
    </span>
  );
}

export default function DaftarSiswa() {
  // Data API
  const [students, setStudents] = useState<Student[]>([]);
  const [metadata, setMetadata] =
    useState<StudentMetadata | null>(null);

  const [pagination, setPagination] =
    useState<StudentPagination>(initialPagination);

  // Filter
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] =
    useState("");

  const [classId, setClassId] = useState("");
  const [accountStatus, setAccountStatus] =
    useState("");

  // Pagination
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(6);

  // Loading dan error
  const [loading, setLoading] = useState(true);
  const [metadataLoading, setMetadataLoading] =
    useState(true);

  const [error, setError] = useState<string | null>(null);
  const [metadataError, setMetadataError] =
    useState<string | null>(null);

  const [refreshKey, setRefreshKey] = useState(0);

  // Multi-selection
  const [selected, setSelected] = useState<string[]>([]);

  const [resetStudent, setResetStudent] = useState<Student | null>(null);
  const [statusStudent, setStatusStudent] = useState<Student | null>(null);

  // 1. Debounce pencarian
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 350);

    return () => clearTimeout(timer);
  }, [search]);

  // 2. Ambil metadata
  useEffect(() => {
    const controller = new AbortController();

    async function fetchMetadata() {
      setMetadataLoading(true);
      setMetadataError(null);

      try {
        const response = await fetch(
          "/api/siswa/metadata",
          {
            credentials: "same-origin",
            cache: "no-store",
            signal: controller.signal,
          }
        );

        const result: StudentMetadataResponse =
          await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message ||
              "Gagal memuat metadata siswa."
          );
        }

        if (!controller.signal.aborted) {
          setMetadata(result.data);
        }
      } catch (error) {
        if (controller.signal.aborted) return;

        setMetadataError(
          error instanceof Error
            ? error.message
            : "Terjadi kesalahan."
        );
      } finally {
        if (!controller.signal.aborted) {
          setMetadataLoading(false);
        }
      }
    }

    void fetchMetadata();

    return () => controller.abort();
  }, [refreshKey]);

  // 3. Ambil daftar siswa
  useEffect(() => {
    const controller = new AbortController();

    async function fetchStudents() {
      setLoading(true);
      setError(null);

      try {
        const params = new URLSearchParams({
          page: String(page),
          per_page: String(perPage),
        });

        if (debouncedSearch) {
          params.set("search", debouncedSearch);
        }

        if (classId) {
          params.set("class_id", classId);
          params.set("status", "active");
        }

        if (accountStatus) {
          params.set("is_active", accountStatus);
        }

        const response = await fetch(
          `/api/siswa?${params.toString()}`,
          {
            credentials: "same-origin",
            cache: "no-store",
            signal: controller.signal,
          }
        );

        const result: StudentListResponse =
          await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message ||
              "Gagal mengambil daftar siswa."
          );
        }

        if (!controller.signal.aborted) {
          setStudents(result.data);
          setPagination(result.pagination);
          setSelected([]);
        }
      } catch (error) {
        if (controller.signal.aborted) return;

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

    void fetchStudents();

    return () => controller.abort();
  }, [
    debouncedSearch,
    classId,
    accountStatus,
    page,
    perPage,
    refreshKey,
  ]);

  // 4. Reset filter
  function resetFilters() {
    setSearch("");
    setDebouncedSearch("");
    setClassId("");
    setAccountStatus("");
    setPage(1);
    setSelected([]);
  }

  // 5. Multi-selection
  const allSelected =
    students.length > 0 &&
    students.every((student) =>
      selected.includes(student.id)
    );

  function toggleStudent(id: string) {
    setSelected((previous) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id]
    );
  }

  function toggleAll() {
    setSelected(
      allSelected
        ? []
        : students.map((student) => student.id)
    );
  }

  // 6. Statistik
  const statistics = [
    {
      label: "Total Terdaftar",
      value: metadata?.statistics.total,
      icon: Users,
      unit: "Santri",
    },
    {
      label: "Akun Aktif",
      value: metadata?.statistics.active,
      icon: ShieldCheck,
      unit: "Akun",
    },
    {
      label: "Akun Nonaktif",
      value: metadata?.statistics.inactive,
      icon: UserX,
      unit: "Akun",
    },
    {
      label: "Password Sementara",
      value:
        metadata?.statistics.must_change_password,
      icon: KeyRound,
      unit: "Akun",
    },
  ];

  // 7. Pilihan kelas
  const classOptions: SelectOption[] = [
    {
      label: "Semua Kelas",
      value: "",
    },
    ...(metadata?.classes ?? [])
      .filter(
        (item) =>
          item.academic_year_id ===
          metadata?.active_academic_year?.id
      )
      .map((item) => ({
        label: item.name,
        value: item.id,
      })),
  ];

  const firstRow =
    pagination.total === 0
      ? 0
      : (pagination.page - 1) *
          pagination.per_page +
        1;

  const lastRow = Math.min(
    pagination.page * pagination.per_page,
    pagination.total
  );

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
        <span>Manajemen Pengguna</span>
        <span>/</span>

        <span className="font-semibold text-primary">
          Data Siswa
        </span>
      </nav>

      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-lg">
          <h1 className="font-heading text-3xl font-extrabold">
            Manajemen Data Siswa
          </h1>

          <p className="mt-2 text-neutral/80">
            Kelola basis data santri, rombongan
            belajar, status akun, dan relasi wali
            murid MI Nashrul Fajar.
          </p>
        </div>

        <div className="flex flex-wrap justify-end gap-3">
          <button
            type="button"
            disabled
            className={outline}
            title="Fitur sedang dikembangkan"
          >
            <FileSpreadsheet size={16} />
            Impor Massal
          </button>

          <button
            type="button"
            disabled
            className={outline}
            title="Fitur sedang dikembangkan"
          >
            <Download size={16} />
            Ekspor Data
          </button>

          <Link
            href="/admin/pengguna/siswa/tambah"
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white hover:bg-primary-dark"
          >
            <UserPlus size={16} />
            Tambah Siswa Baru
          </Link>
        </div>
      </div>

      {/* Statistik */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statistics.map((item) => {
          const Icon = item.icon;

          return (
            <article
              key={item.label}
              className="flex items-center gap-4 rounded-2xl border border-primary/10 bg-white p-4 shadow-sm"
            >
              <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-tertiary/15 text-primary">
                <Icon size={20} />
              </span>

              <div>
                <p className="text-xs font-bold uppercase tracking-wide text-neutral/60">
                  {item.label}
                </p>

                <p className="font-heading text-lg font-extrabold">
                  {metadataLoading
                    ? "..."
                    : item.value ?? "—"}{" "}
                  {item.unit}
                </p>
              </div>
            </article>
          );
        })}
      </section>

      {metadataError && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          {metadataError}
        </div>
      )}

      {/* Filter */}
      <section className="rounded-2xl border border-primary/10 bg-white p-5 shadow-sm">
        <div className="grid gap-3 md:grid-cols-[1fr_200px_170px_auto]">
          {/* Search */}
          <label className="relative block">
            <span className="sr-only">
              Cari siswa
            </span>

            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral/50"
            />

            <input
              value={search}
              maxLength={100}
              onChange={(e) => {
                setSearch(e.target.value);
              }}
              placeholder="Cari nama atau email siswa..."
              className="w-full rounded-lg border border-primary/15 bg-white py-2.5 pl-10 pr-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </label>

          {/* Kelas */}
          <Select
            label="Kelas"
            value={classId}
            options={classOptions}
            onChange={(value) => {
              setClassId(value);
              setPage(1);
            }}
          />

          {/* Status akun */}
          <Select
            label="Status akun"
            value={accountStatus}
            options={[
              {
                label: "Semua Status",
                value: "",
              },
              {
                label: "Akun Aktif",
                value: "true",
              },
              {
                label: "Akun Nonaktif",
                value: "false",
              },
            ]}
            onChange={(value) => {
              setAccountStatus(value);
              setPage(1);
            }}
          />

          <div className="flex gap-2">
            <button
              type="button"
              aria-label="Reset filter"
              onClick={resetFilters}
              className={outline}
            >
              <FilterX size={16} />
            </button>

            <button
              type="button"
              aria-label="Muat ulang data"
              disabled={loading || metadataLoading}
              onClick={() => {
                setRefreshKey((value) => value + 1);
              }}
              className={outline}
            >
              <RefreshCw
                size={16}
                className={
                  loading ? "animate-spin" : ""
                }
              />
            </button>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-primary/10 pt-3 text-xs">
          <p className="text-neutral/70">
            Tahun ajaran aktif:{" "}
            <b className="text-primary">
              {metadata?.active_academic_year?.name ??
                "Belum tersedia"}
            </b>
          </p>

          <p className="text-neutral/70">
            Ditemukan{" "}
            <b className="text-neutral">
              {loading || error
                ? "—"
                : pagination.total}
            </b>{" "}
            siswa
          </p>
        </div>
      </section>

      {/* Tabel */}
      <section className="overflow-hidden rounded-2xl border border-primary/10 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left text-sm">
            <thead className="bg-tertiary/10 text-xs font-bold uppercase tracking-wide text-neutral/70">
              <tr>
                <th className="w-12 px-4 py-3">
                  <input
                    type="checkbox"
                    aria-label="Pilih semua siswa"
                    checked={allSelected}
                    disabled={
                      loading ||
                      !!error ||
                      students.length === 0
                    }
                    onChange={toggleAll}
                    className="size-4 accent-primary"
                  />
                </th>

                <th className="px-3 py-3">
                  Identitas Siswa
                </th>

                <th className="px-3 py-3">
                  Kelas & Rombel
                </th>

                <th className="px-3 py-3">
                  Wali Murid
                </th>

                <th className="px-3 py-3">
                  Status Akun
                </th>

                <th className="px-3 py-3 text-center">
                  Aksi
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-primary/10">
              {/* Loading */}
              {loading && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-12 text-center text-neutral/60"
                  >
                    <LoaderCircle
                      size={24}
                      className="mx-auto mb-3 animate-spin"
                    />

                    Memuat data siswa...
                  </td>
                </tr>
              )}

              {/* Error */}
              {!loading && error && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-10 text-center text-red-600"
                  >
                    {error}

                    <button
                      type="button"
                      onClick={() =>
                        setRefreshKey(
                          (value) => value + 1
                        )
                      }
                      className="mx-auto mt-3 block font-semibold text-primary hover:underline"
                    >
                      Coba lagi
                    </button>
                  </td>
                </tr>
              )}

              {/* Empty state */}
              {!loading &&
                !error &&
                students.length === 0 && (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-4 py-12 text-center text-neutral/60"
                    >
                      Tidak ada siswa yang ditemukan.
                    </td>
                  </tr>
                )}

              {/* Data siswa */}
              {!loading &&
                !error &&
                students.map((student) => {
                  const enrollments =
                    student.enrollments.filter(
                      (item) =>
                        item.status === "active" &&
                        item.class?.academic_year_id ===
                          metadata?.active_academic_year
                            ?.id
                    );

                  const enrollment = enrollments.find(
                    (item) =>
                      !classId ||
                      item.class_id === classId
                  );

                  const initials = student.full_name
                    .trim()
                    .split(/\s+/)
                    .filter(Boolean)
                    .slice(0, 2)
                    .map((word) =>
                      word.charAt(0).toUpperCase()
                    )
                    .join("");

                  return (
                    <tr
                      key={student.id}
                      className="hover:bg-surface/60"
                    >
                      {/* Checkbox */}
                      <td className="px-4 py-4">
                        <input
                          type="checkbox"
                          aria-label={`Pilih ${student.full_name}`}
                          checked={selected.includes(
                            student.id
                          )}
                          onChange={() =>
                            toggleStudent(student.id)
                          }
                          className="size-4 accent-primary"
                        />
                      </td>

                      {/* Identitas */}
                      <td className="px-3 py-4">
                        <div className="flex items-center gap-3">
                          <span className="grid size-11 shrink-0 place-items-center rounded-full bg-primary/10 text-sm font-bold text-primary">
                            {initials || "S"}
                          </span>

                          <div>
                            <p className="font-bold">
                              {student.full_name}
                            </p>

                            <p className="mt-0.5 text-xs text-neutral/70">
                              {student.email ?? "—"}
                            </p>

                            <p className="mt-0.5 text-xs text-neutral/70">
                              No. Induk:{" "}
                              {enrollment
                                ?.student_number ??
                                "—"}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Kelas */}
                      <td className="px-3 py-4">
                        {enrollment?.class ? (
                          <span className="rounded-full bg-tertiary/15 px-2.5 py-1 text-xs font-bold text-primary">
                            {enrollment.class.name}
                          </span>
                        ) : (
                          <span className="text-xs text-neutral/60">
                            Belum ditempatkan
                          </span>
                        )}
                      </td>

                      {/* Wali murid */}
                      <td className="px-3 py-4">
                        {student.parents?.length ? (
                          <div className="space-y-2">
                            {student.parents.map(
                              (link) => (
                                <div key={link.id}>
                                  <p className="font-semibold">
                                    {link.parent
                                      ?.full_name ??
                                      "—"}
                                  </p>

                                  <p className="mt-0.5 text-xs text-neutral/60">
                                    {link.relationship ??
                                      "Wali"}
                                  </p>

                                  {link.parent?.phone && (
                                    <p className="text-xs text-neutral/70">
                                      {link.parent.phone}
                                    </p>
                                  )}
                                </div>
                              )
                            )}
                          </div>
                        ) : (
                          <span className="text-xs text-neutral/60">
                            Belum terhubung
                          </span>
                        )}
                      </td>

                      {/* Status */}
                      <td className="px-3 py-4">
                        <StudentStatus
                          student={student}
                        />
                      </td>

                      {/* Aksi */}
                      <td className="px-3 py-4">
                        <div className="flex items-center justify-center gap-1">
                          <Link
                            href={`/admin/pengguna/siswa/${student.id}`}
                            aria-label={`Lihat detail ${student.full_name}`}
                            title="Lihat Detail Siswa"
                            className={iconBtn}
                          >
                            <Eye size={17} />
                          </Link>

                          <Link
                            href={`/admin/pengguna/siswa/${student.id}/edit`}
                            aria-label={`Ubah data ${student.full_name}`}
                            title="Edit Siswa"
                            className={iconBtn}
                          >
                            <Pencil size={17} />
                          </Link>

                          <button
                            type="button"
                            onClick={() => setResetStudent(student)}
                            aria-label={`Reset password ${student.full_name}`}
                            title="Reset Kata Sandi"
                            className={iconBtn}
                          >
                            <KeyRound size={17} />
                          </button>

                          <button
                            type="button"
                            onClick={() => setStatusStudent(student)}
                            aria-label={
                              student.is_active
                                ? `Nonaktifkan akun ${student.full_name}`
                                : `Aktifkan akun ${student.full_name}`
                            }
                            title={
                              student.is_active
                                ? "Nonaktifkan Akun"
                                : "Aktifkan Akun"
                            }
                            className={`${iconBtn} ${
                              student.is_active
                                ? "text-red-600 hover:bg-red-50 hover:text-red-700"
                                : "text-emerald-600 hover:bg-emerald-50 hover:text-emerald-700"
                            }`}
                          >
                            {student.is_active ? (
                              <UserX size={17} />
                            ) : (
                              <UserCheck size={17} />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-primary/10 px-5 py-4 text-sm">
          <div className="flex flex-wrap items-center gap-4 text-neutral/80">
            <p>
              {loading || error ? (
                "Menunggu data"
              ) : (
                <>
                  Menampilkan{" "}
                  <b>
                    {firstRow} - {lastRow}
                  </b>{" "}
                  dari <b>{pagination.total}</b> siswa
                </>
              )}
            </p>

            <label className="flex items-center gap-2 text-xs">
              Baris per halaman:

              <select
                value={perPage}
                onChange={(e) => {
                  setPerPage(Number(e.target.value));
                  setPage(1);
                }}
                className="rounded-md border border-primary/15 bg-white px-2 py-1 text-sm"
              >
                {[6, 12, 24, 48].map((number) => (
                  <option
                    key={number}
                    value={number}
                  >
                    {number}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="flex items-center gap-2 text-sm font-semibold">
            <button
              type="button"
              disabled={
                page <= 1 || loading || !!error
              }
              onClick={() =>
                setPage((value) =>
                  Math.max(1, value - 1)
                )
              }
              className="inline-flex items-center gap-1 rounded-md border border-primary/10 px-3 py-1.5 hover:bg-primary/5 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft size={14} />
              Sebelumnya
            </button>

            <span className="rounded-md bg-primary px-3 py-1.5 text-white">
              {page} / {pagination.total_pages}
            </span>

            <button
              type="button"
              disabled={
                page >= pagination.total_pages ||
                loading ||
                !!error
              }
              onClick={() =>
                setPage((value) => value + 1)
              }
              className="inline-flex items-center gap-1 rounded-md border border-primary/10 px-3 py-1.5 hover:bg-primary/5 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Selanjutnya
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      </section>

      {/* Multi-selection info */}
      {selected.length > 0 && !loading && !error && (
        <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-primary/15 bg-tertiary/10 p-4">
          <div>
            <p className="font-heading font-bold text-primary">
              {selected.length} siswa dipilih
            </p>

            <p className="mt-1 text-sm text-neutral/70">
              Aksi massal akan tersedia pada tahap
              pengembangan berikutnya.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setSelected([])}
            className={outline}
          >
            Batalkan Pilihan
          </button>
        </section>
      )}

      {resetStudent && (
        <ResetStudentPasswordModal
          key={resetStudent.id}
          student={resetStudent}
          onClose={() => setResetStudent(null)}
          onSuccess={() => {
            setRefreshKey((value) => value + 1);
          }}
        />
      )}

      {statusStudent && (
        <StudentAccountStatusModal
          key={statusStudent.id}
          student={statusStudent}
          onClose={() => setStatusStudent(null)}
          onSuccess={() => {
            setRefreshKey((value) => value + 1);
          }}
        />
      )}
    </div>
  );
}
