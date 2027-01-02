import {registerHooks} from "node:module";
import test from "node:test";
import assert from "node:assert/strict";
import {canAccessRolePath,resolveLoginDestination} from "../lib/auth/redirect.ts";

// Keep the real route handlers and requireRole. Substitute only the framework and DB boundary.
const mocks={
  "server-only":"",
  "next/server":"export const NextResponse=Response; export const connection=async()=>{}",
  "@/lib/supabase/server":"export const createClient=()=>globalThis.sessionClient()",
  "@/lib/supabase/admin":"export const createAdminClient=()=>globalThis.serviceClient()",
};
const hooks=registerHooks({resolve(s,c,next){
  if(Object.hasOwn(mocks,s))return {shortCircuit:true,url:"data:text/javascript,"+encodeURIComponent(mocks[s])};
  if(s.startsWith("@/"))return {shortCircuit:true,url:new URL("../"+s.slice(2)+".ts",import.meta.url).href};
  if(s==="./model"||s==="./tasks")return {shortCircuit:true,url:new URL(s+".ts",c.parentURL).href};
  return next(s,c);
}});
const homes={admin:"/admin",teacher:"/teacher",student:"/student",parent:"/wali"};
const actor="00000000-0000-0000-0000-000000000001";
const id="00000000-0000-0000-0000-000000000002";
const teaching={teacher_id:id,class_id:id,semester_id:id,subject_id:id};
const routes=[
  ["admin","penugasan-guru","GET"],
  ["admin","penugasan-guru","POST",teaching],
  ["admin","penugasan-guru/[id]","PATCH",teaching],
  ["admin","penugasan-guru/[id]","DELETE"],
  ["teacher","teacher/dashboard","GET"],
  ["teacher","teacher/materi","POST",{assignment:id,title:"A",content:"B",publish:true}],
  ["teacher","teacher/tugas","GET"],
  ["teacher","teacher/tugas","POST",{action:"grade",target:id,points:"0",text:""}],
  ["teacher","teacher/presensi","GET"],
  ["teacher","teacher/presensi","POST",{lesson:id,date:"2027-01-02",revision:0,rows:[{id,status:"present",notes:""}]}],
  ["teacher","teacher/nilai","GET"],
  ["student","student/materi","GET"],
  ["student","student/tugas","GET"],
  ["student","student/tugas","POST",{action:"submit",target:id,text:"Jawaban"}],
  ["student","student/presensi","GET"],
  ["student","student/nilai","GET"],
  ["parent","wali/dashboard","GET"],
];

for(const [owner,path,method,body] of routes){
  const handler=(await import("../app/api/"+path+"/route.ts"))[method];
  test(method+" "+path+" hanya untuk "+owner,async()=>{
    for(const role of [...Object.keys(homes),null,"inactive","reset"]){
      let calls=0;
      globalThis.sessionClient=()=>({
        auth:{getUser:async()=>({data:{user:role?{id:actor}:null}})},
        from:table=>({select:()=>({eq:()=>table==="profiles"
          ? {maybeSingle:()=>({data:{is_active:role!=="inactive",must_change_password:role==="reset"}})}
          : {data:[{role}]}})}),
      });
      globalThis.serviceClient=()=>{
        calls++;
        return {rpc:(name,args)=>{
          if(owner!=="admin")assert.equal(args.p_actor??args["p_"+owner],actor);
          return {data:id};
        }};
      };
      const url="http://localhost/api/"+path+"?lesson="+id+"&semester="+id+"&student="+id+"&p_actor="+id;
      const response=await handler(new Request(url,{method,body:JSON.stringify(body)}),{params:Promise.resolve({id})});
      const allowed=role===owner;
      assert.equal(response.status,allowed?(method==="POST"&&owner==="admin"?201:200):role?403:401,String(role));
      assert.equal(calls,allowed?1:0);
      if(role==="reset")assert.equal((await response.json()).code,"PASSWORD_CHANGE_REQUIRED");
    }
  });
}
hooks.deregister();

test("Arah login dan akses halaman konsisten untuk empat peran",()=>{
  for(const [role,home] of Object.entries(homes)){
    for(const target of Object.values(homes)){
      assert.equal(canAccessRolePath(target,[role]),target===home);
      assert.equal(resolveLoginDestination([role],false,target),home);
    }
  }
});
