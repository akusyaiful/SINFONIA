"use client";

import GradeBook from "@/components/grades/GradeBook";
import Attendance from "./Attendance";
import TaskBoard from "@/components/tasks/TaskBoard";
import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { BookOpenCheck, CalendarCheck, ClipboardCheck, BookOpen, CalendarDays, GraduationCap, LayoutDashboard, LibraryBig, LogOut, Menu, X } from "lucide-react";
import type { Workspace } from "@/lib/teacher/model";
import { Overview, ClassList, LessonSchedule, ClassDetail, Materials } from "./Views";

const nav = [
  ["home", "/teacher", "Dashboard Guru", LayoutDashboard],
  ["classes", "/teacher/kelas", "Kelas Saya", GraduationCap],
  ["schedule", "/teacher/jadwal", "Jadwal Mengajar", CalendarDays],
  ["materials", "/teacher/materi", "Materi Ajar", BookOpen],
  ["tasks", "/teacher/tugas", "Tugas & Penilaian", ClipboardCheck],
  ["attendance", "/teacher/presensi", "Presensi", CalendarCheck],
  ["grades", "/teacher/nilai", "Rekap Nilai", BookOpenCheck],
] as const;
type View = typeof nav[number][0] | "detail";

function Screen({view, semester, classId}: {view: View; semester: string; classId: string}) {
  const [data,setData] = useState<Workspace | null>(null);
  const [error,setError] = useState("");
  const [open,setOpen] = useState(false);
  const [notice,setNotice] = useState("");
  const [revision,setRevision] = useState(0);
  const router = useRouter();
  useEffect(() => {
    const signal = new AbortController();
    const params = new URLSearchParams();
    if (semester) params.set("semester",semester);
    if (classId) params.set("class",classId);
    fetch("/api/teacher/dashboard?" + params,{signal:signal.signal,cache:"no-store"})
      .then(async response => {
        if (response.status === 401) return router.replace("/login");
        const result = await response.json();
        if (signal.signal.aborted) return;
        if (response.ok && result.success) setData(result.data);
        else setError(result.message || "Dashboard belum dapat dimuat.");
      }).catch(() => { if (!signal.signal.aborted) setError("Gagal memuat data guru. Periksa koneksi Anda."); });
    return () => signal.abort();
  },[semester,classId,revision,router]);

  async function logout() {
    try {
      const response = await fetch("/api/auth/logout",{method:"POST"});
      if (!response.ok) throw new Error();
      window.location.replace("/login");
    } catch { setNotice("Gagal keluar. Coba lagi."); setOpen(false); }
  }

  const selected = data?.periods.find(t => t.id === data.semester);
  const suffix = selected ? "?semester=" + selected.id : "";
  const current = nav.find(n => n[0] === (view === "detail" ? "classes" : view))!;
  const other = data?.periods.find(t => t.assigned && t.id !== data.semester);
  const retry = () => { setError(""); setRevision(n => n+1); };
  return <div className="flex min-h-dvh bg-canvas text-ink">
    {open && <button className="fixed inset-0 z-30 bg-ink/30 lg:hidden" aria-label="Tutup navigasi" onClick={() => setOpen(false)}/>}
    <aside className={(open ? "fixed inset-y-0 left-0 flex" : "hidden") + " z-40 h-dvh w-64 shrink-0 flex-col border-r border-line/60 bg-white lg:sticky lg:top-0 lg:flex"}>
      <div className="flex items-center gap-3 border-b border-line/40 p-5">
        <span className="grid size-10 place-items-center rounded-xl bg-sin-blue text-white"><GraduationCap/></span>
        <div><p className="font-heading font-extrabold text-sin-blue">SINfonia LMS</p><p className="text-xs">MI Nashrul Fajar</p></div>
        <button className="ml-auto lg:hidden" onClick={() => setOpen(false)} aria-label="Tutup menu"><X size={18}/></button>
      </div>
      <nav className="flex-1 space-y-1 p-3">
        {nav.map(([key,path,title,Icon]) =>
          <Link key={key} href={path+suffix} aria-current={current[0]===key ? "page" : undefined} onClick={() => setOpen(false)}
            className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-semibold hover:bg-surface aria-[current=page]:bg-tint aria-[current=page]:text-sin-blue">
            <Icon size={19}/>{title}
          </Link>)}
      </nav>
      <button className="flex items-center gap-3 border-t border-line/50 p-6 text-sm font-bold text-red-700" onClick={logout}><LogOut size={18}/>Keluar</button>
    </aside>
    <div className="min-w-0 flex-1">
      <header className="flex flex-wrap items-center gap-3 border-b border-line/50 bg-white px-4 py-3 shadow-sm sm:px-7">
        <button className="p-2 lg:hidden" aria-label="Buka menu" onClick={() => setOpen(true)}><Menu size={20}/></button>
        <span className="mr-auto font-heading font-bold text-sin-blue">{current[2]}</span>
        {selected && <label className="order-last flex w-full items-center gap-2 rounded-lg bg-tint px-3 py-2 text-sm font-bold text-sin-blue sm:order-none sm:w-auto">
          <CalendarDays size={16}/>
          <select aria-label="Semester" className="min-w-0 flex-1" value={selected.id} onChange={e => router.push(current[1]+"?semester="+e.target.value)}>
            {data?.periods.map(p => <option key={p.id} value={p.id}>{p.label}{p.current ? " · Kini" : ""}</option>)}
          </select>
        </label>}
        <div className="flex items-center gap-2">
          <span className="grid size-10 place-items-center rounded-full bg-sin-blue font-bold text-white">{data?.name.slice(0,1).toUpperCase() || "G"}</span>
          <div className="hidden max-w-52 text-sm md:block"><p className="truncate font-bold">{data?.name}</p><p className="text-xs text-ink-muted">Guru</p></div>
        </div>
      </header>
      <main className="mx-auto max-w-7xl space-y-5 p-4 sm:p-7">
        {notice && <p role="status" className="rounded-xl bg-emerald-50 p-4 text-sm text-sin-green">{notice}</p>}
        {error ? <section role="alert" className="space-y-4 rounded-xl bg-white p-6"><p>{error}</p>
          <button className="mr-5 font-bold text-primary" onClick={retry}>Coba lagi</button>
          <Link href="/teacher/kelas" className="underline">Ke Kelas Saya</Link></section> :
          !data ? <p role="status">Memuat ruang guru…</p> : <>
            {view !== "home" && <nav className="text-sm text-ink-muted"><Link href={"/teacher"+suffix}>Beranda</Link> / <Link href={current[1]+suffix} className="font-bold text-sin-blue">{current[2]}</Link></nav>}
            {view === "home" && <Overview data={data} suffix={suffix}/>}
            {!data.classes.length && <section className="rounded-2xl border border-primary/15 bg-white p-6">
              <LibraryBig className="mb-3 text-primary"/>
              <h2 className="font-heading text-lg font-extrabold">{selected ? "Belum ada penugasan di semester "+selected.label : "Belum ada semester aktif"}</h2>
              <p className="mt-2 text-sm text-ink-muted">Hubungi admin sekolah untuk memeriksa penugasan mengajar Anda.</p>
              {other && <Link className="mt-4 inline-block rounded-lg bg-primary px-4 py-2 text-sm font-bold text-white" href={"/teacher/kelas?semester="+other.id}>Lihat kelas semester {other.label}</Link>}
            </section>}
            {view === "classes" && !!data.classes.length && <ClassList data={data} suffix={suffix}/>}
            {view === "schedule" && !!data.classes.length && <LessonSchedule data={data} suffix={suffix}/>}
            {view === "materials" && !!data.classes.length && <Materials data={data} suffix={suffix}/>}
            {view === "tasks" && !!data.classes.length && <TaskBoard data={data}/>}
            {view === "attendance" && !!data.classes.length && <Attendance data={data}/>}
            {view === "grades" && !!data.classes.length && <GradeBook data={data}/>}
            {view === "detail" && data.classes[0] && <ClassDetail data={data} saved={message => {setNotice(message); retry();}}/>}
          </>}
      </main>
    </div>
  </div>;
}

function Route({view}:{view:View}) {
  const semester = useSearchParams().get("semester") || "";
  const params = useParams<{id?:string}>();
  const classId = view==="detail" ? params.id || "" : "";
  return <Screen view={view} semester={semester} classId={classId} key={[view,semester,classId].join(":")}/>;
}

export default function TeacherWorkspace({view}:{view:View}) {
  return <Suspense fallback={<p>Memuat ruang guru…</p>}><Route view={view}/></Suspense>;
}
