import Image from "next/image";
import AssetIcon from "@/components/ui/AssetIcon";
import { loginContent, roleCards } from "@/lib/auth/login-content";

/** Kolom kiri: banner identitas madrasah (5 dari 12 kolom). Hanya tampil di layar lg ke atas. */
export default function LoginBanner() {
  const { appName, appBadge, appTagline, schoolBadge, headline, description, rolesHeading, testimonial } =
    loginContent;

  return (
    <aside className="relative hidden flex-col gap-[31.5px] overflow-hidden bg-[linear-gradient(145.13deg,#17418f_0%,#1e4ea4_45%,#006b57_100%)] p-12 lg:col-span-5 lg:flex">
      {/* Ornamen dekoratif */}
      <div aria-hidden className="absolute -left-24 -top-24 size-80 rounded-full bg-white/5 blur-[40px]" />
      <div
        aria-hidden
        className="absolute -bottom-28 -right-24 size-96 rounded-full bg-[rgba(130,247,215,0.1)] blur-[64px]"
      />

      {/* Identitas madrasah */}
      <header className="relative flex w-full flex-col gap-6">
        <div className="flex items-center gap-3">
          <div className="flex size-12 shrink-0 items-center justify-center rounded-xl border border-white/20 bg-white/10 p-px shadow-[0_1px_2px_rgba(0,0,0,0.05)] backdrop-blur-[12px]">
            <AssetIcon name="logo-madrasah" />
          </div>
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <span className="font-heading text-xl font-bold leading-7 tracking-[-0.5px] text-white">
                {appName}
              </span>
              <span className="rounded-full border border-[rgba(130,247,215,0.3)] bg-[rgba(130,247,215,0.2)] px-[9px] py-[3px] font-ui text-[11px] font-medium leading-[14px] text-sin-mint">
                {appBadge}
              </span>
            </div>
            <p className="font-heading text-xs leading-[18px] text-[rgba(199,212,255,0.9)]">{appTagline}</p>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex w-fit items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-[13px] py-[5px]">
            <AssetIcon name="badge-verified" />
            <span className="font-ui text-xs font-medium leading-4 text-white/90">{schoolBadge}</span>
          </div>
          <h1 className="font-heading text-2xl font-bold leading-[30px] text-white">
            {headline[0]}
            <br />
            {headline[1]}
          </h1>
          <p className="font-heading text-xs leading-[19.5px] text-white/80">{description}</p>
        </div>
      </header>

      {/* Integrasi 4 peran utama */}
      <section className="relative flex flex-col gap-3 py-8" aria-label={rolesHeading}>
        <h2 className="font-ui text-[11px] font-semibold uppercase leading-[14px] tracking-[0.55px] text-white/70">
          {rolesHeading}
        </h2>
        <ul className="grid auto-rows-[101.5px] grid-cols-2 gap-[10px]">
          {roleCards.map((role) => (
            <li
              key={role.key}
              className="flex flex-col justify-between rounded-xl border border-white/15 bg-white/10 p-[13px] backdrop-blur-[4px]"
            >
              <div className="flex items-center justify-between pb-1.5">
                <AssetIcon name={role.icon} />
                <span className={`rounded-full px-2 py-0.5 font-ui text-[10px] leading-[22px] ${role.badgeClass}`}>
                  {role.badge}
                </span>
              </div>
              <div className="flex flex-col">
                <p className="font-ui text-xs font-semibold leading-4 text-white">{role.title}</p>
                <p className="font-heading text-[11px] leading-[13.75px] text-white/75">{role.description}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* Catatan nasihat akademik */}
      <figure className="relative flex flex-col gap-2 border-t border-white/15 pt-[17px]">
        <figcaption className="flex items-center gap-3">
          <div className="relative size-10 shrink-0 overflow-hidden rounded-full border border-white/30">
            <Image
              src="/images/login/kepala-madrasah.jpg"
              alt={`Foto ${testimonial.name}`}
              fill
              sizes="40px"
              className="object-cover"
            />
          </div>
          <div className="flex flex-col">
            <span className="font-ui text-xs font-bold leading-4 text-white">{testimonial.name}</span>
            <span className="font-heading text-[11px] leading-[22px] text-white/75">{testimonial.title}</span>
          </div>
        </figcaption>
        <blockquote className="font-heading text-xs italic leading-[18px] text-white/90">
          {testimonial.quote}
        </blockquote>
        <div className="mt-2 flex items-center gap-2 rounded-lg border border-white/10 bg-black/15 px-[13px] py-[9px]">
          <AssetIcon name="info-note" />
          <p className="pr-[11.53px] font-heading text-[11px] leading-[22px] text-white/80">{testimonial.note}</p>
        </div>
      </figure>
    </aside>
  );
}
