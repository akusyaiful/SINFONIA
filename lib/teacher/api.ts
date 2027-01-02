import "server-only";
import { parseTask } from "./tasks";
import { connection, NextResponse } from "next/server";
import { requireRole } from "@/lib/auth/authorization";
import { createAdminClient } from "@/lib/supabase/admin";
import { HttpError, handleError, NO_STORE } from "@/lib/http/errors";
import { readJsonObject } from "@/lib/managed-accounts/validation";
import { uuid } from "@/lib/kelas/model";
import { parseMaterial } from "./model";

type Action = "teacher_workspace" | "teacher_save_material" | "student_materials";
export async function learningRequest(request: Request, action: Action) {
  await connection();
  try {
    const student = action === "student_materials";
    const auth = await requireRole([student ? "student" : "teacher"]);
    if (!auth.authorized) return auth.response;
    const params: Record<string, unknown> = student ? {p_student: auth.user.id} : {p_teacher: auth.user.id};
    if (action === "teacher_workspace") {
      const query = new URL(request.url).searchParams;
      for (const key of ["semester","class"]) {
        const value = query.get(key);
        if (value !== null && !uuid.test(value)) throw new HttpError(400, "Pilihan kelas atau semester tidak valid.");
        params["p_"+key] = value;
      }
    }
    if (action === "teacher_save_material") {
      const input = parseMaterial(await readJsonObject(request),uuid);
      if (!input) throw new HttpError(422, "Periksa mapel, judul dan isi materi.");
      Object.assign(params,input);
    }
    const {data,error} = await createAdminClient().rpc(action,params);
    if (error) {
      if (error.code === "42501") throw new HttpError(403, "Akses tidak tersedia.");
      if (error.code === "P0002") throw new HttpError(404, "Kelas atau materi tidak tersedia untuk akun ini.");
      if (error.code === "22023") throw new HttpError(422, "Semester atau materi tidak valid.");
      throw new HttpError(500, "Data pembelajaran tidak dapat diproses.");
    }
    return NextResponse.json({success:true,data},{headers:NO_STORE});
  } catch (error) {
    return handleError(error,action);
  }
}

export async function taskRequest(request: Request, role: "teacher"|"student") {
  await connection();
  try {
    const auth = await requireRole([role]);
    if (!auth.authorized) return auth.response;
    const teacher = role==="teacher";
    const write = request.method==="POST";
    const params:Record<string,unknown> = {p_actor:auth.user.id,p_teacher:teacher};
    if (write) {
      const input = parseTask(await readJsonObject(request),teacher,uuid);
      if (!input) throw new HttpError(422,"Periksa kembali isian tugas.");
      Object.assign(params,input);
    } else if (teacher) {
      const term = new URL(request.url).searchParams.get("semester");
      if (!term || !uuid.test(term)) throw new HttpError(400,"Pilih semester yang valid.");
      params.p_term=term;
    }
    const {data,error} = await createAdminClient().rpc(write?"manage_task":"learning_tasks",params);
    if (error) {
      if (error.code==="42501") throw new HttpError(403,"Akses ditolak.");
      if (error.code==="P0002") throw new HttpError(404,"Tugas atau kelas tidak tersedia.");
      if (error.code==="P0001") throw new HttpError(409,"Tenggat sudah lewat atau kiriman sudah dikunci. Muat ulang halaman.");
      if (error.code==="22023") throw new HttpError(422,"Periksa batas nilai dan pastikan tenggat belum lewat.");
      throw new HttpError(500,"Tugas gagal diproses.");
    }
    return NextResponse.json({success:true,data},{headers:NO_STORE});
  } catch (error) { return handleError(error,"tasks"); }
}
