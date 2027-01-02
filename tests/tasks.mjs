import test from "node:test";
import assert from "node:assert/strict";
import {parseTask,pending} from "../lib/teacher/tasks.ts";

const target="abc";
const input={target,text:"  Jawab ",title:" Tugas ",action:"publish",points:"100",due:"2027-02-01T14:30"};
const parse=(changes,teacher=true)=>parseTask({...input,...changes},teacher,/^abc$/);

test("teacher publish uses WIB and validates date, target and maximum",()=>{
  assert.equal(parse({}).p_due,"2027-02-01T14:30:00+07:00");
  for (const bad of [{due:"2027-02-30T14:30"},{target:""},{points:"0"},{points:"1001"},{title:" "}])
    assert.equal(parse(bad),null);
});
test("student cannot supply grading fields, actor or teacher actions",()=>{
  assert.equal(parse({},false),null);
  assert.equal(parse({action:"grade"},false),null);
  assert.equal(parse({action:"submit"}),null);
  assert.deepEqual(parse({action:"draft",p_actor:"fake"},false),{p_action:"draft",p_text:"Jawab",p_target:target});
  assert.equal(parse({action:"submit",text:" "},false),null);
  assert.equal(parse({action:"grade",points:"0",text:""}).p_points,0);
});
test("pending excludes closed and submitted tasks",()=>{
  assert.ok(pending({answers:[]}));
  assert.ok(pending({answers:[{status:"draft"}]}));
  assert.ok(!pending({answers:[],closed:true}));
  assert.ok(!pending({answers:[{status:"submitted"}]}));
});
