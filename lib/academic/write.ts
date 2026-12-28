import "server-only";
import { NextResponse } from "next/server";
import { requireRole } from "@/lib/auth/authorization";
import { createAdminClient } from "@/lib/supabase/admin";
import { readJsonObject } from "@/lib/managed-accounts/validation";
import { HttpError, handleError, NO_STORE } from "@/lib/http/errors";
import { validatePeriod, dateKeys } from "./periods";

const conflicts: Record<string, string> = {
  "23505": "Tahun ajaran sudah ada.",
  "23P01": "Periode bertumpang tindih dengan tahun ajaran lain.",
  "23503": "Tahun ajaran masih digunakan oleh kelas, penugasan, nilai, atau rapor.",
  P0001: "Tahun ajaran aktif tidak dapat dihapus.",
};

export async function writePeriod(request: Request, id?: string) {
  try {
    const auth = await requireRole(["admin"]);
    if (!auth.authorized) return auth.response;
    if (id !== undefined && !/^[a-f\d]{8}(?:-[a-f\d]{4}){3}-[a-f\d]{12}$/i.test(id)) {
      throw new HttpError(400, "ID tahun ajaran tidak valid.");
    }
    const body = request.method === "DELETE" ? {} : await readJsonObject(request);
    const action = request.method === "DELETE" ? "delete" : !id ? "create"
      : body.action === "activate" ? "activate" : "edit";
    if (action === "create" || action === "edit") {
      const problem = validatePeriod(body);
      if (problem) throw new HttpError(422, problem);
      if (Object.keys(body).some(key => !["name", ...dateKeys].includes(key))) {
        throw new HttpError(422, "Kolom tahun ajaran tidak dikenal.");
      }
    } else if (action === "activate" && Object.keys(body).length !== 1) {
      throw new HttpError(422, "Aktivasi harus dilakukan secara terpisah.");
    }
    const { data, error } = await createAdminClient().rpc("manage_academic_year", {
      p_id: id ?? null, p_action: action, p_data: action === "activate" ? {} : body,
    });
    if (error) {
      if (conflicts[error.code]) throw new HttpError(409, conflicts[error.code]);
      if (error.code === "P0002") throw new HttpError(404, "Tahun ajaran tidak ditemukan.");
      if (error.code === "23514") throw new HttpError(422, "Periksa kembali periode dan kelengkapan semester.");
      throw error;
    }
    return NextResponse.json({ success: true, data: { id: data } }, {
      status: action === "create" ? 201 : 200, headers: NO_STORE,
    });
  } catch (error) {
    return handleError(error, "Mutasi tahun ajaran");
  }
}
