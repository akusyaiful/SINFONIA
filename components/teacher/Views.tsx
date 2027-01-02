"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { ArrowRight, BookOpen, CalendarDays, ClipboardCheck, Clock, GraduationCap, MessagesSquare, Plus, Users } from "lucide-react";
import Field, { inputCls } from "@/components/ui/Field";
import { summarize, days, type Workspace, type Group, type Material } from "@/lib/teacher/model";

const card = "rounded-2xl border border-line/70 bg-white p-5 shadow-sm";
const title = "flex items-center gap-2 font-heading text-lg font-extrabold";
const primary = "inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-bold text-white hover:bg-primary-dark disabled:opacity-50";
const empty = "my-4 rounded-xl bg-canvas p-4 text-sm text-ink-muted";
const fmt = (value:string) => new Date(value).toLocaleDateString("id-ID",{ timeZone:"Asia/Jakarta", dateStyle:"long" });
const room = (group:Group,suffix:string) => "/teacher/kelas/"+group.id+suffix;
type Props = { data: Workspace; suffix: string };

function Sessions({items,suffix}:{items: ReturnType<typeof summarize>["schedule"];suffix:string}) {
  return <div className="mt-4 space-y-3">
    {items.map((slot,i) => <Link key={i} href={room(slot.group,suffix)} className="flex items-center gap-3 rounded-xl border border-primary/15 bg-canvas p-4 text-sm hover:border-primary">
      <span className="rounded-xl bg-tint p-2 text-center font-bold text-sin-blue">{days[slot.day]}<br/>{slot.start}</span>
      <div className="min-w-0 flex-1 wrap-anywhere">
        <p className="font-bold">{slot.subject} · {slot.group.name}</p>
        <p className="mt-1 text-ink-muted">{slot.start}–{slot.end} WIB {slot.room && " · "+slot.room}</p>
      </div><ArrowRight size={17}/>
    </Link>)}
  </div>;
}

export function Overview({data,suffix}:Props) {
  const summary = summarize(data);
  const period = data.periods.find(p => p.id===data.semester);
  const stats = [
    ["Kelas diampu",data.classes.length,"Rombel",Users,"bg-tint text-primary"],
    ["Perlu dinilai",summary.pending,"Kiriman",ClipboardCheck,"bg-red-50 text-red-700"],
    ["Jadwal hari ini",summary.today.length,"Sesi",Clock,"bg-tint text-primary"],
    ["Santri aktif",summary.students,"Santri",GraduationCap,"bg-emerald-50 text-sin-green"],
  ] as const;
  return <>
    <section className="relative flex flex-wrap items-center justify-between gap-5 overflow-hidden rounded-2xl bg-linear-to-r from-primary via-sin-blue to-sin-green p-6 text-white">
      <BookOpen size={180} aria-hidden className="pointer-events-none absolute -right-5 -bottom-12 opacity-10"/>
      <div className="relative min-w-0 flex-1 basis-64 wrap-anywhere">
        <p className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold"><CalendarDays size={14}/>{fmt(data.today)}</p>
        <h1 className="mt-3 font-heading text-2xl font-extrabold">Ahlan wa Sahlan, {data.name}</h1>
        <p className="mt-2 text-sm">{period ? "Semester "+period.label : "Ruang guru"}{period && !period.current && " · Di luar semester berjalan"}</p>
      </div>
      <Link className="relative inline-flex items-center gap-2 rounded-lg bg-white px-4 py-3 text-sm font-bold text-sin-blue" href={"/teacher/kelas"+suffix}>Kelas Saya <ArrowRight size={16}/></Link>
    </section>
    <section className="grid grid-cols-2 gap-3 xl:grid-cols-4">
      {stats.map(([label,count,unit,Icon,tone]) => <article key={label} className={card+" relative !p-4"}>
        <Icon className={"mb-2 size-9 rounded-lg p-2 sm:absolute sm:top-4 sm:right-4 "+tone}/>
        <p className="text-sm text-ink-muted sm:pr-10">{label}</p>
        <p className="mt-2 font-heading text-xl font-extrabold">{count} {unit}</p>
      </article>)}
    </section>
    {!!data.classes.length && <div className="grid items-start gap-5 xl:grid-cols-[1.7fr_1fr]">
      <div className="space-y-5">
        <section className={card}>
          <h2 className={title}><CalendarDays size={19} className="text-primary"/>Jadwal Mengajar Hari Ini</h2>
          {summary.today.length ? <Sessions items={summary.today} suffix={suffix}/> : <p className={empty}>
            {period?.current ? "Tidak ada jadwal hari ini." : "Jadwal hari ini hanya tersedia untuk semester berjalan."}</p>}
          <Link className="mt-4 block text-sm font-bold text-primary" href={"/teacher/jadwal"+suffix}>Lihat jadwal mingguan →</Link>
        </section>
        <section className={card}>
          <h2 className={title}><MessagesSquare size={19} className="text-primary"/>Diskusi Terbaru</h2>
          {!summary.discussions.length && <p className={empty}>Belum ada diskusi di kelas Anda.</p>}
          {summary.discussions.map((d,i) => <div key={i} className="mt-3 border-t border-line/50 pt-3 text-sm">
            <p className="text-xs text-primary">{d.group.name} · {d.subject} · {fmt(d.posted)}</p><p className="mt-1 font-semibold wrap-anywhere">{d.title}</p>
          </div>)}
        </section>
      </div>
      <section className={card}>
        <h2 className={title}><Clock size={19} className="text-primary"/>Tenggat Tugas</h2>
        {!summary.upcoming.length && <p className={empty}>Belum ada tenggat mendatang.</p>}
        {summary.upcoming.slice(0,4).map((t,i) => <p key={i} className="mt-3 text-sm"><strong>{t.title}</strong><br/>{t.group.name} · {fmt(t.due!)}</p>)}
        <h2 className={title+" mt-5 border-t border-line/50 pt-4"}>Kelas Saya</h2>
        {data.classes.map(c => <Link key={c.id} className="mt-3 flex items-center justify-between gap-2 text-sm text-primary" href={room(c,suffix)}>
          <span className="min-w-0 wrap-anywhere"><strong>{c.name}</strong> · {c.lessons.map(l=>l.name).join(", ")}</span><ArrowRight size={15}/>
        </Link>)}
      </section>
    </div>}
  </>;
}

export function ClassList({data,suffix}:Props) {
  const [query,setQuery] = useState("");
  const [grade,setGrade] = useState("");
  const rows = data.classes.filter(c => (!grade || String(c.grade)===grade) &&
    [c.name,...c.lessons.map(l=>l.name)].some(name => name.toLowerCase().includes(query.trim().toLowerCase())));
  return <>
    <h1 className="font-heading text-2xl font-extrabold">Daftar Kelas yang Diampu</h1>
    <div className={card+" flex flex-wrap items-center gap-3"}>
      <select aria-label="Tingkat" value={grade} className={inputCls+" sm:max-w-44"} onChange={e=>setGrade(e.target.value)}>
        <option value="">Semua Tingkat</option>{[1,2,3,4,5,6].map(n=><option key={n} value={n}>Tingkat {n}</option>)}
      </select>
      <input aria-label="Cari kelas" className={inputCls+" sm:max-w-72"} placeholder="Cari nama kelas atau mapel..." value={query} onChange={e=>setQuery(e.target.value)}/>
      <span className="text-sm font-bold text-sin-green">{rows.length} kelas</span>
    </div>
    {!rows.length && <p>Tidak ada kelas yang cocok.</p>}
    <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
      {rows.map(c => <article key={c.id} className={card+" flex min-w-0 flex-col gap-4 border-t-6 wrap-anywhere "+(c.isHome?"border-t-sin-blue":"border-t-line")}>
        <div className="flex items-center justify-between gap-2"><span className="rounded-full bg-tint px-2.5 py-1 text-xs font-bold text-primary">{c.isHome?"Wali Kelas & Guru Pengampu":"Guru Pengampu"}</span><BookOpen className="text-primary" size={19}/></div>
        <h2 className={title}>{c.name}</h2>
        <div className="flex flex-wrap gap-2 border-t border-line/50 pt-3">{c.lessons.map(l=><span className="rounded-lg bg-emerald-50 px-2 py-1 text-sm font-bold text-sin-green" key={l.id}>{l.name}</span>)}</div>
        <div className="space-y-2 rounded-xl bg-surface p-3 text-sm">
          <p className="flex gap-2"><Users size={17}/>{c.students} santri · Tingkat {c.grade}</p>
          <p>{c.lessons.flatMap(l=>l.schedule.map(s=>days[s.day]+" "+s.start)).join(", ") || "Jadwal belum tersedia"}</p>
        </div>
        <p className="text-sm text-ink-muted">{c.lessons.flatMap(l=>l.materials).length} materi · {c.lessons.flatMap(l=>l.tasks).length} tugas terbit</p>
        <Link href={room(c,suffix)} className={primary+" mt-auto"}>Masuk Ruang Kelas</Link>
      </article>)}
    </div>
  </>;
}

export function LessonSchedule({data,suffix}:Props) {
  const {schedule} = summarize(data);
  return <section className={card}><h1 className={title}>Jadwal Mengajar Mingguan</h1>
    {schedule.length ? <Sessions items={schedule} suffix={suffix}/> : <p className={empty}>Jadwal mengajar belum tersedia untuk semester ini.</p>}
  </section>;
}

export function Materials({data,suffix}:Props) {
  const {materials} = summarize(data);
  return <section className={card}>
    <h1 className={title}>Materi Ajar</h1>
    <p className="my-4 text-sm">Pilih kelas untuk menulis materi atau mengelola draf.</p>
    <div className="flex flex-wrap gap-2">{data.classes.map(c=><Link key={c.id} href={room(c,suffix)+"&tab=materi"} className={primary}><Plus size={15}/>{c.name}</Link>)}</div>
    {!materials.length && <p className={empty}>Belum ada materi.</p>}
    {materials.map(m=><Link className="mt-4 block border-t border-line/50 pt-3 text-sm" key={m.id} href={room(m.group,suffix)+"&tab=materi"}>
      <strong>{m.title}</strong> · {m.published?"Terbit":"Draf"}<br/>{m.subject} · {m.group.name}</Link>)}
  </section>;
}

type Editor = { assignment: string; material?: Material };

function MaterialEditor({editor, group, cancel, saved}:{
  editor: Editor; group: Group; cancel: () => void; saved: (message:string) => void;
}) {
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState("");
  const item = editor.material;
  async function submit(e:FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const fields = new FormData(e.currentTarget,(e.nativeEvent as SubmitEvent).submitter);
    const publish = fields.get("action")==="publish";
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/teacher/materi", {
        method:"POST", headers:{"Content-Type":"application/json"},
        body:JSON.stringify({assignment:item ? editor.assignment : fields.get("assignment"),id:item?.id,
          title:fields.get("title"),content:fields.get("content"),publish}),
      });
      const result = await response.json();
      if (!result.success) return setError(result.message || "Materi gagal disimpan.");
      saved(publish ? "Materi diterbitkan untuk "+group.name+"." : "Draf tersimpan dan belum terlihat oleh santri.");
    } catch { setError("Periksa koneksi dan muat ulang daftar sebelum mencoba kembali."); }
    finally { setBusy(false); }
  }
  return <form className="mt-4 space-y-4 rounded-xl bg-surface p-4" onSubmit={submit}>
    <h3 className={title}>{item?"Edit Materi":"Tambah Materi"} · {group.name}</h3>
    <Field label="Mata pelajaran" required><select className={inputCls} name="assignment" defaultValue={editor.assignment} disabled={!!item} required>
      {group.lessons.map(l=><option key={l.id} value={l.id}>{l.name}</option>)}
    </select></Field>
    <Field label="Judul" required><input name="title" className={inputCls} defaultValue={item?.title} required maxLength={150}/></Field>
    <Field label="Isi materi" required><textarea rows={8} name="content" className={inputCls} defaultValue={item?.content ?? ""} required maxLength={20000}/></Field>
    {error && <p role="alert" className="text-red-700">{error}</p>}
    <div className="flex flex-wrap items-center gap-3 text-sm font-bold">
      <button className={primary} name="action" value="publish" disabled={busy}>Terbitkan</button>
      <button className="rounded-lg border border-primary/30 bg-white px-4 py-2.5 text-primary" name="action" value="draft" disabled={busy}>{item?.published ? "Tarik ke Draf" : "Simpan Draf"}</button>
      <button type="button" onClick={cancel} disabled={busy}>Batal</button>
    </div>
  </form>;
}

export function ClassDetail({data,saved}:{data:Workspace; saved:(message:string)=>void}) {
  const params = useSearchParams();
  const [tab,setTab] = useState(params.get("tab")==="materi" ? "Materi Pembelajaran" : "Daftar Santri");
  const [query,setQuery] = useState("");
  const [page,setPage] = useState(1);
  const [editor,setEditor] = useState<Editor|null>(null);
  const group = data.classes[0];
  const rows = data.roster.filter(r=>[r.name,r.number].some(v=>v?.toLowerCase().includes(query.trim().toLowerCase())));
  const tasks = group.lessons.flatMap(l=>l.tasks.map(t=>({...t,subject:l.name})));
  const materials = group.lessons.flatMap(l=>l.materials.map(m=>({...m,assignment:l.id,subject:l.name})));
  function add() { setTab("Materi Pembelajaran"); setEditor({assignment:group.lessons[0].id}); }
  return <>
    <section className={card+" flex flex-wrap items-center justify-between gap-4 bg-linear-to-r from-white to-tint"}>
      <div className="space-y-2 text-sm">
        <p className="font-bold text-sin-green">Tingkat {group.grade} · {group.students} santri</p>
        <h1 className="font-heading text-3xl font-extrabold text-sin-blue">{group.name}</h1>
        <p>Wali kelas · {group.homeroom ?? "Belum ditentukan"}</p>
        <p>{group.lessons.map(l=>l.name).join(" · ")}</p>
      </div>
      <button className={primary} disabled={!!editor} onClick={add}><Plus size={16}/>Tambah Materi</button>
    </section>
    <section className={card}>
      <nav className="mb-4 flex flex-wrap gap-2 border-b border-line/50 pb-3">
        {["Daftar Santri","Materi Pembelajaran","Tugas","Jadwal Kelas"].map(label=>
          <button key={label} disabled={!!editor} aria-pressed={tab===label} className="rounded-lg px-3 py-2 text-sm font-bold aria-pressed:bg-tint aria-pressed:text-primary" onClick={()=>setTab(label)}>{label}</button>)}
      </nav>
      {tab==="Daftar Santri" && <>
        <input type="search" aria-label="Cari santri" placeholder="Cari nama atau nomor induk..." className={inputCls+" max-w-sm"} value={query} onChange={e=>{setQuery(e.target.value);setPage(1);}}/>
        {!rows.length ? <p className={empty}>Tidak ada santri yang sesuai.</p> : <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm"><thead className="bg-surface"><tr>
            {["No.","Santri","Nomor induk","Tanggal masuk"].map(h=><th key={h} className="p-3">{h}</th>)}
          </tr></thead><tbody>{rows.slice((page-1)*10,page*10).map((r,i)=>
            <tr key={i} className="border-b border-line/40"><td className="p-3">{(page-1)*10+i+1}</td><td className="p-3 font-bold">{r.name}</td><td className="p-3">{r.number || "—"}</td><td className="p-3">{fmt(r.since)}</td></tr>)}</tbody></table>
        </div>}
        {rows.length>10 && <div className="mt-3 flex items-center justify-between text-sm">
          <button disabled={page===1} onClick={()=>setPage(page-1)}>Sebelumnya</button>{page} / {Math.ceil(rows.length/10)}
          <button disabled={page*10>=rows.length} onClick={()=>setPage(page+1)}>Berikutnya</button>
        </div>}
      </>}
      {tab==="Jadwal Kelas" && <LessonSchedule data={data} suffix={"?semester="+data.semester}/>}
      {tab==="Tugas" && <Link className={primary} href={"/teacher/tugas?semester="+data.semester}>Kelola Tugas Semester Ini</Link>}
      {tab==="Tugas" && (!tasks.length ? <p className={empty}>Belum ada tugas terbit.</p> : tasks.map((t,i)=>
        <p key={i} className="mb-3 text-sm"><strong>{t.title}</strong> · {t.subject} · {t.pending} kiriman perlu dinilai</p>))}
      {tab==="Materi Pembelajaran" && (editor ?
        <MaterialEditor editor={editor} group={group} cancel={()=>setEditor(null)} saved={message=>{setEditor(null);saved(message);}}/> :
        !materials.length ? <p className={empty}>Belum ada materi. Pilih Tambah Materi untuk mulai menulis.</p> :
        materials.map(m=><details key={m.id} className="border-b border-line/50 py-4 text-sm wrap-anywhere">
          <summary className="cursor-pointer"><strong>{m.title}</strong> · {m.subject} · {m.published?"Terbit":"Draf"}</summary>
          <p className="my-3 whitespace-pre-wrap">{m.description}</p>
          <p className="my-3 whitespace-pre-wrap">{m.content}</p>
          {m.editable && <button className="font-bold text-primary" onClick={()=>setEditor({assignment:m.assignment,material:m})}>Edit Materi</button>}
        </details>))}
    </section>
  </>;
}
