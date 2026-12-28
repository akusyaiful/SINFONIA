"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { X, LoaderCircle } from "lucide-react";
import Field, { inputCls } from "@/components/ui/Field";
import { validatePeriod, type Period } from "@/lib/academic/periods";

export type DialogState = { mode: "create"; year?: undefined } |
  { mode: "edit" | "detail" | "delete" | "activate"; year: Period };

const titles = {
  create: "Tambah Tahun Ajaran", edit: "Edit Tahun Ajaran", detail: "Detail Tahun Ajaran",
  delete: "Hapus Tahun Ajaran", activate: "Aktifkan Tahun Ajaran",
};
const date = new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeZone: "Asia/Jakarta" });
export function range(start: string, end: string) {
  return [start, end].map(value => date.format(new Date(value))).join(" – ");
}

export default function PeriodDialog({ state, active, close, saved }: {
  state: DialogState; active?: string; close: () => void; saved: (message: string) => void;
}) {
  const { mode, year } = state;
  const dialog = useRef<HTMLDialogElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    const node = dialog.current!;
    node.showModal();
    return () => node.close();
  }, []);
  const editing = mode === "create" || mode === "edit";
  const sections = [
    { label: "Tahun ajaran", start: "start_date", end: "end_date", value: year },
    ...["ganjil", "genap"].map(name => ({
      label: "Semester " + name, start: name + "_start", end: name + "_end",
      value: year?.semesters.find(s => s.name === name),
    })),
  ];

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || mode === "detail") return;
    const input = Object.fromEntries(new FormData(event.currentTarget));
    const problem = editing && validatePeriod(input);
    if (problem) return setError(problem);
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/tahun-ajaran" + (year ? "/" + year.id : ""), {
        method: mode === "create" ? "POST" : mode === "delete" ? "DELETE" : "PATCH",
        headers: { "Content-Type": "application/json" },
        body: mode === "delete" ? undefined : JSON.stringify(editing ? input : { action: "activate" }),
      });
      const result = await response.json();
      if (!response.ok || !result.success) {
        setError(result.message || "Perubahan gagal disimpan.");
        return;
      }
      const action = { create: "ditambahkan", edit: "diperbarui", activate: "diaktifkan", delete: "dihapus" };
      saved("Tahun ajaran " + (input.name ?? year?.name) + " berhasil " + action[mode] + ".");
    } catch {
      setError("Respons server tidak diterima. Periksa daftar sebelum mencoba lagi.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <dialog ref={dialog} aria-labelledby="period-title" onCancel={event => {
      event.preventDefault();
      if (!busy) close();
    }} className="m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-xl rounded-2xl bg-white text-neutral shadow-xl backdrop:bg-neutral/50">
      <form onSubmit={submit}>
        <div className="flex items-center justify-between border-b border-primary/10 px-6 py-4">
          <h2 id="period-title" className="font-heading text-xl font-extrabold">{titles[mode]}</h2>
          <button type="button" aria-label="Tutup dialog" disabled={busy} onClick={close} className="p-2"><X size={18}/></button>
        </div>
        <div className="space-y-4 p-6">
          {editing && <>
            <Field label="Nama tahun ajaran" required hint="Sesuaikan nama dengan tahun mulai dan selesai.">
              <input name="name" required placeholder="2026/2027" maxLength={9} className={inputCls} defaultValue={year?.name}/>
            </Field>
            {sections.map(s => (
              <fieldset key={s.start} className="min-w-0 border-t border-primary/10 pt-2">
                <legend className="pr-3 font-bold text-primary">{s.label}</legend>
                <div className="grid gap-3 sm:grid-cols-2">
                  <Field label="Tanggal mulai" required><input type="date" required name={s.start} defaultValue={s.value?.start_date} className={inputCls}/></Field>
                  <Field label="Tanggal selesai" required><input type="date" required name={s.end} defaultValue={s.value?.end_date} className={inputCls}/></Field>
                </div>
              </fieldset>
            ))}
            {mode === "create" && <p className="text-sm text-neutral/70">Tahun ajaran baru disimpan sebagai nonaktif. Aktifkan dari daftar saat siap digunakan.</p>}
          </>}
          {mode === "detail" && <>
            <p className="font-heading text-xl font-bold">{year.name} · {year.is_active ? "Aktif" : "Nonaktif"}</p>
            {sections.map(s => <div key={s.start} className="rounded-xl bg-surface p-4">
              <p className="font-bold capitalize">{s.label}
                {s.value && "is_current" in s.value && s.value.is_current && <span className="ml-2 text-sm text-sin-green">Berjalan</span>}
              </p>
              <p className="mt-1 text-sm">{s.value ? range(s.value.start_date, s.value.end_date) : "Belum tersedia"}</p>
            </div>)}
          </>}
          {mode === "activate" && <p>Aktifkan <strong>{year.name}</strong> sebagai acuan akademik sekolah? {active && <>Tahun ajaran <strong>{active}</strong> akan dinonaktifkan.</>}</p>}
          {mode === "delete" && <p>Hapus <strong>{year.name}</strong> beserta seluruh semesternya secara permanen? Periode yang sudah digunakan tidak dapat dihapus.</p>}
          {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        </div>
        <div className="flex justify-end gap-3 border-t border-primary/10 px-6 py-4 text-sm font-bold">
          <button type="button" disabled={busy} className="rounded-lg border border-primary/15 px-4 py-2" onClick={close}>{mode === "detail" ? "Tutup" : "Batal"}</button>
          {mode !== "detail" && <button disabled={busy} className={"flex items-center gap-2 rounded-lg px-4 py-2.5 text-white disabled:opacity-50 " + (mode === "delete" ? "bg-red-700" : "bg-primary hover:bg-primary-dark")}>
            {busy && <LoaderCircle size={16} className="animate-spin"/>}
            {editing ? "Simpan" : mode === "delete" ? "Hapus" : "Aktifkan"}
          </button>}
        </div>
      </form>
    </dialog>
  );
}
