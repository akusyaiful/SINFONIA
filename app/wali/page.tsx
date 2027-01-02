"use client";

import { useState, useEffect, type ReactNode } from "react";
import { CalendarCheck, ClipboardList, BookOpen } from "lucide-react";
import { average, formatScore, semesterGroups, type Recap } from "@/lib/grades/model";
import { labels, summary, type HistoryData } from "@/lib/attendance/model";
import { dateWIB } from "@/lib/teacher/tasks";
import Field, { inputCls } from "@/components/ui/Field";

function Panel({ icon, title, sub, aside, children }: { icon: ReactNode; title: string; sub?: string; aside?: ReactNode; children: ReactNode }) {
  return (
    <section className="overflow-hidden rounded-2xl border border-primary/10 bg-white shadow-sm">
      <header className="flex items-start justify-between gap-3 border-b border-primary/10 px-5 py-4">
        <div className="flex items-start gap-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-tertiary/15 text-primary">{icon}</span>
          <div><h2 className="font-heading font-bold">{title}</h2>{sub && <p className="text-xs text-neutral/70">{sub}</p>}</div>
        </div>
        {aside}
      </header>
      {children}
    </section>
  );
}

function Stat({ label, icon, big, bigCls, chip, chipCls, desc, footL, footR }: {
  label: string; icon: ReactNode; big: string; bigCls: string; chip: string; chipCls: string; desc: ReactNode; footL: ReactNode; footR?: string;
}) {
  return (
    <article className="flex flex-col rounded-2xl border border-primary/10 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between">
        <p className="text-xs font-bold uppercase tracking-wide text-neutral/60">{label}</p>
        <span className="grid size-9 place-items-center rounded-lg bg-tertiary/15 text-primary">{icon}</span>
      </div>
      <p className="mt-2 flex flex-wrap items-center gap-2"><span className={`font-heading text-4xl font-extrabold ${bigCls}`}>{big}</span><span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${chipCls}`}>{chip}</span></p>
      <div className="mt-2 flex-1 text-xs text-neutral/80">{desc}</div>
      <div className="mt-4 flex items-center justify-between gap-2 border-t border-primary/10 pt-3 text-xs font-semibold">
        <span className="text-emerald-700">{footL}</span>{footR && <span className="text-emerald-700">{footR}</span>}
      </div>
    </article>
  );
}

const ok = "bg-secondary/15 text-emerald-800";

const states={pending:"Belum dikumpulkan",late:"Tenggat lewat",graded:"Dinilai",submitted:"Sudah dikumpulkan",returned:"Dikembalikan"};
type Report={
  guardian:string; selected:string;
  children:{id:string;name:string;className:string|null}[];
  tasks:{id:string;subject:string;title:string;term:string;status:keyof typeof states;due:string|null}[];
  grades:Recap; attendance:HistoryData;
};
const list="divide-y divide-primary/10 px-5 text-sm";
const empty="py-5 text-sm text-ink-muted";

function Details({data}:{data:Report}) {
  const {grades,attendance}=data;
  const [term,setTerm]=useState(grades.current||grades.periods[0]?.id||"");
  const [month,setMonth]=useState(attendance.month);
  const tasks=data.tasks.filter(t=>t.term===term);
  const groups=semesterGroups(grades.groups,term);
  const marks=groups.flatMap(g=>g.items);
  const records=attendance.items.filter(i=>i.date.startsWith(month));
  const {counts,rate}=summary(records);
  const pending=tasks.filter(t=>t.status==="pending");
  const months=Array.from(new Set([attendance.month,...attendance.items.map(i=>i.date.slice(0,7))]));
  return <>
    <div className="grid gap-3 sm:grid-cols-2">
      <Field label="Semester tugas dan nilai">
        <select className={inputCls} value={term} onChange={e=>setTerm(e.target.value)}>
          {!grades.periods.length && <option value="">Belum ada semester aktif</option>}
          {grades.periods.map(p=><option key={p.id} value={p.id}>{p.label}</option>)}
        </select>
      </Field>
      <Field label="Bulan presensi">
        <select className={inputCls} value={month} onChange={e=>setMonth(e.target.value)}>
          {months.map(m=><option key={m} value={m}>{new Date(m+"-01").toLocaleDateString("id-ID",{month:"long",year:"numeric",timeZone:"Asia/Jakarta"})}</option>)}
        </select>
      </Field>
    </div>
    <div className="grid gap-4 md:grid-cols-3">
      <Stat label="Tugas terbuka" icon={<ClipboardList/>} big={String(pending.length)} bigCls="text-primary" chip={tasks.length+" tugas"} chipCls={ok}
        desc={tasks.filter(t=>t.status==="late").length+" tugas melewati tenggat tanpa kiriman"} footL={<a href="#tugas">Lihat tugas →</a>}/>
      <Stat label="Rata-rata sementara" icon={<BookOpen/>} big={formatScore(average(marks))} bigCls="text-primary" chip="Skala 100" chipCls={ok}
        desc={marks.length+" penilaian dengan bobot sama"} footL={<a href="#nilai">Lihat nilai →</a>}/>
      <Stat label="Kehadiran bulanan" icon={<CalendarCheck/>} big={rate} bigCls="text-primary" chip={records.length+" sesi"} chipCls={ok}
        desc={counts.present+" hadir · "+counts.sick+" sakit · "+counts.permitted+" izin · "+counts.absent+" alpa"} footL={<a href="#presensi">Lihat presensi →</a>}/>
    </div>
    <div className="grid items-start gap-5 xl:grid-cols-2">
      <div id="tugas"><Panel title="Pantauan Tugas" icon={<ClipboardList/>} sub="Pengumpulan dilakukan melalui akun siswa.">
        <div className={list}>
          {!tasks.length && <p className={empty}>Belum ada tugas pada semester ini.</p>}
          {tasks.map(t=><article className="space-y-2 py-4" key={t.id}>
            <div className="flex flex-wrap justify-between gap-2 text-xs font-bold text-primary">{t.subject}
              <span className={t.status==="late"?"text-red-700":"text-sin-green"}>{states[t.status]}</span></div>
            <h3 className="font-bold">{t.title}</h3><p className="text-xs text-ink-muted">{dateWIB(t.due)}</p>
          </article>)}
        </div>
      </Panel></div>
      <div id="nilai"><Panel title="Nilai per Mata Pelajaran" icon={<BookOpen/>} sub="Pilih mata pelajaran untuk melihat rincian.">
        <div className={list}>
          {!marks.length && <p className={empty}>Belum ada nilai pada semester ini.</p>}
          {groups.filter(g=>g.items.length).map(g=><details key={g.id} className="py-4">
            <summary className="cursor-pointer font-bold">{g.name} · {formatScore(average(g.items))}</summary>
            <div className="my-2 h-2 rounded-full bg-tint"><div className="h-full rounded-full bg-sin-green" style={{width:average(g.items)+"%"}}/></div>
            {g.items.map(m=><div key={m.id} className="mt-3">{m.title} · <b>{formatScore(m.score)} / {formatScore(m.max)}</b>
              {m.feedback && <p className="mt-1 text-ink-muted">Catatan guru · {m.feedback}</p>}</div>)}
          </details>)}
        </div>
      </Panel></div>
      <div id="presensi" className="xl:col-span-2"><Panel title="Riwayat Presensi" icon={<CalendarCheck/>}>
        <div className={list}>
          {!records.length && <p className={empty}>Belum ada presensi pada bulan ini.</p>}
          {records.map(r=><div key={r.id} className="flex flex-wrap justify-between gap-2 py-3">
            <span>{new Date(r.date).toLocaleDateString("id-ID",{dateStyle:"medium",timeZone:"Asia/Jakarta"})} · {r.subject} · {r.group}</span>
            <strong>{labels[r.status]}</strong>{r.notes && <p className="w-full text-ink-muted">{r.notes}</p>}
          </div>)}
        </div>
      </Panel></div>
    </div>
  </>;
}

export default function BerandaWaliPage() {
  const [student,setStudent]=useState("");
  const [data,setData]=useState<Report|null>(null);
  const [error,setError]=useState("");
  const [attempt,setAttempt]=useState(0);
  useEffect(()=>{
    const controller=new AbortController();
    const query=student?"?student="+encodeURIComponent(student):"";
    fetch("/api/wali/dashboard"+query,{cache:"no-store",signal:controller.signal})
      .then(async response=>{
        if (response.status===401) return window.location.replace("/login");
        const result=await response.json();
        if (controller.signal.aborted) return;
        if (result.success) setData(result.data);
        else setError(result.message||"Gagal memuat data.");
      }).catch(()=>{if (!controller.signal.aborted) setError("Koneksi terputus.");});
    return ()=>controller.abort();
  },[student,attempt]);
  const child=data?.children.find(c=>c.id===data.selected);
  if (error) return <p role="alert">{error} <button className="font-bold text-primary" onClick={()=>{setError("");setStudent("");setAttempt(n=>n+1);}}>Muat ulang beranda</button></p>;
  if (!data) return <p role="status">Memuat data belajar…</p>;
  return <div className="mx-auto max-w-6xl space-y-5 wrap-anywhere">
    <section className="grid items-center gap-4 rounded-2xl border border-primary/10 bg-white p-5 shadow-sm sm:grid-cols-2">
      <div><h1 className="font-heading text-xl font-extrabold">Selamat datang, {data.guardian}</h1>
        {child && <p className="mt-2 font-bold text-primary">{child.name} · {child.className||"Belum ada kelas aktif"}</p>}</div>
      {child ? <Field label="Pilih anak" className="min-w-0"><select className={inputCls} value={child.id}
        onChange={e=>{setData(null);setStudent(e.target.value);}}>
        {data.children.map(c=><option key={c.id} value={c.id}>{c.name} · {c.className||"Tanpa kelas"}</option>)}
      </select></Field> : <p>Belum ada akun anak yang siap ditampilkan. Pastikan anak sudah mengganti sandi awal dan hubungi admin untuk memeriksa tautan akun.</p>}
    </section>
    {child && <Details key={child.id} data={data}/>}
  </div>;
}
