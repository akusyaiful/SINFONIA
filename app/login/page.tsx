import type { Metadata } from "next";
import LoginBanner from "@/components/auth/LoginBanner";
import LoginForm from "@/components/auth/LoginForm";
import LoginPanel from "@/components/auth/LoginPanel";
import { safeRedirectPath } from "@/lib/auth/redirect";

export const metadata: Metadata = {
  title: "Masuk • SINfonia LMS",
};

// Pesan untuk ?error=... yang diset oleh proxy.ts.
const ERROR_MESSAGES: Record<string, string> = {
  "account-unavailable": "Akun Anda tidak tersedia atau sudah dinonaktifkan. Hubungi Administrator Madrasah.",
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

export default async function LoginPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;

  const redirectTo = safeRedirectPath(first(params.redirectTo));
  const errorKey = first(params.error);
  const initialError = errorKey ? (ERROR_MESSAGES[errorKey] ?? null) : null;

  return (
    <main className="flex min-h-screen items-center justify-center bg-canvas p-4 sm:p-10">
      <div className="grid w-full max-w-[1440px] overflow-hidden rounded-2xl border border-line/50 bg-white p-px shadow-[0_20px_25px_-5px_rgba(0,0,0,0.1),0_8px_10px_-6px_rgba(0,0,0,0.1)] lg:min-h-[860px] lg:grid-cols-12">
        <LoginBanner />
        <LoginPanel>
          <LoginForm redirectTo={redirectTo} initialError={initialError} />
        </LoginPanel>
      </div>
    </main>
  );
}
