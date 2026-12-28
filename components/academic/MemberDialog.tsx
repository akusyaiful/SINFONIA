"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { X } from "lucide-react";
import Field, { inputCls } from "@/components/ui/Field";
import { statusNames, type Member, type HistoryItem, type Roster } from "@/lib/kelas/members";

export type Selection = { mode: "assign"; member?: undefined } |
  { mode: "transfer" | "history"; member: Member };

const titles = { assign: "Tambah Anggota", transfer: "Pindah Kelas", history: "Riwayat Kelas" };
const date = new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeZone: "Asia/Jakarta" });

export default function MemberDialog({ selection, data, endpoint, close, saved }: {
  selection: Selection; data: Roster; endpoint: string; close: () => void; saved: (message: string) => void;
}) {
  const { mode, member } = selection;
  const dialog = useRef<HTMLDialogElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [history, setHistory] = useState<HistoryItem[] | null>(null);
  const [selected, setSelected] = useState("");
  const [query, setQuery] = useState("");
  const target = data.targets.find(t => t.id === selected);
  const student = data.available.find(s => s.id === selected);
  const available = data.available.filter(s => [s.name,s.email].some(v => v?.toLowerCase().includes(query.toLowerCase().trim())));
  const canSubmit = mode === "assign" ? !!student : mode === "transfer" && !!target;

  useEffect(() => {
    const node = dialog.current!;
    node.showModal();
    return () => node.close();
  }, []);
  useEffect(() => {
    if (mode !== "history") return;
    const controller = new AbortController();
    const { signal } = controller;
    fetch("/api/siswa/" + member.id + "/riwayat-kelas", { signal, cache:"no-store" })
      .then(async response => {
        const result = await response.json();
        if (response.ok && result.success) setHistory(result.data);
        else setError(result.message || "Gagal memuat riwayat.");
      }).catch(() => { if (!signal.aborted) setError("Gagal menghubungi server."); });
    return () => controller.abort();
  }, [mode, member]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canSubmit || busy) return;
    const number = new FormData(event.currentTarget).get("number");
    setError("");
    setBusy(true);
    try {
      const response = await fetch(endpoint, {
        method:"POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ student_id: member?.id ?? selected, student_number: number,
          ...(mode === "transfer" && { target_id: selected }) }),
      });
      const result = await response.json();
      if (!response.ok || !result.success) return setError(result.message || "Penempatan gagal disimpan.");
      saved(mode === "transfer" ? member.name + " dipindahkan ke kelas " + target?.name + "."
        : student?.name + " ditambahkan ke kelas " + data.name + ".");
    } catch {
      setError("Respons tidak diterima. Muat ulang daftar sebelum mencoba lagi.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <dialog aria-labelledby="member-title" ref={dialog} onCancel={e => { e.preventDefault(); if (!busy) close(); }}
      className="m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-lg rounded-2xl bg-white text-neutral shadow-xl backdrop:bg-neutral/50">
      <form onSubmit={submit}>
        <header className="flex items-center justify-between border-b border-primary/10 px-6 py-4">
          <h2 id="member-title" className="font-heading text-xl font-extrabold">{titles[mode]}</h2>
          <button type="button" aria-label="Tutup dialog" disabled={busy} onClick={close}><X size={20}/></button>
        </header>
        <div className="space-y-4 p-6 text-sm wrap-anywhere">
          {member && <p className="text-base font-bold">{member.name}</p>}
          {mode === "history" ? <>
            {!history && !error && <p role="status">Memuat riwayat…</p>}
            {history?.length === 0 && <p>Belum ada riwayat kelas.</p>}
            <ul className="divide-y divide-primary/10">{history?.map((item,i) =>
              <li className="space-y-1 py-3" key={i}>
                <p className="font-semibold">{item.name} · {item.year}</p>
                <p>{item.changed ? "Status sebelumnya" : "Status terakhir"} · {statusNames[item.status]}</p>
                <p className="text-xs text-neutral/70">Masuk {date.format(new Date(item.date))}
                  {item.changed && " · Status berubah " + date.format(new Date(item.changed))}</p>
              </li>)}</ul>
          </> : <>
            <p>Kelas {data.name} · Tahun ajaran {data.year}</p>
            {mode === "assign" ? !data.available.length ?
              <p>Semua siswa aktif sudah memiliki kelas pada tahun ajaran ini. Untuk memindahkan siswa, buka kelas asalnya.</p>
              : <>
                <Field label="Cari siswa"><input type="search" placeholder="Nama atau email" className={inputCls} value={query}
                  onChange={e => { setQuery(e.target.value); setSelected(""); }}/></Field>
                <Field label="Siswa tanpa kelas" required>
                  <select className={inputCls} value={selected} onChange={e => setSelected(e.target.value)} required>
                    <option value="">{available.length ? "Pilih siswa" : "Siswa tidak ditemukan"}</option>
                    {available.map(s => <option value={s.id} key={s.id}>{s.name}{s.email && " · " + s.email}</option>)}
                  </select>
                </Field>
              </> : !data.targets.length ? <p>Belum ada kelas tujuan pada tahun ajaran ini.</p> :
              <Field label="Kelas tujuan" required>
                <select className={inputCls} value={selected} required onChange={e => setSelected(e.target.value)}>
                  <option value="">Pilih kelas tujuan</option>
                  {data.targets.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                </select>
              </Field>}
            {canSubmit && <Field label="Nomor induk" hint="Kosongkan untuk mempertahankan nomor yang sudah ada.">
              <input className={inputCls} name="number" maxLength={30} defaultValue={member?.number ?? ""}/>
            </Field>}
            {mode === "transfer" && target && <p className="rounded-xl bg-surface p-4">Pindahkan <strong>{member.name}</strong> dari {data.name} ke <strong>{target.name}</strong>? Riwayat kelas asal tetap tersimpan.</p>}
          </>}
          {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-red-700">{error}</p>}
        </div>
        <footer className="flex justify-end gap-3 border-t border-primary/10 px-6 py-4 text-sm font-bold">
          <button type="button" disabled={busy} onClick={close} className="rounded-lg border border-primary/15 px-4 py-2">{mode === "history" ? "Tutup" : "Batal"}</button>
          {mode !== "history" && <button disabled={!canSubmit || busy} className="rounded-lg bg-primary px-4 py-2.5 text-white disabled:opacity-40">
            {busy ? "Memproses…" : mode === "assign" ? "Tambahkan" : "Pindahkan"}
          </button>}
        </footer>
      </form>
    </dialog>
  );
}
