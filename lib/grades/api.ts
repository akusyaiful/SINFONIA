import "server-only";
import { connection, NextResponse } from "next/server";
import { requireRole } from "@/lib/auth/authorization";
import { createAdminClient } from "@/lib/supabase/admin";
import { HttpError, handleError, NO_STORE } from "@/lib/http/errors";
import { uuid } from "@/lib/kelas/model";

export async function gradeRequest(request:Request, role:"teacher"|"student") {
  await connection();
  try {
    const auth=await requireRole([role]);
    if (!auth.authorized) return auth.response;
    const teacher=role==="teacher";
    const lesson=teacher ? new URL(request.url).searchParams.get("lesson") : null;
    if (teacher && (!lesson || !uuid.test(lesson))) throw new HttpError(400,"Pilih kelas dan mata pelajaran.");
    const {data,error}=await createAdminClient().rpc("grade_recap",{
      p_actor:auth.user.id,p_teacher:teacher,p_lesson:lesson,
    });
    if (error) {
      if (error.code==="42501") throw new HttpError(403,"Akses nilai ditolak.");
      if (error.code==="P0002") throw new HttpError(404,"Penugasan mengajar tidak tersedia.");
      throw new HttpError(500,"Rekap nilai gagal dimuat.");
    }
    return NextResponse.json({success:true,data},{headers:NO_STORE});
  } catch (error) { return handleError(error,"grade_recap"); }
}
