"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  GraduationCap, LayoutDashboard, UserRound, BookOpen, CalendarCheck, BookOpenCheck, ClipboardList,
  CalendarDays, Contact, Megaphone, Headset, LogOut, ArrowLeftRight, Bell,
} from "lucide-react";
import { wali, ananda } from "@/lib/dummy-wali";

const menu = [
  { label: "Beranda Wali", href: "/wali", icon: LayoutDashboard },
  { label: "Profil & Info Ananda", href: "/wali/profil", icon: UserRound },
  { label: "Pantauan Tugas & Belajar", href: "/wali/tugas", icon: BookOpen },
  { label: "Presensi & Kehadiran", href: "/wali/presensi", icon: CalendarCheck },
  { label: "Capaian Nilai & Tahfidz", href: "/wali/nilai", icon: BookOpenCheck },
  { label: "Rapor Hasil Belajar", href: "/wali/rapor", icon: ClipboardList },
  { label: "Kalender & Agenda Madrasah", href: "/wali/agenda", icon: CalendarDays },
  { label: "Kontak Guru & Asatidz", href: "/wali/kontak", icon: Contact },
  { label: "Pengumuman Madrasah", href: "/wali/pengumuman", icon: Megaphone },
];

export default function ShellWali({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  return (
    <div className="flex min-h-screen">
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-primary/10 bg-white lg:flex">
        <div className="flex items-center gap-3 p-4">
          <div className="grid size-11 shrink-0 place-items-center rounded-xl bg-primary text-white"><GraduationCap size={22} /></div>
          <div>
            <p className="font-heading text-lg font-extrabold leading-tight text-primary">SINfonia LMS</p>
            <p className="text-xs text-neutral/70">Portal Wali Santri • MI Nashrul Fajar</p>
          </div>
        </div>
        <div className="mx-4 rounded-xl bg-tertiary/10 p-3">
          <div className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-full bg-primary text-xs font-bold text-white">{ananda.inisial}</span>
            <div><p className="text-sm font-bold">{ananda.singkat}</p><p className="text-xs font-semibold text-emerald-700">Kelas 4–A Umar</p></div>
          </div>
          <button className="mt-3 flex w-full items-center justify-between rounded-lg border border-primary/15 bg-white px-3 py-1.5 text-xs">
            Ganti Ananda: Aisyah (1-B) <ArrowLeftRight size={14} className="text-primary" />
          </button>
        </div>
        <nav className="mt-2 min-h-0 flex-1 overflow-y-auto px-3">
          <ul className="space-y-0.5">
            {menu.map(({ label, href, icon: Icon }) => (
              <li key={href}>
                <Link href={href} className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-semibold leading-tight ${pathname === href ? "bg-primary/10 text-primary" : "hover:bg-primary/5"}`}>
                  <Icon size={18} /> {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="space-y-1 border-t border-primary/10 p-3 text-sm font-semibold">
          <Link href="/bantuan" className="flex items-center gap-3 rounded-lg px-3 py-2.5 hover:bg-primary/5"><Headset size={18} /> Bantuan Wali & TU</Link>
          <Link href="/login" className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-red-600 hover:bg-red-50"><LogOut size={18} /> Keluar Akun</Link>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-10 flex items-center gap-5 border-b border-primary/10 bg-white px-6 py-3">
          <p className="whitespace-nowrap font-heading font-bold text-primary">SINfonia LMS • Portal Orang Tua & Wali</p>
          <p className="hidden whitespace-nowrap border-l border-primary/15 pl-5 text-xs text-neutral/70 2xl:block">Semester Genap TA 2024/2025</p>
          <span className="hidden items-center gap-2 whitespace-nowrap rounded-full bg-tertiary/15 px-3 py-1.5 text-xs font-semibold text-primary xl:inline-flex">
            <GraduationCap size={14} /> Ananda: {ananda.singkat} ({ananda.kelas.replace("–", "-")})
          </span>
          <div className="ml-auto flex shrink-0 items-center gap-4">
            <button className="inline-flex items-center gap-2 rounded-lg bg-secondary px-3 py-2 text-xs font-bold text-white hover:opacity-90"><Headset size={15} /> Bantuan TU</button>
            <button aria-label="Notifikasi" className="relative p-1"><Bell size={20} />
              <span className="absolute -right-1 -top-1 grid size-4 place-items-center rounded-full bg-red-600 text-[10px] font-bold text-white">3</span>
            </button>
            <div className="flex items-center gap-3 border-l border-primary/10 pl-4">
              <div className="hidden text-right text-xs leading-tight sm:block"><p className="text-sm font-bold">{wali.singkat}</p><p className="text-neutral/70">{wali.peran}</p></div>
              <span className="grid size-10 place-items-center rounded-full bg-primary text-sm font-bold text-white">{wali.inisial}</span>
            </div>
          </div>
        </header>
        <main className="flex-1 p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
