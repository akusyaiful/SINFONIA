import { NextResponse } from "next/server";
import { requireRole } from "@/lib/auth/authorization";
import { createAdminClient } from "@/lib/supabase/admin";
import { HttpError, handleError, NO_STORE } from "@/lib/http/errors";
import { readJsonObject } from "@/lib/managed-accounts/validation";
import { uuid } from "@/lib/kelas/model";
import { parsePlacement } from "@/lib/kelas/members";
import { placeStudent } from "@/lib/kelas/placement";

type Context = { params: Promise<{ id: string }> };

async function members(request: Request, { params }: Context) {
  try {
    const auth = await requireRole(["admin"]);
    if (!auth.authorized) return auth.response;
    const { id } = await params;
    if (!uuid.test(id)) throw new HttpError(400, "ID kelas tidak valid.");
    if (request.method === "GET") {
      const { data, error } = await createAdminClient().rpc("admin_class_members", { p_class: id });
      if (error) throw error;
      if (!data) throw new HttpError(404, "Kelas tidak ditemukan.");
      return NextResponse.json({ success: true, data }, { headers: NO_STORE });
    }
    const parsed = parsePlacement(await readJsonObject(request), id, uuid);
    if (!parsed.data) throw new HttpError(422, parsed.error);
    const enrollment = await placeStudent(createAdminClient(), parsed.data);
    return NextResponse.json({ success: true, data: { id: enrollment } }, { headers: NO_STORE });
  } catch (error) {
    return handleError(error, request.method + " /api/kelas/[id]/anggota");
  }
}
export { members as GET, members as POST };
