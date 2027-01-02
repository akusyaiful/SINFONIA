"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CalendarCheck } from "lucide-react";
import { labels, statuses, summary, type HistoryData } from "@/lib/attendance/model";
import Field, { inputCls } from "@/components/ui/Field";

const panel="space-y-4 rounded-2xl border border-line/60 bg-white p-5 shadow-sm";

export default function AttendanceHistory() {
  const [history,setHistory]=useState<HistoryData|null>(null);
  const [month,setMonth]=useState("");
  const [error,setError]=useState("");
  const [attempt,setAttempt]=useState(0);
  useEffect(()=>{
    const controller=new AbortController();
    fetch("/api/student/presensi",{cache:"no-store",signal:controller.signal})
      .then(r=>r.json()).then(result=>{
        if (controller.signal.aborted) return;
        if (!result.success) return setError(result.message||"Riwayat gagal dimuat.");
        setHistory(result.data);
        setMonth(result.data.month);
      }).catch(()=>{if (!controller.signal.aborted) setError("Periksa koneksi dan coba lagi.");});
    return ()=>controller.abort();
  },[attempt]);
  const items=history?.items.filter(item=>item.date.startsWith(month))??[];
  const {counts,rate}=summary(items);
  return <section className="mx-auto max-w-3xl space-y-5">
    <Link href="/student" className="font-bold text-primary">← Beranda Belajar</Link>
    <div className={panel}>
      <h1 className="flex items-center gap-2 font-heading text-xl font-extrabold text-sin-blue"><CalendarCheck/>Presensi &amp; Kehadiran</h1>
      {error ? <p role="alert">{error} <button className="font-bold text-primary" onClick={()=>{setError("");setAttempt(n=>n+1);}}>Coba lagi</button></p> :
        !history ? <p>Memuat riwayat…</p> : <>
          <Field label="Periode">
            <select className={inputCls} value={month} onChange={e=>setMonth(e.target.value)}>
              <option value="">Semua bulan</option>
              {Array.from(new Set([history.month,...history.items.map(i=>i.date.slice(0,7))])).map(m=>
                <option key={m} value={m}>{new Date(m+"-01").toLocaleDateString("id-ID",{month:"long",year:"numeric",timeZone:"Asia/Jakarta"})}</option>)}
            </select>
          </Field>
          <div className="rounded-xl bg-sin-blue p-4 text-white">
            <p className="font-heading text-3xl font-bold">{rate}</p>
            <p className="text-sm">Hadir di {counts.present} dari {items.length} sesi pelajaran</p>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {statuses.map(s=><div key={s} className="rounded-xl bg-tint p-3 text-sm text-sin-blue">
              {labels[s]}<strong className="block text-xl">{counts[s]}</strong>
            </div>)}
          </div>
        </>}
    </div>
    {history && <div className={panel}>
      <h2 className="font-heading text-lg font-bold">Riwayat presensi</h2>
      {!items.length && <p>Belum ada catatan pada periode ini. Pilih Semua bulan untuk melihat riwayat lain.</p>}
      {items.map(item=><article key={item.id} className="space-y-2 border-t border-line/60 pt-4 text-sm wrap-anywhere">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <strong>{item.subject} · {item.group}</strong>
          <span className="rounded-full bg-tint px-3 py-1 font-bold text-sin-blue">{labels[item.status]}</span>
        </div>
        <p>{new Date(item.date).toLocaleDateString("id-ID",{dateStyle:"full",timeZone:"Asia/Jakarta"})}</p>
        {item.notes && <p className="text-ink-muted">Catatan guru · {item.notes}</p>}
      </article>)}
    </div>}
  </section>;
}
