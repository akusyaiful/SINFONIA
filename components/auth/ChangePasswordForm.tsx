
"use client";

import {
  useRef,
  useState,
  type FormEvent,
} from "react";

import {
  EyeOff,
  LoaderCircle,
} from "lucide-react";

import ChangePasswordIcon from "./ChangePasswordIcon";

type ChangePasswordResponse = {
  success: boolean;
  message?: string;
  data?: {
    must_change_password: boolean;
  };
};

const inputClass =
  "h-[42px] w-full rounded-lg border bg-white px-[45px] font-heading text-sm text-ink outline-none placeholder:text-ink-subtle focus:ring-2 focus:ring-[#17418f]/20 disabled:opacity-60";

function PasswordInput({
  id,
  value,
  onChange,
  confirmation = false,
  matched = false,
  disabled,
}: {
  id: string;
  value: string;
  onChange: (value: string) => void;
  confirmation?: boolean;
  matched?: boolean;
  disabled: boolean;
}) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="relative">
      <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-[14px]">
        <ChangePasswordIcon
          name={confirmation ? "confirm" : "password"}
        />
      </span>

      <input
        id={id}
        name={id}
        type={visible ? "text" : "password"}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        autoComplete="new-password"
        placeholder={
          confirmation
            ? "Ulangi kata sandi baru"
            : "Masukkan kata sandi baru"
        }
        minLength={8}
        maxLength={72}
        required
        disabled={disabled}
        className={`${inputClass} ${
          confirmation && matched
            ? "border-[#006b57]"
            : "border-[#c4c6d3] focus:border-[#17418f]"
        }`}
      />

      <button
        type="button"
        disabled={disabled}
        onClick={() => setVisible((v) => !v)}
        aria-label={
          visible
            ? "Sembunyikan kata sandi"
            : "Tampilkan kata sandi"
        }
        aria-pressed={visible}
        className="absolute inset-y-0 right-0 flex items-center rounded-lg px-[14px] text-[#747782]"
      >
        {visible ? (
          <EyeOff size={18} />
        ) : (
          <ChangePasswordIcon name="visibility" />
        )}
      </button>
    </div>
  );
}

export default function ChangePasswordForm() {
  const [newPassword, setNewPassword] =
    useState("");

  const [confirmPassword, setConfirmPassword] =
    useState("");

  const [showAlert, setShowAlert] =
    useState(true);

  const [pending, setPending] = useState(false);

  const [loggingOut, setLoggingOut] =
    useState(false);

  const [error, setError] =
    useState<string | null>(null);

  const busyRef = useRef(false);

  const busy = pending || loggingOut;

  // Validasi password
  const passwordBytes =
    new TextEncoder().encode(newPassword).length;

  const validPassword =
    newPassword.length >= 8 &&
    passwordBytes <= 72 &&
    newPassword.trim().length > 0;

  const passwordsMatch =
    confirmPassword.length > 0 &&
    newPassword === confirmPassword;

  // Submit perubahan password
  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (busyRef.current) return;

    setError(null);

    if (!validPassword) {
      setError(
        "Kata sandi minimal 8 karakter dan maksimal 72 byte."
      );
      return;
    }

    if (!passwordsMatch) {
      setError(
        "Konfirmasi kata sandi tidak cocok."
      );
      return;
    }

    busyRef.current = true;
    setPending(true);

    try {
      const response = await fetch(
        "/api/auth/change-password",
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
          },

          credentials: "same-origin",
          cache: "no-store",

          body: JSON.stringify({
            newPassword,
            confirmPassword,
          }),
        }
      );

      const result: ChangePasswordResponse | null =
        await response.json().catch(() => null);

      if (response.status === 401) {
        window.location.replace("/login");
        return;
      }

      if (
        !response.ok ||
        !result?.success ||
        result.data?.must_change_password !== false
      ) {
        throw new Error(
          result?.message ||
            "Gagal mengganti kata sandi."
        );
      }

      // Bersihkan password dari state
      setNewPassword("");
      setConfirmPassword("");

      // Proxy menentukan dashboard berdasarkan role
      window.location.replace("/");
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Terjadi kesalahan pada server."
      );

      busyRef.current = false;
      setPending(false);
    }
  }

  // Batalkan dan kembali ke login
  async function handleLogout() {
    if (busyRef.current) return;

    busyRef.current = true;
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
          result.message ||
            "Gagal keluar dari akun."
        );
      }

      window.location.replace("/login");
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Gagal keluar dari akun."
      );

      busyRef.current = false;
      setLoggingOut(false);
    }
  }

  return (
    <div className="flex w-full max-w-[540px] flex-col gap-4">
      {/* Alert first login */}
      {showAlert && (
        <div
          role="status"
          className="flex items-start justify-between gap-3 rounded-lg border border-[#006b57] border-l-4 bg-white py-[17px] pl-5 pr-[17px] shadow-sm"
        >
          <div className="flex items-start gap-3">
            <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-[#7ff4d5]/40">
              <ChangePasswordIcon name="verified" />
            </span>

            <div className="space-y-0.5">
              <h2 className="font-ui text-sm font-semibold leading-5 text-ink">
                Aktivasi Keamanan Akun
              </h2>

              <p className="font-heading text-xs leading-[18px] text-ink-muted">
                Anda berhasil masuk menggunakan kata
                sandi sementara. Silakan buat kata
                sandi baru untuk melanjutkan.
              </p>
            </div>
          </div>

          <button
            type="button"
            aria-label="Tutup pemberitahuan"
            onClick={() => setShowAlert(false)}
            className="shrink-0 rounded p-1"
          >
            <ChangePasswordIcon name="close" />
          </button>
        </div>
      )}

      {/* Main card */}
      <section className="overflow-hidden rounded-xl border border-[#c4c6d3]/80 bg-white shadow-[0_1px_3px_rgba(32,43,60,0.04),0_1px_2px_-1px_rgba(32,43,60,0.02)]">
        {/* Card header */}
        <header className="space-y-4 border-b border-[#e7eeff] p-6">
          <div className="flex items-start justify-between gap-3">
            <span className="flex size-12 items-center justify-center rounded-xl border border-[#006b57]/20 bg-[#006b57]/10 shadow-sm">
              <ChangePasswordIcon name="shield" />
            </span>

            <span className="rounded-full border border-[#c4c6d3]/40 bg-[#e7eeff] px-[11px] py-[5px] font-ui text-[11px] font-semibold leading-[14px] text-[#17418f]">
              MODUL F4 • OTENTIKASI
            </span>
          </div>

          <div className="space-y-1.5">
            <h1 className="font-heading text-2xl font-bold leading-8 tracking-[-0.6px] text-ink">
              Atur Ulang Kata Sandi
            </h1>

            <p className="font-heading text-sm leading-[22.75px] text-ink-muted">
              Buat kata sandi baru yang kuat dan mudah
              Anda ingat untuk menjaga keamanan akun
              portal madrasah Anda.
            </p>
          </div>
        </header>

        {/* Form body */}
        <form
          onSubmit={handleSubmit}
          className="space-y-5 p-6"
        >
          {/* Kata sandi baru */}
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="new-password"
                className="font-ui text-sm font-semibold text-ink"
              >
                Kata Sandi Baru{" "}
                <span className="text-red-600">
                  *
                </span>
              </label>

              <span className="font-ui text-[11px] leading-[14px] text-ink-muted">
                Sensitif huruf besar/kecil
              </span>
            </div>

            <PasswordInput
              id="new-password"
              value={newPassword}
              onChange={setNewPassword}
              disabled={busy}
            />

            {newPassword.length > 0 &&
              !validPassword && (
                <p className="font-ui text-[11px] text-red-600">
                  Minimal 8 karakter dan maksimal 72 byte.
                </p>
              )}
          </div>

          {/* Konfirmasi password */}
          <div className="space-y-1.5 pt-1">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="confirm-password"
                className="font-ui text-sm font-semibold text-ink"
              >
                Konfirmasi Kata Sandi Baru{" "}
                <span className="text-red-600">
                  *
                </span>
              </label>

              {passwordsMatch && (
                <span className="flex items-center gap-1 font-ui text-[11px] font-medium text-[#006b57]">
                  <ChangePasswordIcon name="match" />
                  Cocok
                </span>
              )}

              {confirmPassword.length > 0 &&
                !passwordsMatch && (
                  <span className="font-ui text-[11px] text-red-600">
                    Tidak cocok
                  </span>
                )}
            </div>

            <PasswordInput
              id="confirm-password"
              value={confirmPassword}
              onChange={setConfirmPassword}
              confirmation
              matched={passwordsMatch}
              disabled={busy}
            />

            <p className="font-heading text-xs leading-[18px] text-ink-muted">
              Pastikan kedua isian kata sandi identik
              sebelum melanjutkan.
            </p>
          </div>

          {/* Error */}
          {error && (
            <p
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 p-3 font-ui text-xs leading-relaxed text-red-700"
            >
              {error}
            </p>
          )}

          {/* Action buttons */}
          <div className="flex flex-col gap-3 pt-4">
            <button
              type="submit"
              disabled={
                busy ||
                !validPassword ||
                !passwordsMatch
              }
              className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#17418f] font-ui text-sm font-semibold leading-5 text-white shadow-sm transition-colors hover:bg-[#17418f]/90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {pending ? (
                <LoaderCircle
                  size={17}
                  className="animate-spin"
                />
              ) : (
                <ChangePasswordIcon name="check" />
              )}

              {pending
                ? "Menyimpan Kata Sandi..."
                : "Simpan Kata Sandi & Masuk"}
            </button>

            <button
              type="button"
              onClick={handleLogout}
              disabled={busy}
              className="flex h-10 w-full items-center justify-center gap-1.5 rounded-lg font-ui text-xs font-medium text-ink-muted hover:bg-[#f0f3ff] disabled:opacity-50"
            >
              {loggingOut ? (
                <LoaderCircle
                  size={12}
                  className="animate-spin"
                />
              ) : (
                <ChangePasswordIcon name="back" />
              )}

              Batal dan Kembali ke Login
            </button>
          </div>
        </form>

        {/* Card footer */}
        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-[#e7eeff] bg-[#f0f3ff] px-6 py-3">
          <span className="flex items-center gap-2 font-ui text-[11px] font-medium leading-[14px] text-ink-muted">
            <ChangePasswordIcon name="lock" />
            Keamanan Kata Sandi
          </span>

          <span className="font-ui text-[11px] font-medium leading-[14px] text-ink-subtle">
            Protokol Keamanan Madrasah
          </span>
        </footer>
      </section>

      {/* Help */}
      <div className="flex flex-wrap items-center justify-center gap-2 py-2 font-heading text-xs leading-[18px]">
        <ChangePasswordIcon name="help" />

        <span className="text-ink-muted">
          Kendala mengganti kata sandi?
        </span>

        <span className="font-semibold text-[#17418f]">
          Hubungi Operator Madrasah
        </span>
      </div>
    </div>
  );
}
