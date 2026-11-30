/**
 * Konten statis halaman login (sumber: Figma "03 - Login Desktop").
 * Dipisah dari komponen agar teks mudah diubah tanpa menyentuh markup.
 */

export const loginContent = {
  appName: "SINfonia",
  appBadge: "LMS v2.4",
  appTagline: "Sistem Informasi Akademik & Karakter",
  schoolBadge: "MI Nashrul Fajar Unggulan",
  headline: ["Membentuk Generasi Qur'ani,", "Cerdas, dan Berakhlak Mulia"],
  description:
    "Platform terpadu pembelajaran tematik Kemenag, monitoring hafalan Tahfidz, dan pencatatan Mutaba'ah Yaumiyah dalam satu pintu.",
  rolesHeading: "INTEGRASI 4 PERAN UTAMA MADRASAH",
  academicPeriod: "Tahun Ajaran 2024/2025 • Semester Genap",
  version: "Versi 2.4.0",
  formTitle: "Selamat Datang di SINfonia",
  formSubtitle: "Silakan masukkan kredensial akun madrasah Anda untuk melanjutkan.",
  testimonial: {
    name: "Drs. H. Miftahussurur, M.Ag",
    title: "Kepala Madrasah Ibtidaiyah Nashrul Fajar",
    quote:
      "\"Pendidikan terbaik adalah ikhtiar bersama yang menyatukan doa guru, keteladanan orang tua, serta keikhlasan santri.\"",
    note: "Gunakan NIP / NISN / No. Induk atau Email terdaftar untuk masuk ke portal peran masing-masing.",
  },
  help: "Belum memiliki akun atau terkendala login? Hubungi Administrator Madrasah / Tata Usaha MI Nashrul Fajar.",
} as const;

/**
 * Tautan eksternal. Belum ada di Figma, jadi dibiarkan kosong sampai diisi:
 * - NEXT_PUBLIC_WHATSAPP_TU: nomor WhatsApp TU format internasional tanpa "+", mis. 6281234567890
 * - helpCenterUrl: halaman Pusat Bantuan (belum ada di repo)
 * Tautan yang kosong dirender sebagai teks biasa (bukan link mati).
 */
export const loginLinks = {
  helpCenterUrl: null as string | null,
  whatsappUrl: process.env.NEXT_PUBLIC_WHATSAPP_TU
    ? `https://wa.me/${process.env.NEXT_PUBLIC_WHATSAPP_TU}`
    : null,
  forgotPasswordUrl: "/forgot-password",
} as const;

/** Kartu "Integrasi 4 Peran Utama". Warna badge mengikuti Figma. */
export const roleCards = [
  {
    key: "administrator",
    icon: "role-administrator",
    title: "Administrator",
    description: "Tata Usaha, Kepegawaian & Kurikulum",
    badge: "Auditor",
    badgeClass: "bg-[rgba(53,89,168,0.8)] text-white",
  },
  {
    key: "guru",
    icon: "role-guru",
    title: "Asatidz / Guru",
    description: "Jurnal RPP, Asesmen & Setoran Tahfidz",
    badge: "Pendidik",
    badgeClass: "bg-[rgba(0,107,87,0.7)] text-sin-mint",
  },
  {
    key: "siswa",
    icon: "role-siswa",
    title: "Siswa / Santri",
    description: "Materi Kelas, Kuis & Catatan Ibadah",
    badge: "Santri",
    badgeClass: "bg-[rgba(0,70,127,0.7)] text-[#d3e3ff]",
  },
  {
    key: "wali",
    icon: "role-wali",
    title: "Wali Santri",
    description: "Presensi Real-time & Rapor Karakter",
    badge: "Wali",
    badgeClass: "bg-[rgba(120,53,15,0.6)] text-[#fde68a]",
  },
] as const;

/** "Dynamic Role Context Hint". Hanya teks "umum" yang ada di Figma; varian per peran adalah usulan. */
export type RoleHintKey = "umum" | "guru" | "siswa" | "wali";

export const roleHints: Record<RoleHintKey, { text: string; identifier: string }> = {
  umum: {
    text: "Login Umum: Masukkan identitas resmi sesuai berkas madrasah.",
    identifier: "NIP / NISN / Email",
  },
  guru: { text: "Login Guru: Gunakan NIP atau email madrasah Anda.", identifier: "NIP / Email" },
  siswa: { text: "Login Santri: Gunakan NISN atau email dari madrasah.", identifier: "NISN / Email" },
  wali: { text: "Login Wali Santri: Gunakan email yang didaftarkan.", identifier: "Email" },
};

/**
 * "Fast Role Switch Chips untuk Kemudahan Demo Penguji".
 * Hanya mengisi kolom email (tanpa password).
 * TODO: ganti dengan akun yang benar-benar ada di Supabase; hanya email guru yang berasal dari Figma.
 */
export const demoAccounts: ReadonlyArray<{
  label: string;
  role: Exclude<RoleHintKey, "umum">;
  email: string;
  className: string;
}> = [
  { label: "Ustadz Fadil (Guru)", role: "guru", email: "ahmad.fadil@minashrulfajar.sch.id", className: "text-sin-blue" },
  { label: "Zaidan (Santri 4-A)", role: "siswa", email: "zaidan@student.minashrulfajar.sch.id", className: "text-sin-green" },
  { label: "Ibu Rahma (Wali Santri)", role: "wali", email: "rahma@minashrulfajar.sch.id", className: "text-[#92400e]" },
];
