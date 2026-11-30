// ─── Data Daftar Kelas ──────────────────────────────────────────────────────

export type RoleKelas = 'wali' | 'mapel';

export interface MapelTag {
  nama: string;
  warna: 'biru' | 'hijau' | 'ungu' | 'orange';
}

export interface StatKelas {
  label: string;
  value?: string | number;
  sub?: string;
}

export interface DataKelas {
  id: string;
  /** href ruang kelas detail */
  href: string;
  role: RoleKelas;
  nama: string;
  /** Nama ruang / pesantren kelas, mis. "Umar bin Khattab" */
  ruang: string;
  mapel: MapelTag[];
  santri: number;
  gedung: string;
  jadwal: string;
  stats: StatKelas[];
  /** hanya kelas wali: tombol presensi tampil */
  isWali: boolean;
}

export const daftarKelas: DataKelas[] = [
  {
    id: '4a',
    href: '/kelas/4a',
    role: 'wali',
    nama: 'Kelas 4–A',
    ruang: 'Umar bin Khattab',
    mapel: [
      { nama: 'Tematik Terpadu', warna: 'biru' },
      { nama: 'Fiqih Ibadah', warna: 'hijau' },
      { nama: 'Al-Quran & Hadits', warna: 'biru' },
    ],
    santri: 28,
    gedung: 'Gedung Umar bin Khattab Lt. 2',
    jadwal: 'Senin & Rabu 07:30 – 09:30 WIB',
    isWali: true,
    stats: [
      { label: 'Materi', value: 4, sub: 'Terbit' },
      { label: 'Tugas Aktif', value: 3, sub: '12 blm dinilai' },
      { label: 'Kehadiran', value: '98.2%' },
    ],
  },
  {
    id: '4b',
    href: '/kelas/4a',   // arahkan ke ClassroomView yang sama (simulasi)
    role: 'mapel',
    nama: 'Kelas 4–B',
    ruang: 'Abu Bakar Ash-Shiddiq',
    mapel: [
      { nama: 'Fiqih Ibadah', warna: 'hijau' },
    ],
    santri: 28,
    gedung: 'Gedung Abu Bakar Lt. 1',
    jadwal: 'Selasa & Kamis 08:30 – 10:00 WIB',
    isWali: false,
    stats: [
      { label: 'Materi', value: 4, sub: 'Terbit' },
      { label: 'Tugas Aktif', value: 2, sub: '7 blm dinilai' },
      { label: 'Kehadiran', value: '96.4%' },
    ],
  },
  {
    id: '5a',
    href: '/kelas/4a',   // simulasi
    role: 'mapel',
    nama: 'Kelas 5–A',
    ruang: 'Utsman bin Affan',
    mapel: [
      { nama: 'Fiqih Ibadah & Muamalah', warna: 'hijau' },
    ],
    santri: 28,
    gedung: 'Gedung Utsman bin Affan Lt. 2',
    jadwal: 'Rabu & Jumat 09:30 – 11:00 WIB',
    isWali: false,
    stats: [
      { label: 'Materi', value: 3, sub: 'Terbit' },
      { label: 'Kuis & Evaluasi', value: 1, sub: 'Terjadwal' },
      { label: 'Kehadiran', value: undefined },
    ],
  },
];

// ─── Data Statistik Kurikulum ───────────────────────────────────────────────

export interface StatKurikulum {
  mapel: string;
  scope: string;
  pct: number;
  label: string;   // "X% Terpenuhi"
  bab: string;
  target: string;
  warna: 'hijau' | 'biru';
}

export const statKurikulum: StatKurikulum[] = [
  {
    mapel: 'Fiqih Ibadah & Muamalah',
    scope: 'Tingkat 4 & 5',
    pct: 78,
    label: '78% Terpenuhi',
    bab: '7 dari 9 Bab Pokok Bahasan',
    target: 'Target Tengah Semester: Tercapai',
    warna: 'hijau',
  },
  {
    mapel: 'Tematik Terpadu',
    scope: 'Kelas 4-A',
    pct: 72,
    label: '72% Terpenuhi',
    bab: '18 dari 25 Subtema & Pembelajaran',
    target: 'Target Tengah Semester: Berjalan Normal',
    warna: 'biru',
  },
];
