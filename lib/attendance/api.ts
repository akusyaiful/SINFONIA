import "server-only";
import { connection, NextResponse } from "next/server";
import { requireRole } from "@/lib/auth/authorization";
import { createAdminClient } from "@/lib/supabase/admin";
import { HttpError, handleError, NO_STORE } from "@/lib/http/errors";
import { readJsonObject } from "@/lib/managed-accounts/validation";
import { uuid } from "@/lib/kelas/model";
import { parseSheet, validDate } from "@/lib/attendance/model";

export async function attendanceRequest(request:Request, role:"teacher"|"student") {
  await connection();
  try {
    const auth=await requireRole([role]);
    if (!auth.authorized) return auth.response;
    const params:Record<string,unknown>={["p_"+role]:auth.user.id};
    if (role==="teacher") {
      const write=request.method==="POST";
      const input=write ? await readJsonObject(request) : Object.fromEntries(new URL(request.url).searchParams);
      if (typeof input.lesson!=="string" || !uuid.test(input.lesson) ||
          (input.date!==undefined && !validDate(input.date))) throw new HttpError(400,"Pilih mapel dan tanggal yang valid.");
      params.p_lesson=input.lesson;
      params.p_date=input.date??null;
      if (write) {
        const parsed=parseSheet(input,uuid);
        if (!parsed) throw new HttpError(422,"Lengkapi status setiap santri dan periksa catatan.");
        Object.assign(params,parsed);
      }
    }
    const {data,error}=await createAdminClient().rpc(role+"_attendance",params);
    if (error) {
      if (error.code==="P0002") throw new HttpError(404,"Penugasan mengajar tidak tersedia.");
      if (error.code==="42501") throw new HttpError(403,"Sesi ini hanya bisa diakses guru yang mencatatnya.");
      if (error.code==="P0001") throw new HttpError(409,"Presensi sudah berubah. Muat ulang untuk melihat perubahan terbaru.");
      if (error.code==="22023") throw new HttpError(422,"Periksa tanggal semester atau muat ulang daftar santri.");
      throw new HttpError(500,"Presensi gagal diproses.");
    }
    return NextResponse.json({success:true,data},{headers:NO_STORE});
  } catch (error) { return handleError(error,"attendance"); }
}
