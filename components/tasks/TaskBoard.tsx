"use client";

import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { ClipboardCheck, Plus } from "lucide-react";
import Field, { inputCls } from "@/components/ui/Field";
import type { Workspace } from "@/lib/teacher/model";
import { dateWIB, pending, type Task, type Answer } from "@/lib/teacher/tasks";

const card = "min-w-0 space-y-4 rounded-2xl border border-line/60 bg-white p-5 shadow-sm wrap-anywhere";
const primary = "rounded-lg bg-primary px-4 py-2.5 text-sm font-bold text-white disabled:opacity-50";
const secondary = "rounded-lg bg-tint px-4 py-2.5 text-sm font-bold text-sin-blue";
const messages:Record<string,string> = {
  create:"Draf tugas disimpan.",publish:"Tugas diterbitkan.",release:"Tugas diterbitkan.",
  grade:"Nilai dan umpan balik disimpan.",draft:"Draf jawaban disimpan.",submit:"Jawaban berhasil dikumpulkan."
};
type Save = (message:string)=>void;

function TaskForm({teacher,target,save,children}:{teacher:boolean;target?:string;save:Save;children:ReactNode}) {
  const [error,setError]=useState("");
  const [busy,setBusy]=useState(false);
  async function send(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const button=(event.nativeEvent as SubmitEvent).submitter as HTMLButtonElement|null;
    if (!button || busy) return;
    const action=button.value;
    const fields=Object.fromEntries(new FormData(event.currentTarget));
    if (action==="submit" && !confirm("Kumpulkan sekarang? Jawaban yang dikirim tidak bisa diubah.")) return;
    if (action==="grade" && !confirm("Simpan nilai akhir dan tampilkan kepada santri?")) return;
    setBusy(true);
    setError("");
    try {
      const response=await fetch(teacher?"/api/teacher/tugas":"/api/student/tugas",{
        method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({...fields,target:target||fields.target,action})
      });
      const result=await response.json();
      if (response.ok && result.success) save(messages[action]);
      else setError(result.message || "Gagal menyimpan tugas.");
    } catch { setError("Periksa koneksi lalu coba lagi."); }
    finally { setBusy(false); }
  }
  return <form onSubmit={send}>
    <fieldset disabled={busy} className="min-w-0 space-y-4 disabled:opacity-60">{children}</fieldset>
    {error && <p role="alert" className="mt-2 text-sm text-red-700">{error}</p>}
  </form>;
}

function Editor({data,item,save,cancel}:{data:Workspace;item?:Task;save:Save;cancel:()=>void}) {
  const local=item?.due ? new Date(Date.parse(item.due)+7*3600000).toISOString().slice(0,16) : "";
  return <section className={card}>
    <h2 className="font-heading text-lg font-bold">{item?"Periksa draf":"Buat Tugas"}</h2>
    <TaskForm teacher target={item?.id} save={save}>
      {item ? <p>{item.group} · {item.subject}</p> :
        <Field label="Kelas dan mata pelajaran" required><select className={inputCls} name="target" required defaultValue="">
          <option disabled value="">Pilih kelas dan mapel</option>
          {data.classes.map(c=>c.lessons.map(l=><option key={l.id} value={l.id}>{c.name} · {l.name}</option>))}
        </select></Field>}
      <Field label="Judul tugas" required><input name="title" className={inputCls} required maxLength={160} defaultValue={item?.title}/></Field>
      <Field label="Petunjuk pengerjaan" required><textarea name="text" className={inputCls} required rows={5} maxLength={10000} defaultValue={item?.instructions||""}/></Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Tenggat (WIB)" required className="min-w-0"><input name="due" className={inputCls+" min-w-0"} type="datetime-local" required defaultValue={local}/></Field>
        <Field label="Nilai maksimal" required><input name="points" className={inputCls} type="number" min="1" max="1000" step="0.01" required defaultValue={item?.max??100}/></Field>
      </div>
      <p className="text-sm text-ink-muted">Periksa kembali sebelum terbit. Tugas yang sudah terbit akan dikunci.</p>
      <div className="flex flex-wrap gap-2">
        {!item && <button className={secondary} value="create">Simpan Draf</button>}
        <button className={primary} value={item?"release":"publish"}>Terbitkan Tugas</button>
        <button type="button" className="px-3 text-sm font-bold" onClick={cancel}>Batal</button>
      </div>
    </TaskForm>
  </section>;
}

function Review({answer,max,save}:{answer:Answer;max:number;save:Save}) {
  return <div className="space-y-3 rounded-xl bg-surface p-4 text-sm">
    <p className="font-bold">{answer.name} · {dateWIB(answer.sent)}</p>
    <p className="whitespace-pre-wrap">{answer.answer}</p>
    {answer.status==="submitted" ? <TaskForm teacher target={answer.id} save={save}>
      <Field label={"Nilai dari "+max} required><input type="number" name="points" min="0" max={max} step="0.01" required className={inputCls}/></Field>
      <Field label="Umpan balik"><textarea name="text" maxLength={2000} className={inputCls}/></Field>
      <button value="grade" className={primary}>Simpan Nilai</button>
    </TaskForm> : <p className="font-bold text-sin-green">{answer.score} / {max} · {answer.feedback}</p>}
  </div>;
}

function status(t:Task,teacher:boolean) {
  if (teacher) return !t.published?"Draf":t.answers.length+" kiriman · "+t.answers.filter(a=>a.status==="submitted").length+" perlu dinilai";
  const answer=t.answers[0];
  if (answer?.status==="graded") return "Dinilai · "+answer.score+" / "+t.max;
  if (answer?.status==="submitted") return "Sudah dikumpulkan";
  if (t.closed) return "Tenggat lewat";
  return answer?"Draf":"Belum dikerjakan";
}

export default function TaskBoard({data,selected}:{data?:Workspace;selected?:string}) {
  const teacher=!!data;
  const url=data?"/api/teacher/tugas?semester="+data.semester:"/api/student/tugas";
  const [tasks,setTasks]=useState<Task[]|null>(null);
  const [edit,setEdit]=useState<Task|"new"|null>(null);
  const [notice,setNotice]=useState("");
  const [error,setError]=useState("");
  const [search,setSearch]=useState("");
  const [filter,setFilter]=useState("all");
  const [revision,setRevision]=useState(0);
  useEffect(()=>{
    const controller=new AbortController();
    fetch(url,{cache:"no-store",signal:controller.signal}).then(r=>r.json()).then(result=>{
      if (controller.signal.aborted) return;
      if (result.success) setTasks(result.data);
      else setError(result.message || "Tugas gagal dimuat.");
    }).catch(()=>{if (!controller.signal.aborted) setError("Gagal memuat tugas. Periksa koneksi.");});
    return ()=>controller.abort();
  },[url,revision]);
  function save(message:string) {
    setNotice(message);
    setTasks(null);
    setEdit(null);
    setError("");
    setRevision(n=>n+1);
  }
  const visible=tasks?.filter(t=>
    [t.title,t.subject,t.group].join(" ").toLowerCase().includes(search.trim().toLowerCase()) &&
    (filter==="all" || (teacher?t.answers.some(a=>a.status==="submitted"):pending(t)))
  );
  if (data && edit) return <Editor data={data} item={edit==="new"?undefined:edit} save={save} cancel={()=>setEdit(null)}/>;
  return <div className="space-y-4">
    <section className={card}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="flex items-center gap-2 font-heading text-xl font-extrabold text-sin-blue"><ClipboardCheck/>{teacher?"Tugas & Penilaian":"Tugas Saya"}</h1>
        {teacher && <button className={primary+" flex items-center gap-2"} onClick={()=>setEdit("new")}><Plus size={16}/>Buat Tugas</button>}
      </div>
      <div className="flex flex-col gap-3 sm:flex-row">
        <input type="search" aria-label="Cari tugas" placeholder="Cari tugas atau mata pelajaran" className={inputCls} value={search} onChange={e=>setSearch(e.target.value)}/>
        <select className={inputCls+" sm:max-w-52"} aria-label="Status tugas" value={filter} onChange={e=>setFilter(e.target.value)}>
          <option value="all">Semua tugas</option><option value="pending">{teacher?"Perlu dinilai":"Perlu dikerjakan"}</option>
        </select>
      </div>
      {notice && <p role="status" className="font-bold text-sin-green">{notice}</p>}
    </section>
    {error ? <p role="alert">{error} <button className={secondary} onClick={()=>save("")}>Coba lagi</button></p> :
      !visible ? <p>Memuat tugas…</p> : !visible.length ? <p className={card}>{tasks?.length?"Tidak ada tugas yang cocok.":"Belum ada tugas untuk kelasmu."}</p> :
      visible.sort((a,b)=>Number(b.id===selected)-Number(a.id===selected)).map(t=>{
        const mine=t.answers[0];
        return <details open={selected===t.id} className={card} key={t.id}>
          <summary className="cursor-pointer text-sm text-ink-muted">
            {t.group} · {t.subject} · Semester {t.term}
            <span className="my-2 block font-heading text-lg font-bold text-ink">{t.title}</span>
            <span className="flex flex-wrap items-center justify-between gap-2">
              {dateWIB(t.due)}<span className="rounded-full bg-tint px-3 py-1 text-xs font-bold text-sin-blue">{status(t,teacher)}</span>
            </span>
          </summary>
          <div className="space-y-3 border-t border-line/60 pt-4 whitespace-pre-wrap">
            {t.description && <p>{t.description}</p>}<p>{t.instructions}</p>
            <p className="text-sm font-semibold">Nilai maksimal {t.max}</p>
          </div>
          {data ? !t.published ? <button className={primary} onClick={()=>setEdit(t)}>Periksa Draf</button> :
            t.answers.length ? t.answers.map(a=><Review key={a.id} answer={a} max={t.max} save={save}/>) : <p>Belum ada kiriman.</p>
          : pending(t) ? <TaskForm teacher={false} target={t.id} save={save}>
            <Field label="Jawabanmu" required hint="Hanya kamu yang bisa melihat draf."><textarea className={inputCls} name="text" required maxLength={20000} rows={6} defaultValue={mine?.answer}/></Field>
            <div className="flex flex-wrap gap-2"><button value="draft" className={secondary}>Simpan Draf</button><button value="submit" className={primary}>Kumpulkan Tugas</button></div>
          </TaskForm> : mine && <div className="space-y-2 rounded-xl bg-surface p-4 whitespace-pre-wrap">
            <p className="font-bold">{mine.sent?"Dikirim "+dateWIB(mine.sent):"Draf belum dikirim"}</p>
            <p>{mine.answer}</p>{mine.feedback && <p className="text-sin-green">Catatan guru · {mine.feedback}</p>}
          </div>}
        </details>;
      })}
  </div>;
}
