"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import AssetIcon from "@/components/ui/AssetIcon";
import { demoAccounts, loginContent, loginLinks, roleHints, type RoleHintKey } from "@/lib/auth/login-content";
import { homePathForRoles } from "@/lib/auth/redirect";

type LoginResponse = {
  success: boolean;
  message?: string;
  data?: { roles: string[]; mustChangePassword: boolean };
};

type Props = {
  /** Tujuan setelah login (sudah divalidasi di server lewat safeRedirectPath). */
  redirectTo?: string | null;
  /** Pesan galat awal, mis. dari ?error=account-unavailable yang diset proxy.ts. */
  initialError?: string | null;
};

const inputClass =
  "h-11 w-full rounded-lg border border-line bg-white py-[13px] font-heading text-sm text-ink outline-none placeholder:text-ink-subtle focus:border-sin-blue focus:ring-2 focus:ring-sin-blue/20 disabled:opacity-60";
const labelClass = "font-ui text-sm font-semibold leading-5 text-ink";

export default function LoginForm({ redirectTo = null, initialError = null }: Props) {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true); // belum terhubung ke backend, lihat catatan di bawah
  const [hintKey, setHintKey] = useState<RoleHintKey>("umum");
  const [error, setError] = useState<string | null>(initialError);
  const [pending, setPending] = useState(false);

  const hint = roleHints[hintKey];

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;

    if (!email.trim() || !password) {
      setError("Email dan kata sandi wajib diisi.");
      return;
    }

    setPending(true);
    setError(null);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const body = (await res.json().catch(() => null)) as LoginResponse | null;

      if (!res.ok || !body?.success || !body.data) {
        setError(body?.message ?? "Gagal masuk. Silakan coba lagi.");
        setPending(false);
        return;
      }

      // Akun dengan password sementara wajib menggantinya lebih dulu (sama seperti aturan di proxy.ts).
      const destination = body.data.mustChangePassword
        ? "/change-password"
        : (redirectTo ?? homePathForRoles(body.data.roles));

      router.replace(destination);
      router.refresh();
    } catch {
      setError("Tidak dapat terhubung ke server. Periksa koneksi Anda.");
      setPending(false);
    }
  }

  return (
    <div className="flex w-full max-w-[576px] flex-col gap-5 py-6">
      {/* Header formulir */}
      <div className="flex flex-col gap-2">
        <h2 className="font-heading text-[32px] font-bold leading-10 tracking-[-0.8px] text-ink">
          {loginContent.formTitle}
        </h2>
        <p className="font-heading text-sm leading-[22px] text-ink-muted">{loginContent.formSubtitle}</p>
      </div>

      {/* Dynamic Role Context Hint */}
      <div
        aria-live="polite"
        className="flex items-center justify-between gap-3 rounded-lg border border-[rgba(196,198,211,0.3)] bg-[rgba(240,243,255,0.7)] px-[15px] pb-[9px] pt-[13px]"
      >
        <div className="flex items-center gap-2">
          <AssetIcon name="hint-id-card" />
          <span className="font-ui text-xs font-medium leading-4 text-ink-muted">{hint.text}</span>
        </div>
        <span className="hidden shrink-0 font-ui text-[11px] leading-4 text-ink-subtle sm:block">
          {hint.identifier}
        </span>
      </div>

      {/* Form login */}
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="login-email" className={labelClass}>
            Email / Nama Pengguna / NISN
          </label>
          <div className="relative rounded-lg shadow-[0_1px_2px_rgba(0,0,0,0.05)]">
            <input
              id="login-email"
              name="email"
              type="text"
              inputMode="email"
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
              placeholder="ahmad.fadil@minashrulfajar.sch.id"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={pending}
              aria-invalid={error ? true : undefined}
              className={`${inputClass} pl-[45px] pr-[17px]`}
            />
            <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-[14px]">
              <AssetIcon name="input-email" />
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <label htmlFor="login-password" className={labelClass}>
              Kata Sandi
            </label>
            <Link href={loginLinks.forgotPasswordUrl} className="font-ui text-xs font-medium leading-4 text-sin-blue">
              Lupa Kata Sandi?
            </Link>
          </div>
          <div className="relative rounded-lg shadow-[0_1px_2px_rgba(0,0,0,0.05)]">
            <input
              id="login-password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="••••••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={pending}
              aria-invalid={error ? true : undefined}
              className={`${inputClass} px-[45px]`}
            />
            <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-[14px]">
              <AssetIcon name="input-lock" />
            </span>
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
              aria-pressed={showPassword}
              className="absolute inset-y-[7.75px] right-0 flex items-center rounded-md pl-2 pr-[14px] focus-visible:outline-2 focus-visible:outline-sin-blue"
            >
              <AssetIcon name="toggle-visibility" />
            </button>
          </div>
        </div>

        {/*
          Catatan: "Ingat saya" masih tampilan saja. Sesi Supabase disimpan lewat cookie oleh
          @supabase/ssr dan lama sesinya belum bisa dibedakan per pilihan ini.
        */}
        <div className="flex min-h-[26px] flex-wrap items-center justify-between gap-2">
          <label className="flex cursor-pointer items-center gap-[9px]">
            <input
              type="checkbox"
              name="remember"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
              className="peer sr-only"
            />
            <span
              aria-hidden
              className={`flex size-[18px] items-center justify-center rounded-[4px] border p-px peer-focus-visible:ring-2 peer-focus-visible:ring-sin-blue/30 ${
                remember ? "border-transparent bg-sin-blue" : "border-line bg-white"
              }`}
            >
              {remember && <AssetIcon name="checkbox-check" />}
            </span>
            <span className="font-ui text-xs font-medium leading-4 text-ink-muted">Ingat saya di perangkat ini</span>
          </label>
          <div className="flex items-center gap-1">
            <AssetIcon name="ssl-lock" />
            <span className="font-ui text-[11px] leading-[22px] text-ink-subtle">Enkripsi SSL 256-bit</span>
          </div>
        </div>

        {error && (
          <p
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 font-ui text-xs font-medium leading-4 text-red-700"
          >
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={pending}
          className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-sin-blue font-ui text-sm font-semibold leading-5 text-white drop-shadow-[0_1px_1px_rgba(0,0,0,0.05)] hover:bg-sin-blue/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sin-blue disabled:cursor-not-allowed disabled:opacity-70"
        >
          {pending ? (
            "Memproses…"
          ) : (
            <>
              Masuk ke Portal
              <AssetIcon name="arrow-right" />
            </>
          )}
        </button>
      </form>

      {/* Fast Role Switch Chips (akun simulasi) */}
      <div className="flex flex-wrap items-center gap-2 border-t border-tint pt-[25px]">
        <span className="font-ui text-[11px] font-medium leading-[14px] text-ink-subtle">Akun Simulasi:</span>
        {demoAccounts.map((account) => (
          <button
            key={account.role}
            type="button"
            onClick={() => {
              setEmail(account.email);
              setHintKey(account.role);
              setError(null);
            }}
            className={`rounded bg-tint px-2.5 py-1 font-ui text-[11px] font-medium leading-[14px] focus-visible:outline-2 focus-visible:outline-sin-blue ${account.className}`}
          >
            {account.label}
          </button>
        ))}
      </div>
    </div>
  );
}
