"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRightLeft, History, Search, UserPlus, RefreshCw } from "lucide-react";
import { inputCls } from "@/components/ui/Field";
import { memberMatches, statusNames, type Roster } from "@/lib/kelas/members";
import MemberDialog, { type Selection } from "./MemberDialog";

const card = "rounded-2xl border border-primary/10 bg-white shadow-sm";
const button = "inline-flex items-center justify-center gap-2 rounded-lg border border-primary/15 px-3 py-2 text-sm font-semibold text-primary hover:bg-primary/5 disabled:opacity-40";
const size = 10;

export default function ClassMembers({ classId }: { classId: string }) {
  const router = useRouter();
  const endpoint = "/api/kelas/" + encodeURIComponent(classId) + "/anggota";
  const [data, setData] = useState<Roster | null>(null);
  const [error, setError] = useState("");
  const [revision, setRevision] = useState(0);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("active");
  const [page, setPage] = useState(1);
  const [dialog, setDialog] = useState<Selection | null>(null);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    fetch(endpoint, { cache: "no-store", signal }).then(async response => {
      const result = await response.json();
      if (signal.aborted) return;
      if (response.ok && result.success) setData(result.data);
      else setError(result.message || "Gagal memuat kelas.");
    }).catch(() => { if (!signal.aborted) setError("Gagal menghubungi server."); });
    return () => controller.abort();
  }, [endpoint, revision]);

  function reload() {
    setError("");
    setData(null);
    setPage(1);
    setRevision(n => n + 1);
  }
  const active = data?.members.filter(m => m.status === "active").length ?? 0;
  const rows = data?.members.filter(m => memberMatches(m, query, status)) ?? [];
  const offset = (page - 1) * size;
  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <Link className="inline-flex items-center gap-2 text-sm font-semibold text-primary" href="/admin/akademik/kelas">
        <ArrowLeft size={16}/> Manajemen Kelas
      </Link>
      {notice && <p role="status" className="rounded-xl bg-emerald-50 p-4 text-sin-green">{notice}</p>}
      {error ? <p role="alert">{error} <button className={button} onClick={reload}>Coba lagi</button></p>
        : !data ? <p role="status">Memuat anggota kelas…</p> : <>
          <header className="flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0 wrap-anywhere">
              <h1 className="font-heading text-3xl font-extrabold">Anggota Kelas {data.name}</h1>
              <p className="mt-2 text-neutral/75">Tahun ajaran {data.year} · Wali kelas {data.teacher ?? "belum ditentukan"}</p>
            </div>
            <button className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-bold text-white hover:bg-primary-dark"
              onClick={() => setDialog({ mode: "assign" })}><UserPlus size={17}/>Tambah Anggota</button>
          </header>
          <section className={card + " grid gap-3 p-5 md:grid-cols-[1fr_180px_auto]"}>
            <div className="relative"><Search size={17} className="absolute top-3 left-3 text-neutral/50"/>
              <input type="search" aria-label="Cari anggota" className={inputCls + " pl-10"} placeholder="Cari nama atau nomor induk..."
                value={query} onChange={e => { setQuery(e.target.value); setPage(1); }}/></div>
            <select aria-label="Filter status" className={inputCls} value={status} onChange={e => { setStatus(e.target.value); setPage(1); }}>
              <option value="">Semua status</option>
              {Object.entries(statusNames).map(([key,label]) => <option key={key} value={key}>{label}</option>)}
            </select>
            <button className={button} onClick={reload}><RefreshCw size={15}/>Muat ulang</button>
          </section>
          <section className={card + " overflow-hidden"}>
            <header className="flex flex-wrap items-center justify-between gap-2 border-b border-primary/10 px-5 py-4">
              <h2 className="font-heading text-lg font-bold">Daftar Anggota</h2>
              <span className="rounded-full bg-secondary/15 px-3 py-1 text-sm font-bold text-sin-green">{active} siswa aktif</span>
            </header>
            {!rows.length ? <p className="p-6 text-center text-neutral/70">Tidak ada anggota yang sesuai dengan pilihan ini.</p> :
              <ul className="divide-y divide-primary/10">{rows.slice(offset,offset+size).map(m =>
                <li key={m.id} className="grid items-center gap-3 px-5 py-4 text-sm lg:grid-cols-[1fr_140px_110px_auto]">
                  <div className="wrap-anywhere">
                    <Link className="font-bold text-primary hover:underline" href={"/admin/pengguna/siswa/" + m.id}>{m.name}</Link>
                    <p className="mt-1 text-xs text-neutral/70">Nomor induk {m.number || "belum diisi"}{!m.enabled && " · Akun nonaktif"}</p>
                  </div>
                  <span>Sejak {new Date(m.date).toLocaleDateString("id-ID", {timeZone:"Asia/Jakarta"})}</span>
                  <span className="w-fit rounded-full bg-surface px-3 py-1 text-xs font-bold">{statusNames[m.status]}</span>
                  <div className="flex flex-wrap gap-2">
                    <button className={button} onClick={() => setDialog({ mode:"history", member:m })}><History size={15}/>Riwayat</button>
                    {m.status === "active" && m.enabled && <button className={button} onClick={() => setDialog({ mode:"transfer", member:m })}><ArrowRightLeft size={15}/>Pindah Kelas</button>}
                  </div>
                </li>)}</ul>}
            {rows.length > size && <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-primary/10 p-4">
              <button className={button} disabled={page===1} onClick={() => setPage(page-1)}>Sebelumnya</button>
              {page} / {Math.ceil(rows.length/size)}
              <button className={button} disabled={offset+size>=rows.length} onClick={() => setPage(page+1)}>Berikutnya</button>
            </footer>}
          </section>
          {dialog && <MemberDialog selection={dialog} data={data} endpoint={endpoint} close={() => setDialog(null)}
            saved={message => { setDialog(null); setQuery(""); setStatus("active"); setNotice(message); reload(); router.refresh(); }}/>}
        </>}
    </div>
  );
}
