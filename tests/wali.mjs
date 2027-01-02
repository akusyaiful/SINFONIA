import {registerHooks} from "node:module";
import assert from "node:assert/strict";
import test from "node:test";

const mocks={
  "next/server":"export const NextResponse=Response; export const connection=async()=>{}",
  "@/lib/auth/authorization":"export const requireRole=roles=>globalThis.parentAuth(roles)",
  "@/lib/supabase/admin":"export const createAdminClient=()=>globalThis.parentDb()",
};
const hooks=registerHooks({resolve(specifier,context,next){
  if(Object.hasOwn(mocks,specifier))return {shortCircuit:true,url:"data:text/javascript,"+encodeURIComponent(mocks[specifier])};
  if(specifier.startsWith("@/"))return {shortCircuit:true,url:new URL("../"+specifier.slice(2)+".ts",import.meta.url).href};
  return next(specifier,context);
}});
const {GET}=await import("../app/api/wali/dashboard/route.ts");
hooks.deregister();
const parent="00000000-0000-0000-0000-000000000001";
const student="00000000-0000-0000-0000-000000000002";
const call=id=>GET(new Request("http://localhost/api/wali/dashboard?parent=fake&student="+id));

test("Portal wali memeriksa sesi sebelum mengakses data",async()=>{
  for(const status of [401,403]){
    globalThis.parentAuth=roles=>{
      assert.deepEqual(roles,["parent"]);
      return {authorized:false,response:new Response(null,{status})};
    };
    assert.equal((await call(student)).status,status);
  }
});
test("ID wali selalu dari sesi, anak tidak terhubung ditolak",async()=>{
  globalThis.parentAuth=()=>({authorized:true,user:{id:parent}});
  assert.equal((await call("bad")).status,400);
  for(const error of [null,{code:"P0002"}]){
    globalThis.parentDb=()=>({rpc:(name,params)=>{
      assert.equal(name,"parent_dashboard");
      assert.deepEqual(params,{p_parent:parent,p_student:student});
      return {data:{},error};
    }});
    const response=await call(student);
    assert.equal(response.status,error?404:200);
    assert.match(response.headers.get("cache-control"),/no-store/);
  }
});
