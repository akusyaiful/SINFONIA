
"use client";

import {
  useEffect,
  useRef,
  useState,
} from "react";

import {
  UserCheck,
  UserX,
  X,
  AlertTriangle,
  LoaderCircle,
  ShieldCheck,
  Check,
} from "lucide-react";

import type {
  Student,
  UpdateStudentStatusResponse,
} from "@/lib/siswa/types";

type Props = {
  student: Pick<
    Student,
    "id" | "full_name" | "email" | "is_active"
  >;
  onClose: () => void;
  onSuccess: () => void;
};

const outline =
  "inline-flex items-center justify-center gap-2 rounded-lg border border-primary/15 bg-white px-4 py-2.5 text-sm font-semibold hover:bg-primary/5 disabled:cursor-not-allowed disabled:opacity-50";

export default function StudentAccountStatusModal({
  student,
  onClose,
  onSuccess,
}: Props) {
  const dialogRef =
    useRef<HTMLDialogElement>(null);

  const submittingRef = useRef(false);

  const [submitting, setSubmitting] =
    useState(false);

  const [success, setSuccess] =
    useState(false);

  const [uncertain, setUncertain] =
    useState(false);

  const [error, setError] =
    useState<string | null>(null);

  // Tentukan status yang akan diterapkan
  const nextActive = !student.is_active;

  const ActionIcon = nextActive
    ? UserCheck
    : UserX;

  const actionLabel = nextActive
    ? "Aktifkan Akun"
    : "Nonaktifkan Akun";

  // 1. Buka native dialog
  useEffect(() => {
    const dialog = dialogRef.current;

    if (dialog && !dialog.open) {
      dialog.showModal();
    }

    return () => {
      if (dialog?.open) {
        dialog.close();
      }
    };
  }, []);

  // 2. Tutup modal
  function handleClose() {
    if (submittingRef.current) return;

    if (success || uncertain) {
      onSuccess();
    }

    onClose();
  }

  // 3. Perbarui status akun
  async function handleUpdateStatus() {
    if (
      submittingRef.current ||
      success ||
      uncertain
    ) {
      return;
    }

    submittingRef.current = true;

    setSubmitting(true);
    setError(null);

    try {
      const response = await fetch(
        `/api/siswa/${encodeURIComponent(student.id)}`,
        {
          method: "PATCH",

          headers: {
            "Content-Type": "application/json",
          },

          credentials: "same-origin",
          cache: "no-store",

          body: JSON.stringify({
            is_active: nextActive,
          }),
        }
      );

      const result: UpdateStudentStatusResponse | null =
        await response.json().catch(() => null);

      if (!result || response.status >= 500) {
        setUncertain(true);

        throw new Error(
          "Status perubahan akun belum dapat dipastikan. Tutup modal untuk memuat ulang data siswa."
        );
      }

      if (!response.ok || !result.success) {
        throw new Error(
          result.message ||
            "Gagal memperbarui status akun siswa."
        );
      }

      // Pastikan status hasil API sesuai permintaan
      if (
        !result.data ||
        result.data.is_active !== nextActive
      ) {
        setUncertain(true);

        throw new Error(
          "Status akun belum dapat diverifikasi."
        );
      }

      setSuccess(true);
    } catch (error) {
      if (error instanceof TypeError) {
        setUncertain(true);

        setError(
          "Koneksi terputus. Tutup modal dan periksa kembali status akun siswa."
        );
      } else {
        setError(
          error instanceof Error
            ? error.message
            : "Terjadi kesalahan."
        );
      }
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="student-account-status-title"
      onCancel={(event) => {
        event.preventDefault();
        handleClose();
      }}
      className="fixed inset-0 m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-2xl border border-primary/10 bg-white p-0 text-neutral shadow-2xl backdrop:bg-black/50 backdrop:backdrop-blur-sm"
    >
      {/* Header */}
      <header className="flex items-start justify-between gap-4 border-b border-primary/10 px-6 py-5">
        <div className="flex items-start gap-3">
          <span
            className={`grid size-11 shrink-0 place-items-center rounded-xl ${
              success || nextActive
                ? "bg-secondary/15 text-emerald-700"
                : "bg-red-100 text-red-700"
            }`}
          >
            {success ? (
              <ShieldCheck size={23} />
            ) : (
              <ActionIcon size={23} />
            )}
          </span>

          <div>
            <h2
              id="student-account-status-title"
              className="font-heading text-lg font-extrabold"
            >
              {success
                ? nextActive
                  ? "Akun Berhasil Diaktifkan"
                  : "Akun Berhasil Dinonaktifkan"
                : actionLabel}
            </h2>

            <p className="mt-1 text-xs text-neutral/70">
              Kelola status akses portal siswa.
            </p>
          </div>
        </div>

        <button
          type="button"
          disabled={submitting}
          onClick={handleClose}
          aria-label="Tutup modal"
          className="rounded-lg p-1.5 text-neutral/60 hover:bg-primary/5 hover:text-primary disabled:opacity-40"
        >
          <X size={20} />
        </button>
      </header>

      {/* Content */}
      <div className="space-y-5 p-6">
        {/* Informasi siswa */}
        <div className="rounded-xl border border-primary/10 bg-surface p-4">
          <p className="text-xs font-bold uppercase tracking-wide text-neutral/60">
            Akun Siswa
          </p>

          <p className="mt-1 font-heading text-base font-bold">
            {student.full_name}
          </p>

          <p className="mt-1 break-all text-sm text-neutral/70">
            {student.email ?? "Email tidak tersedia"}
          </p>

          <div className="mt-3">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
                (success
                  ? nextActive
                  : student.is_active)
                  ? "bg-secondary/15 text-emerald-800"
                  : "bg-red-100 text-red-700"
              }`}
            >
              <span className="size-1.5 rounded-full bg-current" />

              {(success
                ? nextActive
                : student.is_active)
                ? "Akun Aktif"
                : "Akun Nonaktif"}
            </span>
          </div>
        </div>

        {/* Konfirmasi aktivasi */}
        {!success && nextActive && (
          <>
            <p className="text-sm leading-relaxed">
              Apakah Anda yakin ingin mengaktifkan
              kembali akun siswa ini?
            </p>

            <div className="flex items-start gap-3 rounded-xl border border-secondary/30 bg-secondary/10 p-4 text-sm text-emerald-800">
              <UserCheck
                size={20}
                className="mt-0.5 shrink-0"
              />

              <div>
                <p className="font-bold">
                  Aktivasi Akun
                </p>

                <ul className="mt-2 list-disc space-y-1.5 pl-4 text-xs leading-relaxed">
                  <li>
                    Siswa dapat mengakses portal
                    kembali.
                  </li>

                  <li>
                    Kata sandi yang sebelumnya
                    digunakan tidak berubah.
                  </li>

                  <li>
                    Data akademik dan riwayat siswa
                    tetap tersimpan.
                  </li>
                </ul>
              </div>
            </div>
          </>
        )}

        {/* Konfirmasi deaktivasi */}
        {!success && !nextActive && (
          <>
            <p className="text-sm leading-relaxed">
              Apakah Anda yakin ingin menonaktifkan
              akun siswa ini?
            </p>

            <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
              <AlertTriangle
                size={20}
                className="mt-0.5 shrink-0"
              />

              <div>
                <p className="font-bold">
                  Perhatian
                </p>

                <ul className="mt-2 list-disc space-y-1.5 pl-4 text-xs leading-relaxed">
                  <li>
                    Siswa tidak diizinkan mengakses
                    portal selama akun nonaktif.
                  </li>

                  <li>
                    Data nilai, presensi, kelas,
                    dan tugas tidak dihapus.
                  </li>

                  <li>
                    Akun dapat diaktifkan kembali
                    oleh administrator.
                  </li>
                </ul>
              </div>
            </div>
          </>
        )}

        {/* Success state */}
        {success && (
          <div className="flex items-start gap-3 rounded-xl border border-secondary/30 bg-secondary/10 p-4 text-sm text-emerald-800">
            <ShieldCheck
              size={20}
              className="mt-0.5 shrink-0"
            />

            <div>
              <p className="font-bold">
                Status akun berhasil diperbarui
              </p>

              <p className="mt-1 text-xs leading-relaxed">
                {nextActive
                  ? "Siswa sudah dapat menggunakan akun untuk mengakses portal kembali."
                  : "Akses akun siswa telah dinonaktifkan tanpa menghapus data akademik."}
              </p>
            </div>
          </div>
        )}

        {/* Error state */}
        {error && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            {error}
          </div>
        )}
      </div>

      {/* Footer */}
      <footer className="flex flex-wrap justify-end gap-3 border-t border-primary/10 bg-surface px-6 py-4">
        {!success ? (
          <>
            <button
              type="button"
              disabled={submitting}
              onClick={handleClose}
              className={outline}
            >
              {uncertain ? "Tutup" : "Batal"}
            </button>

            {!uncertain && (
              <button
                type="button"
                disabled={submitting}
                onClick={handleUpdateStatus}
                className={`inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50 ${
                  nextActive
                    ? "bg-primary hover:bg-primary-dark"
                    : "bg-red-600 hover:bg-red-700"
                }`}
              >
                {submitting ? (
                  <LoaderCircle
                    size={17}
                    className="animate-spin"
                  />
                ) : (
                  <ActionIcon size={17} />
                )}

                {submitting
                  ? "Memproses..."
                  : actionLabel}
              </button>
            )}
          </>
        ) : (
          <button
            type="button"
            onClick={handleClose}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-dark"
          >
            <Check size={17} />
            Selesai
          </button>
        )}
      </footer>
    </dialog>
  );
}
