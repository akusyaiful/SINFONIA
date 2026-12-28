import { NextResponse } from "next/server";
import { requireRole } from "@/lib/auth/authorization";
import { createAdminClient } from "@/lib/supabase/admin";
import { HttpError, handleError, NO_STORE } from "@/lib/http/errors";
import { uuid } from "@/lib/kelas/model";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const auth = await requireRole(["admin"]);
    if (!auth.authorized) return auth.response;
    const { id } = await params;
    if (!uuid.test(id)) throw new HttpError(400, "ID siswa tidak valid.");
    const { data, error } = await createAdminClient().rpc("admin_student_history", { p_student: id });
    if (error) throw error;
    return NextResponse.json({ success: true, data }, { headers: NO_STORE });
  } catch (error) {
    return handleError(error, "GET /api/siswa/[id]/riwayat-kelas");
  }
}
