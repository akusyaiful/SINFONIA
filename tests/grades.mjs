import {test} from "node:test";
import assert from "node:assert/strict";
import {average,semesterGroups,formatScore} from "../lib/grades/model.ts";

test("Rekap membedakan belum dinilai dan nol",()=>{
  assert.equal(average([]),null);
  assert.equal(formatScore(null),"—");
  assert.equal(average([{score:0,max:40}]),0);
});
test("Skala berbeda berbobot sama, pembulatan hanya saat ditampilkan",()=>{
  assert.equal(average([{score:60,max:80},{score:0,max:50}]),37.5);
  assert.equal(formatScore(average([{score:2,max:3}])),"66,67");
});
test("Rata-rata semester tidak mencampur periode dan tidak membobot per mapel",()=>{
  const groups=[{term:"a",items:[{score:1,max:1},{score:0,max:2}]},{term:"a",items:[{score:3,max:3}]},{term:"b",items:[{score:1,max:2}]}];
  assert.equal(formatScore(average(semesterGroups(groups,"a").flatMap(g=>g.items))),"66,67");
  assert.deepEqual(semesterGroups(groups,null),[]);
});
