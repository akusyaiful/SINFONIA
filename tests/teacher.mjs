import test from "node:test";
import assert from "node:assert/strict";
import { parseMaterial, summarize } from "../lib/teacher/model.ts";
import { uuid } from "../lib/kelas/model.ts";

const lesson = {
  schedule: [{day:6,start:"10:00"},{day:6,start:"07:00"},{day:1,start:"08:00"}],
  tasks: [{pending:1,due:"2026-12-30"},{pending:2,due:"2027-01-04"}],
  materials: [], discussion: [],
};
const workspace = { semester:"a",periods:[{id:"a",current:true}],today:"2027-01-02",
  now:"2027-01-02T05:00:00Z",classes:[{students:12,lessons:[lesson,{...lesson,schedule:[],tasks:[]}]}] };
test("Jumlah siswa per kelas tidak dikalikan jumlah mapel",()=>{
  assert.equal(summarize(workspace).students,12);
});
test("Sesi hari ini sesuai tanggal lokal dan diurutkan menurut jam",()=>{
  assert.deepEqual(summarize(workspace).today.map(s=>s.start),["07:00","10:00"]);
});
test("Semester sebelumnya tidak menyumbang sesi hari ini",()=>{
  const result=summarize({...workspace,semester:"b"});
  assert.equal(result.today.length,0);
  assert.equal(result.schedule.length,3);
});
test("Kiriman lewat tenggat tetap perlu dinilai",()=>{
  const result=summarize(workspace);
  assert.equal(result.pending,3);
  assert.equal(result.upcoming.length,1);
});
test("Semester kosong dapat dibuka",()=>{
  assert.equal(summarize({...workspace,classes:[]}).students,0);
});
const input = { assignment:"a1234567-1234-1234-1234-123456789012", title:" Topik ",content:" Contoh ",publish:false };
test("Identitas guru tidak dapat diatur dari payload materi",()=>{
  assert.deepEqual(parseMaterial({...input,p_teacher:"other"},uuid),{
    p_assignment:input.assignment,p_title:"Topik",p_content:"Contoh",p_publish:false,p_material:null,
  });
});
test("Tolak ID palsu, isi kosong, ukuran berlebih atau mode publikasi salah",()=>{
  for (const patch of [{assignment:"X"},{id:"X"},{title:" "},{content:" "},{title:"a".repeat(151)},
    {content:"a".repeat(20001)},{publish:"true"}]) assert.equal(parseMaterial({...input,...patch},uuid),null);
});
