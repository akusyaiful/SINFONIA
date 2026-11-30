export type BarisSiswa = {
  nama: string; nisn: string; gender: "Ikhwan" | "Akhwat"; kelas: string; waliKelas: string;
  wali: string; hp: string; status: "aktif" | "belum"; juz: string; progres: number; rata: string;
};

export const statistikSiswa = [
  { label: "Total Terdaftar", nilai: "548 Santri", icon: "total" },
  { label: "Santri Ikhwan", nilai: "284 Santri", icon: "ikhwan" },
  { label: "Santri Akhwat", nilai: "264 Santri", icon: "akhwat" },
  { label: "Akun Portal Aktif", nilai: "536 Akun (97.8%)", icon: "akun" },
] as const;

const wk = "Ust. Ahmad Fadil";
export const daftarSiswa: BarisSiswa[] = [
  { nama: "Muhammad Rayhan Al-Fatih", nisn: "0129482011", gender: "Ikhwan", kelas: "4–A", waliKelas: wk, wali: "H. Hendra Gunawan, S.T.", hp: "+62 812-3456-7890", status: "aktif", juz: "Juz 30 (Al-A'la)", progres: 75, rata: "88.5" },
  { nama: "Aisyah Zahira Putri", nisn: "0138294710", gender: "Akhwat", kelas: "4–A", waliKelas: wk, wali: "dr. Fauzan Al-Baqir", hp: "+62 813-9988-1122", status: "aktif", juz: "Juz 29 (Al-Mulk)", progres: 60, rata: "94.2" },
  { nama: "Fathan Rabbani Al-Habsyi", nisn: "0124819203", gender: "Ikhwan", kelas: "4–A", waliKelas: wk, wali: "Habib Ali Al-Habsyi", hp: "+62 821-4433-2211", status: "belum", juz: "Juz 30 (An-Naba)", progres: 70, rata: "82.0" },
  { nama: "Naura Salsabila", nisn: "0139120485", gender: "Akhwat", kelas: "4–A", waliKelas: wk, wali: "Ibu Ratna Dewi, M.Pd.", hp: "+62 857-1234-9090", status: "aktif", juz: "Juz 30 (Al-Insyiqaq)", progres: 65, rata: "90.8" },
  { nama: "Zaidan Al-Farisi", nisn: "0125678432", gender: "Ikhwan", kelas: "4–A", waliKelas: wk, wali: "Bambang Irawan, S.E.", hp: "+62 811-2233-4455", status: "aktif", juz: "Juz 30 (Al-Ghasyiyah)", progres: 65, rata: "86.4" },
  { nama: "Maryam Khairunnisa", nisn: "0134958102", gender: "Akhwat", kelas: "4–A", waliKelas: wk, wali: "Ustadzah Nurul Hidayah", hp: "+62 819-8765-4321", status: "aktif", juz: "Juz 29 (Al-Qalam)", progres: 80, rata: "95.8" },
];
