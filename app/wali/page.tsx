import type { ReactNode } from "react";
import Link from "next/link";
import {
  CalendarCheck, TriangleAlert, Info, CircleCheck, Eye, BookOpen, Radio, ChartColumn, Megaphone, Calendar,
  Phone, MessageSquare, Headset, ClipboardList, Church, Smile, Download, ExternalLink, MessageCircle, Check,
} from "lucide-react";
import { ananda, wali, presensi, nilai, pengumuman, agenda } from "@/lib/dummy-wali";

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

export default function BerandaWaliPage() {
  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <section className="flex flex-wrap items-center justify-between gap-5 rounded-2xl border border-primary/10 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-5">
          <span className="grid size-20 place-items-center rounded-xl bg-primary font-heading text-2xl font-extrabold text-white">{ananda.inisial}</span>
          <div className="text-sm">
            <p className="font-heading text-xl font-extrabold leading-tight">Selamat Datang, {wali.nama}</p>
            <span className={`mt-1 inline-block rounded-full px-2.5 py-0.5 text-xs font-bold ${ok}`}>Status Aktif Terdaftar</span>
            <p className="mt-1 font-bold text-primary">{ananda.nama}</p>
            <p className="text-xs text-neutral/70">{ananda.kelasLengkap} • NISN: <span className="font-mono">{ananda.nisn}</span></p>
            <p className="text-xs text-neutral/70">Wali Kelas: <b className="text-neutral">{ananda.waliKelas}</b></p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <label className="rounded-full bg-tertiary/15 px-4 py-2 text-xs font-semibold text-primary">
            <span className="sr-only">Pilih ananda</span>
            <select className="bg-transparent outline-none" defaultValue="1"><option value="1">Pilih Ananda: M. Rayhan (4-A)</option><option>Aisyah (1-B)</option></select>
          </label>
          <button className="inline-flex items-center gap-2 rounded-lg bg-secondary px-3 py-2 text-xs font-bold text-white hover:opacity-90"><MessageCircle size={14} /> Hubungi Wali Kelas</button>
          <Link href="/wali/profil" className="inline-flex items-center gap-2 rounded-lg border border-primary/15 px-3 py-2 text-xs font-semibold hover:bg-primary/5"><ExternalLink size={14} /> Lihat Profil Lengkap</Link>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Presensi Semester Genap" icon={<CalendarCheck size={18} />} big="98.2%" bigCls="text-brand" chip="Sangat Disiplin" chipCls={ok}
          desc="112 Hadir • 2 Izin • 0 Sakit • 0 Alpa" footL={<span className="flex items-center gap-1.5"><CircleCheck size={14} /> Hari ini: Masuk 06:42 WIB (Gerbang Timur)</span>} />
        <Stat label="Status Tugas & PR" icon={<TriangleAlert size={18} />} big="1 Tugas" bigCls="text-red-600" chip="Perlu Perhatian" chipCls="bg-red-100 text-red-700"
          desc="Resume Fiqih Jamak Qashar (Batas: Besok 15:00)" footL="4 Tugas Selesai Dinilai" footR="Tepat Waktu" />
        <Stat label="Capaian Akademik & Quran" icon={<BookOpen size={18} />} big="89.4" bigCls="text-brand" chip="Predikat A" chipCls="bg-tertiary/15 text-primary"
          desc={<>Target Tahfidz: <b>Juz 30 Mutqin</b> (100% Selesai)</>} footL={<span className="flex items-center gap-1.5"><BookOpen size={14} /> Menempuh Juz 29: Surah Al-Mulk</span>} />
        <Stat label={"Mutaba'ah Ibadah"} icon={<Church size={18} />} big="5 Waktu" bigCls="text-emerald-700" chip="Tertib" chipCls={ok}
          desc="Sholat Dhuha Terlaksana di Masjid Madrasah" footL="Sholat Shubuh: Berjamaah" footR="Tercatat" />
      </section>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Panel icon={<ClipboardList size={18} />} title="Tugas & PR Ananda yang Membutuhkan Pendampingan" sub="Pantau status pengerjaan tugas mandiri di rumah tanpa perlu login akun siswa"
            aside={<a href="#" className="shrink-0 text-xs font-bold text-primary hover:underline">Semua Tugas (5) ›</a>}>
            <div className="space-y-4 p-5">
              <article className="rounded-xl border-2 border-red-200 bg-red-50/30 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
                  <span className="flex items-center gap-2"><span className="inline-flex items-center gap-1 rounded bg-red-700 px-2 py-1 text-white"><TriangleAlert size={12} /> Batas Waktu Besok Pukul 15:00 WIB</span><span className="rounded bg-tertiary/15 px-2 py-1 text-primary">Fiqih Ibadah</span></span>
                  <span className="text-red-600">Tenggat: 20 Feb 2025, 15:00 WIB</span>
                </div>
                <h3 className="mt-3 font-heading text-lg font-bold">Resume Tata Cara Sholat Jamak & Qashar</h3>
                <p className="mt-1 text-sm text-neutral/80">Membuat ringkasan 1 halaman di buku tulis mengenai syarat sah, niat, dan pelaksanaan sholat jamak taqdim dan takhir.</p>
                <p className="mt-3 flex gap-2 rounded-lg border border-primary/10 bg-white p-3 text-xs"><Info size={16} className="mt-0.5 shrink-0 text-primary" />
                  <span><b className="text-primary">Catatan Ustadz Ahmad Fadil:</b> &ldquo;Ananda Muhammad Rayhan belum mengunggah foto lembar buku catatan. Mohon bimbingan Ayah/Bunda untuk memastikan lembar tugas sudah difoto jelas dan diunggah dari akun tablet/laptop ananda.&rdquo;</span></p>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                  <p className="text-xs italic text-neutral/60">*Akses submit hanya tersedia melalui akun siswa</p>
                  <button className="inline-flex items-center gap-2 rounded-lg bg-brand px-4 py-2 text-xs font-bold text-white hover:bg-brand-dark"><Eye size={14} /> Buka Detail Pantauan Tugas</button>
                </div>
              </article>
              <article className="rounded-xl border border-primary/10 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
                  <span className="flex items-center gap-2"><span className={`inline-flex items-center gap-1 rounded-full px-2 py-1 ${ok}`}><CircleCheck size={12} /> Sudah Dikumpulkan & Dinilai: 98/100</span><span className="rounded bg-tertiary/15 px-2 py-1 text-primary">Tahfidz & Tajwid</span></span>
                  <span className="font-normal text-neutral/70">Dinilai kemarin oleh Ustadzah Maryam</span>
                </div>
                <h3 className="mt-3 font-heading text-lg font-bold">Setoran Rekaman Audio Surah At-Takatsur</h3>
                <p className="mt-1 text-sm text-neutral/80">Rekaman murottal hafalan Surah At-Takatsur dengan kaidah hukum bacaan mad dan ghunnah.</p>
                <p className="mt-3 flex gap-2 rounded-lg bg-secondary/10 p-3 text-xs"><CircleCheck size={16} className="mt-0.5 shrink-0 text-secondary" />
                  <span><b className="text-emerald-800">Evaluasi Asatidz:</b> &ldquo;Makhraj dan tajwid ananda Rayhan sangat tartil. Dengung ghunnah di ayat 8 sudah tepat. Pertahankan semangat mutqin-nya ya Rayhan!&rdquo;</span></p>
              </article>
            </div>
          </Panel>

          <Panel icon={<Radio size={18} />} title="Riwayat Presensi & Kepulangan (5 Hari Terakhir)" sub="Terintegrasi otomatis dengan RFID Smart Card Gate Madrasah"
            aside={<span className="shrink-0 rounded bg-tertiary/15 px-2 py-1 text-xs font-bold text-primary">Toleransi Masuk: 07:00 WIB</span>}>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px] text-left text-sm">
                <thead className="bg-surface text-xs font-bold uppercase tracking-wide text-neutral/60">
                  <tr><th className="px-5 py-3">Hari & Tanggal</th><th className="px-3 py-3">Tap In (Masuk)</th><th className="px-3 py-3">Tap Out (Pulang)</th><th className="px-3 py-3">Status Presensi</th><th className="px-3 py-3">Pintu Gerbang RFID</th></tr>
                </thead>
                <tbody className="divide-y divide-primary/10">
                  {presensi.map((p) => (
                    <tr key={p.hari}>
                      <td className="px-5 py-3 font-semibold">{p.hari}</td>
                      <td className="px-3 py-3 font-bold text-emerald-700">{p.masuk}</td>
                      <td className={`px-3 py-3 ${p.pulang.startsWith("Dalam") ? "italic text-neutral/60" : ""}`}>{p.pulang}</td>
                      <td className="px-3 py-3"><span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold ${ok}`}><Check size={12} /> {p.status}</span></td>
                      <td className="px-3 py-3 text-xs text-neutral/80">{p.gerbang}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Panel>

          <Panel icon={<ChartColumn size={18} />} title="Grafik Tren Nilai Mata Pelajaran Utama" sub="Rata-rata formatif & sumatif harian Semester Genap" aside={<span className="shrink-0 text-xs">KKM Madrasah: 75</span>}>
            <ul className="space-y-4 p-5">
              {nilai.map((n) => (
                <li key={n.mapel} className="text-xs">
                  <div className="flex items-end justify-between font-semibold"><span>{n.mapel}</span><span className={n.teks}>{n.predikat} <b className="ml-1 font-heading text-base">{n.skor}</b></span></div>
                  <div className="mt-1 h-2 rounded-full bg-tertiary/15"><div className={`h-2 rounded-full ${n.bar}`} style={{ width: `${n.skor}%` }} /></div>
                </li>
              ))}
            </ul>
          </Panel>
        </div>

        <div className="space-y-6">
          <Panel icon={<Megaphone size={18} />} title="Pengumuman Madrasah" aside={<span className="rounded-full bg-tertiary/15 px-2 py-0.5 text-xs font-bold text-primary">2 Baru</span>}>
            <div className="space-y-3 p-4">
              {pengumuman.map((p) => (
                <article key={p.judul} className="rounded-xl border border-primary/10 bg-tertiary/10 p-3 text-xs">
                  <div className="flex justify-between font-semibold text-primary"><span>{p.dari}</span><span className="font-normal text-neutral/70">{p.tgl}</span></div>
                  <h3 className="mt-1 text-sm font-bold">{p.judul}</h3>
                  <p className="mt-1 text-neutral/80">{p.isi}</p>
                  <a href="#" className="mt-2 inline-flex items-center gap-1 font-bold text-primary hover:underline">{p.aksi.startsWith("Unduh") && <Download size={12} />}{p.aksi}</a>
                </article>
              ))}
            </div>
          </Panel>

          <Panel icon={<Calendar size={18} />} title="Agenda Mendatang" aside={<a href="#" className="text-xs font-bold text-primary hover:underline">Lihat Kalender</a>}>
            <ul className="space-y-4 p-4">
              {agenda.map((a) => (
                <li key={a.judul} className="flex gap-3">
                  <span className={`grid size-12 shrink-0 place-items-center rounded-lg text-center leading-none ${a.hijau ? "bg-secondary/15 text-emerald-800" : "bg-tertiary/15 text-primary"}`}><span><span className="block text-[10px] font-bold">{a.bln}</span><span className="font-heading text-lg font-extrabold">{a.tgl}</span></span></span>
                  <div className="text-xs"><p className="text-sm font-bold">{a.judul}</p><p className="text-neutral/70">{a.waktu}</p><p className="font-semibold text-emerald-700">{a.catatan}</p></div>
                </li>
              ))}
            </ul>
          </Panel>

          <Panel icon={<Phone size={18} />} title="Kontak Cepat Guru & Layanan">
            <div className="space-y-3 p-4 text-xs">
              <div className="flex items-center gap-3 rounded-xl border border-primary/10 p-3">
                <span className="grid size-10 place-items-center rounded-full bg-primary/10 font-bold text-primary"><Smile size={18} /></span>
                <div className="flex-1"><p className="text-sm font-bold">Ustadz Ahmad Fadil, S.Pd.I.</p><p className="text-neutral/70">Wali Kelas 4-A</p></div>
                <span className="grid size-8 place-items-center rounded-lg bg-secondary/15 text-emerald-700"><MessageSquare size={15} /></span>
              </div>
              <div className="flex items-center gap-3 rounded-xl border border-primary/10 p-3">
                <span className="grid size-10 place-items-center rounded-full bg-tertiary/15 text-primary"><Headset size={18} /></span>
                <div className="flex-1"><p className="text-sm font-bold">Layanan Tata Usaha & SPP</p><p className="text-neutral/70">Senin - Jumat 07:30 - 15:00 WIB</p></div>
                <span className="grid size-8 place-items-center rounded-lg bg-tertiary/15 text-primary"><Phone size={15} /></span>
              </div>
              <p className="rounded-lg bg-tertiary/10 p-3 text-center">Jam respons konsultasi guru: <b>15:30 - 17:30 WIB</b><br />(di luar jam mengajar)</p>
            </div>
          </Panel>
        </div>
      </div>
    </div>
  );
}
