import {test} from "node:test";
import assert from "node:assert/strict";
import {parseSheet,summary,validDate} from "../lib/attendance/model.ts";

const row={id:"abc",name:"sample",status:"sick",notes:" tes "};
const data={date:"2026-12-31",revision:0,rows:[row]};
const parse=changes=>parseSheet({...data,...changes},/^abc$/);

test("Presensi hanya menerima tanggal kalender yang valid",()=>{
  assert.ok(validDate("2028-02-29"));
  for(const date of [null,"2027-02-29","2026-12-31Z",""]) assert.equal(parse({date}),null);
});
test("Presensi menolak duplikat, data kosong dan status tidak dikenal",()=>{
  for(const rows of [[],[row,row],[{...row,status:""}],[{...row,status:"unknown"}],[{...row,notes:"A".repeat(301)}],[null]])
    assert.equal(parse({rows}),null);
  assert.equal(parse({revision:-1}),null);
  assert.deepEqual(parse({p_teacher:"abc"}),{p_revision:0,p_rows:[{id:"abc",status:"sick",notes:"tes"}]});
});
test("Persentase kehadiran per sesi membedakan nol dan bulan tanpa catatan",()=>{
  const items=["present","absent","sick","permitted"].map(status=>({status}));
  assert.equal(summary(items).rate,"25%");
  assert.equal(summary(items.slice(1)).rate,"0%");
  assert.equal(summary([]).rate,"—");
});
