import "server-only";
import { NextResponse } from "next/server";
import { requireRole } from "@/lib/auth/authorization";
import { createAdminClient } from "@/lib/supabase/admin";
import { HttpError, handleError, NO_STORE } from "@/lib/http/errors";
import { readJsonObject } from "@/lib/managed-accounts/validation";
import { uuid } from "@/lib/kelas/model";
import { parseSubject } from "./model";

function checkError(error: { code: string } | null) {
  if (!error) return;
  switch (error.code) {
    case "23505": throw new HttpError(409, "Nama mata pelajaran sudah digunakan.");
    case "P0001":
    case "23503": throw new HttpError(409, "Mata pelajaran masih terhubung dengan data akademik. Muat ulang daftar.");
    case "P0002": throw new HttpError(404, "Mata pelajaran tidak ditemukan.");
    default: throw error;
  }
}

export async function handleSubject(request: Request, id?: string) {
  try {
    const auth = await requireRole(["admin"]);
    if (!auth.authorized) return auth.response;
    if (id !== undefined && !uuid.test(id)) throw new HttpError(400, "ID mata pelajaran tidak valid.");
    const db = createAdminClient();
    if (request.method === "GET") {
      const { data, error } = await db.rpc("admin_subject_list");
      checkError(error);
      return NextResponse.json({ success: true, data }, { headers: NO_STORE });
    }
    if (request.method === "DELETE" && id) {
      const { error } = await db.rpc("admin_delete_subject", { p_id: id });
      checkError(error);
      return NextResponse.json({ success: true, data: { id } }, { headers: NO_STORE });
    }
    const input = parseSubject(await readJsonObject(request), !!id);
    if (!input.data) throw new HttpError(422, input.error);
    const mutation = id
      ? db.from("subjects").update(input.data).eq("id", id)
      : db.from("subjects").insert(input.data);
    const { data, error } = await mutation.select("id, name, description").maybeSingle();
    checkError(error);
    if (!data) throw new HttpError(404, "Mata pelajaran tidak ditemukan.");
    return NextResponse.json({ success: true, data }, { status: id ? 200 : 201, headers: NO_STORE });
  } catch (error) {
    return handleError(error, request.method + " /api/mapel");
  }
}
