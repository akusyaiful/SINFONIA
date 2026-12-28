import "server-only";
import { NextResponse } from "next/server";
import { requireRole } from "@/lib/auth/authorization";
import { createAdminClient } from "@/lib/supabase/admin";
import { HttpError, handleError, NO_STORE } from "@/lib/http/errors";
import { readJsonObject } from "@/lib/managed-accounts/validation";
import { uuid } from "@/lib/kelas/model";
import { validTeaching } from "./model";

const failures: Record<string, [number, string]> = {
  P0001: [409, "Penugasan sudah digunakan dalam pembelajaran. Muat ulang daftar untuk melihat rinciannya."],
  P0002: [404, "Penugasan tidak ditemukan."],
  "23505": [409, "Guru sudah ditugaskan untuk mapel, kelas, dan semester ini."],
  "23514": [422, "Pilih guru yang masih aktif."],
  "22023": [422, "Kelas dan semester harus berada dalam tahun ajaran yang sama."],
  "23503": [409, "Data akademik berubah. Muat ulang daftar."],
};

export async function handleTeaching(request: Request, id?: string) {
  try {
    const auth = await requireRole(["admin"]);
    if (!auth.authorized) return auth.response;
    if (request.method === "GET") {
      const { data, error } = await createAdminClient().rpc("admin_teaching_list");
      if (error) throw error;
      return NextResponse.json({ success: true, data }, { headers: NO_STORE });
    }
    const action = request.method === "POST" ? "create" : request.method === "PATCH" ? "edit" : "delete";
    if (action !== "create" && (!id || !uuid.test(id))) throw new HttpError(400, "ID penugasan tidak valid.");
    const body = action === "delete" ? {} : await readJsonObject(request);
    if (action !== "delete" && !validTeaching(body, uuid)) {
      throw new HttpError(422, "Pilih guru, mata pelajaran, kelas, dan semester yang valid.");
    }
    const { data, error } = await createAdminClient().rpc("admin_manage_teaching", {
      p_action: action, p_id: id ?? null, p_data: body,
    });
    if (error) {
      const failure = failures[error.code];
      if (failure) throw new HttpError(...failure);
      throw error;
    }
    return NextResponse.json({ success: true, data: { id: data } },
      { status: action === "create" ? 201 : 200, headers: NO_STORE });
  } catch (error) {
    return handleError(error, request.method + " /api/penugasan-guru");
  }
}
