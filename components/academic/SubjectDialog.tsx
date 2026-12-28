"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { X } from "lucide-react";
import Field, { inputCls } from "@/components/ui/Field";
import { inUse, parseSubject, type Subject } from "@/lib/mapel/model";

export type Selection = { mode: "create"; row?: undefined } |
  { mode: "detail" | "edit" | "delete"; row: Subject };
const titles = {
  create: "Tambah Mata Pelajaran", edit: "Edit Mata Pelajaran",
  detail: "Detail Mata Pelajaran", delete: "Hapus Mata Pelajaran",
};

export default function SubjectDialog({ selection, close, saved }: {
  selection: Selection; close: () => void; saved: (message: string) => void;
}) {
  const { mode, row } = selection;
  const dialog = useRef<HTMLDialogElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const blocked = mode === "delete" && inUse(row);
  useEffect(() => {
    const node = dialog.current!;
    node.showModal();
    return () => node.close();
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || blocked || mode === "detail") return;
    const parsed = mode === "delete" ? null : parseSubject(Object.fromEntries(new FormData(event.currentTarget)));
    if (parsed?.error) return setError(parsed.error);
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/mapel" + (row ? "/" + row.id : ""), {
        method: mode === "create" ? "POST" : mode === "edit" ? "PATCH" : "DELETE",
        headers: { "Content-Type": "application/json" },
        body: parsed ? JSON.stringify(parsed.data) : undefined,
      });
      const result = await response.json();
      if (!response.ok || !result.success) return setError(result.message || "Perubahan gagal disimpan.");
      const verb = { create: "ditambahkan", edit: "diperbarui", delete: "dihapus" };
      saved((parsed?.data?.name ?? row?.name) + " berhasil " + verb[mode] + ".");
    } catch {
      setError("Respons tidak diterima. Muat ulang daftar sebelum mencoba lagi.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <dialog ref={dialog} aria-labelledby="subject-title" onCancel={e => { e.preventDefault(); if (!busy) close(); }}
      className="m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-lg rounded-2xl bg-white text-neutral shadow-xl backdrop:bg-neutral/50">
      <form onSubmit={submit}>
        <header className="flex items-center justify-between border-b border-primary/10 px-6 py-4">
          <h2 id="subject-title" className="font-heading text-xl font-extrabold">{titles[mode]}</h2>
          <button type="button" aria-label="Tutup dialog" disabled={busy} onClick={close}><X size={20}/></button>
        </header>
        <div className="space-y-4 p-6 text-sm wrap-anywhere">
          {mode === "detail" ? <>
            <h3 className="font-heading text-lg font-bold text-primary">{row.name}</h3>
            <p className="whitespace-pre-wrap">{row.description || "Belum ada deskripsi."}</p>
            <p className="font-semibold">Penggunaan di semua tahun ajaran</p>
            <dl className="grid grid-cols-2 gap-3">
              {Object.entries({ Penugasan: row.assignments, "Guru pengampu": row.teachers, Kelas: row.classes, "Sesi presensi": row.sessions })
                .map(([label,value]) => <div key={label} className="rounded-xl bg-surface p-3">
                  <dt>{label}</dt><dd className="text-lg font-bold">{value}</dd>
                </div>)}
            </dl>
          </> : mode === "delete" ? blocked ?
            <p><strong>{row.name}</strong> tidak bisa dihapus karena terhubung dengan {row.assignments} penugasan dan {row.sessions} sesi presensi.</p>
            : <p>Hapus <strong>{row.name}</strong> dari daftar mata pelajaran? Tindakan ini tidak dapat dibatalkan.</p>
            : <>
              <Field label="Nama mata pelajaran" required>
                <input className={inputCls} name="name" required maxLength={100} defaultValue={row?.name} placeholder="Contoh Matematika"/>
              </Field>
              <Field label="Deskripsi" hint="Opsional, maksimal 1.000 karakter.">
                <textarea className={inputCls} rows={4} maxLength={1000} name="description" defaultValue={row?.description ?? ""}/>
              </Field>
              {row && inUse(row) && <p className="rounded-lg bg-surface p-3">Perubahan nama juga berlaku pada penugasan dan presensi sebelumnya.</p>}
            </>}
          {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-red-700">{error}</p>}
        </div>
        <footer className="flex justify-end gap-3 border-t border-primary/10 px-6 py-4 text-sm font-bold">
          <button type="button" disabled={busy} onClick={close} className="rounded-lg border border-primary/15 px-4 py-2">{mode === "detail" || blocked ? "Tutup" : "Batal"}</button>
          {mode !== "detail" && !blocked && <button disabled={busy} className={"rounded-lg px-4 py-2.5 text-white disabled:opacity-50 " + (mode === "delete" ? "bg-red-700" : "bg-primary")}>
            {busy ? "Memproses…" : mode === "delete" ? "Hapus" : "Simpan"}
          </button>}
        </footer>
      </form>
    </dialog>
  );
}
