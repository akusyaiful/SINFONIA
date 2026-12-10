import { NextResponse, type NextRequest } from "next/server";
import { requireRole } from "@/lib/auth/authorization";
import { handleError, NO_STORE } from "@/lib/http/errors";
import { readJsonObject, validateAccountId } from "@/lib/managed-accounts/validation";
import { linkGuardianStudent, parseRelationship, unlinkGuardianStudent } from "@/lib/wali/service";

type Context = { params: Promise<{ id: string; studentId: string }> };

async function resolveIds(params: Context["params"]) {
  const { id, studentId } = await params;
  return {
    parentId: validateAccountId(id, "wali"),
    studentId: validateAccountId(studentId, "siswa"),
  };
}

export async function PUT(request: NextRequest, { params }: Context) {
  const auth = await requireRole(["admin"]);
  if (!auth.authorized) return auth.response;

  try {
    const { parentId, studentId } = await resolveIds(params);
    const relationship = parseRelationship(await readJsonObject(request));
    const link = await linkGuardianStudent(parentId, studentId, relationship, auth.user.id);
    return NextResponse.json(
      { success: true, message: "Relasi wali dan siswa berhasil disimpan.", data: link },
      { headers: NO_STORE }
    );
  } catch (error) {
    return handleError(error, "PUT /api/wali/[id]/siswa/[studentId]");
  }
}

export async function DELETE(_request: NextRequest, { params }: Context) {
  const auth = await requireRole(["admin"]);
  if (!auth.authorized) return auth.response;

  try {
    const { parentId, studentId } = await resolveIds(params);
    await unlinkGuardianStudent(parentId, studentId, auth.user.id);
    return NextResponse.json(
      { success: true, message: "Relasi wali dan siswa berhasil dilepas." },
      { headers: NO_STORE }
    );
  } catch (error) {
    return handleError(error, "DELETE /api/wali/[id]/siswa/[studentId]");
  }
}
