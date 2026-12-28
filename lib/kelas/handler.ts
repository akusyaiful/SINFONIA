import "server-only";
import { NextResponse } from "next/server";
import { requireRole } from "@/lib/auth/authorization";
import { HttpError, handleError, NO_STORE } from "@/lib/http/errors";
import { createAdminClient } from "@/lib/supabase/admin";
import { readJsonObject } from "@/lib/managed-accounts/validation";
import { parseClass, uuid } from "./model";

const failures: Record<string, [number, string]> = {
  P0001: [409, "Kelas masih memiliki riwayat siswa, penugasan, presensi, rapor, atau pengumuman."],
  P0002: [404, "Kelas tidak ditemukan."],
  "23503": [409, "Data terkait berubah. Muat ulang daftar kelas."],
  "23505": [409, "Nama kelas sudah digunakan pada tahun ajaran ini."],
  "23514": [422, "Wali kelas harus merupakan guru aktif."],
  "22023": [422, "Periksa data kelas. Tahun ajaran tidak dapat dipindahkan."],
};

export async function handleClass(request: Request, id?: string) {
  try {
    const auth = await requireRole(["admin"]);
    if (!auth.authorized) return auth.response;
    if (request.method === "GET") {
      const { data, error } = await createAdminClient().rpc("admin_class_list");
      if (error) throw error;
      return NextResponse.json({ success: true, data }, { headers: NO_STORE });
    }
    const action = request.method === "POST" ? "create" : request.method === "PATCH" ? "edit" : "delete";
    if (action !== "create" && (!id || !uuid.test(id))) throw new HttpError(400, "ID kelas tidak valid.");
    const parsed = action === "delete" ? null : parseClass(await readJsonObject(request));
    if (parsed?.error) throw new HttpError(422, parsed.error);
    const { data, error } = await createAdminClient().rpc("admin_manage_class", {
      p_action: action, p_id: id ?? null, p_data: parsed?.data ?? {},
    });
    if (error) {
      const failure = failures[error.code];
      if (failure) throw new HttpError(...failure);
      throw error;
    }
    return NextResponse.json({ success: true, data: { id: data } },
      { status: action === "create" ? 201 : 200, headers: NO_STORE });
  } catch (error) {
    return handleError(error, request.method + " /api/kelas");
  }
}
