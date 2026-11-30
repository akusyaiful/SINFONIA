'use client';

import Link from 'next/link';
import { useState } from 'react';
import {
  BookOpen,
  Building2,
  ChevronRight,
  Clock,
  Home,
  Megaphone,
  Search,
  Users,
  ClipboardCheck,
  BookMarked,
  Scale,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { daftarKelas, statKurikulum, type DataKelas, type MapelTag } from '@/data/kelasData';

// ─── helpers ───────────────────────────────────────────────────────────────

const mapelColor: Record<MapelTag['warna'], string> = {
  biru:   'bg-[#EAF1FF] text-[#2455A4]',
  hijau:  'bg-[#EAF8F2] text-[#159B78]',
  ungu:   'bg-[#F3EAFE] text-[#7C3AED]',
  orange: 'bg-[#FFF4E6] text-[#D99A32]',
};

const kurikulumBar: Record<string, string> = {
  hijau: 'bg-[#159B78]',
  biru:  'bg-[#2455A4]',
};

// ─── sub-komponen kartu kelas ───────────────────────────────────────────────

function KelasCard({ kelas, toast }: { kelas: DataKelas; toast: (m: string) => void }) {
  const isWali = kelas.role === 'wali';

  return (
    <article
      className={cn(
        'flex flex-col rounded-2xl border p-5 shadow-card bg-white',
        isWali
          ? 'border-[#2455A4] ring-1 ring-[#2455A4]/20'
          : 'border-line'
      )}
    >
      {/* Role badge */}
      <div className="mb-3 flex items-center justify-between gap-2">
        <span
          className={cn(
            'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold',
            isWali
              ? 'bg-[#EAF1FF] text-[#2455A4]'
              : 'bg-[#F3EAFE] text-[#7C3AED]'
          )}
        >
          <Users size={11} />
          {isWali ? 'Wali Kelas & Guru Pengampu' : 'Guru Mata Pelajaran'}
        </span>

        {/* ikon ruang */}
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-soft text-navy">
          {isWali ? <BookMarked size={16} /> : <Scale size={16} />}
        </span>
      </div>

      {/* Judul */}
      <h2 className="text-[22px] font-extrabold text-[#183F7A] leading-tight">
        {kelas.nama}
      </h2>
      <p className="mt-0.5 text-[12px] text-muted">{kelas.ruang}</p>

      {/* Mapel */}
      <div className="mt-3">
        <p className="mb-1.5 text-[9px] font-semibold tracking-wider text-muted uppercase">
          Mata Pelajaran Diampu:
        </p>
        <div className="flex flex-wrap gap-1.5">
          {kelas.mapel.map((m) => (
            <span
              key={m.nama}
              className={cn(
                'rounded-full px-2.5 py-0.5 text-[10px] font-semibold',
                mapelColor[m.warna]
              )}
            >
              {m.nama}
            </span>
          ))}
        </div>
      </div>

      {/* Info baris */}
      <div className="mt-3 space-y-1.5 text-[11px] text-ink/80">
        <div className="flex items-center gap-2">
          <Users size={12} className="shrink-0 text-muted" />
          <span>
            <b>{kelas.santri} Santri</b>
            {isWali && (
              <span className="text-muted"> · (14 Ikhwan, 14 Akhwat)</span>
            )}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Building2 size={12} className="shrink-0 text-muted" />
          <span>{kelas.gedung}</span>
        </div>
        <div className="flex items-center gap-2">
          <Clock size={12} className="shrink-0 text-muted" />
          <span>{kelas.jadwal}</span>
        </div>
      </div>

      {/* Statistik mini */}
      <div
        className={cn(
          'mt-4 grid gap-2 rounded-xl border p-3',
          isWali
            ? 'grid-cols-3 border-[#E0E8F9] bg-[#F5F8FF]'
            : 'grid-cols-3 border-line bg-bg'
        )}
      >
        {kelas.stats.map((s) => (
          <div key={s.label} className="text-center">
            <p className="text-[9px] text-muted leading-snug">{s.label}</p>
            {s.value !== undefined ? (
              <p className="mt-0.5 text-[18px] font-extrabold text-[#183F7A] leading-tight">
                {s.value}
              </p>
            ) : (
              <p className="mt-0.5 text-[11px] text-muted">–</p>
            )}
            {s.sub && (
              <p
                className={cn(
                  'text-[9px] leading-snug',
                  s.sub.includes('blm') ? 'text-warning' : 'text-muted'
                )}
              >
                {s.sub}
              </p>
            )}
          </div>
        ))}
      </div>

      {/* Aksi */}
      <div className="mt-4 flex gap-2">
        <Link
          href={kelas.href}
          className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#183F7A] px-3 py-2.5 text-[12px] font-semibold text-white transition-colors hover:bg-[#2455A4]"
        >
          <BookOpen size={14} />
          Masuk Ruang Kelas
        </Link>
        {isWali && (
          <button
            onClick={() => toast('Presensi Hari Ini: modal segera tersedia')}
            className="flex items-center gap-1.5 rounded-xl border border-[#159B78] px-3 py-2.5 text-[12px] font-semibold text-[#159B78] transition-colors hover:bg-[#EAF8F2]"
          >
            <ClipboardCheck size={14} />
            Presensi Hari Ini
          </button>
        )}
      </div>
    </article>
  );
}

// ─── komponen utama ─────────────────────────────────────────────────────────

export default function KelasView() {
  const [q, setQ] = useState('');
  const [toasts, setToasts] = useState<{ id: number; m: string }[]>([]);

  const toast = (m: string) => {
    const id = Date.now();
    setToasts((t) => [...t, { id, m }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3000);
  };

  const filtered = daftarKelas.filter((k) => {
    const kw = q.trim().toLowerCase();
    return !kw || k.nama.toLowerCase().includes(kw) || k.mapel.some((mp) => mp.nama.toLowerCase().includes(kw));
  });

  return (
    <div className="space-y-5">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-[11px] text-muted">
        <Home size={12} />
        <span>Beranda</span>
        <ChevronRight size={12} />
        <span className="font-semibold text-navy">Kelas Saya</span>
      </nav>

      {/* Header halaman */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-ink">
            Daftar Kelas yang Diampu
          </h1>
          <p className="mt-1 max-w-xl text-[12px] text-muted">
            Kelola ruang kelas, jadwal pembelajaran, daftar santri, dan aktivitas
            akademik semester Genap 2024/2025.
          </p>
        </div>

        {/* Pill jumlah kelas aktif */}
        <span className="inline-flex shrink-0 items-center gap-2 self-start rounded-full bg-[#EAF8F2] px-3 py-1.5 text-[11px] font-semibold text-[#159B78]">
          <span className="h-2 w-2 rounded-full bg-[#159B78]" />
          {daftarKelas.length} Kelas Aktif Diajar
        </span>
      </div>

      {/* Filter bar */}
      <div className="flex flex-col gap-2 rounded-2xl border border-line bg-white p-4 shadow-card sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {/* Filter tingkat (simulasi) */}
          <button className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-white px-3 py-1.5 text-[11px] font-semibold text-ink hover:bg-soft">
            <span className="text-muted">▼</span> Semua Tingkat
          </button>
          {/* Filter semester */}
          <button className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-white px-3 py-1.5 text-[11px] font-semibold text-ink hover:bg-soft">
            <Clock size={12} className="text-muted" /> Semester Genap 2024/2025
            <span className="text-muted">▼</span>
          </button>
          {/* Search */}
          <div className="relative">
            <Search
              size={13}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-muted"
            />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Cari nama kelas atau mapel..."
              className="h-8 w-52 rounded-lg border border-line bg-white pl-8 pr-3 text-[11px] text-ink placeholder:text-muted outline-none focus:border-primary"
            />
          </div>
        </div>

        {/* Tombol broadcast */}
        <button
          onClick={() => toast('Broadcast ke seluruh kelas: modal segera tersedia')}
          className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#159B78] px-4 py-2 text-[11px] font-semibold text-white transition-colors hover:bg-[#0f7a5e]"
        >
          <Megaphone size={14} />
          + Buat Pengumuman Seluruh Kelas
        </button>
      </div>

      {/* Grid kartu kelas */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-line bg-white p-10 text-center text-[12px] text-muted">
          Tidak ada kelas yang cocok dengan pencarian.
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((k) => (
            <KelasCard key={k.id} kelas={k} toast={toast} />
          ))}
        </div>
      )}

      {/* Statistik Kurikulum */}
      <section className="rounded-2xl border border-line bg-white shadow-card">
        <div className="flex flex-col gap-2 border-b border-line p-5 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-soft text-navy">
              <BookMarked size={18} />
            </div>
            <div>
              <h2 className="text-[14px] font-extrabold text-ink">
                Statistik Ringkas Ketercapaian Kurikulum
              </h2>
              <p className="mt-0.5 text-[11px] text-muted">
                Monitoring pemenuhan silabus dan capaian kompetensi dasar madrasah
                mengacu pada panduan Kemenag.
              </p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-1.5 text-[10px] text-muted">
            <Clock size={12} />
            Sesuai Panduan Kurikulum Merdeka Kemenag 2024
          </div>
        </div>

        <div className="grid gap-px bg-line sm:grid-cols-2">
          {statKurikulum.map((s) => (
            <div key={s.mapel} className="bg-white p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span
                    className={cn(
                      'inline-block h-2 w-2 rounded-full',
                      s.warna === 'hijau' ? 'bg-[#159B78]' : 'bg-[#2455A4]'
                    )}
                  />
                  <span className="ml-2 text-[12px] font-semibold text-ink">
                    {s.mapel}
                  </span>
                  <span className="ml-1.5 text-[11px] text-muted">
                    ({s.scope})
                  </span>
                </div>
                <span
                  className={cn(
                    'shrink-0 text-[13px] font-extrabold',
                    s.warna === 'hijau' ? 'text-[#159B78]' : 'text-[#2455A4]'
                  )}
                >
                  {s.label}
                </span>
              </div>

              {/* Progress bar */}
              <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-[#E2E5ED]">
                <div
                  className={cn('h-full rounded-full transition-all', kurikulumBar[s.warna])}
                  style={{ width: `${s.pct}%` }}
                />
              </div>

              <div className="mt-2 flex items-center justify-between gap-2 text-[10px] text-muted">
                <span>{s.bab}</span>
                <span>{s.target}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <p className="text-center text-[10px] text-muted pb-2">
        SINfonia LMS v2.4 • Madrasah Ibtidaiyah Nashrul Fajar Semarang •
        Terakreditasi A
      </p>

      {/* Toast notifications */}
      <div className="fixed bottom-4 right-4 z-[60] space-y-2">
        {toasts.map((t) => (
          <div
            key={t.id}
            className="rounded-xl bg-[#202637] px-4 py-2.5 text-[13px] text-white shadow-lg"
          >
            {t.m}
          </div>
        ))}
      </div>
    </div>
  );
}
