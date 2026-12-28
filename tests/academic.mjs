import test from "node:test";
import assert from "node:assert/strict";
import { groupPeriods } from "../lib/academic/periods.ts";
import { canAccessRolePath, resolveLoginDestination } from "../lib/auth/redirect.ts";

const year = { id: "a", is_active: true };
const semester = { id: "1", academic_year_id: "a", start_date: "2026-07-01", end_date: "2026-12-31" };
test("Akun wali masuk ke halaman yang tersedia", () => {
  assert.equal(resolveLoginDestination(["parent"], false), "/wali");
  assert.equal(resolveLoginDestination(["parent"], true), "/change-password");
  assert.equal(resolveLoginDestination(["student"], false, "/wali"), "/student");
  assert.equal(canAccessRolePath("/wali/profil", ["teacher"]), false);
});
test("Tanggal awal dan akhir termasuk dalam semester", () => {
  for (const today of [semester.start_date, semester.end_date]) {
    assert.equal(groupPeriods([year], [semester], today)[0].semesters[0].is_current, true);
  }
});
test("Tahun nonaktif dan tanggal di luar rentang tidak berjalan", () => {
  for (const [is_active, today] of [[false, "2026-08-10"], [true, "2026-06-30"], [true, "2027-01-01"]]) {
    assert.equal(groupPeriods([{ ...year, is_active }], [semester], today)[0].semesters[0].is_current, false);
  }
});
test("Tahun kosong dan semester lintas tahun tetap terpisah", () => {
  assert.deepEqual(groupPeriods([], [], semester.start_date), []);
  const result = groupPeriods([{ id: "b" }, year], [semester], semester.start_date);
  assert.deepEqual(result[0].semesters, []);
  assert.equal(result[1].semesters.length, 1);
});

import { validatePeriod } from "../lib/academic/periods.ts";
const draft = {
  name: "2026/2027", start_date: "2026-07-13", end_date: "2027-06-30",
  ganjil_start: "2026-07-13", ganjil_end: "2026-12-31",
  genap_start: "2027-01-01", genap_end: "2027-06-30",
};
test("Dua semester berurutan diterima, termasuk bila ada libur", () => {
  assert.equal(validatePeriod(draft), null);
  assert.equal(validatePeriod({ ...draft, genap_start: "2027-01-08" }), null);
});
for (const [description, invalid] of Object.entries({
  "Tanggal kalender tidak sah": { genap_start: "2027-02-29" },
  "Semester tumpang tindih": { genap_start: draft.ganjil_end },
  "Semester keluar dari periode": { ganjil_start: "2026-07-01" },
  "Nama berbeda dari tahun tanggal": { name: "2027/2028" },
  "Tanggal terbalik": { ganjil_end: "2026-07-02" },
  "Kolom tidak lengkap": { end_date: undefined },
})) {
  test(description, () => assert.ok(validatePeriod({ ...draft, ...invalid })));
}
