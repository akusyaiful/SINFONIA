import { NextResponse, type NextRequest } from "next/server";
import { requireRole } from "@/lib/auth/authorization";
import { handleError, HttpError, NO_STORE } from "@/lib/http/errors";
import { getTeacher, resetTeacherPassword, updateTeacher } from "@/lib/guru/service";
import { parseUpdateTeacher, readTeacherBody, validateTeacherId } from "@/lib/guru/validation";

type Context = { params: Promise<{ id: string }> };

export async function GET(_request: NextRequest, { params }: Context) {
  const auth = await requireRole(["admin"]);
  if (!auth.authorized) return auth.response;

  try {
    const id = validateTeacherId((await params).id);
    const teacher = await getTeacher(id);
    return NextResponse.json({ success: true, data: teacher }, { headers: NO_STORE });
  } catch (error) {
    return handleError(error, "GET /api/guru/[id]");
  }
}

export async function PATCH(request: NextRequest, { params }: Context) {
  const auth = await requireRole(["admin"]);
  if (!auth.authorized) return auth.response;

  try {
    const id = validateTeacherId((await params).id);
    const input = parseUpdateTeacher(await readTeacherBody(request));

    if (input.resetPassword) {
      const { teacher, temporary_password } = await resetTeacherPassword(id, auth.user.id);
      return NextResponse.json(
        { success: true, message: "Password guru berhasil direset.", data: teacher, temporary_password },
        { headers: NO_STORE }
      );
    }

    const teacher = await updateTeacher(id, input.profile, auth.user.id);
    return NextResponse.json(
      { success: true, message: "Data guru berhasil diperbarui.", data: teacher },
      { headers: NO_STORE }
    );
  } catch (error) {
    return handleError(error, "PATCH /api/guru/[id]");
  }
}

export async function DELETE(request: NextRequest, { params }: Context) {
  const auth = await requireRole(["admin"]);
  if (!auth.authorized) return auth.response;

  try {
    if (request.nextUrl.searchParams.has("permanent")) {
      throw new HttpError(400, "Penghapusan permanen akun guru tidak didukung.");
    }
    const id = validateTeacherId((await params).id);
    const teacher = await updateTeacher(id, { is_active: false }, auth.user.id);
    return NextResponse.json(
      { success: true, message: "Akun guru berhasil dinonaktifkan.", data: teacher },
      { headers: NO_STORE }
    );
  } catch (error) {
    return handleError(error, "DELETE /api/guru/[id]");
  }
}
