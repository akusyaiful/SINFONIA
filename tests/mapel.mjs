import test from "node:test";
import assert from "node:assert/strict";
import { parseSubject, filterSubjects, inUse } from "../lib/mapel/model.ts";

test("Nama dirapikan dan deskripsi kosong menjadi null", () => {
  assert.deepEqual(parseSubject({ name:"  Bahasa   Indonesia ", description:"  " }).data,
    { name:"Bahasa Indonesia", description:null });
});
test("PATCH deskripsi tidak mengubah nama", () => {
  assert.deepEqual(parseSubject({ description:" Ringkasan " },true).data, { description:"Ringkasan" });
  assert.ok(parseSubject({ description:" Ringkasan " }).error);
});
test("Tolak nama kosong, tipe salah, input terlalu panjang dan kolom internal", () => {
  for (const body of [{}, {name:"  "}, {name:1}, {name:"a".repeat(101)}, {name:"IPA", description:[]},
    {name:"IPA", description:"x".repeat(1001)}, {name:"IPA",id:"x"}]) assert.ok(parseSubject(body).error);
});
const subjects = [
  { name:"IPA",description:"Alam",assignments:2,sessions:0 },
  { name:"Bahasa Indonesia",description:null,assignments:0,sessions:1 },
  { name:"Bahasa Arab",description:null,assignments:0,sessions:0 },
];
test("Cari nama dan deskripsi bersama filter penugasan", () => {
  assert.deepEqual(filterSubjects(subjects," ALAM ","assigned"),[subjects[0]]);
  assert.deepEqual(filterSubjects(subjects,"bahasa","unassigned"),subjects.slice(1));
  assert.deepEqual(filterSubjects(subjects,"IPA","unassigned"),[]);
});
test("Mapel dengan presensi tanpa penugasan tetap dilindungi", () => {
  assert.deepEqual(subjects.map(inUse),[true,true,false]);
});
