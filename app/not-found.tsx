
import Link from "next/link";
import { House, ArrowRight } from "lucide-react";

import NotFoundIcon from "@/components/errors/NotFoundIcon";

export default function NotFound() {
  return (
    <div className="relative isolate flex min-h-dvh flex-col overflow-hidden bg-[#f9f9ff] text-[#111c2c]">
      {/* Header */}
      <header className="relative z-10 flex min-h-16 items-center justify-between gap-4 border-b border-[#c4c6d3] bg-white px-4 py-3 shadow-sm sm:px-6">
        {/* Branding */}
        <div className="flex items-center gap-4">
          <Link
            href="/"
            className="flex items-center gap-3"
            aria-label="Beranda SINFONIA"
          >
            <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary shadow-[0_0_0_2px_rgba(23,65,143,0.2),0_1px_2px_rgba(0,0,0,0.05)]">
              <NotFoundIcon name="logo" />
            </div>

            <div>
              <div className="flex items-center gap-2">
                <span className="font-heading text-xl font-bold leading-7 tracking-[-0.5px] text-[#17418f]">
                  SINfonia
                </span>

                <span className="rounded-full bg-[#82f7d7] px-2 py-0.5 font-ui text-[10px] font-semibold leading-[22px] text-[#006b57]">
                  LMS MI
                </span>
              </div>

              <p className="font-heading text-xs leading-[18px] text-[#434651]">
                MI Nashrul Fajar
              </p>
            </div>
          </Link>

          {/* Portal information */}
          <div className="hidden border-l border-[#c4c6d3] pl-4 md:block">
            <div className="flex items-center gap-2 rounded-full bg-[#f0f3ff] px-3 py-1.5">
              <span className="size-2 rounded-full bg-[#17418f]" />

              <span className="font-ui text-xs font-medium text-[#17418f]">
                Portal Madrasah Digital
              </span>
            </div>
          </div>
        </div>

        {/* Help information */}
        <div className="hidden items-center gap-1.5 rounded-lg px-3 py-1.5 font-ui text-xs font-medium text-[#434651] sm:flex">
          <NotFoundIcon name="help" />
          Pusat Bantuan
        </div>
      </header>

      {/* Main content */}
      <main className="relative mx-auto flex w-full max-w-[1440px] flex-1 flex-col items-center overflow-hidden px-4 py-8 sm:px-8">
        {/* Ambient background */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-40"
        >
          <div className="size-[720px] shrink-0 rounded-full bg-gradient-to-br from-[#dee9ff]/40 via-white/10 to-[#f0f3ff] blur-[64px]" />
        </div>

        <div className="relative z-10 flex w-full max-w-[896px] flex-1 flex-col">
          {/* Central error content */}
          <div className="flex flex-1 flex-col items-center justify-center py-16 sm:py-24">
            {/* Artistic 404 */}
            <div
              aria-label="Error 404"
              className="relative mb-14 flex items-center justify-center gap-3 sm:gap-4"
            >
              {/* First number 4 */}
              <div className="relative">
                <span className="block font-heading text-[100px] font-extrabold leading-none tracking-[-5px] text-[#17418f] drop-shadow-sm sm:text-[140px] sm:tracking-[-7px]">
                  4
                </span>

                {/* Book ornament */}
                <div className="absolute -left-2 -top-3 sm:-left-3">
                  <NotFoundIcon name="book" />
                </div>
              </div>

              {/* Artistic number 0 */}
              <div className="relative flex w-[112px] items-center justify-center overflow-hidden rounded-[24px] border-2 border-dashed border-[#006b57]/50 bg-white p-0.5 shadow-md sm:w-[144px]">
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#f0f3ff]/50 to-transparent" />

                <div className="relative flex size-20 flex-col items-center justify-center rounded-xl bg-[#82f7d7]/40">
                  <NotFoundIcon name="compass" />

                  <span className="font-ui text-[10px] font-bold uppercase leading-[14px] tracking-[0.5px] text-[#006b57]">
                    Cari Arah
                  </span>
                </div>
              </div>

              {/* Second number 4 */}
              <div className="relative">
                <span className="block font-heading text-[100px] font-extrabold leading-none tracking-[-5px] text-[#17418f] drop-shadow-sm sm:text-[140px] sm:tracking-[-7px]">
                  4
                </span>

                {/* Bookmark ornament */}
                <div className="absolute -bottom-2 -right-2">
                  <NotFoundIcon name="bookmark" />
                </div>
              </div>

              {/* Floating error badge */}
              <div className="absolute -bottom-7 left-1/2 flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full border border-[#c4c6d3] bg-white px-[13px] py-[5px] shadow-sm">
                <span className="size-2 rounded-full bg-[#ba1a1a]" />

                <span className="font-ui text-xs font-medium leading-4 text-[#434651]">
                  Galat Navigasi Kurikulum (F6)
                </span>
              </div>
            </div>

            {/* Heading and description */}
            <div className="mx-auto max-w-[672px] space-y-3 text-center">
              <h1 className="font-heading text-2xl font-extrabold leading-tight tracking-[-0.8px] text-[#111c2c] sm:text-[32px] sm:leading-10">
                Halaman Pembelajaran Tidak Ditemukan
              </h1>

              <p className="font-heading text-sm leading-[26px] text-[#434651] sm:text-base">
                Mohon maaf, tautan materi, tugas,
                atau halaman yang Anda cari mungkin
                telah dipindahkan, berganti semester,
                atau alamatnya salah diketik.
              </p>
            </div>

            {/* Navigation action */}
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[#17418f] px-5 font-ui text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#17418f]/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#17418f]"
              >
                <House size={17} />

                Kembali ke Portal

                <ArrowRight size={16} />
              </Link>
            </div>
          </div>

          {/* Islamic guidance card */}
          <section className="flex flex-wrap items-center gap-4 rounded-xl border border-[#c4c6d3]/60 bg-[#f0f3ff] p-[17px]">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#82f7d7]">
              <NotFoundIcon name="sparkles" />
            </div>

            <div className="min-w-0 flex-1 space-y-1">
              <h2 className="font-ui text-xs font-semibold leading-4 text-[#111c2c]">
                Pesan Moral Harian
              </h2>

              <p className="font-heading text-xs leading-[18px] text-[#434651]">
                Menuntut ilmu adalah kewajiban bagi
                setiap muslim. Jangan biarkan kendala
                teknis mematahkan semangat belajar
                ananda tercinta.
              </p>
            </div>

            <span className="hidden shrink-0 font-ui text-[11px] font-medium leading-[14px] text-[#17418f] lg:block">
              MI Nashrul Fajar Unggul
            </span>
          </section>
        </div>
      </main>

      {/* Footer */}
      <footer className="relative border-t border-[#c4c6d3] bg-white px-4 pb-4 pt-[17px] sm:px-6">
        <div className="mx-auto flex w-full max-w-[1440px] flex-wrap items-center justify-between gap-3">
          <p className="font-heading text-xs leading-[18px] text-[#434651]">
            © 2026 SINfonia Madrasah Digital.
            Hak Cipta Dilindungi.
          </p>

          <div className="flex flex-wrap items-center gap-4 font-ui text-xs leading-4 text-[#747782]">
            <span>Panduan Sistem</span>

            <span>•</span>

            <span>Layanan Tata Usaha</span>

            <span>•</span>

            <span className="font-semibold text-[#006b57]">
              SINfonia LMS
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
