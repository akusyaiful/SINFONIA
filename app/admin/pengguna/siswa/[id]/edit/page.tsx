
import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { House } from "lucide-react";

import FormEditSiswa from "@/components/siswa/FormEditSiswa";

export const metadata: Metadata = {
  title: "Edit Siswa • SINfonia LMS",
};

type Props = {
  params: Promise<{
    id: string;
  }>;
};

async function EditStudentContent({
  params,
}: Props) {
  const { id } = await params;

  return (
    <div className="mx-auto max-w-5xl space-y-6">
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

        <Link
          href={`/admin/pengguna/siswa/${id}`}
          className="hover:text-primary"
        >
          Detail Siswa
        </Link>

        <span>/</span>

        <span className="font-semibold text-primary">
          Edit Siswa
        </span>
      </nav>

      <div>
        <h1 className="font-heading text-3xl font-extrabold">
          Edit Data Santri
        </h1>

        <p className="mt-2 text-sm text-neutral/70">
          Perbarui informasi identitas, penempatan
          kelas, relasi wali, dan akses akun siswa.
        </p>
      </div>

      <FormEditSiswa
        key={id}
        id={id}
      />
    </div>
  );
}

export default function EditStudentPage({
  params,
}: Props) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-5xl space-y-6">
          <div className="h-24 animate-pulse rounded-xl bg-primary/10" />

          <div className="h-64 animate-pulse rounded-2xl bg-primary/10" />

          <div className="h-64 animate-pulse rounded-2xl bg-primary/10" />
        </div>
      }
    >
      <EditStudentContent params={params} />
    </Suspense>
  );
}
