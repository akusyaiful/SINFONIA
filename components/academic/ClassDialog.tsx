"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { X } from "lucide-react";
import Field, { inputCls } from "@/components/ui/Field";
import type { ClassData, ClassRow } from "@/lib/kelas/model";

export type Selection = { mode: "create"; row?: undefined } |
  { mode: "detail" | "edit" | "delete"; row: ClassRow };
export const grades = [1, 2, 3, 4, 5, 6];
const titles = { create: "Tambah Kelas", edit: "Edit Kelas", delete: "Hapus Kelas", detail: "Detail Kelas" };

export default function ClassDialog({ selection, data, year, close, saved }: {
  selection: Selection;
  data: ClassData;
  year: string;
  close: () => void;
  saved: (message: string, year: string) => void;
}) {
  const { mode, row } = selection;
  const dialog = useRef<HTMLDialogElement>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const period = data.years.find(item => item.id === row?.academic_year_id);
  const unavailable = row?.homeroom_teacher_id && !data.teachers.some(t => t.id === row.homeroom_teacher_id);
  useEffect(() => {
    const node = dialog.current!;
    node.showModal();
    return () => node.close();
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || mode === "detail") return;
    const form = new FormData(event.currentTarget);
    const target = row?.academic_year_id ?? String(form.get("year"));
    const input = {
      name: String(form.get("name") ?? "").trim(), academic_year_id: target,
      grade_level: Number(form.get("grade")), homeroom_teacher_id: form.get("teacher") || null,
    };
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/kelas" + (row ? "/" + row.id : ""), {
        method: mode === "delete" ? "DELETE" : mode === "edit" ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: mode === "delete" ? undefined : JSON.stringify(input),
      });
      const result = await response.json();
      if (!response.ok || !result.success) return setError(result.message || "Perubahan gagal disimpan.");
      const verb = { create: "ditambahkan", edit: "diperbarui", delete: "dihapus" };
      saved("Kelas " + (input.name || row?.name) + " berhasil " + verb[mode] + ".", target);
    } catch {
      setError("Respons tidak diterima. Periksa daftar sebelum mencoba lagi.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <dialog ref={dialog} aria-labelledby="class-title" onCancel={e => { e.preventDefault(); if (!busy) close(); }}
      className="m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-lg rounded-2xl bg-white text-neutral shadow-xl backdrop:bg-neutral/50">
      <form onSubmit={submit}>
        <header className="flex items-center justify-between border-b border-primary/10 px-6 py-4">
          <h2 id="class-title" className="font-heading text-xl font-extrabold">{titles[mode]}</h2>
          <button type="button" aria-label="Tutup dialog" disabled={busy} onClick={close}><X size={20}/></button>
        </header>
        <div className="space-y-4 p-6">
          {mode === "delete" ? <p>Hapus kelas <strong>{row.name}</strong> tahun {period?.name}? Kelas yang punya riwayat siswa atau data akademik tidak dapat dihapus.</p>
            : mode === "detail" ? <dl className="divide-y divide-primary/10">
              {Object.entries({ Kelas: row.name, Tingkat: row.grade_level, "Tahun ajaran": period?.name,
                "Wali kelas": row.teacher_name ?? "Belum ditentukan", "Siswa aktif": row.students }).map(([key,value]) =>
                <div key={key} className="flex justify-between gap-4 py-3"><dt>{key}</dt><dd className="text-right font-bold wrap-anywhere">{value}</dd></div>)}
            </dl> : <>
              <Field label="Tahun ajaran" required hint={row && "Tahun ajaran tetap untuk menjaga riwayat kelas."}>
                <select name="year" disabled={!!row} required className={inputCls} defaultValue={row?.academic_year_id ?? year}>
                  <option value="">Pilih tahun ajaran</option>
                  {data.years.map(y => <option key={y.id} value={y.id}>{y.name}{y.is_active && " (aktif)"}</option>)}
                </select>
              </Field>
              <Field label="Nama kelas" required>
                <input className={inputCls} name="name" required maxLength={60} placeholder="Contoh 1A" defaultValue={row?.name}/>
              </Field>
              <Field label="Tingkat" required>
                <select className={inputCls} name="grade" required defaultValue={row?.grade_level ?? ""}>
                  <option value="">Pilih tingkat</option>
                  {grades.map(n => <option key={n} value={n}>{n}</option>)}
                </select>
              </Field>
              <Field label="Wali kelas" hint={unavailable ? "Guru sebelumnya sudah tidak tersedia. Pilih guru aktif atau kosongkan wali kelas." : "Hanya guru aktif yang ditampilkan."}>
                <select name="teacher" className={inputCls} defaultValue={row?.homeroom_teacher_id ?? ""}>
                  <option value="">Belum ditentukan</option>
                  {unavailable && <option disabled value={row?.homeroom_teacher_id ?? ""}>{row?.teacher_name} (tidak tersedia)</option>}
                  {data.teachers.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                </select>
              </Field>
            </>}
          {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        </div>
        <footer className="flex justify-end gap-3 border-t border-primary/10 px-6 py-4 text-sm font-bold">
          <button type="button" disabled={busy} onClick={close} className="rounded-lg border border-primary/15 px-4 py-2">{mode === "detail" ? "Tutup" : "Batal"}</button>
          {mode !== "detail" && <button disabled={busy} className={"rounded-lg px-4 py-2.5 text-white disabled:opacity-50 " + (mode === "delete" ? "bg-red-700" : "bg-primary")}>
            {busy ? "Memproses…" : mode === "delete" ? "Hapus" : "Simpan"}
          </button>}
        </footer>
      </form>
    </dialog>
  );
}
