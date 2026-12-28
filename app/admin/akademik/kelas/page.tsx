"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { House, Search, DoorOpen, Users, Contact, Plus, Eye, Pencil, Trash2, ChevronLeft, ChevronRight, FilterX } from "lucide-react";
import { inputCls } from "@/components/ui/Field";
import ClassDialog, { grades, type Selection } from "@/components/academic/ClassDialog";
import { filterClasses, type ClassData } from "@/lib/kelas/model";

const card = "rounded-2xl border border-primary/10 bg-white shadow-sm";
const icon = "rounded-lg p-2 text-neutral/70 hover:bg-primary/5 hover:text-primary disabled:opacity-30";
const size = 6;

export default function ClassesPage() {
  const router = useRouter();
  const [data, setData] = useState<ClassData>({ classes: [], years: [], teachers: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [revision, setRevision] = useState(0);
  const [notice, setNotice] = useState("");
  const [period, setPeriod] = useState<string | null>(null);
  const [grade, setGrade] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [dialog, setDialog] = useState<Selection | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    fetch("/api/kelas", { signal, cache: "no-store" }).then(async response => {
      const result = await response.json();
      if (signal.aborted) return;
      if (response.ok && result.success) setData(result.data);
      else setError(result.message || "Gagal memuat kelas.");
    }).catch(() => {
      if (!signal.aborted) setError("Gagal menghubungi server.");
    }).finally(() => { if (!signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [revision]);

  function reset(year: string | null) {
    setQuery("");
    setGrade("");
    setPeriod(year);
    setPage(1);
  }
  function reload() {
    setError("");
    setLoading(true);
    setRevision(n => n + 1);
  }

  const active = data.years.find(y => y.is_active)?.id ?? "";
  const year = period ?? active;
  const rows = filterClasses(data.classes, year, grade, query);
  const offset = (page - 1) * size;
  const stats = [
    { title: "Jumlah kelas", value: rows.length, icon: DoorOpen },
    { title: "Penempatan siswa aktif", value: rows.reduce((sum, row) => sum + row.students, 0), icon: Users },
    { title: "Kelas tanpa wali", value: rows.filter(row => !row.homeroom_teacher_id).length, icon: Contact },
  ];
  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-sm text-neutral/70">
        <Link href="/admin" className="inline-flex items-center gap-1.5"><House size={14}/>Beranda</Link> /
        <Link href="/admin/akademik">Manajemen Akademik</Link> /
        <span className="font-semibold text-primary">Kelas</span>
      </nav>
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div><h1 className="font-heading text-3xl font-extrabold">Manajemen Kelas</h1>
          <p className="mt-2 text-neutral/80">Kelola kelas dan wali kelas MI Nashrul Fajar per tahun ajaran.</p></div>
        <button disabled={loading || !!error || !data.years.length} onClick={() => setDialog({ mode: "create" })}
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-bold text-white hover:bg-primary-dark disabled:opacity-50">
          <Plus size={17}/> Tambah Kelas
        </button>
      </header>
      {notice && <p role="status" className="rounded-xl bg-emerald-50 p-4 text-sm text-sin-green">{notice}</p>}
      <section className="grid gap-4 lg:grid-cols-3">
        {stats.map(({ title, value, icon: Icon }) => <article key={title} className={card + " flex items-center gap-4 p-4"}>
          <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-tertiary/15 text-primary"><Icon size={20}/></span>
          <div><p className="text-xs font-bold uppercase tracking-wide text-neutral/60">{title}</p>
            <p className="font-heading text-lg font-extrabold">{loading || error ? "—" : value}</p></div>
        </article>)}
      </section>
      <section className={card + " grid gap-3 p-5 md:grid-cols-2 xl:grid-cols-[1fr_190px_170px_auto]"}>
        <div className="relative"><Search size={17} className="absolute left-3 top-3 text-neutral/50"/>
          <input type="search" aria-label="Cari kelas atau wali" placeholder="Cari kelas atau wali kelas..." className={inputCls + " pl-10"}
            value={query} onChange={e => { setQuery(e.target.value); setPage(1); }}/></div>
        <select aria-label="Filter tahun ajaran" value={year} className={inputCls} onChange={e => { setPeriod(e.target.value); setPage(1); }}>
          <option value="">Semua Tahun Ajaran</option>
          {data.years.map(y => <option key={y.id} value={y.id}>{y.name}{y.is_active && " (aktif)"}</option>)}
        </select>
        <select aria-label="Filter tingkat" value={grade} className={inputCls} onChange={e => { setGrade(e.target.value); setPage(1); }}>
          <option value="">Semua Tingkat</option>
          {grades.map(n => <option key={n} value={n}>Tingkat {n}</option>)}
        </select>
        <button onClick={() => reset(null)} className="inline-flex items-center justify-center gap-2 rounded-lg border border-primary/15 px-4 py-2 text-sm font-semibold"><FilterX size={16}/>Reset</button>
      </section>
      <section className={card + " overflow-hidden"}>
        <h2 className="border-b border-primary/10 px-5 py-4 font-heading text-lg font-bold">Daftar Kelas</h2>
        {loading ? <p role="status" className="p-6 text-center">Memuat kelas…</p>
          : error ? <div role="alert" className="p-6 text-center text-red-700">{error} <button onClick={reload} className="text-primary underline">Coba lagi</button></div>
          : !data.years.length ? <Link href="/admin/akademik" className="block p-6 text-center text-primary underline">Tambahkan tahun ajaran terlebih dahulu</Link>
          : !rows.length ? <p className="p-6 text-center">Tidak ada kelas untuk pilihan ini.</p>
          : <>
            <div className="hidden grid-cols-[1.2fr_1fr_1.6fr_1fr_110px] gap-3 bg-surface px-5 py-3 text-xs font-bold uppercase text-neutral/70 lg:grid">
              <span>Kelas</span><span>Tahun ajaran</span><span>Wali kelas</span><span>Siswa aktif</span><span className="text-right">Aksi</span>
            </div>
            <ul className="divide-y divide-primary/10">
              {rows.slice(offset, offset + size).map(row => <li key={row.id} className="grid items-center gap-3 px-5 py-4 text-sm wrap-anywhere hover:bg-surface/50 lg:grid-cols-[1.2fr_1fr_1.6fr_1fr_110px]">
                <div><button onClick={() => setDialog({ mode: "detail", row })} className="text-left font-heading text-base font-bold text-primary hover:underline">{row.name}</button>
                  <p className="text-xs text-neutral/70">Tingkat {row.grade_level}</p></div>
                <span>{data.years.find(y => y.id === row.academic_year_id)?.name}</span>
                <span><span className="lg:hidden">Wali kelas · </span>{row.teacher_name ?? <span className="text-amber-800">Belum ditentukan</span>}</span>
                <Link href={`/admin/akademik/kelas/${row.id}/anggota`} aria-label={"Kelola anggota " + row.name}
                  className="w-fit text-xs font-bold text-primary hover:underline">
                  <span className="mb-1 block w-fit rounded-full bg-secondary/15 px-3 py-1 text-sin-green">{row.students} siswa</span>
                  Kelola anggota
                </Link>
                <div className="flex lg:justify-end">
                  {([["detail","Detail",Eye],["edit","Edit",Pencil],["delete","Hapus",Trash2]] as const).map(([mode,title,Icon]) =>
                    <button key={mode} aria-label={title + " " + row.name} title={title} className={icon + (mode === "delete" ? " hover:text-red-700" : "")}
                      onClick={() => setDialog({ mode, row })}><Icon size={17}/></button>)}
                </div>
              </li>)}
            </ul>
            <footer className="flex items-center justify-between border-t border-primary/10 px-5 py-3 text-sm">
              <span>{offset + 1}–{Math.min(offset + size, rows.length)} dari {rows.length} kelas</span>
              <div className="flex items-center gap-2">
                <button aria-label="Sebelumnya" className={icon} disabled={page === 1} onClick={() => setPage(page - 1)}><ChevronLeft size={17}/></button>
                {page} / {Math.ceil(rows.length / size)}
                <button aria-label="Berikutnya" className={icon} disabled={offset + size >= rows.length} onClick={() => setPage(page + 1)}><ChevronRight size={17}/></button>
              </div>
            </footer>
          </>}
      </section>
      {dialog && <ClassDialog selection={dialog} data={data} year={year || active} close={() => setDialog(null)}
        saved={(message, target) => { setDialog(null); setNotice(message); reset(target); reload(); router.refresh(); }}/>}
    </div>
  );
}
