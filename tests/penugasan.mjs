import test from "node:test";
import assert from "node:assert/strict";
import { uuid } from "../lib/kelas/model.ts";
import { duplicateTeaching, fields, filterTeaching, forYear, validTeaching } from "../lib/penugasan/model.ts";

const input = Object.fromEntries(fields.map((key,i) => [key, "00000000-0000-0000-0000-00000000000"+i]));
const row = { ...input, id:"x", subject:"Bahasa Indonesia", teacher:"Guru Demo", class_name:"1A", academic_year_id:"y1" };
const items = [row, { ...row, id:"z", academic_year_id:"y2", semester_id:"s2", class_name:"2A" }];

test("Penugasan membutuhkan tepat empat UUID", () => {
  assert.ok(validTeaching(input,uuid));
  for (const key of fields) assert.equal(validTeaching({...input,[key]:""},uuid),false);
  assert.equal(validTeaching({...input,usage:[]},uuid),false);
});
test("Duplikat ditolak dan edit baris sendiri diizinkan", () => {
  assert.ok(duplicateTeaching(items,input));
  assert.equal(duplicateTeaching(items,input,"x"),false);
});
test("Dua guru berbeda dapat mengampu mapel yang sama", () => {
  assert.equal(duplicateTeaching(items,{...input,teacher_id:"00000000-0000-0000-0000-000000000009"}),false);
});
test("Pilihan hanya untuk tahun terkait", () => {
  assert.deepEqual(forYear(items,"y1"),[row]);
  assert.deepEqual(forYear(items,"y3"),[]);
});
test("Filter tahun, semester dan pencarian nama, kelas atau mapel", () => {
  for (const query of ["DEMO"," 1a ","bahasa"]) assert.deepEqual(filterTeaching(items,"y1",input.semester_id,query),[row]);
  assert.deepEqual(filterTeaching(items,"y1","s2",""),[]);
  assert.deepEqual(filterTeaching(items,"","",""),items);
});
