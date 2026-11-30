"use client";

import { useState } from "react";
import Link from "next/link";
import {
  House, Search, FileSpreadsheet, Download, UserPlus, Users, Mars, Venus, ShieldCheck, FilterX,
  SlidersHorizontal, X, ChevronDown, Eye, Pencil, KeyRound, EllipsisVertical, MessageCircle,
  BookOpen, Send, ListChecks, ChevronLeft, ChevronRight, ContactRound,
} from "lucide-react";
import { daftarSiswa, statistikSiswa } from "@/lib/dummy-daftar-siswa";

const statIcon = { total: Users, ikhwan: Mars, akhwat: Venus, akun: ShieldCheck };
const outline = "inline-flex items-center gap-2 rounded-lg border border-primary/15 bg-white px-4 py-2.5 text-sm font-semibold hover:bg-primary/5";
const sel = "w-full appearance-none rounded-lg border border-primary/15 bg-white py-2.5 pl-3.5 pr-9 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20";
const iconBtn = "rounded-md p-1.5 text-neutral/70 hover:bg-primary/5 hover:text-primary";

function Select({ label, options, value, onChange }: { label: string; options: string[]; value: string; onChange: (v: string) => void }) {
  return (
    <label className="relative block">
      <span className="sr-only">{label}</span>
      <select className={sel} value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map((o) => <option key={o}>{o}</option>)}
      </select>
      <ChevronDown size={16} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-neutral/60" />
    </label>
  );
}

export default function DaftarSiswa() {
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("Semua Status");
  const [kelas, setKelas] = useState("Kelas 4-A (Thalhah)");
  const [ta, setTa] = useState("2024/2025 Genap");
  const [pilih, setPilih] = useState<string[]>([]);

  const baris = daftarSiswa.filter((r) => {
    const cocokQ = `${r.nama} ${r.nisn}`.toLowerCase().includes(q.trim().toLowerCase());
    const cocokS = status === "Semua Status" || (status === "Aktif Terverifikasi" ? r.status === "aktif" : r.status === "belum");
    return cocokQ && cocokS;
  });
  const semua = baris.length > 0 && baris.every((r) => pilih.includes(r.nisn));
  const toggle = (n: string) => setPilih((p) => (p.includes(n) ? p.filter((x) => x !== n) : [...p, n]));
  const reset = () => { setQ(""); setStatus("Semua Status"); setKelas("Kelas 4-A (Thalhah)"); setTa("2024/2025 Genap"); };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-sm text-neutral/70">
        <Link href="/admin" className="inline-flex items-center gap-1.5 hover:text-primary"><House size={14} /> Beranda</Link>
        <span>/</span><span>Manajemen Pengguna</span><span>/</span>
        <span className="font-semibold text-primary">Data Siswa</span>
      </nav>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-lg">
          <h1 className="font-heading text-3xl font-extrabold">Manajemen Data Siswa</h1>
          <p className="mt-2 text-neutral/80">Kelola basis data santri, rombongan belajar, status keaktifan akun, dan relasi wali murid MI Nashrul Fajar.</p>
        </div>
        <div className="flex flex-wrap justify-end gap-3">
          <button className={outline}><FileSpreadsheet size={16} /> Impor Massal (Excel)</button>
          <button className={outline}><Download size={16} /> Ekspor Data (.xlsx / .csv)</button>
          <Link href="/admin/pengguna/siswa/tambah" className="inline-flex items-center gap-2 rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-dark">
            <UserPlus size={16} /> Tambah Siswa Baru
          </Link>
        </div>
      </div>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statistikSiswa.map((s) => {
          const Icon = statIcon[s.icon];
          const hijau = s.icon === "akun";
          return (
            <article key={s.label} className="flex items-center gap-4 rounded-2xl border border-primary/10 bg-white p-4 shadow-sm">
              <span className={`grid size-11 place-items-center rounded-xl ${hijau ? "bg-secondary/15 text-secondary" : "bg-tertiary/15 text-primary"}`}><Icon size={20} /></span>
              <div>
                <p className="text-xs font-bold uppercase tracking-wide text-neutral/60">{s.label}</p>
                <p className={`font-heading text-lg font-extrabold ${hijau ? "text-emerald-700" : ""}`}>{s.nilai}</p>
              </div>
            </article>
          );
        })}
      </section>

      <section className="rounded-2xl border border-primary/10 bg-white p-5 shadow-sm">
        <div className="grid gap-3 md:grid-cols-[1fr_200px_180px_170px_auto]">
          <label className="relative block">
            <span className="sr-only">Cari santri</span>
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral/50" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari nama santri, NISN, atau NIK..."
              className="w-full rounded-lg border border-primary/15 bg-white py-2.5 pl-10 pr-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20" />
          </label>
          <Select label="Kelas" value={kelas} onChange={setKelas} options={["Kelas 4-A (Thalhah)", "Kelas 4-B", "Kelas 5-A"]} />
          <Select label="Tahun ajaran" value={ta} onChange={setTa} options={["2024/2025 Genap", "2024/2025 Ganjil"]} />
          <Select label="Status" value={status} onChange={setStatus} options={["Semua Status", "Aktif Terverifikasi", "Belum Aktivasi"]} />
          <div className="flex gap-2">
            <button aria-label="Hapus filter" onClick={reset} className={`${outline} px-3`}><FilterX size={16} /></button>
            <button aria-label="Filter lanjutan" className={`${outline} px-3`}><SlidersHorizontal size={16} /></button>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-primary/10 pt-3 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-neutral/70">Filter Aktif:</span>
            {[`Kelas: ${kelas.replace("Kelas ", "").split(" ")[0]}`, `TA: ${ta}`].map((c) => (
              <span key={c} className="inline-flex items-center gap-1.5 rounded-full bg-tertiary/15 px-2.5 py-1 font-semibold text-primary">{c}<X size={12} /></span>
            ))}
            <button onClick={reset} className="font-semibold text-primary hover:underline">Reset Semua</button>
          </div>
          <p className="text-neutral/70">Ditemukan <b className="text-neutral">28 santri</b> dalam kelas ini (total 548 santri terdaftar)</p>
        </div>
      </section>

      <section className="overflow-hidden rounded-2xl border border-primary/10 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[960px] text-left text-sm">
            <thead className="bg-tertiary/10 text-xs font-bold uppercase tracking-wide text-neutral/70">
              <tr>
                <th className="w-12 px-4 py-3"><input type="checkbox" aria-label="Pilih semua" checked={semua} onChange={() => setPilih(semua ? [] : baris.map((r) => r.nisn))} className="size-4 accent-primary" /></th>
                <th className="px-3 py-3">NISN & Foto Santri</th><th className="px-3 py-3">Kelas & Rombel</th>
                <th className="px-3 py-3">Wali Murid / Orang Tua</th><th className="px-3 py-3">Status Akun Portal</th>
                <th className="px-3 py-3">Capaian Tahfidz & Nilai</th><th className="px-3 py-3 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-primary/10">
              {baris.length === 0 && <tr><td colSpan={7} className="px-4 py-10 text-center text-neutral/60">Tidak ada santri yang cocok dengan pencarian.</td></tr>}
              {baris.map((r) => (
                <tr key={r.nisn} className="hover:bg-surface/60">
                  <td className="px-4 py-4"><input type="checkbox" aria-label={`Pilih ${r.nama}`} checked={pilih.includes(r.nisn)} onChange={() => toggle(r.nisn)} className="size-4 accent-primary" /></td>
                  <td className="px-3 py-4">
                    <div className="flex items-center gap-3">
                      <span className="grid size-11 shrink-0 place-items-center rounded-full bg-primary/10 text-sm font-bold text-primary">{r.nama.split(" ").slice(0, 2).map((w) => w[0]).join("")}</span>
                      <div>
                        <p className="font-bold">{r.nama}</p>
                        <p className="mt-0.5 flex items-center gap-2 text-xs text-neutral/70">NISN: <span className="font-mono">{r.nisn}</span>
                          <span className={`rounded px-1.5 py-0.5 font-semibold ${r.gender === "Ikhwan" ? "bg-tertiary/15 text-primary" : "bg-secondary/15 text-emerald-800"}`}>{r.gender}</span></p>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-4">
                    <span className="rounded-full bg-tertiary/15 px-2.5 py-0.5 text-xs font-bold text-primary">Kelas {r.kelas}</span>
                    <p className="mt-1.5 flex items-center gap-1.5 text-xs text-neutral/70"><ContactRound size={13} /> {r.waliKelas}</p>
                  </td>
                  <td className="px-3 py-4">
                    <p className="font-semibold">{r.wali}</p>
                    <p className="mt-0.5 flex items-center gap-1.5 text-xs font-semibold text-emerald-700"><MessageCircle size={13} /> {r.hp}</p>
                  </td>
                  <td className="px-3 py-4">
                    <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold ${r.status === "aktif" ? "bg-secondary/15 text-emerald-800" : "bg-amber-100 text-amber-700"}`}>
                      <span className={`size-1.5 rounded-full ${r.status === "aktif" ? "bg-emerald-600" : "bg-amber-500"}`} />
                      {r.status === "aktif" ? "Aktif Terverifikasi" : "Belum Aktivasi"}
                    </span>
                  </td>
                  <td className="px-3 py-4">
                    <p className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700"><BookOpen size={13} /> {r.juz}</p>
                    <div className="mt-1.5 flex items-center gap-3 text-xs text-neutral/70">
                      <div className="h-2 w-20 rounded-full bg-tertiary/15"><div className="h-2 rounded-full bg-secondary" style={{ width: `${r.progres}%` }} /></div>
                      Rata-rata <b className="text-neutral">{r.rata}</b>
                    </div>
                  </td>
                  <td className="px-3 py-4">
                    <div className="flex items-center justify-center gap-1">
                      <Link href="/admin/pengguna/siswa/detail" aria-label="Lihat detail" className={iconBtn}><Eye size={17} /></Link>
                      <button aria-label="Ubah" className={iconBtn}><Pencil size={17} /></button>
                      <button aria-label={r.status === "aktif" ? "Reset kata sandi" : "Kirim aktivasi"} className={iconBtn}>{r.status === "aktif" ? <KeyRound size={17} /> : <Send size={17} className="text-emerald-700" />}</button>
                      <button aria-label="Menu lain" className={iconBtn}><EllipsisVertical size={17} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-primary/10 px-5 py-4 text-sm">
          <div className="flex items-center gap-4 text-neutral/80">
            <p>Menampilkan <b>1 - {baris.length}</b> dari <b>548</b> santri</p>
            <label className="flex items-center gap-2 text-xs">Baris per halaman:
              <select className="rounded-md border border-primary/15 bg-white px-2 py-1 text-sm" defaultValue="6">{[6, 12, 24].map((n) => <option key={n}>{n}</option>)}</select>
            </label>
          </div>
          <div className="flex items-center gap-1.5 text-sm font-semibold">
            <button disabled className="inline-flex items-center gap-1 rounded-md border border-primary/10 px-3 py-1.5 text-neutral/40"><ChevronLeft size={14} /> Sebelumnya</button>
            <button className="rounded-md bg-brand px-3 py-1.5 text-white">1</button>
            {["2", "3", "…", "92"].map((n) => <button key={n} className="rounded-md border border-primary/10 px-3 py-1.5 hover:bg-primary/5">{n}</button>)}
            <button className="inline-flex items-center gap-1 rounded-md border border-primary/15 px-3 py-1.5 hover:bg-primary/5">Selanjutnya <ChevronRight size={14} /></button>
          </div>
        </div>
      </section>

      <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-primary/15 bg-tertiary/10 p-4">
        <div className="flex items-start gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-primary text-white"><ListChecks size={18} /></span>
          <div className="max-w-xl text-sm">
            <p className="font-heading font-bold text-brand">Aksi Cepat Multi-Seleksi {pilih.length > 0 && <span className="font-normal">({pilih.length} santri dipilih)</span>}</p>
            <p className="text-neutral/80">Pilih santri melalui kotak centang tabel untuk mutasi kelas kolektif, cetak kartu santri, atau broadcast pengumuman wali.</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-3">
          <button className="rounded-lg border border-primary/10 bg-white px-4 py-2 text-xs font-bold hover:bg-primary/5">Cetak Kartu Ujian Massal</button>
          <button className="rounded-lg bg-brand px-4 py-2 text-xs font-bold text-white hover:bg-brand-dark">Kirim Notifikasi Wali (WhatsApp)</button>
        </div>
      </section>
    </div>
  );
}
