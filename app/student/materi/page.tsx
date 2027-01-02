"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { Material } from "@/lib/teacher/model";

type Reading = Pick<Material,"id"|"title"|"content"|"description"> & {subject:string; teacher:string; semester:string};

export default function StudentMaterials() {
  const [items,setItems] = useState<Reading[] | null>(null);
  const [error,setError] = useState("");
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/student/materi",{cache:"no-store",signal:controller.signal})
      .then(response => response.json()).then(result => {
        if (result.success) setItems(result.data);
        else setError(result.message);
      }).catch(() => { if (!controller.signal.aborted) setError("Gagal memuat materi. Coba muat ulang halaman."); });
    return () => controller.abort();
  },[]);
  return <section className="mx-auto max-w-3xl space-y-5">
    <Link href="/student" className="font-bold text-primary">← Beranda Belajar</Link>
    <h1 className="mt-4 font-heading text-3xl font-extrabold">Materi Belajar</h1>
    {error ? <p role="alert">{error}</p> : !items ? <p>Memuat materi…</p> : !items.length ?
      <p>Belum ada materi yang diterbitkan untuk kelasmu.</p> : items.map(item =>
      <details key={item.id} className="rounded-2xl border border-primary/15 bg-white p-5 wrap-anywhere">
        <summary className="cursor-pointer font-bold text-primary">{item.title}
          <span className="mt-1 block text-sm font-normal text-neutral">{item.subject} · {item.teacher} · Semester {item.semester}</span>
        </summary>
        <div className="mt-4 space-y-3 border-t border-line/50 pt-4 leading-7 whitespace-pre-wrap">
          {item.description && <p>{item.description}</p>}<p>{item.content}</p>
        </div>
      </details>)}
  </section>;
}
