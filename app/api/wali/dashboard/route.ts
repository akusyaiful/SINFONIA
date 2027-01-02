import { connection, NextResponse } from "next/server";
import { requireRole } from "@/lib/auth/authorization";
import { createAdminClient } from "@/lib/supabase/admin";
import { HttpError, handleError, NO_STORE } from "@/lib/http/errors";
import { uuid } from "@/lib/kelas/model";

export async function GET(request:Request) {
  await connection();
  try {
    const auth=await requireRole(["parent"]);
    if (!auth.authorized) return auth.response;
    const student=new URL(request.url).searchParams.get("student");
    if (student!==null && !uuid.test(student)) throw new HttpError(400,"Pilihan anak tidak valid.");
    const {data,error}=await createAdminClient().rpc("parent_dashboard",{
      p_parent:auth.user.id,p_student:student,
    });
    if (error) {
      if (error.code==="42501") throw new HttpError(403,"Akses wali ditolak.");
      if (error.code==="P0002") throw new HttpError(404,"Data anak tidak tersedia untuk akun ini.");
      throw new HttpError(500,"Data belajar gagal dimuat.");
    }
    return NextResponse.json({success:true,data},{headers:NO_STORE});
  } catch (error) { return handleError(error,"parent_dashboard"); }
}
