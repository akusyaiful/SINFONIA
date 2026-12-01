
"use client";

import {
  useEffect,
  useRef,
  useState,
} from "react";

import {
  KeyRound,
  X,
  AlertTriangle,
  LoaderCircle,
  ShieldCheck,
  Copy,
  Check,
} from "lucide-react";

import type {
  Student,
  ResetStudentPasswordResponse,
} from "@/lib/siswa/types";

type Props = {
  student: Pick<
    Student,
    "id" | "full_name" | "email"
  >;
  onClose: () => void;
  onSuccess: () => void;
};

const outline =
  "inline-flex items-center justify-center gap-2 rounded-lg border border-primary/15 bg-white px-4 py-2.5 text-sm font-semibold hover:bg-primary/5 disabled:cursor-not-allowed disabled:opacity-50";

export default function ResetStudentPasswordModal({
  student,
  onClose,
  onSuccess,
}: Props) {
  const dialogRef =
    useRef<HTMLDialogElement>(null);

  const submittingRef = useRef(false);

  const [submitting, setSubmitting] =
    useState(false);

  const [temporaryPassword, setTemporaryPassword] =
    useState<string | null>(null);

  const [error, setError] =
    useState<string | null>(null);

  const [copied, setCopied] =
    useState(false);

  const [uncertain, setUncertain] =
    useState(false);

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

    const shouldRefresh =
      temporaryPassword !== null || uncertain;

    // Hapus password sementara dari state
    setTemporaryPassword(null);
    setCopied(false);

    if (shouldRefresh) {
      onSuccess();
    }

    onClose();
  }

  // 3. Reset password melalui API
  async function handleResetPassword() {
    if (
      submittingRef.current ||
      temporaryPassword ||
      uncertain
    ) {
      return;
    }

    submittingRef.current = true;

    setSubmitting(true);
    setError(null);
    setCopied(false);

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
            reset_password: true,
          }),
        }
      );

      const result: ResetStudentPasswordResponse | null =
        await response.json().catch(() => null);

      if (!result || response.status >= 500) {
        setUncertain(true);

        throw new Error(
          "Status reset password belum dapat dipastikan. Tutup modal dan periksa kembali akun siswa sebelum melakukan reset ulang."
        );
      }

      if (!response.ok || !result.success) {
        throw new Error(
          result.message ||
            "Gagal mereset kata sandi siswa."
        );
      }

      if (
        !result.temporary_password ||
        result.data?.must_change_password !== true
      ) {
        setUncertain(true);

        throw new Error(
          "Reset password belum dapat diverifikasi. Periksa kembali status akun siswa."
        );
      }

      setTemporaryPassword(
        result.temporary_password
      );
    } catch (error) {
      if (error instanceof TypeError) {
        setUncertain(true);

        setError(
          "Koneksi terputus. Password mungkin sudah berubah. Periksa akun siswa sebelum melakukan reset ulang."
        );
      } else {
        setError(
          error instanceof Error
            ? error.message
            : "Terjadi kesalahan saat reset password."
        );
      }
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  }

  // 4. Salin password sementara
  async function handleCopy() {
    if (!temporaryPassword) return;

    try {
      await navigator.clipboard.writeText(
        temporaryPassword
      );

      setCopied(true);
      setError(null);
    } catch {
      setError(
        "Gagal menyalin otomatis. Silakan salin password secara manual."
      );
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="reset-password-title"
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
              temporaryPassword
                ? "bg-secondary/15 text-emerald-700"
                : "bg-amber-100 text-amber-700"
            }`}
          >
            {temporaryPassword ? (
              <ShieldCheck size={23} />
            ) : (
              <KeyRound size={23} />
            )}
          </span>

          <div>
            <h2
              id="reset-password-title"
              className="font-heading text-lg font-extrabold"
            >
              {temporaryPassword
                ? "Password Berhasil Direset"
                : "Reset Kata Sandi Siswa"}
            </h2>

            <p className="mt-1 text-xs text-neutral/70">
              {temporaryPassword
                ? "Password sementara telah dibuat."
                : "Kelola keamanan akses akun siswa."}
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
        </div>

        {/* Confirmation state */}
        {!temporaryPassword && (
          <>
            <p className="text-sm leading-relaxed">
              Apakah Anda yakin ingin mereset
              kata sandi siswa ini?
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
                    Kata sandi lama tidak dapat
                    digunakan untuk login kembali.
                  </li>

                  <li>
                    Sistem akan menghasilkan
                    kata sandi sementara.
                  </li>

                  <li>
                    Siswa wajib mengganti kata
                    sandi setelah login berikutnya.
                  </li>
                </ul>
              </div>
            </div>
          </>
        )}

        {/* Success state */}
        {temporaryPassword && (
          <>
            <div className="flex items-start gap-3 rounded-xl border border-secondary/30 bg-secondary/10 p-4 text-sm text-emerald-800">
              <ShieldCheck
                size={20}
                className="mt-0.5 shrink-0"
              />

              <div>
                <p className="font-bold">
                  Reset password berhasil
                </p>

                <p className="mt-1 text-xs leading-relaxed">
                  Siswa wajib menggunakan password
                  sementara untuk login berikutnya
                  dan membuat password baru.
                </p>
              </div>
            </div>

            {/* Temporary password */}
            <div className="space-y-2">
              <label
                htmlFor="student-temporary-password"
                className="text-sm font-semibold"
              >
                Kata Sandi Sementara
              </label>

              <div className="flex gap-2">
                <input
                  id="student-temporary-password"
                  type="text"
                  readOnly
                  autoComplete="off"
                  spellCheck={false}
                  value={temporaryPassword}
                  onFocus={(event) =>
                    event.currentTarget.select()
                  }
                  className="min-w-0 flex-1 rounded-lg border border-primary/20 bg-surface px-4 py-3 font-mono text-base font-bold tracking-wider text-primary outline-none focus:ring-2 focus:ring-primary/20"
                />

                <button
                  type="button"
                  onClick={handleCopy}
                  aria-label="Salin password sementara"
                  className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-lg px-4 text-sm font-semibold text-white ${
                    copied
                      ? "bg-emerald-600"
                      : "bg-primary hover:bg-primary-dark"
                  }`}
                >
                  {copied ? (
                    <Check size={17} />
                  ) : (
                    <Copy size={17} />
                  )}

                  {copied ? "Disalin" : "Salin"}
                </button>
              </div>

              <p
                aria-live="polite"
                className="text-xs text-neutral/70"
              >
                {copied
                  ? "Password berhasil disalin."
                  : "Salin password sebelum menutup modal."}
              </p>
            </div>

            <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-relaxed text-amber-800">
              <AlertTriangle
                size={17}
                className="mt-0.5 shrink-0"
              />

              <p>
                Password sementara hanya ditampilkan
                pada modal ini. Sampaikan secara
                pribadi kepada siswa atau wali murid.
              </p>
            </div>
          </>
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
        {!temporaryPassword ? (
          <>
            <button
              type="button"
              onClick={handleClose}
              disabled={submitting}
              className={outline}
            >
              {uncertain ? "Tutup" : "Batal"}
            </button>

            {!uncertain && (
              <button
                type="button"
                disabled={submitting}
                onClick={handleResetPassword}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-50"
              >
                {submitting ? (
                  <LoaderCircle
                    size={17}
                    className="animate-spin"
                  />
                ) : (
                  <KeyRound size={17} />
                )}

                {submitting
                  ? "Mereset Password..."
                  : "Reset Password"}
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
