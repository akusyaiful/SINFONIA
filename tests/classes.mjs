import test from "node:test";
import assert from "node:assert/strict";
import { filterClasses, parseClass } from "../lib/kelas/model.ts";

const draft = { name: " 1  A ", academic_year_id: "a3456789-1234-1234-1234-123456789012", grade_level: 1, homeroom_teacher_id: null };
test("Nama kelas dirapikan dan wali boleh kosong", () => {
  assert.deepEqual(parseClass({ ...draft, id: "unexpected" }).data, { ...draft, name: "1 A" });
});
test("Wali kelas dapat dipilih dengan UUID", () => {
  assert.equal(parseClass({ ...draft, homeroom_teacher_id: draft.academic_year_id }).data.homeroom_teacher_id, draft.academic_year_id);
});
test("Batas tingkat MI", () => {
  for (const grade_level of [0,7,1.5,"2",null]) assert.ok(parseClass({ ...draft, grade_level }).error);
  assert.ok(parseClass({ ...draft, grade_level: 6 }).data);
});
test("ID, nama kosong dan input panjang ditolak", () => {
  for (const bad of [{name:" "},{name:"a".repeat(61)},{academic_year_id:"x"},{homeroom_teacher_id:"abc"},{homeroom_teacher_id:undefined}])
    assert.ok(parseClass({ ...draft, ...bad }).error);
});
test("Filter gabungan tahun, tingkat dan pencarian wali", () => {
  const first = { ...draft, name:"1A", teacher_name:"Guru Demo" };
  const rows = [first,{ ...first, academic_year_id:"b" },{ ...first, teacher_name:null, grade_level:2 }];
  assert.deepEqual(filterClasses(rows,draft.academic_year_id,"1"," demo "),[first]);
  assert.equal(filterClasses(rows,"","","1a").length,3);
  assert.equal(filterClasses(rows,"","2","demo").length,0);
});
