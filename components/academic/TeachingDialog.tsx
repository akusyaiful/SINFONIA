"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { X } from "lucide-react";
import Field, { inputCls } from "@/components/ui/Field";
import { duplicateTeaching, forYear, type TeachingData, type TeachingRow } from "@/lib/penugasan/model";

export type Selection = { mode: "create"; row?: undefined } |
  { mode: "edit" | "detail" | "delete"; row: TeachingRow };
const titles = { create: "Tambah Penugasan", edit: "Edit Penugasan", detail: "Detail Penugasan", delete: "Hapus Penugasan" };

export default function TeachingDialog({ selection, data, year, semester, saved, close }: {
  selection: Selection; data: TeachingData; year: string; semester: string;
  saved: (message: string, year: string, semester: string) => void; close: () => void;
}) {
  const { mode, row } = selection;
  const dialog = useRef<HTMLDialogElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [period, setPeriod] = useState(row?.academic_year_id ?? year);
  const [term, setTerm] = useState(row?.semester_id ?? semester);
  const [classId, setClassId] = useState(row?.class_id ?? "");
  const classes = forYear(data.classes, period);
  const terms = forYear(data.semesters, period);
  const locked = !!row?.usage.length;
  const readOnly = locked || mode === "detail";
  const editing = mode === "create" || mode === "edit";
  const missing = !data.teachers.length || !data.subjects.length || !classes.length || !terms.length;

  useEffect(() => {
    const node = dialog.current!;
    node.showModal();
    return () => node.close();
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || locked || mode === "detail") return;
    const form = new FormData(event.currentTarget);
    const input = { teacher_id: String(form.get("teacher")), subject_id: String(form.get("subject")),
      semester_id: term, class_id: classId };
    if (editing && duplicateTeaching(data.items, input, row?.id)) {
      return setError("Guru sudah ditugaskan untuk mata pelajaran, kelas, dan semester ini.");
    }
    setError("");
    setBusy(true);
    try {
      const response = await fetch("/api/penugasan-guru" + (row ? "/" + row.id : ""), {
        method: mode === "create" ? "POST" : mode === "edit" ? "PATCH" : "DELETE",
        headers: { "Content-Type": "application/json" }, body: editing ? JSON.stringify(input) : undefined,
      });
      const result = await response.json();
      if (!response.ok || !result.success) return setError(result.message || "Gagal menyimpan perubahan.");
      const verb = { create: "ditambahkan", edit: "diperbarui", delete: "dihapus" };
      saved("Penugasan berhasil " + verb[mode] + ".", period, term);
    } catch {
      setError("Respons tidak diterima. Muat ulang daftar sebelum mencoba lagi.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <dialog ref={dialog} aria-labelledby="teaching-title" onCancel={e => { e.preventDefault(); if (!busy) close(); }}
      className="m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-lg rounded-2xl bg-white text-neutral shadow-xl backdrop:bg-neutral/50">
      <form onSubmit={submit}>
        <header className="flex items-center justify-between border-b border-primary/10 px-6 py-4">
          <h2 id="teaching-title" className="font-heading text-xl font-extrabold">{titles[mode]}</h2>
          <button type="button" aria-label="Tutup dialog" disabled={busy} onClick={close}><X size={20}/></button>
        </header>
        <div className="space-y-4 p-6 text-sm wrap-anywhere">
          {row && (readOnly || mode === "delete") ? <>
            <dl className="divide-y divide-primary/10">
              {Object.entries({ "Guru pengampu": row.teacher, "Mata pelajaran": row.subject,
                Kelas: row.class_name, "Tahun ajaran": row.year, Semester: row.semester }).map(([key,value]) =>
                <div key={key} className="flex justify-between gap-4 py-3"><dt>{key}</dt><dd className="text-right font-bold">{value}</dd></div>)}
            </dl>
            {locked && <p className="rounded-xl bg-amber-50 p-3 text-amber-900">Penugasan tidak dapat diubah atau dihapus karena sudah digunakan untuk {row.usage.join(", ")}.</p>}
            {mode === "delete" && !locked && <p>Hapus penugasan ini? Tindakan ini tidak dapat dibatalkan.</p>}
          </> : <>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Tahun ajaran" required>
                <select className={inputCls} required value={period} onChange={e => {
                  setPeriod(e.target.value); setClassId(""); setTerm(""); setError("");
                }}>
                  <option value="">Pilih tahun</option>
                  {data.years.map(y => <option key={y.id} value={y.id}>{y.name}</option>)}
                </select>
              </Field>
              <Field label="Semester" required>
                <select className={inputCls} required value={term} onChange={e => setTerm(e.target.value)}>
                  <option value="">Pilih semester</option>
                  {terms.map(s => <option key={s.id} value={s.id}>{s.name}{s.current && " (berjalan)"}</option>)}
                </select>
              </Field>
            </div>
            <Field label="Kelas" required>
              <select className={inputCls} required value={classId} onChange={e => setClassId(e.target.value)}>
                <option value="">Pilih kelas</option>
                {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </Field>
            <Field label="Mata pelajaran" required>
              <select name="subject" className={inputCls} required defaultValue={row?.subject_id ?? ""}>
                <option value="">Pilih mata pelajaran</option>
                {data.subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </Field>
            <Field label="Guru pengampu" required hint="Hanya guru aktif yang dapat dipilih.">
              <select name="teacher" className={inputCls} required defaultValue={row?.teacher_id ?? ""}>
                <option value="">Pilih guru</option>
                {data.teachers.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
            </Field>
            {missing && <p className="rounded-lg bg-surface p-3">Lengkapi pilihan yang belum tersedia. Pastikan ada guru aktif, mata pelajaran, kelas dan semester untuk tahun pilihan.</p>}
          </>}
          {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-red-700">{error}</p>}
        </div>
        <footer className="flex justify-end gap-3 border-t border-primary/10 px-6 py-4 text-sm font-bold">
          <button type="button" disabled={busy} onClick={close} className="rounded-lg border border-primary/15 px-4 py-2">{readOnly ? "Tutup" : "Batal"}</button>
          {!readOnly && <button disabled={busy || (editing && missing)} className={"rounded-lg px-4 py-2 text-white disabled:opacity-40 " + (editing ? "bg-primary" : "bg-red-700")}>
            {busy ? "Memproses…" : editing ? "Simpan" : "Hapus"}
          </button>}
        </footer>
      </form>
    </dialog>
  );
}
