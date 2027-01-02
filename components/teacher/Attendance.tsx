"use client";

import { useEffect, useState } from "react";
import { CalendarCheck } from "lucide-react";
import Field, { inputCls } from "@/components/ui/Field";
import type { Workspace } from "@/lib/teacher/model";
import { labels, statuses, type Sheet, type Row } from "@/lib/attendance/model";

const button="rounded-lg bg-primary px-4 py-2.5 text-sm font-bold text-white disabled:opacity-50";
const panel="rounded-2xl border border-line/60 bg-white p-5 shadow-sm";
const api="/api/teacher/presensi";

export default function Attendance({data}:{data:Workspace}) {
  const lessons=data.classes.flatMap(c=>c.lessons.map(l=>({id:l.id,label:c.name+" · "+l.name})));
  const [lesson,setLesson]=useState(lessons[0]?.id||"");
  const [date,setDate]=useState("");
  const [sheet,setSheet]=useState<Sheet|null>(null);
  const [error,setError]=useState("");
  const [notice,setNotice]=useState("");
  const [dirty,setDirty]=useState(false);
  const [busy,setBusy]=useState(false);
  const [retry,setRetry]=useState(0);

  useEffect(()=>{
    if (!lesson) return;
    const controller=new AbortController();
    const params=new URLSearchParams({lesson});
    if (date) params.set("date",date);
    fetch(api+"?"+params,{signal:controller.signal,cache:"no-store"})
      .then(r=>r.json()).then(result=>{
        if (controller.signal.aborted) return;
        if (result.success) setSheet(result.data);
        else setError(result.message||"Presensi gagal dimuat.");
      }).catch(()=>{if (!controller.signal.aborted) setError("Periksa koneksi dan coba lagi.");});
    return ()=>controller.abort();
  },[lesson,date,retry]);

  function load(nextLesson:string,nextDate:string) {
    if (dirty && !confirm("Buang perubahan presensi yang belum disimpan?")) return;
    setLesson(nextLesson);
    setDate(nextDate);
    setSheet(null);
    setDirty(false);
    setError("");
    setNotice("");
    setRetry(n=>n+1);
  }
  function update(rows:Row[]) {
    if (!sheet) return;
    setSheet({...sheet,rows});
    setDirty(true);
    setNotice("");
  }
  function change(id:string,patch:Partial<Pick<Row,"notes"|"status">>) {
    if (sheet) update(sheet.rows.map(row=>row.id===id?{...row,...patch}:row));
  }
  async function save() {
    if (!sheet || busy) return;
    setBusy(true);
    setError("");
    try {
      const response=await fetch(api,{method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({lesson,date:sheet.date,revision:sheet.revision,
          rows:sheet.rows.map(({id,status,notes})=>({id,status,notes}))})});
      const result=await response.json();
      if (!result.success) return setError(result.message||"Gagal menyimpan presensi.");
      setSheet(result.data);
      setDirty(false);
      setNotice("Presensi berhasil disimpan.");
    } catch { setError("Koneksi terputus. Muat ulang untuk memeriksa hasil penyimpanan."); }
    finally { setBusy(false); }
  }
  const missing=sheet?.rows.filter(r=>!r.status).length||0;
  return <fieldset disabled={busy} className="min-w-0 space-y-4">
    <section className={panel}>
      <h1 className="mb-4 flex items-center gap-2 font-heading text-xl font-extrabold text-sin-blue"><CalendarCheck/>Presensi Kelas</h1>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Kelas dan mata pelajaran" className="min-w-0">
          <select value={lesson} className={inputCls} onChange={e=>load(e.target.value,"")}>
            {lessons.map(l=><option value={l.id} key={l.id}>{l.label}</option>)}
          </select>
        </Field>
        <Field label="Tanggal presensi (WIB)" className="min-w-0">
          <input type="date" className={inputCls+" min-w-0"} min={sheet?.min} max={sheet?.max}
            value={sheet?.date||date} onChange={e=>{if(e.target.value && e.target.validity.valid) load(lesson,e.target.value);}}/>
        </Field>
      </div>
    </section>
    {error && <div role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-800">{error}
      <button className="ml-3 font-bold underline" onClick={()=>load(lesson,date)}>Muat ulang</button></div>}
    {notice && <p role="status" className="rounded-xl bg-emerald-50 p-4 text-sin-green">{notice}</p>}
    {!sheet ? !error && <p>Memuat presensi…</p> : !sheet.rows.length ?
      <p className={panel}>Belum ada santri aktif pada tanggal ini.</p> :
      <section className={panel}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-heading font-bold">{sheet.rows.length} santri · {sheet.revision?"Koreksi presensi":"Sesi baru"}</h2>
          <button className="rounded-lg bg-tint px-3 py-2 text-sm font-bold text-sin-blue disabled:opacity-50"
            disabled={!missing} onClick={()=>update(sheet.rows.map(r=>r.status?r:{...r,status:"present"}))}>Tandai yang kosong hadir</button>
        </div>
        <p className="my-3 text-sm text-ink-muted">{statuses.map(s=>labels[s]+" "+sheet.rows.filter(r=>r.status===s).length).join(" · ")}</p>
        {sheet.rows.map((row,i)=><div key={row.id} className="grid items-center gap-3 border-t border-line/60 py-4 xl:grid-cols-[1fr_2fr_1.3fr]">
          <strong className="text-sm wrap-anywhere">{i+1}. {row.name}</strong>
          <div role="group" aria-label={"Status "+row.name} className="grid grid-cols-4 gap-1">
            {statuses.map(s=><button key={s} aria-pressed={row.status===s} onClick={()=>change(row.id,{status:s})}
              className="rounded-lg border border-line/70 py-2.5 text-xs font-bold hover:bg-tint aria-pressed:bg-sin-blue aria-pressed:text-white">{labels[s]}</button>)}
          </div>
          <input className={inputCls} placeholder="Catatan untuk santri" aria-label={"Catatan "+row.name}
            maxLength={300} value={row.notes} onChange={e=>change(row.id,{notes:e.target.value})}/>
        </div>)}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line/60 pt-4">
          <span className="text-sm">{missing?missing+" belum diisi":dirty?"Perubahan belum disimpan":"Semua terisi"}</span>
          <button className={button} disabled={busy||!!missing||!dirty} onClick={save}>{busy?"Menyimpan…":"Simpan Presensi"}</button>
        </div>
      </section>}
  </fieldset>;
}
