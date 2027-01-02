"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { BookOpenCheck } from "lucide-react";
import Field, { inputCls } from "@/components/ui/Field";
import type { Workspace } from "@/lib/teacher/model";
import { average, formatScore, kinds, semesterGroups, type Recap, type GradeGroup } from "@/lib/grades/model";

const panel="space-y-4 rounded-2xl border border-line/60 bg-white p-5 shadow-sm";

function Breakdown({group}:{group:GradeGroup}) {
  return <details className={panel+" wrap-anywhere"}>
    <summary className="cursor-pointer text-sm">
      <strong className="font-heading text-base text-sin-blue">{group.name}</strong>
      <span className="float-right ml-2 rounded-full bg-tint px-3 py-1 font-bold text-sin-blue">
        {formatScore(average(group.items))}
      </span>
      <span className="mt-1 block text-ink-muted">{group.className} · {group.items.length} penilaian</span>
    </summary>
    {!group.items.length && <p className="text-sm text-ink-muted">Belum ada nilai tercatat.</p>}
    {group.items.map(item=><article key={item.kind+item.id} className="space-y-2 border-t border-line/60 pt-3 text-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-bold">{item.title}</h3>
        <span className="font-bold text-sin-green">{formatScore(item.score)} / {formatScore(item.max)}</span>
      </div>
      <p className="text-ink-muted">{kinds[item.kind]}
        {item.recorded && " · "+new Date(item.recorded).toLocaleDateString("id-ID",{dateStyle:"medium",timeZone:"Asia/Jakarta"})}
        {" · Skala 100 · "+formatScore(average([item]))}
      </p>
      {item.feedback && <p className="rounded-lg bg-surface p-3 whitespace-pre-wrap">Catatan guru · {item.feedback}</p>}
    </article>)}
  </details>;
}

function RecapView({lesson}:{lesson?:string}) {
  const [data,setData]=useState<Recap|null>(null);
  const [term,setTerm]=useState("");
  const [search,setSearch]=useState("");
  const [error,setError]=useState("");
  const [attempt,setAttempt]=useState(0);
  useEffect(()=>{
    const controller=new AbortController();
    const url=lesson ? "/api/teacher/nilai?lesson="+lesson : "/api/student/nilai";
    fetch(url,{cache:"no-store",signal:controller.signal})
      .then(r=>r.json()).then(result=>{
        if (controller.signal.aborted) return;
        if (!result.success) return setError(result.message||"Nilai gagal dimuat.");
        const recap:Recap=result.data;
        setTerm(recap.current||recap.periods[0]?.id||"");
        setData(recap);
      }).catch(()=>{if (!controller.signal.aborted) setError("Periksa koneksi lalu coba lagi.");});
    return ()=>controller.abort();
  },[lesson,attempt]);

  if (error) return <p role="alert" className={panel}>{error} <button className="font-bold text-primary"
    onClick={()=>{setError("");setAttempt(n=>n+1);}}>Coba lagi</button></p>;
  if (!data) return <p role="status">Memuat rekap nilai…</p>;
  const groups=lesson ? data.groups : semesterGroups(data.groups,term);
  const items=groups.flatMap(g=>g.items);
  const visible=groups.filter(g=>g.name.toLowerCase().includes(search.trim().toLowerCase()));
  return <>
    {!lesson && !!data.periods.length && <Field label="Semester">
      <select className={inputCls} value={term} onChange={e=>{setTerm(e.target.value);setSearch("");}}>
        {data.periods.map(p=><option key={p.id} value={p.id}>{p.label}{p.id===data.current?" · Kini":""}</option>)}
      </select>
    </Field>}
    <section className="space-y-3 rounded-2xl bg-sin-blue p-5 text-white">
      <h2 className="text-sm font-bold">{lesson?"Rata-rata seluruh penilaian kelas":"Rata-rata semester"}</h2>
      <p className="font-heading text-3xl font-extrabold">{formatScore(average(items))} <span className="text-base font-medium">/ 100</span></p>
      <p className="text-sm">{items.length} penilaian · {groups.filter(g=>g.items.length).length} dari {groups.length} {lesson?"santri":"mapel"} sudah memiliki nilai</p>
      <p className="text-xs leading-5">Setiap nilai dikonversi ke skala 100 dan berbobot sama. Tugas yang belum dinilai tidak dihitung. Angka ini masih sementara.</p>
    </section>
    {!groups.length ? <p className={panel}>{lesson?"Belum ada santri aktif di kelas ini.":"Belum ada mata pelajaran untuk semester ini. Coba pilih semester lain."}</p> : <>
      <input type="search" aria-label={lesson?"Cari santri":"Cari mata pelajaran"} className={inputCls}
        placeholder={lesson?"Cari nama santri":"Cari mata pelajaran"} value={search} onChange={e=>setSearch(e.target.value)}/>
      {!visible.length && <p>Tidak ada hasil yang cocok.</p>}
      {visible.map(group=><Breakdown group={group} key={group.id}/>)}
    </>}
  </>;
}

export default function GradeBook({data}:{data?:Workspace}) {
  const lessons=data?.classes.flatMap(c=>c.lessons.map(l=>({id:l.id,label:c.name+" · "+l.name})));
  const [lesson,setLesson]=useState(lessons?.[0]?.id);
  return <div className="space-y-4">
    <section className={panel}>
      <h1 className="flex items-center gap-2 font-heading text-xl font-extrabold text-sin-blue">
        <BookOpenCheck/>{data?"Rekap Nilai":"Nilai Saya"}
      </h1>
      {data && <Field label="Kelas dan mata pelajaran">
        <select className={inputCls} value={lesson} onChange={e=>setLesson(e.target.value)}>
          {lessons?.map(l=><option key={l.id} value={l.id}>{l.label}</option>)}
        </select>
      </Field>}
      {data && <Link className="inline-block text-sm font-bold text-primary" href={"/teacher/tugas?semester="+data.semester}>Buka Tugas &amp; Penilaian →</Link>}
    </section>
    {data && !lesson ? <p>Belum ada mata pelajaran.</p> : <RecapView key={lesson} lesson={lesson}/>}
  </div>;
}
