import type { ReactNode } from "react";
import AssetIcon from "@/components/ui/AssetIcon";
import { loginContent, loginLinks } from "@/lib/auth/login-content";

/** Tautan yang dirender sebagai <a> hanya jika URL-nya sudah ada; jika belum, jadi teks biasa. */
function MaybeLink({ href, className, children }: { href: string | null; className: string; children: ReactNode }) {
  return href ? (
    <a href={href} className={className} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  ) : (
    <span className={className}>{children}</span>
  );
}

/** Kolom kanan: bilah atas + area form (children) + footer bantuan (7 dari 12 kolom). */
export default function LoginPanel({ children }: { children: ReactNode }) {
  return (
    <section className="flex flex-col justify-between gap-8 bg-white p-6 sm:p-14 lg:col-span-7">
      <div className="flex items-center justify-between gap-4 border-b border-tint pb-[25px]">
        <div className="flex items-center gap-2">
          <span aria-hidden className="size-2.5 shrink-0 rounded-full bg-sin-green" />
          <span className="font-ui text-xs font-medium leading-4 text-ink-muted">{loginContent.academicPeriod}</span>
        </div>
        <MaybeLink
          href={loginLinks.helpCenterUrl}
          className="flex items-center gap-1.5 font-ui text-xs font-medium leading-4 text-sin-blue"
        >
          <AssetIcon name="help-support" />
          Pusat Bantuan
        </MaybeLink>
      </div>

      <div className="flex flex-1 items-center justify-center px-[5.4px] py-[18.5px]">{children}</div>

      <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-tint pt-[21px]">
        <div className="flex items-center gap-2">
          <AssetIcon name="help-circle" />
          <p className="max-w-[320px] font-heading text-xs leading-[18px] text-ink-muted">{loginContent.help}</p>
        </div>
        <div className="flex items-center gap-3">
          <MaybeLink
            href={loginLinks.whatsappUrl}
            className="flex items-center gap-1 font-ui text-xs font-semibold leading-4 text-sin-green"
          >
            <AssetIcon name="whatsapp" />
            WhatsApp TU
          </MaybeLink>
          <span aria-hidden className="font-heading text-xs leading-[18px] text-line">
            •
          </span>
          <span className="font-ui text-[11px] font-medium leading-[14px] text-ink-subtle">{loginContent.version}</span>
        </div>
      </footer>
    </section>
  );
}
