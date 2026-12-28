import test from "node:test";
import assert from "node:assert/strict";
import { memberMatches, parsePlacement } from "../lib/kelas/members.ts";
import { uuid } from "../lib/kelas/model.ts";

const source = "aaaaaaaa-1234-1234-1234-123456789012";
const target = "bbbbbbbb-1234-1234-1234-123456789012";
const student = "cccccccc-1234-1234-1234-123456789012";
const parse = fields => parsePlacement({ student_id: student, ...fields }, source, uuid);

test("Penempatan hanya ke kelas pada URL", () => {
  assert.deepEqual(parse({ student_number: " 001 " }).data, {
    p_student: student, p_class: source, p_input: { operation: "assign", student_number: "001" },
  });
});
test("Pemindahan membawa ID asal dan tidak menimpa nomor bila kosong", () => {
  assert.deepEqual(parse({ target_id: target, student_number: "" }).data, {
    p_student: student, p_class: target, p_input: { operation: "transfer", source_id: source },
  });
});
test("Kelas yang sama, UUID tidak sah dan kolom internal ditolak", () => {
  for (const body of [{target_id:source.toUpperCase()}, {target_id:null}, {student_id:1}, {operation:"profile"},
    {class_status:"graduated"}, {student_number:"x".repeat(31)}, {student_number:123}]) assert.ok(parse(body).error);
});
test("Cari nama atau nomor dengan status penempatan", () => {
  const row = { name:"Siswa Demo", number:"001", status:"transferred" };
  assert.ok(memberMatches(row," DEMO ","transferred"));
  assert.ok(memberMatches(row,"001",""));
  assert.equal(memberMatches(row,"001","active"),false);
  assert.equal(memberMatches({...row,number:null},"001",""),false);
});
