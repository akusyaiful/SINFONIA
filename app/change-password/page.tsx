
import ChangePasswordForm from "@/components/auth/ChangePasswordForm";
import ChangePasswordIcon from "@/components/auth/ChangePasswordIcon";

export default function ChangePasswordPage() {
  return (
    <div className="relative isolate flex min-h-dvh flex-col overflow-hidden bg-[#f9f9ff] text-[#111c2c]">
      {/* Background watermark */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden opacity-[0.04]"
      >
        <div className="absolute left-1/2 top-1/2 size-[1500px] -translate-x-1/2 -translate-y-1/2 rounded-full border-[40px] border-[#17418f]" />
      </div>

      {/* Header */}
      <header className="relative flex min-h-16 flex-wrap items-center justify-between gap-4 border-b border-[#c4c6d3] bg-white px-4 py-3 shadow-sm sm:px-8">
        {/* Branding */}
        <div className="flex items-center gap-3">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary shadow-sm">
            <ChangePasswordIcon name="logo" />
          </div>

          <div className="space-y-0.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-heading text-base font-bold leading-6 tracking-[-0.4px] text-[#17418f]">
                SINfonia
              </span>

              <span className="text-[#c4c6d3]">
                |
              </span>

              <span className="font-ui text-xs font-semibold leading-4 text-ink">
                MI Nashrul Fajar
              </span>
            </div>

            <p className="font-heading text-xs leading-[18px] text-ink-muted">
              Sistem Informasi Akademik &amp;
              Pendidikan Karakter
            </p>
          </div>
        </div>

        {/* Header information */}
        <div className="hidden items-center gap-4 md:flex">
          <div className="flex items-center gap-2 rounded-full border border-[#c4c6d3]/60 bg-[#f0f3ff] px-[13px] py-[7px]">
            <ChangePasswordIcon name="lock" />

            <span className="font-ui text-[11px] font-medium leading-[14px] text-ink-muted">
              Keamanan Akun Madrasah
            </span>
          </div>

          <div className="flex items-center gap-1.5 font-ui text-xs font-medium text-ink-muted">
            <ChangePasswordIcon name="support" />

            Bantuan IT
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="relative mx-auto flex w-full max-w-[1440px] flex-1 items-center justify-center px-4 py-8 sm:px-8">
        <ChangePasswordForm />
      </main>

      {/* Footer */}
      <footer className="relative border-t border-[#c4c6d3] bg-white px-4 py-4 sm:px-8">
        <div className="mx-auto flex w-full max-w-[1440px] flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-heading text-xs font-semibold leading-[18px] text-ink">
              SINfonia LMS
            </span>

            <p className="font-heading text-xs leading-[18px] text-ink-muted">
              © 2026 MI Nashrul Fajar Semarang.
              Hak Cipta Dilindungi Undang-Undang.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 font-ui text-[11px] font-medium leading-[14px] text-ink-muted">
            <span>Kebijakan Privasi</span>
            <span>•</span>
            <span>Panduan Guru &amp; Wali</span>
            <span>•</span>
            <span>Status Layanan</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
