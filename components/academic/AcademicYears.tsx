"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  House, Search, CalendarDays, CalendarCheck, BookOpen, Plus, Eye, Pencil,
  Trash2, ChevronLeft, ChevronRight, FilterX, CircleCheck, RefreshCw,
} from "lucide-react";
import { inputCls } from "@/components/ui/Field";
import type { Period } from "@/lib/academic/periods";
import PeriodDialog, { range, type DialogState } from "./PeriodDialog";

const card = "rounded-2xl border border-primary/10 bg-white shadow-sm";
const icon = "rounded-md p-2 text-neutral/70 hover:bg-primary/5 hover:text-primary disabled:opacity-30";
const size = 6;

export default function AcademicYears() {
  const router = useRouter();
  const [years, setYears] = useState<Period[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [dialog, setDialog] = useState<DialogState | null>(null);

  const [revision, setRevision] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    fetch("/api/tahun-ajaran", { cache: "no-store", signal })
      .then(async response => {
        const result = await response.json();
        if (signal.aborted) return;
        if (response.ok && result.success) setYears(result.data);
        else setError(result.message || "Gagal memuat tahun ajaran.");
      })
      .catch(() => {
        if (!signal.aborted) setError("Gagal menghubungi server. Periksa koneksi Anda.");
      })
      .finally(() => {
        if (!signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [revision]);

  function reset() {
    setQuery("");
    setStatus("");
    setPage(1);
  }
  function reload() {
    setLoading(true);
    setError("");
    setRevision(value => value + 1);
  }
  const active = years.find(y => y.is_active);
  const current = active?.semesters.find(s => s.is_current);
  const stats = [
    { label: "Total tahun ajaran", value: years.length, icon: CalendarDays },
    { label: "Tahun ajaran aktif", value: active?.name ?? "Belum ada", icon: CalendarCheck },
    { label: "Semester berjalan", value: current?.name ?? "Belum ada", icon: BookOpen },
  ];
  const filtered = years.filter(y => y.name.includes(query.trim()) &&
    (!status || y.is_active === (status === "active")));
  const pages = Math.max(1, Math.ceil(filtered.length / size));
  const offset = (page - 1) * size;

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-sm text-neutral/70">
        <Link href="/admin" className="inline-flex items-center gap-1.5 hover:text-primary"><House size={14}/>Beranda</Link>
        <span>/</span> Manajemen Akademik <span>/</span>
        <span className="font-semibold text-primary">Tahun Ajaran</span>
      </nav>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-heading text-3xl font-extrabold">Tahun Ajaran &amp; Semester</h1>
          <p className="mt-2 text-neutral/80">Atur tanggal semester dan pilih tahun ajaran aktif MI Nashrul Fajar.</p>
        </div>
        <button disabled={loading || !!error} onClick={() => setDialog({ mode: "create" })}
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-bold text-white hover:bg-primary-dark disabled:opacity-50">
          <Plus size={17}/> Tambah Tahun Ajaran
        </button>
      </div>
      {message && <p role="status" className="rounded-xl bg-emerald-50 p-4 text-sm text-sin-green">{message}</p>}
      <section className="grid gap-4 lg:grid-cols-3">
        {stats.map(({ label, value, icon: Icon }) => (
          <article key={label} className={card + " flex items-center gap-4 p-4"}>
            <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-tertiary/15 text-primary"><Icon size={20}/></span>
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-neutral/60">{label}</p>
              <p className="font-heading text-lg font-extrabold capitalize">{loading || error ? "—" : value}</p>
            </div>
          </article>
        ))}
      </section>
      <section className={card + " grid gap-3 p-5 md:grid-cols-[1fr_180px_auto]"}>
        <div className="relative">
          <Search className="absolute left-3 top-3 text-neutral/50" size={17}/>
          <input type="search" aria-label="Cari tahun ajaran" placeholder="Cari tahun ajaran..." value={query}
            onChange={e => { setQuery(e.target.value); setPage(1); }} className={inputCls + " pl-10"}/>
        </div>
        <select aria-label="Filter status" className={inputCls} value={status} onChange={e => { setStatus(e.target.value); setPage(1); }}>
          <option value="">Semua Status</option><option value="active">Aktif</option><option value="inactive">Nonaktif</option>
        </select>
        <button className="inline-flex items-center justify-center gap-2 rounded-lg border border-primary/15 px-4 py-2 text-sm font-semibold hover:bg-primary/5" onClick={reset}><FilterX size={16}/> Reset</button>
      </section>
      <section className={card + " overflow-hidden"}>
        <h2 className="border-b border-primary/10 px-5 py-4 font-heading text-lg font-bold">Daftar Tahun Ajaran</h2>
        {loading ? <p role="status" className="p-8 text-center">Memuat tahun ajaran…</p>
          : error ? <div role="alert" className="p-6 text-center text-red-700">{error}
            <button className="mx-auto mt-3 flex items-center gap-2 text-primary" onClick={reload}><RefreshCw size={16}/> Coba lagi</button></div>
          : !filtered.length ? <p className="p-8 text-center text-neutral/70">{years.length ? "Tidak ada tahun ajaran yang sesuai dengan pencarian atau filter." : "Belum ada tahun ajaran. Tambahkan periode pertama untuk memulai."}</p>
          : <>
            <div className="hidden grid-cols-[1fr_1.6fr_1fr_1fr] gap-3 bg-surface px-5 py-3 text-xs font-bold uppercase tracking-wide text-neutral/70 lg:grid">
              <span>Tahun ajaran</span><span>Periode</span><span>Status</span><span className="text-right">Aksi</span>
            </div>
            <ul className="divide-y divide-primary/10">
              {filtered.slice(offset, offset + size).map(year => (
                <li key={year.id} className="grid items-center gap-3 px-5 py-4 text-sm hover:bg-surface/50 lg:grid-cols-[1fr_1.6fr_1fr_1fr]">
                  <button className="w-fit font-heading text-base font-bold text-primary hover:underline" onClick={() => setDialog({ mode: "detail", year })}>{year.name}</button>
                  <div>{range(year.start_date, year.end_date)}<p className="mt-1 text-xs text-neutral/65">{year.semesters.length} semester</p></div>
                  <span className={"w-fit rounded-full px-3 py-1 text-xs font-bold " + (year.is_active ? "bg-secondary/15 text-sin-green" : "bg-slate-100 text-neutral/70")}>{year.is_active ? "Aktif" : "Nonaktif"}</span>
                  <div className="flex lg:justify-end">
                    {([
                      ["detail", "Detail", Eye], ["edit", "Edit", Pencil],
                      ["activate", "Aktifkan", CircleCheck], ["delete", "Hapus", Trash2],
                    ] as const).map(([mode, label, Icon]) => (
                      <button key={mode} aria-label={label + " " + year.name} title={label}
                        className={icon + (mode === "delete" ? " hover:text-red-700" : "")}
                        disabled={year.is_active && (mode === "activate" || mode === "delete")}
                        onClick={() => setDialog({ mode, year })}><Icon size={17}/></button>
                    ))}
                  </div>
                </li>
              ))}
            </ul>
            <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-primary/10 px-5 py-3 text-sm">
              <span>{offset + 1}–{Math.min(offset + size, filtered.length)} dari {filtered.length} tahun ajaran</span>
              <div className="flex items-center gap-2">
                <button aria-label="Sebelumnya" className={icon} disabled={page === 1} onClick={() => setPage(page - 1)}><ChevronLeft size={17}/></button>
                {page} / {pages}
                <button aria-label="Berikutnya" className={icon} disabled={page === pages} onClick={() => setPage(page + 1)}><ChevronRight size={17}/></button>
              </div>
            </footer>
          </>}
      </section>
      {dialog && <PeriodDialog state={dialog} active={active?.name} close={() => setDialog(null)} saved={notice => {
        setDialog(null);
        setMessage(notice);
        reset();
        reload();
        router.refresh();
      }}/>}
    </div>
  );
}
