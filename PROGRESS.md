# SINfonia — persiapan demo 4 Januari 2027

Audit 28 Desember 2026 terhadap [main 46ba727](https://github.com/akusyaiful/SINFONIA/tree/46ba7270c384736e14677310c6c5cfe90f8c98b9). Status berdasarkan inspeksi kode. Perubahan lokal berada di feat/academic-foundation.

## Temuan

| Area | Bukti di main | Tindak lanjut |
| --- | --- | --- |
| Sesi | Login, logout, profil, avatar dan ganti kata sandi di app/api/auth | Uji login empat role dan wajib ganti sandi |
| Admin | /admin memuat statistik, halaman siswa terhubung ke /api/siswa | Uji tambah, edit, status, relasi dan pemindahan siswa |
| Guru dan wali | /api/guru dan /api/wali termasuk relasi anak tersedia, menu admin keduanya dinonaktifkan | Buat halaman manajemen pengguna dan uji CRUD |
| Guru | Redirect menuju /teacher tanpa halaman tujuan | Prioritas demo. Buat dashboard yang hanya memuat kelas pengampu |
| Wali | /wali memakai data anak terhubung | Uji sesi asli dua keluarga |
| Siswa | /student membaca profil dan kelas di lib/student/dashboard.ts | Hubungkan materi, tugas, nilai dan presensi |
| Akademik | lib/academic/current.ts membaca periode, lib/siswa/service.ts menangani penempatan siswa | Lanjutkan modul yang ada dan pertahankan riwayat |

## Perubahan lokal

- [x] Sesuaikan tujuan login dan cakupan pemeriksaan proxy untuk wali dengan /wali.
- [x] /admin/akademik mengikuti pola Data Siswa. Pencarian, filter, pagination enam baris, detail, tambah, edit, aktivasi dan hapus menggunakan dialog.
- [x] GET /api/tahun-ajaran mengembalikan tahun terbaru dahulu dengan semesters dan is_current menurut tanggal Jakarta.
- [x] POST /api/tahun-ajaran membuat tahun nonaktif beserta dua semester. PATCH /api/tahun-ajaran/[id] mengganti semua tanggal atau menerima {"action":"activate"} secara terpisah. DELETE pada URL yang sama menolak tahun aktif dan yang terhubung data lain.
- [x] Form mengirim name (misalnya 2026/2027), start_date, end_date, ganjil_start, ganjil_end, genap_start dan genap_end. Semua tanggal berformat YYYY-MM-DD. Mutasi sukses mengembalikan success dan data.id. Konflik menghasilkan 409 dan validasi tanggal menghasilkan 422.
- [x] Node 24 menjalankan 11 tes lewat `node --test tests/*.mjs`. Lint, TypeScript dan build lulus. Uji browser terisolasi dengan API simulasi pada lebar 390 dan 1400 px. Pemeriksaan handler simulasi meliputi akses admin, 401, 403 dan konflik.
- [ ] Uji sesi admin dan pengguna lain pada deployment. Periksa topbar setelah aktivasi. Tinjau peringatan keamanan Next.js 16.4.1 serta log prerender pada dashboard, auth/me dan supabase-check sebelum rilis.

## Supabase

Migrasi 20261228133707_manage_academic_year diterapkan di SINFONIA. Fungsi public.manage_academic_year hanya diberikan kepada service_role di antara role API. Route memeriksa admin terlebih dahulu. Indeks unik parsial membatasi tahun aktif hingga satu. Penyimpanan semester mempertahankan ID. Uji SQL dalam transaksi rollback lulus, data tetap satu tahun dan dua semester. Jangan jalankan ulang migrasi pada proyek yang sudah menerimanya.

RLS aktif tanpa policy pada academic_years, semesters, classes, class_students, subjects dan teaching_assignments. Akses modul admin ini melalui server. Cakupan akses guru, siswa dan wali masih perlu diuji per fitur.

Relasi yang digunakan kode dan scripts/seed-demo.mjs.

| Tabel | Kolom penghubung |
| --- | --- |
| semesters | academic_year_id |
| classes | academic_year_id, homeroom_teacher_id |
| class_students | class_id, student_id |
| teaching_assignments | class_id, subject_id, teacher_id, semester_id |
| parent_student | parent_id, student_id |

## Referensi desain

[Halaman Figma](https://www.figma.com/design/Lq7LXIod5bOtHDen0VlgB2/SINFONIA?node-id=0-1) memuat 27 frame tingkat atas termasuk dua versi 404. Inventaris berdasarkan metadata.

| Area | ID frame |
| --- | --- |
| Komponen dan interaksi | 1:330, 1:9344 |
| Publik, login, pemulihan dan error | 1:1540, 1:2, 1:205, 1:1420, 1:1238, 1:4386, 1:4504, 124:2 |
| Admin dan siswa | 1:2132, 1:3742, 1:2631, 1:3219 |
| Guru, kelas dan anggota | 1:4701, 1:5973, 1:5296 |
| Siswa, tugas dan seluler | 1:6383, 1:6887, 1:7415, 1:8634, 1:8446, 1:10735 |
| Wali, tugas dan presensi | 1:7839, 1:8943, 1:10186, 1:9909 |

Belum terlihat frame khusus pengaturan periode. Halaman lokal mengikuti layout dan token admin.

## Urutan pengerjaan

1. [ ] Uji GET dengan admin, tanpa sesi dan role lain. Pastikan daftar konsisten dengan topbar.
2. [x] Lengkapi tambah, edit, aktivasi dan penghapusan periode yang belum dipakai. Uji satu tahun aktif, semester tidak tumpang tindih dan aktivasi atomik.
3. [ ] Kelola kelas, wali kelas, anggota, mapel dan guru pengampu. Uji perpindahan siswa tanpa kehilangan riwayat.
4. [ ] Sediakan /teacher dan kelas saya. Uji guru lain tidak dapat mengakses kelas tersebut.
5. [ ] Guru menerbitkan materi dan tugas. Siswa menerima notifikasi, mengunggah jawaban, dan melihat status kiriman.
6. [ ] Guru memberi nilai dan presensi. Wali hanya dapat melihat anak yang terhubung. Uji dengan dua keluarga berbeda.
7. [ ] Uji push pada perangkat demo, termasuk izin ditolak. Jalankan alur empat akun di deployment sebelum 3 Januari berakhir.

## Manajemen Kelas — 28 Desember 2026

- [x] Halaman /admin/akademik/kelas menyediakan pencarian nama kelas dan wali, filter periode dan tingkat, statistik berdasarkan hasil filter, pagination, detail, tambah, edit dan konfirmasi hapus.
- [x] GET /api/kelas mengembalikan classes, years dan teachers untuk admin. Jumlah siswa dihitung dari penempatan aktif. Daftar pilihan wali hanya memuat guru aktif.
- [x] POST /api/kelas dan PATCH /api/kelas/[id] menerima name, grade_level (1–6), academic_year_id dan homeroom_teacher_id (UUID atau null). Tahun kelas tidak dapat diubah. DELETE /api/kelas/[id] menghasilkan 409 bila terdapat riwayat siswa, penugasan, sesi presensi, rapor atau pengumuman.
- [x] Migrasi 20261228140318_admin_class_management diterapkan di SINFONIA. Tes transaksi tests/classes.sql menggunakan data kelas sementara lalu rollback. Enam kelas asli tetap ada. Tes memerlukan tahun dan contoh penempatan siswa.
- [x] 16 tes Node lulus, lint dan build lulus. Uji browser terisolasi dengan respons API simulasi pada 390 dan 1400 px mencakup CRUD serta penolakan penghapusan.
- [ ] Uji halaman dengan sesi asli dan akun nonadmin. Lanjutkan pengelolaan anggota kelas, perpindahan siswa, mapel dan guru pengampu.

## Anggota Kelas — 28 Desember 2026

- [x] Buka Manajemen Kelas → Kelola anggota. Daftar pada /admin/akademik/kelas/[id]/anggota menyediakan pencarian nama atau nomor induk, filter status, tambah siswa, pindah kelas dan riwayat.
- [x] GET /api/kelas/[id]/anggota menampilkan anggota, siswa aktif tanpa kelas pada periode itu dan tujuan lain pada tahun yang sama. POST menerima student_id, student_number opsional, dan target_id khusus perpindahan. ID URL adalah kelas asal untuk pindah atau kelas tujuan untuk penempatan baru.
- [x] GET /api/siswa/[id]/riwayat-kelas menampilkan status terakhir per kelas serta status lama yang dicatat sejak migrasi. Perubahan sebelum migrasi tidak direkonstruksi.
- [x] Migrasi 20261228140945_admin_class_memberships diterapkan. Modul siswa dan anggota kelas memakai admin_place_student dalam satu transaksi per penempatan. Hak akses RPC dibatasi ke service_role melalui route admin. Semua 15 penempatan aktif tetap ada setelah tests/members.sql di-rollback.
- [x] 20 tes Node, lint, TypeScript, build dan uji browser 390/1400 px dengan respons simulasi. Pengujian SQL mencakup kembali ke kelas semula, penempatan ganda dan lintas tahun.
- [ ] Uji sesi admin dan nonadmin asli. Siapkan siswa baru tanpa kelas untuk demo penempatan. Lanjut ke manajemen mata pelajaran.

## Mata Pelajaran — 28 Desember 2026

- [x] Manajemen Akademik → Mata Pelajaran (/admin/akademik/mapel) menyediakan daftar, pencarian nama/deskripsi, filter penugasan, pagination, detail, tambah, edit dan konfirmasi hapus.
- [x] GET /api/mapel menampilkan jumlah guru, kelas, penugasan dan sesi presensi untuk semua tahun ajaran. POST menerima name (1–100 karakter) dan description opsional (maksimal 1.000 karakter). PATCH /api/mapel/[id] menerima sebagian kolom. DELETE menolak mapel yang dipakai penugasan atau presensi dengan HTTP 409.
- [x] Migrasi 20261228141735_admin_subject_management diterapkan. Nama unik setelah normalisasi spasi dan huruf besar/kecil. Tes SQL berjalan di dalam transaksi rollback. Data asli tetap 10 mapel dan 18 penugasan.
- [x] 25 tes Node, lint, TypeScript dan build. Uji UI terisolasi pada 390 dan 1400 px dengan API simulasi. Uji handler dengan simulasi akses admin, tanpa sesi dan nonadmin.
- [ ] Uji akses dengan sesi asli di deployment. Berikutnya kelola penugasan guru per kelas, mata pelajaran dan semester.

## Penugasan Guru — 28 Desember 2026

- [x] Manajemen Akademik → Penugasan Guru (/admin/akademik/penugasan-guru) menyediakan pencarian guru, kelas atau mapel, filter tahun dan semester, statistik sesuai filter, detail, tambah, edit dan hapus.
- [x] GET /api/penugasan-guru mengembalikan items, years, semesters, classes, subjects dan teachers. POST dan PATCH /api/penugasan-guru/[id] menerima teacher_id, class_id, subject_id, semester_id. POST menggunakan URL koleksi tanpa ID. DELETE menggunakan URL dengan ID. Seluruh operasi memerlukan admin.
- [x] Migrasi 20261228142249_admin_teaching_assignments diterapkan. Kelas dan semester harus satu tahun ajaran, guru harus aktif. Kombinasi empat ID unik, beberapa guru berbeda boleh mengampu mapel yang sama. Penugasan yang terhubung jadwal, materi, tugas, kuis, nilai atau diskusi tidak dapat diedit atau dihapus lewat API ini.
- [x] Pengujian transaksi tests/penugasan.sql dengan rollback menyisakan 18 penugasan asli. Uji browser terisolasi 390 dan 1400 px dengan respons simulasi, uji handler termasuk 401/403, 30 tes Node, lint, TypeScript dan build lulus.
- [ ] Uji lintas modul dengan sesi asli sebelum rilis. Tinjau peringatan keamanan Next.js dan log prerender halaman lama. Lanjutkan dashboard guru /teacher dengan daftar kelas sesuai penugasan login.

## Ruang Guru dan materi teks — 2 Januari 2027

- [x] /teacher, /teacher/kelas, /teacher/kelas/[id], /teacher/jadwal, /teacher/materi dan /student/materi. Acuan Figma 1:4701, 1:5973 dan 1:5296. Ringkasan hanya menampilkan data yang tersedia dari penugasan guru tersebut.
- [x] GET /api/teacher/dashboard menerima semester dan class opsional. Semester berjalan menggunakan Asia/Jakarta. Pilihan semester dibatasi ke tahun ajaran aktif. Daftar siswa dan isi materi hanya dimuat untuk detail kelas yang diampu. Halaman jadwal menggunakan hari ISO (Senin 1 sampai Minggu 7).
- [x] POST /api/teacher/materi menerima assignment, title, content, publish dan id opsional untuk edit. Guru hanya dapat mengubah materi buatannya pada penugasan sendiri. Draf, penerbitan dan penarikan publikasi berlaku untuk materi teks. Lampiran belum didukung.
- [x] GET /api/student/materi hanya menampilkan materi terbit untuk penempatan aktif siswa pada tahun ajaran aktif. Semua ID pengguna berasal dari sesi. Migrasi 20270102044425_teacher_workspace_and_materials sudah diterapkan.
- [x] Tes transaksi dengan rollback memeriksa akses guru lain, semester lain, draf, publikasi dan siswa pindah kelas. Uji browser terisolasi memakai respons simulasi pada 390 dan 1400 px. Tes handler simulasi mencakup 401, 403 dan pengabaian ID akun dari klien.
- [ ] Uji alur guru dan siswa dengan sesi asli. Per 2 Januari semua 18 penugasan tercatat pada Ganjil 2026/2027. Genap belum memiliki penugasan. Untuk demo pilih Ganjil dari dashboard. Belum ada jadwal atau materi asli pada saat audit.
- [ ] Tinjau peringatan keamanan Next.js sebelum deployment.

## Tugas dan kiriman teks — 2 Januari 2027

- [x] Guru dapat membuat draf, meninjau dan menerbitkan tugas di /teacher/tugas sesuai penugasan semester. Nilai maksimal 1–1000. Tugas dikunci setelah terbit. Guru dapat melihat jawaban yang sudah dikirim dan memberi nilai akhir beserta catatan satu kali.
- [x] /student/tugas menampilkan tugas terbit untuk kelas aktif pada tahun ajaran aktif. Dashboard menghitung tugas terbuka tanpa kiriman final. Draf siswa bersifat pribadi. Pengiriman final mengunci jawaban. Tenggat WIB diperiksa di server.
- [x] GET dan POST /api/teacher/tugas serta /api/student/tugas memakai identitas sesi. Migrasi 20270102050034_teacher_tasks_and_submissions sudah diterapkan. Pengujian tests/tasks.sql di-rollback. Lint, TypeScript, 40 tes Node dan build lulus. Uji handler simulasi mencakup 401 dan 403. Browser dengan API simulasi pada 390 dan 1400 px mencakup penerbitan, draf, pengiriman, nilai dan catatan.
- [ ] Verifikasi lintas akun dengan sesi asli. Pilih Ganjil untuk demo atau siapkan penugasan Genap melalui admin. Lampiran belum tersedia. Rekap nilai ditambahkan pada modul berikutnya. Tinjau peringatan keamanan Next.js sebelum rilis.

## Presensi per mata pelajaran — 2 Januari 2027

- GET /api/teacher/presensi menerima lesson (ID penugasan) dan date opsional. Hasil mencakup rentang tanggal WIB, daftar siswa aktif dan revision. POST menerima lesson, date, revision dan rows lengkap berisi id siswa, status dan notes. Konflik sesi mengembalikan 409.
- GET /api/student/presensi menampilkan riwayat milik siswa dari sesi login. Persentase bulanan dihitung dari jumlah sesi hadir dibagi semua sesi tercatat.
- [x] /teacher/presensi mengambil roster aktif yang sudah terdaftar pada tanggal pilihan, sampai hari ini WIB dalam semester terpilih. Status Hadir, Sakit, Izin dan Alpa. Satu sesi per kelas, mapel dan tanggal hanya dapat dikoreksi guru pencatat. Catatan bisa dilihat oleh siswa terkait di /student/presensi.
- [x] Migrasi 20270102050748_lesson_attendance diterapkan. Tes transaksi tests/attendance.sql di-rollback tanpa meninggalkan data uji. Uji handler simulasi mencakup 401, 403, 409 dan 422. Semua 43 tes Node, lint, TypeScript dan build lulus setelah pengulangan build karena peringatan keamanan Next.js.
- [ ] Uji dengan sesi login asli dan tinjau pembaruan keamanan sebelum rilis. Untuk data Ganjil pilih Desember 2026 pada riwayat siswa.
- [x] Simulasi browser 390 dan 1400 px meliputi pengisian, koreksi, periode kosong, kegagalan API, coba lagi dan riwayat siswa.

## Rekap nilai — 2 Januari 2027

- GET /api/teacher/nilai?lesson=<id> menampilkan santri aktif pada satu penugasan guru. GET /api/student/nilai menampilkan nilai milik siswa menurut penugasan dan semester tahun ajaran aktif. Hasil berisi periods, current, groups dan items per grup.
- Nilai tugas hanya dari kiriman graded untuk tugas terbit. Nilai selain tugas berasal dari grades dengan semester sesuai penugasan. Rata-rata sementara memakai bobot sama per penilaian pada skala 100. Belum dinilai tidak dihitung. Nol tetap dihitung.
- [x] /teacher/nilai mengikuti semester ruang guru dan mendukung pencarian santri. /student/nilai menampilkan rincian per mapel, skor asli serta umpan balik tugas. Dashboard siswa menampilkan rata-rata semester berjalan. Data dibatasi ke penempatan aktif. Perhitungan kelas memakai semua penilaian individu yang sudah dinilai.
- [x] Migrasi 20270102051442_grade_recap diterapkan. Pengujian transaksi tests/grades.sql di-rollback. Tes handler simulasi mencakup 400, 401, 403, 404 dan identitas dari sesi. 46 tes Node, lint, TypeScript dan build lulus setelah pengulangan build terkait peringatan keamanan Next.js.
- [ ] Verifikasi akun asli dan rumus pembobotan sekolah sebelum pemakaian sebagai rapor. Belum ada input nilai manual di halaman rekap.
- [x] Simulasi browser 390 dan 1400 px meliputi pencarian, periode kosong, kegagalan API, coba lagi, pilihan semester, nilai nol dan rincian skor.

## Portal wali — 2 Januari 2027

- GET /api/wali/dashboard menerima student opsional. ID wali berasal dari sesi parent. Hanya anak terhubung dengan akun siswa aktif yang sudah menyelesaikan penggantian sandi awal. Hasil memuat guardian, children, selected, tasks, grades dan attendance. Jika tidak ada anak yang siap, selected bernilai null.
- [x] /wali mengganti angka contoh dengan ringkasan tugas dan nilai per semester, presensi bulanan serta pergantian anak. Wali hanya membaca status tugas tanpa teks jawaban atau draf.
- [x] Migrasi 20270102084741_parent_dashboard diterapkan. Pengujian transaksi tests/wali.sql dengan rollback memeriksa dua keluarga, anak kedua, relasi dicabut, akun tanpa anak, status tugas dan privasi jawaban. 48 tes Node termasuk handler wali, lint, TypeScript dan build lulus.
- [ ] Uji kembali dengan sesi login asli dua keluarga. Periksa kesiapan akun anak dan penggantian sandi awal. Untuk demo data semester lalu, pilih Ganjil dan bulan terkait.
- [x] Simulasi browser dengan API tiruan pada 390 dan 1400 px meliputi pergantian anak dan semester, akun kosong, nilai nol serta kegagalan dan pemuatan ulang.

## Integrasi admin, guru, siswa dan wali — 2 Januari 2027

- [x] tests/learning-flow.sql mereproduksi penghapusan penugasan setelah presensi. Migrasi 20270102120552_protect_teaching_attendance diterapkan. Admin tidak dapat mengubah atau menghapus penugasan dengan presensi guru, mapel, kelas dan rentang semester terkait.
- [x] Pengujian transaksi Supabase lulus setelah migrasi, termasuk penugasan baru, presensi, materi, kiriman, nilai dan pantauan wali. Rollback menyisakan 18 penugasan serta nol sesi, tugas dan kiriman. tests/penugasan.sql juga lulus.
- [x] tests/role-flow.mjs menguji 17 operasi API dengan handler dan requireRole asli serta klien Supabase simulasi. Termasuk salah peran, akun nonaktif, wajib ganti sandi dan tanpa sesi. 66 tes Node, lint dan build lulus setelah pengulangan build.
- [ ] Uji browser dengan sesi autentikasi nyata masih perlu konfigurasi Supabase di lingkungan aplikasi. Akun siswa siap 2 dari 15. Genap belum memiliki penugasan tetap. Tinjau peringatan keamanan Next.js sebelum rilis.
