
import Link from "next/link";
import { House } from "lucide-react";
import FormTambahSiswa from "@/components/siswa/FormTambahSiswa";

export default function TambahSiswaPage() {
  return (
    <div className="mx-auto max-w-5xl">
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-2 text-sm text-neutral/70"
      >
        <Link
          href="/admin"
          className="inline-flex items-center gap-1.5 hover:text-primary"
        >
          <House size={14} />
          Beranda
        </Link>

        <span>/</span>

        <Link
          href="/admin/pengguna/siswa"
          className="hover:text-primary"
        >
          Data Siswa
        </Link>

        <span>/</span>

        <span className="font-semibold text-neutral">
          Tambah Siswa Baru
        </span>
      </nav>

      <div className="mt-3">
        <h1 className="font-heading text-3xl font-extrabold">
          Pendaftaran & Tambah Santri Baru
        </h1>
      </div>

      <p className="mt-2 text-neutral/80">
        Lengkapi informasi siswa, penempatan kelas,
        relasi wali murid, dan akses akun SINFONIA.
      </p>

      <FormTambahSiswa />
    </div>
  );
}
