'use client';

import { useMemo, useState, type FormEvent } from 'react';
import {
  Award,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  CheckSquare,
  ClipboardCheck,
  ClipboardList,
  Clock,
  Download,
  FlaskConical,
  MapPin,
  Megaphone,
  Pencil,
  Star,
  Upload,
  User,
  Users,
} from 'lucide-react';
import { Modal } from '@/components/common/Modal';
import SantriSidebar from '@/components/santri/SantriSidebar';
import SantriTopbar from '@/components/santri/SantriTopbar';
import {
  initialSantriTasks,
  santriAnnouncement,
  santriMaterials,
  santriProfile,
  santriSchedule,
  santriStats,
  type SantriTask,
} from '@/data/santriData';
import { useToast } from '@/hooks/useToast';
import { cn } from '@/lib/utils';

type ActiveModal =
  | { type: 'task'; task: SantriTask }
  | { type: 'materi' }
  | { type: 'tanya' }
  | { type: 'pengumuman' }
  | { type: 'doa' }
  | null;

const statIconMap = {
  ClipboardList,
  Download,
  CheckSquare,
  Award,
};

const taskIconMap = {
  BookOpen,
  FlaskConical,
  Users,
};

export default function SantriDashboardView() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState('beranda');
  const [search, setSearch] = useState('');
  const [tasks, setTasks] = useState<SantriTask[]>(initialSantriTasks);
  const [modal, setModal] = useState<ActiveModal>(null);
  const [showAllTasks, setShowAllTasks] = useState(false);
  const { toasts, toast } = useToast();

  const pendingTasks = useMemo(
    () => tasks.filter((t) => t.status !== 'dinilai'),
    [tasks]
  );

  const filteredTasks = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return tasks;
    return tasks.filter(
      (t) =>
        t.judul.toLowerCase().includes(q) ||
        t.mapel.toLowerCase().includes(q) ||
        t.guru.toLowerCase().includes(q)
    );
  }, [tasks, search]);

  const filteredSchedule = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return santriSchedule;
    return santriSchedule.filter(
      (s) =>
        s.mapel.toLowerCase().includes(q) ||
        s.guru.toLowerCase().includes(q) ||
        s.lokasi.toLowerCase().includes(q)
    );
  }, [search]);

  const handleTaskSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (modal?.type !== 'task') return;
    const fd = new FormData(e.currentTarget);
    const jawaban = String(fd.get('jawaban') ?? '').trim();
    if (!jawaban) {
      toast('Mohon isi ringkasan jawaban atau lampiran tugas terlebih dahulu.');
      return;
    }

    setTasks((prev) =>
      prev.map((item) =>
        item.id === modal.task.id
          ? {
              ...item,
              status: 'dinilai',
              statusLabel: 'Sudah Dikumpulkan',
              catatanUstadz: `Tugas berhasil dikumpulkan: "${jawaban.slice(0, 70)}${jawaban.length > 70 ? '...' : ''}"`,
              nilai: item.nilai ?? 92,
            }
          : item
      )
    );
    toast(`Alhamdulillah, tugas "${modal.task.judul}" berhasil dikirim!`);
    setModal(null);
  };

  const handleAskSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const pesan = String(fd.get('pesan') ?? '').trim();
    if (!pesan) {
      toast('Tuliskan pertanyaan terlebih dahulu.');
      return;
    }
    toast('Pertanyaan terkirim ke Ustadz Ahmad Fadil, S.Pd.I.');
    setModal(null);
  };

  return (
    <div className="min-h-screen bg-[#F6F8FC] text-ink">
      <SantriSidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        activeMenu={activeMenu}
        pendingTaskCount={pendingTasks.length}
        onSelectMenu={(id, label) => {
          setActiveMenu(id);
          if (id !== 'beranda') {
            toast(`Menampilkan ringkasan ${label} di Beranda Belajar.`);
          }
        }}
        onOpenDoa={() => setModal({ type: 'doa' })}
        onOpenBantuan={() => setModal({ type: 'tanya' })}
        onLogout={() => toast('Anda telah keluar dari akun santri (simulasi).')}
      />

      <div className="min-w-0 lg:pl-[228px]">
        <SantriTopbar
          search={search}
          onSearchChange={setSearch}
          onMenu={() => setSidebarOpen(true)}
          onAskUstadz={() => setModal({ type: 'tanya' })}
          onNotify={toast}
        />

        <main className="mx-auto max-w-[1160px] space-y-5 px-4 py-5 sm:px-6">
          {/* Hero Welcome Banner */}
          <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#183F7A] via-[#214D93] to-[#2C5FB2] p-6 text-white shadow-card sm:px-8 sm:py-7">
            {/* Siluet Kubah Masjid di Kanan */}
            <svg
              aria-hidden="true"
              viewBox="0 0 220 140"
              className="pointer-events-none absolute -bottom-2 right-4 h-36 w-56 text-white/10"
              fill="currentColor"
            >
              <path d="M110 14c-18 16-32 34-32 54h64c0-20-14-38-32-54zm-46 54v60h92V68H64zm-28 24v36h22V92H36zm126 0v36h22V92h-22zM100 94c0-6 4.5-10 10-10s10 4 10 10v34h-20V94z" />
              <rect x="24" y="42" width="10" height="86" rx="2" />
              <circle cx="29" cy="36" r="6" />
              <rect x="186" y="42" width="10" height="86" rx="2" />
              <circle cx="191" cy="36" r="6" />
            </svg>

            <div className="relative z-10 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
              <div className="max-w-md">
                <h1 className="text-[24px] font-extrabold leading-tight tracking-tight sm:text-[28px]">
                  Ahlan wa Sahlan, {santriProfile.nama}! 🌟
                </h1>
              </div>

              <div className="flex flex-col gap-2.5 sm:w-[270px] shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    const firstPending = pendingTasks[0];
                    if (firstPending) {
                      setModal({ type: 'task', task: firstPending });
                    } else {
                      toast('Alhamdulillah, semua tugas sudah dikumpulkan!');
                    }
                  }}
                  className="flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-[#0F7655] px-4 text-[12px] font-bold text-white shadow-sm transition-colors hover:bg-[#0c6146]"
                >
                  <ClipboardCheck size={15} />
                  Kumpulkan Tugas ({pendingTasks.length})
                </button>

                <button
                  type="button"
                  onClick={() => setModal({ type: 'materi' })}
                  className="flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/15 px-4 text-[12px] font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/25"
                >
                  Buka Materi Hari Ini
                </button>
              </div>
            </div>
          </section>

          {/* 4 Kartu Statistik */}
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {santriStats.map((stat) => {
              const Icon = statIconMap[stat.icon];
              const displayValue =
                stat.id === 'tugas' ? `${pendingTasks.length} Tugas` : stat.value;

              return (
                <div
                  key={stat.id}
                  className="flex flex-col justify-between rounded-2xl border border-line bg-white p-4 shadow-card"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-[11px] font-medium text-muted">
                        {stat.label}
                      </p>
                      <p
                        className={cn(
                          'mt-2 text-[26px] font-extrabold leading-none',
                          stat.valueColor
                        )}
                      >
                        {displayValue}
                      </p>
                    </div>
                    <span
                      className={cn(
                        'flex h-9 w-9 shrink-0 items-center justify-center rounded-xl',
                        stat.iconBg,
                        stat.iconColor
                      )}
                    >
                      <Icon size={17} />
                    </span>
                  </div>

                  <div className="mt-4">
                    {stat.noteTone === 'danger' && (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FDEEF1] px-2.5 py-1 text-[10px] font-semibold text-[#D94C65]">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#D94C65]" />
                        {stat.note}
                      </span>
                    )}
                    {stat.noteTone === 'muted' && (
                      <p className="text-[10.5px] font-medium text-muted">
                        {stat.note}
                      </p>
                    )}
                    {stat.noteTone === 'success' && (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EAF8F2] px-2.5 py-1 text-[10px] font-semibold text-[#159B78]">
                        <CheckCircle2 size={12} />
                        {stat.note}
                      </span>
                    )}
                    {stat.noteTone === 'primary' && (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EDF3FD] px-2.5 py-1 text-[10px] font-semibold text-[#2455A4]">
                        {stat.note}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </section>

          {/* Konten Utama 2 Kolom */}
          <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_310px]">
            {/* Kolom Kiri */}
            <div className="min-w-0 space-y-5">
              {/* Tugas & Aktivitas yang Harus Diselesaikan */}
              <section className="rounded-2xl border border-line bg-white p-5 shadow-card">
                <div className="mb-4 flex items-start justify-between gap-3">
                  <div className="flex items-start gap-2.5">
                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#EDF3FD] text-[#2455A4]">
                      <CheckCircle2 size={15} />
                    </span>
                    <div>
                      <h2 className="text-[15px] font-extrabold text-ink">
                        Tugas &amp; Aktivitas yang Harus Diselesaikan
                      </h2>
                      <p className="mt-0.5 text-[11px] text-muted">
                        Kumpulkan tugas tepat waktu untuk mendapatkan bintang
                        kehormatan kelas!
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowAllTasks((v) => !v)}
                    className="shrink-0 text-[11px] font-bold text-[#2455A4] hover:underline"
                  >
                    {showAllTasks ? 'Ringkas' : 'Lihat Semua >'}
                  </button>
                </div>

                <div className="space-y-3">
                  {filteredTasks.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-line py-8 text-center text-xs text-muted">
                      Tidak ada tugas yang cocok dengan pencarian &ldquo;{search}&rdquo;.
                    </div>
                  ) : (
                    filteredTasks.map((task) => {
                      const Icon = taskIconMap[task.icon];
                      const isBelum = task.status === 'belum';
                      const isDraf = task.status === 'draf';
                      const isDinilai = task.status === 'dinilai';

                      return (
                        <div
                          key={task.id}
                          className={cn(
                            'flex flex-col gap-3 rounded-xl border p-4 sm:flex-row sm:items-center sm:justify-between',
                            isBelum
                              ? 'border-[#F7D7CE] bg-[#FFFDFC]'
                              : 'border-line bg-white'
                          )}
                        >
                          <div className="flex items-start gap-3.5 min-w-0">
                            <span
                              className={cn(
                                'mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl',
                                isBelum
                                  ? 'bg-[#1E4D8C] text-white'
                                  : 'bg-[#D8F3EA] text-[#159B78]'
                              )}
                            >
                              <Icon size={18} />
                            </span>

                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span
                                  className={cn(
                                    'rounded-md px-2 py-0.5 text-[10px] font-semibold',
                                    task.mapelTone === 'blue'
                                      ? 'bg-[#EDF3FD] text-[#2455A4]'
                                      : 'bg-[#EAF8F2] text-[#159B78]'
                                  )}
                                >
                                  {task.mapel}
                                </span>

                                {isBelum && (
                                  <span className="inline-flex items-center gap-1 rounded-md bg-[#FDEEF1] px-2 py-0.5 text-[10px] font-semibold text-[#D94C65]">
                                    <span className="h-1.5 w-1.5 rounded-full bg-[#D94C65]" />
                                    {task.statusLabel}
                                  </span>
                                )}
                                {isDraf && (
                                  <span className="inline-flex items-center gap-1 rounded-md bg-[#FFF6E8] px-2 py-0.5 text-[10px] font-semibold text-[#D99427]">
                                    <Pencil size={10} />
                                    {task.statusLabel}
                                  </span>
                                )}
                                {isDinilai && (
                                  <span className="inline-flex items-center gap-1 rounded-md bg-[#EAF8F2] px-2 py-0.5 text-[10px] font-semibold text-[#159B78]">
                                    <CheckCircle2 size={10} />
                                    {task.statusLabel}
                                  </span>
                                )}
                              </div>

                              <h3 className="mt-1.5 text-[13.5px] font-extrabold text-ink">
                                {task.judul}
                              </h3>

                              {isDinilai && task.catatanUstadz ? (
                                <p className="mt-1 text-[11px] italic text-[#159B78]">
                                  {task.catatanUstadz}
                                </p>
                              ) : (
                                <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10.5px] text-muted">
                                  <span className="inline-flex items-center gap-1">
                                    <User size={11} />
                                    {task.guru}
                                  </span>
                                  {task.batas && (
                                    <span
                                      className={cn(
                                        'inline-flex items-center gap-1 font-medium',
                                        isBelum ? 'text-[#D94C65]' : 'text-muted'
                                      )}
                                    >
                                      <CalendarDays size={11} />
                                      {task.batas}
                                    </span>
                                  )}
                                </div>
                              )}
                            </div>
                          </div>

                          {/* Tombol Aksi / Nilai */}
                          <div className="shrink-0 sm:ml-2">
                            {isBelum && (
                              <button
                                type="button"
                                onClick={() => setModal({ type: 'task', task })}
                                className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-xl bg-[#183F7A] px-3.5 text-[11px] font-semibold text-white transition-colors hover:bg-[#2455A4] sm:w-auto"
                              >
                                <Upload size={13} />
                                Kerjakan &amp; Unggah Tugas
                              </button>
                            )}

                            {isDraf && (
                              <button
                                type="button"
                                onClick={() => setModal({ type: 'task', task })}
                                className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-xl bg-[#EDF3FD] px-3.5 text-[11px] font-semibold text-[#2455A4] transition-colors hover:bg-[#dce8fb] sm:w-auto"
                              >
                                <Pencil size={13} />
                                Lanjutkan Tugas
                              </button>
                            )}

                            {isDinilai && task.nilai !== undefined && (
                              <div className="inline-flex items-center gap-2 rounded-xl border border-line bg-[#F8FAFD] px-3.5 py-2">
                                <div className="text-left">
                                  <p className="text-[9.5px] text-muted">
                                    Nilai Guru
                                  </p>
                                  <p className="text-[17px] font-extrabold leading-none text-[#183F7A]">
                                    {task.nilai}
                                    <span className="text-[10.5px] font-normal text-muted">
                                      /100
                                    </span>
                                  </p>
                                </div>
                                <Star
                                  size={14}
                                  className="fill-[#159B78] text-[#159B78]"
                                />
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </section>

              {/* Jadwal Pelajaran Hari Ini (Senin) */}
              <section className="rounded-2xl border border-line bg-white p-5 shadow-card">
                <div className="mb-4 flex items-start justify-between gap-3">
                  <div className="flex items-start gap-2.5">
                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#EAF8F2] text-[#159B78]">
                      <Clock size={14} />
                    </span>
                    <div>
                      <h2 className="text-[15px] font-extrabold text-ink">
                        Jadwal Pelajaran Hari Ini (Senin)
                      </h2>
                      <p className="mt-0.5 text-[11px] text-muted">
                        Ikuti ruang kelas dan persiapkan perlengkapan belajar
                        tepat waktu.
                      </p>
                    </div>
                  </div>

                  <span className="shrink-0 rounded-full bg-[#EDF3FD] px-3 py-1 text-[10.5px] font-bold text-[#2455A4]">
                    Ruang 4-A
                  </span>
                </div>

                <div className="grid gap-3 md:grid-cols-3">
                  {filteredSchedule.map((item) => (
                    <div
                      key={item.id}
                      className={cn(
                        'flex flex-col justify-between rounded-xl border p-3.5 transition-colors',
                        item.active
                          ? 'border-[#2455A4] bg-[#F5F8FF] ring-1 ring-[#2455A4]/15'
                          : 'border-line bg-white'
                      )}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={cn(
                              'text-[10.5px] font-bold',
                              item.active ? 'text-[#2455A4]' : 'text-ink'
                            )}
                          >
                            {item.waktu}
                          </span>
                          <span
                            className={cn(
                              'rounded-full px-2 py-0.5 text-[9.5px] font-semibold',
                              item.statusTone === 'active' &&
                                'bg-[#183F7A] text-white',
                              item.statusTone === 'ready' &&
                                'bg-[#EAF8F2] text-[#159B78]',
                              item.statusTone === 'upcoming' &&
                                'bg-[#F1F4F9] text-muted'
                            )}
                          >
                            {item.status}
                          </span>
                        </div>

                        <h3 className="mt-3 text-[13.5px] font-extrabold text-ink">
                          {item.mapel}
                        </h3>
                        <p className="mt-0.5 text-[11px] text-muted">
                          {item.guru}
                        </p>
                      </div>

                      <div
                        className={cn(
                          'mt-4 flex items-center justify-between border-t pt-2.5 text-[10.5px]',
                          item.active ? 'border-[#DCE6F7]' : 'border-line'
                        )}
                      >
                        <span className="inline-flex items-center gap-1 text-muted">
                          <MapPin size={11} />
                          {item.lokasi}
                        </span>
                        <span
                          className={cn(
                            'font-bold',
                            item.active ? 'text-[#2455A4]' : 'text-muted'
                          )}
                        >
                          {item.sesi}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </div>

            {/* Kolom Kanan: Papan Pengumuman */}
            <aside className="min-w-0 space-y-5">
              <section className="rounded-2xl border border-line bg-white p-5 shadow-card">
                <div className="mb-3.5 flex items-center justify-between gap-2">
                  <h2 className="flex items-center gap-2 text-[14px] font-extrabold text-ink">
                    <Megaphone size={15} className="text-[#2455A4]" />
                    Papan Pengumuman
                  </h2>
                  <span className="text-[10.5px] text-muted">
                    {santriAnnouncement.tanggal}
                  </span>
                </div>

                <div className="rounded-xl border border-line bg-[#F8FAFD] p-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-[#159B78] px-2.5 py-0.5 text-[10px] font-bold text-white">
                      {santriAnnouncement.tag}
                    </span>
                    <span className="text-[10.5px] text-muted">
                      {santriAnnouncement.author}
                    </span>
                  </div>

                  <h3 className="mt-2.5 text-[13px] font-extrabold leading-snug text-ink">
                    {santriAnnouncement.judul}
                  </h3>

                  <p className="mt-2 text-[11px] leading-relaxed text-ink/75">
                    {santriAnnouncement.ringkasan}
                  </p>

                  <button
                    type="button"
                    onClick={() => setModal({ type: 'pengumuman' })}
                    className="mt-3 inline-flex items-center gap-1 text-[11px] font-bold text-[#2455A4] hover:underline"
                  >
                    Baca Surat Edaran Lengkap →
                  </button>
                </div>
              </section>
            </aside>
          </div>

          {/* Footer */}
          <footer className="border-t border-line pt-4 pb-2 text-center text-[10.5px] text-muted">
            SINfonia LMS v2.4 • MI Nashrul Fajar Ungaran •{' '}
            <span className="font-semibold text-[#2455A4]">
              Belajar Nyaman, Berakhlak Mulia
            </span>
          </footer>
        </main>
      </div>

      {/* Modal Kerjakan / Kumpulkan Tugas */}
      {modal?.type === 'task' && (
        <Modal title={modal.task.judul} onClose={() => setModal(null)}>
          <form onSubmit={handleTaskSubmit} className="space-y-3">
            <div className="rounded-xl bg-[#F8FAFD] p-3 text-[11px] text-ink/80">
              <p>
                <b>Mata Pelajaran:</b> {modal.task.mapel}
              </p>
              <p>
                <b>Pengampu:</b> {modal.task.guru}
              </p>
              {modal.task.batas && (
                <p className="text-[#D94C65]">
                  <b>{modal.task.batas}</b>
                </p>
              )}
            </div>
            <label className="block text-[12px] font-semibold">
              Ringkasan Jawaban / Catatan Pengumpulan
              <textarea
                name="jawaban"
                rows={4}
                defaultValue={
                  modal.task.status === 'draf'
                    ? 'Draf pengamatan siklus air: penguapan air wadah tertutup di bawah sinar matahari...'
                    : ''
                }
                placeholder="Tulis jawaban atau catatan tugas untuk ustadz/ustadzah..."
                className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-[12px] outline-none focus:border-primary"
              />
            </label>
            <label className="block text-[12px] font-semibold">
              Lampiran Berkas (Opsional)
              <input type="file" className="mt-1 block w-full text-[11px]" />
            </label>
            <button
              type="submit"
              className="h-10 w-full rounded-xl bg-[#183F7A] text-[12px] font-semibold text-white hover:bg-[#2455A4]"
            >
              Kirim Tugas Sekarang
            </button>
          </form>
        </Modal>
      )}

      {/* Modal Materi Hari Ini */}
      {modal?.type === 'materi' && (
        <Modal title="Materi Pembelajaran Hari Ini" onClose={() => setModal(null)}>
          <div className="space-y-2.5">
            {santriMaterials.map((m) => (
              <div
                key={m.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-line p-3"
              >
                <div>
                  <p className="text-[10px] font-bold text-[#2455A4]">
                    {m.mapel}
                  </p>
                  <p className="text-[12px] font-bold text-ink">{m.judul}</p>
                  <p className="text-[10.5px] text-muted">
                    {m.guru} • {m.tipe}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => toast(`Membuka materi: ${m.judul}`)}
                  className="shrink-0 rounded-lg bg-[#EDF3FD] px-3 py-1.5 text-[11px] font-semibold text-[#2455A4] hover:bg-[#dce8fb]"
                >
                  Buka
                </button>
              </div>
            ))}
          </div>
        </Modal>
      )}

      {/* Modal Tanya Ustadz */}
      {modal?.type === 'tanya' && (
        <Modal title="Tanya Ustadz / Bantuan Wali Kelas" onClose={() => setModal(null)}>
          <form onSubmit={handleAskSubmit} className="space-y-3">
            <p className="text-[11px] text-muted">
              Pesan akan diteruskan kepada Wali Kelas 4-A (Ustadz Ahmad Fadil,
              S.Pd.I).
            </p>
            <label className="block text-[12px] font-semibold">
              Pertanyaan Santri
              <textarea
                name="pesan"
                rows={4}
                placeholder="Assalamu'alaikum Ustadz, saya ingin bertanya tentang..."
                className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-[12px] outline-none focus:border-primary"
              />
            </label>
            <button
              type="submit"
              className="h-10 w-full rounded-xl bg-[#0F7655] text-[12px] font-semibold text-white hover:bg-[#0c6146]"
            >
              Kirim Pertanyaan
            </button>
          </form>
        </Modal>
      )}

      {/* Modal Surat Edaran Pengumuman */}
      {modal?.type === 'pengumuman' && (
        <Modal title={santriAnnouncement.judul} onClose={() => setModal(null)}>
          <div className="space-y-3 text-[12px] leading-relaxed text-ink">
            <div className="flex items-center gap-2 text-[11px] text-muted">
              <span className="rounded-full bg-[#159B78] px-2 py-0.5 text-[10px] font-semibold text-white">
                {santriAnnouncement.tag}
              </span>
              <span>
                {santriAnnouncement.author} • {santriAnnouncement.tanggal}
              </span>
            </div>
            <p>{santriAnnouncement.isiLengkap}</p>
          </div>
        </Modal>
      )}

      {/* Modal Doa & Dzikir Harian */}
      {modal?.type === 'doa' && (
        <Modal title="Doa & Dzikir Sebelum Belajar" onClose={() => setModal(null)}>
          <div className="space-y-3 text-[12px]">
            <div className="rounded-xl bg-[#EAF8F2] p-4 text-center">
              <p className="text-[16px] font-bold text-[#159B78]">
                رَبِّ زِدْنِي عِلْمًا وَارْزُقْنِي فَهْمًا
              </p>
              <p className="mt-2 text-[11px] font-semibold text-ink">
                &ldquo;Rabbi zidnii &lsquo;ilmaa warzuqnii fahmaa&rdquo;
              </p>
              <p className="mt-1 text-[11px] text-muted">
                Ya Allah, tambahkanlah aku ilmu dan berilah aku pemahaman yang
                baik.
              </p>
            </div>
          </div>
        </Modal>
      )}

      {/* Toast */}
      <div className="fixed bottom-4 right-4 z-[60] space-y-2">
        {toasts.map((t) => (
          <div
            key={t.id}
            className="rounded-xl bg-[#202637] px-4 py-2.5 text-[12.5px] font-medium text-white shadow-lg"
          >
            {t.message}
          </div>
        ))}
      </div>
    </div>
  );
}
