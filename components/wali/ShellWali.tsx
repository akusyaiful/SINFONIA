"use client";

import { useState, type ReactNode } from "react";
import { GraduationCap, LayoutDashboard, BookOpen, CalendarCheck, BookOpenCheck, LogOut } from "lucide-react";

const menu = [
  ["Beranda Wali","#beranda",LayoutDashboard],
  ["Pantauan Tugas","#tugas",BookOpen],
  ["Capaian Nilai","#nilai",BookOpenCheck],
  ["Presensi","#presensi",CalendarCheck],
] as const;

export default function ShellWali({children}:{children:ReactNode}) {
  const [error,setError]=useState(false);
  async function logout() {
    try {
      const response=await fetch("/api/auth/logout",{method:"POST"});
      if (!response.ok) throw new Error();
      window.location.replace("/login");
    } catch { setError(true); }
  }
  return <div id="beranda" className="min-h-dvh bg-canvas text-ink lg:flex">
    <aside className="border-r border-primary/10 bg-white p-4 lg:sticky lg:top-0 lg:flex lg:h-dvh lg:w-64 lg:shrink-0 lg:flex-col">
      <div className="flex items-center gap-3">
        <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-primary text-white"><GraduationCap/></span>
        <div><p className="font-heading text-lg font-extrabold text-primary">SINfonia LMS</p>
          <p className="text-xs text-ink-muted">Portal Wali · MI Nashrul Fajar</p></div>
      </div>
      <nav className="my-4 flex flex-wrap gap-1 lg:flex-col">
        {menu.map(([label,href,Icon])=><a key={href} href={href} className="flex items-center gap-2 rounded-lg px-2 py-2 text-xs font-semibold text-primary hover:bg-tint lg:p-3 lg:text-sm"><Icon size={17}/>{label}</a>)}
      </nav>
      <button onClick={logout} className="mt-auto flex items-center gap-2 text-sm font-bold text-red-700"><LogOut size={16}/>Keluar Akun</button>
      {error && <p role="alert">Gagal keluar. Coba lagi.</p>}
    </aside>
    <main className="min-w-0 flex-1 p-4 sm:p-7">{children}</main>
  </div>;
}
