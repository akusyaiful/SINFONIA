export interface SantriProfile {
  nama: string;
  initials: string;
  kelas: string;
  kelasShort: string;
  nisn: string;
}

export interface SantriNavItem {
  id: string;
  label: string;
  icon:
    | 'Home'
    | 'BookOpen'
    | 'Library'
    | 'ClipboardList'
    | 'FileCheck'
    | 'CalendarDays'
    | 'UserCheck'
    | 'Award'
    | 'Megaphone'
    | 'User';
  badge?: number;
}

export interface SantriStat {
  id: string;
  label: string;
  value: string;
  icon: 'ClipboardList' | 'Download' | 'CheckSquare' | 'Award';
  iconBg: string;
  iconColor: string;
  valueColor: string;
  note: string;
  noteTone: 'danger' | 'muted' | 'success' | 'primary';
}

export type SantriTaskStatus = 'belum' | 'draf' | 'dinilai';

export interface SantriTask {
  id: string;
  mapel: string;
  mapelTone: 'blue' | 'green';
  status: SantriTaskStatus;
  statusLabel: string;
  judul: string;
  guru: string;
  batas?: string;
  catatanUstadz?: string;
  nilai?: number;
  icon: 'BookOpen' | 'FlaskConical' | 'Users';
}

export interface SantriScheduleItem {
  id: string;
  waktu: string;
  status: string;
  statusTone: 'active' | 'ready' | 'upcoming';
  mapel: string;
  guru: string;
  lokasi: string;
  sesi: string;
  active?: boolean;
}

export interface SantriAnnouncement {
  id: string;
  tag: string;
  author: string;
  tanggal: string;
  judul: string;
  ringkasan: string;
  isiLengkap: string;
}

export interface SantriMaterial {
  id: string;
  mapel: string;
  judul: string;
  guru: string;
  tipe: string;
}

export const santriProfile: SantriProfile = {
  nama: 'Ahmad Fauzi',
  initials: 'AF',
  kelas: 'Kelas 4-A Umar bin Khattab',
  kelasShort: 'Santri Kelas 4-A',
  nisn: '0123482011',
};

export const santriNavItems: SantriNavItem[] = [
  { id: 'beranda', label: 'Beranda Belajar', icon: 'Home' },
  { id: 'kelas', label: 'Kelas & Pelajaran', icon: 'BookOpen' },
  { id: 'materi', label: 'Materi & Buku', icon: 'Library' },
  { id: 'tugas', label: 'Tugas Saya', icon: 'ClipboardList', badge: 2 },
  { id: 'kuis', label: 'Kuis & Ujian', icon: 'FileCheck' },
  { id: 'jadwal', label: 'Jadwal Mingguan', icon: 'CalendarDays' },
  { id: 'presensi', label: 'Presensi & Kehadiran', icon: 'UserCheck' },
  { id: 'nilai', label: 'Nilai & Bintang Prestasi', icon: 'Award' },
  { id: 'pengumuman', label: 'Papan Pengumuman', icon: 'Megaphone' },
  { id: 'profil', label: 'Profil Santri', icon: 'User' },
];

export const santriStats: SantriStat[] = [
  {
    id: 'tugas',
    label: 'Tugas Perlu Dikerjakan',
    value: '2 Tugas',
    icon: 'ClipboardList',
    iconBg: 'bg-[#EDF3FD]',
    iconColor: 'text-[#2455A4]',
    valueColor: 'text-[#202637]',
    note: 'Segera Kumpulkan · Batas Besok',
    noteTone: 'danger',
  },
  {
    id: 'materi',
    label: 'Materi Baru Pekan Ini',
    value: '5 Modul',
    icon: 'Download',
    iconBg: 'bg-[#EDF3FD]',
    iconColor: 'text-[#2455A4]',
    valueColor: 'text-[#202637]',
    note: 'Materi Fiqih, Tematik & IPA',
    noteTone: 'muted',
  },
  {
    id: 'kehadiran',
    label: 'Kehadiran Bulan Ini',
    value: '98%',
    icon: 'CheckSquare',
    iconBg: 'bg-[#EAF8F2]',
    iconColor: 'text-[#159B78]',
    valueColor: 'text-[#159B78]',
    note: 'Alhamdulillah Selalu Hadir!',
    noteTone: 'success',
  },
  {
    id: 'nilai',
    label: 'Rata-rata Nilai',
    value: '88.5',
    icon: 'Award',
    iconBg: 'bg-[#EDF3FD]',
    iconColor: 'text-[#2455A4]',
    valueColor: 'text-[#2455A4]',
    note: 'Predikat Sangat Baik (A)',
    noteTone: 'primary',
  },
];

export const initialSantriTasks: SantriTask[] = [
  {
    id: 't1',
    mapel: 'Fiqih Ibadah',
    mapelTone: 'blue',
    status: 'belum',
    statusLabel: 'Belum Dikerjakan',
    judul: 'Resume Tata Cara Sholat Jamak & Qashar',
    guru: 'Ustadz Ahmad Fadil, S.Pd.I',
    batas: 'Batas: Besok, 18 Feb 2025 • 15:00 WIB',
    icon: 'BookOpen',
  },
  {
    id: 't2',
    mapel: 'Tematik Terpadu (IPA)',
    mapelTone: 'green',
    status: 'draf',
    statusLabel: 'Draf Tersimpan (60%)',
    judul: 'Eksperimen Siklus Air Sederhana di Rumah',
    guru: 'Ibu Nur Aini, S.Pd',
    batas: 'Batas: Kamis, 20 Feb 2025',
    icon: 'FlaskConical',
  },
  {
    id: 't3',
    mapel: "Tahfidz Al-Qur'an",
    mapelTone: 'green',
    status: 'dinilai',
    statusLabel: 'Sudah Dinilai',
    judul: 'Setoran Rekaman Surah An-Naba Ayat 1–20',
    guru: 'Ustadz Hanif (Juz 30)',
    catatanUstadz:
      'Catatan Ustadz: "Mumtaz, tajwid sangat fasih dan makhraj huruf sangat jelas. Pertahankan!"',
    nilai: 95,
    icon: 'Users',
  },
];

export const santriSchedule: SantriScheduleItem[] = [
  {
    id: 's1',
    waktu: '07:30 - 09:00',
    status: 'Sedang Berlangsung',
    statusTone: 'active',
    mapel: 'Fiqih Ibadah',
    guru: 'Ustadz Ahmad Fadil, S.Pd.I',
    lokasi: 'Ruang Umar Lt. 2',
    sesi: 'Sesi 1',
    active: true,
  },
  {
    id: 's2',
    waktu: '09:15 - 10:45',
    status: 'Materi Siap',
    statusTone: 'ready',
    mapel: 'Tematik 4 Subtema 2',
    guru: 'Ibu Nur Aini, S.Pd',
    lokasi: 'Ruang Umar Lt. 2',
    sesi: 'Sesi 2',
  },
  {
    id: 's3',
    waktu: '11:00 - 12:00',
    status: 'Siang',
    statusTone: 'upcoming',
    mapel: "Tahfidz Al-Qur'an",
    guru: 'Ustadz Hanif (Juz 30)',
    lokasi: 'Musholla Lt. 1',
    sesi: 'Sesi 3',
  },
];

export const santriAnnouncement: SantriAnnouncement = {
  id: 'p1',
  tag: 'Kegiatan Santri',
  author: 'Panitia Kesiswaan',
  tanggal: '14 Feb 2025',
  judul: "Peringatan Isra Mi'raj & Lomba Kaligrafi Santri 1446 H",
  ringkasan:
    'Diberitahukan kepada seluruh santri kelas 1–6 untuk mempersiapkan alat tulis kaligrafi dan mushaf latihan menjelang pekan perlombaan madrasah.',
  isiLengkap:
    "Assalamu'alaikum Warahmatullahi Wabarakatuh. Dalam rangka memperingati Isra Mi'raj Nabi Muhammad SAW 1446 H, MI Nashrul Fajar akan menyelenggarakan kegiatan Peringatan Hari Besar Islam dan Lomba Kaligrafi Santri pada hari Sabtu, 22 Februari 2025 pukul 08:00 WIB di Aula Utama Madrasah. Seluruh santri kelas 1–6 dimohon membawa alat tulis kaligrafi (spidol/pena khat), penggaris, serta mushaf latihan.",
};

export const santriMaterials: SantriMaterial[] = [
  {
    id: 'm1',
    mapel: 'Fiqih Ibadah',
    judul: 'Modul & Tata Cara Sholat Jamak dan Qashar',
    guru: 'Ustadz Ahmad Fadil, S.Pd.I',
    tipe: 'PDF • 1.8 MB',
  },
  {
    id: 'm2',
    mapel: 'Tematik Terpadu (IPA)',
    judul: 'Panduan Praktikum Siklus Air & Penguapan',
    guru: 'Ibu Nur Aini, S.Pd',
    tipe: 'Slide & Lembar Kerja',
  },
  {
    id: 'm3',
    mapel: "Tahfidz Al-Qur'an",
    judul: 'Murottal & Panduan Tajwid Surah An-Naba 1–40',
    guru: 'Ustadz Hanif (Juz 30)',
    tipe: 'Audio MP3 & Mushaf',
  },
];
